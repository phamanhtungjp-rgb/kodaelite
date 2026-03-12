"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSocket } from "@/hooks/useSocket";

type Message = { id: string; role: string; content: string; createdAt: string };
type Convo = { id: string; channel: string; customerId: string; customerName: string; status: string; createdAt: string; updatedAt: string; messages: Message[] };

function timeAgo(d: string) {
  const m = (Date.now() - new Date(d).getTime()) / 60000;
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${Math.floor(m)}p trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h trước`;
  return `${Math.floor(h / 24)}d trước`;
}

export default function ConversationsPage() {
  const [convos, setConvos] = useState<Convo[]>([]);
  const [selected, setSelected] = useState<Convo | null>(null);
  const [filter, setFilter] = useState("all");
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const { connected, onNewMessage } = useSocket();

  // Fetch conversations
  const fetchConvos = useCallback(() => {
    fetch("/api/conversations").then(r => r.json()).then(d => setConvos(d.conversations || []));
  }, []);

  useEffect(() => { fetchConvos(); }, [fetchConvos]);

  // Fetch full conversation when selected
  useEffect(() => {
    if (!selected) return;
    fetch(`/api/conversations?id=${selected.id}`).then(r => r.json()).then(d => {
      if (d.conversation) setSelected(d.conversation);
    });
  }, [selected?.id]);

  // Auto-scroll chat to bottom
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [selected?.messages]);

  // WebSocket: listen for new messages and update in real-time
  useEffect(() => {
    const cleanup = onNewMessage((data) => {
      // Refresh conversation list
      fetchConvos();
      // If this message belongs to selected conversation, add it
      if (selected && data.conversationId === selected.id) {
        setSelected(prev => prev ? {
          ...prev,
          messages: [...prev.messages, { id: Date.now().toString(), role: data.role, content: data.content, createdAt: new Date().toISOString() }],
        } : prev);
      }
    });
    return cleanup;
  }, [onNewMessage, selected?.id, fetchConvos]);

  // Send reply
  const handleReply = async () => {
    if (!replyText.trim() || !selected || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/conversations/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: selected.id, content: replyText }),
      });
      if (res.ok) {
        setReplyText("");
        // Optimistic update
        setSelected(prev => prev ? {
          ...prev,
          messages: [...prev.messages, { id: Date.now().toString(), role: "assistant", content: replyText, createdAt: new Date().toISOString() }],
        } : prev);
      }
    } finally { setSending(false); }
  };

  // Update status
  const handleStatusChange = async (status: string) => {
    if (!selected) return;
    await fetch("/api/conversations/status", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: selected.id, status }),
    });
    setSelected(prev => prev ? { ...prev, status } : prev);
    fetchConvos();
  };

  const filtered = filter === "all" ? convos : convos.filter(c => c.status === filter);

  const statusLabels: Record<string, string> = { active: "�� Hoạt động", escalated: "🟡 Chuyển người", resolved: "✅ Đã xử lý", closed: "⬜ Đóng" };

  return (
    <div style={{ display: "flex", height: "calc(100vh - 60px)", gap: 0, background: "rgba(10,10,10,0.95)" }}>
      {/* LEFT: Conversation List */}
      <div style={{ width: "340px", minWidth: "300px", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column" }}>
        {/* Filters */}
        <div style={{ display: "flex", gap: "4px", padding: "12px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          {(["all", "active", "escalated", "resolved"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "6px 10px", borderRadius: "6px", border: "none", fontSize: "0.7rem", fontWeight: 600, cursor: "pointer",
              background: f === filter ? "rgba(0,212,170,0.2)" : "transparent",
              color: f === filter ? "#00D4AA" : "#777",
            }}>
              {f === "all" ? "Tất cả" : f === "active" ? "🟢 Active" : f === "escalated" ? "🟡 Escalated" : "✅ Resolved"}
            </button>
          ))}
        </div>
        {/* Connection indicator */}
        <div style={{ padding: "6px 14px", fontSize: "0.65rem", color: connected ? "#00D4AA" : "#FF4757", display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: connected ? "#00D4AA" : "#FF4757", display: "inline-block" }} />
          {connected ? "Real-time ON" : "Offline"}
        </div>
        {/* Conversation List */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {filtered.length === 0 && <div style={{ padding: "2rem", textAlign: "center", color: "#555", fontSize: "0.8rem" }}>Không có hội thoại</div>}
          {filtered.map(c => (
            <div key={c.id} onClick={() => setSelected(c)} style={{
              padding: "12px 14px", cursor: "pointer", display: "flex", gap: "10px", alignItems: "flex-start",
              borderBottom: "1px solid rgba(255,255,255,0.03)",
              background: selected?.id === c.id ? "rgba(0,212,170,0.08)" : "transparent",
              transition: "background 0.2s",
            }}>
              {/* Avatar */}
              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #00D4AA, #00A388)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, color: "#000", flexShrink: 0 }}>
                {c.customerName?.charAt(0) || "?"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: "0.78rem", color: "#E0E0E0" }}>{c.customerName || "Khách"}</strong>
                  <span style={{ fontSize: "0.6rem", color: "#555" }}>{timeAgo(c.updatedAt)}</span>
                </div>
                <div style={{ fontSize: "0.7rem", color: "#777", marginTop: "3px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {c.messages[c.messages.length - 1]?.content?.substring(0, 50) || ""}
                </div>
                <div style={{ display: "flex", gap: "6px", marginTop: "4px", alignItems: "center" }}>
                  <span style={{ fontSize: "0.6rem", padding: "1px 6px", borderRadius: "4px", background: c.channel === "telegram" ? "rgba(36,161,222,0.15)" : "rgba(0,212,170,0.15)", color: c.channel === "telegram" ? "#24A1DE" : "#00D4AA" }}>{c.channel}</span>
                  <span style={{ fontSize: "0.55rem", color: "#555" }}>{statusLabels[c.status] || c.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Chat Detail */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {selected ? (
          <>
            {/* Header */}
            <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "1rem", color: "#E0E0E0" }}>{selected.customerName || "Khách hàng"}</h3>
                <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                  <span style={{ fontSize: "0.65rem", padding: "2px 8px", borderRadius: "4px", background: selected.channel === "telegram" ? "rgba(36,161,222,0.15)" : "rgba(0,212,170,0.15)", color: selected.channel === "telegram" ? "#24A1DE" : "#00D4AA" }}>{selected.channel}</span>
                  <span style={{ fontSize: "0.65rem", color: "#777" }}>{statusLabels[selected.status]}</span>
                </div>
              </div>
              {/* Status Controls */}
              <div style={{ display: "flex", gap: "6px" }}>
                {selected.status !== "resolved" && (
                  <button onClick={() => handleStatusChange("resolved")} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid rgba(46,213,115,0.3)", background: "rgba(46,213,115,0.1)", color: "#2ED573", fontSize: "0.7rem", cursor: "pointer", fontWeight: 600 }}>✅ Xử lý xong</button>
                )}
                {selected.status !== "escalated" && (
                  <button onClick={() => handleStatusChange("escalated")} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid rgba(255,165,2,0.3)", background: "rgba(255,165,2,0.1)", color: "#FFA502", fontSize: "0.7rem", cursor: "pointer", fontWeight: 600 }}>🟡 Chuyển người</button>
                )}
                {selected.status === "resolved" && (
                  <button onClick={() => handleStatusChange("active")} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid rgba(0,212,170,0.3)", background: "rgba(0,212,170,0.1)", color: "#00D4AA", fontSize: "0.7rem", cursor: "pointer", fontWeight: 600 }}>🔄 Mở lại</button>
                )}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "8px" }}>
              {selected.messages.map(m => (
                <div key={m.id} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-start" : "flex-end" }}>
                  <div style={{
                    maxWidth: "70%", padding: "10px 14px", borderRadius: m.role === "user" ? "4px 14px 14px 14px" : "14px 4px 14px 14px",
                    background: m.role === "user" ? "rgba(255,255,255,0.06)" : "rgba(0,212,170,0.12)",
                    color: "#E0E0E0", fontSize: "0.82rem", lineHeight: 1.5,
                  }}>
                    <div>{m.content}</div>
                    <div style={{ fontSize: "0.6rem", color: "#555", marginTop: "4px", textAlign: "right" }}>
                      {new Date(m.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Reply Box */}
            <div style={{ padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: "8px" }}>
              <input
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleReply()}
                placeholder="Nhập tin nhắn trả lời..."
                style={{
                  flex: 1, padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.82rem", outline: "none",
                  fontFamily: "inherit",
                }}
              />
              <button
                onClick={handleReply}
                disabled={sending || !replyText.trim()}
                style={{
                  padding: "10px 20px", borderRadius: "8px", border: "none",
                  background: replyText.trim() ? "linear-gradient(135deg, #00D4AA, #00A388)" : "rgba(255,255,255,0.06)",
                  color: replyText.trim() ? "#000" : "#555", fontWeight: 700, fontSize: "0.82rem", cursor: replyText.trim() ? "pointer" : "default",
                  transition: "all 0.2s",
                }}
              >
                {sending ? "⏳" : "Gửi ➤"}
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "12px", color: "#555" }}>
            <div style={{ fontSize: "3rem" }}>💬</div>
            <p style={{ fontSize: "0.9rem" }}>Chọn một hội thoại để xem chi tiết</p>
            <p style={{ fontSize: "0.7rem", color: "#444" }}>{convos.length} hội thoại · {connected ? "🟢 Real-time ON" : "🔴 Offline"}</p>
          </div>
        )}
      </div>
    </div>
  );
}
