import { useState } from "react";

// ── Role config ───────────────────────────────────────────
export const ROLE_CONFIG = {
  admin:    { label: "Admin",    color: "#B91C1C", bg: "#FEF2F2", dot: "#EF4444" },
  manager:  { label: "Manager",  color: "#92400E", bg: "#FFFBEB", dot: "#F59E0B" },
  hr:       { label: "HR",       color: "#1E40AF", bg: "#EFF6FF", dot: "#3B82F6" },
  employee: { label: "Employee", color: "#065F46", bg: "#ECFDF5", dot: "#10B981" },
};

export const STATUS_CONFIG = {
  Active:        { color: "#065F46", bg: "#D1FAE5" },
  Present:       { color: "#065F46", bg: "#D1FAE5" },
  Approved:      { color: "#065F46", bg: "#D1FAE5" },
  Processed:     { color: "#065F46", bg: "#D1FAE5" },
  Paid:          { color: "#065F46", bg: "#D1FAE5" },
  Completed:     { color: "#065F46", bg: "#D1FAE5" },
  Hired:         { color: "#065F46", bg: "#D1FAE5" },
  Done:          { color: "#065F46", bg: "#D1FAE5" },
  Pending:       { color: "#92400E", bg: "#FEF3C7" },
  Late:          { color: "#92400E", bg: "#FEF3C7" },
  "In Progress": { color: "#1E40AF", bg: "#DBEAFE" },
  "On Leave":    { color: "#1E40AF", bg: "#DBEAFE" },
  Interview:     { color: "#1E40AF", bg: "#DBEAFE" },
  "Technical Test": { color: "#5B21B6", bg: "#EDE9FE" },
  Offer:         { color: "#065F46", bg: "#D1FAE5" },
  Shortlisted:   { color: "#1E40AF", bg: "#DBEAFE" },
  Applied:       { color: "#6B7280", bg: "#F3F4F6" },
  Rejected:      { color: "#991B1B", bg: "#FEE2E2" },
  Closed:        { color: "#6B7280", bg: "#F3F4F6" },
  Cancelled:     { color: "#6B7280", bg: "#F3F4F6" },
  Draft:         { color: "#6B7280", bg: "#F3F4F6" },
  "Pending Approval": { color: "#92400E", bg: "#FEF3C7" },
  Submitted:     { color: "#065F46", bg: "#D1FAE5" },
  Weekend:       { color: "#6B7280", bg: "#F3F4F6" },
  Absent:        { color: "#991B1B", bg: "#FEE2E2" },
  Todo:          { color: "#6B7280", bg: "#F3F4F6" },
  Review:        { color: "#5B21B6", bg: "#EDE9FE" },
  Critical:      { color: "#991B1B", bg: "#FEE2E2" },
  High:          { color: "#92400E", bg: "#FEF3C7" },
  Medium:        { color: "#1E40AF", bg: "#DBEAFE" },
  Low:           { color: "#065F46", bg: "#D1FAE5" },
  "Not Started": { color: "#6B7280", bg: "#F3F4F6" },
  Resigned:      { color: "#991B1B", bg: "#FEE2E2" },
  Terminated:    { color: "#991B1B", bg: "#FEE2E2" },
  "Half Day":    { color: "#92400E", bg: "#FEF3C7" },
};

// ── Avatar ────────────────────────────────────────────────
export const Avatar = ({ name = "?", size = 36 }) => {
  const colors = ["#3B82F6","#8B5CF6","#EF4444","#F59E0B","#10B981","#EC4899","#14B8A6","#F97316"];
  const idx = name.charCodeAt(0) % colors.length;
  const initials = name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: colors[idx], display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: size * 0.36, flexShrink: 0, fontFamily: "'JetBrains Mono', monospace" }}>
      {initials}
    </div>
  );
};

