const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

const faulty = `              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>  
                <span style={{ fontSize: "1.2rem" }}>{ch.icon}</span>
                <div>
                  <div style={{ fontSize: "0.82rem", color: "#E0E0E0", fontWeight: 600 }}>{ch.label}</div>
                  {ch.key !== 'telegram' && <div style={{ fontSize: "0.65rem", color: "#555" }}>{form.channels[ch.key] ? "Đã kết nối" : "Chưa kết nối"}</div>}
                </div>
              </div>`;

const faulty2 = `             {ch.key === 'telegram' && form.channels['telegram'] && (
              <div style={{ marginTop: "10px", padding: "0 10px" }}>
                <input
                  type="text"
                  placeholder="Dán mã Token từ @BotFather vào đây..."
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: "8px",
                    background: "rgba(0,0,0,0.4)", border: "1px solid rgba(36,161,222,0.3)",
                    color: "#fff", fontSize: "0.8rem", outline: "none",
                    fontFamily: "monospace"
                  }}
                  onClick={e => e.stopPropagation()}
                />
                <div style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.1)", position: "relative",
              }}><div style={{ width: "18px", height: "18px", borderRadius: "50%", background: "#fff", position: "absolute", top: "2px", transition: "left 0.3s", left: form.channels[ch.key] ? "20px" : "2px" }} /></div>
            )}
          </div>
          ))}
        </div>`;

// We will use regex to find the map block and replace it entirely to be safe
const fullReplace = \`          {([
            { key: "telegram", label: "Telegram", icon: "✈️", color: "#24A1DE" },
            { key: "zalo", label: "Zalo", icon: "💬", color: "#0068FF" },
            { key: "webchat", label: "Website Widget", icon: "🌐", color: "#00D4AA" },
          ] as const).map(ch => (
            <div key={ch.key} style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "10px 14px", borderRadius: "8px", border: \`1px solid \${form.channels[ch.key] ? \`\${ch.color}30\` : "rgba(255,255,255,0.06)"}\`, background: form.channels[ch.key] ? \`\${ch.color}08\` : "transparent", transition: "all 0.2s" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>  
                  <span style={{ fontSize: "1.2rem" }}>{ch.icon}</span>
                  <div>
                    <div style={{ fontSize: "0.82rem", color: "#E0E0E0", fontWeight: 600 }}>{ch.label}</div>
                    <div style={{ fontSize: "0.65rem", color: "#555" }}>{form.channels[ch.key] ? "Đã kết nối" : "Chưa kết nối"}</div>
                  </div>
                </div>
                <button onClick={() => setForm(f => ({ ...f, channels: { ...f.channels, [ch.key]: !f.channels[ch.key] } }))} style={{ width: "40px", height: "22px", borderRadius: "11px", border: "none", cursor: "pointer", transition: "background 0.3s", background: form.channels[ch.key] ? ch.color : "rgba(255,255,255,0.1)", position: "relative" }}>
                  <div style={{ width: "18px", height: "18px", borderRadius: "50%", background: "#fff", position: "absolute", top: "2px", transition: "left 0.3s", left: form.channels[ch.key] ? "20px" : "2px" }} />
                </button>
              </div>
              {ch.key === "telegram" && form.channels["telegram"] && (
                <div style={{ marginTop: "4px", padding: "0 4px" }}>
                  <input type="text" placeholder="Dán mã Token từ @BotFather vào đây..." value={form.telegramToken || ""} onChange={e => setForm(f => ({ ...f, telegramToken: e.target.value }))} style={{ width: "100%", padding: "8px 12px", borderRadius: "6px", background: "rgba(0,0,0,0.3)", border: "1px solid rgba(36,161,222,0.3)", color: "#fff", fontSize: "0.8rem", outline: "none", fontFamily: "monospace" }} onClick={e => e.stopPropagation()} />
                  <div style={{ fontSize: "0.65rem", color: "#24A1DE", marginTop: "6px", display: "flex", justifyContent: "space-between" }}>
                    <span>👉 Nhận Token bằng cách chat với @BotFather</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>\`;
      
// Extract everything before the channel map section and after
const indexStart = data.indexOf('{([');
const indexEnd = data.indexOf('</Section>', indexStart);

data = data.substring(0, indexStart) + fullReplace + data.substring(indexEnd + 10);
fs.writeFileSync(file, data);
console.log("Replaced perfectly");
