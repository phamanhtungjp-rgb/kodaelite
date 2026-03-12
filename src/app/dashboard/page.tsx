"use client";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useSocket } from "@/hooks/useSocket";
import Link from "next/link";

interface DashboardData {
  stats: { totalConversations: number; totalMessages: number; totalKnowledge: number; activeBots: number; botStatus: string };
  dailyChart: { day: string; count: number }[];
  recentConversations: { id: string; customerName: string; channel: string; status: string; lastMessage: string; updatedAt: string }[];
}

function Counter({ target, suffix="" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const steps = 30, inc = target / steps;
    let cur = 0;
    const iv = setInterval(() => {
      cur += inc;
      if (cur >= target) { setVal(target); clearInterval(iv); }
      else setVal(Math.round(cur));
    }, 25);
    return () => clearInterval(iv);
  }, [target]);
  return <>{val}{suffix}</>;
}

function timeAgo(d: string) {
  const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m}p trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h trước`;
  return `${Math.floor(h / 24)}d trước`;
}

const sentimentData = [
  { name: "Nguyễn Văn A", dept: "Sales", scores: [0.8, 0.7, 0.6, 0.4, 0.5, 0.3, 0.4] },
  { name: "Trần Thị B", dept: "Support", scores: [0.6, 0.7, 0.8, 0.8, 0.7, 0.8, 0.9] },
  { name: "Lê Văn C", dept: "Dev", scores: [0.9, 0.9, 0.8, 0.7, 0.8, 0.9, 0.8] },
  { name: "Phạm D", dept: "Marketing", scores: [0.5, 0.6, 0.7, 0.7, 0.8, 0.7, 0.6] },
  { name: "Hoàng E", dept: "Sales", scores: [0.7, 0.5, 0.3, 0.2, 0.3, 0.4, 0.5] },
  { name: "Vũ F", dept: "CS", scores: [0.8, 0.8, 0.7, 0.8, 0.9, 0.8, 0.7] },
];
const days7 = ["Thứ 2","Thứ 3","Thứ 4","Thứ 5","Thứ 6","Thứ 7","CN"];
function sentColor(s: number) {
  if (s >= 0.7) return "rgba(46, 213, 115, 0.65)";
  if (s >= 0.4) return "rgba(255, 165, 2, 0.55)";
  return "rgba(255, 71, 87, 0.65)";
}

const logicNodes = [
  { id:1, to:"Trưởng Sales", task:"Báo cáo doanh thu Q1", deadline:"15/02", status:"pending", x:18, y:40 },
  { id:2, to:"Giám đốc công nghệ", task:"Review hệ thống bảo mật", deadline:"12/02", status:"done", x:72, y:40 },
  { id:3, to:"NV Sales A", task:"Gọi 50 KH tiềm năng", deadline:"11/02", status:"overdue", x:8, y:75 },
  { id:4, to:"NV Sales B", task:"Chốt deal ACME Corp", deadline:"14/02", status:"in-progress", x:28, y:75 },
  { id:5, to:"Quản lý Nhân sự", task:"Tuyển 2 Dev Senior", deadline:"28/02", status:"pending", x:45, y:55 },
  { id:6, to:"Trưởng nhóm phát triển", task:"Triển khai phần bản sản xuất v2.1", deadline:"13/02", status:"in-progress", x:62, y:75 },
  { id:7, to:"DevOps", task:"Thiết lập giám sát", deadline:"16/02", status:"pending", x:82, y:75 },
];
const nColor: Record<string,string> = { pending:"#FFA502", done:"#2ED573", overdue:"#FF4757", "in-progress":"#00D4AA" };
const nLabel: Record<string,string> = { pending:"Chờ", done:"Xong", overdue:"Trễ", "in-progress":"Đang làm" };

const glass = {
  background: "rgba(18, 18, 18, 0.65)",
  backdropFilter: "blur(16px) saturate(1.3)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "4px",
  transition: "all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)",
} as React.CSSProperties;

export default function DashboardPage() {
  const { data: session } = useSession();
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const { connected, notifications } = useSocket();

  // ── Socket: Live stats update ──
  useEffect(() => {
    if (!connected) return;
    const handleStatsUpdate = () => {
      fetch("/api/dashboard/stats")
        .then(r => r.json())
        .then(d => setDashData(d));
    };
    // Re-fetch when we get a socket reconnect (means new data may exist)
    handleStatsUpdate();
  }, [connected]);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then(r => r.json())
      .then(d => { setDashData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const stats = dashData ? [
    { icon:"💬", label:"Tổng tin nhắn", value: dashData.stats.totalMessages, live: true },
    { icon:"🤖", label:"Bot hoạt động", value: dashData.stats.activeBots, live: true },
    { icon:"📋", label:"Cơ sở kiến thức", value: dashData.stats.totalKnowledge, live: false },
    { icon:"👥", label:"Cuộc hội thoại", value: dashData.stats.totalConversations, live: false },
  ] : [
    { icon:"💬", label:"Tổng tin nhắn", value: 0, live: false },
    { icon:"🤖", label:"Bot hoạt động", value: 0, live: false },
    { icon:"📋", label:"Cơ sở kiến thức", value: 0, live: false },
    { icon:"👥", label:"Cuộc hội thoại", value: 0, live: false },
  ];

  const maxMsg = dashData ? Math.max(...dashData.dailyChart.map(d => d.count), 1) : 1;

  return (
    <div style={{padding:"0"}}>
      {/* GREETING — fits inside sidebar layout */}
      <div style={{marginBottom:"2rem"}}>
        <h1 style={{fontFamily:"'Cinzel', serif",fontSize:"clamp(1.3rem, 2.5vw, 1.8rem)",fontWeight:700,color:"#F0F0F0",display:"flex",alignItems:"center",gap:"0.5rem"}}>
          Chào, {session?.user?.name || "Sếp"} <span className="pulse-dot" />
        </h1>
        <p style={{fontSize:"0.82rem",color:"#555",marginTop:"0.3rem",fontFamily:"'JetBrains Mono', monospace"}}>
          War Room{mounted && ` • ${new Date().toLocaleDateString("vi-VN", {weekday:"long"})} • ${new Date().toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"})}`}
        </p>
      </div>

      {/* ═══ STATS ROW ═══ */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1rem",marginBottom:"1.5rem"}}>
        {stats.map((s,i) => (
          <div key={i} style={{...glass,padding:"1.8rem 1.5rem"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"0.8rem"}}>
              <span style={{fontSize:"1.2rem"}}>{s.icon}</span>
              {s.live && !loading && <span className="pulse-dot" />}
            </div>
            <div style={{fontFamily:"'JetBrains Mono', monospace",fontSize:"clamp(2rem, 3.5vw, 3rem)",fontWeight:800,color:"#F0F0F0",lineHeight:1}}>
              {loading ? "—" : <Counter target={s.value} />}
            </div>
            <div style={{fontSize:"0.82rem",color:"#6a6a6a",marginTop:"0.6rem",fontWeight:500}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ═══ BENTO ROW 1: LOGIC MAP + SENTIMENT ═══ */}
      <div style={{display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:"1rem",marginBottom:"1rem"}}>
        {/* LOGIC MAP */}
        <div style={{...glass,padding:"1.8rem",minHeight:"400px"}}>
          <div style={{fontFamily:"'Cinzel', serif",fontSize:"0.65rem",letterSpacing:"0.2em",textTransform:"uppercase",color:"#6a6a6a",marginBottom:"1.2rem",display:"flex",alignItems:"center",gap:"0.5rem"}}>
            🗺️ Logic Map — Phân quyền lệnh <span className="pulse-dot" />
          </div>
          <div style={{position:"relative",height:"320px",background:"#080808",border:"1px solid rgba(255,255,255,0.04)",borderRadius:"4px",overflow:"hidden"}}>
            <svg width="100%" height="100%" style={{position:"absolute",top:0,left:0}}>
              <defs>
                <linearGradient id="flowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(0,212,170,0.05)" />
                  <stop offset="50%" stopColor="rgba(0,212,170,0.3)" />
                  <stop offset="100%" stopColor="rgba(0,212,170,0.05)" />
                </linearGradient>
              </defs>
              <line x1="45%" y1="15%" x2="18%" y2="37%" stroke="url(#flowGrad)" strokeWidth="2" strokeDasharray="6,4"><animate attributeName="stroke-dashoffset" values="0;-20" dur="2s" repeatCount="indefinite"/></line>
              <line x1="45%" y1="15%" x2="45%" y2="52%" stroke="rgba(255,165,2,0.2)" strokeWidth="2" strokeDasharray="6,4"><animate attributeName="stroke-dashoffset" values="0;-20" dur="2.5s" repeatCount="indefinite"/></line>
              <line x1="45%" y1="15%" x2="72%" y2="37%" stroke="url(#flowGrad)" strokeWidth="2" strokeDasharray="6,4"><animate attributeName="stroke-dashoffset" values="0;-20" dur="2s" repeatCount="indefinite"/></line>
              <line x1="18%" y1="43%" x2="8%" y2="72%" stroke="rgba(255,71,87,0.2)" strokeWidth="2" strokeDasharray="6,4"><animate attributeName="stroke-dashoffset" values="0;-20" dur="1.8s" repeatCount="indefinite"/></line>
              <line x1="18%" y1="43%" x2="28%" y2="72%" stroke="rgba(0,212,170,0.2)" strokeWidth="2" strokeDasharray="6,4"><animate attributeName="stroke-dashoffset" values="0;-20" dur="1.8s" repeatCount="indefinite"/></line>
              <line x1="72%" y1="43%" x2="62%" y2="72%" stroke="rgba(0,212,170,0.2)" strokeWidth="2" strokeDasharray="6,4"><animate attributeName="stroke-dashoffset" values="0;-20" dur="1.8s" repeatCount="indefinite"/></line>
              <line x1="72%" y1="43%" x2="82%" y2="72%" stroke="rgba(255,165,2,0.2)" strokeWidth="2" strokeDasharray="6,4"><animate attributeName="stroke-dashoffset" values="0;-20" dur="1.8s" repeatCount="indefinite"/></line>
            </svg>
            <div style={{position:"absolute",left:"45%",top:"12%",transform:"translate(-50%,-50%)",background:"#00D4AA",color:"#050505",padding:"0.5rem 1.5rem",fontSize:"0.85rem",fontWeight:800,fontFamily:"'Cinzel', serif",letterSpacing:"0.1em",boxShadow:"0 0 30px rgba(0,212,170,0.25)"}}>CEO</div>
            {logicNodes.map(n => (
              <div key={n.id} style={{position:"absolute",left:`${n.x}%`,top:`${n.y}%`,transform:"translate(-50%,-50%)",background:"rgba(18,18,18,0.9)",backdropFilter:"blur(8px)",border:`1.5px solid ${nColor[n.status]}44`,padding:"0.5rem 0.8rem",maxWidth:"170px",borderRadius:"4px"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.4rem",marginBottom:"0.2rem"}}>
                  <span style={{color:nColor[n.status],fontWeight:700,fontSize:"0.72rem"}}>{n.to}</span>
                  <span style={{fontFamily:"'JetBrains Mono', monospace",fontSize:"0.5rem",color:nColor[n.status],background:`${nColor[n.status]}15`,padding:"0.1rem 0.35rem",borderRadius:"2px"}}>{nLabel[n.status]}</span>
                </div>
                <div style={{color:"#b8b8b8",fontSize:"0.68rem",lineHeight:1.5}}>{n.task}</div>
                <div style={{fontFamily:"'JetBrains Mono', monospace",fontSize:"0.55rem",color:"#555",marginTop:"0.2rem"}}>⏰ {n.deadline}</div>
              </div>
            ))}
          </div>
        </div>

        {/* SENTIMENT HEATMAP */}
        <div style={{...glass,padding:"1.8rem",minHeight:"400px"}}>
          <div style={{fontFamily:"'Cinzel', serif",fontSize:"0.65rem",letterSpacing:"0.2em",textTransform:"uppercase",color:"#6a6a6a",marginBottom:"1.2rem"}}>
            🌡️ Sentiment Heatmap — Cảm xúc đội ngũ
          </div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"separate",borderSpacing:"4px"}}>
              <thead>
                <tr>
                  <th style={{textAlign:"left",padding:"0.5rem",color:"#555",fontWeight:600,fontSize:"0.7rem",border:"none"}}>Nhân viên</th>
                  {days7.map(d => <th key={d} style={{padding:"0.4rem",color:"#6a6a6a",fontWeight:600,fontSize:"0.65rem",textAlign:"center",border:"none"}}>{d}</th>)}
                </tr>
              </thead>
              <tbody>
                {sentimentData.map((emp,i) => (
                  <tr key={i}>
                    <td style={{padding:"0.5rem",color:"#E0E0E0",whiteSpace:"nowrap",fontWeight:500,fontSize:"0.75rem",border:"none"}}>
                      {emp.name} <span style={{color:"#3a3a3a",fontSize:"0.6rem"}}>{emp.dept}</span>
                    </td>
                    {emp.scores.map((s,j) => (
                      <td key={j} style={{padding:"3px",textAlign:"center",border:"none"}}>
                        <div style={{width:"36px",height:"36px",borderRadius:"6px",background:sentColor(s),display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto",fontFamily:"'JetBrains Mono', monospace",fontSize:"0.6rem",color:"#fff",fontWeight:600}}>
                          {Math.round(s*100)}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{display:"flex",gap:"1.5rem",marginTop:"1rem",fontSize:"0.7rem",color:"#6a6a6a",fontWeight:500}}>
            <span>🟢 Tốt (≥70)</span> <span>🟡 Áp lực (40-69)</span> <span>🔴 Quá tải (&lt;40)</span>
          </div>
        </div>
      </div>

      {/* ═══ BENTO ROW 2: CHART + CONVERSATIONS ═══ */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem",marginBottom:"1rem"}}>
        <div style={{...glass,padding:"1.8rem",minHeight:"300px"}}>
          <div style={{fontFamily:"'Cinzel', serif",fontSize:"0.65rem",letterSpacing:"0.2em",textTransform:"uppercase",color:"#6a6a6a",marginBottom:"1.2rem"}}>📊 Hoạt động 7 ngày</div>
          <div style={{display:"flex",alignItems:"flex-end",gap:"0.4rem",height:"200px",paddingTop:"0.5rem"}}>
            {(dashData?.dailyChart || []).map((d,i) => (
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:"0.3rem"}}>
                <span style={{fontFamily:"'JetBrains Mono', monospace",fontSize:"0.6rem",color:"#6a6a6a",fontWeight:600}}>{d.count}</span>
                <div style={{width:"100%",maxWidth:"42px",height:`${Math.max((d.count/maxMsg)*160, 6)}px`,background:"linear-gradient(to top, rgba(0,212,170,0.3), #00D4AA)",borderRadius:"3px 3px 0 0",transition:"height 0.6s cubic-bezier(0.34,1.56,0.64,1)",boxShadow:"0 0 10px rgba(0,212,170,0.1)"}} />
                <span style={{fontSize:"0.6rem",color:"#555",fontWeight:500}}>{d.day}</span>
              </div>
            ))}
            {!dashData && Array.from({length:7}).map((_,i) => (
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
                <div style={{width:"100%",maxWidth:"42px",height:"30px",background:"#1a1a1a",borderRadius:"3px"}} />
              </div>
            ))}
          </div>
        </div>

        <div style={{...glass,padding:"1.8rem",minHeight:"300px"}}>
          <div style={{fontFamily:"'Cinzel', serif",fontSize:"0.65rem",letterSpacing:"0.2em",textTransform:"uppercase",color:"#6a6a6a",marginBottom:"1rem"}}>💬 Hội thoại gần đây</div>
          <div style={{display:"flex",flexDirection:"column",gap:"0.5rem"}}>
            {(dashData?.recentConversations || []).slice(0,5).map((c,i) => (
              <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0.7rem 0.8rem",background:"rgba(10,10,10,0.6)",border:"1px solid rgba(255,255,255,0.04)",borderRadius:"4px"}}>
                <div>
                  <div style={{fontSize:"0.82rem",color:"#E0E0E0",fontWeight:600}}>{c.customerName || "Khách"}</div>
                  <div style={{fontSize:"0.7rem",color:"#555",marginTop:"0.15rem"}}>{c.lastMessage?.slice(0,45) || "..."}</div>
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{fontFamily:"'JetBrains Mono', monospace",fontSize:"0.6rem",color:c.status==="active" ? "#00D4AA" : "#3a3a3a",fontWeight:600}}>{c.status==="active" ? "● LIVE" : "○ DONE"}</div>
                  <div style={{fontSize:"0.55rem",color:"#3a3a3a",marginTop:"0.15rem",fontFamily:"'JetBrains Mono', monospace"}}>{timeAgo(c.updatedAt)}</div>
                </div>
              </div>
            ))}
            {(!dashData || dashData.recentConversations.length === 0) && (
              <div style={{textAlign:"center",padding:"2.5rem",color:"#3a3a3a",fontSize:"0.82rem"}}>Chưa có hội thoại</div>
            )}
          </div>
        </div>
      </div>

      {/* ═══ TIME SLIDER ═══ */}
      <div style={{...glass,padding:"1.8rem",marginBottom:"1rem"}}>
        <div style={{fontFamily:"'Cinzel', serif",fontSize:"0.65rem",letterSpacing:"0.2em",textTransform:"uppercase",color:"#6a6a6a",marginBottom:"1rem"}}>⏱️ Time Slider — Du hành thời gian</div>
        <div style={{position:"relative",height:"90px",background:"#080808",border:"1px solid rgba(255,255,255,0.04)",display:"flex",alignItems:"center",padding:"0 2rem",borderRadius:"4px",overflow:"hidden"}}>
          <div style={{position:"absolute",top:"50%",left:"2rem",right:"2rem",height:"3px",background:"#1a1a1a",transform:"translateY(-50%)",borderRadius:"2px"}}>
            <div style={{width:"60%",height:"100%",background:"linear-gradient(to right, rgba(0,212,170,0.3), #00D4AA)",borderRadius:"2px",boxShadow:"0 0 15px rgba(0,212,170,0.2)"}} />
          </div>
          {["06:00","08:00","10:00","12:00","14:00","16:00","18:00","20:00","22:00"].map((t,i) => (
            <div key={i} style={{position:"absolute",left:`${6+i*11}%`,top:"50%",transform:"translate(-50%,-50%)",display:"flex",flexDirection:"column",alignItems:"center",gap:"0.3rem"}}>
              <div style={{width:i<5?"10px":"7px",height:i<5?"10px":"7px",borderRadius:"50%",background:i<5?"#00D4AA":"#1a1a1a",border:i<5?"none":"1.5px solid #2a2a2a"}} />
              <span style={{fontFamily:"'JetBrains Mono', monospace",fontSize:"0.55rem",color:i<5?"#6a6a6a":"#2a2a2a",marginTop:"1rem",fontWeight:500}}>{t}</span>
            </div>
          ))}
          <div style={{position:"absolute",left:"60%",top:"50%",transform:"translate(-50%,-50%)",width:"16px",height:"16px",borderRadius:"50%",background:"#00D4AA",boxShadow:"0 0 20px rgba(0,212,170,0.5)",zIndex:2}} />
        </div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:"0.7rem",fontSize:"0.68rem",color:"#555",fontWeight:500}}>
          <span>← Replay quá khứ</span>
          <span style={{fontFamily:"'JetBrains Mono', monospace",color:"#6a6a6a",fontWeight:600}}>{mounted ? `Hôm nay, ${new Date().toLocaleDateString("vi-VN")}` : "Hôm nay"}</span>
          <span>Simulate tương lai →</span>
        </div>
      </div>

      {/* BOT STATUS */}
      <div style={{...glass,padding:"1.2rem 1.5rem",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
          <span style={{fontFamily:"'Cinzel', serif",fontSize:"0.65rem",letterSpacing:"0.15em",textTransform:"uppercase",color:"#3a3a3a"}}>Bot Status</span>
          <span style={{fontFamily:"'JetBrains Mono', monospace",fontSize:"0.78rem",color:dashData?.stats.botStatus==="active"?"#00D4AA":"#FF4757",fontWeight:700}}>
            {dashData?.stats.botStatus==="active" ? "● ONLINE" : "○ OFFLINE"}
          </span>
        </div>
        <div style={{display:"flex",gap:"1.5rem"}}>
          <Link href="/dashboard/config" style={{fontSize:"0.75rem",color:"#555",fontWeight:500}}>⚙️ Cấu hình</Link>
          <Link href="/dashboard/knowledge" style={{fontSize:"0.75rem",color:"#555",fontWeight:500}}>📚 Knowledge</Link>
        </div>
      </div>
    </div>
  );
}
