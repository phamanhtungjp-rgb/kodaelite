"use client";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const PERSONAS = [
  { id: "friendly", emoji: "😊", label: "Thân thiện", desc: "Giao tiếp tự nhiên, gần gũi" },
  { id: "professional", emoji: "💼", label: "Chuyên nghiệp", desc: "Trang trọng, doanh nghiệp" },
  { id: "playful", emoji: "🎉", label: "Vui vẻ", desc: "Năng động, dí dỏm" },
];
const INDUSTRIES = [
  { id: "retail", emoji: "��️", label: "Bán lẻ" }, { id: "fnb", emoji: "🍜", label: "F&B" },
  { id: "tech", emoji: "💻", label: "Công nghệ" }, { id: "education", emoji: "📚", label: "Giáo dục" },
  { id: "beauty", emoji: "💄", label: "Làm đẹp" }, { id: "other", emoji: "🏢", label: "Khác" },
];

export default function OnboardingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [botName, setBotName] = useState("");
  const [persona, setPersona] = useState("friendly");
  const [industry, setIndustry] = useState("");
  const [welcomeMsg, setWelcomeMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [botId, setBotId] = useState("");
  const [activeChannel, setActiveChannel] = useState<string|null>(null);
  const [teleToken, setTeleToken] = useState("");
  const [teleStatus, setTeleStatus] = useState<{ok:boolean;msg:string}|null>(null);
  const [zaloOaId, setZaloOaId] = useState("");
  const [zaloToken, setZaloToken] = useState("");
  const [zaloStatus, setZaloStatus] = useState<{ok:boolean;msg:string}|null>(null);
  const [webStatus, setWebStatus] = useState<{ok:boolean;msg:string;code?:string}|null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/bot").then(r => r.json()).then(d => {
        if (d.bots?.[0]) { setBotId(d.bots[0].id); setBotName(d.bots[0].name); }
      }).catch(() => {});
    }
  }, [status]);

  const connectTelegram = async () => {
    if (!teleToken.trim()) return;
    setConnecting(true);
    if (botId) {
      try {
        const res = await fetch("/api/channel", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ botId, type: "telegram", token: teleToken })
        });
        const data = await res.json();
        setTeleStatus({ ok: data.verified || false, msg: data.message || data.error || "Có lỗi xảy ra" });
      } catch { setTeleStatus({ ok: false, msg: "Lỗi kết nối server" }); }
    } else {
      // Verify directly via Telegram API (no auth needed)
      try {
        const res = await fetch(`https://api.telegram.org/bot${teleToken}/getMe`);
        const data = await res.json();
        if (data.ok) {
          setTeleStatus({ ok: true, msg: `✅ Token hợp lệ! Bot: @${data.result.username} (${data.result.first_name}). Hãy đăng nhập để lưu kết nối.` });
        } else {
          setTeleStatus({ ok: false, msg: "❌ Token không hợp lệ. Hãy kiểm tra lại token từ @BotFather." });
        }
      } catch { setTeleStatus({ ok: false, msg: "Lỗi kết nối tới Telegram API" }); }
    }
    setConnecting(false);
  };

  const connectZalo = async () => {
    if (!zaloOaId.trim()) return;
    setConnecting(true);
    if (botId) {
      try {
        const res = await fetch("/api/channel", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ botId, type: "zalo", token: zaloToken, channelId: zaloOaId })
        });
        const data = await res.json();
        setZaloStatus({ ok: !!data.ok, msg: data.message || data.error || "Có lỗi xảy ra" });
      } catch { setZaloStatus({ ok: false, msg: "Lỗi kết nối server" }); }
    } else {
      setZaloStatus({ ok: true, msg: "✅ Đã ghi nhận OA ID. Hãy đăng nhập để hoàn tất kết nối." });
    }
    setConnecting(false);
  };

  const connectWebchat = async () => {
    setConnecting(true);
    if (botId) {
      try {
        const res = await fetch("/api/channel", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ botId, type: "webchat" })
        });
        const data = await res.json();
        setWebStatus({ ok: !!data.ok, msg: data.message || data.error || "Có lỗi xảy ra", code: data.embedCode });
      } catch { setWebStatus({ ok: false, msg: "Lỗi kết nối server" }); }
    } else {
      // Generate embed code preview without auth
      const previewCode = `<script src="http://62.72.47.139/widget.js" data-bot="YOUR_BOT_ID"></script>`;
      setWebStatus({ 
        ok: true, 
        msg: "✅ Web Chat Widget sẵn sàng!", 
        code: previewCode 
      });
    }
    setConnecting(false);
  };

  const handleFinish = async () => {
    setSaving(true);
    if (botId) {
      await fetch("/api/bot", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botId, name: botName, persona, welcomeMsg })
      });
    }
    router.push("/dashboard");
  };

  return (
    <div className="onboarding">
      <div className="onboarding-card">
        <div className="onboarding-progress">
          {[1,2,3,4].map(s => (
            <div key={s} className={`progress-step ${step >= s ? "active" : ""} ${step === s ? "current" : ""}`}>
              <div className="step-dot">{step > s ? "✓" : s}</div>
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="onboarding-step">
            <h2>🤖 Đặt tên cho bot của bạn</h2>
            <p>Bot này sẽ đại diện cho doanh nghiệp và trả lời khách hàng</p>
            <input className="onboarding-input" placeholder="VD: Bot Trợ lý Bán hàng" value={botName} onChange={e => setBotName(e.target.value)} autoFocus />
            <div className="onboarding-industry">
              <h3>Ngành nghề của bạn?</h3>
              <div className="industry-grid">
                {INDUSTRIES.map(ind => (
                  <div key={ind.id} className={`industry-item ${industry === ind.id ? "selected" : ""}`} onClick={() => setIndustry(ind.id)}>
                    <span className="industry-emoji">{ind.emoji}</span><span>{ind.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="onboarding-step">
            <h2>🎭 Chọn tính cách bot</h2>
            <p>Bot sẽ giao tiếp với khách theo phong cách này</p>
            <div className="persona-grid">
              {PERSONAS.map(p => (
                <div key={p.id} className={`persona-card ${persona === p.id ? "selected" : ""}`} onClick={() => setPersona(p.id)}>
                  <span className="persona-emoji">{p.emoji}</span>
                  <h3>{p.label}</h3><p>{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="onboarding-step">
            <h2>📱 Kết nối kênh chat</h2>
            <p>Chọn kênh để bắt đầu kết nối — bạn có thể thêm kênh khác sau</p>
            
            <div className="channel-tabs">
              {[
                { id: "telegram", emoji: "📱", label: "Telegram" },
                { id: "zalo", emoji: "💬", label: "Zalo OA" },
                { id: "webchat", emoji: "🌐", label: "Web Chat" },
              ].map(ch => (
                <div key={ch.id} className={`channel-tab ${activeChannel === ch.id ? "active" : ""}`} onClick={() => setActiveChannel(ch.id)}>
                  <span>{ch.emoji}</span><span>{ch.label}</span>
                  {(ch.id === "telegram" && teleStatus?.ok) || (ch.id === "zalo" && zaloStatus?.ok) || (ch.id === "webchat" && webStatus?.ok) ? <span className="connected-badge">✓</span> : null}
                </div>
              ))}
            </div>

            {activeChannel === "telegram" && (
              <div className="channel-setup">
                <div className="setup-guide">
                  <h4>📋 Hướng dẫn lấy Bot Token:</h4>
                  <ol>
                    <li>Mở Telegram, tìm <strong>@BotFather</strong></li>
                    <li>Gửi lệnh <code>/newbot</code></li>
                    <li>Đặt tên và username cho bot</li>
                    <li>BotFather sẽ gửi <strong>Bot Token</strong> — copy token đó</li>
                  </ol>
                </div>
                <input className="onboarding-input" placeholder="Dán Bot Token vào đây (VD: 123456:ABC-DEF...)" value={teleToken} onChange={e => setTeleToken(e.target.value)} />
                <button className="btn-connect" onClick={connectTelegram} disabled={connecting || !teleToken.trim()}>
                  {connecting ? "⏳ Đang xác minh..." : "�� Xác minh & Kết nối Telegram"}
                </button>
                {teleStatus && <div className={`connect-result ${teleStatus.ok ? "success" : "error"}`}>{teleStatus.msg}</div>}
              </div>
            )}

            {activeChannel === "zalo" && (
              <div className="channel-setup">
                <div className="setup-guide">
                  <h4>📋 Hướng dẫn kết nối Zalo OA:</h4>
                  <ol>
                    <li>Đăng nhập <a href="https://oa.zalo.me" target="_blank" rel="noreferrer"><strong>oa.zalo.me</strong></a></li>
                    <li>Tạo hoặc chọn Official Account của bạn</li>
                    <li>Vào <strong>Cài đặt → Nhà phát triển</strong> để lấy OA ID</li>
                    <li>Tạo <strong>Access Token</strong> tại phần API</li>
                  </ol>
                </div>
                <input className="onboarding-input" placeholder="OA ID (VD: 1234567890)" value={zaloOaId} onChange={e => setZaloOaId(e.target.value)} style={{marginBottom: "0.75rem"}} />
                <input className="onboarding-input" placeholder="Access Token (tùy chọn — thêm sau cũng được)" value={zaloToken} onChange={e => setZaloToken(e.target.value)} />
                <button className="btn-connect" onClick={connectZalo} disabled={connecting || !zaloOaId.trim()}>
                  {connecting ? "⏳ Đang lưu..." : "🔗 Kết nối Zalo OA"}
                </button>
                {zaloStatus && <div className={`connect-result ${zaloStatus.ok ? "success" : "error"}`}>{zaloStatus.msg}</div>}
              </div>
            )}

            {activeChannel === "webchat" && (
              <div className="channel-setup">
                <div className="setup-guide">
                  <h4>🌐 Web Chat Widget</h4>
                  <p>Thêm chatbot trực tiếp vào website của bạn. Chỉ cần dán 1 dòng code trước thẻ <code>&lt;/body&gt;</code>.</p>
                </div>
                <button className="btn-connect" onClick={connectWebchat} disabled={connecting}>
                  {connecting ? "⏳ Đang tạo..." : "🔗 Tạo Web Chat Widget"}
                </button>
                {webStatus && (
                  <div className={`connect-result ${webStatus.ok ? "success" : "error"}`}>
                    <p style={{marginBottom: webStatus.code ? "0.5rem" : 0}}>{webStatus.msg}</p>
                    {webStatus.code && (
                      <>
                        <div className="embed-code"><code>{webStatus.code}</code></div>
                        <p className="embed-hint">📋 Copy đoạn code trên → dán vào trước thẻ &lt;/body&gt; của website</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {!activeChannel && <div className="channel-hint">👆 Chọn 1 kênh ở trên để xem hướng dẫn kết nối</div>}
          </div>
        )}

        {step === 4 && (
          <div className="onboarding-step">
            <h2>✨ Hoàn tất!</h2>
            <p>Tin nhắn chào mừng khi khách bắt đầu chat</p>
            <textarea className="onboarding-textarea" rows={3} placeholder="VD: Xin chào! Em là trợ lý AI. Em có thể giúp gì cho anh/chị?" value={welcomeMsg} onChange={e => setWelcomeMsg(e.target.value)} />
            <div className="onboarding-summary">
              <h3>Tổng kết cài đặt</h3>
              <div className="summary-item"><span>🤖 Bot:</span><span>{botName || "Chưa đặt tên"}</span></div>
              <div className="summary-item"><span>🎭 Tính cách:</span><span>{PERSONAS.find(p=>p.id===persona)?.label}</span></div>
              <div className="summary-item"><span>📱 Kênh:</span><span>{[teleStatus?.ok && "Telegram", zaloStatus?.ok && "Zalo", webStatus?.ok && "Webchat"].filter(Boolean).join(", ") || "Chưa kết nối"}</span></div>
            </div>
          </div>
        )}

        <div className="onboarding-actions">
          {step > 1 && <button className="btn-back" onClick={() => setStep(s => s - 1)}>← Quay lại</button>}
          {step < 4 ? (
            <button className="btn-next" onClick={() => setStep(s => s + 1)} disabled={step === 1 && !botName}>Tiếp theo →</button>
          ) : (
            <button className="btn-finish" onClick={handleFinish} disabled={saving}>{saving ? "Đang lưu..." : "�� Bắt đầu sử dụng"}</button>
          )}
        </div>
      </div>
    </div>
  );
}
