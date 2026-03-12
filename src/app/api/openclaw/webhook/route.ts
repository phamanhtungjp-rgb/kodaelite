import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitToAll } from "@/lib/socket";

const BRIDGE_SECRET = process.env.BRIDGE_SECRET || "kodaelite-bridge-2026";

export async function POST(req: NextRequest) {
  try {
    const auth = req.headers.get("x-bridge-secret");
    if (auth !== BRIDGE_SECRET) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { chatId, customerName, content, role, channel, telegramMsgId } = await req.json();
    if (!chatId || !content) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const bot = await prisma.bot.findFirst({ where: { status: "active" } });
    if (!bot) return NextResponse.json({ error: "No active bot" }, { status: 404 });

    let convo = await prisma.conversation.findFirst({
      where: { customerId: String(chatId), botId: bot.id },
    });

    if (!convo) {
      convo = await prisma.conversation.create({
        data: { botId: bot.id, customerId: String(chatId), customerName: customerName || `Telegram ${chatId}`, channel: channel || "telegram", status: "active" },
      });
    }

    // Deduplicate
    if (telegramMsgId) {
      const dup = await prisma.message.findFirst({
        where: { conversationId: convo.id, content, role: role || "user", createdAt: { gte: new Date(Date.now() - 5000) } },
      });
      if (dup) return NextResponse.json({ ok: true, duplicate: true });
    }

    const message = await prisma.message.create({
      data: { conversationId: convo.id, role: role || "user", content },
    });

    await prisma.conversation.update({ where: { id: convo.id }, data: { updatedAt: new Date() } });

    emitToAll("new-message", { conversationId: convo.id, content, role: role || "user", customerName: convo.customerName });

    return NextResponse.json({ ok: true, conversationId: convo.id, messageId: message.id });
  } catch (e: any) {
    console.error("Webhook error:", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
