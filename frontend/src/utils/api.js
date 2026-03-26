import axios from "axios";

const API = axios.create({ baseURL: "/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("hrflow_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("hrflow_token");
      localStorage.removeItem("hrflow_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => API.post("/auth/login", data),
  me: () => API.get("/auth/me"),
  updatePassword: (data) => API.put("/auth/update-password", data),
  updateProfile: (data) => API.put("/auth/update-profile", data),
};

export const usersAPI = {
  getAll: (params) => API.get("/users", { params }),
  create: (data) => API.post("/users", data),
  update: (id, data) => API.put(`/users/${id}`, data),
  toggleStatus: (id) => API.put(`/users/${id}/toggle-status`),
  changeRole: (id, role) => API.put(`/users/${id}/change-role`, { role }),
  delete: (id) => API.delete(`/users/${id}`),
  getManagers: () => API.get("/users/managers/list"),
};

export const employeesAPI = {
  getAll: (params) => API.get("/employees", { params }),
  getById: (id) => API.get(`/employees/${id}`),
  create: (data) => API.post("/employees", data),
  update: (id, data) => API.put(`/employees/${id}`, data),
  delete: (id) => API.delete(`/employees/${id}`),
  getDepartments: () => API.get("/employees/meta/departments"),
};

export const attendanceAPI = {
  checkIn: () => API.post("/attendance/checkin"),
  checkOut: () => API.post("/attendance/checkout"),
  getMy: (params) => API.get("/attendance/my", { params }),
  getToday: () => API.get("/attendance/today"),
  getTeam: (params) => API.get("/attendance/team", { params }),
  correct: (id, data) => API.put(`/attendance/${id}/correct`, data),
};

export const leavesAPI = {
  getMy: () => API.get("/leaves/my"),
  apply: (data) => API.post("/leaves/apply", data),
  getAll: (params) => API.get("/leaves", { params }),
  review: (id, data) => API.put(`/leaves/${id}/review`, data),
  cancel: (id) => API.delete(`/leaves/${id}`),
};

export const payrollAPI = {
  getMy: () => API.get("/payroll/my"),
  getAll: (params) => API.get("/payroll", { params }),
  process: (data) => API.post("/payroll/process", data),
  approve: (id) => API.put(`/payroll/${id}/approve`),
  pay: (id) => API.put(`/payroll/${id}/pay`),
  update: (id, data) => API.put(`/payroll/${id}`, data),
};

export const recruitmentAPI = {
  getJobs: (params) => API.get("/recruitment/jobs", { params }),
  createJob: (data) => API.post("/recruitment/jobs", data),
  updateJob: (id, data) => API.put(`/recruitment/jobs/${id}`, data),
  deleteJob: (id) => API.delete(`/recruitment/jobs/${id}`),
  getCandidates: (params) => API.get("/recruitment/candidates", { params }),
  createCandidate: (data) => API.post("/recruitment/candidates", data),
  updateCandidate: (id, data) => API.put(`/recruitment/candidates/${id}`, data),
  moveStage: (id, data) => API.put(`/recruitment/candidates/${id}/stage`, data),
  deleteCandidate: (id) => API.delete(`/recruitment/candidates/${id}`),
};

export const onboardingAPI = {
  getAll: (params) => API.get("/onboarding", { params }),
  getMy: () => API.get("/onboarding/my"),
  create: (data) => API.post("/onboarding", data),
  updateTask: (id, taskIdx, data) => API.put(`/onboarding/${id}/task/${taskIdx}`, data),
  update: (id, data) => API.put(`/onboarding/${id}`, data),
};

export const performanceAPI = {
  getAll: (params) => API.get("/performance", { params }),
  getMy: () => API.get("/performance/my"),
  create: (data) => API.post("/performance", data),
  update: (id, data) => API.put(`/performance/${id}`, data),
};

export const tasksAPI = {
  getAll: (params) => API.get("/tasks", { params }),
  create: (data) => API.post("/tasks", data),
  update: (id, data) => API.put(`/tasks/${id}`, data),
  addUpdate: (id, data) => API.post(`/tasks/${id}/update`, data),
  delete: (id) => API.delete(`/tasks/${id}`),
};

export const analyticsAPI = {
  getDashboard: () => API.get("/analytics/dashboard"),
  getAttrition: () => API.get("/analytics/attrition"),
  getSalaryReport: (params) => API.get("/analytics/salary-report", { params }),
};

export const auditAPI = {
  getLogs: (params) => API.get("/audit", { params }),
};

export const settingsAPI = {
  get: () => API.get("/settings"),
  update: (data) => API.put("/settings", data),
};

export const notificationsAPI = {
  getAll: () => API.get("/notifications"),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put("/notifications/read-all"),
};

export default API;
