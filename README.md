# 🚀 HRFlow — Enterprise HR SaaS (MERN Stack)

A full-stack, production-ready HR management platform with **4 roles**, **8 modules**, and complete CRUD operations.

---

## 🏗️ Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6, Chart.js |
| Backend   | Node.js, Express.js                 |
| Database  | MongoDB + Mongoose                  |
| Auth      | JWT (JSON Web Tokens)               |
| Styling   | Pure CSS-in-JS (no extra lib)       |

---

## 👥 Roles & Access

| Role       | Access Level                                          |
|------------|-------------------------------------------------------|
| 🔴 Admin    | Full system control, user management, payroll approval, analytics, audit logs |
| 🟧 Manager  | Team oversight, leave approvals, performance reviews, task assignment |
| 🟨 HR       | Employee lifecycle, recruitment, onboarding, payroll processing |
| 🟩 Employee | Self-service: attendance, leaves, payslips, tasks, profile |

---

## 📦 Modules

1. **Dashboard** — Role-specific KPIs and quick actions
2. **Employees** — Full CRUD, profile management, leave balance
3. **Attendance** — Check-in/out, team monitoring, corrections
4. **Leaves** — Apply, approve/reject, balance tracking
5. **Payroll** — Auto-calculate, process, approve, mark paid
6. **Recruitment** — Job postings, candidate pipeline, stage tracking
7. **Onboarding** — Task checklist, progress tracking
8. **Performance** — Star ratings, quarterly reviews, feedback
9. **Tasks** — Assign, track progress, status updates
10. **Analytics** — Company stats, attrition, attendance trends
11. **User Control** — Role change, suspend/activate (Admin only)
12. **Audit Logs** — Every action tracked (Admin only)
13. **Settings** — Company config, leave policies, HR rules

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ 
- **MongoDB** running locally OR MongoDB Atlas URI

---

### Step 1 — Clone & Setup Backend

```bash
cd hrflow/backend
cp .env.example .env
# Edit .env — set your MONGO_URI if using Atlas

npm install
```

### Step 2 — Seed Database

```bash
npm run seed
```

This creates demo users for all 4 roles:

| Role     | Email                   | Password     |
|----------|-------------------------|--------------|
| Admin    | admin@hrflow.in         | Admin@123    |
| Manager  | manager@hrflow.in       | Manager@123  |
| HR       | hr@hrflow.in            | HR@12345     |
| Employee | employee@hrflow.in      | Emp@1234     |

### Step 3 — Start Backend

```bash
npm run dev        # Development (with nodemon)
# OR
npm start          # Production
```

Backend runs on: **http://localhost:5000**

---

### Step 4 — Setup Frontend

```bash
cd hrflow/frontend
npm install
npm start
```

Frontend runs on: **http://localhost:3000**

> The frontend proxies `/api/*` to `http://localhost:5000` automatically.

---

## 🔐 Environment Variables (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/hrflow
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## 📁 Project Structure

