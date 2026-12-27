# WorkSphere — Demo Credentials & Test Walkthrough

Use the accounts below to explore all three role-based portals (**Admin**, **Manager**, and **Employee**) in WorkSphere.

> **Default Password for All Seeded Accounts:** `Password@123`  
> *(Seeded automatically by `DataInitializer` when the database is empty.)*

---

## 1. Demo Accounts

| Name | Role | Email | Password | Assigned Teams & Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Arshdeep Singh** | **Admin** | `admin@worksphere.io` | `Password@123` | Organization-wide governance (`Platform Admin`) |
| **Daman** | **Manager** | `daman@worksphere.io` | `Password@123` | Manages `Frontend Team` & `Security Team` (`Customer Onboarding Portal`, `Auth & Access Guard`) |
| **Amit** | **Manager** | `amit@worksphere.io` | `Password@123` | Manages `Backend Team` (`Core API & Database`) |
| **Bipan** | **Employee** | `bipan@worksphere.io` | `Password@123` | `Frontend Team` (Reports to `Daman`) |
| **Antariksh** | **Employee** | `antariksh@worksphere.io` | `Password@123` | `Backend Team` (Reports to `Amit`) |

---

## 2. Pre-Seeded Projects & Sample Tasks

| Project | Team | Manager | Sample Tasks |
| :--- | :--- | :--- | :--- |
| **Customer Onboarding Portal** | Frontend Team | Daman | `Build Login & Registration UI` (`Bipan` · `In Progress` · `High`) |
| **Auth & Access Guard** | Security Team | Daman | `Design Role Access Matrix` (`Bipan` · `Submitted` · `High`) |
| **Core API & Database** | Backend Team | Amit | `Implement REST APIs & PostgreSQL Schema` (`Antariksh` · `To Do` · `High`), `Configure JWT & BCrypt Security` (`Antariksh` · `Completed` · `Medium`) |

---

## 3. Recommended End-to-End Test Flow

> **Tip:** WorkSphere stores JWT tokens per browser tab (`sessionStorage`), so you can open **Admin**, **Manager**, and **Employee** side-by-side in separate tabs of the same browser—changes sync automatically across tabs.

1. **Admin (`admin@worksphere.io`):**
   - Inspect **Dashboard**, **Users & Roles** (add/edit/deactivate users or use **Reset Password** for emergency Employee/Manager resets), **Teams**, **All Projects**, **Reports**, and **Activity Log**.
2. **Manager (`daman@worksphere.io`):**
   - Open **Pending Reviews** to inspect **Bipan's** submitted `Design Role Access Matrix` task (**Approve** or **Request Changes**).
   - Open **Projects → View Project** on `Customer Onboarding Portal` to see how tasks are divided across employees and assign a new task via **+ Divide into Task**.
3. **Employee (`bipan@worksphere.io` or `antariksh@worksphere.io`):**
   - Open **Dashboard** to watch the **Overall Work Progress** bar update as you click **Start Working** (`To Do → In Progress`), **Submit for Review** (`In Progress → Submitted`), or address rework.
   - Open any task and use **Ask Manager** to send a project question—then switch to the Manager's **Queries** tab to reply.
   - Open **Profile & Settings** to pick a character avatar or upload a custom profile photo.
