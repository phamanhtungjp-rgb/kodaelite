"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

/**
 * QR Bridge — Scan QR to connect phone → dashboard
 * Flow: Generate unique ID → show QR → phone scans →
 *       poll server → "explosion" transition → redirect dashboard
 */

export default function QRBridgePage() {
  const router = useRouter();
  const [bridgeId] = useState(() => Math.random().toString(36).slice(2, 10));
  const [status, setStatus] = useState<"waiting" | "scanning" | "connected" | "exploding">("waiting");
  const [dots, setDots] = useState("");

  // Animated dots
  useEffect(() => {
    const iv = setInterval(() => setDots(d => d.length >= 3 ? "" : d + "."), 600);
    return () => clearInterval(iv);
  }, []);

  // Poll for connection (simulated)
  const checkConnection = useCallback(async () => {
    try {
      const res = await fetch(`/api/qr-bridge?id=${bridgeId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.connected) {
          setStatus("connected");
          setTimeout(() => setStatus("exploding"), 800);
          setTimeout(() => router.push("/dashboard"), 2200);
        }
      }
    } catch { /* polling silently */ }
  }, [bridgeId, router]);

  useEffect(() => {
    if (status !== "waiting" && status !== "scanning") return;
    const iv = setInterval(checkConnection, 3000);
    return () => clearInterval(iv);
  }, [status, checkConnection]);

  // QR URL
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`https://kodaelite.com/api/qr-bridge?id=${bridgeId}&action=connect`)}&bgcolor=0B0B0B&color=00D4AA`;

  // Simulated connect (for demo)
  const simulateConnect = () => {
    setStatus("scanning");
    setTimeout(() => setStatus("connected"), 1500);
    setTimeout(() => setStatus("exploding"), 2300);
    setTimeout(() => router.push("/dashboard"), 3500);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      background: "#050505", position: "relative", overflow: "hidden",
    }}>
      {/* Explosion animation */}
      {status === "exploding" && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 50,
          background: "radial-gradient(circle, rgba(0,212,170,0.4) 0%, rgba(0,212,170,0) 70%)",
          animation: "explode 1.5s ease-out forwards",
        }} />
      )}

      {/* Content */}
      <div style={{
        textAlign: "center", zIndex: 10,
        opacity: status === "exploding" ? 0 : 1,
        transform: status === "exploding" ? "scale(0.8)" : "scale(1)",
        transition: "all 0.8s cubic-bezier(0.4,0,0.2,1)",
      }}>
        <div style={{
          fontFamily: "'Cinzel', serif", fontSize: "1.2rem", fontWeight: 700,
          color: "#F0F0F0", letterSpacing: "0.08em", marginBottom: "2rem",
        }}>
          KODA<span style={{color: "#00D4AA"}}>ELITE</span>
        </div>

        {status === "waiting" && (
          <>
            <div style={{
              background: "rgba(18,18,18,0.6)", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "12px", padding: "2rem", marginBottom: "1.5rem",
              boxShadow: "0 0 60px rgba(0,212,170,0.1)",
            }}>
              <img src={qrUrl} alt="QR Code" width={200} height={200}
                style={{ borderRadius: "8px", opacity: 0.95 }} />
            </div>
            <div style={{ color: "#E0E0E0", fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.4rem" }}>
              Quét QR để kết nối{dots}
            </div>
            <div style={{ color: "#555", fontSize: "0.75rem", marginBottom: "2rem" }}>
              Mở Zalo hoặc Telegram → Quét mã QR
            </div>
            <button onClick={simulateConnect} style={{
              background: "transparent", border: "1px solid rgba(255,255,255,0.1)",
              color: "#6a6a6a", padding: "0.5rem 1.5rem", borderRadius: "6px",
              fontSize: "0.72rem", cursor: "pointer", transition: "all 0.2s",
            }}>
              Bỏ qua → Vào Dashboard
            </button>
          </>
        )}

        {status === "scanning" && (
          <div style={{ color: "#00D4AA", fontSize: "1rem", fontWeight: 600 }}>
            📱 Đang kết nối{dots}
          </div>
        )}

        {status === "connected" && (
          <div style={{
            color: "#00D4AA", fontSize: "1.2rem", fontWeight: 700,
            animation: "fadeInUp 0.5s ease",
          }}>
            ✅ Kết nối thành công!
          </div>
        )}
      </div>

      <style>{`
        @keyframes explode {
          0% { transform: scale(0); opacity: 1; }
          50% { transform: scale(2); opacity: 0.8; }
          100% { transform: scale(4); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
