# 🚀 ProFlow Manager

> A full-stack project & task management web application with real-time activity tracking, Kanban boards, and a rich analytics dashboard.

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure register/login with bcrypt password hashing and token-based sessions
- 📁 **Project Management** — Create, update, and delete projects with ownership-based access control
- ✅ **Task Management** — Full CRUD for tasks with status, priority, due dates, and user assignments
- 🗂️ **Kanban Board** — Drag-and-drop task organization powered by `@dnd-kit`
- 📊 **Analytics Dashboard** — Visual charts and stats using `recharts`
- 📡 **Real-Time Updates** — Live audit log streaming via `socket.io`
- 🕵️ **Audit Logs** — Automatically records all user actions (login, project/task create/update/delete)
- 🌗 **Theme Support** — Light/Dark mode via React Context
- 🔔 **Toast Notifications** — Instant feedback with `react-hot-toast`
- 📱 **Responsive UI** — Mobile-friendly layout with Tailwind CSS

---

## 🛠️ Tech Stack

### Frontend (`/client`)
| Technology | Purpose |
|---|---|
| React 19 + Vite | UI framework & build tool |
| React Router v7 | Client-side routing |
| Tailwind CSS 3 | Utility-first styling |
| Framer Motion | Animations & transitions |
| @dnd-kit | Drag-and-drop Kanban board |
| Recharts | Data visualization / Charts |
| Axios | HTTP client with interceptors |
| Socket.IO Client | Real-time event listener |
| React Hot Toast | Toast notifications |

### Backend (`/server`)
| Technology | Purpose |
|---|---|
| Node.js + Express 5 | REST API server |
| MongoDB + Mongoose | Database & ODM |
| JSON Web Token (JWT) | Authentication tokens |
| bcryptjs | Password hashing |
| Socket.IO | Real-time WebSocket events |
| express-validator | Request validation |
| nodemon | Dev auto-reload |

---

## 📁 Project Structure

```
project-management/
├── client/                        # React frontend (Vite)
│   ├── index.html                 # App entry point — title: "ProFlow Manager"
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx               # React root mount
│       ├── App.jsx                # Route definitions
│       ├── api/
│       │   └── axios.js           # Axios instance with auth interceptors
│       ├── context/
│       │   ├── AuthContext.jsx    # Global auth state (user, token, login, logout)
│       │   └── ThemeContext.jsx   # Light/Dark theme toggle
│       ├── components/
│       │   ├── Layout.jsx         # App shell with Sidebar + Navbar
│       │   ├── Navbar.jsx         # Top navigation bar
│       │   ├── Sidebar.jsx        # Navigation sidebar
│       │   ├── ProtectedRoute.jsx # Route guard (redirects unauthenticated users)
│       │   ├── ConfirmModal.jsx   # Reusable delete confirmation dialog
│       │   ├── ProjectModal.jsx   # Create/edit project modal
│       │   └── TaskModal.jsx      # Create/edit task modal
│       └── pages/
│           ├── Login.jsx          # Login page
│           ├── Register.jsx       # Registration page
│           ├── Dashboard.jsx      # Stats overview + charts
│           ├── Projects.jsx       # Project listing + management
│           ├── ProjectDetail.jsx  # Per-project task view
│           ├── Tasks.jsx          # All tasks (filtered, paginated)
│           ├── Kanban.jsx         # Drag-and-drop Kanban board
│           └── AuditLogs.jsx      # Real-time activity log viewer
│
└── server/                        # Express backend
    ├── server.js                  # App entry — Express + Socket.IO setup
    ├── .env                       # Environment variables (not committed)
    ├── config/
    │   ├── db.js                  # Mongoose connection
    │   └── socket.js              # Socket.IO init + logActivity helper
    ├── middlewares/
    │   └── authMiddleware.js      # JWT protect middleware
    ├── models/
    │   ├── User.js                # User schema (bcrypt pre-save hook)
    │   ├── Project.js             # Project schema
    │   ├── Task.js                # Task schema (status, priority, assignee)
    │   └── AuditLog.js            # Audit log schema
    ├── controllers/
    │   ├── authController.js      # register, login, getUsers
    │   ├── projectController.js   # CRUD for projects
    │   ├── taskController.js      # CRUD for tasks (paginated)
    │   └── auditController.js     # Fetch audit logs
    └── routes/
        ├── authRoutes.js          # /api/auth/*
        ├── projectRoutes.js       # /api/projects/*
        ├── taskRoutes.js          # /api/tasks/*
        └── auditRoutes.js         # /api/audit-logs
```

