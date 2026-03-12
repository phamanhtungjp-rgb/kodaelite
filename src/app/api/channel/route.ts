import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getUserBotIds(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { teams: { include: { team: { include: { bots: true } } } } }
  });
  return user?.teams.flatMap(t => t.team.bots.map(b => b.id)) || [];
}

// GET: list channels for user's bots
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const botIds = await getUserBotIds(session.user.email);
  const channels = await prisma.channel.findMany({ where: { botId: { in: botIds } }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ channels });
}

// POST: connect a channel (verify token + save)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { botId, type, token, channelId: chId } = await req.json();
  
  const botIds = await getUserBotIds(session.user.email);
  if (!botIds.includes(botId)) return NextResponse.json({ error: "Bot not found" }, { status: 404 });

  // Verify token based on channel type
  if (type === "telegram" && token) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      const data = await res.json();
      if (!data.ok) return NextResponse.json({ error: "Token Telegram không hợp lệ. Vui lòng kiểm tra lại.", verified: false }, { status: 400 });
      
      // Set webhook for this bot
      const webhookUrl = `${process.env.NEXTAUTH_URL || 'http://62.72.47.139'}/api/telegram/webhook`;
      
      const channel = await prisma.channel.upsert({
        where: { id: (await prisma.channel.findFirst({ where: { botId, type: "telegram" } }))?.id || "new" },
        create: { botId, type: "telegram", token, channelId: data.result.username, webhookUrl, status: "connected", connectedAt: new Date() },
        update: { token, channelId: data.result.username, webhookUrl, status: "connected", connectedAt: new Date() }
      });
      return NextResponse.json({ 
        ok: true, verified: true, channel,
        botUsername: data.result.username, // webhook registered
        botName: data.result.first_name,
        message: `✅ Đã kết nối @${data.result.username} thành công!`
      });
    } catch {
      return NextResponse.json({ error: "Không thể xác minh token Telegram", verified: false }, { status: 500 });
    }
  }

  if (type === "zalo") {
    const channel = await prisma.channel.upsert({
      where: { id: (await prisma.channel.findFirst({ where: { botId, type: "zalo" } }))?.id || "new" },
      create: { botId, type: "zalo", token: token || null, channelId: chId || null, status: token ? "connected" : "pending", connectedAt: token ? new Date() : null },
      update: { token: token || null, channelId: chId || null, status: token ? "connected" : "pending", connectedAt: token ? new Date() : null }
    });
    return NextResponse.json({ ok: true, channel, message: token ? "✅ Đã lưu thông tin Zalo OA!" : "Đã lưu, cần thêm Access Token" });
  }

  if (type === "webchat") {
    const embedCode = `<script src="${process.env.NEXTAUTH_URL || 'http://62.72.47.139'}/widget.js" data-bot="${botId}"></script>`;
    const channel = await prisma.channel.upsert({
      where: { id: (await prisma.channel.findFirst({ where: { botId, type: "webchat" } }))?.id || "new" },
      create: { botId, type: "webchat", status: "connected", connectedAt: new Date() },
      update: { status: "connected", connectedAt: new Date() }
    });
    return NextResponse.json({ ok: true, channel, embedCode, message: "✅ Web chat sẵn sàng! Dán code vào website." });
  }

  return NextResponse.json({ error: "Unknown channel type" }, { status: 400 });
}

// DELETE: disconnect a channel
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { channelId } = await req.json();
  await prisma.channel.delete({ where: { id: channelId } });
  return NextResponse.json({ ok: true });
}
