import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Avatar, RoleBadge } from "./UI";

const NAV = {
  admin: [
    { path: "/",            icon: "▦",  label: "Dashboard" },
    { path: "/employees",   icon: "👥", label: "Employees" },
    { path: "/users",       icon: "🔐", label: "User Control" },
    { path: "/payroll",     icon: "💰", label: "Payroll" },
    { path: "/recruitment", icon: "🎯", label: "Recruitment" },
    { path: "/onboarding",  icon: "🚀", label: "Onboarding" },
    { path: "/attendance",  icon: "🕐", label: "Attendance" },
    { path: "/leaves",      icon: "🏖️", label: "Leaves" },
    { path: "/performance", icon: "📊", label: "Performance" },
    { path: "/analytics",   icon: "📈", label: "Analytics" },
    { path: "/audit",       icon: "🔍", label: "Audit Logs" },
    { path: "/settings",    icon: "⚙️", label: "Settings" },
  ],
  manager: [
    { path: "/",            icon: "▦",  label: "Dashboard" },
    { path: "/employees",   icon: "👥", label: "My Team" },
    { path: "/attendance",  icon: "🕐", label: "Attendance" },
    { path: "/leaves",      icon: "🏖️", label: "Leave Approvals" },
    { path: "/performance", icon: "📊", label: "Performance" },
    { path: "/tasks",       icon: "✅", label: "Tasks" },
    { path: "/recruitment", icon: "🎯", label: "Recruitment" },
  ],
  hr: [
    { path: "/",            icon: "▦",  label: "Dashboard" },
    { path: "/employees",   icon: "👥", label: "Employees" },
    { path: "/recruitment", icon: "🎯", label: "Recruitment" },
    { path: "/onboarding",  icon: "🚀", label: "Onboarding" },
    { path: "/attendance",  icon: "🕐", label: "Attendance" },
    { path: "/leaves",      icon: "🏖️", label: "Leaves" },
    { path: "/payroll",     icon: "💰", label: "Payroll" },
    { path: "/performance", icon: "📊", label: "Performance" },
  ],
  employee: [
    { path: "/",            icon: "▦",  label: "Dashboard" },
    { path: "/attendance",  icon: "🕐", label: "My Attendance" },
    { path: "/leaves",      icon: "🏖️", label: "My Leaves" },
    { path: "/payroll",     icon: "💰", label: "My Payslips" },
    { path: "/tasks",       icon: "✅", label: "My Tasks" },
    { path: "/performance", icon: "📊", label: "My Reviews" },
    { path: "/onboarding",  icon: "🚀", label: "Onboarding" },
    { path: "/profile",     icon: "👤", label: "My Profile" },
  ],
};

const ROLE_ACCENT = { admin: "#B91C1C", manager: "#B45309", hr: "#1D4ED8", employee: "#059669" };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const role = user?.role || "employee";
  const accent = ROLE_ACCENT[role];
  const navItems = NAV[role] || NAV.employee;

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: collapsed ? 64 : 240, background: "#0F172A", display: "flex", flexDirection: "column", transition: "width .25s", flexShrink: 0, overflow: "hidden" }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px", borderBottom: "1px solid #1E293B", display: "flex", alignItems: "center", gap: 12, justifyContent: collapsed ? "center" : "space-between" }}>
          {!collapsed && (
            <div style={{ fontSize: 22, fontWeight: 900, color: "#fff", letterSpacing: -0.5 }}>
              HR<span style={{ color: accent }}>Flow</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} style={{ background: "#1E293B", border: "none", color: "#94A3B8", cursor: "pointer", borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>
            {collapsed ? "▶" : "◀"}
          </button>
        </div>

        {/* User info */}
        {!collapsed && (
          <div style={{ padding: "14px 16px", borderBottom: "1px solid #1E293B", display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar name={user?.name || "?"} size={36} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9", truncate: true, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name}</div>
              <RoleBadge role={role} />
            </div>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "12px 8px" }}>
          {navItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} title={collapsed ? item.label : ""} style={{
                display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "10px" : "10px 12px",
                borderRadius: 10, marginBottom: 2, textDecoration: "none", justifyContent: collapsed ? "center" : "flex-start",
                background: active ? accent + "25" : "transparent", color: active ? "#fff" : "#94A3B8",
                borderLeft: active ? `3px solid ${accent}` : "3px solid transparent", transition: "all .15s",
              }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = "#1E293B"; e.currentTarget.style.color = "#fff"; }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94A3B8"; } }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                {!collapsed && <span style={{ fontSize: 13, fontWeight: active ? 700 : 500 }}>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: "12px 8px", borderTop: "1px solid #1E293B" }}>
          <button onClick={handleLogout} title="Logout" style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "10px" : "10px 12px",
            background: "none", border: "none", color: "#94A3B8", cursor: "pointer", borderRadius: 10,
            justifyContent: collapsed ? "center" : "flex-start", fontSize: 13, fontFamily: "inherit", transition: "all .15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "#7F1D1D30"; e.currentTarget.style.color = "#FCA5A5"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#94A3B8"; }}>
            <span style={{ fontSize: 16 }}>🚪</span>
            {!collapsed && "Sign Out"}
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>
            {navItems.find(n => n.path === location.pathname)?.label || "Dashboard"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 12, color: "#9CA3AF" }}>{new Date().toLocaleDateString("en-IN", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</div>
            <Avatar name={user?.name || "?"} size={32} />
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
