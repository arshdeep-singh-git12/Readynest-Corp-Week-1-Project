# WorkSphere

Enterprise Project & Task Management System built for the ReadyNest Corp Winter Internship 2026-27.

## User Roles
- **Admin:** Manages users, roles, teams, and projects (assigns each project to a specific Manager), and monitors organization-wide reports and activity.
- **Manager:** Views assigned projects, manages their assigned team, creates & assigns tasks to team members, and reviews/approves/requests changes on employee submissions.
- **Employee:** Views assigned tasks, starts work, submits deliverables (with URLs & attachment metadata), tracks submission history, and resubmits when changes are requested.

## Tech Stack
- **Frontend:** React, Vite, CSS (`frontend/`)
- **Backend:** Java 21, Spring Boot 4, Spring Security, JWT, Spring Data JPA / Hibernate (`backend/`)
- **Database:** MySQL 8
- **Tools:** Git, GitHub, Maven, Postman

## Project Structure
```
worksphere/
├── docs/       # Planning, wireframes, ER diagram
├── frontend/   # React + Vite application
└── backend/    # Spring Boot + MySQL REST API
```

## Setup Instructions

### 1. MySQL & Backend (`backend/`)
1. Create a MySQL database named `worksphere`:
   ```sql
   CREATE DATABASE worksphere;
   ```
2. Copy `backend/src/main/resources/application.properties.example` to `backend/src/main/resources/application.properties` (excluded from Git via `.gitignore`) and fill in your MySQL username, password, port, and a 32+ character `app.jwt.secret`.
3. Run the Spring Boot backend:
   ```bash
   cd backend
   ./mvnw spring-boot:run   # Windows: .\mvnw.cmd spring-boot:run
   ```
   The backend starts on `http://localhost:8080` and automatically seeds demo users, teams, projects, tasks, and activities if the `users` table is empty.

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Demo Credentials (Seeded in MySQL)
All seeded accounts use password `Password@123`:
- **Admin:** `admin@worksphere.io`
- **Manager (WorkSphere UI & Security):** `manager@worksphere.io`
- **Manager (Backend Core):** `meera.nair@worksphere.io`
- **Employee:** `employee@worksphere.io`

## REST API Reference

### Auth (`/api/auth`)
- `POST /api/auth/login` — Authenticate and receive JWT token + user profile
- `POST /api/auth/register` — Public registration (creates `EMPLOYEE` account)
- `GET /api/auth/me` — Get current authenticated user
- `PUT /api/auth/profile` — Update current user's name and email

### Admin (`/api/admin`, requires `ROLE_ADMIN`)
- `GET /api/admin/users`, `POST /api/admin/users`, `PUT /api/admin/users/{id}`, `PATCH /api/admin/users/{id}/status`
- `GET /api/admin/teams`, `POST /api/admin/teams`, `PUT /api/admin/teams/{id}`
- `GET /api/admin/projects`, `POST /api/admin/projects`, `PUT /api/admin/projects/{id}`
- `GET /api/admin/tasks`, `GET /api/admin/activities`

### Manager (`/api/manager`, requires `ROLE_MANAGER`)
- `GET /api/manager/projects` — Projects assigned to the logged-in manager
- `GET /api/manager/tasks`, `POST /api/manager/tasks` — View team tasks & assign tasks to team members
- `POST /api/manager/tasks/{id}/open-review` — Transition `SUBMITTED → IN_REVIEW`
- `POST /api/manager/tasks/{id}/approve` — Transition `IN_REVIEW → COMPLETED`
- `POST /api/manager/tasks/{id}/request-changes` — Transition `IN_REVIEW → CHANGES_REQUESTED` (feedback required)
- `GET /api/manager/team`, `POST /api/manager/team/{employeeId}`, `DELETE /api/manager/team/{employeeId}`
- `GET /api/manager/activities`

### Employee (`/api/employee`, requires `ROLE_EMPLOYEE`)
- `GET /api/employee/tasks` — Tasks assigned to the logged-in employee
- `POST /api/employee/tasks/{id}/start` — Transition `TODO / CHANGES_REQUESTED → IN_PROGRESS`
- `POST /api/employee/tasks/{id}/submit` — Transition `IN_PROGRESS → SUBMITTED`
- `GET /api/employee/team`, `GET /api/employee/activities`

### Legacy / Postman Week 1 (`/api/tasks`)
- `GET /api/tasks`, `GET /api/tasks/{id}`, `POST /api/tasks`, `PUT /api/tasks/{id}`, `DELETE /api/tasks/{id}`
