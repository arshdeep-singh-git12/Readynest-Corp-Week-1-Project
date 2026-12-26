import { useCallback, useEffect, useState } from "react";
import Landing from "./pages/landing";
import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/dashboard";
import {
  adminApi,
  authApi,
  employeeApi,
  getToken,
  managerApi,
  notificationsApi,
  setToken,
} from "./services/api";

const THEME_KEY = "worksphere_theme_v1";

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("landing");
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const loadWorkspaceForUser = useCallback(async (authUser) => {
    if (!authUser) return;
    const notifPromise = notificationsApi.list().catch(() => []);
    if (authUser.role === "Admin") {
      const [uList, tList, pList, taskList, actList, notifList] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getTeams(),
        adminApi.getProjects(),
        adminApi.getTasks(),
        adminApi.getActivities(),
        notifPromise,
      ]);
      setUsers(uList);
      setTeams(tList);
      setProjects(pList);
      setTasks(taskList);
      setActivities(actList);
      setNotifications(notifList);
    } else if (authUser.role === "Manager") {
      const [pList, taskList, empList, actList, notifList] = await Promise.all([
        managerApi.getProjects(),
        managerApi.getTasks(),
        managerApi.getTeam(),
        managerApi.getActivities(),
        notifPromise,
      ]);
      setProjects(pList);
      setTasks(taskList);
      setEmployees(empList);
      setActivities(actList);
      setNotifications(notifList);
    } else {
      const [taskList, teamList, actList, notifList] = await Promise.all([
        employeeApi.getTasks(),
        employeeApi.getTeam(),
        employeeApi.getActivities(),
        notifPromise,
      ]);
      setTasks(taskList);
      setEmployees(teamList);
      setActivities(actList);
      setNotifications(notifList);
      const uniqueNames = [...new Set(taskList.map((t) => t.project))];
      setProjects(uniqueNames.map((name, i) => ({ id: i + 1, name })));
    }
  }, []);

  // Restore existing JWT session on reload
  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let active = true;
    authApi
      .me()
      .then(async (currentUser) => {
        if (!active) return;
        await loadWorkspaceForUser(currentUser);
        if (!active) return;
        setUser(currentUser);
        setView("dashboard");
      })
      .catch(() => {
        setToken(null);
      });
    return () => {
      active = false;
    };
  }, [loadWorkspaceForUser]);

  // Keep tasks & notifications synced across tabs on window focus / interval
  useEffect(() => {
    if (!user) return undefined;
    const sync = () => {
      loadWorkspaceForUser(user).catch(() => {});
    };
    window.addEventListener("focus", sync);
    const interval = setInterval(sync, 15000);
    return () => {
      window.removeEventListener("focus", sync);
      clearInterval(interval);
    };
  }, [user, loadWorkspaceForUser]);

  const toggleTheme = () => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };

  const handleLogin = async ({ email, password }) => {
    try {
      const res = await authApi.login(email, password);
      setToken(res.token);
      await loadWorkspaceForUser(res.user);
      setUser(res.user);
      setView("dashboard");
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || "Sign in failed." };
    }
  };

  const handleRegister = async ({ name, email, password }) => {
    try {
      const res = await authApi.register(name, email, password);
      setToken(res.token);
      await loadWorkspaceForUser(res.user);
      setUser(res.user);
      setView("dashboard");
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || "Registration failed." };
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setTasks([]);
    setEmployees([]);
    setUsers([]);
    setTeams([]);
    setProjects([]);
    setActivities([]);
    setView("landing");
  };

  const handleUpdateProfile = async ({ name, email, avatarUrl }) => {
    const updated = await authApi.updateProfile(name, email, avatarUrl);
    setUser(updated);
  };

  const refreshActivities = async () => {
    if (!user) return;
    if (user.role === "Admin") setActivities(await adminApi.getActivities());
    else if (user.role === "Manager") setActivities(await managerApi.getActivities());
    else setActivities(await employeeApi.getActivities());
  };

  // Task workflow handlers
  const handleStartWork = async (taskId) => {
    const updated = await employeeApi.startTask(taskId);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
  };

  const handleCreateTask = async (data) => {
    const created = await managerApi.createTask(data);
    setTasks((prev) => [created, ...prev]);
    await refreshActivities();
  };

  const handleSubmitWork = async (taskId, submissionData) => {
    const payload = {
      workDescription: submissionData.workDescription,
      githubUrl: submissionData.githubUrl,
      liveUrl: submissionData.liveUrl,
      comments: submissionData.comments,
      files: (submissionData.files || []).map(({ name, size, type, url }) => ({
        name,
        size,
        type,
        url,
      })),
    };
    const updated = await employeeApi.submitWork(taskId, payload);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    await refreshActivities();
  };

  const handleOpenReview = async (taskId) => {
    const updated = await managerApi.openReview(taskId);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
  };

  const handleApproveTask = async (taskId, feedback) => {
    const updated = await managerApi.approveTask(taskId, feedback);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    await refreshActivities();
  };

  const handleRequestChanges = async (taskId, feedback) => {
    const updated = await managerApi.requestChanges(taskId, feedback);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    await refreshActivities();
  };

  // Manager Team handlers
  const handleAddTeamMember = async (employeeId) => {
    const updated = await managerApi.addTeamMember(employeeId);
    setEmployees((prev) => prev.map((e) => (e.id === employeeId ? updated : e)));
    await refreshActivities();
  };

  const handleRemoveTeamMember = async (employeeId) => {
    const updated = await managerApi.removeTeamMember(employeeId);
    setEmployees((prev) => prev.map((e) => (e.id === employeeId ? updated : e)));
    await refreshActivities();
  };

  // Admin handlers
  const handleAddUser = async (data) => {
    const created = await adminApi.createUser(data);
    setUsers((prev) => [created, ...prev]);
    await refreshActivities();
  };

  const handleUpdateUser = async (userId, updates) => {
    const current = users.find((u) => u.id === userId);
    const updated = await adminApi.updateUser(userId, {
      name: updates.name ?? current.name,
      email: updates.email ?? current.email,
      role: updates.role ?? current.role,
      team: updates.team ?? current.team,
      designation: updates.designation ?? current.designation,
    });
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  };

  const handleToggleUserStatus = async (userId) => {
    const updated = await adminApi.toggleUserStatus(userId);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  };

  const handleCreateTeam = async (data) => {
    const created = await adminApi.createTeam(data);
    setTeams((prev) => [...prev, created]);
    await refreshActivities();
  };

  const handleUpdateTeam = async (teamId, updates) => {
    const current = teams.find((t) => t.id === teamId);
    const updated = await adminApi.updateTeam(teamId, {
      name: updates.name ?? current.name,
      focus: updates.focus ?? current.focus,
      manager: updates.manager ?? current.manager,
      members: updates.members ?? current.members,
    });
    setTeams((prev) => prev.map((t) => (t.id === teamId ? updated : t)));
  };

  const handleSaveProject = async (projId, data) => {
    if (projId) {
      const updated = await adminApi.updateProject(projId, data);
      setProjects((prev) => prev.map((p) => (p.id === projId ? updated : p)));
    } else {
      const created = await adminApi.createProject(data);
      setProjects((prev) => [...prev, created]);
      await refreshActivities();
    }
  };

  const handleMarkNotificationsRead = async () => {
    await notificationsApi.markAllRead().catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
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
        notifications={notifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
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
