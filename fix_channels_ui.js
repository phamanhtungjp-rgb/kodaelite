const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

// We need to:
// 1. Add new state variables (channelConns, connecting, zaloToken, zaloOaId, embedCode)
// 2. Add useEffect to load existing channel connections
// 3. Add connectChannel and disconnectChannel functions
// 4. Replace the channel section UI

// === STEP 1: Add state variables after the existing useState declarations ===
const stateInsertTarget = 'const [saved, setSaved] = useState(false);';
const newStates = `const [saved, setSaved] = useState(false);
  const [channelConns, setChannelConns] = useState<any[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [zaloToken, setZaloToken] = useState("");
  const [zaloOaId, setZaloOaId] = useState("");
  const [embedCode, setEmbedCode] = useState("");`;
data = data.replace(stateInsertTarget, newStates);

// === STEP 2: Add useEffect + functions before the save function ===
// Find the save handler to insert before it
const saveTarget = 'const save = async () => {';
if (!data.includes(saveTarget)) {
  // Try alternate: look for setSaving(true)
  console.log("Warning: Could not find save handler target. Trying alternate...");
}

const channelFunctions = `
  // Load existing channel connections
  useEffect(() => {
    if (!bot) return;
    fetch("/api/channel").then(r => r.json()).then(d => {
      if (d.channels) setChannelConns(d.channels);
    }).catch(() => {});
  }, [bot]);

  const getConn = (type: string) => channelConns.find((c: any) => c.type === type);

  const connectChannel = async (type: string, token?: string, channelId?: string) => {
    if (!bot) return;
    setConnecting(type);
    try {
      const res = await fetch("/api/channel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botId: bot.id, type, token, channelId })
      });
      const d = await res.json();
      if (d.ok) {
        alert(d.message || "Kết nối thành công!");
        if (d.embedCode) setEmbedCode(d.embedCode);
        // Reload channel list
        const r2 = await fetch("/api/channel");
        const d2 = await r2.json();
        if (d2.channels) setChannelConns(d2.channels);
      } else {
        alert(d.error || "Kết nối thất bại!");
      }
    } catch { alert("Lỗi kết nối. Vui lòng thử lại."); }
    setConnecting(null);
  };

  const disconnectChannel = async (channelId: string) => {
    if (!confirm("Bạn có chắc muốn ngắt kết nối kênh này?")) return;
    try {
      await fetch("/api/channel", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId })
      });
      setChannelConns(prev => prev.filter((c: any) => c.id !== channelId));
    } catch { alert("Lỗi khi ngắt kết nối."); }
  };

  ` + saveTarget;

data = data.replace(saveTarget, channelFunctions);

// === STEP 3: Replace the channel section ===
// Find from <Section title="Kênh kết nối" to its closing </Section>
const chSectionStart = '<Section title="Kênh kết nối"';
const startIdx = data.indexOf(chSectionStart);
if (startIdx === -1) {
  console.error("Could not find 'Kênh kết nối' section!");
  process.exit(1);
}

// Find the matching </Section> -- we need to count nesting
let depth = 0;
let endIdx = -1;
let i = startIdx;
while (i < data.length) {
  if (data.substring(i, i + 8) === '<Section') {
    depth++;
  }
  if (data.substring(i, i + 10) === '</Section>') {
    depth--;
    if (depth === 0) {
      endIdx = i + 10;
      break;
    }
  }
  i++;
}

if (endIdx === -1) {
  console.error("Could not find matching </Section> for channel section!");
  process.exit(1);
}

