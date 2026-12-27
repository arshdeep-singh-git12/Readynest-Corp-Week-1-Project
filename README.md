# WorkSphere — Enterprise Project & Task Management System

**WorkSphere** is a full-stack, role-based enterprise project and task management platform built for the **ReadyNest Corp Winter Internship 2026–27**. It replaces scattered chats and spreadsheets with structured governance for **Admins**, execution & review tools for **Managers**, and focused task delivery for **Employees**.

---

## Key Features

### 1. Three Role-Based Portals
- **Admin Portal:**
  - Organization-wide KPIs, Task Status Distribution, and Organization Activity Log.
  - **Users & Roles:** Create, edit, role-assign, activate/deactivate users, plus **Emergency Password Reset** for Employee and Manager accounts.
  - **Teams & Projects:** Create teams, assign managers, sync team memberships, and assign projects to specific managers.
  - Inspect completed project handovers submitted by Managers.
- **Manager Portal:**
  - Scoped **Dashboard** with **Team & Project Work Progress** bar and 5-column Kanban board (`To Do`, `In Progress`, `Submitted`, `In Review`, `Completed`).
  - **Projects & Breakdown:** View how each project is divided across employees, assign tasks (`+ Divide into Task`), and **Submit Completed Project** with a final handover summary and repo/live links when all tasks reach `100%`.
  - **Pending Reviews & Review History:** Inspect employee deliverables (descriptions, GitHub/Live URLs, uploaded files with inline preview) and **Approve** or **Request Changes** with mandatory feedback.
  - **Queries:** View and reply to employee project/task questions.
  - **Team & Reports:** Manage assigned team members, track individual workloads, and view completion charts.
- **Employee Portal:**
  - Personal **Dashboard** with weighted **Overall Work Progress** bar (increases on `In Progress` and `Submitted`; decreases on Manager rework requests).
  - **My Tasks & Task Details:** Filter by priority/project, sort by priority or deadline, start work, submit deliverables (work description, optional GitHub/Live URLs, optional file upload up to 5 MB), and ask blockers via **Ask Manager**.
  - **Submission History, Team, Notifications, & Profile Settings:** Choose from 6 character avatars or upload a custom profile photo, and toggle Light/Dark mode.

---

## Tech Stack
- **Frontend:** React 19, Vite, CSS Design System (Light & Dark themes), `BroadcastChannel` cross-tab sync
- **Backend:** Java 21, Spring Boot 4, Spring WebMVC, Spring Data JPA (Hibernate 7), Spring Security, Stateless JWT (`jjwt`), BCrypt
- **Database:** **Supabase PostgreSQL** (HikariCP + SSL)
- **Testing & Tooling:** JUnit 5, Mockito, Maven Wrapper (`mvnw`), ESLint

---

## Project Structure
```text
Readynest-Corp-Week-1-Project/
├── docs/
│   ├── Architecture.md       # System diagrams, security & workflow architecture
│   ├── ER_Diagram.png        # Database Entity-Relationship diagram
│   ├── Planning.md           # Project planning & roadmap
│   ├── Wireframes.md         # Structural wireframes for all portals
│   └── demoCredentials.md    # Demo accounts & test walkthrough
├── frontend/                 # React + Vite application
├── backend/                  # Spring Boot REST API + Supabase PostgreSQL
└── README.md
```

---

## Setup & Running Locally

### 1. Backend (`backend/`)
1. Create a **Supabase** project and copy your **Session Pooler** JDBC details (`Connect → Direct → Session pooler → JDBC`).
2. Copy `backend/src/main/resources/application.properties.example` to `backend/src/main/resources/application.properties` (already ignored by `.gitignore`) and fill in:
   ```properties
   spring.datasource.driver-class-name=org.postgresql.Driver
   spring.datasource.url=${DB_URL:jdbc:postgresql://<pooler-host>:5432/postgres?sslmode=require}
   spring.datasource.username=${DB_USER:postgres.<project-ref>}
   spring.datasource.password=${DB_PASSWORD:<your-supabase-password>}
   ```
3. Run the Spring Boot server:
   ```bash
   cd backend
   ./mvnw spring-boot:run      # Windows: .\mvnw.cmd spring-boot:run
   ```
   Starts on `http://localhost:8080`, creates all PostgreSQL tables automatically, and seeds demo data when `users` is empty.

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. *(Set `VITE_API_URL` when deploying to point to your production backend URL.)*

---

## Demo Credentials
See [`docs/demoCredentials.md`](docs/demoCredentials.md) for full details. All seeded accounts use password **`Password@123`**:
- **Admin (`Arshdeep Singh`):** `admin@worksphere.io`
- **Manager (`Daman`):** `daman@worksphere.io`
- **Manager (`Amit`):** `amit@worksphere.io`
- **Employee (`Bipan`):** `bipan@worksphere.io`
- **Employee (`Antariksh`):** `antariksh@worksphere.io`

---

## REST API Overview
- **Auth (`/api/auth`):** `POST /login`, `POST /register`, `GET /me`, `PUT /profile`
- **Admin (`/api/admin`, `ROLE_ADMIN`):** `/users`, `/users/{id}/status`, `/users/{id}/reset-password`, `/teams`, `/projects`, `/tasks`, `/activities`
- **Manager (`/api/manager`, `ROLE_MANAGER`):** `/projects`, `/projects/{id}/complete`, `/tasks`, `/tasks/{id}/open-review`, `/tasks/{id}/approve`, `/tasks/{id}/request-changes`, `/tasks/{id}/reassign`, `/tasks/{id}/cancel`, `/team`, `/queries`, `/queries/{id}/reply`, `/activities`
- **Employee (`/api/employee`, `ROLE_EMPLOYEE`):** `/tasks`, `/tasks/{id}/start`, `/tasks/{id}/submit`, `/tasks/{id}/queries`, `/team`, `/activities`
- **Files & Notifications:** `POST /api/files/upload`, `GET /api/files/{id}`, `GET /api/notifications`, `POST /api/notifications/read-all`

---

## Verification Commands
```bash
# Backend tests
cd backend && .\mvnw.cmd test

# Frontend build & lint
cd frontend && npm run build && npm run lint
```
