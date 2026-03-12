import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getUserTeam(session: { user?: { email?: string | null } } | null) {
  if (!session?.user?.email) return null;
  const email = session.user.email as string;
  const member = await prisma.teamMember.findFirst({
    where: { user: { email } },
    include: { team: { include: { bots: true } } },
  });
  return member;
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  const member = await getUserTeam(session);
  if (!member) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const bot = member.team.bots[0];
  if (!bot) return NextResponse.json({ items: [] });
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const where: Record<string, unknown> = { botId: bot.id };
  if (category && category !== "all") where.category = category;
  if (search) where.OR = [
    { question: { contains: search } },
    { answer: { contains: search } },
  ];
  const items = await prisma.knowledge.findMany({ where, orderBy: { order: "asc" } });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const member = await getUserTeam(session);
  if (!member) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const bot = member.team.bots[0];
  if (!bot) return NextResponse.json({ error: "No bot found" }, { status: 404 });
  const { question, answer, category } = await req.json();
  if (!question || !answer || !category) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const item = await prisma.knowledge.create({
    data: { botId: bot.id, question, answer, category },
  });
  return NextResponse.json({ item }, { status: 201 });
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  const member = await getUserTeam(session);
  if (!member) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, question, answer, category, isActive } = await req.json();
  const data: Record<string, unknown> = {};
  if (question) data.question = question;
  if (answer) data.answer = answer;
  if (category) data.category = category;
  if (isActive !== undefined) data.isActive = isActive;
  const item = await prisma.knowledge.update({ where: { id }, data });
  return NextResponse.json({ item });
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  const member = await getUserTeam(session);
  if (!member) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await req.json();
  await prisma.knowledge.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
