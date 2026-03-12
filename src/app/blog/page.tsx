"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

type Post = { id:string; title:string; slug:string; excerpt?:string; coverImage?:string; category:string; createdAt:string; author?:{name:string} };

const tabs = [
  { key: "all", label: "TẤT CẢ", icon: "🔥" },
  { key: "news", label: "TIN TỨC", icon: "📰" },
  { key: "case-study", label: "CASE STUDY", icon: "📊" },
  { key: "guide", label: "HƯỚNG DẪN", icon: "📖" },
  { key: "tutorial", label: "TUTORIAL", icon: "🎓" },
];

const catColors: Record<string,string> = { news:"#e74c3c", "case-study":"#8e44ad", guide:"#27ae60", tutorial:"#2980b9" };

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [active, setActive] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts").then(r=>r.json()).then(d => { setPosts(Array.isArray(d)?d:[]); setLoading(false); }).catch(()=>setLoading(false));
  }, []);

  const filtered = active === "all" ? posts : posts.filter(p => p.category === active);

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0a",color:"#e5e5e5"}}>
      <header style={{position:"fixed",top:0,width:"100%",zIndex:50,background:"rgba(10,10,10,0.88)",backdropFilter:"blur(16px)",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
        <div className="container" style={{height:"72px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <Link href="/" style={{display:"flex",alignItems:"center",gap:"10px",fontSize:"1.4rem",fontWeight:800}}>
            <img src="/logo.png" alt="KodaElite" width="38" height="38" style={{borderRadius:"8px"}} />
            <span className="gradient-text">KODA</span><span style={{color:"#ccc"}}>ELITE</span>
          </Link>
          <nav style={{display:"flex",gap:"2rem",alignItems:"center"}}>
            <Link href="/" style={{color:"#888",fontSize:".9rem"}}>Trang chủ</Link>
            <Link href="/docs" style={{color:"#888",fontSize:".9rem"}}>Tài liệu</Link>
            <Link href="/blog" style={{color:"#c0392b",fontSize:".9rem",fontWeight:600}}>Blog</Link>
            <Link href="/login" style={{padding:".45rem 1.2rem",background:"linear-gradient(135deg,#c0392b,#e74c3c)",color:"#fff",borderRadius:"8px",fontSize:".85rem",fontWeight:600}}>Đăng nhập</Link>
          </nav>
        </div>
      </header>

      <div style={{paddingTop:"120px",maxWidth:"1200px",margin:"0 auto",padding:"120px 1.5rem 4rem"}}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <h1 style={{fontSize:"2.2rem",fontWeight:800,marginBottom:".5rem"}}>Tin Tức &amp; Insights</h1>
          <p style={{color:"#888",fontSize:"1rem"}}>Cập nhật mới nhất từ KodaElite</p>
        </div>

        <div style={{display:"flex",gap:".5rem",justifyContent:"center",marginBottom:"2.5rem",flexWrap:"wrap"}}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActive(t.key)} style={{padding:".5rem 1.2rem",borderRadius:"20px",border:"1px solid",borderColor:active===t.key?"#c0392b":"rgba(255,255,255,0.1)",background:active===t.key?"rgba(192,57,43,0.15)":"transparent",color:active===t.key?"#e74c3c":"#888",cursor:"pointer",fontSize:".8rem",fontWeight:600,transition:"all .2s"}}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{textAlign:"center",padding:"4rem",color:"#555"}}>Đang tải...</div>
        ) : filtered.length === 0 ? (
          <div style={{textAlign:"center",padding:"4rem"}}>
            <p style={{fontSize:"3rem",marginBottom:"1rem"}}>📭</p>
            <p style={{color:"#555",fontSize:"1rem"}}>Chưa có bài viết nào trong danh mục này</p>
          </div>
        ) : (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:"1.5rem"}}>
            {filtered.map(p => (
              <article key={p.id} style={{background:"rgba(20,20,20,0.6)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"16px",overflow:"hidden",transition:"all .3s",cursor:"pointer"}} onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(192,57,43,0.4)";e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 12px 40px rgba(0,0,0,0.4)"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                <div style={{aspectRatio:"16/9",background:p.coverImage?`url(${p.coverImage}) center/cover`:"linear-gradient(135deg,#1a1a2e,#16213e)",position:"relative"}}>
                  {!p.coverImage && <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:"3rem",opacity:.3}}>📝</span></div>}
                  <div style={{position:"absolute",top:"12px",left:"12px"}}>
                    <span style={{fontSize:".7rem",padding:".25rem .7rem",borderRadius:"6px",background:catColors[p.category]||"#c0392b",color:"#fff",fontWeight:700}}>{p.category.toUpperCase().replace("-"," ")}</span>
                  </div>
                </div>
                <div style={{padding:"1.3rem"}}>
                  <h2 style={{fontWeight:700,fontSize:"1.05rem",marginBottom:".5rem",lineHeight:1.4}}>{p.title}</h2>
                  {p.excerpt && <p style={{color:"#888",fontSize:".85rem",marginBottom:".8rem",lineHeight:1.5,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical" as const,overflow:"hidden"}}>{p.excerpt}</p>}
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <span style={{color:"#555",fontSize:".75rem"}}>{new Date(p.createdAt).toLocaleDateString("vi-VN")}</span>
                    <span style={{color:"#c0392b",fontSize:".8rem",fontWeight:600}}>Đọc thêm →</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
