# WorkSphere — Frontend (`React + Vite`)

Responsive single-page application for WorkSphere's **Landing**, **Login / Register**, and three role-based portals (**Admin**, **Manager**, and **Employee**).

---

## Tech Stack
- **React 19** + **Vite**
- Custom CSS design system with **Light & Dark** themes (`data-theme="light" | "dark"`)
- **ESLint** for code quality

---

## Key Structure (`src/`)
- `App.jsx` — Root auth state, `sessionStorage` per-tab session & workspace caching, `BroadcastChannel("worksphere_sync_v1")` cross-tab live sync, and 15s/focus background refresh.
- `services/api.js` — Centralized REST client (`VITE_API_URL` env support, per-tab JWT Bearer attachment, `buildAuthFileUrl()` helper, multipart upload).
- `pages/` — `landing.jsx`, `login.jsx`, `register.jsx`, `dashboard.jsx` (plus corresponding CSS).
- `components/`:
  - `AdminViews.jsx` — Users & Roles (including Emergency Password Reset), Teams, All Projects, Reports
  - `ManagerViews.jsx` & `ManagerProjectsReports.jsx` — Pending Reviews, Review Detail, Review History, Projects & Employee Division View, Project Handover Modal, Queries View, Reports
  - `ManagerTeam.jsx` — Scoped Manager team roster, workload bars, and member management
  - `EmployeeViews.jsx`, `TaskDetails.jsx`, `SubmitWorkModal.jsx` — My Tasks, Task Details + **Ask Manager**, Work Submission Modal (optional 5 MB file upload), Submission History, Team
  - `ProfileSettings.jsx`, `Avatar.jsx`, `sidebar.jsx`, `kanbanBoard.jsx`, `StatusBadge.jsx`, `Toast.jsx`
- `assets/avatars/` — 6 illustrated circular character portraits (including `avatar-sardar.png`).

---

## Environment Variables
| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:8080/api` | Base URL of the Spring Boot backend API |

---

## Scripts
```bash
npm install       # Install dependencies
npm run dev       # Start Vite dev server on http://localhost:5173
npm run build     # Build production bundle to dist/
npm run lint      # Run ESLint checks
```
