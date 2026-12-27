# WorkSphere — System Architecture

WorkSphere is a three-tier full-stack enterprise project and task management system built with **React + Vite**, **Spring Boot 4 (Java 21)**, and **Supabase PostgreSQL**.

---

## 1. High-Level System Architecture

![WorkSphere High-Level System Architecture](images/system-architecture.png)

---

## 2. Backend Layered Architecture (`backend/src/main/java/worksphere/`)

| Layer | Package | Responsibility |
| :--- | :--- | :--- |
| **Security** | `worksphere.security` | Stateless JWT generation/validation (`JwtService`, `JwtAuthFilter`), BCrypt password hashing, CORS config, and URL/method-level RBAC (`SecurityConfig`) |
| **Controllers** | `worksphere.controller` | Role-partitioned REST endpoints: `AuthController`, `AdminController`, `ManagerController`, `EmployeeController`, `TaskController`, `FileController`, `NotificationController` |
| **Services** | `worksphere.service` | Business rules, manager/employee data scoping, task state-machine enforcement (`WorkflowService`), user/team/project administration (`AdminService`), authentication (`AuthService`), activity/notifications (`ActivityService`), and DTO mapping (`DtoMapper`) |
| **Entities & DTOs** | `worksphere.entity`, `worksphere.dto` | JPA entities mapped to PostgreSQL tables and immutable Java `record` DTOs with Jakarta Bean Validation (`@NotBlank`, `@Email`, `@Size`) |
| **Repositories** | `worksphere.repository` | Spring Data JPA interfaces for PostgreSQL persistence |
| **Exceptions** | `worksphere.exception` | `ApiException` & `GlobalExceptionHandler` returning consistent JSON error payloads |

---

## 3. Task Lifecycle & Query Workflows

### Task State Machine (`WorkflowService`)

![WorkSphere Task Lifecycle State Machine](images/task-lifecycle.png)

- **Employee transitions:** `TODO → IN_PROGRESS`, `IN_PROGRESS → SUBMITTED`, `CHANGES_REQUESTED → IN_PROGRESS`
- **Manager transitions:** `SUBMITTED → IN_REVIEW`, `IN_REVIEW → COMPLETED` (Approve), `IN_REVIEW → CHANGES_REQUESTED` (with mandatory feedback)
- **Project Kickoff & Completion:** Assigning a project's first employee task auto-completes the Manager's `Project Kickoff` planning task; once all tasks are `COMPLETED`, the Manager submits a final handover (`handoverSummary`, optional GitHub/Live URLs) via `POST /api/manager/projects/{id}/complete`.

### Authentication & Request Sequence

![WorkSphere JWT Authentication Sequence](images/auth-sequence.png)

---

## 4. Database Entity Relationships

![WorkSphere Database ER Diagram](images/er-diagram.png)

- Binary deliverables and custom uploaded profile pictures are stored in `uploaded_files` (`bytea`) and served via `/api/files/{id}`.

---

## 5. Frontend Architecture (`frontend/src/`)
- **State & Session Persistence (`App.jsx`, `pages/dashboard.jsx`):**
  - Per-tab `sessionStorage` stores the JWT (`worksphere_token_v1`), cached user/workspace snapshot, active portal view (`window.location.hash`), selected sidebar tab, and open detail IDs—enabling instant browser refresh without losing context.
  - `BroadcastChannel("worksphere_sync_v1")` + 15-second/focus polling keep multi-tab sessions synchronized.
- **Role Portals:**
  - `AdminViews.jsx` — Users & Roles (including Emergency Password Reset), Teams, All Projects (with Manager handover view), Reports
  - `ManagerViews.jsx`, `ManagerProjectsReports.jsx`, `ManagerTeam.jsx` — Dashboard & Kanban, Projects & Employee Breakdown, Pending Reviews, Review History, Queries, Team Management, Reports
  - `EmployeeViews.jsx`, `TaskDetails.jsx`, `SubmitWorkModal.jsx` — Dashboard & Weighted Progress Bar, My Tasks, Task Details & Ask Manager, Submission History, Team
  - Shared: `ProfileSettings.jsx`, `Avatar.jsx`, `sidebar.jsx`, `Toast.jsx`
