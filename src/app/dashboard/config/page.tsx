"use client";
import { useState, useEffect } from "react";

type BotData = { id: string; name: string; persona: string; welcomeMsg: string | null; channels: any; autoReply: boolean; status: string; knowledgeCount: number; conversationCount: number };

const Section = ({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) => (
  <div style={{ marginBottom: "20px", padding: "20px", borderRadius: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
    <h3 style={{ margin: "0 0 14px", fontSize: "0.78rem", color: "#888", letterSpacing: "0.05em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px" }}>{icon} {title}</h3>
    {children}
  </div>
);
const Label = ({ text }: { text: string }) => <label style={{ fontSize: "0.7rem", color: "#777", marginBottom: "6px", display: "block" }}>{text}</label>;

const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.82rem", outline: "none", fontFamily: "inherit", boxSizing: "border-box" as const };

export default function ConfigPage() {
  const [bot, setBot] = useState<BotData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [channelConns, setChannelConns] = useState<any[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [tgToken, setTgToken] = useState("");
  const [zaloToken, setZaloToken] = useState("");
  const [zaloOaId, setZaloOaId] = useState("");
  const [embedCode, setEmbedCode] = useState("");
  const [origin, setOrigin] = useState("");
  const [form, setForm] = useState({
    name: "", persona: "", welcomeMsg: "", autoReply: true,
    channels: { telegram: false, zalo: false, webchat: false } as Record<string, boolean>,
  });

  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    fetch("/api/bot").then(r => r.json()).then(data => {
      const bots = data.bots || [];
      const b = bots[0];
      if (b) {
        setBot(b);
        const chMap: Record<string, boolean> = { telegram: false, zalo: false, webchat: false };
        const ch = b.channels || [];
        if (Array.isArray(ch)) { ch.forEach((c: string) => { chMap[c] = true; }); }
        else if (typeof ch === "object") { Object.keys(ch).forEach(k => { if ((ch as any)[k]) chMap[k] = true; }); }
        setForm({ name: b.name, persona: b.persona || "", welcomeMsg: b.welcomeMsg || "", autoReply: b.autoReply !== false, channels: chMap });
        // Load channels
        fetch("/api/channel?botId=" + b.id).then(r2 => r2.json()).then(chData => {
          const conns = chData.channels || [];
          setChannelConns(conns);
        }).catch(() => {});
      }
      setLoading(false);
    }).catch(e => { setError("Không thể tải cấu hình. " + e.message); setLoading(false); });
  }, []);

  const getConn = (type: string) => channelConns.find((c: any) => c.type === type);

  const connectChannel = async (type: string, token?: string, channelId?: string) => {
    if (!bot) return;
    setConnecting(type);
    
    // Check telegram
    if (type === "telegram" && token) {
       try {
         const res = await fetch("/api/telegram/setup", {
           method: "POST", headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ token }),
         });
         const data = await res.json();
         if (!res.ok) {
           alert("Lỗi Telegram: " + (data.error || "Token không hợp lệ"));
         } else {
           alert("✅ Đã kết nối Telegram thành công! Bot: @" + data.botUsername);
           window.location.reload();
         }
       } catch (err) {
         alert("Lỗi mạng khi kết nối Telegram.");
       }
       setConnecting(null);
       return;
    }

    try {
      const res = await fetch("/api/channel", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botId: bot.id, type, token, channelId }),
      });
      const data = await res.json();
      if (data.ok) {
        alert(data.message || "Kết nối thành công!");
        if (data.embedCode) setEmbedCode(data.embedCode);
        const r2 = await fetch("/api/channel?botId=" + bot.id);
        const chData = await r2.json();
        setChannelConns(chData.channels || []);
      } else {
        alert(data.error || "Lỗi kết nối");
      }
    } catch { alert("Lỗi kết nối channel"); }
    setConnecting(null);
  };

  const disconnectChannel = async (chId: string) => {
    if (!confirm("Bạn có chắc muốn ngắt kết nối kênh này?")) return;
    try {
      const res = await fetch("/api/channel", {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId: chId }),
      });
      const data = await res.json();
      if (data.ok || res.ok) {
        alert("Đã ngắt kết nối!");
        if (bot) {
          const r2 = await fetch("/api/channel?botId=" + bot.id);
          const chData = await r2.json();
          setChannelConns(chData.channels || []);
        }
      } else {
        alert(data.error || "Lỗi ngắt kết nối");
      }
    } catch { alert("Lỗi khi ngắt kết nối."); }
  };

  const handleSave = async () => {
    if (!bot) return;
    setSaving(true);
    const channels = Object.entries(form.channels).filter(([, v]) => v).map(([k]) => k);
    await fetch("/api/bot", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ botId: bot.id, name: form.name, persona: form.persona, welcomeMsg: form.welcomeMsg, channels: JSON.stringify(channels), autoReply: form.autoReply }),
    });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}><div style={{ fontSize: "3rem", marginBottom: "12px" }}>⚙️</div></div>;
  if (error) return <div style={{ textAlign: "center", padding: "60px 20px" }}><p style={{ color: "#ff6b6b" }}>{error}</p><button onClick={() => window.location.reload()} style={{ padding: "8px 20px", borderRadius: "8px", border: "1px solid #00D4AA", background: "transparent", color: "#00D4AA", cursor: "pointer" }}>Thử lại</button></div>;

  const tgConn = getConn("telegram");

  return (
    <div style={{ maxWidth: "640px", margin: "0 auto", padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "8px" }}>⚙️ Cấu hình Bot</h2>
          <p style={{ margin: "4px 0 0", fontSize: "0.7rem", color: "#555" }}>{bot?.knowledgeCount || 0} kiến thức · {bot?.conversationCount || 0} cuộc hội thoại</p>
        </div>
        <button onClick={handleSave} disabled={saving} style={{ padding: "8px 20px", borderRadius: "8px", border: "none", background: "#00D4AA", color: "#000", fontWeight: 700, fontSize: "0.8rem", cursor: saving ? "wait" : "pointer" }}>
          {saving ? "Đang lưu..." : saved ? "✅ Đã lưu!" : "💾 Lưu thay đổi"}
        </button>
      </div>

      <Section title="Thông tin Bot" icon="🤖">
        <Label text="Tên bot" />
        <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={inputStyle} />
        <div style={{ marginTop: "12px" }}>
          <Label text="Lời chào (hiển thị khi khách nhắn lần đầu)" />
          <textarea value={form.welcomeMsg} onChange={e => setForm(f => ({ ...f, welcomeMsg: e.target.value }))} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
        </div>
      </Section>

      <Section title="Tính cách & Phong cách" icon="🎭">
        <Label text="Mô tả tính cách (style SOUL.md)" />
        <textarea value={form.persona} onChange={e => setForm(f => ({ ...f, persona: e.target.value }))} rows={5} placeholder={`Ví dụ:\n- Bạn là trợ lý AI thân thiện của shop.\n- Gọi khách là "anh/chị".\n- Luôn kèm emoji khi trả lời.`} style={{ ...inputStyle, resize: "vertical" }} />
        <p style={{ fontSize: "0.65rem", color: "#555", marginTop: "4px" }}>Bot sẽ tuân theo hướng dẫn này khi trả lời khách</p>
      </Section>

      <Section title="Tự động trả lời" icon="⚡">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "0.82rem", color: "#E0E0E0", fontWeight: 600 }}>Bot tự trả lời khách</div>
            <div style={{ fontSize: "0.7rem", color: "#555", marginTop: "2px" }}>Khi tắt, bot chỉ ghi nhận tin nhắn</div>
          </div>
          <button onClick={() => setForm(f => ({ ...f, autoReply: !f.autoReply }))} style={{ width: "48px", height: "26px", borderRadius: "13px", border: "none", cursor: "pointer", transition: "background 0.3s", background: form.autoReply ? "#00D4AA" : "rgba(255,255,255,0.1)", position: "relative" }}>
            <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "#fff", position: "absolute", top: "2px", transition: "left 0.3s", left: form.autoReply ? "24px" : "2px" }} />
          </button>
        </div>
      </Section>

      <Section title="Kênh kết nối" icon="🔌">
        {/* === TELEGRAM === */}
        <div style={{ padding: "14px", borderRadius: "10px", border: `1px solid ${tgConn ? "rgba(0,212,170,0.3)" : "rgba(255,255,255,0.08)"}`, background: tgConn ? "rgba(0,212,170,0.06)" : "transparent", marginBottom: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "1.3rem" }}>✈️</span>
              <div>
                <div style={{ fontSize: "0.85rem", color: "#E0E0E0", fontWeight: 600 }}>Telegram</div>
                <div style={{ fontSize: "0.65rem", color: tgConn ? "#00D4AA" : "#555" }}>
                  {tgConn ? `✅ Đã kết nối @${tgConn.channelId}` : "Chưa kết nối"}
                </div>
              </div>
            </div>
            {tgConn && (
              <button onClick={() => disconnectChannel(tgConn.id)} style={{ padding: "4px 12px", borderRadius: "6px", border: "1px solid rgba(255,100,100,0.3)", background: "rgba(255,100,100,0.1)", color: "#ff6b6b", fontSize: "0.7rem", cursor: "pointer" }}>Ngắt kết nối</button>
            )}
          </div>
          <div style={{ marginTop: "8px" }}>
            <Label text={tgConn ? "Cập nhật Bot Token (từ @BotFather)" : "Nhập Bot Token (từ @BotFather)"} />
            <div style={{ display: "flex", gap: "8px" }}>
              <input value={tgToken} onChange={e => setTgToken(e.target.value)} placeholder="Dán token từ @BotFather" style={{ ...inputStyle, flex: 1 }} />
              <button disabled={!tgToken || connecting === "telegram"} onClick={() => connectChannel("telegram", tgToken)} style={{ padding: "8px 16px", borderRadius: "8px", border: "none", fontWeight: 700, fontSize: "0.75rem", cursor: tgToken ? "pointer" : "not-allowed", background: tgToken ? "linear-gradient(135deg, #00D4AA, #00B894)" : "rgba(255,255,255,0.06)", color: tgToken ? "#000" : "#555", whiteSpace: "nowrap" }}>
                {connecting === "telegram" ? "..." : tgConn ? "🔄 Cập nhật" : "🔗 Kích hoạt"}
              </button>
            </div>
            <p style={{ fontSize: "0.6rem", color: "#555", marginTop: "4px" }}>💡 Lấy token: Chat @BotFather → /mybots → chọn bot → API Token</p>
          </div>
        </div>

        {/* === ZALO OA === */}
        <div style={{ padding: "14px", borderRadius: "10px", border: `1px solid ${getConn("zalo") ? "rgba(0,104,255,0.3)" : "rgba(255,255,255,0.08)"}`, background: getConn("zalo") ? "rgba(0,104,255,0.06)" : "transparent", marginBottom: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
            <span style={{ fontSize: "1.3rem" }}>💬</span>
            <div>
              <div style={{ fontSize: "0.85rem", color: "#E0E0E0", fontWeight: 600 }}>Zalo OA</div>
              <div style={{ fontSize: "0.65rem", color: getConn("zalo") ? "#0068FF" : "#555" }}>{getConn("zalo") ? "✅ Đã kích hoạt" : "Chưa kích hoạt"}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <input value={zaloToken} onChange={e => setZaloToken(e.target.value)} placeholder="Access Token từ Zalo Developer Console" style={inputStyle} />
            <input value={zaloOaId} onChange={e => setZaloOaId(e.target.value)} placeholder="OA ID (mã Official Account)" style={inputStyle} />
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <a href="https://developers.zalo.me" target="_blank" rel="noopener" style={{ fontSize: "0.65rem", color: "#0068FF" }}>📝 Lấy token tại developers.zalo.me</a>
              <button disabled={!zaloToken || connecting === "zalo"} onClick={() => connectChannel("zalo", zaloToken, zaloOaId)} style={{ padding: "8px 20px", borderRadius: "8px", border: "none", fontWeight: 700, fontSize: "0.8rem", cursor: zaloToken ? "pointer" : "not-allowed", background: zaloToken ? "linear-gradient(135deg, #0068FF, #0050CC)" : "rgba(255,255,255,0.06)", color: zaloToken ? "#fff" : "#555" }}>
                {connecting === "zalo" ? "..." : "🔗 Kích hoạt"}
              </button>
            </div>
          </div>
        </div>

        {/* === WEBSITE WIDGET === */}
        <div style={{ padding: "14px", borderRadius: "10px", border: `1px solid ${getConn("webchat") ? "rgba(0,212,170,0.3)" : "rgba(255,255,255,0.08)"}`, background: getConn("webchat") ? "rgba(0,212,170,0.06)" : "transparent" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "1.3rem" }}>🌐</span>
              <div>
                <div style={{ fontSize: "0.85rem", color: "#E0E0E0", fontWeight: 600 }}>Website Widget</div>
                <div style={{ fontSize: "0.65rem", color: getConn("webchat") ? "#00D4AA" : "#555" }}>{getConn("webchat") ? "✅ Đã kích hoạt" : "Chưa kích hoạt"}</div>
              </div>
            </div>
            <button disabled={connecting === "webchat"} onClick={() => connectChannel("webchat")} style={{ padding: "8px 16px", borderRadius: "8px", border: "none", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", background: getConn("webchat") ? "rgba(255,255,255,0.06)" : "linear-gradient(135deg, #00D4AA, #00B894)", color: getConn("webchat") ? "#aaa" : "#000" }}>
              {connecting === "webchat" ? "..." : getConn("webchat") ? "Đã kích hoạt" : "🚀 Tạo mã nhúng"}
            </button>
          </div>
          {(embedCode || getConn("webchat")) && (
            <div style={{ marginTop: "10px", position: "relative" }}>
              <code style={{ display: "block", padding: "10px 14px", borderRadius: "6px", background: "rgba(0,0,0,0.3)", border: "1px dashed rgba(0,212,170,0.4)", color: "#00D4AA", fontSize: "0.7rem", fontFamily: "monospace", wordBreak: "break-all" }}>
                {embedCode || `<script src="${origin}/widget.js" data-bot="${bot?.id}"></script>`}
              </code>
              <button onClick={() => { navigator.clipboard.writeText(embedCode || `<script src="${origin}/widget.js" data-bot="${bot?.id}"></script>`); alert("Đã sao chép!"); }} style={{ position: "absolute", top: "6px", right: "6px", padding: "3px 8px", borderRadius: "4px", border: "none", background: "rgba(0,212,170,0.2)", color: "#00D4AA", fontSize: "0.6rem", cursor: "pointer" }}>Sao chép</button>
              <p style={{ fontSize: "0.6rem", color: "#555", marginTop: "4px" }}>Dán đoạn code này vào trang web của bạn</p>
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
