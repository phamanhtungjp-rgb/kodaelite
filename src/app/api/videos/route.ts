import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function GET() {
  const videos = await prisma.video.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(videos);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const data = await req.json();
  const video = await prisma.video.create({ data: { title: data.title, youtubeId: data.youtubeId, thumbnail: data.thumbnail, description: data.description, category: data.category || "tutorial", published: data.published ?? true } });
  return NextResponse.json(video);
}
