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
const VIEW_KEY = "worksphere_view_v1";
const USER_CACHE_KEY = "worksphere_user_v1";
const WORKSPACE_CACHE_KEY = "worksphere_workspace_v1";

function readCachedUser() {
  if (!getToken()) return null;
  try {
    const raw = sessionStorage.getItem(USER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readCachedWorkspace(userId) {
  if (!userId || !getToken()) return null;
  try {
    const raw = sessionStorage.getItem(WORKSPACE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.userId === userId ? parsed : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(() => readCachedUser());
  const [view, setView] = useState(() => {
    if (readCachedUser()) return "dashboard";
    try {
      const saved = sessionStorage.getItem(VIEW_KEY);
      if (saved === "login" || saved === "register" || saved === "landing") {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return "landing";
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const [initialCache] = useState(() => {
    const cachedUser = readCachedUser();
    return readCachedWorkspace(cachedUser?.id) || {};
  });

  const [tasks, setTasks] = useState(() => initialCache.tasks || []);
  const [employees, setEmployees] = useState(() => initialCache.employees || []);
  const [activities, setActivities] = useState(() => initialCache.activities || []);
  const [notifications, setNotifications] = useState(() => initialCache.notifications || []);
  const [users, setUsers] = useState(() => initialCache.users || []);
  const [teams, setTeams] = useState(() => initialCache.teams || []);
  const [projects, setProjects] = useState(() => initialCache.projects || []);
  const [queries, setQueries] = useState(() => initialCache.queries || []);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      if (user) {
        sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
        sessionStorage.setItem(
          WORKSPACE_CACHE_KEY,
          JSON.stringify({
            userId: user.id,
            tasks,
            employees,
            activities,
            notifications,
            users,
            teams,
            projects,
            queries,
          })
        );
      } else {
        sessionStorage.removeItem(USER_CACHE_KEY);
        sessionStorage.removeItem(WORKSPACE_CACHE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user, tasks, employees, activities, notifications, users, teams, projects, queries]);

  useEffect(() => {
    try {
      sessionStorage.setItem(VIEW_KEY, view);
      const targetHash = view === "landing" ? "#/" : `#/${view}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    } catch {
      // Ignore storage errors
    }
  }, [view]);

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
      const [pList, taskList, empList, actList, notifList, queryList] = await Promise.all([
        managerApi.getProjects(),
        managerApi.getTasks(),
        managerApi.getTeam(),
        managerApi.getActivities(),
        notifPromise,
        managerApi.getQueries().catch(() => []),
      ]);
      setProjects(pList);
      setTasks(taskList);
      setEmployees(empList);
      setActivities(actList);
      setNotifications(notifList);
      setQueries(queryList);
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

  // Restore existing JWT session on reload & refresh data in background
  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let active = true;
    authApi
      .me()
      .then(async (currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setView("dashboard");
        await loadWorkspaceForUser(currentUser);
      })
      .catch(() => {
        setToken(null);
        if (active) {
          setUser(null);
          setView("login");
        }
      });
    return () => {
      active = false;
    };
  }, [loadWorkspaceForUser]);

  const toggleTheme = () => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };

  // Keep workspace tasks, notifications, and activity logs in sync across tabs
  useEffect(() => {
    if (view !== "dashboard" || !user) return;
    const sync = () => {
      loadWorkspaceForUser(user).catch(() => {});
    };
    const intervalId = setInterval(sync, 15000);
    window.addEventListener("focus", sync);
    let channel;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("worksphere_sync_v1");
      channel.onmessage = sync;
    }
    return () => {
      clearInterval(intervalId);
      window.removeEventListener("focus", sync);
      if (channel) channel.close();
    };
  }, [view, user, loadWorkspaceForUser]);

  const broadcastSync = () => {
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("worksphere_sync_v1");
        ch.postMessage("refresh");
        ch.close();
      }
    } catch {
      // Ignore BroadcastChannel errors
    }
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
    try {
      Object.keys(sessionStorage).forEach((k) => {
        if (k.startsWith("worksphere_")) {
          sessionStorage.removeItem(k);
        }
      });
    } catch {
      // Ignore storage errors
    }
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
    broadcastSync();
  };

  const handleCreateTask = async (data) => {
    const created = await managerApi.createTask(data);
    setTasks((prev) => [created, ...prev]);
    await refreshActivities();
    broadcastSync();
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
    broadcastSync();
  };

  const handleOpenReview = async (taskId) => {
    const updated = await managerApi.openReview(taskId);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    broadcastSync();
  };

  const handleApproveTask = async (taskId, feedback) => {
    const updated = await managerApi.approveTask(taskId, feedback);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    await refreshActivities();
    broadcastSync();
  };

  const handleRequestChanges = async (taskId, feedback) => {
    const updated = await managerApi.requestChanges(taskId, feedback);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    await refreshActivities();
    broadcastSync();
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
    setTeams(await adminApi.getTeams());
    await refreshActivities();
    broadcastSync();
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
    setTeams(await adminApi.getTeams());
    broadcastSync();
  };

  const handleToggleUserStatus = async (userId) => {
    const updated = await adminApi.toggleUserStatus(userId);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  };

  const handleResetUserPassword = async (userId, newPassword) => {
    await adminApi.resetUserPassword(userId, newPassword);
    await refreshActivities();
    broadcastSync();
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
    broadcastSync();
  };

  const handleCompleteProject = async (projId, payload) => {
    const updated = await managerApi.completeProject(projId, payload);
    setProjects((prev) => prev.map((p) => (p.id === projId ? updated : p)));
    await refreshActivities();
    broadcastSync();
  };

  const handleReplyQuery = async (queryId, reply) => {
    const updated = await managerApi.replyQuery(queryId, reply);
    setQueries((prev) => prev.map((q) => (q.id === queryId ? updated : q)));
    await refreshActivities();
    broadcastSync();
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
        queries={queries}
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
        onResetUserPassword={handleResetUserPassword}
        onCreateTeam={handleCreateTeam}
        onUpdateTeam={handleUpdateTeam}
        onSaveProject={handleSaveProject}
        onCompleteProject={handleCompleteProject}
        onReplyQuery={handleReplyQuery}
        onSyncWorkspace={broadcastSync}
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
