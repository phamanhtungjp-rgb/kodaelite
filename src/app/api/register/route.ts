import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { name, email, password, shopName, industry } = await req.json();
    if (!name || !email || !password || !shopName) {
      return NextResponse.json({ error: "Vui lòng điền đầy đủ thông tin" }, { status: 400 });
    }
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "Email đã được đăng ký" }, { status: 409 });
    }
    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
    });
    const team = await prisma.team.create({
      data: {
        name: `${shopName} Team`,
        shopName,
        industry: industry || "other",
        members: { create: { userId: user.id, role: "owner" } },
        bots: { create: { name: `${shopName} Bot`, welcomeMsg: `Xin chào! Tôi là bot của ${shopName}. Tôi có thể giúp gì cho bạn?` } },
      },
    });
    return NextResponse.json({ success: true, userId: user.id, teamId: team.id }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Lỗi hệ thống. Vui lòng thử lại." }, { status: 500 });
  }
}
