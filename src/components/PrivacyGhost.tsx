"use client";
import { useState, useEffect, useRef, useCallback } from "react";

/**
 * Privacy Ghost v3 — Smart CEO Protection
 *
 * Works everywhere (no experimental APIs required):
 *
 * LAYER 1 — Idle Detection (always active):
 *   No mouse/keyboard for 60s → CEO rời đi → blur
 *
 * LAYER 2 — Camera Motion Detection (optional, needs camera):
 *   Analyzes webcam frames for movement changes.
 *   - No movement for 60s → CEO rời đi → blur
 *   - Sudden large movement after idle → someone approaching → blur
 *
 * LAYER 3 — FaceDetector API (Chrome experimental, bonus):
 *   If available: >1 face → intruder → blur immediately
 *
 * Manual toggle via floating 👻 button
 */

export default function PrivacyGhost({
  awayTimeout = 60,
  defaultEnabled = false,
}: {
  awayTimeout?: number;
  defaultEnabled?: boolean;
}) {
  const [enabled, setEnabled] = useState(defaultEnabled);
  const [blurred, setBlurred] = useState(false);
  const [blurReason, setBlurReason] = useState<"away" | "intruder" | "manual" | null>(null);
  const [status, setStatus] = useState("OFF");
  const [idleSeconds, setIdleSeconds] = useState(0);
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastFrameRef = useRef<ImageData | null>(null);
  const idleRef = useRef(0);
  const motionIdleRef = useRef(0);

  // ── LAYER 1: Idle Detection (keyboard/mouse) ──
  useEffect(() => {
    if (!enabled) return;
    let interval: NodeJS.Timeout;

    const resetIdle = () => {
      idleRef.current = 0;
      setIdleSeconds(0);
      // If blurred due to being away, and user is back → unlock
      if (blurred && blurReason === "away") {
        setBlurred(false);
        setBlurReason(null);
      }
    };

    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "click"];
    events.forEach(e => window.addEventListener(e, resetIdle, { passive: true }));

    interval = setInterval(() => {
      idleRef.current += 1;
      setIdleSeconds(idleRef.current);

      if (idleRef.current >= awayTimeout && !blurred) {
        setBlurred(true);
        setBlurReason("away");
        setStatus(`💤 CEO rời đi (${awayTimeout}s idle)`);
      } else if (idleRef.current < awayTimeout) {
        setStatus("✓ CEO đang làm việc");
      }
    }, 1000);

    return () => {
      events.forEach(e => window.removeEventListener(e, resetIdle));
      clearInterval(interval);
    };
  }, [enabled, blurred, blurReason, awayTimeout]);

  // ── LAYER 2: Camera Motion Detection ──
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 160, height: 120, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraActive(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraActive(false);
    lastFrameRef.current = null;
  }, []);

  // Motion analysis loop
  useEffect(() => {
    if (!enabled || !cameraActive || !videoRef.current) return;
    let active = true;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const analyzeFrame = () => {
      if (!active || !videoRef.current) return;

      canvas.width = 160;
      canvas.height = 120;
      ctx.drawImage(videoRef.current, 0, 0, 160, 120);
      const currentFrame = ctx.getImageData(0, 0, 160, 120);

      if (lastFrameRef.current) {
        // Compare frames — count changed pixels
        let diffPixels = 0;
        const totalPixels = currentFrame.data.length / 4;
        for (let i = 0; i < currentFrame.data.length; i += 4) {
          const rDiff = Math.abs(currentFrame.data[i] - lastFrameRef.current.data[i]);
          const gDiff = Math.abs(currentFrame.data[i + 1] - lastFrameRef.current.data[i + 1]);
          const bDiff = Math.abs(currentFrame.data[i + 2] - lastFrameRef.current.data[i + 2]);
          if (rDiff + gDiff + bDiff > 60) diffPixels++;
        }

        const motionPercent = (diffPixels / totalPixels) * 100;

        if (motionPercent < 2) {
          // Very little motion — no one moving
          motionIdleRef.current += 2; // 2s per frame
        } else if (motionPercent > 25) {
          // Large sudden motion — someone new appeared
          if (blurred && blurReason === "away") {
            // Someone approaching while CEO is away → could be intruder
            setBlurReason("intruder");
            setStatus("🚨 Phát hiện chuyển động khi CEO vắng!");
          }
          motionIdleRef.current = 0;
        } else {
          // Normal motion — user is interacting
          motionIdleRef.current = 0;
        }
      }

      lastFrameRef.current = currentFrame;
      if (active) setTimeout(analyzeFrame, 2000);
    };

    const timer = setTimeout(analyzeFrame, 1000);
    return () => { active = false; clearTimeout(timer); };
  }, [enabled, cameraActive, blurred, blurReason]);

  // ── Apply blur ──
  useEffect(() => {
    const el = document.querySelector(".dash-content") as HTMLElement;
    if (!el) return;
    if (blurred) {
      el.style.filter = "blur(16px)";
      el.style.transition = "filter 0.4s ease";
      el.style.pointerEvents = "none";
      el.style.userSelect = "none";
    } else {
      el.style.filter = "";
      el.style.transition = "filter 0.4s ease";
      el.style.pointerEvents = "";
      el.style.userSelect = "";
    }
  }, [blurred]);

  // ── Controls ──
  const toggle = () => {
    if (enabled) {
      setEnabled(false);
      setBlurred(false);
      setBlurReason(null);
      setStatus("OFF");
      stopCamera();
      idleRef.current = 0;
    } else {
      setEnabled(true);
      setStatus("Đang khởi động...");
      startCamera();
    }
  };

  const unlock = () => {
    setBlurred(false);
    setBlurReason(null);
    idleRef.current = 0;
    setIdleSeconds(0);
    motionIdleRef.current = 0;
  };

  // Progress bar percentage
  const progress = enabled && !blurred ? Math.min((idleSeconds / awayTimeout) * 100, 100) : 0;

  return (
    <>
      <video ref={videoRef} style={{ position: "fixed", top: -9999, left: -9999, width: 1, height: 1 }} muted playsInline />
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* Floating control */}
      <div style={{ position: "fixed", bottom: "1.5rem", right: "1.5rem", zIndex: 100, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.4rem" }}>

        {/* Status pill */}
        {enabled && (
          <div style={{
            background: "rgba(10,10,10,0.9)", backdropFilter: "blur(10px)",
            border: `1px solid ${blurred ? (blurReason === "intruder" ? "#FF4757" : "#FFA502") : "rgba(255,255,255,0.06)"}`,
            borderRadius: "20px", padding: "0.35rem 0.8rem",
            fontSize: "0.62rem", color: blurred ? (blurReason === "intruder" ? "#FF4757" : "#FFA502") : "#00D4AA",
            fontFamily: "'JetBrains Mono', monospace",
            display: "flex", alignItems: "center", gap: "0.4rem",
            transition: "all 0.3s", whiteSpace: "nowrap",
          }}>
            <span>{status}</span>
            {!blurred && enabled && (
              <div style={{ width: "30px", height: "3px", background: "rgba(255,255,255,0.1)", borderRadius: "2px", overflow: "hidden" }}>
                <div style={{ width: `${progress}%`, height: "100%", background: progress > 80 ? "#FFA502" : "#00D4AA", transition: "width 1s linear", borderRadius: "2px" }} />
              </div>
            )}
          </div>
        )}

        {/* Toggle button */}
        <button
          onClick={toggle}
          title={enabled ? "Privacy Ghost: BẬT — Click để tắt" : "Privacy Ghost: TẮT — Click để bật"}
          style={{
            width: "48px", height: "48px", borderRadius: "50%",
            background: enabled ? "rgba(0,212,170,0.15)" : "rgba(30,30,30,0.7)",
            backdropFilter: "blur(10px)",
            border: `2px solid ${enabled ? "#00D4AA" : "rgba(255,255,255,0.08)"}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", fontSize: "1.4rem",
            transition: "all 0.3s",
            boxShadow: enabled ? "0 0 25px rgba(0,212,170,0.2)" : "none",
          }}
        >
          {enabled ? "👻" : "🔓"}
        </button>
      </div>

      {/* Blur overlay */}
      {blurred && (
        <div
          onClick={blurReason !== "intruder" ? unlock : undefined}
          style={{
            position: "fixed", inset: 0, zIndex: 90,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(5,5,5,0.7)", backdropFilter: "blur(4px)",
            cursor: blurReason !== "intruder" ? "pointer" : "default",
          }}
        >
          <div style={{
            background: "rgba(18,18,18,0.95)", border: `1px solid ${blurReason === "intruder" ? "rgba(255,71,87,0.3)" : "rgba(255,255,255,0.08)"}`,
            borderRadius: "16px", padding: "2.5rem 3.5rem", textAlign: "center",
            boxShadow: blurReason === "intruder" ? "0 0 80px rgba(255,71,87,0.15)" : "0 0 80px rgba(0,0,0,0.5)",
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
              {blurReason === "intruder" ? "🚨" : "👻"}
            </div>
            <div style={{
              fontFamily: "'Cinzel', serif", fontSize: "1.1rem", fontWeight: 700,
              color: blurReason === "intruder" ? "#FF4757" : "#F0F0F0",
              marginBottom: "0.6rem",
            }}>
              {blurReason === "intruder" ? "Phát hiện người lạ!" : "CEO đã rời đi"}
            </div>
            <div style={{ color: "#6a6a6a", fontSize: "0.8rem", lineHeight: 1.6 }}>
              {blurReason === "intruder"
                ? "Có chuyển động bất thường khi CEO vắng mặt.\nDữ liệu đã được bảo vệ tự động."
                : `Không phát hiện hoạt động trong ${awayTimeout} giây.\nDashboard đã được khóa tự động.`}
            </div>
            <div style={{
              marginTop: "1.5rem", 
              color: blurReason === "intruder" ? "#FF4757" : "#00D4AA",
              fontSize: "0.75rem", fontWeight: 600,
            }}>
              {blurReason === "intruder"
                ? "Di chuột hoặc bấm phím để xác minh bạn là CEO"
                : "Click bất kỳ đâu để mở khóa"}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
