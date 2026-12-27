# WorkSphere — Portal Wireframes

Structural wireframes for every public screen and role-based portal in WorkSphere (desktop layout; collapses to a slide-over drawer and single-column cards on tablet/mobile).

---

## 1. Public Landing, Login & Register

### Landing Page (`#/`)
```text
+-------------------------------------------------------------------------+
| [WorkSphere Logo]    Features  Workflows  Roles  Kanban    Log In [Reg] |
+-------------------------------------------------------------------------+
|                                                                         |
|              Enterprise Project & Task Management                       |
|                   Powering Teams With Smart Projects                    |
|                        & Clear Execution                                |
|            [ Get Started -> ]   [ Log In to Workspace ]                 |
|                                                                         |
|  [ 3 Portals ]  [ 6 Stages ]  [ JWT + RBAC ]  [ PostgreSQL ]            |
|  [ Core Features Grid (6 Cards) ]                                       |
|  [ Admin / Manager / Employee Portal Breakdown (3 Cards) ]              |
|  [ 5-Stage Workflow Pipeline + Rework Loop ]                            |
|  [ Closing CTA Banner: Get Started -> | Log In to Workspace ]           |
+-------------------------------------------------------------------------+
```

### Login (`#/login`) & Register (`#/register`)
```text
+-------------------------------------------------------------------------+
| [WorkSphere Logo]                                         [Theme Toggle]|
|                                                                         |
|   +-------------------------------+  +------------------------------+   |
|   | Sign in to WorkSphere         |  | Role-Based Workspaces        |   |
|   | Email:    [_________________] |  | - Admin Governance           |   |
|   | Password: [_________________] |  | - Manager Review & Kanban    |   |
|   | [        Sign In ->         ] |  | - Employee Delivery          |   |
|   | New here? Create account      |  +------------------------------+   |
|   +-------------------------------+                                     |
+-------------------------------------------------------------------------+
```

---

## 2. Admin Portal

```text
+-------------------+-----------------------------------------------------+
| [WorkSphere]      | [ Search workspace... ]           [Theme] [Avatar]  |
+-------------------+-----------------------------------------------------+
| > Dashboard       | Admin Portal / Dashboard              [ + Add user ]|
|   Users & Roles   |                                                     |
|   Teams           | [Total Users] [Total Projects] [Teams] [Total Tasks]|
|   All Projects    |                                                     |
|   Reports         | +------------------------+ +----------------------+ |
|   Activity Log    | | Task Status            | | Organization         | |
|   Notifications   | | Distribution Bars      | | Activity Log         | |
|   Profile & Sett. | +------------------------+ +----------------------+ |
|                   |                                                     |
| PROJECTS          | [ Kanban Board: To Do | In Progress | Submitted |   |
|   All Projects    |   In Review | Completed ]                           |
|   ...             |                                                     |
| [Arshdeep] SignOut|                                                     |
+-------------------+-----------------------------------------------------+
```

- **Users & Roles:** Search + Role filter pills + table (`Edit`, `Reset Password` for Employee/Manager, `Activate/Deactivate`).
- **Teams:** Team cards with Assigned Manager dropdown, removable member chips, and `+ Add employee to team...`.
- **All Projects:** Project cards with deadline, progress bar, Manager handover summary/links (when `Completed`), and `Edit Project` / `+ New Project`.

---

## 3. Manager Portal

```text
+-------------------+-----------------------------------------------------+
| [WorkSphere]      | [ Search workspace... ]           [Theme] [Avatar]  |
+-------------------+-----------------------------------------------------+
| > Dashboard       | Manager Portal / Dashboard          [+ Assign task] |
|   Projects        |                                                     |
|   Pending Reviews | [Active Projects] [Team Tasks] [Pending] [Completed]|
|   Review History  |                                                     |
|   Queries (badge) | [ Team & Project Work Progress: ████████░░  XX% ]   |
|   Team            |                                                     |
|   Reports         | [ 5-Column Kanban: To Do | In Progress | Submitted |  |
|   Activity Log    |   In Review | Completed ]                           |
|   Notifications   |                                                     |
|   Profile & Sett. |                                                     |
+-------------------+-----------------------------------------------------+
```

- **Projects → View Project:** Project overview bar + **How This Project Is Divided Across Employees** (per-employee cards & progress) + full task table + **Submit Completed Project** modal (when 100% done).
- **Pending Reviews → View Submission:** Split view showing Task Info on the left and Employee Work Description, GitHub/Live URLs, File Preview/Download, and **Approve** / **Request Changes** actions on the right.
- **Queries:** Filterable (`All / Open / Answered`, by Project) list of employee questions with inline **Send Reply** box.

---

## 4. Employee Portal

```text
+-------------------+-----------------------------------------------------+
| [WorkSphere]      | [ Search workspace... ]           [Theme] [Avatar]  |
+-------------------+-----------------------------------------------------+
| > Dashboard       | Employee Portal / Dashboard                         |
|   My Tasks        |                                                     |
|   Submission Hist | [My Tasks] [In Progress] [Submitted] [Completed]    |
|   Team            | [ Overall Work Progress: ██████░░░░  XX% ]          |
|   Notifications   |                                                     |
|   Profile & Sett. | Priority: [All][High][Med][Low]  Sort: [Priority]   |
|                   | +---------------+ +---------------+ +-------------+ |
|                   | | To Do         | | In Progress & | | Submitted & | |
|                   | | [Task Cards]  | | Rework Cards  | | Approved    | |
|                   | +---------------+ +---------------+ +-------------+ |
+-------------------+-----------------------------------------------------+
```

- **Task Details (`My Tasks → Open ->`):** Status & priority badges, description, project/deadline/manager metadata, `[ Start Working ]` / `[ Submit for Review ]` action, Manager Feedback banner (if rework requested), and **Ask Manager** Q&A card.
- **Profile & Settings:** Character avatar picker (6 portraits including Sardar) + custom photo upload (`Upload Photo` / `Reset to Initials`) + name/email + Light/Dark theme toggle.
