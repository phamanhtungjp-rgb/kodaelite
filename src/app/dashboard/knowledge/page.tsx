"use client";
import { useState, useEffect, useCallback, useRef } from "react";

const categories = ["all", "product", "price", "policy", "technical", "other"];
const catLabels: Record<string, string> = { all: "Tất cả", product: "�� Sản phẩm", price: "💰 Giá", policy: "📋 Chính sách", technical: "🔧 Kỹ thuật", other: "📦 Khác" };
const catColors: Record<string, string> = { product: "#00D4AA", price: "#FFA502", policy: "#3B82F6", technical: "#A855F7", other: "#6B7280" };

type KBItem = { id: string; question: string; answer: string; category: string; isActive: boolean; createdAt: string };

export default function KnowledgePage() {
  const [items, setItems] = useState<KBItem[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<KBItem | null>(null);
  const [form, setForm] = useState({ question: "", answer: "", category: "product" });
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  // File import state
  const [showImport, setShowImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<string | null>(null);
  const [importCat, setImportCat] = useState("other");
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchItems = useCallback(() => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("category", filter);
    if (search) params.set("search", search);
    fetch(`/api/knowledge?${params}`).then(r => r.json()).then(d => setItems(d.items || []));
  }, [filter, search]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editItem) {
        await fetch("/api/knowledge", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editItem.id, ...form }) });
      } else {
        await fetch("/api/knowledge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      }
      setShowModal(false); setEditItem(null); setForm({ question: "", answer: "", category: "product" }); fetchItems();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/knowledge", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    setDeleteConfirm(null); fetchItems();
  };

  const handleToggle = async (item: KBItem) => {
    await fetch("/api/knowledge", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, isActive: !item.isActive }) });
    fetchItems();
  };

  const openEdit = (item: KBItem) => { setEditItem(item); setForm({ question: item.question, answer: item.answer, category: item.category }); setShowModal(true); };
  const openAdd = () => { setEditItem(null); setForm({ question: "", answer: "", category: "product" }); setShowModal(true); };

  // File Import
  const handleFileImport = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setImporting(true); setImportResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", importCat);
      const res = await fetch("/api/knowledge/import", { method: "POST", body: fd });
      const data = await res.json();
      if (data.ok) {
        setImportResult(`✅ Đã import ${data.imported} mục từ "${data.fileName}"`);
        fetchItems();
        if (fileRef.current) fileRef.current.value = "";
      } else {
        setImportResult(`❌ Lỗi: ${data.error}`);
      }
    } catch { setImportResult("❌ Lỗi kết nối"); }
    finally { setImporting(false); }
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1100px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#E0E0E0" }}>📚 Cơ sở kiến thức</h2>
          <p style={{ margin: "4px 0 0", fontSize: "0.75rem", color: "#555" }}>{items.length} mục · Bot dùng để trả lời khách</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => setShowImport(v => !v)} style={{
            padding: "10px 16px", borderRadius: "8px", border: "1px solid rgba(59,130,246,0.3)", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
            background: "rgba(59,130,246,0.1)", color: "#3B82F6",
          }}>📁 Import file</button>
          <button onClick={openAdd} style={{
            padding: "10px 20px", borderRadius: "8px", border: "none", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
            background: "linear-gradient(135deg, #00D4AA, #00A388)", color: "#000",
          }}>+ Thêm kiến thức</button>
        </div>
      </div>

      {/* File Import Panel */}
      {showImport && (
        <div style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <input ref={fileRef} type="file" accept=".txt,.md,.csv,.pdf" style={{
              flex: 1, minWidth: "200px", padding: "8px", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.8rem",
            }} />
            <select value={importCat} onChange={e => setImportCat(e.target.value)} style={{
              padding: "8px 12px", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(18,18,18,0.95)", color: "#E0E0E0", fontSize: "0.8rem",
            }}>
              {categories.filter(c => c !== "all").map(c => <option key={c} value={c}>{catLabels[c]}</option>)}
            </select>
            <button onClick={handleFileImport} disabled={importing} style={{
              padding: "8px 20px", borderRadius: "6px", border: "none", background: "#3B82F6", color: "#fff", fontWeight: 700, fontSize: "0.8rem", cursor: importing ? "wait" : "pointer",
            }}>{importing ? "⏳ Đang import..." : "📤 Upload"}</button>
          </div>
          <div style={{ marginTop: "8px", fontSize: "0.7rem", color: "#777" }}>
            📝 Hỗ trợ: <strong>.txt, .md, .csv</strong> · Format Q&A: <code>Q: câu hỏi</code> / <code>A: câu trả lời</code> · CSV: cột question,answer
          </div>
          {importResult && <div style={{ marginTop: "8px", fontSize: "0.78rem", color: importResult.startsWith("✅") ? "#2ED573" : "#FF4757" }}>{importResult}</div>}
        </div>
      )}

      {/* Search + Filters */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Tìm kiếm..." style={{
          flex: 1, minWidth: "200px", padding: "8px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.8rem", outline: "none",
        }} />
        <div style={{ display: "flex", gap: "4px" }}>
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)} style={{
              padding: "6px 12px", borderRadius: "6px", border: "none", fontSize: "0.7rem", fontWeight: 600, cursor: "pointer",
              background: c === filter ? "rgba(0,212,170,0.2)" : "transparent", color: c === filter ? "#00D4AA" : "#777",
            }}>{catLabels[c]}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 100px 80px 100px", padding: "10px 16px", background: "rgba(255,255,255,0.03)", fontSize: "0.7rem", fontWeight: 700, color: "#777", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          <div>Câu hỏi</div><div>Câu trả lời</div><div>Danh mục</div><div>Trạng thái</div><div style={{ textAlign: "right" }}>Thao tác</div>
        </div>
        {items.length === 0 && (
          <div style={{ padding: "3rem", textAlign: "center", color: "#555", fontSize: "0.85rem" }}>
            {search ? "Không tìm thấy kết quả" : "Chưa có kiến thức nào. Nhấn \"+ Thêm kiến thức\" hoặc \"�� Import file\" để bắt đầu."}
          </div>
        )}
        {items.map(item => (
          <div key={item.id} style={{
            display: "grid", gridTemplateColumns: "1fr 1fr 100px 80px 100px", padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.04)",
            alignItems: "flex-start", transition: "background 0.2s", opacity: item.isActive ? 1 : 0.5,
          }}>
            <div style={{ fontSize: "0.8rem", color: "#E0E0E0", fontWeight: 600, paddingRight: "12px" }}>{item.question}</div>
            <div style={{ fontSize: "0.75rem", color: "#999", paddingRight: "12px", maxHeight: "60px", overflow: "hidden" }}>{item.answer.substring(0, 120)}{item.answer.length > 120 ? "..." : ""}</div>
            <div><span style={{ fontSize: "0.65rem", padding: "2px 8px", borderRadius: "4px", background: `${catColors[item.category] || "#555"}20`, color: catColors[item.category] || "#555" }}>{catLabels[item.category] || item.category}</span></div>
            <div><button onClick={() => handleToggle(item)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem" }}>{item.isActive ? "🟢" : "⬜"}</button></div>
            <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
              <button onClick={() => openEdit(item)} style={{ padding: "4px 10px", borderRadius: "5px", border: "1px solid rgba(0,212,170,0.2)", background: "transparent", color: "#00D4AA", fontSize: "0.7rem", cursor: "pointer" }}>✏️</button>
              <button onClick={() => setDeleteConfirm(item.id)} style={{ padding: "4px 10px", borderRadius: "5px", border: "1px solid rgba(255,71,87,0.2)", background: "transparent", color: "#FF4757", fontSize: "0.7rem", cursor: "pointer" }}>🗑</button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setShowModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "520px", background: "rgba(18,18,18,0.98)", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.08)", padding: "24px" }}>
            <h3 style={{ margin: "0 0 16px", color: "#E0E0E0", fontSize: "1rem" }}>{editItem ? "✏️ Sửa kiến thức" : "➕ Thêm kiến thức mới"}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "0.7rem", color: "#777", marginBottom: "4px", display: "block" }}>Câu hỏi</label>
                <input value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))} placeholder="Khách thường hỏi gì?" style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.82rem", outline: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontSize: "0.7rem", color: "#777", marginBottom: "4px", display: "block" }}>Câu trả lời</label>
                <textarea value={form.answer} onChange={e => setForm(f => ({ ...f, answer: e.target.value }))} placeholder="Bot sẽ trả lời như nào?" rows={5} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#E0E0E0", fontSize: "0.82rem", outline: "none", resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontSize: "0.7rem", color: "#777", marginBottom: "4px", display: "block" }}>Danh mục</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(18,18,18,0.95)", color: "#E0E0E0", fontSize: "0.82rem", outline: "none" }}>
                  {categories.filter(c => c !== "all").map(c => <option key={c} value={c}>{catLabels[c]}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "20px" }}>
              <button onClick={() => setShowModal(false)} style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#777", cursor: "pointer", fontSize: "0.8rem" }}>Hủy</button>
              <button onClick={handleSave} disabled={saving || !form.question || !form.answer} style={{ padding: "8px 20px", borderRadius: "6px", border: "none", background: form.question && form.answer ? "linear-gradient(135deg, #00D4AA, #00A388)" : "rgba(255,255,255,0.06)", color: form.question && form.answer ? "#000" : "#555", fontWeight: 700, cursor: form.question && form.answer ? "pointer" : "default", fontSize: "0.8rem" }}>
                {saving ? "⏳ Đang lưu..." : editItem ? "💾 Cập nhật" : "➕ Thêm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ width: "400px", background: "rgba(18,18,18,0.98)", borderRadius: "12px", border: "1px solid rgba(255,71,87,0.2)", padding: "24px", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: "12px" }}>⚠️</div>
            <h3 style={{ color: "#E0E0E0", margin: "0 0 8px" }}>Xóa kiến thức?</h3>
            <p style={{ color: "#777", fontSize: "0.8rem", margin: "0 0 20px" }}>Hành động này không thể hoàn tác</p>
            <div style={{ display: "flex", justifyContent: "center", gap: "8px" }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ padding: "8px 20px", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#777", cursor: "pointer" }}>Hủy</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ padding: "8px 20px", borderRadius: "6px", border: "none", background: "#FF4757", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