// ── Badge ─────────────────────────────────────────────────
export const Badge = ({ label, type }) => {
  const cfg = STATUS_CONFIG[label] || STATUS_CONFIG[type] || { color: "#6B7280", bg: "#F3F4F6" };
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: cfg.bg, color: cfg.color, whiteSpace: "nowrap", letterSpacing: 0.2 }}>
      {label}
    </span>
  );
};

// ── RoleBadge ─────────────────────────────────────────────
export const RoleBadge = ({ role }) => {
  const cfg = ROLE_CONFIG[role] || { label: role, color: "#6B7280", bg: "#F3F4F6" };
  return (
    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: cfg.bg, color: cfg.color }}>
      {cfg.label.toUpperCase()}
    </span>
  );
};

// ── StatCard ──────────────────────────────────────────────
export const StatCard = ({ label, value, icon, color = "#3B82F6", sub }) => (
  <div style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: 16 }}>
    <div style={{ width: 52, height: 52, borderRadius: 14, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{icon}</div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: "#111827", lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 12, color: "#6B7280", marginTop: 3, fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color, marginTop: 2, fontWeight: 600 }}>{sub}</div>}
    </div>
  </div>
);

// ── Card ──────────────────────────────────────────────────
export const Card = ({ title, action, children, noPad }) => (
  <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E5E7EB", overflow: "hidden" }}>
    {title && (
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #F3F4F6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>{title}</span>
        {action && <div>{action}</div>}
      </div>
    )}
    <div style={noPad ? {} : { padding: 20 }}>{children}</div>
  </div>
);

