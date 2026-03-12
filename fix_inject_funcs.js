const fs = require('fs');
const file = '/opt/kodabot/src/app/dashboard/config/page.tsx';
let data = fs.readFileSync(file, 'utf8');

const target = '  const handleSave = async () => {';

const injection = `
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
        const r2 = await fetch("/api/channel");
        const d2 = await r2.json();
        if (d2.channels) setChannelConns(d2.channels);
      } else {
        alert(d.error || "Kết nối thất bại!");
      }
    } catch { alert("Lỗi kết nối. Vui lòng thử lại."); }
    setConnecting(null);
  };

  const disconnectChannel = async (chId: string) => {
    if (!confirm("Bạn có chắc muốn ngắt kết nối kênh này?")) return;
    try {
      await fetch("/api/channel", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId: chId })
      });
      setChannelConns(prev => prev.filter((c: any) => c.id !== chId));
    } catch { alert("Lỗi khi ngắt kết nối."); }
  };

  const handleSave = async () => {`;

data = data.replace(target, injection);

fs.writeFileSync(file, data);
console.log("=== Functions injected successfully ===");
