import { useState, useEffect } from "react";
import { employeesAPI, usersAPI } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { Card, Table, Badge, Avatar, Btn, Modal, Input, Select, Loading, Empty, useForm } from "../components/UI";
import toast from "react-hot-toast";

const DEPTS = ["Engineering","Marketing","Sales","Finance","HR","Operations","Design","Legal"];
const GENDERS = ["Male","Female","Other"];

export default function Employees() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [showView, setShowView] = useState(null);
  const [managers, setManagers] = useState([]);
  const { form, set, reset, setVal } = useForm({ name:"",email:"",phone:"",department:"",designation:"",salary:"",joinDate:"",managerId:"",gender:"",address:"",password:"" });
  const canManage = ["admin","hr"].includes(user?.role);

  const load = () => {
    setLoading(true);
    employeesAPI.getAll({ search, dept: filterDept }).then(r => setEmployees(r.data.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [search, filterDept]);
  useEffect(() => { if (canManage) usersAPI.getManagers().then(r => setManagers(r.data.data)); }, []);

  const handleAdd = async () => {
    if (!form.name || !form.email || !form.department || !form.designation) return toast.error("Fill required fields");
    try {
      await employeesAPI.create(form);
      toast.success("Employee added! Default password: HRFlow@123");
      setShowAdd(false); reset(); load();
    } catch (err) { toast.error(err.response?.data?.message || "Error"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this employee?")) return;
    try { await employeesAPI.delete(id); toast.success("Employee removed"); load(); }
    catch (err) { toast.error(err.response?.data?.message || "Error"); }
  };

  const rows = employees.map(e => [
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Avatar name={e.name} size={32} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{e.name}</div>
        <div style={{ fontSize: 11, color: "#9CA3AF" }}>{e.employeeCode}</div>
      </div>
    </div>,
    e.designation,
    e.department,
    e.managerId?.name || "—",
    <Badge label={e.status} />,
    new Date(e.joinDate).toLocaleDateString("en-IN"),
    `₹${(e.salary/1000).toFixed(0)}K`,
    <div style={{ display: "flex", gap: 6 }}>
      <Btn size="sm" variant="outline" onClick={() => setShowView(e)}>View</Btn>
      {canManage && <Btn size="sm" variant="danger" onClick={() => handleDelete(e._id)}>Remove</Btn>}
    </div>
  ]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827" }}>
            {user?.role === "manager" ? "My Team" : "Employees"}
          </h1>
          <p style={{ color: "#9CA3AF", fontSize: 13, marginTop: 2 }}>{employees.length} total</p>
        </div>
        {canManage && <Btn onClick={() => setShowAdd(true)}>+ Add Employee</Btn>}
      </div>

      {/* Filters */}
      <Card>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search name, code..."
            style={{ flex: 1, minWidth: 200, padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, outline: "none", fontFamily: "inherit" }} />
          <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
            style={{ padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, outline: "none", fontFamily: "inherit" }}>
            <option value="">All Departments</option>
            {DEPTS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </Card>

      <div style={{ marginTop: 20 }}>
        {loading ? <Loading /> : (
          <Card noPad>
            <Table
              headers={["Employee","Designation","Department","Manager","Status","Join Date","Salary","Actions"]}
              rows={rows}
              empty="No employees found"
            />
          </Card>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <Modal title="Add New Employee" onClose={() => { setShowAdd(false); reset(); }} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Input label="Full Name" value={form.name} onChange={set("name")} placeholder="Amit Sharma" required />
            <Input label="Email" type="email" value={form.email} onChange={set("email")} placeholder="amit@company.com" required />
            <Input label="Phone" value={form.phone} onChange={set("phone")} placeholder="9876543210" />
            <Select label="Department" value={form.department} onChange={set("department")} options={DEPTS} required />
            <Input label="Designation" value={form.designation} onChange={set("designation")} placeholder="Software Engineer" required />
            <Input label="Salary (₹/month)" type="number" value={form.salary} onChange={set("salary")} placeholder="50000" />
            <Input label="Join Date" type="date" value={form.joinDate} onChange={set("joinDate")} required />
            <Select label="Gender" value={form.gender} onChange={set("gender")} options={GENDERS} />
            <Select label="Reporting Manager" value={form.managerId} onChange={set("managerId")}
              options={managers.map(m => ({ value: m._id, label: m.name }))} />
            <Input label="Initial Password" type="password" value={form.password} onChange={set("password")} placeholder="Default: HRFlow@123" />
            <div style={{ gridColumn: "1/-1" }}>
              <Input label="Address" value={form.address} onChange={set("address")} placeholder="Full address" />
            </div>
          </div>
          <div style={{ marginTop: 24, display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Btn variant="outline" onClick={() => { setShowAdd(false); reset(); }}>Cancel</Btn>
            <Btn onClick={handleAdd}>Create Employee</Btn>
          </div>
        </Modal>
      )}

      {/* View Modal */}
      {showView && (
        <Modal title="Employee Details" onClose={() => setShowView(null)} wide>
          <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 24 }}>
            <Avatar name={showView.name} size={64} />
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#111827" }}>{showView.name}</div>
              <div style={{ color: "#6B7280", fontSize: 14 }}>{showView.designation} · {showView.department}</div>
              <div style={{ marginTop: 6 }}><Badge label={showView.status} /></div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {[
              ["Employee Code", showView.employeeCode],
              ["Email", showView.email],
              ["Phone", showView.phone || "—"],
              ["Manager", showView.managerId?.name || "—"],
              ["Join Date", new Date(showView.joinDate).toLocaleDateString("en-IN")],
              ["Salary", `₹${showView.salary?.toLocaleString()}`],
              ["Gender", showView.gender || "—"],
              ["PAN", showView.panNumber || "—"],
            ].map(([label, value]) => (
              <div key={label} style={{ padding: "12px", background: "#F9FAFB", borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 600, marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>{value}</div>
              </div>
            ))}
          </div>
          {showView.leaveBalance && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 12 }}>Leave Balance</div>
              <div style={{ display: "flex", gap: 10 }}>
                {Object.entries(showView.leaveBalance).map(([type, val]) => (
                  <div key={type} style={{ padding: "10px 16px", background: "#EFF6FF", borderRadius: 10, textAlign: "center" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#1D4ED8" }}>{val}</div>
                    <div style={{ fontSize: 11, color: "#6B7280", textTransform: "capitalize" }}>{type}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
