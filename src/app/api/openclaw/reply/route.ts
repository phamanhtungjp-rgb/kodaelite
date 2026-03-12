import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emitToAll } from "@/lib/socket";

const BOT_TOKEN = "8035241725:AAGFbtyNzSKp8DV-sSU5WlUVqAWkIUdJfgM";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId, content } = await req.json();
  if (!conversationId || !content) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const convo = await prisma.conversation.findUnique({ where: { id: conversationId } });
  if (!convo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Save to DB
  const msg = await prisma.message.create({
    data: { conversationId, role: "assistant", content },
  });
  await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });

  // Send via Telegram Bot API
  if (convo.channel === "telegram" && convo.customerId) {
    try {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: convo.customerId, text: content, parse_mode: "Markdown" }),
      });
    } catch (e) {
      console.error("Telegram send error:", e);
    }
  }

  emitToAll("new-message", { conversationId, content, role: "assistant", customerName: convo.customerName });

  return NextResponse.json({ ok: true, message: msg });
}
