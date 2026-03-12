"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const industries = [
  { value: "ecommerce", label: "🛒 E-commerce" },
  { value: "fnb", label: "�� F&B / Nhà hàng" },
  { value: "service", label: "💼 Dịch vụ" },
  { value: "education", label: "📚 Giáo dục" },
  { value: "healthcare", label: "🏥 Y tế" },
  { value: "tech", label: "💻 Công nghệ" },
  { value: "other", label: "📦 Khác" },
];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shopName, setShopName] = useState("");
  const [industry, setIndustry] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, shopName, industry }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      router.push("/login?registered=1");
    } catch {
      setError("Lỗi kết nối. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-bg">
        <div className="floating-orb orb-1"></div>
        <div className="floating-orb orb-2"></div>
      </div>
      <div className="glass-card auth-card">
        <a href="/" className="auth-logo">Koda<span>bot</span></a>
        <h1>Tạo Tài Khoản</h1>
        <p className="auth-subtitle">Bắt đầu tự động hóa doanh nghiệp trong 5 phút</p>
        <div className="auth-steps">
          <div className={`auth-step ${step >= 1 ? "active" : ""}`}>1</div>
          <div className="auth-step-line"></div>
          <div className={`auth-step ${step >= 2 ? "active" : ""}`}>2</div>
        </div>
        {error && <div className="auth-error">{error}</div>}

        {step === 1 && (
          <div className="auth-form">
            <div className="form-group">
              <label>Họ và tên</label>
              <input type="text" placeholder="Nguyễn Văn A" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="name@company.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <input type="password" placeholder="Tối thiểu 8 ký tự" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button className="btn btn-primary auth-btn" onClick={() => { if (name && email && password.length >= 8) setStep(2); else setError("Vui lòng điền đầy đủ (mật khẩu >= 8 ký tự)"); }}>
              Tiếp tục →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="auth-form">
            <div className="form-group">
              <label>Tên doanh nghiệp / shop</label>
              <input type="text" placeholder="Tên công ty hoặc cửa hàng" value={shopName} onChange={e => setShopName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Ngành nghề</label>
              <div className="industry-grid">
                {industries.map(i => (
                  <button key={i.value} className={`industry-btn ${industry === i.value ? "active" : ""}`} onClick={() => setIndustry(i.value)}>
                    {i.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{display:"flex",gap:"12px"}}>
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Quay lại</button>
              <button className="btn btn-primary auth-btn" style={{flex:1}} onClick={handleSubmit} disabled={loading || !shopName}>
                {loading ? "Đang tạo..." : "🚀 Tạo Tài Khoản"}
              </button>
            </div>
          </div>
        )}
        <p className="auth-switch">Đã có tài khoản? <a href="/login">Đăng nhập</a></p>
      </div>
    </div>
  );
}
