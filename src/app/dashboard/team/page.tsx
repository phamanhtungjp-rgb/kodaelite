"use client";
import { useSession } from "next-auth/react";
import { useState } from "react";

const mockMembers = [
  { id: "1", name: "Admin User", email: "admin@kodaelite.com", role: "owner", status: "active", joinedAt: "2026-02-01" },
  { id: "2", name: "Nguyễn Văn B.", email: "b.nguyen@company.com", role: "admin", status: "active", joinedAt: "2026-02-05" },
  { id: "3", name: "Trần Thị C.", email: "c.tran@company.com", role: "agent", status: "active", joinedAt: "2026-02-07" },
];

const roleLabels: Record<string, string> = { owner: "👑 Chủ sở hữu", admin: "🛡 Quản trị", agent: "💬 Nhân viên" };
const roleColors: Record<string, string> = { owner: "owner", admin: "admin", agent: "agent" };

export default function TeamPage() {
  const { data: session } = useSession();
  const [members] = useState(mockMembers);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("agent");
  const [showInvite, setShowInvite] = useState(false);

  return (
    <div className="team-page">
      <div className="page-header">
        <div>
          <h1>👥 Quản Lý Đội Nhóm</h1>
          <p className="page-desc">Mời thành viên và phân quyền truy cập dashboard.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowInvite(true)}>+ Mời thành viên</button>
      </div>

      <div className="team-stats">
        <div className="glass-card team-stat">
          <div className="team-stat-num">{members.length}</div>
          <div className="team-stat-label">Thành viên</div>
        </div>
        <div className="glass-card team-stat">
          <div className="team-stat-num">{members.filter(m => m.role === "admin" || m.role === "owner").length}</div>
          <div className="team-stat-label">Quản trị viên</div>
        </div>
        <div className="glass-card team-stat">
          <div className="team-stat-num">{members.filter(m => m.status === "active").length}</div>
          <div className="team-stat-label">Đang hoạt động</div>
        </div>
      </div>

      <div className="glass-card">
        <div className="team-table">
          <div className="team-header">
            <span>Thành viên</span>
            <span>Vai trò</span>
            <span>Ngày tham gia</span>
            <span>Thao tác</span>
          </div>
          {members.map(m => (
            <div key={m.id} className="team-row">
              <div className="team-member">
                <div className="team-avatar">{m.name.charAt(0)}</div>
                <div>
                  <strong>{m.name}</strong>
                  <p>{m.email}</p>
                </div>
              </div>
              <div><span className={`role-badge ${roleColors[m.role]}`}>{roleLabels[m.role]}</span></div>
              <div className="team-date">{new Date(m.joinedAt).toLocaleDateString("vi-VN")}</div>
              <div className="team-actions">
                {m.role !== "owner" && (
                  <>
                    <button className="action-btn edit" title="Đổi vai trò">🔄</button>
                    <button className="action-btn delete" title="Xóa">🗑</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showInvite && (
        <div className="modal-overlay" onClick={() => setShowInvite(false)}>
          <div className="glass-card modal-card" onClick={e => e.stopPropagation()}>
            <h2>Mời thành viên mới</h2>
            <div className="auth-form">
              <div className="form-group">
                <label>Email</label>
                <input type="email" placeholder="email@company.com" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Vai trò</label>
                <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}>
                  <option value="admin">🛡 Quản trị</option>
                  <option value="agent">💬 Nhân viên</option>
                </select>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <button className="btn btn-ghost" onClick={() => setShowInvite(false)}>Hủy</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { setShowInvite(false); setInviteEmail(""); }}>
                  📧 Gửi lời mời
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
