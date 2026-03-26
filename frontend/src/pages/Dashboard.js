import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { analyticsAPI, attendanceAPI, leavesAPI, tasksAPI, notificationsAPI } from "../utils/api";
import { StatCard, Card, Badge, Avatar, Loading, ProgressBar } from "../components/UI";
import toast from "react-hot-toast";

// ── Admin / HR Dashboard ──────────────────────────────────
function AdminHRDashboard({ role }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then(r => setStats(r.data.data))
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (!stats) return null;

  const { stats: s, deptDist, attTrend } = stats;
  const accent = role === "admin" ? "#B91C1C" : "#1D4ED8";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        <StatCard label="Total Employees"  value={s.totalEmp}       icon="👥" color="#3B82F6" />
        <StatCard label="Active Today"     value={s.todayAtt}       icon="✅" color="#10B981" />
        <StatCard label="On Leave"         value={s.onLeave}        icon="🏖️" color="#F59E0B" />
        <StatCard label="Pending Leaves"   value={s.pendingLeaves}  icon="⏳" color="#EF4444" />
        <StatCard label="New Hires (Month)"value={s.newHires}       icon="🎉" color="#8B5CF6" />
        <StatCard label="Payroll Budget"   value={`₹${(s.budget/100000).toFixed(1)}L`} icon="💰" color="#059669" sub="This month" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Dept Distribution */}
        <Card title="Department Strength">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {deptDist.slice(0, 6).map(d => (
              <div key={d._id}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "#374151" }}>{d._id}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{d.count}</span>
                </div>
                <ProgressBar value={(d.count / s.totalEmp) * 100} color={accent} />
              </div>
            ))}
          </div>
        </Card>

        {/* Attendance Trend */}
        <Card title="Attendance Rate (6 Months)">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {attTrend.map(m => (
              <div key={m.month}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "#374151" }}>{m.month}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{m.rate}%</span>
                </div>
                <ProgressBar value={m.rate} color={m.rate >= 90 ? "#10B981" : m.rate >= 75 ? "#F59E0B" : "#EF4444"} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── Manager Dashboard ─────────────────────────────────────
function ManagerDashboard() {
  const [stats, setStats] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.getDashboard(),
      leavesAPI.getAll({ status: "Pending" }),
      tasksAPI.getAll(),
    ]).then(([s, l, t]) => {
      setStats(s.data.data);
      setLeaves(l.data.data.slice(0, 5));
      setTasks(t.data.data.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
        <StatCard label="Team Members"    value={stats?.stats.totalEmp || 0}     icon="👥" color="#F59E0B" />
        <StatCard label="Present Today"   value={stats?.stats.todayAtt || 0}     icon="✅" color="#10B981" />
        <StatCard label="On Leave"        value={stats?.stats.onLeave || 0}      icon="🏖️" color="#3B82F6" />
        <StatCard label="Pending Leaves"  value={leaves.length}                  icon="⏳" color="#EF4444" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card title="Pending Leave Requests">
          {leaves.length === 0 ? <div style={{ color: "#9CA3AF", textAlign: "center", padding: 30 }}>No pending leaves</div> : leaves.map(l => (
            <div key={l._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F3F4F6" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{l.employeeId?.name}</div>
                <div style={{ fontSize: 12, color: "#9CA3AF" }}>{l.leaveType} · {l.totalDays} day(s)</div>
              </div>
              <Badge label="Pending" />
            </div>
          ))}
        </Card>

        <Card title="Active Tasks">
          {tasks.length === 0 ? <div style={{ color: "#9CA3AF", textAlign: "center", padding: 30 }}>No tasks</div> : tasks.map(t => (
            <div key={t._id} style={{ padding: "10px 0", borderBottom: "1px solid #F3F4F6" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{t.title}</span>
                <Badge label={t.priority} />
              </div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 6 }}>{t.assignedTo?.name}</div>
              <ProgressBar value={t.progress} color="#3B82F6" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── Employee Dashboard ────────────────────────────────────
function EmployeeDashboard() {
  const { user, employee } = useAuth();
  const [today, setToday] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    Promise.all([
      attendanceAPI.getToday(),
      leavesAPI.getMy(),
      tasksAPI.getAll(),
    ]).then(([att, lv, tk]) => {
      setToday(att.data.data);
      setLeaves(lv.data.data?.slice(0, 4) || []);
      setTasks(tk.data.data?.slice(0, 4) || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleCheckIn = async () => {
    setChecking(true);
    try {
      const { data } = await attendanceAPI.checkIn();
      setToday(data.data);
      toast.success(data.message);
    } catch (err) { toast.error(err.response?.data?.message || "Error"); }
    finally { setChecking(false); }
  };

  const handleCheckOut = async () => {
    setChecking(true);
    try {
      const { data } = await attendanceAPI.checkOut();
      setToday(data.data);
      toast.success(data.message);
    } catch (err) { toast.error(err.response?.data?.message || "Error"); }
    finally { setChecking(false); }
  };

  if (loading) return <Loading />;
  const balance = employee?.leaveBalance || {};

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Welcome */}
      <div style={{ background: "linear-gradient(135deg, #1D4ED8, #7C3AED)", borderRadius: 16, padding: "28px 32px", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Hello, {user?.name?.split(" ")[0]} 👋</div>
          <div style={{ opacity: 0.8, fontSize: 14 }}>{employee?.designation} · {employee?.department}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 26, fontWeight: 900 }}>{new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</div>
          <div style={{ opacity: 0.8, fontSize: 13 }}>{new Date().toLocaleDateString("en-IN", { weekday: "long" })}</div>
        </div>
      </div>

      {/* Attendance widget */}
      <Card title="Today's Attendance">
        <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 4, fontWeight: 600 }}>CHECK IN</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: today?.checkIn ? "#10B981" : "#9CA3AF" }}>
                  {today?.checkIn ? new Date(today.checkIn).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "--:--"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", color: "#D1D5DB", fontSize: 20 }}>→</div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 4, fontWeight: 600 }}>CHECK OUT</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: today?.checkOut ? "#3B82F6" : "#9CA3AF" }}>
                  {today?.checkOut ? new Date(today.checkOut).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "--:--"}
                </div>
              </div>
              {today?.totalHours > 0 && (
                <div style={{ textAlign: "center", marginLeft: 12 }}>
                  <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 4, fontWeight: 600 }}>TOTAL HRS</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#111827" }}>{today.totalHours}h</div>
                </div>
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {!today?.checkIn && (
              <button onClick={handleCheckIn} disabled={checking} style={{ padding: "12px 24px", background: "#10B981", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                {checking ? "..." : "🟢 Check In"}
              </button>
            )}
            {today?.checkIn && !today?.checkOut && (
              <button onClick={handleCheckOut} disabled={checking} style={{ padding: "12px 24px", background: "#3B82F6", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                {checking ? "..." : "🔴 Check Out"}
              </button>
            )}
            {today?.checkOut && (
              <div style={{ padding: "12px 24px", background: "#D1FAE5", color: "#065F46", borderRadius: 10, fontSize: 14, fontWeight: 700 }}>✓ Day Complete</div>
            )}
          </div>
        </div>
      </Card>

      {/* Leave balance */}
      <Card title="Leave Balance">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[["Casual", balance.casual, "#3B82F6"], ["Sick", balance.sick, "#EF4444"], ["Annual", balance.annual, "#10B981"], ["Unpaid", balance.unpaid || 0, "#6B7280"]].map(([type, val, color]) => (
            <div key={type} style={{ textAlign: "center", padding: "16px", background: color + "12", borderRadius: 12, border: `1px solid ${color}30` }}>
              <div style={{ fontSize: 28, fontWeight: 900, color }}>{val}</div>
              <div style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, marginTop: 4 }}>{type}</div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Recent leaves */}
        <Card title="My Leave Requests">
          {leaves.length === 0 ? <div style={{ color: "#9CA3AF", textAlign: "center", padding: 30 }}>No leaves applied</div> : leaves.map(l => (
            <div key={l._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F3F4F6" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{l.leaveType}</div>
                <div style={{ fontSize: 12, color: "#9CA3AF" }}>{new Date(l.fromDate).toLocaleDateString()} · {l.totalDays}d</div>
              </div>
              <Badge label={l.status} />
            </div>
          ))}
        </Card>

        {/* Tasks */}
        <Card title="My Tasks">
          {tasks.length === 0 ? <div style={{ color: "#9CA3AF", textAlign: "center", padding: 30 }}>No tasks assigned</div> : tasks.map(t => (
            <div key={t._id} style={{ padding: "10px 0", borderBottom: "1px solid #F3F4F6" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{t.title}</span>
                <Badge label={t.status} />
              </div>
              <ProgressBar value={t.progress} color="#8B5CF6" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role;

  if (role === "admin") return <AdminHRDashboard role="admin" />;
  if (role === "manager") return <ManagerDashboard />;
  if (role === "hr") return <AdminHRDashboard role="hr" />;
  return <EmployeeDashboard />;
}
