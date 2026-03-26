import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const QUICK_LOGINS = [
  { role: "admin",    label: "Admin",    email: "admin@hrflow.in",    pass: "Admin@123",    color: "#B91C1C", icon: "⬡" },
  { role: "manager",  label: "Manager",  email: "manager@hrflow.in",  pass: "Manager@123",  color: "#92400E", icon: "◈" },
  { role: "hr",       label: "HR",       email: "hr@hrflow.in",       pass: "HR@12345",     color: "#1E40AF", icon: "◎" },
  { role: "employee", label: "Employee", email: "employee@hrflow.in", pass: "Emp@1234",     color: "#065F46", icon: "◉" },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Enter email and password");
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome to HRFlow!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally { setLoading(false); }
  };

  const quickLogin = async (q) => {
    setLoading(true);
    try {
      await login(q.email, q.pass);
      toast.success(`Logged in as ${q.label}`);
      navigate("/");
    } catch (err) {
      toast.error("Quick login failed — run seed first");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #0F172A 100%)" }}>
      {/* Left panel */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 60, display: window.innerWidth < 900 ? "none" : "flex" }}>
        <div style={{ maxWidth: 440 }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: "#fff", letterSpacing: -1, marginBottom: 16 }}>
            HR<span style={{ color: "#3B82F6" }}>Flow</span>
          </div>
          <p style={{ color: "#94A3B8", fontSize: 18, lineHeight: 1.7, marginBottom: 48 }}>
            Enterprise-grade HR management platform. One platform for your entire workforce journey.
          </p>
          {["Employee Management", "Attendance & Leave", "Payroll Processing", "Recruitment Pipeline", "Performance Reviews", "Analytics & Insights"].map(f => (
            <div key={f} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#3B82F6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff", fontWeight: 800, flexShrink: 0 }}>✓</div>
              <span style={{ color: "#CBD5E1", fontSize: 15 }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ width: "100%", maxWidth: 480, background: "#fff", display: "flex", flexDirection: "column", justifyContent: "center", padding: "48px 48px" }}>
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#111827", letterSpacing: -0.5 }}>Welcome back 👋</div>
          <p style={{ color: "#6B7280", marginTop: 6, fontSize: 14 }}>Sign in to your HRFlow account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Email address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com"
              style={{ width: "100%", padding: "11px 14px", border: "1.5px solid #D1D5DB", borderRadius: 10, fontSize: 14, outline: "none", fontFamily: "inherit" }} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
              style={{ width: "100%", padding: "11px 14px", border: "1.5px solid #D1D5DB", borderRadius: 10, fontSize: 14, outline: "none", fontFamily: "inherit" }} />
          </div>
          <button type="submit" disabled={loading} style={{ width: "100%", padding: "13px", background: "#1D4ED8", color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: loading ? 0.8 : 1 }}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <div style={{ marginTop: 32 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12, textAlign: "center" }}>Quick Demo Login</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {QUICK_LOGINS.map(q => (
              <button key={q.role} onClick={() => quickLogin(q)} disabled={loading}
                style={{ padding: "10px 14px", border: `1.5px solid ${q.color}30`, borderRadius: 10, background: q.color + "08", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontFamily: "inherit", transition: "all .15s" }}
                onMouseEnter={e => e.currentTarget.style.background = q.color + "15"}
                onMouseLeave={e => e.currentTarget.style.background = q.color + "08"}>
                <span style={{ fontSize: 16 }}>{q.icon}</span>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: q.color }}>{q.label}</div>
                  <div style={{ fontSize: 10, color: "#9CA3AF" }}>{q.email}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
