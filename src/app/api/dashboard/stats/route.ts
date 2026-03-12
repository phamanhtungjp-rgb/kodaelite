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

  const teamIds = user.teams.map(t => t.teamId);
  const botIds = user.teams.flatMap(t => t.team.bots.map(b => b.id));

  // Real stats from PostgreSQL
  const [totalConversations, totalMessages, totalKnowledge, recentConversations] = await Promise.all([
    prisma.conversation.count({ where: { botId: { in: botIds } } }),
    prisma.message.count({ where: { conversation: { botId: { in: botIds } } } }),
    prisma.knowledge.count({ where: { botId: { in: botIds } } }),
    prisma.conversation.findMany({
      where: { botId: { in: botIds } },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } }
    })
  ]);

  // Daily message counts (last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentMessages = await prisma.message.findMany({
    where: { conversation: { botId: { in: botIds } }, createdAt: { gte: sevenDaysAgo } },
    select: { createdAt: true }
  });

  const dailyCounts: Record<string, number> = {};
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = days[d.getDay()];
    dailyCounts[key] = 0;
  }
  recentMessages.forEach(m => {
    const key = days[m.createdAt.getDay()];
    if (dailyCounts[key] !== undefined) dailyCounts[key]++;
  });

  return NextResponse.json({
    stats: {
      totalConversations,
      totalMessages,
      totalKnowledge,
      activeBots: botIds.length,
      botStatus: botIds.length > 0 ? "online" : "offline"
    },
    dailyChart: Object.entries(dailyCounts).map(([day, count]) => ({ day, count })),
    recentConversations: recentConversations.map(c => ({
      id: c.id,
      customerName: c.customerName || "Khách ẩn danh",
      channel: c.channel,
      status: c.status,
      lastMessage: c.messages[0]?.content?.substring(0, 80) || "",
      updatedAt: c.updatedAt
    }))
  });
}