const newChannelSection = `<Section title="Kênh kết nối" icon="📡">
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* ========== TELEGRAM ========== */}
          <div style={{ padding: "16px", borderRadius: "10px", border: \`1px solid \${getConn("telegram") ? "rgba(36,161,222,0.4)" : "rgba(255,255,255,0.08)"}\`, background: getConn("telegram") ? "rgba(36,161,222,0.06)" : "transparent", transition: "all 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "1.3rem" }}>✈️</span>
                <div>
                  <div style={{ fontSize: "0.85rem", color: "#E0E0E0", fontWeight: 600 }}>Telegram</div>
                  <div style={{ fontSize: "0.65rem", color: getConn("telegram") ? "#24A1DE" : "#555" }}>
                    {getConn("telegram") ? \`✅ Đã kết nối @\${getConn("telegram").channelId}\` : "Chưa kết nối"}
                  </div>
                </div>
              </div>
              {getConn("telegram") && (
                <button onClick={() => disconnectChannel(getConn("telegram").id)} style={{ padding: "4px 12px", borderRadius: "6px", border: "1px solid rgba(255,71,87,0.3)", background: "rgba(255,71,87,0.08)", color: "#FF4757", fontSize: "0.7rem", cursor: "pointer" }}>Ngắt kết nối</button>
              )}
            </div>
            {!getConn("telegram") && (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <input type="text" placeholder="Dán mã Token từ @BotFather vào đây..." value={form.telegramToken || ""} onChange={e => setForm(f => ({ ...f, telegramToken: e.target.value }))} onClick={e => e.stopPropagation()} style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", background: "rgba(0,0,0,0.3)", border: "1px solid rgba(36,161,222,0.25)", color: "#fff", fontSize: "0.82rem", outline: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.65rem", color: "#24A1DE" }}>👉 Nhận Token bằng cách chat với @BotFather</span>
                  <button disabled={!form.telegramToken || connecting === "telegram"} onClick={() => connectChannel("telegram", form.telegramToken)} style={{ padding: "8px 20px", borderRadius: "8px", border: "none", fontWeight: 700, fontSize: "0.8rem", cursor: form.telegramToken ? "pointer" : "not-allowed", background: form.telegramToken ? "linear-gradient(135deg, #24A1DE, #1A8FC4)" : "rgba(255,255,255,0.06)", color: form.telegramToken ? "#fff" : "#555", opacity: connecting === "telegram" ? 0.6 : 1, transition: "all 0.2s" }}>
                    {connecting === "telegram" ? "⏳ Đang kích hoạt..." : "🔗 Kích hoạt"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ========== ZALO ========== */}
          <div style={{ padding: "16px", borderRadius: "10px", border: \`1px solid \${getConn("zalo") ? "rgba(0,104,255,0.4)" : "rgba(255,255,255,0.08)"}\`, background: getConn("zalo") ? "rgba(0,104,255,0.06)" : "transparent", transition: "all 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "1.3rem" }}>💬</span>
                <div>
                  <div style={{ fontSize: "0.85rem", color: "#E0E0E0", fontWeight: 600 }}>Zalo OA</div>
                  <div style={{ fontSize: "0.65rem", color: getConn("zalo") ? "#0068FF" : "#555" }}>
                    {getConn("zalo") ? "✅ Đã kết nối" : "Chưa kết nối"}
                  </div>
                </div>
              </div>
              {getConn("zalo") && (
                <button onClick={() => disconnectChannel(getConn("zalo").id)} style={{ padding: "4px 12px", borderRadius: "6px", border: "1px solid rgba(255,71,87,0.3)", background: "rgba(255,71,87,0.08)", color: "#FF4757", fontSize: "0.7rem", cursor: "pointer" }}>Ngắt kết nối</button>
              )}
            </div>
            {!getConn("zalo") && (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <input type="text" placeholder="Access Token từ Zalo Developer Console" value={zaloToken} onChange={e => setZaloToken(e.target.value)} onClick={e => e.stopPropagation()} style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", background: "rgba(0,0,0,0.3)", border: "1px solid rgba(0,104,255,0.25)", color: "#fff", fontSize: "0.82rem", outline: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
                <input type="text" placeholder="OA ID (mã Official Account)" value={zaloOaId} onChange={e => setZaloOaId(e.target.value)} onClick={e => e.stopPropagation()} style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", background: "rgba(0,0,0,0.3)", border: "1px solid rgba(0,104,255,0.25)", color: "#fff", fontSize: "0.82rem", outline: "none", boxSizing: "border-box" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <a href="https://developers.zalo.me" target="_blank" rel="noopener" style={{ fontSize: "0.65rem", color: "#0068FF", textDecoration: "none" }}>👉 Lấy token tại developers.zalo.me</a>
                  <button disabled={!zaloToken || connecting === "zalo"} onClick={() => connectChannel("zalo", zaloToken, zaloOaId)} style={{ padding: "8px 20px", borderRadius: "8px", border: "none", fontWeight: 700, fontSize: "0.8rem", cursor: zaloToken ? "pointer" : "not-allowed", background: zaloToken ? "linear-gradient(135deg, #0068FF, #0050CC)" : "rgba(255,255,255,0.06)", color: zaloToken ? "#fff" : "#555", opacity: connecting === "zalo" ? 0.6 : 1, transition: "all 0.2s" }}>
                    {connecting === "zalo" ? "⏳ Đang kích hoạt..." : "🔗 Kích hoạt"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ========== WEBSITE WIDGET ========== */}
          <div style={{ padding: "16px", borderRadius: "10px", border: \`1px solid \${getConn("webchat") ? "rgba(0,212,170,0.4)" : "rgba(255,255,255,0.08)"}\`, background: getConn("webchat") ? "rgba(0,212,170,0.06)" : "transparent", transition: "all 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "1.3rem" }}>🌐</span>
                <div>
                  <div style={{ fontSize: "0.85rem", color: "#E0E0E0", fontWeight: 600 }}>Website Widget</div>
                  <div style={{ fontSize: "0.65rem", color: getConn("webchat") ? "#00D4AA" : "#555" }}>
                    {getConn("webchat") ? "✅ Đã kích hoạt" : "Chưa kích hoạt"}
                  </div>
                </div>
              </div>
              {getConn("webchat") && (
                <button onClick={() => disconnectChannel(getConn("webchat").id)} style={{ padding: "4px 12px", borderRadius: "6px", border: "1px solid rgba(255,71,87,0.3)", background: "rgba(255,71,87,0.08)", color: "#FF4757", fontSize: "0.7rem", cursor: "pointer" }}>Gỡ bỏ</button>
              )}
            </div>
            {!getConn("webchat") ? (
              <button disabled={connecting === "webchat"} onClick={() => connectChannel("webchat")} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px dashed rgba(0,212,170,0.4)", background: "rgba(0,212,170,0.06)", color: "#00D4AA", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
                {connecting === "webchat" ? "⏳ Đang tạo..." : "🌐 Tạo mã nhúng cho website"}
              </button>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ fontSize: "0.7rem", color: "#aaa" }}>Dán đoạn code này vào website của bạn:</div>
                <div style={{ position: "relative" }}>
                  <code style={{ display: "block", padding: "10px 14px", borderRadius: "8px", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(0,212,170,0.2)", color: "#00D4AA", fontSize: "0.75rem", fontFamily: "monospace", wordBreak: "break-all" }}>
                    {embedCode || \`<script src="\${window.location.origin}/widget.js" data-bot="\${bot?.id}"></script>\`}
                  </code>
                  <button onClick={() => { navigator.clipboard.writeText(embedCode || \`<script src="\${window.location.origin}/widget.js" data-bot="\${bot?.id}"></script>\`); alert("Đã sao chép!"); }} style={{ position: "absolute", top: "8px", right: "8px", padding: "4px 10px", borderRadius: "4px", border: "none", background: "rgba(0,212,170,0.2)", color: "#00D4AA", fontSize: "0.65rem", cursor: "pointer" }}>📋 Sao chép</button>
                </div>
              </div>
            )}
          </div>

        </div>
      </Section>`;

data = data.substring(0, startIdx) + newChannelSection + data.substring(endIdx);

fs.writeFileSync(file, data);
console.log("=== Channel UI rewritten successfully ===");
console.log("Section replaced from index", startIdx, "to", endIdx);
