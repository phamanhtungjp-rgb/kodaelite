import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = body.token;
    if (!token) return NextResponse.json({ error: "Token is required" }, { status: 400 });

    const verifyRes = await fetch("https://api.telegram.org/bot" + token + "/getMe");
    const verifyData = await verifyRes.json();
    if (!verifyData.ok) return NextResponse.json({ error: "Token invalid", details: verifyData }, { status: 400 });

    const botUsername = verifyData.result.username;
    const bot = await prisma.bot.findFirst();
    if (!bot) return NextResponse.json({ error: "No bot found" }, { status: 404 });

    const webhookUrl = (process.env.NEXTAUTH_URL || "https://kodaelite.com") + "/api/telegram/webhook";
    const existing = await prisma.channel.findFirst({ where: { botId: bot.id, type: "telegram" } });

    await prisma.channel.upsert({
      where: { id: existing?.id || "new" },
      create: { botId: bot.id, type: "telegram", token, channelId: botUsername, webhookUrl, status: "connected", connectedAt: new Date() },
      update: { token, channelId: botUsername, webhookUrl, status: "connected", connectedAt: new Date() },
    });

    await fetch("https://api.telegram.org/bot" + token + "/setWebhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl }),
    });

    return NextResponse.json({ ok: true, botUsername: botUsername, webhookUrl: webhookUrl });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
