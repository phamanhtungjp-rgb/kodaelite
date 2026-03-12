import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getUserBots(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { teams: { include: { team: { include: { bots: { include: { _count: { select: { knowledge: true, conversations: true } } } } } } } } }
  });
  return user?.teams.flatMap(t => t.team.bots) || [];
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const bots = await getUserBots(session.user.email);
  return NextResponse.json({ bots: bots.map(b => ({
    id: b.id, name: b.name, persona: b.persona, status: b.status,
    welcomeMsg: b.welcomeMsg, channels: (function(){ try { return typeof b.channels === "string" ? JSON.parse(b.channels) : (b.channels || {}); } catch(e) { return {}; } })(),
    telegramToken: (b as any).telegramToken,
    knowledgeCount: b._count.knowledge, conversationCount: b._count.conversations
  }))});
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { botId, name, persona, welcomeMsg, channels, autoReply, status } = await req.json();
  const bots = await getUserBots(session.user.email);
  if (!bots.find(b => b.id === botId)) return NextResponse.json({ error: "Bot not found" }, { status: 404 });
  const updated = await prisma.bot.update({
    where: { id: botId },
    data: {
      ...(name && { name }), ...(persona && { persona }),
      ...(welcomeMsg && { welcomeMsg }), ...(channels && { channels: JSON.stringify(channels) }),
      ...(autoReply !== undefined && { autoReply }), ...(status && { status })
    }
  });
  return NextResponse.json({ bot: updated });
}
