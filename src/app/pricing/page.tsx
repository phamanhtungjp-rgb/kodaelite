"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const PLANS = [
  {
    id: "essential", name: "Essential", icon: "🥉", price: 799000,
    target: "CEO shop nhỏ, freelancer",
    features: ["1 bot", "500 tin nhắn/tháng", "100 KB items", "Bao API (Smart Router)", "Email hỗ trợ"],
    color: "#f59e0b"
  },
  {
    id: "executive", name: "Executive", icon: "🥈", price: 1999000, popular: true,
    target: "CEO SME, startup",
    features: ["1 bot", "5.000 tin nhắn/tháng", "500 KB items", "Bao API (Smart Router)", "Báo cáo tự động", "Hỗ trợ ưu tiên"],
    color: "#8b5cf6"
  },
  {
    id: "enterprise", name: "Enterprise", icon: "🥇", price: 4999000,
    target: "CTO công ty lớn",
    features: ["1 bot", "Unlimited tin nhắn", "Unlimited KB", "Bao API (Smart Router)", "CSKH riêng", "Setup 1-1", "Báo cáo custom"],
    color: "#3b82f6"
  },
];

export default function PricingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [botSlots, setBotSlots] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState<any>(null);

  const calcTotal = (basePrice: number, slots: number) => {
    let total = basePrice;
    for (let i = 2; i <= slots; i++) {
      const discount = i >= 7 ? 0.85 : i >= 4 ? 0.90 : 1.0;
      total += Math.round(basePrice * discount);
    }
    return total;
  };

  const handleSubscribe = async (planId: string) => {
    if (!session) { router.push("/register"); return; }
    setLoading(true);
    setSelectedPlan(planId);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId, botSlots })
      });
      const data = await res.json();
      if (data.ok) setPaymentData(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleTrial = async () => {
    if (!session) { router.push("/register"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "trial" })
      });
      const data = await res.json();
      if (data.ok) router.push("/dashboard");
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  return (
    <div className="pricing-page container section">
      <div className="pricing-header">
        <h1>Chọn gói phù hợp cho bạn</h1>
        <p>Bắt đầu với 3 ngày dùng thử miễn phí. Hủy bất kỳ lúc nào.</p>
        <button className="btn-trial" onClick={handleTrial} disabled={loading}>
          {loading ? "Đang xử lý..." : "🎁 Dùng thử miễn phí 3 ngày"}
        </button>
      </div>

      <div className="pricing-grid" style={{ display: "grid", width: "100%", maxWidth: "1200px", margin: "0 auto", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem", marginTop: "3rem" }}>
        {PLANS.map(plan => (
          <div key={plan.id} className={`pricing-card ${plan.popular ? "popular" : ""}`} style={{"--accent": plan.color} as any}>
            {plan.popular && <div className="popular-badge">⭐ Phổ biến nhất</div>}
            <div className="plan-icon">{plan.icon}</div>
            <h2>{plan.name}</h2>
            <p className="plan-target">{plan.target}</p>
            <div className="plan-price">
              <span className="price-amount">{plan.price.toLocaleString("vi-VN")}</span>
              <span className="price-unit">đ/tháng</span>
            </div>
            <ul className="plan-features">
              {plan.features.map((f, i) => <li key={i}>✅ {f}</li>)}
            </ul>
            <button className="btn-subscribe" onClick={() => handleSubscribe(plan.id)} disabled={loading} style={{background: `linear-gradient(135deg, ${plan.color}, ${plan.color}dd)`}}>
              {loading && selectedPlan === plan.id ? "Đang xử lý..." : "Đăng ký ngay"}
            </button>
          </div>
        ))}
      </div>

      <div className="addon-section">
        <h2>🤖 Mua thêm bot</h2>
        <div className="addon-table">
          <div className="addon-row"><span>Bot 2-3</span><span>Bằng giá gói</span><span className="addon-discount">0%</span></div>
          <div className="addon-row"><span>Bot 4+</span><span>Giảm 10%</span><span className="addon-discount green">-10%</span></div>
          <div className="addon-row"><span>Bot 7+</span><span>Giảm 15%</span><span className="addon-discount green">-15%</span></div>
        </div>
        <div className="addon-calc">
          <label>Số bot cần dùng:</label>
          <input type="number" min={1} max={20} value={botSlots} onChange={e => setBotSlots(Math.max(1, +e.target.value))} />
          {botSlots > 1 && (
            <div className="calc-result">
              <p>VD gói Executive: <strong>{calcTotal(1999000, botSlots).toLocaleString("vi-VN")}đ/tháng</strong></p>
            </div>
          )}
        </div>
      </div>

      {paymentData?.qrUrl && (
        <div className="payment-modal-overlay" onClick={() => setPaymentData(null)}>
          <div className="payment-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setPaymentData(null)}>✕</button>
            <h2>💳 Thanh toán chuyển khoản</h2>
            <div className="qr-container">
              <img src={paymentData.qrUrl} alt="QR thanh toán" className="qr-image" />
            </div>
            <div className="bank-info">
              <div className="bank-row"><span>Ngân hàng:</span><strong>{paymentData.bankInfo.bank}</strong></div>
              <div className="bank-row"><span>Số TK:</span><strong>{paymentData.bankInfo.accountNo}</strong></div>
              <div className="bank-row"><span>Tên TK:</span><strong>{paymentData.bankInfo.name}</strong></div>
              <div className="bank-row"><span>Số tiền:</span><strong className="amount">{paymentData.bankInfo.amount.toLocaleString("vi-VN")}đ</strong></div>
              <div className="bank-row"><span>Nội dung CK:</span><strong className="content">{paymentData.bankInfo.content}</strong></div>
            </div>
            <p className="payment-note">⏳ Sau khi chuyển khoản, gói sẽ được kích hoạt trong vòng 1-2 giờ</p>
          </div>
        </div>
      )}
    </div>
  );
}