// ── Table ─────────────────────────────────────────────────
export const Table = ({ headers, rows, empty = "No data found" }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr style={{ background: "#F9FAFB" }}>
          {headers.map((h, i) => (
            <th key={i} style={{ padding: "11px 16px", textAlign: "left", fontWeight: 600, color: "#374151", borderBottom: "2px solid #E5E7EB", whiteSpace: "nowrap", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.4 }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={headers.length} style={{ padding: "40px 16px", textAlign: "center", color: "#9CA3AF", fontSize: 13 }}>{empty}</td></tr>
        ) : rows.map((row, i) => (
          <tr key={i} style={{ borderBottom: "1px solid #F3F4F6", transition: "background .15s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#FAFAFA"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            {row.map((cell, j) => <td key={j} style={{ padding: "12px 16px", color: "#374151", verticalAlign: "middle" }}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ── Button ────────────────────────────────────────────────
export const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, color }) => {
  const sizes = { sm: { padding: "6px 14px", fontSize: 12 }, md: { padding: "9px 18px", fontSize: 13 }, lg: { padding: "12px 24px", fontSize: 14 } };
  const variants = {
    primary:  { background: color || "#3B82F6", color: "#fff", border: "none" },
    danger:   { background: "#EF4444", color: "#fff", border: "none" },
    success:  { background: "#10B981", color: "#fff", border: "none" },
    outline:  { background: "transparent", color: color || "#374151", border: `1.5px solid ${color || "#D1D5DB"}` },
    ghost:    { background: "transparent", color: color || "#6B7280", border: "none" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...sizes[size], ...variants[variant], borderRadius: 9, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1, fontFamily: "inherit", transition: "all .15s", display: "inline-flex", alignItems: "center", gap: 6 }}>
      {children}
    </button>
  );
};

// ── Input ─────────────────────────────────────────────────
export const Input = ({ label, type = "text", value, onChange, placeholder, required, readOnly }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>{label}{required && <span style={{ color: "#EF4444" }}> *</span>}</label>}
    <input type={type} value={value} onChange={onChange} placeholder={placeholder} readOnly={readOnly}
      style={{ padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, outline: "none", fontFamily: "inherit", background: readOnly ? "#F9FAFB" : "#fff", color: "#111827", transition: "border .15s" }}
      onFocus={e => !readOnly && (e.target.style.border = "1.5px solid #3B82F6")}
      onBlur={e => e.target.style.border = "1.5px solid #D1D5DB"} />
  </div>
);

// ── Select ────────────────────────────────────────────────
export const Select = ({ label, value, onChange, options, required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>{label}{required && <span style={{ color: "#EF4444" }}> *</span>}</label>}
    <select value={value} onChange={onChange} style={{ padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, outline: "none", fontFamily: "inherit", background: "#fff", color: "#111827" }}>
      <option value="">— Select —</option>
      {options.map(o => <option key={o.value || o} value={o.value || o}>{o.label || o}</option>)}
    </select>
  </div>
);

// ── Modal ─────────────────────────────────────────────────
export const Modal = ({ title, onClose, children, wide }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
    <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: wide ? 760 : 520, maxHeight: "90vh", overflow: "auto", boxShadow: "0 25px 50px rgba(0,0,0,.25)" }}>
      <div style={{ padding: "18px 24px", borderBottom: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: "#fff", zIndex: 1 }}>
        <span style={{ fontWeight: 700, fontSize: 16, color: "#111827" }}>{title}</span>
        <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#9CA3AF", lineHeight: 1 }}>✕</button>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  </div>
);

// ── ProgressBar ───────────────────────────────────────────
export const ProgressBar = ({ value, color = "#3B82F6", height = 6 }) => (
  <div style={{ background: "#E5E7EB", borderRadius: 99, height, overflow: "hidden" }}>
    <div style={{ width: `${Math.min(100, value)}%`, background: color, height: "100%", borderRadius: 99, transition: "width .5s" }} />
  </div>
);

// ── Tabs ──────────────────────────────────────────────────
export const Tabs = ({ tabs, active, onChange }) => (
  <div style={{ display: "flex", gap: 4, background: "#F3F4F6", padding: 4, borderRadius: 12, width: "fit-content" }}>
    {tabs.map(t => (
      <button key={t.key} onClick={() => onChange(t.key)} style={{ padding: "7px 16px", border: "none", borderRadius: 9, fontSize: 13, fontWeight: active === t.key ? 700 : 500, background: active === t.key ? "#fff" : "transparent", color: active === t.key ? "#111827" : "#6B7280", cursor: "pointer", transition: "all .15s", boxShadow: active === t.key ? "0 1px 4px rgba(0,0,0,.1)" : "none", fontFamily: "inherit" }}>
        {t.label}
      </button>
    ))}
  </div>
);

// ── Empty state ───────────────────────────────────────────
export const Empty = ({ icon = "📭", text = "No data found" }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "60px 20px", color: "#9CA3AF" }}>
    <span style={{ fontSize: 40, marginBottom: 12 }}>{icon}</span>
    <span style={{ fontSize: 14 }}>{text}</span>
  </div>
);

// ── Loading ───────────────────────────────────────────────
export const Loading = ({ text = "Loading..." }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 60, color: "#6B7280", gap: 10 }}>
    <div style={{ width: 20, height: 20, border: "2px solid #E5E7EB", borderTop: "2px solid #3B82F6", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
    <span style={{ fontSize: 14 }}>{text}</span>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

// ── Star Rating ───────────────────────────────────────────
export const StarRating = ({ value, onChange, readOnly }) => (
  <div style={{ display: "flex", gap: 3 }}>
    {[1,2,3,4,5].map(s => (
      <span key={s} onClick={() => !readOnly && onChange(s)}
        style={{ fontSize: 18, cursor: readOnly ? "default" : "pointer", color: s <= value ? "#F59E0B" : "#E5E7EB", transition: "color .1s" }}>★</span>
    ))}
  </div>
);

// ── useForm hook ──────────────────────────────────────────
export const useForm = (initial) => {
  const [form, setForm] = useState(initial);
  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));
  const reset = () => setForm(initial);
  const setVal = (field, val) => setForm(p => ({ ...p, [field]: val }));
  return { form, set, reset, setVal, setForm };
};
