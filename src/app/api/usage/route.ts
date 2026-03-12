import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { teams: { include: { team: { include: { bots: true } } } } }
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const botIds = user.teams.flatMap(t => t.team.bots.map(b => b.id));
  const currentPeriod = new Date().toISOString().slice(0, 7); // "2026-02"

  const usage = await prisma.usageTracking.findMany({
    where: { botId: { in: botIds }, period: currentPeriod }
  });

  const totalMessages = usage.reduce((s, u) => s + u.messagesUsed, 0);
  const totalTokens = usage.reduce((s, u) => s + u.tokensUsed, 0);

  // Get plan limits
  const sub = await prisma.subscription.findFirst({
    where: { userId: user.id, status: "active" }, orderBy: { createdAt: "desc" }
  });

  const limits: Record<string, number> = { trial: 50, essential: 500, executive: 5000, enterprise: -1 };
  const msgLimit = limits[sub?.plan || "trial"] || 50;

  return NextResponse.json({
    period: currentPeriod, totalMessages, totalTokens,
    plan: sub?.plan || "none", msgLimit,
    usage: usage.map(u => ({ botId: u.botId, messages: u.messagesUsed, tokens: u.tokensUsed }))
  });
}
