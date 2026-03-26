import { useState, useEffect } from "react";
import { usersAPI, auditAPI, settingsAPI, onboardingAPI, analyticsAPI } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { Card, Table, Badge, Avatar, Btn, Modal, Input, Select, Loading, RoleBadge, ProgressBar, useForm } from "../components/UI";
import toast from "react-hot-toast";

// ─── USERS (Admin only) ───────────────────────────────────
export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const { form, set, reset } = useForm({ name:"",email:"",password:"",role:"employee",department:"" });

  const load = () => usersAPI.getAll().then(r => { setUsers(r.data.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const createUser = async () => {
    if (!form.name || !form.email || !form.password) return toast.error("Fill all fields");
    try { await usersAPI.create(form); toast.success("User created"); setShowAdd(false); reset(); load(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
  };

  const toggleStatus = async (id) => {
    try { const r = await usersAPI.toggleStatus(id); toast.success(r.data.message); load(); }
    catch (e) { toast.error("Error"); }
  };

  const changeRole = async (id, role) => {
    try { await usersAPI.changeRole(id, role); toast.success("Role updated"); load(); }
    catch (e) { toast.error("Error"); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try { await usersAPI.delete(id); toast.success("Deleted"); load(); }
    catch (e) { toast.error("Error"); }
  };

  const rows = users.map(u => [
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Avatar name={u.name} size={30} />
      <div><div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div><div style={{ fontSize: 11, color: "#9CA3AF" }}>{u.email}</div></div>
    </div>,
    <RoleBadge role={u.role} />,
    u.department || "—",
    u.lastLogin ? new Date(u.lastLogin).toLocaleDateString("en-IN") : "Never",
    <Badge label={u.isActive ? "Active" : "Suspended"} />,
    <div style={{ display: "flex", gap: 6 }}>
      <select value={u.role} onChange={e => changeRole(u._id, e.target.value)}
        style={{ padding: "5px 8px", border: "1px solid #D1D5DB", borderRadius: 6, fontSize: 12, fontFamily: "inherit" }}>
        {["admin","manager","hr","employee"].map(r => <option key={r}>{r}</option>)}
      </select>
      <Btn size="sm" variant="outline" color={u.isActive ? "#F59E0B" : "#10B981"} onClick={() => toggleStatus(u._id)}>
        {u.isActive ? "Suspend" : "Activate"}
      </Btn>
      <Btn size="sm" variant="danger" onClick={() => deleteUser(u._id)}>Delete</Btn>
    </div>
  ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>User Control</h1>
          <p style={{ fontSize: 13, color: "#9CA3AF" }}>Manage roles, suspend/activate accounts</p>
        </div>
        <Btn onClick={() => setShowAdd(true)}>+ Create User</Btn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {["admin","manager","hr","employee"].map(role => (
          <Card key={role}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>{users.filter(u => u.role === role).length}</div>
              <div style={{ marginTop: 4 }}><RoleBadge role={role} /></div>
            </div>
          </Card>
        ))}
      </div>

      <Card noPad>
        {loading ? <Loading /> : <Table headers={["User","Role","Department","Last Login","Status","Actions"]} rows={rows} />}
      </Card>

      {showAdd && (
        <Modal title="Create User Account" onClose={() => { setShowAdd(false); reset(); }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Full Name" value={form.name} onChange={set("name")} required />
            <Input label="Email" type="email" value={form.email} onChange={set("email")} required />
            <Input label="Password" type="password" value={form.password} onChange={set("password")} required />
            <Select label="Role" value={form.role} onChange={set("role")} options={["admin","manager","hr","employee"]} />
            <Input label="Department" value={form.department} onChange={set("department")} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="outline" onClick={() => { setShowAdd(false); reset(); }}>Cancel</Btn>
              <Btn onClick={createUser}>Create</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── AUDIT LOGS ───────────────────────────────────────────
export function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    auditAPI.getLogs({ module: filter || undefined }).then(r => { setLogs(r.data.data); setLoading(false); });
  }, [filter]);

  const rows = logs.map(l => [
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Avatar name={l.userId?.name || "System"} size={24} />
      <div>
        <div style={{ fontSize: 12, fontWeight: 600 }}>{l.userId?.name || "System"}</div>
        <div style={{ fontSize: 11, color: "#9CA3AF" }}>{l.userId?.email}</div>
      </div>
    </div>,
    <span style={{ fontSize: 12, fontWeight: 600, padding: "2px 8px", borderRadius: 6, background: "#EFF6FF", color: "#1D4ED8" }}>{l.module}</span>,
    l.action,
    <Badge label={l.status} />,
    new Date(l.createdAt).toLocaleString("en-IN"),
  ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Audit Logs</h1>
          <p style={{ fontSize: 13, color: "#9CA3AF" }}>Every action is tracked and logged</p>
        </div>
      </div>
      <Card>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          style={{ padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, fontFamily: "inherit" }}>
          <option value="">All Modules</option>
          {["auth","employees","attendance","leaves","payroll","recruitment","onboarding","performance","tasks","settings","users"].map(m => <option key={m}>{m}</option>)}
        </select>
      </Card>
      <Card noPad>
        {loading ? <Loading /> : <Table headers={["User","Module","Action","Status","Timestamp"]} rows={rows} empty="No audit logs" />}
      </Card>
    </div>
  );
}

// ─── SETTINGS ─────────────────────────────────────────────
export function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    settingsAPI.get().then(r => { setSettings(r.data.data); setForm(r.data.data); setLoading(false); });
  }, []);

  const save = async () => {
    setSaving(true);
    try { await settingsAPI.update(form); toast.success("Settings saved!"); }
    catch (e) { toast.error("Error saving settings"); }
    finally { setSaving(false); }
  };

  const setField = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));
  const isAdmin = user?.role === "admin";

  if (loading) return <Loading />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Company Settings</h1>
        {isAdmin && <Btn onClick={save} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Btn>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card title="Company Information">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Company Name" value={form.companyName || ""} onChange={setField("companyName")} readOnly={!isAdmin} />
            <Input label="Company Email" value={form.companyEmail || ""} onChange={setField("companyEmail")} readOnly={!isAdmin} />
            <Input label="Phone" value={form.companyPhone || ""} onChange={setField("companyPhone")} readOnly={!isAdmin} />
            <Input label="Website" value={form.website || ""} onChange={setField("website")} readOnly={!isAdmin} />
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Address</label>
              <textarea value={form.address || ""} onChange={setField("address")} rows={3} readOnly={!isAdmin}
                style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, fontFamily: "inherit", resize: "vertical", background: !isAdmin ? "#F9FAFB" : "#fff" }} />
            </div>
          </div>
        </Card>

        <Card title="HR Policies">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Input label="Casual Leave Days" type="number" value={form.leavePolicy?.casual || 12} readOnly={!isAdmin}
                onChange={e => setForm(p => ({ ...p, leavePolicy: { ...p.leavePolicy, casual: e.target.value } }))} />
              <Input label="Sick Leave Days" type="number" value={form.leavePolicy?.sick || 10} readOnly={!isAdmin}
                onChange={e => setForm(p => ({ ...p, leavePolicy: { ...p.leavePolicy, sick: e.target.value } }))} />
              <Input label="Annual Leave Days" type="number" value={form.leavePolicy?.annual || 21} readOnly={!isAdmin}
                onChange={e => setForm(p => ({ ...p, leavePolicy: { ...p.leavePolicy, annual: e.target.value } }))} />
              <Input label="Probation (Days)" type="number" value={form.probationDays || 90} onChange={setField("probationDays")} readOnly={!isAdmin} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Input label="Work Start Time" type="time" value={form.workingHours?.from || "09:00"} readOnly={!isAdmin}
                onChange={e => setForm(p => ({ ...p, workingHours: { ...p.workingHours, from: e.target.value } }))} />
              <Input label="Work End Time" type="time" value={form.workingHours?.to || "18:00"} readOnly={!isAdmin}
                onChange={e => setForm(p => ({ ...p, workingHours: { ...p.workingHours, to: e.target.value } }))} />
            </div>
            <Input label="PF Rate (%)" type="number" value={form.pfRate || 12} onChange={setField("pfRate")} readOnly={!isAdmin} />
            <Input label="Late Threshold (minutes)" type="number" value={form.lateThreshold || 15} onChange={setField("lateThreshold")} readOnly={!isAdmin} />
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── ONBOARDING PAGE ──────────────────────────────────────
export function OnboardingPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [myRecord, setMyRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const canManage = ["admin","hr","manager"].includes(user?.role);

  useEffect(() => {
    if (canManage) {
      onboardingAPI.getAll().then(r => { setRecords(r.data.data); setLoading(false); });
    } else {
      onboardingAPI.getMy().then(r => { setMyRecord(r.data.data); setLoading(false); });
    }
  }, []);

  const toggleTask = async (recordId, idx, current) => {
    try {
      await onboardingAPI.updateTask(recordId, idx, { completed: !current });
      onboardingAPI.getAll().then(r => setRecords(r.data.data));
      toast.success(current ? "Task marked incomplete" : "Task completed!");
    } catch (e) { toast.error("Error"); }
  };

  if (loading) return <Loading />;

  if (!canManage) {
    if (!myRecord) return (
      <div style={{ textAlign: "center", padding: 80, color: "#9CA3AF" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🚀</div>
        <div>Your onboarding hasn't started yet. Contact HR.</div>
      </div>
    );
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>My Onboarding</h1>
        <Card>
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontWeight: 700 }}>Overall Progress</span>
              <span style={{ fontWeight: 800, color: "#3B82F6" }}>{myRecord.progress}%</span>
            </div>
            <ProgressBar value={myRecord.progress} color="#3B82F6" height={10} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {myRecord.tasks?.map((t, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px", background: t.completed ? "#F0FDF4" : "#F9FAFB", borderRadius: 10 }}>
                <div style={{ width: 22, height: 22, borderRadius: "50%", background: t.completed ? "#10B981" : "#E5E7EB", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, flexShrink: 0 }}>
                  {t.completed ? "✓" : ""}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: t.completed ? "#065F46" : "#374151", textDecoration: t.completed ? "line-through" : "none" }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: "#9CA3AF" }}>{t.category} · {t.assignedTo}</div>
                </div>
                {t.completedOn && <div style={{ fontSize: 11, color: "#10B981" }}>{new Date(t.completedOn).toLocaleDateString()}</div>}
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800 }}>Onboarding Tracker</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        {["Not Started","In Progress","Completed"].map(s => (
          <Card key={s}><div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>{records.filter(r => r.status === s).length}</div>
            <div style={{ fontSize: 12, color: "#9CA3AF" }}>{s}</div>
          </div></Card>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {records.map(r => (
          <Card key={r._id} title={
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Avatar name={r.employeeId?.name || "?"} size={28} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{r.employeeId?.name}</div>
                <div style={{ fontSize: 11, color: "#9CA3AF" }}>{r.employeeId?.department} · Joined {r.joinDate ? new Date(r.joinDate).toLocaleDateString("en-IN") : "—"}</div>
              </div>
            </div>
          } action={<Badge label={r.status} />}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: "#9CA3AF" }}>Progress</span>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{r.progress}%</span>
              </div>
              <ProgressBar value={r.progress} color={r.progress === 100 ? "#10B981" : "#3B82F6"} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
              {r.tasks?.map((t, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: t.completed ? "#F0FDF4" : "#F9FAFB", borderRadius: 8, cursor: "pointer", border: `1px solid ${t.completed ? "#86EFAC" : "#E5E7EB"}` }}
                  onClick={() => toggleTask(r._id, i, t.completed)}>
                  <span style={{ color: t.completed ? "#10B981" : "#D1D5DB", fontSize: 16 }}>{t.completed ? "☑" : "☐"}</span>
                  <span style={{ fontSize: 12, color: t.completed ? "#065F46" : "#374151" }}>{t.title}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
        {records.length === 0 && (
          <div style={{ textAlign: "center", padding: 60, color: "#9CA3AF" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🚀</div>
            <div>No onboarding records yet</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ANALYTICS (Admin/HR) ─────────────────────────────────
export function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [attrition, setAttrition] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsAPI.getDashboard(), analyticsAPI.getAttrition()])
      .then(([d, a]) => { setData(d.data.data); setAttrition(a.data.data); setLoading(false); });
  }, []);

  if (loading) return <Loading />;

  const { stats: s, deptDist, attTrend } = data;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800 }}>Analytics & Reports</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {[
          ["Total Employees", s.totalEmp, "👥", "#3B82F6"],
          ["Active Today", s.todayAtt, "✅", "#10B981"],
          ["This Month Hires", s.newHires, "🎉", "#8B5CF6"],
          ["Attrition Rate", `${attrition?.rate}%`, "📉", "#EF4444"],
          ["Payroll Budget", `₹${(s.budget/100000).toFixed(1)}L`, "💰", "#F59E0B"],
          ["Pending Leaves", s.pendingLeaves, "⏳", "#EF4444"],
        ].map(([l, v, i, c]) => (
          <Card key={l}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: c+"18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{i}</div>
              <div><div style={{ fontSize: 24, fontWeight: 800, color: "#111827" }}>{v}</div><div style={{ fontSize: 12, color: "#9CA3AF" }}>{l}</div></div>
            </div>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card title="Department Headcount">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {deptDist.map(d => (
              <div key={d._id}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "#374151" }}>{d._id}</span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{d.count} ({Math.round(d.count/s.totalEmp*100)}%)</span>
                </div>
                <ProgressBar value={(d.count/s.totalEmp)*100} color="#3B82F6" />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Attendance Rate Trend">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {attTrend.map(m => (
              <div key={m.month}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{m.month}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: m.rate >= 90 ? "#10B981" : "#F59E0B" }}>{m.rate}%</span>
                </div>
                <ProgressBar value={m.rate} color={m.rate >= 90 ? "#10B981" : m.rate >= 75 ? "#F59E0B" : "#EF4444"} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Attrition Summary">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
          {[
            ["Total Employees", attrition?.total, "#3B82F6"],
            ["Resigned/Terminated", attrition?.resigned, "#EF4444"],
            ["Attrition Rate", `${attrition?.rate}%`, "#F59E0B"],
          ].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: "center", padding: 20, background: c+"10", borderRadius: 12 }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: c }}>{v}</div>
              <div style={{ fontSize: 13, color: "#6B7280", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── PROFILE PAGE ─────────────────────────────────────────
export function ProfilePage() {
  const { user, employee, updateUser, loadUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const { authAPI: aAPI } = require ? {} : {};

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { authAPI } = await import("../utils/api");
      await authAPI.updateProfile(form);
      await loadUser();
      toast.success("Profile updated");
    } catch (e) { toast.error("Error"); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirm) return toast.error("Passwords don't match");
    if (pwForm.newPassword.length < 6) return toast.error("Min 6 characters");
    try {
      const { authAPI } = await import("../utils/api");
      await authAPI.updatePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success("Password changed!");
      setPwForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (e) { toast.error(e.response?.data?.message || "Error"); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800 }}>My Profile</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card title="Personal Information">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#3B82F6", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 24, fontWeight: 800 }}>
                {user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#111827" }}>{user?.name}</div>
                <div style={{ fontSize: 13, color: "#9CA3AF" }}>{user?.email}</div>
              </div>
            </div>
            <Input label="Full Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            <Input label="Phone" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
            <Input label="Email" value={user?.email || ""} readOnly />
            <Input label="Department" value={user?.department || ""} readOnly />
            <Input label="Role" value={user?.role?.toUpperCase() || ""} readOnly />
            {employee && <Input label="Employee Code" value={employee?.employeeCode || ""} readOnly />}
            <Btn onClick={saveProfile} disabled={saving}>{saving ? "Saving..." : "Update Profile"}</Btn>
          </div>
        </Card>

        <Card title="Change Password">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Current Password" type="password" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} />
            <Input label="New Password" type="password" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} />
            <Input label="Confirm New Password" type="password" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} />
            <Btn onClick={changePassword}>Change Password</Btn>
          </div>
        </Card>
      </div>

      {employee && (
        <Card title="Employment Details">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {[
              ["Designation", employee.designation],
              ["Department", employee.department],
              ["Join Date", new Date(employee.joinDate).toLocaleDateString("en-IN")],
              ["Manager", employee.managerId?.name || "—"],
              ["Status", employee.status],
              ["Salary", `₹${employee.salary?.toLocaleString()}`],
            ].map(([l, v]) => (
              <div key={l} style={{ padding: 14, background: "#F9FAFB", borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 600, marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{v}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
