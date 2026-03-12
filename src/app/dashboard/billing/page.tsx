"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

type Sub = { id: string; plan: string; botSlots: number; status: string; startDate: string; endDate: string };
type Pay = { id: string; amount: number; method: string; status: string; createdAt: string; subscription: Sub };
type Usage = { period: string; totalMessages: number; totalTokens: number; plan: string; msgLimit: number };

const PLAN_LABELS: Record<string, string> = { trial: "Trial (3 ngày)", essential: "Essential 🥉", executive: "Executive 🥈", enterprise: "Enterprise 🥇" };

export default function BillingPage() {
  const { data: session } = useSession();
  const [sub, setSub] = useState<Sub | null>(null);
  const [payments, setPayments] = useState<Pay[]>([]);
  const [usage, setUsage] = useState<Usage | null>(null);

  useEffect(() => {
    if (!session) return;
    fetch("/api/subscription").then(r => r.json()).then(d => { if (d.subscription) setSub(d.subscription); });
    fetch("/api/payment").then(r => r.json()).then(d => setPayments(d.payments || []));
    fetch("/api/usage").then(r => r.json()).then(d => setUsage(d));
  }, [session]);

  const daysLeft = sub ? Math.max(0, Math.ceil((new Date(sub.endDate).getTime() - Date.now()) / 86400000)) : 0;
  const usagePercent = usage && usage.msgLimit > 0 ? Math.min(100, (usage.totalMessages / usage.msgLimit) * 100) : 0;

  return (
    <div style={{ padding: "2rem" }}>
      <h1 style={{ fontSize: "1.8rem", marginBottom: "1.5rem", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
        💳 Billing & Subscription
      </h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
        {/* Current Plan */}
        <div className="billing-card">
          <h3>📦 Gói hiện tại</h3>
          <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#8b5cf6", margin: "0.5rem 0" }}>
            {sub ? PLAN_LABELS[sub.plan] || sub.plan : "Chưa có gói"}
          </div>
          {sub && <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Còn <strong style={{ color: daysLeft <= 3 ? "#ef4444" : "#22c55e" }}>{daysLeft} ngày</strong> · {sub.botSlots} bot slot
          </p>}
          <a href="/pricing" style={{ display: "inline-block", marginTop: "0.75rem", padding: "0.5rem 1.5rem", background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", borderRadius: "10px", color: "white", textDecoration: "none", fontSize: "0.9rem" }}>
            {sub ? "Nâng cấp" : "Chọn gói"}
          </a>
        </div>

        {/* Usage */}
        <div className="billing-card">
          <h3>📊 Sử dụng tháng này</h3>
          <div style={{ margin: "0.75rem 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.3rem" }}>
              <span>{usage?.totalMessages || 0} tin nhắn</span>
              <span>{usage?.msgLimit === -1 ? "Unlimited" : `/ ${usage?.msgLimit || 0}`}</span>
            </div>
            <div style={{ height: "8px", background: "var(--bg-secondary)", borderRadius: "4px", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${usagePercent}%`, background: usagePercent > 80 ? "#ef4444" : "linear-gradient(90deg, #22c55e, #3b82f6)", borderRadius: "4px", transition: "width 0.5s" }} />
            </div>
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Tokens: {(usage?.totalTokens || 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Payment History */}
      <div className="billing-card" style={{ maxWidth: "700px" }}>
        <h3>📋 Lịch sử thanh toán</h3>
        {payments.length === 0 ? (
          <p style={{ color: "var(--text-muted)", padding: "1rem 0" }}>Chưa có giao dịch nào</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "0.75rem" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-primary)", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                <th style={{ textAlign: "left", padding: "0.5rem" }}>Ngày</th>
                <th style={{ textAlign: "left", padding: "0.5rem" }}>Gói</th>
                <th style={{ textAlign: "right", padding: "0.5rem" }}>Số tiền</th>
                <th style={{ textAlign: "center", padding: "0.5rem" }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id} style={{ borderBottom: "1px solid var(--border-primary)" }}>
                  <td style={{ padding: "0.5rem", fontSize: "0.85rem" }}>{new Date(p.createdAt).toLocaleDateString("vi-VN")}</td>
                  <td style={{ padding: "0.5rem", fontSize: "0.85rem" }}>{PLAN_LABELS[p.subscription?.plan] || "—"}</td>
                  <td style={{ padding: "0.5rem", textAlign: "right", fontWeight: 600 }}>{p.amount.toLocaleString("vi-VN")}đ</td>
                  <td style={{ padding: "0.5rem", textAlign: "center" }}>
                    <span style={{ padding: "0.2rem 0.6rem", borderRadius: "8px", fontSize: "0.75rem", fontWeight: 600,
                      background: p.status === "completed" ? "rgba(34,197,94,0.15)" : p.status === "pending" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                      color: p.status === "completed" ? "#22c55e" : p.status === "pending" ? "#f59e0b" : "#ef4444"
                    }}>
                      {p.status === "completed" ? "✅ Đã TT" : p.status === "pending" ? "⏳ Chờ" : "❌ Lỗi"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
