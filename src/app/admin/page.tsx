"use client";
import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Post = { id:string; title:string; slug:string; category:string; published:boolean; createdAt:string; coverImage?:string; excerpt?:string };
type Video = { id:string; title:string; youtubeId:string; category:string; published:boolean; createdAt:string };

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"posts"|"videos">("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:"", content:"", excerpt:"", category:"guide", youtubeId:"", description:"", published:false, coverImage:"" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    fetch("/api/posts").then(r=>r.json()).then(d => Array.isArray(d) ? setPosts(d) : setPosts([])).catch(()=>{});
    fetch("/api/videos").then(r=>r.json()).then(d => Array.isArray(d) ? setVideos(d) : setVideos([])).catch(()=>{});
  }, [status, router]);

  const uploadImage = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) { const { url } = await res.json(); setForm(f => ({...f, coverImage: url})); }
    setUploading(false);
  };

  const savePost = async () => {
    setSaving(true);
    const res = await fetch("/api/posts", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ title:form.title, content:form.content, excerpt:form.excerpt, category:form.category, coverImage:form.coverImage, published:form.published }) });
    if (res.ok) { const p = await res.json(); setPosts([p,...posts]); setShowForm(false); setForm({title:"",content:"",excerpt:"",category:"guide",youtubeId:"",description:"",published:false,coverImage:""}); }
    setSaving(false);
  };

  const saveVideo = async () => {
    setSaving(true);
    const res = await fetch("/api/videos", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ title:form.title, youtubeId:form.youtubeId, description:form.description, category:form.category, published:true }) });
    if (res.ok) { const v = await res.json(); setVideos([v,...videos]); setShowForm(false); setForm({title:"",content:"",excerpt:"",category:"guide",youtubeId:"",description:"",published:false,coverImage:""}); }
    setSaving(false);
  };

  if (status === "loading") return <div style={{minHeight:"100vh",background:"#0a0a0a",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>Loading...</div>;

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0a",color:"#e5e5e5"}}>
      <header style={{background:"rgba(10,10,10,0.95)",borderBottom:"1px solid rgba(255,255,255,0.06)",padding:"0 2rem"}}>
        <div style={{maxWidth:"1200px",margin:"0 auto",height:"72px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
            <Link href="/" style={{display:"flex",alignItems:"center",gap:"8px",fontWeight:800,fontSize:"1.2rem"}}>
              <img src="/logo.png" alt="KodaElite" width="36" height="36" style={{borderRadius:"8px"}} />
              <span className="gradient-text">KODA</span><span style={{color:"#666"}}>ELITE</span>
            </Link>
            <span style={{color:"#c0392b",fontSize:".75rem",fontWeight:700,background:"rgba(192,57,43,0.15)",padding:".2rem .6rem",borderRadius:"6px"}}>ADMIN</span>
          </div>
          <nav style={{display:"flex",gap:"1.5rem",alignItems:"center"}}>
            <Link href="/dashboard" style={{color:"#888",fontSize:".85rem"}}>Dashboard</Link>
            <Link href="/docs" style={{color:"#888",fontSize:".85rem"}}>Docs</Link>
            <span style={{color:"#555",fontSize:".8rem"}}>{session?.user?.email}</span>
          </nav>
        </div>
      </header>

      <div style={{maxWidth:"1200px",margin:"0 auto",padding:"2rem"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"2rem"}}>
          <div>
            <h1 style={{fontSize:"1.8rem",fontWeight:800}}>Content Manager</h1>
            <p style={{color:"#666",fontSize:".9rem"}}>Quản lý bài viết và video cho KodaElite</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} style={{padding:".6rem 1.4rem",background:"linear-gradient(135deg,#c0392b,#e74c3c)",color:"#fff",border:"none",borderRadius:"8px",fontSize:".9rem",fontWeight:600,cursor:"pointer"}}>+ Tạo Mới</button>
        </div>

        <div style={{display:"flex",gap:".5rem",marginBottom:"2rem"}}>
          {(["posts","videos"] as const).map(t => (
            <button key={t} onClick={() => {setTab(t);setShowForm(false)}} style={{padding:".5rem 1.2rem",borderRadius:"8px",border:"1px solid",borderColor:tab===t?"#c0392b":"rgba(255,255,255,0.1)",background:tab===t?"rgba(192,57,43,0.15)":"transparent",color:tab===t?"#e74c3c":"#888",cursor:"pointer",fontSize:".85rem",fontWeight:600}}>
              {t==="posts"?"📝 Bài Viết":"🎬 Video"} ({t==="posts"?posts.length:videos.length})
            </button>
          ))}
        </div>

        {showForm && (
          <div style={{background:"rgba(20,20,20,0.8)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"16px",padding:"2rem",marginBottom:"2rem"}}>
            <h3 style={{marginBottom:"1.5rem",fontWeight:700}}>{tab==="posts"?"📝 Tạo Bài Viết Mới":"🎬 Thêm Video Mới"}</h3>
            <div style={{display:"grid",gap:"1rem"}}>
              <div>
                <label style={{fontSize:".8rem",color:"#888",display:"block",marginBottom:".3rem"}}>Tiêu đề</label>
                <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Tiêu đề..." style={{width:"100%",padding:".7rem 1rem",background:"#111",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"8px",color:"#fff",fontSize:".9rem"}} />
              </div>
              {tab==="posts" ? (
                <>
                  <div>
                    <label style={{fontSize:".8rem",color:"#888",display:"block",marginBottom:".3rem"}}>Ảnh đại diện</label>
                    <input ref={fileRef} type="file" accept="image/*" onChange={e => { if(e.target.files?.[0]) uploadImage(e.target.files[0]); }} style={{display:"none"}} />
                    {form.coverImage ? (
                      <div style={{position:"relative",borderRadius:"12px",overflow:"hidden",maxWidth:"400px"}}>
                        <img src={form.coverImage} alt="cover" style={{width:"100%",height:"200px",objectFit:"cover",borderRadius:"12px"}} />
                        <div style={{position:"absolute",top:"8px",right:"8px",display:"flex",gap:".4rem"}}>
                          <button onClick={() => fileRef.current?.click()} style={{padding:".3rem .6rem",background:"rgba(0,0,0,0.7)",color:"#fff",border:"none",borderRadius:"6px",fontSize:".75rem",cursor:"pointer"}}>🔄 Đổi ảnh</button>
                          <button onClick={() => setForm({...form,coverImage:""})} style={{padding:".3rem .6rem",background:"rgba(192,57,43,0.8)",color:"#fff",border:"none",borderRadius:"6px",fontSize:".75rem",cursor:"pointer"}}>✕ Xóa</button>
                        </div>
                      </div>
                    ) : (
                      <div onClick={() => fileRef.current?.click()} onDragOver={e=>{e.preventDefault();e.currentTarget.style.borderColor="#c0392b"}} onDragLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.15)"}} onDrop={e=>{e.preventDefault();e.currentTarget.style.borderColor="rgba(255,255,255,0.15)";if(e.dataTransfer.files?.[0])uploadImage(e.dataTransfer.files[0])}} style={{border:"2px dashed rgba(255,255,255,0.15)",borderRadius:"12px",padding:"2.5rem",textAlign:"center",cursor:"pointer",transition:"border-color .2s",background:"rgba(255,255,255,0.02)"}}>
                        {uploading ? (
                          <p style={{color:"#c0392b",fontSize:".9rem"}}>⏳ Đang tải lên...</p>
                        ) : (
                          <>
                            <p style={{fontSize:"2rem",marginBottom:".5rem"}}>📷</p>
                            <p style={{color:"#888",fontSize:".85rem"}}>Click hoặc kéo thả ảnh vào đây</p>
                            <p style={{color:"#555",fontSize:".75rem",marginTop:".3rem"}}>PNG, JPG, WebP — tối đa 5MB</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={{fontSize:".8rem",color:"#888",display:"block",marginBottom:".3rem"}}>Tóm tắt</label>
                    <input value={form.excerpt} onChange={e=>setForm({...form,excerpt:e.target.value})} placeholder="Mô tả ngắn cho bài viết..." style={{width:"100%",padding:".7rem 1rem",background:"#111",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"8px",color:"#fff",fontSize:".9rem"}} />
                  </div>
                  <div>
                    <label style={{fontSize:".8rem",color:"#888",display:"block",marginBottom:".3rem"}}>Nội dung (Markdown)</label>
                    <textarea value={form.content} onChange={e=>setForm({...form,content:e.target.value})} rows={10} placeholder="Viết nội dung bài viết..." style={{width:"100%",padding:".7rem 1rem",background:"#111",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"8px",color:"#fff",fontSize:".9rem",resize:"vertical",fontFamily:"monospace"}} />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label style={{fontSize:".8rem",color:"#888",display:"block",marginBottom:".3rem"}}>YouTube Video ID</label>
                    <input value={form.youtubeId} onChange={e=>setForm({...form,youtubeId:e.target.value})} placeholder="vd: dQw4w9WgXcQ" style={{width:"100%",padding:".7rem 1rem",background:"#111",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"8px",color:"#fff",fontSize:".9rem"}} />
                  </div>
                  <div>
                    <label style={{fontSize:".8rem",color:"#888",display:"block",marginBottom:".3rem"}}>Mô tả</label>
                    <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} placeholder="Mô tả video..." style={{width:"100%",padding:".7rem 1rem",background:"#111",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"8px",color:"#fff",fontSize:".9rem",resize:"vertical"}} />
                  </div>
                </>
              )}
              <div style={{display:"flex",gap:"1rem",flexWrap:"wrap"}}>
                <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={{padding:".5rem 1rem",background:"#111",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"8px",color:"#fff",fontSize:".85rem"}}>
                  <option value="guide">📖 Hướng dẫn</option><option value="tutorial">🎓 Tutorial</option><option value="news">📰 Tin tức</option><option value="case-study">📊 Case Study</option>
                </select>
                {tab==="posts" && <label style={{display:"flex",alignItems:"center",gap:".5rem",color:"#888",fontSize:".85rem",cursor:"pointer"}}><input type="checkbox" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})} /> Xuất bản ngay</label>}
              </div>
              <div style={{display:"flex",gap:"1rem"}}>
                <button onClick={tab==="posts"?savePost:saveVideo} disabled={saving} style={{padding:".6rem 1.4rem",background:"linear-gradient(135deg,#c0392b,#e74c3c)",color:"#fff",border:"none",borderRadius:"8px",fontSize:".9rem",fontWeight:600,cursor:"pointer",opacity:saving?.6:1}}>{saving?"Đang lưu...":"💾 Lưu"}</button>
                <button onClick={()=>setShowForm(false)} style={{padding:".6rem 1.4rem",background:"transparent",color:"#888",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"8px",fontSize:".9rem",cursor:"pointer"}}>Hủy</button>
              </div>
            </div>
          </div>
        )}

        {tab === "posts" ? (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:"1.2rem"}}>
            {posts.length===0 && <div style={{textAlign:"center",padding:"3rem",color:"#555",gridColumn:"1/-1"}}>Chưa có bài viết nào. Nhấn &quot;Tạo Mới&quot; để bắt đầu!</div>}
            {posts.map(p => (
              <div key={p.id} style={{background:"rgba(20,20,20,0.6)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"16px",overflow:"hidden",transition:"all .3s",cursor:"pointer"}} onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(192,57,43,0.4)";e.currentTarget.style.transform="translateY(-2px)"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";e.currentTarget.style.transform="translateY(0)"}}>
                <div style={{aspectRatio:"16/9",background:p.coverImage?`url(${p.coverImage}) center/cover`:"linear-gradient(135deg,#1a1a2e,#16213e)",position:"relative"}}>
                  {!p.coverImage && <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:"3rem",opacity:.3}}>📝</span></div>}
                  <div style={{position:"absolute",top:"10px",left:"10px",display:"flex",gap:".4rem"}}>
                    <span style={{fontSize:".65rem",padding:".2rem .5rem",borderRadius:"4px",background:p.published?"rgba(39,174,96,0.85)":"rgba(255,165,0,0.85)",color:"#fff",fontWeight:600,backdropFilter:"blur(4px)"}}>{p.published?"PUBLISHED":"DRAFT"}</span>
                    <span style={{fontSize:".65rem",padding:".2rem .5rem",borderRadius:"4px",background:"rgba(192,57,43,0.85)",color:"#fff",fontWeight:600,backdropFilter:"blur(4px)"}}>{p.category.toUpperCase()}</span>
                  </div>
                </div>
                <div style={{padding:"1.2rem"}}>
                  <h3 style={{fontWeight:700,fontSize:"1rem",marginBottom:".4rem",lineHeight:1.3}}>{p.title}</h3>
                  {p.excerpt && <p style={{color:"#888",fontSize:".8rem",marginBottom:".5rem",lineHeight:1.4,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{p.excerpt}</p>}
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <span style={{color:"#555",fontSize:".75rem"}}>{new Date(p.createdAt).toLocaleDateString("vi-VN")}</span>
                    <button style={{padding:".3rem .7rem",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"6px",color:"#888",fontSize:".75rem",cursor:"pointer"}}>✏️ Sửa</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:"1.2rem"}}>
            {videos.length===0 && <div style={{textAlign:"center",padding:"3rem",color:"#555",gridColumn:"1/-1"}}>Chưa có video nào. Nhấn &quot;Tạo Mới&quot; để thêm!</div>}
            {videos.map(v => (
              <div key={v.id} style={{background:"rgba(20,20,20,0.6)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"16px",overflow:"hidden",transition:"all .3s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(192,57,43,0.4)";e.currentTarget.style.transform="translateY(-2px)"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";e.currentTarget.style.transform="translateY(0)"}}>
                <div style={{aspectRatio:"16/9",background:`url(https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg) center/cover`,position:"relative"}}>
                  <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.3)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <div style={{width:"48px",height:"48px",borderRadius:"50%",background:"rgba(192,57,43,0.9)",display:"flex",alignItems:"center",justifyContent:"center"}}><svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg></div>
                  </div>
                </div>
                <div style={{padding:"1rem"}}>
                  <h3 style={{fontWeight:600,fontSize:".9rem",marginBottom:".3rem"}}>{v.title}</h3>
                  <span style={{fontSize:".7rem",color:"#666"}}>{new Date(v.createdAt).toLocaleDateString("vi-VN")}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
