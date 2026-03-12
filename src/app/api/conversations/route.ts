import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const email = session.user.email as string;
  const member = await prisma.teamMember.findFirst({
    where: { user: { email } },
    include: { team: { include: { bots: true } } },
  });
  if (!member) return NextResponse.json({ conversations: [] });
  const botIds = member.team.bots.map(b => b.id);
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (id) {
    const convo = await prisma.conversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    return NextResponse.json({ conversation: convo });
  }
  const conversations = await prisma.conversation.findMany({
    where: { botId: { in: botIds } },
    include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ conversations });
}
