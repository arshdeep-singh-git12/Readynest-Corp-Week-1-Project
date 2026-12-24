import { useEffect, useState } from "react";
import Landing from "./pages/landing";
import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/dashboard";
import {
  INITIAL_ACTIVITIES,
  INITIAL_EMPLOYEES,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
  INITIAL_USERS,
  TASK_STATUS,
  todayISO,
} from "./data/tasks";
import {
  authenticateDemoUser,
  canTransitionTask,
  registerDemoUser,
} from "./services/authService";

const STORAGE_KEYS = {
  session: "worksphere_session_v1",
  theme: "worksphere_theme_v1",
  tasks: "worksphere_tasks_v3",
  employees: "worksphere_employees_v3",
  activities: "worksphere_activities_v3",
  users: "worksphere_users_v3",
  teams: "worksphere_teams_v3",
  projects: "worksphere_projects_v3",
};

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) ? parsed : fallback;
    }
    if (key === STORAGE_KEYS.session) {
      return parsed && typeof parsed === "object" && parsed.id && parsed.role
        ? parsed
        : fallback;
    }
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function todayLabel() {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function nowTimeLabel() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function App() {
  const [user, setUser] = useState(() => loadStored(STORAGE_KEYS.session, null));
  const [view, setView] = useState(() =>
    loadStored(STORAGE_KEYS.session, null) ? "dashboard" : "landing"
  );
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const [tasks, setTasks] = useState(() =>
    loadStored(STORAGE_KEYS.tasks, INITIAL_TASKS)
  );
  const [employees, setEmployees] = useState(() =>
    loadStored(STORAGE_KEYS.employees, INITIAL_EMPLOYEES)
  );
  const [activities, setActivities] = useState(() =>
    loadStored(STORAGE_KEYS.activities, INITIAL_ACTIVITIES)
  );
  const [users, setUsers] = useState(() =>
    loadStored(STORAGE_KEYS.users, INITIAL_USERS)
  );
  const [teams, setTeams] = useState(() =>
    loadStored(STORAGE_KEYS.teams, INITIAL_TEAMS)
  );
  const [projects, setProjects] = useState(() =>
    loadStored(STORAGE_KEYS.projects, INITIAL_PROJECTS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
      if (user) {
        localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.session);
      }
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.employees, JSON.stringify(employees));
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.teams, JSON.stringify(teams));
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [theme, user, tasks, employees, activities, users, teams, projects]);

  const toggleTheme = () => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };

  const pushActivity = (type, actor, target, detail) => {
    const entry = {
      id: `ACT-${Date.now()}`,
      type,
      actor,
      target,
      detail,
      timestamp: `${todayLabel()} · ${nowTimeLabel()}`,
    };
    setActivities((prev) => [entry, ...prev]);
  };

  const handleLogin = ({ email, password }) => {
    const result = authenticateDemoUser(email, password, users);
    if (!result.ok) return result;
    setUser(result.user);
    setView("dashboard");
    return result;
  };

  const handleRegister = ({ name, email, password }) => {
    const check = registerDemoUser({ email }, users);
    if (!check.ok) return check;
    const role = check.assignedRole; // Always Employee for public registration
    const id = `USR-${Date.now()}`;
    const newUser = {
      id,
      name,
      initials: name.slice(0, 2).toUpperCase(),
      email,
      password,
      role,
      team: "WorkSphere UI",
      status: "Active",
    };
    setUsers((prev) => [newUser, ...prev]);
    setEmployees((prev) => [
      ...prev,
      {
        id,
        name,
        initials: newUser.initials,
        email,
        designation: "Team Member",
        skills: ["React"],
        status: "Active",
        projects: ["WorkSphere UI"],
        managerId: "USR-02",
        joinedDate: todayISO(),
      },
    ]);
    setUser({ id, name, email, role });
    setView("dashboard");
    return { ok: true };
  };

  const handleLogout = () => {
    setUser(null);
    setView("landing");
  };

  const handleUpdateProfile = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const isEmployeeOwner = (task) =>
    user?.role === "Employee" &&
    (task.assigneeId === user.id ||
      task.assigneeEmail?.toLowerCase() === user.email?.toLowerCase());

  const isManagerAuthorized = (task) => {
    if (user?.role !== "Manager") return false;
    const managerProjectNames = new Set(
      projects
        .filter(
          (p) =>
            p.managerId === user.id ||
            p.manager?.toLowerCase() === user.name?.toLowerCase()
        )
        .map((p) => p.name)
    );
    return (
      task.managerId === user.id ||
      task.managerEmail?.toLowerCase() === user.email?.toLowerCase() ||
      managerProjectNames.has(task.project)
    );
  };

  // Task workflow handlers with strict transition, ownership & role validation
  const handleStartWork = (taskId) => {
    const today = todayISO();
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (!isEmployeeOwner(t) && !isManagerAuthorized(t)) return t;
        if (!canTransitionTask(t.status, TASK_STATUS.IN_PROGRESS, user?.role)) {
          return t;
        }
        return { ...t, status: TASK_STATUS.IN_PROGRESS, lastUpdated: today };
      })
    );
  };

  const handleCreateTask = (data) => {
    if (user?.role !== "Manager" && user?.role !== "Admin") return;
    const today = todayISO();
    const emp = employees.find((e) => e.name === data.assignee);
    const newTask = {
      id: `WS-${100 + tasks.length + 1}`,
      title: data.title.trim(),
      description:
        data.description.trim() || "Assigned via Manager Task Portal.",
      category: "Engineering",
      project: data.project,
      status: TASK_STATUS.TODO,
      priority: data.priority,
      assigneeId: emp?.id || "USR-01",
      assignee: data.assignee,
      assigneeEmail: emp?.email || "employee@worksphere.io",
      initials: emp?.initials || data.assignee.slice(0, 2).toUpperCase(),
      managerId: user?.id || "USR-02",
      manager: user?.name || "Priya Sharma",
      managerEmail: user?.email || "manager@worksphere.io",
      assignedDate: today,
      dueDate: data.dueDate,
      lastUpdated: today,
      managerFeedback: "",
      reviewDate: "",
      submission: null,
    };
    setTasks((prev) => [newTask, ...prev]);
    pushActivity(
      "team",
      user?.name || "Manager",
      newTask.title,
      `Assigned to ${newTask.assignee}`
    );
  };

  const handleSubmitWork = (taskId, submissionData) => {
    const today = todayISO();
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask || !isEmployeeOwner(targetTask)) return;
    if (!canTransitionTask(targetTask.status, TASK_STATUS.SUBMITTED, user?.role)) {
      return;
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: TASK_STATUS.SUBMITTED,
              lastUpdated: today,
              submission: {
                ...submissionData,
                submittedAt: today,
              },
            }
          : t
      )
    );
    pushActivity(
      "submitted",
      targetTask.assignee,
      targetTask.title,
      "Submitted work for manager review"
    );
  };

  const handleOpenReview = (taskId) => {
    const today = todayISO();
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId || !isManagerAuthorized(t)) return t;
        if (!canTransitionTask(t.status, TASK_STATUS.IN_REVIEW, user?.role)) {
          return t;
        }
        return { ...t, status: TASK_STATUS.IN_REVIEW, lastUpdated: today };
      })
    );
  };

  const handleApproveTask = (taskId, feedback) => {
    const today = todayISO();
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask || !isManagerAuthorized(targetTask)) return;
    if (!canTransitionTask(targetTask.status, TASK_STATUS.COMPLETED, user?.role)) {
      return;
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: TASK_STATUS.COMPLETED,
              managerFeedback: feedback || "Completed & approved!",
              reviewDate: today,
              lastUpdated: today,
            }
          : t
      )
    );
    pushActivity(
      "approved",
      user?.name || "Manager",
      targetTask.title,
      `Approved submission by ${targetTask.assignee}`
    );
  };

  const handleRequestChanges = (taskId, feedback) => {
    const today = todayISO();
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask || !isManagerAuthorized(targetTask)) return;
    if (
      !canTransitionTask(
        targetTask.status,
        TASK_STATUS.CHANGES_REQUESTED,
        user?.role
      )
    ) {
      return;
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: TASK_STATUS.CHANGES_REQUESTED,
              managerFeedback: feedback,
              reviewDate: today,
              lastUpdated: today,
            }
          : t
      )
    );
    pushActivity(
      "changes",
      user?.name || "Manager",
      targetTask.title,
      `Requested changes for ${targetTask.assignee}`
    );
  };

  // Manager Team handlers (scoped to logged-in manager's ID)
  const handleAddTeamMember = (employeeId) => {
    if (user?.role !== "Manager") return;
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp || emp.managerId) return; // Only add unassigned employees
    setEmployees((prev) =>
      prev.map((e) =>
        e.id === employeeId ? { ...e, managerId: user.id } : e
      )
    );
    pushActivity(
      "team",
      user.name || "Manager",
      emp.name,
      `Added ${emp.designation} to the team`
    );
  };

  const handleRemoveTeamMember = (employeeId) => {
    if (user?.role !== "Manager") return;
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp || emp.managerId !== user.id) return; // Only remove from own team
    setEmployees((prev) =>
      prev.map((e) => (e.id === employeeId ? { ...e, managerId: null } : e))
    );
    pushActivity(
      "team",
      user.name || "Manager",
      emp.name,
      "Unassigned from team (account preserved)"
    );
  };

  // Admin handlers
  const handleAddUser = (data) => {
    const newUser = {
      id: `USR-${Date.now()}`,
      initials: data.name.slice(0, 2).toUpperCase(),
      status: "Active",
      ...data,
    };
    setUsers((prev) => [newUser, ...prev]);
    pushActivity("team", "Admin", newUser.name, `Added ${newUser.role} user`);
  };

  const handleUpdateUser = (userId, updates) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
  };

  const handleToggleUserStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
          : u
      )
    );
  };

  const handleCreateTeam = (data) => {
    const newTeam = {
      id: `TM-${Date.now()}`,
      members: [],
      ...data,
    };
    setTeams((prev) => [...prev, newTeam]);
    pushActivity("team", "Admin", newTeam.name, "Created new team");
  };

  const handleUpdateTeam = (teamId, updates) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, ...updates } : t))
    );
  };

  const handleSaveProject = (projId, data) => {
    if (user?.role !== "Admin") return; // Only Admin can create or edit projects
    if (projId) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projId ? { ...p, ...data } : p))
      );
    } else {
      const newProj = {
        id: `PRJ-${Date.now()}`,
        status: "Active",
        ...data,
      };
      setProjects((prev) => [...prev, newProj]);
      pushActivity(
        "team",
        user?.name || "Admin",
        newProj.name,
        `Assigned project to ${newProj.manager}`
      );
    }
  };

  if (view === "dashboard" && user) {
    return (
      <Dashboard
        user={user}
        tasks={tasks}
        employees={employees}
        users={users}
        teams={teams}
        projects={projects}
        activities={activities}
        onUpdateProfile={handleUpdateProfile}
        onStartWork={handleStartWork}
        onCreateTask={handleCreateTask}
        onSubmitWork={handleSubmitWork}
        onOpenReview={handleOpenReview}
        onApproveTask={handleApproveTask}
        onRequestChanges={handleRequestChanges}
        onAddTeamMember={handleAddTeamMember}
        onRemoveTeamMember={handleRemoveTeamMember}
        onAddUser={handleAddUser}
        onUpdateUser={handleUpdateUser}
        onToggleUserStatus={handleToggleUserStatus}
        onCreateTeam={handleCreateTeam}
        onUpdateTeam={handleUpdateTeam}
        onSaveProject={handleSaveProject}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (view === "login") {
    return (
      <Login
        onLogin={handleLogin}
        onGoRegister={() => setView("register")}
        onGoHome={() => setView("landing")}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (view === "register") {
    return (
      <Register
        onRegister={handleRegister}
        onGoLogin={() => setView("login")}
        onGoHome={() => setView("landing")}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <Landing
      onGoLogin={() => setView("login")}
      onGoRegister={() => setView("register")}
    />
  );
}
