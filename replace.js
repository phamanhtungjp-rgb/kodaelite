const fs = require('fs');
const path = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let d = fs.readFileSync(path, 'utf8');

const t = `<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>  
                <span style={{ fontSize: "1.2rem" }}>{ch.icon}</span>
                <div>
                  <div style={{ fontSize: "0.82rem", color: "#E0E0E0", fontWeight: 6
00 }}>{ch.label}</div>
                  <div style={{ fontSize: "0.65rem", color: "#555" }}>{form.channels
[ch.key] ? "Đã kết nối" : "Chưa kết nối"}</div>
                </div>
              </div>`;

const r = `<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>  
                <span style={{ fontSize: "1.2rem" }}>{ch.icon}</span>
                <div>
                  <div style={{ fontSize: "0.82rem", color: "#E0E0E0", fontWeight: 6
00 }}>{ch.label}</div>
                  {ch.key !== 'telegram' && <div style={{ fontSize: "0.65rem", color: "#555" }}>{form.channels[ch.key] ? "Đã kết nối" : "Chưa kết nối"}</div>}
                </div>
              </div>`;

const t2 = `          ))}
        </div>`;

const r2 = `          </div>
             {ch.key === 'telegram' && form.channels['telegram'] && (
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
                <div style={{ fontSize: "0.65rem", color: "#24A1DE", marginTop: "6px", display: "flex", justifyContent: "space-between" }}>
                  <span>Nhận Token bằng cách chat với @BotFather</span>
                  <span>Đã kết nối</span>
                </div>
              </div>
            )}
          </div>
          ))}
        </div>`;

d = d.replace(t, r);
d = d.replace(t2, r2);

fs.writeFileSync(path, d);
console.log("Replaced JS via Script");
