"use client";
import Link from "next/link";

export default function HomePage() {
  return (
    <div style={{background:"#050505",color:"#E0E0E0",minHeight:"100vh"}}>

      {/* COMMAND BAR */}
      <header className="command-bar">
        <div className="command-bar-inner">
          <Link href="/" className="command-bar-logo">
            <img src="/logo.png" alt="KodaElite" width="30" height="30" style={{borderRadius:"4px",opacity:0.9}} />
            <span>KODA<span className="logo-accent">ELITE</span></span>
          </Link>
          <nav className="command-bar-nav">
            <Link href="#kha-nang">Khả năng</Link>
            <Link href="#roi">Giá trị</Link>
            <Link href="/docs">Tài liệu</Link>
            <Link href="/login" className="cta-enter">Thiết lập</Link>
          </nav>
        </div>
      </header>

      {/* ═══ SEQUENCE 1: THE PAIN — 1 câu, full screen ═══ */}
      <section style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",background:"#020202",position:"relative"}}>
        <div style={{textAlign:"center",maxWidth:"900px",padding:"0 2rem"}}>
          <p style={{fontFamily:"var(--font-body)",fontSize:"0.72rem",letterSpacing:"0.35em",textTransform:"uppercase",color:"#555",marginBottom:"3rem",opacity:0,animation:"fadeInUp 1s var(--ease-luxury) 0.3s forwards",fontWeight:500}}>
            Kodaelite • Hậu Cứ Tri Thức
          </p>
          <h1 style={{fontFamily:"var(--font-title)",fontSize:"clamp(2.2rem, 5vw, 4rem)",fontWeight:400,color:"#F0F0F0",textAlign:"center",lineHeight:1.4,opacity:0,transform:"translateY(30px)",animation:"revealText 1.2s var(--ease-luxury) 0.6s forwards"}}>
            Sếp đang chìm trong{" "}
            <span style={{color:"#00D4AA",fontWeight:700,textShadow:"0 0 60px rgba(0,212,170,0.4)"}}>1,000 tin nhắn</span>{" "}
            mỗi ngày?
          </h1>
          <p style={{fontFamily:"var(--font-body)",fontSize:"1rem",color:"#b8b8b8",marginTop:"2.5rem",opacity:0,animation:"fadeInUp 1s var(--ease-luxury) 1.5s forwards",lineHeight:1.9,fontWeight:400}}>
            Cuộn xuống để thấy giải pháp.
          </p>
        </div>
        <div style={{position:"absolute",bottom:"2.5rem",opacity:0,animation:"fadeInUp 1s var(--ease-luxury) 2s forwards"}}>
          <svg width="24" height="36" viewBox="0 0 24 36" fill="none">
            <rect x="8" y="1" width="8" height="14" rx="4" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>
            <circle cx="12" cy="7" r="2" fill="#00D4AA"><animate attributeName="cy" values="6;12;6" dur="1.5s" repeatCount="indefinite"/></circle>
          </svg>
        </div>
      </section>

      {/* ═══ SEQUENCE 2: THE CORE — Logo Sphere ═══ */}
      <section style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:"3rem",background:"#050505",position:"relative"}}>
        <div className="core-glow" />
        <div className="core-sphere">
          <img src="/logo.png" alt="KodaElite" width="130" height="130" style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",zIndex:2,borderRadius:"50%",opacity:0.85,filter:"drop-shadow(0 0 25px rgba(0,212,170,0.35))"}} />
        </div>
        <div style={{textAlign:"center",maxWidth:"650px",position:"relative",zIndex:1}}>
          <p style={{fontFamily:"var(--font-title)",fontSize:"0.65rem",letterSpacing:"0.4em",textTransform:"uppercase",color:"#00D4AA",marginBottom:"1.5rem",fontWeight:500}}>
            The Core
          </p>
          <h2 style={{fontFamily:"var(--font-title)",fontSize:"clamp(1.5rem, 3.5vw, 2.5rem)",fontWeight:400,color:"#F0F0F0",lineHeight:1.5}}>
            Một bộ não duy nhất.<br/>
            <span style={{color:"#00D4AA",fontWeight:700}}>Xử lý tất cả.</span>
          </h2>
          <p style={{fontFamily:"var(--font-body)",fontSize:"1rem",color:"#b8b8b8",marginTop:"2rem",lineHeight:1.9,fontWeight:400}}>
            KodaElite kết nối mọi kênh chat, tự động bóc tách lệnh,
            phân tích cảm xúc đội ngũ, và cảnh báo rủi ro — trong thời gian thực.
          </p>
        </div>
      </section>

      {/* ═══ SEQUENCE 3: CAPABILITIES — Glassmorphism ═══ */}
      <section id="kha-nang" style={{padding:"8rem 0",background:"#050505"}}>
        <div style={{maxWidth:"1400px",margin:"0 auto",padding:"0 2rem"}}>
          <div style={{textAlign:"center",marginBottom:"4rem"}}>
            <p style={{fontFamily:"var(--font-title)",fontSize:"0.7rem",letterSpacing:"0.25em",textTransform:"uppercase",color:"#00D4AA",marginBottom:"0.8rem",fontWeight:500}}>Khả năng</p>
            <h2 style={{fontFamily:"var(--font-title)",fontSize:"clamp(1.5rem, 3vw, 2.5rem)",fontWeight:700,color:"#F0F0F0",marginBottom:"0.8rem"}}>Vũ Khí Của Người Lãnh Đạo</h2>
            <p style={{fontFamily:"var(--font-body)",fontSize:"1.05rem",color:"#b8b8b8",fontWeight:400}}>Không chỉ là dashboard — đây là trung tâm chỉ huy</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2, 1fr)",gap:"1.5rem",maxWidth:"1100px",margin:"0 auto"}}>
            {[
              {icon:"🗺️",title:"Logic Map",desc:"AI tự động bóc tách lệnh từ chat. Ai nhận? Deadline khi nào? Trạng thái tâm lý ra sao? Tất cả trên một bản đồ."},
              {icon:"🌡️",title:"Sentiment Heatmap",desc:"Bản đồ nhiệt cảm xúc đội ngũ. Phát hiện quá tải, xung đột ngầm trước khi chúng bùng nổ."},
              {icon:"⏱️",title:"Time Slider",desc:"Du hành thời gian. Replay lệnh đã ra, simulate tương lai dựa trên tốc độ làm việc hiện tại."},
              {icon:"👁️",title:"Privacy Ghost",desc:"Camera phát hiện người lạ → tự động blur dữ liệu tài chính. Sếp là người duy nhất được thấy."},
            ].map((f,i) => (
              <div key={i} className="glass-card" style={{padding:"3rem 2.5rem"}}>
                <span style={{fontSize:"2.2rem",display:"block",marginBottom:"1.2rem"}}>{f.icon}</span>
                <h3 style={{fontFamily:"var(--font-title)",fontSize:"1.1rem",fontWeight:700,letterSpacing:"0.04em",marginBottom:"1rem",color:"#F0F0F0"}}>{f.title}</h3>
                <p style={{fontFamily:"var(--font-body)",fontSize:"0.95rem",color:"#b8b8b8",lineHeight:1.9,fontWeight:400}}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SEQUENCE 4: THE HANDSHAKE — MEGA CARDS ═══ */}
      <section style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",background:"#020202"}}>
        <div style={{textAlign:"center",maxWidth:"900px",padding:"0 2rem",width:"100%"}}>
          <p style={{fontFamily:"var(--font-body)",fontSize:"0.7rem",letterSpacing:"0.35em",textTransform:"uppercase",color:"#555",marginBottom:"2.5rem",fontWeight:500}}>
            Chọn vũ khí của Sếp
          </p>
          <h2 style={{fontFamily:"var(--font-title)",fontSize:"clamp(1.5rem, 3.5vw, 2.5rem)",fontWeight:400,color:"#F0F0F0",lineHeight:1.5,marginBottom:"3rem"}}>
            Sếp muốn tôi tóm tắt{" "}
            <span style={{color:"#00D4AA",textShadow:"0 0 40px rgba(0,212,170,0.3)"}}>24 giờ qua</span>
            {" "}trong...
          </h2>
          {/* MEGA CARDS — 2 cards 40% each */}
          <div style={{display:"flex",gap:"2rem",justifyContent:"center",maxWidth:"900px",margin:"0 auto"}}>
            <Link href="/login" style={{textDecoration:"none",flex:"0 0 42%"}}>
              <div className="glass-card" style={{padding:"3rem 2rem",textAlign:"center",cursor:"pointer",minHeight:"240px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",transition:"all 0.5s cubic-bezier(0.16,1,0.3,1)"}}>
                <span style={{fontSize:"4rem",display:"block",marginBottom:"1.5rem",filter:"drop-shadow(0 0 20px rgba(0,212,170,0.2))"}}>📝</span>
                <span style={{fontFamily:"var(--font-title)",fontSize:"1.2rem",fontWeight:700,color:"#F0F0F0",letterSpacing:"0.08em",marginBottom:"0.8rem",display:"block"}}>MỘT CÂU THÔI</span>
                <span style={{fontFamily:"var(--font-body)",fontSize:"0.85rem",color:"#999",lineHeight:1.7,fontWeight:400}}>Tóm gọn, tinh chất, nhanh như laser</span>
              </div>
            </Link>
            <Link href="/login" style={{textDecoration:"none",flex:"0 0 42%"}}>
              <div className="glass-card" style={{padding:"3rem 2rem",textAlign:"center",cursor:"pointer",minHeight:"240px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",transition:"all 0.5s cubic-bezier(0.16,1,0.3,1)"}}>
                <span style={{fontSize:"4rem",display:"block",marginBottom:"1.5rem",filter:"drop-shadow(0 0 20px rgba(0,212,170,0.2))"}}>��</span>
                <span style={{fontFamily:"var(--font-title)",fontSize:"1.2rem",fontWeight:700,color:"#F0F0F0",letterSpacing:"0.08em",marginBottom:"0.8rem",display:"block"}}>BIỂU ĐỒ TOÀN CẢNH</span>
                <span style={{fontFamily:"var(--font-body)",fontSize:"0.85rem",color:"#999",lineHeight:1.7,fontWeight:400}}>Dashboard trực quan, dữ liệu sống</span>
              </div>
            </Link>
          </div>
          <p style={{fontFamily:"var(--font-body)",fontSize:"0.78rem",color:"#3a3a3a",marginTop:"2.5rem",fontWeight:400}}>
            Cả hai đều dẫn đến trợ lý riêng của Sếp.
          </p>
        </div>
      </section>

      {/* ═══ SEQUENCE 5: ROI — NO BOXES, NEON NUMBERS ═══ */}
      <section id="roi" style={{padding:"10rem 0",background:"#050505"}}>
        <div style={{maxWidth:"1400px",margin:"0 auto",padding:"0 2rem"}}>
          <div style={{textAlign:"center",marginBottom:"5rem"}}>
            <p style={{fontFamily:"var(--font-title)",fontSize:"0.7rem",letterSpacing:"0.25em",textTransform:"uppercase",color:"#00D4AA",marginBottom:"0.8rem",fontWeight:500}}>Giá trị</p>
            <h2 style={{fontFamily:"var(--font-title)",fontSize:"clamp(1.5rem, 3vw, 2.5rem)",fontWeight:700,color:"#F0F0F0",marginBottom:"0.8rem"}}>ROI Của Sự Thấu Thị</h2>
            <p style={{fontFamily:"var(--font-body)",fontSize:"1.05rem",color:"#b8b8b8",fontWeight:400}}>Không phải bảng giá — đây là những gì Sếp nhận được</p>
          </div>
          {/* NO BOXES — just floating giant numbers with neon glow */}
          <div style={{display:"flex",justifyContent:"center",gap:"6rem",maxWidth:"1100px",margin:"0 auto",marginBottom:"5rem"}}>
            {[
              {num:"1,200",unit:"phút/tháng",desc:"Thời gian tiết kiệm"},
              {num:"30%",unit:"giảm rủi ro",desc:"AI phát hiện trước Sếp"},
              {num:"24/7",unit:"giám sát",desc:"Bot không bao giờ ngủ"},
            ].map((r,i) => (
              <div key={i} style={{textAlign:"center",flex:1}}>
                <div style={{fontFamily:"var(--font-mono)",fontSize:"clamp(4rem, 8vw, 7rem)",fontWeight:800,color:"#00D4AA",lineHeight:1,textShadow:"0 0 80px rgba(0,212,170,0.3), 0 0 40px rgba(0,212,170,0.15)",marginBottom:"1rem"}}>
                  {r.num}
                </div>
                <div style={{fontFamily:"var(--font-body)",fontSize:"1rem",color:"#E0E0E0",fontWeight:600,marginBottom:"0.5rem"}}>{r.unit}</div>
                <div style={{fontFamily:"var(--font-body)",fontSize:"0.85rem",color:"#6a6a6a",fontWeight:400}}>{r.desc}</div>
              </div>
            ))}
          </div>
          <div style={{textAlign:"center"}}>
            <Link href="/login">
              <button className="cta-final" style={{fontSize:"0.85rem",padding:"1.4rem 4rem"}}>Thiết lập trợ lý riêng cho Sếp</button>
            </Link>
            <p style={{fontFamily:"var(--font-body)",fontSize:"0.78rem",color:"#3a3a3a",marginTop:"1.5rem",fontWeight:400}}>
              Bắt đầu miễn phí • Không cần thẻ tín dụng
            </p>
          </div>
        </div>
      </section>

      {/* ═══ SEQUENCE 6: SOCIAL PROOF ═══ */}
      <section style={{padding:"7rem 0",background:"#020202"}}>
        <div style={{maxWidth:"1400px",margin:"0 auto",padding:"0 2rem"}}>
          <div style={{textAlign:"center",marginBottom:"3.5rem"}}>
            <p style={{fontFamily:"var(--font-title)",fontSize:"0.7rem",letterSpacing:"0.25em",textTransform:"uppercase",color:"#00D4AA",marginBottom:"0.8rem",fontWeight:500}}>Đồng minh</p>
            <h2 style={{fontFamily:"var(--font-title)",fontSize:"clamp(1.5rem, 3vw, 2.5rem)",fontWeight:700,color:"#F0F0F0"}}>Những Người Đã Chọn Thấu Thị</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1.5rem",maxWidth:"1100px",margin:"0 auto"}}>
            {[
              {quote:"Trước đây tôi tốn 2 tiếng mỗi sáng đọc chat. Giờ chỉ cần 5 phút xem bản tóm tắt.",name:"CEO công ty F&B",role:"50 nhân viên"},
              {quote:"Sentiment Heatmap cứu team tôi khi phát hiện trưởng phòng kinh doanh đang quá tải.",name:"CTO Startup EdTech",role:"Series A"},
              {quote:"Cảm giác như có một trợ lý riêng 24/7 mà không ai trong công ty biết.",name:"Founder Agency",role:"20 nhân viên"},
            ].map((t,i) => (
              <div key={i} className="glass-card" style={{padding:"2.5rem",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
                <p style={{fontFamily:"var(--font-body)",fontSize:"0.95rem",color:"#b8b8b8",lineHeight:1.9,fontStyle:"italic",marginBottom:"2rem",fontWeight:400}}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <p style={{fontFamily:"var(--font-title)",fontSize:"0.78rem",letterSpacing:"0.08em",color:"#F0F0F0"}}>{t.name}</p>
                  <p style={{fontFamily:"var(--font-mono)",fontSize:"0.7rem",color:"#6a6a6a",marginTop:"0.3rem"}}>{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="war-footer">
        <div style={{maxWidth:"1400px",margin:"0 auto",padding:"0 2rem"}}>
          <p className="war-footer-brand">KODAELITE • HẬU CỨ TRI THỨC</p>
          <div style={{display:"flex",justifyContent:"center",gap:"2.5rem",marginTop:"1.5rem"}}>
            <Link href="/docs" style={{fontSize:"0.8rem",color:"#3a3a3a",fontWeight:400}}>Tài liệu</Link>
            <Link href="/blog" style={{fontSize:"0.8rem",color:"#3a3a3a",fontWeight:400}}>Insights</Link>
            <Link href="/admin" style={{fontSize:"0.8rem",color:"#3a3a3a",fontWeight:400}}>Admin</Link>
          </div>
          <p style={{fontFamily:"var(--font-mono)",fontSize:"0.65rem",color:"#2a2a2a",marginTop:"2rem"}}>
            © 2026 KodaElite. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
