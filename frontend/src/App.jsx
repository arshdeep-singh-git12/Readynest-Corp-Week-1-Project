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
} from "./data/tasks";

const STORAGE_KEYS = {
  tasks: "worksphere_tasks_v2",
  employees: "worksphere_employees_v2",
  activities: "worksphere_activities_v2",
  users: "worksphere_users_v2",
  teams: "worksphere_teams_v2",
  projects: "worksphere_projects_v2",
};

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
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
  const [view, setView] = useState("landing");
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState("light");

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
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.employees, JSON.stringify(employees));
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.teams, JSON.stringify(teams));
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [tasks, employees, activities, users, teams, projects]);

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

  const handleAuthSuccess = (authUser) => {
    setUser(authUser);
    setView("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    setView("landing");
  };

  const handleUpdateProfile = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  // Task workflow handlers
  const handleStartWork = (taskId) => {
    const today = todayLabel();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId && t.status === TASK_STATUS.TODO
          ? { ...t, status: TASK_STATUS.IN_PROGRESS, lastUpdated: today }
          : t
      )
    );
  };

  const handleCreateTask = (data) => {
    const today = todayLabel();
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
      assignee: data.assignee,
      initials: emp?.initials || data.assignee.slice(0, 2).toUpperCase(),
      manager: user?.name || "Priya Sharma",
      managerEmail: user?.email || "manager@worksphere.io",
      assignedDate: today,
      dueDate: data.dueDate,
      mine: data.assignee === "Arshdeep Singh",
      lastUpdated: today,
      managerFeedback: "",
      reviewDate: "",
      submission: null,
    };
    setTasks((prev) => [newTask, ...prev]);
    pushActivity(
      "team",
      "Manager",
      newTask.title,
      `Assigned to ${newTask.assignee}`
    );
  };

  const handleSubmitWork = (taskId, submissionData) => {
    const today = todayLabel();
    const targetTask = tasks.find((t) => t.id === taskId);
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (
          t.status === TASK_STATUS.SUBMITTED ||
          t.status === TASK_STATUS.IN_REVIEW ||
          t.status === TASK_STATUS.COMPLETED
        ) {
          return t;
        }
        return {
          ...t,
          status: TASK_STATUS.SUBMITTED,
          lastUpdated: today,
          submission: {
            ...submissionData,
            submittedAt: today,
          },
        };
      })
    );
    if (targetTask) {
      pushActivity(
        "submitted",
        targetTask.assignee,
        targetTask.title,
        "Submitted work for manager review"
      );
    }
  };

  const handleOpenReview = (taskId) => {
    const today = todayLabel();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId && t.status === TASK_STATUS.SUBMITTED
          ? { ...t, status: TASK_STATUS.IN_REVIEW, lastUpdated: today }
          : t
      )
    );
  };

  const handleApproveTask = (taskId, feedback) => {
    const today = todayLabel();
    const targetTask = tasks.find((t) => t.id === taskId);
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
    if (targetTask) {
      pushActivity(
        "approved",
        "Manager",
        targetTask.title,
        `Approved submission by ${targetTask.assignee}`
      );
    }
  };

  const handleRequestChanges = (taskId, feedback) => {
    const today = todayLabel();
    const targetTask = tasks.find((t) => t.id === taskId);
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
    if (targetTask) {
      pushActivity(
        "changes",
        "Manager",
        targetTask.title,
        `Requested changes for ${targetTask.assignee}`
      );
    }
  };

  // Manager Team handlers
  const handleAddTeamMember = (employeeId) => {
    const emp = employees.find((e) => e.id === employeeId);
    setEmployees((prev) =>
      prev.map((e) =>
        e.id === employeeId ? { ...e, managerId: "MGR-DEFAULT" } : e
      )
    );
    if (emp) {
      pushActivity(
        "team",
        "Manager",
        emp.name,
        `Added ${emp.designation} to the team`
      );
    }
  };

  const handleRemoveTeamMember = (employeeId) => {
    const emp = employees.find((e) => e.id === employeeId);
    setEmployees((prev) =>
      prev.map((e) => (e.id === employeeId ? { ...e, managerId: null } : e))
    );
    if (emp) {
      pushActivity(
        "team",
        "Manager",
        emp.name,
        "Unassigned from team (account preserved)"
      );
    }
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
      pushActivity("team", user?.role || "Admin", newProj.name, "Created project");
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
        onLogin={handleAuthSuccess}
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
        onRegister={handleAuthSuccess}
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
