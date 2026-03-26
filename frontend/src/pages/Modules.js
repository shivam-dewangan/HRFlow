// ─── ATTENDANCE PAGE ──────────────────────────────────────
import { useState, useEffect } from "react";
import { attendanceAPI, leavesAPI, payrollAPI, recruitmentAPI, tasksAPI, performanceAPI, employeesAPI } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { Card, Table, Badge, Avatar, Btn, Modal, Input, Select, Loading, ProgressBar, Tabs, useForm, StarRating } from "../components/UI";
import toast from "react-hot-toast";

export function AttendancePage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState(null);
  const [checking, setChecking] = useState(false);
  const [tab, setTab] = useState(user?.role === "employee" ? "my" : "team");
  const [correctModal, setCorrectModal] = useState(null);
  const { form, set } = useForm({ checkIn: "", checkOut: "", status: "", correctionReason: "" });

  const loadMy = () => attendanceAPI.getMy({}).then(r => { setRecords(r.data.data); setLoading(false); });
  const loadTeam = () => attendanceAPI.getTeam({}).then(r => { setRecords(r.data.data); setLoading(false); });
  const loadToday = () => attendanceAPI.getToday().then(r => setToday(r.data.data));

  useEffect(() => {
    if (tab === "my") { loadMy(); loadToday(); }
    else loadTeam();
  }, [tab]);

  const checkIn = async () => {
    setChecking(true);
    try { const r = await attendanceAPI.checkIn(); setToday(r.data.data); toast.success(r.data.message); loadMy(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
    finally { setChecking(false); }
  };

  const checkOut = async () => {
    setChecking(true);
    try { const r = await attendanceAPI.checkOut(); setToday(r.data.data); toast.success(r.data.message); loadMy(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
    finally { setChecking(false); }
  };

  const handleCorrect = async () => {
    try {
      await attendanceAPI.correct(correctModal._id, form);
      toast.success("Attendance corrected");
      setCorrectModal(null);
      tab === "my" ? loadMy() : loadTeam();
    } catch (e) { toast.error("Error"); }
  };

  const isHR = ["admin","hr"].includes(user?.role);

  const myRows = records.map(r => [
    new Date(r.date).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" }),
    r.checkIn ? new Date(r.checkIn).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—",
    r.checkOut ? new Date(r.checkOut).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—",
    r.totalHours > 0 ? `${r.totalHours}h` : "—",
    <Badge label={r.status} />,
    isHR ? <Btn size="sm" variant="outline" onClick={() => setCorrectModal(r)}>Correct</Btn> : null,
  ].filter(Boolean));

  const teamRows = records.map(r => [
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Avatar name={r.employeeId?.name || "?"} size={28} />
      <span style={{ fontSize: 13 }}>{r.employeeId?.name}</span>
    </div>,
    r.employeeId?.department,
    new Date(r.date).toLocaleDateString("en-IN"),
    r.checkIn ? new Date(r.checkIn).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—",
    r.checkOut ? new Date(r.checkOut).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—",
    <Badge label={r.status} />,
    isHR ? <Btn size="sm" variant="outline" onClick={() => setCorrectModal(r)}>Correct</Btn> : null,
  ].filter(Boolean));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827" }}>Attendance</h1>

      {/* Check-in card for employee */}
      {user?.role === "employee" && (
        <Card title="Today">
          <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 16 }}>
              {[["IN", today?.checkIn, "#10B981"], ["OUT", today?.checkOut, "#3B82F6"]].map(([lbl, val, color]) => (
                <div key={lbl} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 700, marginBottom: 4 }}>CHECK {lbl}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: val ? color : "#9CA3AF" }}>
                    {val ? new Date(val).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "--:--"}
                  </div>
                </div>
              ))}
              {today?.totalHours > 0 && (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 700, marginBottom: 4 }}>HOURS</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#111827" }}>{today.totalHours}h</div>
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {!today?.checkIn && <Btn onClick={checkIn} disabled={checking} color="#10B981">🟢 Check In</Btn>}
              {today?.checkIn && !today?.checkOut && <Btn onClick={checkOut} disabled={checking}>🔴 Check Out</Btn>}
              {today?.checkOut && <div style={{ padding: "10px 20px", background: "#D1FAE5", color: "#065F46", borderRadius: 10, fontWeight: 700, fontSize: 14 }}>✓ Done for today</div>}
            </div>
          </div>
        </Card>
      )}

      {user?.role !== "employee" && (
        <Tabs tabs={[{ key: "my", label: "My Attendance" }, { key: "team", label: "Team Attendance" }]} active={tab} onChange={setTab} />
      )}

      <Card noPad>
        {loading ? <Loading /> : (
          <Table
            headers={tab === "my" ? ["Date","Check In","Check Out","Hours","Status","Action"] : ["Employee","Dept","Date","Check In","Check Out","Status","Action"]}
            rows={tab === "my" ? myRows : teamRows}
          />
        )}
      </Card>

      {correctModal && (
        <Modal title="Correct Attendance" onClose={() => setCorrectModal(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Check In Time" type="datetime-local" value={form.checkIn} onChange={set("checkIn")} />
            <Input label="Check Out Time" type="datetime-local" value={form.checkOut} onChange={set("checkOut")} />
            <Select label="Status" value={form.status} onChange={set("status")}
              options={["Present","Absent","Late","Half Day","Holiday"]} />
            <Input label="Reason for Correction" value={form.correctionReason} onChange={set("correctionReason")} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="outline" onClick={() => setCorrectModal(null)}>Cancel</Btn>
              <Btn onClick={handleCorrect}>Save Correction</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── LEAVES PAGE ──────────────────────────────────────────
export function LeavesPage() {
  const { user, employee } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(user?.role === "employee" ? "my" : "approvals");
  const [showApply, setShowApply] = useState(false);
  const { form, set, reset } = useForm({ leaveType: "", fromDate: "", toDate: "", reason: "", isHalfDay: false });

  const loadMy = () => leavesAPI.getMy().then(r => { setLeaves(r.data.data); setLoading(false); });
  const loadAll = () => leavesAPI.getAll({ status: tab === "pending" ? "Pending" : undefined }).then(r => { setLeaves(r.data.data); setLoading(false); });

  useEffect(() => { tab === "my" ? loadMy() : loadAll(); setLoading(true); }, [tab]);

  const handleApply = async () => {
    if (!form.leaveType || !form.fromDate || !form.toDate || !form.reason) return toast.error("Fill all fields");
    try { await leavesAPI.apply(form); toast.success("Leave applied!"); setShowApply(false); reset(); loadMy(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
  };

  const handleReview = async (id, status) => {
    const note = status === "Rejected" ? window.prompt("Rejection reason (optional):") : "";
    try { await leavesAPI.review(id, { status, reviewNote: note }); toast.success(`Leave ${status}`); loadAll(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
  };

  const balance = employee?.leaveBalance || {};
  const canApprove = ["admin","hr","manager"].includes(user?.role);

  const myRows = leaves.map(l => [
    l.leaveType,
    new Date(l.fromDate).toLocaleDateString("en-IN"),
    new Date(l.toDate).toLocaleDateString("en-IN"),
    l.totalDays,
    l.reason,
    <Badge label={l.status} />,
    l.status === "Pending" ? <Btn size="sm" variant="danger" onClick={async () => { await leavesAPI.cancel(l._id); loadMy(); }}>Cancel</Btn> : null,
  ]);

  const allRows = leaves.map(l => [
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Avatar name={l.employeeId?.name || "?"} size={28} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{l.employeeId?.name}</div>
        <div style={{ fontSize: 11, color: "#9CA3AF" }}>{l.employeeId?.department}</div>
      </div>
    </div>,
    l.leaveType,
    new Date(l.fromDate).toLocaleDateString("en-IN"),
    l.totalDays + "d",
    l.reason,
    <Badge label={l.status} />,
    l.status === "Pending" ? (
      <div style={{ display: "flex", gap: 6 }}>
        <Btn size="sm" variant="success" color="#10B981" onClick={() => handleReview(l._id, "Approved")}>✓ Approve</Btn>
        <Btn size="sm" variant="danger" onClick={() => handleReview(l._id, "Rejected")}>✗ Reject</Btn>
      </div>
    ) : <Badge label={l.status} />,
  ]);

  const tabs = user?.role === "employee"
    ? [{ key: "my", label: "My Leaves" }]
    : [{ key: "approvals", label: "All Requests" }, { key: "pending", label: "Pending" }, { key: "my", label: "My Leaves" }];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Leave Management</h1>
        <Btn onClick={() => setShowApply(true)}>+ Apply Leave</Btn>
      </div>

      {/* Balance cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {[["Casual",balance.casual,"#3B82F6"],["Sick",balance.sick,"#EF4444"],["Annual",balance.annual,"#10B981"],["Unpaid",balance.unpaid||0,"#6B7280"]].map(([t,v,c]) => (
          <Card key={t}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: c }}>{v ?? "—"}</div>
              <div style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>{t} Balance</div>
            </div>
          </Card>
        ))}
      </div>

      <Tabs tabs={tabs} active={tab} onChange={t => { setTab(t); setLoading(true); }} />

      <Card noPad>
        {loading ? <Loading /> : (
          <Table
            headers={tab === "my"
              ? ["Type","From","To","Days","Reason","Status","Action"]
              : ["Employee","Type","From","Days","Reason","Status","Action"]}
            rows={tab === "my" ? myRows : allRows}
            empty="No leave records"
          />
        )}
      </Card>

      {showApply && (
        <Modal title="Apply for Leave" onClose={() => { setShowApply(false); reset(); }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Select label="Leave Type" value={form.leaveType} onChange={set("leaveType")} options={["Casual","Sick","Annual","Unpaid","Maternity","Paternity"]} required />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="From Date" type="date" value={form.fromDate} onChange={set("fromDate")} required />
              <Input label="To Date" type="date" value={form.toDate} onChange={set("toDate")} required />
            </div>
            <Input label="Reason" value={form.reason} onChange={set("reason")} placeholder="Brief reason" required />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="outline" onClick={() => { setShowApply(false); reset(); }}>Cancel</Btn>
              <Btn onClick={handleApply}>Submit Application</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── PAYROLL PAGE ─────────────────────────────────────────
export function PayrollPage() {
  const { user } = useAuth();
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(user?.role === "employee" ? "my" : "all");
  const now = new Date();

  const loadMy = () => payrollAPI.getMy().then(r => { setPayroll(r.data.data); setLoading(false); });
  const loadAll = () => payrollAPI.getAll({ month: now.getMonth()+1, year: now.getFullYear() }).then(r => { setPayroll(r.data.data); setLoading(false); });

  useEffect(() => { tab === "my" ? loadMy() : loadAll(); }, [tab]);

  const processPayroll = async () => {
    if (!window.confirm("Process payroll for all active employees this month?")) return;
    try { const r = await payrollAPI.process({ month: now.getMonth()+1, year: now.getFullYear() }); toast.success(r.data.message); loadAll(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
  };

  const handleApprove = async (id) => {
    try { await payrollAPI.approve(id); toast.success("Approved"); loadAll(); }
    catch (e) { toast.error("Error"); }
  };

  const handlePay = async (id) => {
    try { await payrollAPI.pay(id); toast.success("Marked as paid"); loadAll(); }
    catch (e) { toast.error("Error"); }
  };

  const isAdmin = user?.role === "admin";
  const isHR = user?.role === "hr";

  const rows = payroll.map(p => [
    tab === "all" && (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Avatar name={p.employeeId?.name || "Me"} size={28} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{p.employeeId?.name}</div>
          <div style={{ fontSize: 11, color: "#9CA3AF" }}>{p.employeeId?.employeeCode}</div>
        </div>
      </div>
    ),
    `${["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][p.month]} ${p.year}`,
    `₹${p.basicSalary?.toLocaleString()}`,
    `₹${p.hra?.toLocaleString()}`,
    `₹${p.pf?.toLocaleString()}`,
    `₹${p.incomeTax?.toLocaleString()}`,
    <span style={{ fontWeight: 700, color: "#10B981", fontSize: 14 }}>₹{p.netSalary?.toLocaleString()}</span>,
    <Badge label={p.status} />,
    <div style={{ display: "flex", gap: 6 }}>
      {isAdmin && p.status === "Pending Approval" && <Btn size="sm" variant="success" color="#10B981" onClick={() => handleApprove(p._id)}>Approve</Btn>}
      {(isAdmin || isHR) && p.status === "Approved" && <Btn size="sm" onClick={() => handlePay(p._id)}>Mark Paid</Btn>}
    </div>
  ].filter(Boolean));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Payroll</h1>
        {isHR && <Btn onClick={processPayroll}>⚡ Process This Month</Btn>}
      </div>

      {user?.role !== "employee" && (
        <Tabs tabs={[{ key: "all", label: "All Payroll" }, { key: "my", label: "My Payslips" }]} active={tab} onChange={setTab} />
      )}

      <Card noPad>
        {loading ? <Loading /> : (
          <Table
            headers={[tab === "all" && "Employee","Month","Basic","HRA","PF","Tax","Net Salary","Status","Action"].filter(Boolean)}
            rows={rows}
            empty="No payroll records"
          />
        )}
      </Card>
    </div>
  );
}

// ─── RECRUITMENT PAGE ─────────────────────────────────────
export function RecruitmentPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("jobs");
  const [showJobModal, setShowJobModal] = useState(false);
  const [showCandModal, setShowCandModal] = useState(false);
  const { form: jobForm, set: setJob, reset: resetJob } = useForm({ title:"",department:"",description:"",requirements:"",openings:1,experience:"",salary:"",jobType:"Full-time",deadline:"" });
  const { form: candForm, set: setCand, reset: resetCand } = useForm({ jobId:"",name:"",email:"",phone:"",stage:"Applied",score:0,notes:"" });

  const canManage = ["admin","hr"].includes(user?.role);
  const DEPTS = ["Engineering","Marketing","Sales","Finance","HR","Operations","Design"];

  const loadJobs = () => recruitmentAPI.getJobs().then(r => { setJobs(r.data.data); setLoading(false); });
  const loadCandidates = () => recruitmentAPI.getCandidates().then(r => { setCandidates(r.data.data); setLoading(false); });
  useEffect(() => { loadJobs(); loadCandidates(); }, []);

  const addJob = async () => {
    try { await recruitmentAPI.createJob(jobForm); toast.success("Job posted!"); setShowJobModal(false); resetJob(); loadJobs(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
  };

  const addCandidate = async () => {
    if (!candForm.jobId || !candForm.name || !candForm.email) return toast.error("Fill required fields");
    try { await recruitmentAPI.createCandidate(candForm); toast.success("Candidate added"); setShowCandModal(false); resetCand(); loadCandidates(); }
    catch (e) { toast.error("Error"); }
  };

  const moveStage = async (id, stage) => {
    try { await recruitmentAPI.moveStage(id, { stage }); toast.success(`Moved to ${stage}`); loadCandidates(); }
    catch (e) { toast.error("Error"); }
  };

  const STAGES = ["Applied","Shortlisted","Interview","Technical Test","HR Round","Offer","Hired","Rejected"];

  const jobRows = jobs.map(j => [
    <div><div style={{ fontWeight: 600, fontSize: 13 }}>{j.title}</div><div style={{ fontSize: 11, color: "#9CA3AF" }}>{j.department}</div></div>,
    j.openings,
    j.candidateCount || 0,
    j.experience || "—",
    j.salary || "—",
    new Date(j.deadline || Date.now()).toLocaleDateString("en-IN"),
    <Badge label={j.status} />,
    canManage ? <Btn size="sm" variant="danger" onClick={async () => { await recruitmentAPI.deleteJob(j._id); loadJobs(); }}>Delete</Btn> : null,
  ].filter(Boolean));

  const candRows = candidates.map(c => [
    c.name,
    c.email,
    c.phone || "—",
    c.jobId?.title || "—",
    <Badge label={c.stage} />,
    c.score > 0 ? `${c.score}/100` : "—",
    canManage ? (
      <select value={c.stage} onChange={e => moveStage(c._id, e.target.value)}
        style={{ padding: "5px 8px", border: "1px solid #D1D5DB", borderRadius: 6, fontSize: 12, fontFamily: "inherit" }}>
        {STAGES.map(s => <option key={s}>{s}</option>)}
      </select>
    ) : null,
  ].filter(Boolean));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Recruitment</h1>
        <div style={{ display: "flex", gap: 10 }}>
          {canManage && tab === "jobs" && <Btn onClick={() => setShowJobModal(true)}>+ Post Job</Btn>}
          {canManage && tab === "candidates" && <Btn onClick={() => setShowCandModal(true)}>+ Add Candidate</Btn>}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {[
          ["Active Jobs", jobs.filter(j => j.status === "Active").length, "🎯", "#3B82F6"],
          ["Total Applicants", candidates.length, "👤", "#8B5CF6"],
          ["In Interview", candidates.filter(c => c.stage === "Interview").length, "💬", "#F59E0B"],
          ["Offers Extended", candidates.filter(c => c.stage === "Offer").length, "🎉", "#10B981"],
        ].map(([l, v, i, c]) => (
          <Card key={l}><div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: c+"18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{i}</div>
            <div><div style={{ fontSize: 22, fontWeight: 800, color: "#111827" }}>{v}</div><div style={{ fontSize: 12, color: "#9CA3AF" }}>{l}</div></div>
          </div></Card>
        ))}
      </div>

      <Tabs tabs={[{ key: "jobs", label: "Job Openings" }, { key: "candidates", label: "Candidates" }]} active={tab} onChange={setTab} />

      <Card noPad>
        {loading ? <Loading /> : tab === "jobs" ? (
          <Table headers={["Role","Openings","Applicants","Experience","Salary","Deadline","Status",canManage?"Action":null].filter(Boolean)} rows={jobRows} />
        ) : (
          <Table headers={["Name","Email","Phone","Applied For","Stage","Score",canManage?"Move Stage":null].filter(Boolean)} rows={candRows} />
        )}
      </Card>

      {showJobModal && (
        <Modal title="Post New Job" onClose={() => { setShowJobModal(false); resetJob(); }} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label="Job Title" value={jobForm.title} onChange={setJob("title")} required />
            <Select label="Department" value={jobForm.department} onChange={setJob("department")} options={DEPTS} required />
            <Input label="Openings" type="number" value={jobForm.openings} onChange={setJob("openings")} />
            <Input label="Experience Required" value={jobForm.experience} onChange={setJob("experience")} placeholder="3-5 years" />
            <Input label="Salary Range" value={jobForm.salary} onChange={setJob("salary")} placeholder="10-15 LPA" />
            <Input label="Application Deadline" type="date" value={jobForm.deadline} onChange={setJob("deadline")} />
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Job Description</label>
              <textarea value={jobForm.description} onChange={setJob("description")} rows={3}
                style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, fontFamily: "inherit", resize: "vertical" }} />
            </div>
          </div>
          <div style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="outline" onClick={() => { setShowJobModal(false); resetJob(); }}>Cancel</Btn>
            <Btn onClick={addJob}>Post Job</Btn>
          </div>
        </Modal>
      )}

      {showCandModal && (
        <Modal title="Add Candidate" onClose={() => { setShowCandModal(false); resetCand(); }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Select label="Job Opening" value={candForm.jobId} onChange={setCand("jobId")} options={jobs.filter(j => j.status === "Active").map(j => ({ value: j._id, label: j.title }))} required />
            <Input label="Candidate Name" value={candForm.name} onChange={setCand("name")} required />
            <Input label="Email" type="email" value={candForm.email} onChange={setCand("email")} required />
            <Input label="Phone" value={candForm.phone} onChange={setCand("phone")} />
            <Input label="Score (0-100)" type="number" value={candForm.score} onChange={setCand("score")} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="outline" onClick={() => { setShowCandModal(false); resetCand(); }}>Cancel</Btn>
              <Btn onClick={addCandidate}>Add Candidate</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TASKS PAGE ───────────────────────────────────────────
export function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [employees, setEmployees] = useState([]);
  const { form, set, reset } = useForm({ title:"",description:"",assignedTo:"",priority:"Medium",dueDate:"" });
  const canAssign = ["admin","hr","manager"].includes(user?.role);

  const load = () => tasksAPI.getAll().then(r => { setTasks(r.data.data); setLoading(false); });
  useEffect(() => {
    load();
    if (canAssign) employeesAPI.getAll({}).then(r => setEmployees(r.data.data));
  }, []);

  const addTask = async () => {
    if (!form.title || !form.assignedTo) return toast.error("Fill required fields");
    try { await tasksAPI.create(form); toast.success("Task assigned!"); setShowAdd(false); reset(); load(); }
    catch (e) { toast.error("Error"); }
  };

  const updateStatus = async (id, status) => {
    try { await tasksAPI.update(id, { status }); load(); }
    catch (e) { toast.error("Error"); }
  };

  const PRIORITY_COLOR = { Critical: "#EF4444", High: "#F59E0B", Medium: "#3B82F6", Low: "#10B981" };

  const rows = tasks.map(t => [
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{t.title}</div>
      {t.description && <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>{t.description?.slice(0, 60)}{t.description?.length > 60 ? "..." : ""}</div>}
    </div>,
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Avatar name={t.assignedTo?.name || "?"} size={24} />
      <span style={{ fontSize: 12 }}>{t.assignedTo?.name}</span>
    </div>,
    <span style={{ fontSize: 12, fontWeight: 700, color: PRIORITY_COLOR[t.priority] }}>{t.priority}</span>,
    t.dueDate ? new Date(t.dueDate).toLocaleDateString("en-IN") : "—",
    <div style={{ width: 80 }}><ProgressBar value={t.progress} color="#8B5CF6" /><div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 3 }}>{t.progress}%</div></div>,
    <select value={t.status} onChange={e => updateStatus(t._id, e.target.value)}
      style={{ padding: "5px 8px", border: "1px solid #D1D5DB", borderRadius: 6, fontSize: 12, fontFamily: "inherit" }}>
      {["Todo","In Progress","Review","Done","Cancelled"].map(s => <option key={s}>{s}</option>)}
    </select>,
  ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Tasks</h1>
        {canAssign && <Btn onClick={() => setShowAdd(true)}>+ Assign Task</Btn>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
        {["Todo","In Progress","Review","Done","Cancelled"].map(s => (
          <Card key={s}><div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#111827" }}>{tasks.filter(t => t.status === s).length}</div>
            <div style={{ fontSize: 12, color: "#9CA3AF" }}>{s}</div>
          </div></Card>
        ))}
      </div>
      <Card noPad>
        {loading ? <Loading /> : <Table headers={["Task","Assigned To","Priority","Due Date","Progress","Status"]} rows={rows} empty="No tasks found" />}
      </Card>
      {showAdd && (
        <Modal title="Assign New Task" onClose={() => { setShowAdd(false); reset(); }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Task Title" value={form.title} onChange={set("title")} required />
            <Select label="Assign To" value={form.assignedTo} onChange={set("assignedTo")} options={employees.map(e => ({ value: e._id, label: e.name }))} required />
            <Select label="Priority" value={form.priority} onChange={set("priority")} options={["Low","Medium","High","Critical"]} />
            <Input label="Due Date" type="date" value={form.dueDate} onChange={set("dueDate")} />
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Description</label>
            <textarea value={form.description} onChange={set("description")} rows={3}
              style={{ padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, fontFamily: "inherit", resize: "vertical" }} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="outline" onClick={() => { setShowAdd(false); reset(); }}>Cancel</Btn>
              <Btn onClick={addTask}>Assign Task</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── PERFORMANCE PAGE ─────────────────────────────────────
export function PerformancePage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [employees, setEmployees] = useState([]);
  const { form, set, setVal, reset } = useForm({ employeeId:"",period:"Q1 2025",strengths:"",improvements:"",goals:"",comments:"",ratings:{ goalAchievement:3,teamwork:3,communication:3,technicalSkills:3,leadership:3,punctuality:3 } });
  const canReview = ["admin","hr","manager"].includes(user?.role);

  const load = () => {
    const p = canReview ? performanceAPI.getAll() : performanceAPI.getMy();
    p.then(r => { setReviews(r.data.data); setLoading(false); });
  };
  useEffect(() => {
    load();
    if (canReview) employeesAPI.getAll({}).then(r => setEmployees(r.data.data));
  }, []);

  const addReview = async () => {
    if (!form.employeeId) return toast.error("Select an employee");
    try { await performanceAPI.create(form); toast.success("Review submitted!"); setShowAdd(false); reset(); load(); }
    catch (e) { toast.error(e.response?.data?.message || "Error"); }
  };

  const rows = reviews.map(r => [
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Avatar name={r.employeeId?.name || "?"} size={28} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{r.employeeId?.name}</div>
        <div style={{ fontSize: 11, color: "#9CA3AF" }}>{r.employeeId?.department}</div>
      </div>
    </div>,
    r.period,
    r.reviewerId?.name || "—",
    <div style={{ display: "flex", gap: 2 }}>
      {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= Math.round(r.overall) ? "#F59E0B" : "#E5E7EB", fontSize: 16 }}>★</span>)}
      <span style={{ fontSize: 12, color: "#6B7280", marginLeft: 4 }}>{r.overall}</span>
    </div>,
    <Badge label={r.status} />,
  ]);

  const RATING_LABELS = ["goalAchievement","teamwork","communication","technicalSkills","leadership","punctuality"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Performance Reviews</h1>
        {canReview && <Btn onClick={() => setShowAdd(true)}>+ New Review</Btn>}
      </div>
      <Card noPad>
        {loading ? <Loading /> : <Table headers={["Employee","Period","Reviewer","Rating","Status"]} rows={rows} empty="No reviews found" />}
      </Card>

      {showAdd && (
        <Modal title="New Performance Review" onClose={() => { setShowAdd(false); reset(); }} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
            <Select label="Employee" value={form.employeeId} onChange={set("employeeId")} options={employees.map(e => ({ value: e._id, label: e.name }))} required />
            <Select label="Period" value={form.period} onChange={set("period")} options={["Q1 2025","Q2 2025","Q3 2025","Q4 2025","Annual 2025"]} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 14 }}>Ratings (1-5)</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {RATING_LABELS.map(key => (
                <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "#F9FAFB", borderRadius: 10 }}>
                  <span style={{ fontSize: 13, color: "#374151", textTransform: "capitalize" }}>{key.replace(/([A-Z])/g, " $1")}</span>
                  <StarRating value={form.ratings[key]} onChange={v => setVal("ratings", { ...form.ratings, [key]: v })} />
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Strengths</label>
              <textarea value={form.strengths} onChange={set("strengths")} rows={2} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, fontFamily: "inherit", resize: "vertical" }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Areas for Improvement</label>
              <textarea value={form.improvements} onChange={set("improvements")} rows={2} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #D1D5DB", borderRadius: 9, fontSize: 13, fontFamily: "inherit", resize: "vertical" }} />
            </div>
          </div>
          <div style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="outline" onClick={() => { setShowAdd(false); reset(); }}>Cancel</Btn>
            <Btn onClick={addReview}>Submit Review</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
