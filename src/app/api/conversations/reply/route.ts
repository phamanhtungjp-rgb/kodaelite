import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emitToAll } from "@/lib/socket";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId, content } = await req.json();
  if (!conversationId || !content) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  // Verify conversation belongs to user's team
  const email = session.user.email as string;
  const member = await prisma.teamMember.findFirst({
    where: { user: { email } },
    include: { team: { include: { bots: true } } },
  });
  if (!member) return NextResponse.json({ error: "No team" }, { status: 403 });

  const botIds = member.team.bots.map(b => b.id);
  const convo = await prisma.conversation.findFirst({
    where: { id: conversationId, botId: { in: botIds } },
  });
  if (!convo) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });

  // Save reply message
  const message = await prisma.message.create({
    data: { conversationId, role: "assistant", content },
  });
  await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });

  // Socket: emit new message
  emitToAll("new-message", {
    conversationId,
    content,
    role: "assistant",
    customerName: convo.customerName,
  });

  return NextResponse.json({ ok: true, message });
}
