const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

const target = `<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "1.2rem" }}>{ch.icon}</span>
                <div>
                  <div style={{ fontSize: "0.82rem", color: "#E0E0E0", fontWeight: 600 }}>{ch.label}</div>
                  <div style={{ fontSize: "0.65rem", color: "#555" }}>{form.channels[ch.key] ? "Đã kết nối" : "Chưa kết nối"}</div>
                </div>
              </div>`;

const inject = \`<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "1.2rem" }}>{ch.icon}</span>
                <div>
                  <div style={{ fontSize: "0.82rem", color: "#E0E0E0", fontWeight: 600 }}>{ch.label}</div>
                   {ch.key !== 'telegram' && <div style={{ fontSize: "0.65rem", color: "#555" }}>{form.channels[ch.key] ? "Đã kết nối" : "Chưa kết nối"}</div>}
                </div>
              </div>
              
              {ch.key === 'telegram' && form.channels['telegram'] && (
                <div style={{ flex: 1, padding: "0 20px" }} onClick={e => e.stopPropagation()}>
                    <input 
                      type="text" 
                      placeholder="Dán mã Token từ @BotFather..." 
                      style={{ 
                        width: "100%", padding: "8px 12px", borderRadius: "6px", 
                        border: "1px solid rgba(255,255,255,0.1)", background: "rgba(0,0,0,0.3)",
                        color: "#fff", fontSize: "0.8rem", outline: "none"
                      }}
                    />
                </div>
              )}\`;

data = data.replace(target, inject);
fs.writeFileSync(file, data);
console.log("Patched page.tsx successfully");