```
hrflow/
├── backend/
│   ├── models/
│   │   ├── User.js           # Auth user with role
│   │   ├── Employee.js       # Employee profile
│   │   ├── Attendance.js     # Daily check-in/out
│   │   ├── Leave.js          # Leave applications
│   │   ├── Payroll.js        # Monthly salary records
│   │   ├── Recruitment.js    # Jobs + Candidates
│   │   └── index.js          # Onboarding, Performance, Tasks, Audit, Notifications, Settings
│   ├── routes/
│   │   ├── auth.js           # Login, me, update profile
│   │   ├── users.js          # Admin user control
│   │   ├── employees.js      # Employee CRUD
│   │   ├── attendance.js     # Check-in/out, corrections
│   │   ├── leaves.js         # Apply, approve, reject
│   │   ├── payroll.js        # Process, approve, pay
│   │   ├── recruitment.js    # Jobs + candidates pipeline
│   │   ├── onboarding.js     # Task checklist tracker
│   │   ├── performance.js    # Reviews & ratings
│   │   ├── tasks.js          # Task assignment & tracking
│   │   ├── analytics.js      # Dashboard stats & reports
│   │   ├── audit.js          # Audit log viewer
│   │   ├── settings.js       # Company settings
│   │   └── notifications.js  # In-app notifications
│   ├── middleware/
│   │   └── auth.js           # JWT protect + role authorize + audit logger
│   ├── server.js             # Express app entry point
│   ├── seed.js               # Demo data seeder
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── context/
        │   └── AuthContext.js   # Auth state + login/logout
        ├── utils/
        │   └── api.js           # All API calls organized by module
        ├── components/
        │   ├── UI.js            # Reusable: Card, Table, Badge, Modal, Input, etc.
        │   └── Layout.js        # Sidebar + topbar (role-aware nav)
        ├── pages/
        │   ├── Login.js         # Login + quick demo buttons
        │   ├── Dashboard.js     # Role-specific dashboard
        │   ├── Employees.js     # Employee management
        │   ├── Modules.js       # Attendance, Leaves, Payroll, Recruitment, Tasks, Performance
        │   └── AdminPages.js    # Users, Audit, Settings, Onboarding, Analytics, Profile
        ├── App.js               # Routes + protected route wrapper
        └── index.js
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint                  | Access  |
|--------|---------------------------|---------|
| POST   | /api/auth/login           | Public  |
| GET    | /api/auth/me              | All     |
| PUT    | /api/auth/update-profile  | All     |
| PUT    | /api/auth/update-password | All     |

### Employees
| Method | Endpoint             | Access        |
|--------|----------------------|---------------|
| GET    | /api/employees       | All           |
| POST   | /api/employees       | Admin, HR     |
| PUT    | /api/employees/:id   | Admin, HR, Mgr|
| DELETE | /api/employees/:id   | Admin, HR     |

### Attendance
| Method | Endpoint                      | Access     |
|--------|-------------------------------|------------|
| POST   | /api/attendance/checkin       | Employee   |
| POST   | /api/attendance/checkout      | Employee   |
| GET    | /api/attendance/my            | Employee   |
| GET    | /api/attendance/team          | HR, Mgr    |
| PUT    | /api/attendance/:id/correct   | HR, Admin  |

### Leaves
| Method | Endpoint               | Access          |
|--------|------------------------|-----------------|
| POST   | /api/leaves/apply      | All             |
| GET    | /api/leaves/my         | All             |
| GET    | /api/leaves            | HR, Mgr, Admin  |
| PUT    | /api/leaves/:id/review | HR, Mgr, Admin  |

### Payroll
| Method | Endpoint                  | Access      |
|--------|---------------------------|-------------|
| GET    | /api/payroll/my           | Employee    |
| GET    | /api/payroll              | HR, Admin   |
| POST   | /api/payroll/process      | HR, Admin   |
| PUT    | /api/payroll/:id/approve  | Admin       |
| PUT    | /api/payroll/:id/pay      | HR, Admin   |

> Full API docs for Recruitment, Onboarding, Performance, Tasks, Analytics, Audit, Settings, Notifications available in routes/ folder.

---

## 🌐 Deployment

### Backend (Railway / Render / EC2)
```bash
# Set environment variables on your platform:
MONGO_URI=mongodb+srv://...
JWT_SECRET=...
NODE_ENV=production
PORT=5000
```

### Frontend (Vercel / Netlify)
```bash
npm run build
# Deploy the /build folder
# Set REACT_APP_API_URL if backend is on different domain
```

---

## 🔥 Features Summary

- ✅ **JWT Authentication** with role-based access control
- ✅ **4 Roles**: Admin, Manager, HR, Employee
- ✅ **Auto payroll calculation** (PF, ESI, HRA, tax)
- ✅ **Leave balance auto-deduction** on approval
- ✅ **Audit logging** for every action
- ✅ **Employee code auto-generation** (EMP0001, EMP0002...)
- ✅ **Late arrival detection** (configurable threshold)
- ✅ **Recruitment pipeline** with stage tracking
- ✅ **Onboarding task checklist** with progress %
- ✅ **Performance star ratings** across 6 dimensions
- ✅ **Analytics dashboard** with attendance trends
- ✅ **Notification system** (in-app)
- ✅ **Company settings** (leave policies, working hours, PF rate)

---

## 📧 Support

Built with ❤️ using the MERN Stack.
For issues, check MongoDB connection and make sure seed is run first.
