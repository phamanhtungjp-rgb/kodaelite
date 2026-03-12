import { NextRequest, NextResponse } from "next/server";

// In-memory store (production: use Redis)
const bridges = new Map<string, { connected: boolean; createdAt: number }>();

// Cleanup old bridges (> 10 min)
function cleanup() {
  const now = Date.now();
  for (const [id, data] of bridges) {
    if (now - data.createdAt > 600000) bridges.delete(id);
  }
}

export async function GET(req: NextRequest) {
  cleanup();
  const id = req.nextUrl.searchParams.get("id");
  const action = req.nextUrl.searchParams.get("action");

  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  // Phone scans QR → marks connected
  if (action === "connect") {
    bridges.set(id, { connected: true, createdAt: Date.now() });
    return NextResponse.json({ success: true, message: "Kết nối thành công!" });
  }

  // Dashboard polls for status
  const bridge = bridges.get(id);
  return NextResponse.json({ connected: bridge?.connected || false });
}
