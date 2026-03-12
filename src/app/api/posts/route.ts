import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function GET() {
  const posts = await prisma.post.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } });
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { title, content, excerpt, coverImage, category, tags, published } = await req.json();
  const slug = title.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36);
  const post = await prisma.post.create({ data: { title, slug, content, excerpt, coverImage, category: category || "guide", tags: tags || [], published: published || false, authorId: user.id } });
  return NextResponse.json(post);
}
