"use client";
import { useState, useEffect, useRef } from "react";
import { useSocket } from "@/hooks/useSocket";

export default function LiveBell() {
  const { notifications, clearNotifications } = useSocket();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const prevCount = useRef(0);

  // Show toast on new notifications
  useEffect(() => {
    if (notifications.length > prevCount.current && notifications.length > 0) {
      setToast(notifications[0].text);
      const t = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(t);
    }
    prevCount.current = notifications.length;
  }, [notifications]);

  const count = notifications.length;

  return (
    <>
      {/* TOAST — slides in from top right */}
      {toast && (
        <div style={{
          position: "fixed", top: "1rem", right: "4.5rem", zIndex: 200,
          background: "rgba(0,212,170,0.12)", backdropFilter: "blur(12px)",
          border: "1px solid rgba(0,212,170,0.3)", borderRadius: "10px",
          padding: "0.6rem 1rem", maxWidth: "300px",
          animation: "slideIn 0.3s ease-out",
          display: "flex", alignItems: "center", gap: "0.5rem",
        }}>
          <span style={{ fontSize: "1rem" }}>💬</span>
          <span style={{ fontSize: "0.72rem", color: "#E0E0E0", fontFamily: "'JetBrains Mono', monospace" }}>
            {toast}
          </span>
        </div>
      )}

      {/* BELL BUTTON */}
      <div style={{ position: "fixed", top: "1rem", right: "1.5rem", zIndex: 150 }}>
        <button
          onClick={() => { setOpen(!open); if (open) clearNotifications(); }}
          style={{
            position: "relative", background: "rgba(18,18,18,0.7)", backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.06)", borderRadius: "50%",
            width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", fontSize: "1.1rem", transition: "all 0.2s",
          }}
        >
          🔔
          {count > 0 && (
            <span style={{
              position: "absolute", top: "-2px", right: "-2px",
              width: "16px", height: "16px", borderRadius: "50%",
              background: "#FF4757", color: "#fff", fontSize: "0.55rem",
              display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700,
              animation: "pulse 1s ease-in-out 3",
            }}>
              {count > 9 ? "9+" : count}
            </span>
          )}
        </button>

        {/* DROPDOWN */}
        {open && (
          <div style={{
            position: "absolute", top: "48px", right: 0, width: "300px",
            background: "rgba(18,18,18,0.95)", backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)", overflow: "hidden",
          }}>
            <div style={{ padding: "0.8rem 1rem", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#E0E0E0" }}>Thông báo</span>
              {count > 0 && (
                <button onClick={() => { clearNotifications(); setOpen(false); }} style={{ background: "none", border: "none", color: "#00D4AA", fontSize: "0.65rem", cursor: "pointer" }}>
                  Xóa tất cả
                </button>
              )}
            </div>
            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
              {notifications.length === 0 ? (
                <div style={{ padding: "2rem 1rem", textAlign: "center", color: "#555", fontSize: "0.72rem" }}>
                  Không có thông báo mới
                </div>
              ) : (
                notifications.map(n => (
                  <div key={n.id} style={{ padding: "0.6rem 1rem", borderBottom: "1px solid rgba(255,255,255,0.04)", display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
                    <span style={{ fontSize: "0.8rem", marginTop: "2px" }}>💬</span>
                    <div>
                      <div style={{ fontSize: "0.72rem", color: "#E0E0E0" }}>{n.text}</div>
                      <div style={{ fontSize: "0.6rem", color: "#555", marginTop: "2px" }}>
                        {n.time.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes slideIn {
          from { transform: translateX(100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
      `}</style>
    </>
  );
}
