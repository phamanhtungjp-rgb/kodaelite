import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitToAll } from "@/lib/socket";

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "kodabot-webhook-2026";

export async function POST(req: NextRequest) {
  const auth = req.headers.get("x-webhook-secret");
  if (auth !== WEBHOOK_SECRET) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { event, data } = body;

  switch (event) {
    case "message.received":
    case "message.sent": {
      const { botId, channel, customerId, customerName, role, content } = data;
      let conversation = await prisma.conversation.findFirst({
        where: { botId, customerId, status: "active" }
      });
      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: { botId, channel: channel || "telegram", customerId, customerName: customerName || "Khách", status: "active" }
        });
        // ── Socket: notify new conversation ──
        emitToAll("new-conversation", {
          id: conversation.id,
          customerName: conversation.customerName,
          channel: conversation.channel,
        });
      }
      const message = await prisma.message.create({
        data: { conversationId: conversation.id, role: role || (event === "message.received" ? "user" : "assistant"), content }
      });
      await prisma.conversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } });

      // ── Socket: notify new message ──
      emitToAll("new-message", {
        conversationId: conversation.id,
        content,
        role: message.role,
        customerName: conversation.customerName,
      });

      // ── Socket: update stats ──
      const [totalMessages, totalConversations, totalKnowledge] = await Promise.all([
        prisma.message.count(),
        prisma.conversation.count(),
        prisma.knowledge.count(),
      ]);
      emitToAll("stats-update", { totalMessages, totalConversations, totalKnowledge });

      return NextResponse.json({ ok: true, conversationId: conversation.id });
    }
    case "conversation.close": {
      const { conversationId } = data;
      await prisma.conversation.update({ where: { id: conversationId }, data: { status: "closed" } });

      // ── Socket: notify conversation closed ──
      emitToAll("conversation-closed", { conversationId });

      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "Unknown event" }, { status: 400 });
  }
}
