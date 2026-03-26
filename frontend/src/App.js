import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import { AttendancePage, LeavesPage, PayrollPage, RecruitmentPage, TasksPage, PerformancePage } from "./pages/Modules";
import { UsersPage, AuditPage, SettingsPage, OnboardingPage, AnalyticsPage, ProfilePage } from "./pages/AdminPages";

// Protected route wrapper
function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", flexDirection: "column", gap: 16 }}>
      <div style={{ width: 40, height: 40, border: "3px solid #E5E7EB", borderTop: "3px solid #3B82F6", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      <div style={{ fontSize: 14, color: "#9CA3AF", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Loading HRFlow...</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />

      {/* All roles */}
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute><AttendancePage /></ProtectedRoute>} />
      <Route path="/leaves" element={<ProtectedRoute><LeavesPage /></ProtectedRoute>} />
      <Route path="/payroll" element={<ProtectedRoute><PayrollPage /></ProtectedRoute>} />
      <Route path="/performance" element={<ProtectedRoute><PerformancePage /></ProtectedRoute>} />
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

      {/* HR + Admin + Manager */}
      <Route path="/employees" element={<ProtectedRoute roles={["admin","hr","manager"]}><Employees /></ProtectedRoute>} />
      <Route path="/recruitment" element={<ProtectedRoute roles={["admin","hr","manager"]}><RecruitmentPage /></ProtectedRoute>} />
      <Route path="/tasks" element={<ProtectedRoute roles={["admin","hr","manager","employee"]}><TasksPage /></ProtectedRoute>} />

      {/* Admin + HR only */}
      <Route path="/analytics" element={<ProtectedRoute roles={["admin","hr"]}><AnalyticsPage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute roles={["admin","hr"]}><SettingsPage /></ProtectedRoute>} />

      {/* Admin only */}
      <Route path="/users" element={<ProtectedRoute roles={["admin"]}><UsersPage /></ProtectedRoute>} />
      <Route path="/audit" element={<ProtectedRoute roles={["admin"]}><AuditPage /></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 500, borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,.12)" },
            success: { style: { background: "#ECFDF5", color: "#065F46", border: "1px solid #86EFAC" } },
            error:   { style: { background: "#FEF2F2", color: "#991B1B", border: "1px solid #FCA5A5" } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
