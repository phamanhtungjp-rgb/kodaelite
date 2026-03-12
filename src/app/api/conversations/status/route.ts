import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emitToAll } from "@/lib/socket";

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId, status } = await req.json();
  if (!conversationId || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  if (!["active","escalated","resolved","closed"].includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const updated = await prisma.conversation.update({
    where: { id: conversationId },
    data: { status },
  });

  emitToAll("conversation-status", { conversationId, status });

  return NextResponse.json({ ok: true, conversation: updated });
}
