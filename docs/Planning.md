# WorkSphere — Project Planning & Implementation Document

**Project:** WorkSphere — Enterprise Project & Task Management System  
**Program:** ReadyNest Corp Winter Internship 2026–27  

---

## 1. Problem Statement
Teams often track work across scattered chats, spreadsheets, and verbal updates. Tasks get missed, ownership becomes unclear, and managers lack real-time visibility into deadlines and submissions. **WorkSphere** solves this by providing a unified, role-based workspace where Admins govern the organization, Managers assign and review work, and Employees execute tasks and submit deliverables.

---

## 2. Technology Stack
- **Frontend:** React + Vite, custom CSS design system (Light & Dark themes), responsive desktop/tablet/mobile layouts
- **Backend:** Java 21, Spring Boot 4, Spring WebMVC, Spring Data JPA (Hibernate)
- **Security:** Spring Security + Stateless JWT Authentication (`jjwt`), BCrypt password hashing, role-based `@PreAuthorize` guards
- **Database:** Supabase PostgreSQL (migrated from local MySQL for cloud persistence)
- **Build & Tooling:** Maven (`mvnw`), ESLint, Git & GitHub (with `application.properties` excluded via `.gitignore`)

---

## 3. User Roles & Portal Responsibilities

| Role | Responsibility | Core Capabilities |
| :--- | :--- | :--- |
| **Admin** | Organization governance | Manage users, roles, and account status (`Active` / `Inactive`); create teams and assign managers; create/assign projects to managers; view organization-wide reports and activity logs |
| **Manager** | Project & team execution | View assigned projects and scoped team members; create, edit, reassign, and track tasks on a Kanban board; review employee submissions; approve work or request changes with mandatory feedback; view team workload and reports |
| **Employee** | Task delivery | View personal assigned tasks filtered by project, priority, and status; start tasks; submit deliverables (work description, GitHub/Live URLs, file attachments); track submission history and manager feedback; resubmit when changes are requested |

*(Note: Both Manager and Employee portals also include Profile & Settings with custom avatar selection or photo upload.)*

---

## 4. Task Lifecycle & Workflow Rules
WorkSphere enforces a strict state machine in `WorkflowService` so invalid transitions and unauthorized actions are blocked at the backend:

```text
TODO ──▶ IN_PROGRESS ──▶ SUBMITTED ──▶ IN_REVIEW ──▶ COMPLETED
                             ▲              │
                             │              ▼
                       IN_PROGRESS ◀── CHANGES_REQUESTED
```

- **Employee actions:** `TODO → IN_PROGRESS`, `IN_PROGRESS → SUBMITTED`, `CHANGES_REQUESTED → IN_PROGRESS`
- **Manager actions:** `SUBMITTED → IN_REVIEW`, `IN_REVIEW → COMPLETED` (Approve), `IN_REVIEW → CHANGES_REQUESTED` (with required feedback)
- **Guardrails:** Employees cannot approve their own tasks; Managers can only manage tasks, teams, and projects within their assigned scope; Admin retains organization-wide oversight.

---

## 5. System Architecture & Modules

### A. Backend Package Structure (`backend/src/main/java/worksphere/`)
- `config/` — `DataInitializer` (seeds initial Admin, Managers, Employees, Teams, Projects, Tasks, and Activity logs when the database is empty)
- `security/` — `SecurityConfig`, `JwtService`, `JwtAuthFilter`
- `entity/` — `User`, `Team`, `Project`, `Task`, `TaskSubmission`, `UploadedFile`, `Notification`, `ActivityLog`, `Role`, `TaskStatus`
- `repository/` — Spring Data JPA repositories for each entity
- `service/` — `AuthService`, `AdminService`, `TaskService`, `WorkflowService`, `ActivityService`, `DtoMapper`
- `controller/` —
  - `AuthController` (`/api/auth`: login, register, profile, `/me`)
  - `AdminController` (`/api/admin`: users, teams, projects, overview/reports)
  - `ManagerController` (`/api/manager`: scoped projects, teams, task assignment, reviews)
  - `EmployeeController` (`/api/employee`: assigned tasks, work submission, history)
  - `TaskController` (`/api/tasks`: task CRUD)
  - `FileController` (`/api/files`: upload & download/preview stored as `bytea` in PostgreSQL)
  - `NotificationController` (`/api/notifications`: unread badges & notifications)
- `exception/` — `ApiException` & `GlobalExceptionHandler` for consistent HTTP error responses

### B. Frontend Structure (`frontend/src/`)
- `pages/` & `components/` — Landing, Login/Register, Role-based Dashboards (Admin, Manager, Employee), Kanban Board, Task Details & Submission Modal, Review Views, Team Management, Profile & Settings, `Avatar`
- `services/api.js` — Centralized REST client attaching JWT Bearer tokens to backend requests
- `styles/` — Global theme tokens (light/dark mode) and responsive layouts

---

## 6. Implementation Roadmap

### Phase 1: Design & Frontend Prototype
- Set up GitHub repository, `.gitignore`, and project structure (`frontend/`, `backend/`, `docs/`).
- Design WorkSphere branding, Landing page, Login/Register flows, and Light/Dark themes.
- Build separate Admin, Manager, and Employee portals with Kanban board, Task Submission, Review System, Team Management, and Profile Avatar customization.

### Phase 2: Backend APIs, Security & Business Logic
- Implement JPA entities, relationships, and repositories.
- Add Spring Security + JWT authentication and BCrypt password encoding.
- Enforce role-based access control (`ADMIN`, `MANAGER`, `EMPLOYEE`), manager data scoping, and strict `WorkflowService` task transitions.
- Add file upload/preview (`UploadedFile`), in-app `Notification` triggers, and `ActivityLog` tracking.
- Connect all frontend views to live Spring Boot REST APIs via `src/services/api.js`.

### Phase 3: Cloud Database (Supabase PostgreSQL) & Deployment
- Migrate backend datasource from local MySQL to **Supabase PostgreSQL** (`org.postgresql:postgresql`, `bytea` mapping in `UploadedFile`, Hikari pool sizing, environment-variable support in `application.properties`).
- Deploy Spring Boot backend to a cloud host (e.g., Render / Railway) with environment variables (`DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`).
- Deploy React + Vite frontend (e.g., Vercel / Netlify) and configure CORS for the production frontend URL.

### Phase 4: Testing & Documentation
- Verify API endpoints via Postman (auth, task CRUD, role-scoped access, submissions, approvals).
- Run frontend production build (`npm run build`), lint (`npm run lint`), and backend compile/tests (`./mvnw clean compile`).
- Document ER diagram (`docs/ER_Diagram.md`) and setup instructions (`README.md`).
