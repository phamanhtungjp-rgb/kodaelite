import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLANS: Record<string, { price: number; botSlots: number; msgLimit: number; kbLimit: number }> = {
  trial:      { price: 0,       botSlots: 1, msgLimit: 50,    kbLimit: 10 },
  essential:  { price: 799000,  botSlots: 1, msgLimit: 500,   kbLimit: 100 },
  executive:  { price: 1999000, botSlots: 1, msgLimit: 5000,  kbLimit: 500 },
  enterprise: { price: 4999000, botSlots: 1, msgLimit: -1,    kbLimit: -1 },
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  
  const sub = await prisma.subscription.findFirst({
    where: { userId: user.id, status: "active" },
    include: { payments: { orderBy: { createdAt: "desc" }, take: 5 } },
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ subscription: sub, plans: PLANS });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  
  const { plan, botSlots = 1 } = await req.json();
  if (!PLANS[plan]) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

  // Calculate price with multi-bot discount
  const basePlan = PLANS[plan];
  let totalPrice = basePlan.price;
  if (botSlots > 1) {
    for (let i = 2; i <= botSlots; i++) {
      const discount = i >= 7 ? 0.85 : i >= 4 ? 0.90 : 1.0;
      totalPrice += Math.round(basePlan.price * discount);
    }
  }

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + (plan === "trial" ? 3 : 30));

  // Cancel existing active subscriptions
  await prisma.subscription.updateMany({
    where: { userId: user.id, status: "active" },
    data: { status: "cancelled" }
  });

  const sub = await prisma.subscription.create({
    data: { userId: user.id, plan, botSlots, endDate, status: plan === "trial" ? "active" : "pending" }
  });

  // For trial, activate immediately
  if (plan === "trial") {
    return NextResponse.json({ ok: true, subscription: sub, message: "🎉 Trial 3 ngày đã kích hoạt!" });
  }

  // For paid plans, create pending payment
  const payment = await prisma.payment.create({
    data: { subscriptionId: sub.id, amount: totalPrice, method: "bank_transfer", status: "pending" }
  });

  // Generate VietQR URL
  const bankInfo = {
    bankId: "VPB", accountNo: "182905957", accountName: "TRINH DUC DUNG",
    amount: totalPrice,
    description: `KODABOT ${plan.toUpperCase()} ${sub.id.slice(-6)}`
  };
  const qrUrl = `https://img.vietqr.io/image/${bankInfo.bankId}-${bankInfo.accountNo}-compact2.png?amount=${bankInfo.amount}&addInfo=${encodeURIComponent(bankInfo.description)}&accountName=${encodeURIComponent(bankInfo.accountName)}`;

  return NextResponse.json({
    ok: true, subscription: sub, payment, qrUrl,
    bankInfo: { bank: "VPBank", accountNo: "182905957", name: "TRINH DUC DUNG", amount: totalPrice, content: bankInfo.description },
    message: `Vui lòng chuyển khoản ${totalPrice.toLocaleString("vi-VN")}đ để kích hoạt gói ${plan}`
  });
}
