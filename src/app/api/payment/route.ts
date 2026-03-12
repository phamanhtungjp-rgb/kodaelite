import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const subs = await prisma.subscription.findMany({ where: { userId: user.id }, select: { id: true } });
  const subIds = subs.map(s => s.id);
  const payments = await prisma.payment.findMany({
    where: { subscriptionId: { in: subIds } },
    include: { subscription: true },
    orderBy: { createdAt: "desc" }, take: 20
  });
  return NextResponse.json({ payments });
}

export async function POST(req: NextRequest) {
  const { paymentId, transactionId, action } = await req.json();
  const adminSecret = req.headers.get("x-admin-secret");
  if (adminSecret !== (process.env.ADMIN_SECRET || "kodabot-admin-2026")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (action === "confirm") {
    const payment = await prisma.payment.update({
      where: { id: paymentId },
      data: { status: "completed", transactionId: transactionId || "manual" }
    });
    await prisma.subscription.update({
      where: { id: payment.subscriptionId },
      data: { status: "active" }
    });
    return NextResponse.json({ ok: true, message: "Payment confirmed, subscription activated!" });
  }
  if (action === "reject") {
    await prisma.payment.update({ where: { id: paymentId }, data: { status: "failed" } });
    return NextResponse.json({ ok: true, message: "Payment rejected" });
  }
  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
