import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const email = session.user.email as string;
  const member = await prisma.teamMember.findFirst({
    where: { user: { email } },
    include: { team: { include: { bots: true } } },
  });
  if (!member) return NextResponse.json({ error: "No team" }, { status: 403 });
  const bot = member.team.bots[0];
  if (!bot) return NextResponse.json({ error: "No bot" }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const category = (formData.get("category") as string) || "other";

  if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

  const text = await file.text();
  const fileName = file.name;
  const items: { question: string; answer: string }[] = [];

  if (fileName.endsWith(".txt") || fileName.endsWith(".md")) {
    const lines = text.split("\n");
    let currentQ = "";
    let currentA = "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^(Q|Hỏi|Câu hỏi)\s*[:：]/i.test(trimmed)) {
        if (currentQ && currentA) items.push({ question: currentQ, answer: currentA.trim() });
        currentQ = trimmed.replace(/^(Q|Hỏi|Câu hỏi)\s*[:：]\s*/i, "");
        currentA = "";
      } else if (/^(A|Trả lời|Đáp|Câu trả lời)\s*[:：]/i.test(trimmed)) {
        currentA = trimmed.replace(/^(A|Trả lời|Đáp|Câu trả lời)\s*[:：]\s*/i, "");
      } else if (currentA !== "" || currentQ !== "") {
        currentA += " " + trimmed;
      }
    }
    if (currentQ && currentA) items.push({ question: currentQ, answer: currentA.trim() });
    if (items.length === 0) {
      const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 20);
      for (const para of paragraphs) {
        const firstLine = para.trim().split("\n")[0].replace(/^[#\-*]+\s*/, "");
        items.push({ question: firstLine.substring(0, 200), answer: para.trim() });
      }
    }
  } else if (fileName.endsWith(".csv")) {
    const lines = text.split("\n").slice(1);
    for (const line of lines) {
      const parts = line.split(",");
      if (parts.length >= 2) {
        const q = parts[0].replace(/^"|"$/g, "").trim();
        const a = parts.slice(1).join(",").replace(/^"|"$/g, "").trim();
        if (q && a) items.push({ question: q, answer: a });
      }
    }
  } else {
    items.push({ question: "Nội dung từ file: " + fileName, answer: text.substring(0, 5000) });
  }

  let created = 0;
  for (const item of items) {
    await prisma.knowledge.create({ data: { botId: bot.id, question: item.question, answer: item.answer, category } });
    created++;
  }

  return NextResponse.json({ ok: true, imported: created, fileName });
}