---

## 🌐 API Reference

All protected endpoints require the `Authorization: Bearer <token>` header.

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | ❌ | Register a new user |
| POST | `/login` | ❌ | Login and receive JWT |
| GET | `/users` | ✅ | Get all users (name & email) |

### Projects — `/api/projects`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ✅ | Get all projects |
| POST | `/` | ✅ | Create a new project |
| PUT | `/:id` | ✅ | Update project (owner only) |
| DELETE | `/:id` | ✅ | Delete project (owner only) |

### Tasks — `/api/tasks`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ✅ | Get assigned tasks (filterable, paginated) |
| GET | `/:id` | ✅ | Get a single task |
| POST | `/` | ✅ | Create a new task |
| PUT | `/:id` | ✅ | Update task (assignee only) |
| DELETE | `/:id` | ✅ | Delete task (assignee only) |

**Query Parameters for `GET /api/tasks`:**
- `search` — Filter by title (case-insensitive regex)
- `status` — `Backlog` | `In Progress` | `Completed`
- `priority` — `Low` | `Medium` | `High`
- `projectId` — Filter by project
- `page` — Page number (default: `1`)
- `limit` — Items per page (default: `6`)

### Audit Logs — `/api/audit-logs`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ✅ | Get the 100 most recent audit logs |

---

## 🗄️ Data Models

### User
```
name        String  (required)
email       String  (required, unique)
password    String  (hashed via bcrypt, min 6 chars)
timestamps  createdAt, updatedAt
```

### Project
```
name        String  (required)
description String
createdBy   ObjectId → User  (required)
timestamps  createdAt, updatedAt
```

### Task
```
title       String   (required)
description String
status      Enum: Backlog | In Progress | Completed  (default: Backlog)
priority    Enum: Low | Medium | High  (default: Medium)
dueDate     Date
assignedTo  ObjectId → User
projectId   ObjectId → Project  (required)
timestamps  createdAt, updatedAt
```

### AuditLog
```
user        ObjectId → User
userName    String  (required)
userEmail   String  (required)
action      String  (e.g. USER_LOGIN, PROJECT_CREATE, TASK_UPDATE, TASK_DELETE)
details     String  (human-readable description)
timestamps  createdAt, updatedAt
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+
- **npm** v9+
- A **MongoDB** database (Atlas or local)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/project-management.git
cd project-management
```

### 2. Configure the Backend

```bash
cd server
```

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?appName=Cluster0
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

Install dependencies and start the server:

```bash
npm install
npm run dev
```

The server will start on **http://localhost:5000**

### 3. Configure the Frontend

```bash
cd ../client
npm install
npm run dev
```

The client will start on **http://localhost:5173**

> **Note:** The frontend is pre-configured to proxy API requests to `http://localhost:5000/api`. Ensure the backend is running first.

---

## ⚙️ Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Port for the Express server | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWTs | `a_long_random_string` |
| `JWT_EXPIRES_IN` | JWT token expiry duration | `7d` |

---

## 📡 Real-Time Events (Socket.IO)

The server emits a `audit-log` event over WebSocket whenever a significant action occurs. The `AuditLogs` page on the frontend listens to this event and appends new log entries in real time without requiring a page refresh.

**Tracked Actions:**
| Action | Trigger |
|--------|---------|
| `USER_REGISTER` | New user registration |
| `USER_LOGIN` | Successful user login |
| `PROJECT_CREATE` | New project created |
| `PROJECT_UPDATE` | Project details updated |
| `PROJECT_DELETE` | Project deleted |
| `TASK_CREATE` | New task created |
| `TASK_UPDATE` | Task status/details updated |
| `TASK_DELETE` | Task deleted |

---

## 🔒 Security

- Passwords are hashed using **bcryptjs** with a salt factor of 10 before storing in the database.
- All protected routes verify the JWT on every request via the `protect` middleware.
- Ownership is enforced: only the **project creator** can update/delete a project, and only the **task assignee** can update/delete a task.
- A global 401 interceptor on the frontend automatically logs out users with expired or invalid tokens.

---

## 🖥️ Available Scripts

### Server (`/server`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm start` | Start in production mode |

### Client (`/client`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

---

## 📄 License

This project is licensed under the **ISC License**.
