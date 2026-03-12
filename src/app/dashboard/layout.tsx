"use client";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

// Lazy-load Privacy Ghost (no SSR)
const PrivacyGhost = dynamic(() => import("@/components/PrivacyGhost"), { ssr: false });
const LiveBell = dynamic(() => import("@/components/LiveBell"), { ssr: false });

const navItems = [
  { href: "/dashboard", icon: "📊", label: "Tổng quan" },
  { href: "/dashboard/conversations", icon: "💬", label: "Hội thoại" },
  { href: "/dashboard/knowledge", icon: "📚", label: "Kiến thức" },
  { href: "/dashboard/config", icon: "⚙️", label: "Cấu hình Bot" },
  { href: "/dashboard/team", icon: "👥", label: "Đội nhóm" },
  { href: "/dashboard/billing", icon: "💳", label: "Gói dịch vụ" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const userName = session?.user?.name || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <div className={`dash-layout ${collapsed ? "collapsed" : ""}`}>
      {/* SIDEBAR */}
      <aside className="dash-sidebar">
        <div className="sidebar-header">
          <Link href="/" className="sidebar-logo">
            {!collapsed && <><span className="logo-k">KODA</span><span style={{color:"#00D4AA"}}>ELITE</span></>}
            {collapsed && <span className="logo-k" style={{color:"#00D4AA"}}>K</span>}
          </Link>
          <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? "→" : "←"}
          </button>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <Link key={item.href} href={item.href}
              className={`nav-item ${pathname === item.href ? "active" : ""}`}>
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span className="nav-label">{item.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          {/* USER ACCOUNT */}
          <div style={{padding: collapsed ? "0.5rem" : "0.8rem", borderTop:"1px solid rgba(255,255,255,0.06)"}}>
            <div
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              style={{display:"flex",alignItems:"center",gap:"0.7rem",cursor:"pointer",padding:"0.5rem",borderRadius:"6px",transition:"background 0.2s"}}
            >
              <div style={{width:"32px",height:"32px",borderRadius:"50%",background:"rgba(0,212,170,0.15)",display:"flex",alignItems:"center",justifyContent:"center",color:"#00D4AA",fontWeight:700,fontSize:"0.82rem",flexShrink:0}}>
                {userInitial}
              </div>
              {!collapsed && (
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:"0.78rem",fontWeight:600,color:"#E0E0E0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{userName}</div>
                  <div style={{fontSize:"0.62rem",color:"#555",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{session?.user?.email}</div>
                </div>
              )}
            </div>
            {userMenuOpen && (
              <div style={{marginTop:"0.5rem",background:"rgba(10,10,10,0.9)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"6px",padding:"0.5rem",fontSize:"0.78rem"}}>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  style={{width:"100%",padding:"0.5rem 0.8rem",background:"transparent",border:"none",color:"#FF4757",cursor:"pointer",textAlign:"left",borderRadius:"4px",fontSize:"0.78rem"}}
                >
                  🚪 Đăng xuất
                </button>
              </div>
            )}
          </div>
          {!collapsed && (
            <div className="plan-badge">
              <span className="plan-dot"></span>
              Starter Plan
            </div>
          )}
        </div>
      </aside>

      {/* MAIN */}
      <div className="dash-main">
        <main className="dash-content" style={{paddingTop:"1.5rem"}}>
          {children}
        </main>
      </div>

      {/* LIVE BELL */}
      <LiveBell />

      {/* PRIVACY GHOST */}
      <PrivacyGhost awayTimeout={60} defaultEnabled={false} />
    </div>
  );
}
