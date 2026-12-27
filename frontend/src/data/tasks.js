export const TASK_STATUS = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  SUBMITTED: "SUBMITTED",
  IN_REVIEW: "IN_REVIEW",
  COMPLETED: "COMPLETED",
  CHANGES_REQUESTED: "CHANGES_REQUESTED",
};

export const STATUS_META = {
  TODO: { label: "To Do", tone: "todo" },
  IN_PROGRESS: { label: "In Progress", tone: "progress" },
  SUBMITTED: { label: "Submitted", tone: "submitted" },
  IN_REVIEW: { label: "In Review", tone: "review" },
  COMPLETED: { label: "Completed", tone: "approved" },
  CHANGES_REQUESTED: { label: "Changes Requested", tone: "changes" },
};

export const EMPLOYEE_STATUS_FILTERS = [
  "ALL",
  TASK_STATUS.TODO,
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.SUBMITTED,
  TASK_STATUS.CHANGES_REQUESTED,
  TASK_STATUS.COMPLETED,
];

export function formatDateLabel(dateStr) {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isTaskOverdue(task) {
  if (task.status === TASK_STATUS.COMPLETED) return false;
  if (!task.dueDate) return false;
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due.getTime() < today.getTime();
}

export const ROLE_CONFIG = {
  Admin: {
    subtitle: "Organization-wide users, teams, projects, and reports.",
    navItems: [
      { label: "Dashboard", icon: "grid" },
      { label: "Users & Roles", icon: "users" },
      { label: "Teams", icon: "layers" },
      { label: "All Projects", icon: "folder" },
      { label: "Reports", icon: "doc" },
      { label: "Activity Log", icon: "activity" },
      { label: "Notifications", icon: "bell", badgeKey: "unreadNotifications" },
      { label: "Profile & Settings", icon: "settings" },
    ],
    actionLabel: "+ Add user",
    boardTitle: "Organization Overview",
  },
  Manager: {
    subtitle: "Manage your projects, assign tasks, review work, and track team progress.",
    navItems: [
      { label: "Dashboard", icon: "grid" },
      { label: "Projects", icon: "folder" },
      { label: "Pending Reviews", icon: "inbox", badgeKey: "pendingReviews" },
      { label: "Review History", icon: "check" },
      { label: "Queries", icon: "message", badgeKey: "openQueries" },
      { label: "Team", icon: "users" },
      { label: "Reports", icon: "doc" },
      { label: "Activity Log", icon: "activity" },
      { label: "Notifications", icon: "bell", badgeKey: "unreadNotifications" },
      { label: "Profile & Settings", icon: "settings" },
    ],
    actionLabel: "+ Assign task",
    boardTitle: "Team Workspace",
  },
  Employee: {
    subtitle: "A focused view of your assigned tasks, submissions, and feedback.",
    navItems: [
      { label: "Dashboard", icon: "grid" },
      { label: "My Tasks", icon: "check" },
      { label: "Submission History", icon: "doc" },
      { label: "Team", icon: "users" },
      { label: "Notifications", icon: "bell", badgeKey: "unreadNotifications" },
      { label: "Profile & Settings", icon: "settings" },
    ],
    actionLabel: null,
    boardTitle: "My Workspace",
  },
};

export const INITIAL_USERS = [
  {
    id: "USR-01",
    name: "Arshdeep Singh",
    initials: "AS",
    email: "employee@worksphere.io",
    role: "Employee",
    team: "WorkSphere UI",
    status: "Active",
  },
  {
    id: "USR-02",
    name: "Priya Sharma",
    initials: "PS",
    email: "manager@worksphere.io",
    role: "Manager",
    team: "WorkSphere UI",
    status: "Active",
  },
  {
    id: "USR-03",
    name: "Meera Nair",
    initials: "MN",
    email: "meera.nair@worksphere.io",
    role: "Manager",
    team: "Backend Core",
    status: "Active",
  },
  {
    id: "USR-04",
    name: "Aarav Mehta",
    initials: "AM",
    email: "aarav.mehta@worksphere.io",
    role: "Employee",
    team: "WorkSphere UI",
    status: "Active",
  },
  {
    id: "USR-05",
    name: "Rohan Verma",
    initials: "RV",
    email: "rohan.verma@worksphere.io",
    role: "Employee",
    team: "Backend Core",
    status: "Active",
  },
  {
    id: "USR-06",
    name: "Sneha Kapoor",
    initials: "SK",
    email: "sneha.kapoor@worksphere.io",
    role: "Employee",
    team: "Security & Roles",
    status: "Inactive",
  },
  {
    id: "USR-07",
    name: "Vikram Malhotra",
    initials: "VM",
    email: "admin@worksphere.io",
    role: "Admin",
    team: "Platform Admin",
    status: "Active",
  },
];

export const INITIAL_TEAMS = [
  {
    id: "TM-01",
    name: "WorkSphere UI",
    managerId: "USR-02",
    manager: "Priya Sharma",
    members: ["Aarav Mehta", "Arshdeep Singh"],
    focus: "Frontend & Design System",
  },
  {
    id: "TM-02",
    name: "Backend Core",
    managerId: "USR-03",
    manager: "Meera Nair",
    members: ["Arshdeep Singh", "Rohan Verma"],
    focus: "Spring Boot REST APIs & Database",
  },
  {
    id: "TM-03",
    name: "Security & Roles",
    managerId: "USR-02",
    manager: "Priya Sharma",
    members: ["Sneha Kapoor"],
    focus: "Authentication & Role Guards",
  },
];

export const INITIAL_PROJECTS = [
  {
    id: "PRJ-01",
    name: "WorkSphere UI",
    team: "WorkSphere UI",
    managerId: "USR-02",
    manager: "Priya Sharma",
    deadline: "2027-01-10",
    status: "Active",
    description: "Responsive enterprise frontend with role-based dashboards and Kanban.",
  },
  {
    id: "PRJ-02",
    name: "Backend Core",
    team: "Backend Core",
    managerId: "USR-03",
    manager: "Meera Nair",
    deadline: "2027-01-15",
    status: "Active",
    description: "Spring Boot REST API, JPA entities, and database schema.",
  },
  {
    id: "PRJ-03",
    name: "Security & Roles",
    team: "Security & Roles",
    managerId: "USR-02",
    manager: "Priya Sharma",
    deadline: "2027-01-20",
    status: "Active",
    description: "Role-based access control for Admin, Manager, and Employee portals.",
  },
];

export const INITIAL_EMPLOYEES = [
  {
    id: "USR-01",
    name: "Arshdeep Singh",
    initials: "AS",
    email: "employee@worksphere.io",
    designation: "Full Stack Developer",
    skills: ["React", "Spring Boot", "PostgreSQL"],
    status: "Active",
    projects: ["WorkSphere UI", "Security & Roles"],
    managerId: "USR-02",
    joinedDate: "2026-10-12",
  },
  {
    id: "USR-04",
    name: "Aarav Mehta",
    initials: "AM",
    email: "aarav.mehta@worksphere.io",
    designation: "UI/UX Engineer",
    skills: ["Figma", "React", "Accessibility"],
    status: "Active",
    projects: ["WorkSphere UI"],
    managerId: "USR-02",
    joinedDate: "2026-11-02",
  },
  {
    id: "USR-05",
    name: "Rohan Verma",
    initials: "RV",
    email: "rohan.verma@worksphere.io",
    designation: "QA Engineer",
    skills: ["Postman", "Playwright", "API Testing"],
    status: "Active",
    projects: ["Backend Core"],
    managerId: "USR-03",
    joinedDate: "2026-11-15",
  },
  {
    id: "USR-06",
    name: "Sneha Kapoor",
    initials: "SK",
    email: "sneha.kapoor@worksphere.io",
    designation: "Backend Developer",
    skills: ["Java", "Spring Security", "MySQL"],
    status: "On Leave",
    projects: ["Security & Roles"],
    managerId: "USR-02",
    joinedDate: "2026-09-28",
  },
  {
    id: "EMP-05",
    name: "Kabir Joshi",
    initials: "KJ",
    email: "kabir.joshi@worksphere.io",
    designation: "Frontend Developer",
    skills: ["React", "TypeScript", "CSS"],
    status: "Active",
    projects: ["WorkSphere UI"],
    managerId: null,
    joinedDate: "2026-12-01",
  },
  {
    id: "EMP-06",
    name: "Ananya Rao",
    initials: "AR",
    email: "ananya.rao@worksphere.io",
    designation: "DevOps Engineer",
    skills: ["Docker", "GitHub Actions", "Vercel"],
    status: "Active",
    projects: ["Backend Core"],
    managerId: null,
    joinedDate: "2026-12-05",
  },
];

export const INITIAL_ACTIVITIES = [
  {
    id: "ACT-1",
    type: "submitted",
    actor: "Arshdeep Singh",
    target: "Write API documentation",
    detail: "Submitted work for manager review",
    timestamp: "Dec 24, 2026 · 10:30 AM",
  },
  {
    id: "ACT-2",
    type: "submitted",
    actor: "Aarav Mehta",
    target: "Review mobile prototype accessibility",
    detail: "Moved to In Review",
    timestamp: "Dec 24, 2026 · 09:45 AM",
  },
  {
    id: "ACT-3",
    type: "changes",
    actor: "Priya Sharma",
    target: "Configure role access rules",
    detail: "Requested changes for Arshdeep Singh",
    timestamp: "Dec 23, 2026 · 04:15 PM",
  },
  {
    id: "ACT-4",
    type: "approved",
    actor: "Meera Nair",
    target: "Finalize database ER diagram",
    detail: "Completed submission by Arshdeep Singh",
    timestamp: "Dec 22, 2026 · 05:20 PM",
  },
];

export const INITIAL_TASKS = [
  {
    id: "WS-101",
    title: "Design the onboarding & login flow",
    description:
      "Make the first five minutes feel effortless across desktop and mobile viewports with accessible validation.",
    category: "Design",
    project: "WorkSphere UI",
    status: TASK_STATUS.TODO,
    priority: "High",
    assigneeId: "USR-01",
    assignee: "Arshdeep Singh",
    assigneeEmail: "employee@worksphere.io",
    initials: "AS",
    managerId: "USR-02",
    manager: "Priya Sharma",
    managerEmail: "priya.sharma@worksphere.io",
    assignedDate: "2026-12-20",
    dueDate: "2026-12-28",
    lastUpdated: "2026-12-20",
    managerFeedback: "",
    reviewDate: "",
    submission: null,
  },
  {
    id: "WS-102",
    title: "Build the Task REST API",
    description:
      "Create Spring Boot controller with GET and POST /api/tasks endpoints, proper status codes, and Postman verification.",
    category: "Engineering",
    project: "Backend Core",
    status: TASK_STATUS.IN_PROGRESS,
    priority: "High",
    assigneeId: "USR-01",
    assignee: "Arshdeep Singh",
    assigneeEmail: "employee@worksphere.io",
    initials: "AS",
    managerId: "USR-03",
    manager: "Meera Nair",
    managerEmail: "meera.nair@worksphere.io",
    assignedDate: "2026-12-19",
    dueDate: "2026-12-27",
    lastUpdated: "2026-12-23",
    managerFeedback: "",
    reviewDate: "",
    submission: null,
  },
  {
    id: "WS-103",
    title: "Write API documentation",
    description:
      "Document request/response payloads, error codes, and example curl snippets for all task endpoints.",
    category: "Documentation",
    project: "WorkSphere UI",
    status: TASK_STATUS.SUBMITTED,
    priority: "Medium",
    assigneeId: "USR-01",
    assignee: "Arshdeep Singh",
    assigneeEmail: "employee@worksphere.io",
    initials: "AS",
    managerId: "USR-02",
    manager: "Priya Sharma",
    managerEmail: "priya.sharma@worksphere.io",
    assignedDate: "2026-12-18",
    dueDate: "2026-12-26",
    lastUpdated: "2026-12-24",
    managerFeedback: "",
    reviewDate: "",
    submission: {
      workDescription:
        "Completed OpenAPI summary and Postman collection for GET /api/tasks and POST /api/tasks with sample payloads.",
      githubUrl:
        "https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project",
      liveUrl: "https://worksphere-docs-demo.vercel.app",
      files: [
        { name: "api-endpoints-v1.pdf", size: "420 KB", type: "application/pdf" },
      ],
      comments: "Ready for review. Added error code table at the bottom.",
      submittedAt: "2026-12-24",
    },
  },
  {
    id: "WS-104",
    title: "Configure role access rules",
    description:
      "Define permission boundaries for Admin, Manager, and Employee views and verify route guards.",
    category: "Product",
    project: "Security & Roles",
    status: TASK_STATUS.CHANGES_REQUESTED,
    priority: "High",
    assigneeId: "USR-01",
    assignee: "Arshdeep Singh",
    assigneeEmail: "employee@worksphere.io",
    initials: "AS",
    managerId: "USR-02",
    manager: "Priya Sharma",
    managerEmail: "priya.sharma@worksphere.io",
    assignedDate: "2026-12-16",
    dueDate: "2026-12-22",
    lastUpdated: "2026-12-23",
    managerFeedback:
      "Please add a guard preventing Employees from approving their own tasks and include a screenshot of the role matrix.",
    reviewDate: "2026-12-23",
    submission: {
      workDescription:
        "Implemented role-based navigation and dashboard separation for Admin, Manager, and Employee.",
      githubUrl:
        "https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project",
      liveUrl: "",
      files: [{ name: "role-access-notes.md", size: "18 KB", type: "text/markdown" }],
      comments: "Initial role configuration submitted.",
      submittedAt: "2026-12-22",
    },
  },
  {
    id: "WS-105",
    title: "Finalize database ER diagram",
    description:
      "Model users, roles, projects, teams, and tasks relationships with foreign keys and constraints.",
    category: "Engineering",
    project: "Backend Core",
    status: TASK_STATUS.COMPLETED,
    priority: "Medium",
    assigneeId: "USR-01",
    assignee: "Arshdeep Singh",
    assigneeEmail: "employee@worksphere.io",
    initials: "AS",
    managerId: "USR-03",
    manager: "Meera Nair",
    managerEmail: "meera.nair@worksphere.io",
    assignedDate: "2026-12-14",
    dueDate: "2026-12-22",
    lastUpdated: "2026-12-22",
    managerFeedback:
      "Clean normalization and clear foreign key relationships. Approved!",
    reviewDate: "2026-12-22",
    submission: {
      workDescription:
        "Created full ER diagram covering users, roles, teams, projects, and task submissions.",
      githubUrl:
        "https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project",
      liveUrl: "",
      files: [
        { name: "worksphere-er-diagram.png", size: "680 KB", type: "image/png" },
      ],
      comments: "Exported high-res diagram.",
      submittedAt: "2026-12-21",
    },
  },
  {
    id: "WS-106",
    title: "Review mobile prototype accessibility",
    description:
      "Check keyboard navigation, contrast ratios, and touch targets across mobile breakpoints.",
    category: "Research",
    project: "WorkSphere UI",
    status: TASK_STATUS.IN_REVIEW,
    priority: "Low",
    assigneeId: "USR-04",
    assignee: "Aarav Mehta",
    assigneeEmail: "aarav.mehta@worksphere.io",
    initials: "AM",
    managerId: "USR-02",
    manager: "Priya Sharma",
    managerEmail: "priya.sharma@worksphere.io",
    assignedDate: "2026-12-18",
    dueDate: "2026-12-29",
    lastUpdated: "2026-12-24",
    managerFeedback: "",
    reviewDate: "",
    submission: {
      workDescription:
        "Audited mobile screens at 375px and 414px widths; verified 44px touch targets and focus rings.",
      githubUrl:
        "https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project",
      liveUrl: "https://worksphere-mobile-audit.vercel.app",
      files: [{ name: "a11y-checklist.csv", size: "24 KB", type: "text/csv" }],
      comments: "All WCAG AA checks passed.",
      submittedAt: "2026-12-24",
    },
  },
  {
    id: "WS-107",
    title: "Create Postman test suite for /api/tasks",
    description:
      "Add automated status code and schema assertions for GET and POST endpoints.",
    category: "Engineering",
    project: "Backend Core",
    status: TASK_STATUS.IN_PROGRESS,
    priority: "Medium",
    assigneeId: "USR-05",
    assignee: "Rohan Verma",
    assigneeEmail: "rohan.verma@worksphere.io",
    initials: "RV",
    managerId: "USR-03",
    manager: "Meera Nair",
    managerEmail: "meera.nair@worksphere.io",
    assignedDate: "2026-12-17",
    dueDate: "2026-12-22",
    lastUpdated: "2026-12-23",
    managerFeedback: "",
    reviewDate: "",
    submission: null,
  },
  {
    id: "WS-108",
    title: "UI component contrast audit",
    description:
      "Verify WCAG AA contrast across light and dark themes for all Kanban badges.",
    category: "Design",
    project: "WorkSphere UI",
    status: TASK_STATUS.COMPLETED,
    priority: "Low",
    assigneeId: "USR-04",
    assignee: "Aarav Mehta",
    assigneeEmail: "aarav.mehta@worksphere.io",
    initials: "AM",
    managerId: "USR-02",
    manager: "Priya Sharma",
    managerEmail: "priya.sharma@worksphere.io",
    assignedDate: "2026-12-15",
    dueDate: "2026-12-21",
    lastUpdated: "2026-12-21",
    managerFeedback: "Great contrast ratios across both themes.",
    reviewDate: "2026-12-21",
    submission: {
      workDescription: "Tested all badge and card combinations in light and dark mode.",
      githubUrl: "",
      liveUrl: "",
      files: [],
      comments: "Passed all checks.",
      submittedAt: "2026-12-20",
    },
  },
  {
    id: "WS-109",
    title: "Audit role-based API endpoints",
    description:
      "Review Spring Security annotations for Manager vs Employee route protection.",
    category: "Product",
    project: "Security & Roles",
    status: TASK_STATUS.TODO,
    priority: "High",
    assigneeId: "USR-06",
    assignee: "Sneha Kapoor",
    assigneeEmail: "sneha.kapoor@worksphere.io",
    initials: "SK",
    managerId: "USR-02",
    manager: "Priya Sharma",
    managerEmail: "priya.sharma@worksphere.io",
    assignedDate: "2026-12-20",
    dueDate: "2026-12-28",
    lastUpdated: "2026-12-20",
    managerFeedback: "",
    reviewDate: "",
    submission: null,
  },
];
