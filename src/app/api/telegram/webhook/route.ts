import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitToAll } from "@/lib/socket";

const GEMINI_KEY = process.env.GEMINI_KEY || "AIzaSyAxjJioPDjCiTBsiRRiLk-4T__32QnH29w";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const update = await req.json();
    if (!update.message) return NextResponse.json({ ok: true });

    const msg = update.message;
    const chatId = String(msg.chat.id);
    const content = msg.text || "";
    const customerName = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") || "Khách Telegram";

    if (!content || content.startsWith("/start")) {
      // Find a channel to get the token
      const channel = await prisma.channel.findFirst({ where: { type: "telegram", status: "connected" } });
      if (channel?.token && content === "/start") {
        await fetch(`https://api.telegram.org/bot${channel.token}/sendMessage`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text: "Xin chào! 👋 Em là trợ lý AI của KodaElite. Anh/chị cần em hỗ trợ gì ạ?" }),
        });
      }
      return NextResponse.json({ ok: true });
    }

    // Find the telegram channel to get botId and token
    const channel = await prisma.channel.findFirst({ where: { type: "telegram", status: "connected" } });
    if (!channel) {
      console.error("No connected telegram channel found");
      return NextResponse.json({ ok: true });
    }

    const botToken = channel.token;
    const botId = channel.botId;

    // Get bot persona for system prompt
    const bot = await prisma.bot.findUnique({ where: { id: botId } });
    const persona = bot?.persona || "Bạn là trợ lý AI thân thiện, lịch sự. Xưng 'em', gọi khách 'anh/chị'.";
    const botName = bot?.name || "KodaElite Bot";

    const SYSTEM_PROMPT = `# ${botName} — Trợ lý AI
${persona}

## Quy tắc:
- Luôn lịch sự, kiên nhẫn, chuyên nghiệp
- Trả lời ngắn gọn, đúng trọng tâm
- Nếu không biết → "Em xin chuyển cho bộ phận hỗ trợ ạ"
- Trả lời bằng tiếng Việt`;

    // 1. Save user message
    let convo = await prisma.conversation.findFirst({
      where: { botId, customerId: chatId, status: "active" },
    });
    if (!convo) {
      convo = await prisma.conversation.create({
        data: { botId, customerId: chatId, customerName, channel: "telegram", status: "active" },
      });
      emitToAll("new-conversation", { id: convo.id, customerName, channel: "telegram" });
    }

    await prisma.message.create({ data: { conversationId: convo.id, role: "user", content } });
    await prisma.conversation.update({ where: { id: convo.id }, data: { updatedAt: new Date() } });
    emitToAll("new-message", { conversationId: convo.id, content, role: "user", customerName });

    // 2. Get AI response (Alibaba -> OpenAI -> Gemini)
    try {
      const history = await prisma.message.findMany({
        where: { conversationId: convo.id }, orderBy: { createdAt: "asc" }, take: 20,
      });
      const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history.map((m: any) => ({ role: m.role === "user" ? "user" : "assistant", content: m.content })),
      ];

      let aiReply = null;
      let usedModel = "";
      
      const alibabaKey = process.env.ALIBABA_API_KEY || process.env.DASHSCOPE_API_KEY || "YOUR_API_KEY";
      try {
        const res = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${alibabaKey}` },
          body: JSON.stringify({ model: "qwen-plus", messages, max_tokens: 1024 }),
        });
        if (res.ok) {
           const data = await res.json();
           aiReply = data.choices?.[0]?.message?.content;
           usedModel = "Alibaba (Qwen)";
        } else { console.log("Alibaba error:", res.status); }
      } catch (e) { console.error("Alibaba error", e); }

      if (!aiReply) {
        console.log("Alibaba failed. Trying OpenAI...");
        const openaiKey = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY || "YOUR_OPENAI_API_KEY";
        try {
          const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiKey}` },
            body: JSON.stringify({ model: "gpt-4o-mini", messages, max_tokens: 1024 }),
          });
          if (res.ok) {
             const data = await res.json();
             aiReply = data.choices?.[0]?.message?.content;
             usedModel = "OpenAI (gpt-4o-mini)";
          } else { console.log("OpenAI error:", res.status); }
        } catch (e) { console.error("OpenAI error", e); }
      }

      if (!aiReply) {
        console.log("OpenAI failed. Trying Gemini...");
        try {
          let geminiRes = await fetch(GEMINI_URL, {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${GEMINI_KEY}` },
            body: JSON.stringify({ model: "gemini-2.0-flash", messages, max_tokens: 1024 }),
          });
          if (!geminiRes.ok && geminiRes.status === 429) {
             console.log("Gemini 2.0 rate limited. Trying 1.5-flash...");
             geminiRes = await fetch(GEMINI_URL, {
               method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${GEMINI_KEY}` },
               body: JSON.stringify({ model: "gemini-2.5-flash", messages, max_tokens: 1024 }),
             });
          }
          if (geminiRes.ok) {
             const data = await geminiRes.json();
             aiReply = data.choices?.[0]?.message?.content;
             usedModel = "Gemini";
          } else { console.log("Gemini error:", geminiRes.status); }
        } catch (e) { console.error("Gemini error", e); }
      }

      console.log("AI reply generated by:", usedModel);

      if (aiReply && botToken) {
          await prisma.message.create({ data: { conversationId: convo.id, role: "assistant", content: aiReply } });
          await prisma.conversation.update({ where: { id: convo.id }, data: { updatedAt: new Date() } });
          
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text: aiReply, parse_mode: "Markdown" }),
          });
      } else if (botToken) {
          console.error("All AI models failed.");
          const fallbackMsg = "Hệ thống AI đang quá tải (vượt giới hạn truy cập miễn phí). Vui lòng thử lại sau ít phút ạ 🙇‍♂️";
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text: fallbackMsg }),
          });
      }

    } catch (aiErr: any) {
      console.error("AI error:", aiErr.message);
    }
    try {
      const history = await prisma.message.findMany({
        where: { conversationId: convo.id }, orderBy: { createdAt: "asc" }, take: 20,
      });
      const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history.map((m: any) => ({ role: m.role === "user" ? "user" : "assistant", content: m.content })),
      ];

      let aiReply = null;
      let usedModel = "";
      
      const alibabaKey = process.env.ALIBABA_API_KEY || process.env.DASHSCOPE_API_KEY || "YOUR_API_KEY";
      try {
        const res = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${alibabaKey}` },
          body: JSON.stringify({ model: "qwen-plus", messages, max_tokens: 1024 }),
        });
        if (res.ok) {
           const data = await res.json();
           aiReply = data.choices?.[0]?.message?.content;
           usedModel = "Alibaba (Qwen)";
        } else { console.log("Alibaba error:", res.status); }
      } catch (e) { console.error("Alibaba error", e); }

      if (!aiReply) {
        console.log("Alibaba failed. Trying OpenAI...");
        const openaiKey = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY || "YOUR_OPENAI_API_KEY";
        try {
          const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiKey}` },
            body: JSON.stringify({ model: "gpt-4o-mini", messages, max_tokens: 1024 }),
          });
          if (res.ok) {
             const data = await res.json();
             aiReply = data.choices?.[0]?.message?.content;
             usedModel = "OpenAI (gpt-4o-mini)";
          } else { console.log("OpenAI error:", res.status); }
        } catch (e) { console.error("OpenAI error", e); }
      }

      if (!aiReply) {
        console.log("OpenAI failed. Trying Gemini...");
        try {
          let geminiRes = await fetch(GEMINI_URL, {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${GEMINI_KEY}` },
            body: JSON.stringify({ model: "gemini-2.0-flash", messages, max_tokens: 1024 }),
          });
          if (!geminiRes.ok && geminiRes.status === 429) {
             console.log("Gemini 2.0 rate limited. Trying 1.5-flash...");
             geminiRes = await fetch(GEMINI_URL, {
               method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${GEMINI_KEY}` },
               body: JSON.stringify({ model: "gemini-2.5-flash", messages, max_tokens: 1024 }),
             });
          }
          if (geminiRes.ok) {
             const data = await geminiRes.json();
             aiReply = data.choices?.[0]?.message?.content;
             usedModel = "Gemini";
          } else { console.log("Gemini error:", geminiRes.status); }
        } catch (e) { console.error("Gemini error", e); }
      }

      console.log("AI reply generated by:", usedModel);

      if (aiReply && botToken) {
          await prisma.message.create({ data: { conversationId: convo.id, role: "assistant", content: aiReply } });
          await prisma.conversation.update({ where: { id: convo.id }, data: { updatedAt: new Date() } });
          
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text: aiReply, parse_mode: "Markdown" }),
          });
      } else if (botToken) {
          console.error("All AI models failed.");
          const fallbackMsg = "Hệ thống AI đang quá tải (vượt giới hạn truy cập miễn phí). Vui lòng thử lại sau ít phút ạ 🙇‍♂️";
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text: fallbackMsg }),
          });
      }

    } catch (aiErr: any) {
      console.error("AI error:", aiErr.message);
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("Webhook error:", e);
    return NextResponse.json({ ok: true });
  }
}
