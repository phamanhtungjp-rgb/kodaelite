"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) { setError("Email hoặc mật khẩu không đúng"); return; }
    router.push("/dashboard");
  };

  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#050505",padding:"2rem"}}>
      <div style={{width:"100%",maxWidth:"420px"}}>
        <div style={{textAlign:"center",marginBottom:"2.5rem"}}>
          <Link href="/" style={{textDecoration:"none",display:"inline-flex",alignItems:"center",gap:"10px"}}>
            <img src="/logo.png" alt="KodaElite" width="40" height="40" style={{borderRadius:"6px",opacity:0.9}} />
            <span style={{fontFamily:"'Cinzel', serif",fontSize:"1.2rem",fontWeight:700,color:"#F0F0F0",letterSpacing:"0.08em"}}>
              KODA<span style={{color:"#00D4AA"}}>ELITE</span>
            </span>
          </Link>
        </div>
        <div style={{background:"#121212",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"8px",padding:"2.5rem"}}>
          <h1 style={{fontFamily:"'Cinzel', serif",fontSize:"1.3rem",fontWeight:700,color:"#F0F0F0",marginBottom:"0.5rem"}}>Đăng Nhập</h1>
          <p style={{fontSize:"0.85rem",color:"#6a6a6a",marginBottom:"2rem",lineHeight:1.6}}>Chào mừng trở lại! Đăng nhập để quản lý doanh nghiệp.</p>
          {error && <div style={{background:"rgba(255,71,87,0.1)",border:"1px solid rgba(255,71,87,0.3)",color:"#FF4757",padding:"0.7rem 1rem",fontSize:"0.82rem",borderRadius:"6px",marginBottom:"1.5rem"}}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{marginBottom:"1.2rem"}}>
              <label style={{display:"block",fontSize:"0.78rem",color:"#999",marginBottom:"0.5rem",fontWeight:500}}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required style={{width:"100%",padding:"0.75rem 1rem",background:"#0D0D0D",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"6px",color:"#E0E0E0",fontSize:"0.88rem",outline:"none"}} />
            </div>
            <div style={{marginBottom:"1.8rem"}}>
              <label style={{display:"block",fontSize:"0.78rem",color:"#999",marginBottom:"0.5rem",fontWeight:500}}>Mật khẩu</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{width:"100%",padding:"0.75rem 1rem",background:"#0D0D0D",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"6px",color:"#E0E0E0",fontSize:"0.88rem",outline:"none"}} />
            </div>
            <button type="submit" disabled={loading} style={{width:"100%",padding:"0.85rem",background:"#00D4AA",color:"#050505",border:"none",borderRadius:"6px",fontSize:"0.88rem",fontWeight:700,cursor:"pointer",transition:"all 0.3s",opacity:loading?0.6:1}}>
              {loading ? "Đang xử lý..." : "Đăng Nhập"}
            </button>
          </form>
          <p style={{textAlign:"center",marginTop:"1.5rem",fontSize:"0.82rem",color:"#555"}}>
            Chưa có tài khoản? <Link href="/register" style={{color:"#00D4AA",fontWeight:600}}>Đăng ký miễn phí</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
