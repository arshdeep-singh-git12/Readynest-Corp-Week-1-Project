import { useEffect, useState } from "react";
import Sidebar from "../components/sidebar";
import KanbanBoard from "../components/kanbanBoard";
import TaskDetails from "../components/TaskDetails";
import SubmitWorkModal from "../components/SubmitWorkModal";
import ProfileSettings from "../components/ProfileSettings";
import Toast from "../components/Toast";
import Avatar from "../components/Avatar";
import {
  EmployeeMyTasks,
  EmployeeSubmissionHistory,
  EmployeeTeam,
} from "../components/EmployeeViews";
import {
  ManagerPendingReviews,
  ManagerReviewDetail,
  ManagerReviewHistory,
} from "../components/ManagerViews";
import ManagerTeam from "../components/ManagerTeam";
import {
  CreateTaskModal,
  ManagerProjectsView,
  ManagerQueriesView,
  ManagerReportsView,
} from "../components/ManagerProjectsReports";
import {
  AdminProjectsView,
  AdminReportsView,
  AdminTeamsView,
  AdminUsersView,
} from "../components/AdminViews";
import { ROLE_CONFIG, TASK_STATUS } from "../data/tasks";
import "./dashboard.css";

export default function Dashboard({
  user,
  tasks,
  employees,
  users,
  teams,
  projects,
  activities,
  notifications = [],
  queries = [],
  onMarkNotificationsRead,
  onUpdateProfile,
  onStartWork,
  onCreateTask,
  onSubmitWork,
  onOpenReview,
  onApproveTask,
  onRequestChanges,
  onAddTeamMember,
  onRemoveTeamMember,
  onAddUser,
  onUpdateUser,
  onToggleUserStatus,
  onResetUserPassword,
  onCreateTeam,
  onUpdateTeam,
  onSaveProject,
  onCompleteProject,
  onReplyQuery,
  onSyncWorkspace,
  onLogout,
  theme,
  onToggleTheme,
}) {
  const roleConfig = ROLE_CONFIG[user.role] || ROLE_CONFIG.Employee;
  const navStorageKey = `worksphere_nav_${user.role}`;
  const projectStorageKey = `worksphere_project_${user.role}`;
  const selectedTaskStorageKey = `worksphere_selected_task_${user.role}`;
  const reviewTaskStorageKey = `worksphere_review_task_${user.role}`;
  const activityFilterStorageKey = `worksphere_activity_filter_${user.role}`;

  const readSession = (key, fallback) => {
    try {
      const val = sessionStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  };

  const readSessionId = (key) => {
    try {
      const val = sessionStorage.getItem(key);
      if (!val) return null;
      const num = Number(val);
      return Number.isNaN(num) ? val : num;
    } catch {
      return null;
    }
  };

  const [activeNav, setActiveNav] = useState(() => {
    const saved = readSession(navStorageKey, "");
    if (saved && roleConfig.navItems.some((item) => item.label === saved)) {
      return saved;
    }
    return roleConfig.navItems[0].label;
  });
  const [activeProject, setActiveProject] = useState(() =>
    readSession(projectStorageKey, "ALL")
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const notify = (message, type = "success") => {
    setToast({ message, type });
  };

  const [selectedTaskId, setSelectedTaskId] = useState(() =>
    readSessionId(selectedTaskStorageKey)
  );
  const [submitModalTaskId, setSubmitModalTaskId] = useState(null);
  const [reviewTaskId, setReviewTaskId] = useState(() =>
    readSessionId(reviewTaskStorageKey)
  );
  const [createTaskProject, setCreateTaskProject] = useState(null);
  const [activityFilter, setActivityFilter] = useState(() =>
    readSession(activityFilterStorageKey, "ALL")
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(navStorageKey, activeNav);
      sessionStorage.setItem(projectStorageKey, activeProject);
      sessionStorage.setItem(activityFilterStorageKey, activityFilter);
      if (selectedTaskId != null) {
        sessionStorage.setItem(selectedTaskStorageKey, String(selectedTaskId));
      } else {
        sessionStorage.removeItem(selectedTaskStorageKey);
      }
      if (reviewTaskId != null) {
        sessionStorage.setItem(reviewTaskStorageKey, String(reviewTaskId));
      } else {
        sessionStorage.removeItem(reviewTaskStorageKey);
      }
    } catch {
      // Ignore storage errors
    }
  }, [
    activeNav,
    activeProject,
    activityFilter,
    selectedTaskId,
    reviewTaskId,
    navStorageKey,
    projectStorageKey,
    activityFilterStorageKey,
    selectedTaskStorageKey,
    reviewTaskStorageKey,
  ]);

  const isDark = theme === "dark";

  // Scope projects & tasks by role
  const scopedProjects =
    user.role === "Manager"
      ? projects.filter(
          (p) =>
            p.managerId === user.id ||
            p.manager?.toLowerCase() === user.name?.toLowerCase()
        )
      : projects;

  const managerProjectNames = new Set(scopedProjects.map((p) => p.name));

  const roleTasks =
    user.role === "Employee"
      ? tasks.filter(
          (t) =>
            t.assigneeId === user.id ||
            t.assigneeEmail?.toLowerCase() === user.email?.toLowerCase()
        )
      : user.role === "Manager"
      ? tasks.filter(
          (t) =>
            t.managerId === user.id ||
            t.managerEmail?.toLowerCase() === user.email?.toLowerCase() ||
            managerProjectNames.has(t.project)
        )
      : tasks;

  const pendingReviewsCount = roleTasks.filter(
    (t) =>
      t.status === TASK_STATUS.SUBMITTED || t.status === TASK_STATUS.IN_REVIEW
  ).length;

  const projectTasks =
    activeProject === "ALL"
      ? roleTasks
      : roleTasks.filter((t) => t.project === activeProject);

  const visibleTasks = search.trim()
    ? projectTasks.filter(
        (t) =>
          t.title.toLowerCase().includes(search.toLowerCase()) ||
          t.project.toLowerCase().includes(search.toLowerCase()) ||
          t.assignee.toLowerCase().includes(search.toLowerCase())
      )
    : projectTasks;

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;
  const submitModalTask =
    tasks.find((t) => t.id === submitModalTaskId) || null;
  const reviewTask = tasks.find((t) => t.id === reviewTaskId) || null;

  const handleNavChange = (label) => {
    setActiveNav(label);
    try {
      sessionStorage.setItem(navStorageKey, label);
    } catch {
      // Ignore storage errors
    }
    setSelectedTaskId(null);
    setReviewTaskId(null);
    setShowNotifications(false);
  };

  const handleEmployeeSubmit = (taskId, payload) => {
    onSubmitWork(taskId, payload);
    setSubmitModalTaskId(null);
    notify("Work submitted for review! Status updated to Submitted.");
  };

  const handleManagerViewSubmission = (taskId) => {
    onOpenReview(taskId);
    setReviewTaskId(taskId);
  };

  const handleManagerApprove = (taskId, feedback) => {
    onApproveTask(taskId, feedback);
    setReviewTaskId(null);
    notify("Submission approved! Task status updated to Completed.");
  };

  const handleManagerRequestChanges = (taskId, feedback) => {
    onRequestChanges(taskId, feedback);
    setReviewTaskId(null);
    notify("Changes requested. Feedback is now visible to the Employee.", "info");
  };

  const computedStats =
    user.role === "Admin"
      ? [
          { label: "Total Users", value: String(users.length), accent: "blue" },
          { label: "Total Projects", value: String(projects.length), accent: "teal" },
          { label: "Teams", value: String(teams.length), accent: "slate" },
          { label: "Total Tasks", value: String(tasks.length), accent: "emerald" },
        ]
      : user.role === "Manager"
      ? [
          { label: "Active Projects", value: String(scopedProjects.length), accent: "blue" },
          { label: "Team Tasks", value: String(roleTasks.length), accent: "slate" },
          { label: "Pending Reviews", value: String(pendingReviewsCount), accent: "teal" },
          {
            label: "Completed",
            value: String(
              roleTasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length
            ),
            accent: "emerald",
          },
        ]
      : [
          { label: "My Tasks", value: String(roleTasks.length), accent: "blue" },
          {
            label: "In Progress",
            value: String(
              roleTasks.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length
            ),
            accent: "teal",
          },
          {
            label: "Submitted",
            value: String(
              roleTasks.filter(
                (t) =>
                  t.status === TASK_STATUS.SUBMITTED ||
                  t.status === TASK_STATUS.IN_REVIEW
              ).length
            ),
            accent: "slate",
          },
          {
            label: "Completed",
            value: String(
              roleTasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length
            ),
            accent: "emerald",
          },
        ];

  const handleTopAction = () => {
    if (user.role === "Admin") {
      handleNavChange("Users & Roles");
    } else if (user.role === "Manager") {
      setCreateTaskProject(scopedProjects[0]?.name || "");
    }
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const openQueriesCount = queries.filter((q) => q.status === "OPEN").length;

  return (
    <div className="dashboard-shell" data-theme={theme}>
      <Sidebar
        navItems={roleConfig.navItems}
        activeNav={activeNav}
        onSelectNav={handleNavChange}
        projects={scopedProjects}
        activeProject={activeProject}
        onSelectProject={(projName) => {
          setActiveProject(projName);
          setSelectedTaskId(null);
          setReviewTaskId(null);
        }}
        user={user}
        pendingCount={pendingReviewsCount}
        unreadNotifCount={unreadNotifCount}
        openQueriesCount={openQueriesCount}
        onLogout={onLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              ☰
            </button>

            <div className="search-wrap">
              <span className="search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                className="workspace-search"
                placeholder="Search your workspace..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search workspace tasks"
              />
            </div>
          </div>

          <div className="topbar-right" style={{ position: "relative" }}>
            <div className="topbar-notif-wrap">
              <button
                type="button"
                className="icon-circle-btn bell-btn"
                onClick={() => {
                  const next = !showNotifications;
                  setShowNotifications(next);
                  if (next && onMarkNotificationsRead) {
                    onMarkNotificationsRead();
                  }
                }}
                aria-expanded={showNotifications}
                aria-label="Notifications"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {notifications.some((n) => !n.read) && (
                  <span className="bell-dot" aria-hidden="true" />
                )}
              </button>

              {showNotifications && (
                <div className="notif-popover" role="region" aria-label="Notifications">
                  <div className="notif-head">
                    <strong>Notifications</strong>
                    <button
                      type="button"
                      className="dash-notice-close"
                      onClick={() => setShowNotifications(false)}
                    >
                      ✕
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="ws-muted" style={{ margin: 0 }}>
                      You are all caught up.
                    </p>
                  ) : (
                    <ul className="notif-list">
                      {notifications.slice(0, 5).map((n) => (
                        <li key={n.id}>
                          <strong>{n.title}</strong>
                          <span>{n.detail}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-circle-btn"
              onClick={onToggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {isDark ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              title={`${user.email} · Profile & Settings`}
              onClick={() => handleNavChange("Profile & Settings")}
              style={{
                padding: 0,
                border: 0,
                background: "transparent",
                borderRadius: "50%",
                cursor: "pointer",
              }}
            >
              <Avatar user={user} size="md" />
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="workspace-header">
            <div>
              <span className="workspace-breadcrumb">
                {user.role} Portal / {activeNav}
                {activeProject !== "ALL" ? ` / ${activeProject}` : ""}
              </span>
              <h1 className="page-title">{activeNav}</h1>
              <p className="page-subtitle">{roleConfig.subtitle}</p>
            </div>

            {roleConfig.actionLabel && activeNav === "Dashboard" && (
              <button
                type="button"
                className="primary-dark-btn"
                onClick={handleTopAction}
              >
                {roleConfig.actionLabel}
              </button>
            )}
          </div>

          {activeNav === "Activity Log" ? (() => {
            const filters = [
              { id: "ALL", label: "All" },
              { id: "team", label: "Assignments & Teams" },
              { id: "submitted", label: "Submissions" },
              { id: "changes", label: "Rework Requested" },
              { id: "approved", label: "Approvals" },
            ];
            const filteredActivities = activities.filter((act) => {
              if (activityFilter !== "ALL" && act.type !== activityFilter) {
                return false;
              }
              if (search.trim()) {
                const q = search.toLowerCase();
                return (
                  (act.actor || "").toLowerCase().includes(q) ||
                  (act.target || "").toLowerCase().includes(q) ||
                  (act.detail || "").toLowerCase().includes(q)
                );
              }
              return true;
            });

            return (
              <section className="role-panel" aria-label="Activity Log">
                <div className="role-panel-header">
                  <div>
                    <h2>Activity Log</h2>
                    <p>
                      Complete timeline of task assignments, employee submissions, approvals, and rework requests.
                    </p>
                  </div>
                  <span className="count-pill">
                    {filteredActivities.length} {filteredActivities.length === 1 ? "entry" : "entries"}
                  </span>
                </div>

                <div className="ws-pill-group" role="group" aria-label="Filter activity log" style={{ marginBottom: "1rem" }}>
                  {filters.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`ws-filter-pill ${activityFilter === f.id ? "active" : ""}`}
                      onClick={() => setActivityFilter(f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filteredActivities.length === 0 ? (
                  <p className="ws-muted" style={{ margin: 0 }}>
                    No activity entries match this filter yet.
                  </p>
                ) : (
                  <ul className="activity-feed">
                    {filteredActivities.map((act) => (
                      <li key={act.id} className="activity-item">
                        <span
                          className={`activity-dot dot-${act.type}`}
                          aria-hidden="true"
                        />
                        <div className="activity-body">
                          <p>
                            <strong>{act.actor}</strong> · {act.target}
                          </p>
                          <span>
                            {act.detail} — <time>{act.timestamp}</time>
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })() : activeNav === "Notifications" ? (
            <section className="role-panel" aria-label="Notifications">
              <div className="role-panel-header">
                <div>
                  <h2>Notifications</h2>
                  <p>
                    {unreadNotifCount > 0
                      ? `${unreadNotifCount} unread update${unreadNotifCount === 1 ? "" : "s"}`
                      : "All notifications read"}
                  </p>
                </div>
                {unreadNotifCount > 0 && onMarkNotificationsRead && (
                  <button
                    type="button"
                    className="ws-btn-secondary"
                    onClick={onMarkNotificationsRead}
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="ws-muted" style={{ margin: 0 }}>
                  You are all caught up. New task assignments, submissions, and review updates will appear here.
                </p>
              ) : (
                <ul className="notif-page-list">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className={`notif-page-item ${n.read ? "" : "unread"}`}
                    >
                      <div className="notif-page-main">
                        <div className="notif-page-title-row">
                          {!n.read && (
                            <span className="notif-unread-dot" aria-label="Unread" />
                          )}
                          <strong>{n.title}</strong>
                        </div>
                        <p>{n.detail}</p>
                      </div>
                      {(n.createdAt || n.timestamp) && (
                        <span className="notif-page-time">
                          {n.createdAt || n.timestamp}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : activeNav === "Profile & Settings" ? (
            <ProfileSettings
              user={user}
              theme={theme}
              onToggleTheme={onToggleTheme}
              onUpdateProfile={(updates) => {
                onUpdateProfile(updates);
                notify("Profile updated.");
              }}
            />
          ) : user.role === "Admin" && activeNav === "Users & Roles" ? (
            <AdminUsersView
              users={users}
              onAddUser={async (data) => {
                try {
                  await onAddUser(data);
                  notify("User created successfully.");
                } catch (err) {
                  notify(err.message || "Could not create user.", "error");
                  throw err;
                }
              }}
              onUpdateUser={async (id, updates) => {
                try {
                  await onUpdateUser(id, updates);
                  notify("User updated.");
                } catch (err) {
                  notify(err.message || "Could not update user.", "error");
                  throw err;
                }
              }}
              onToggleUserStatus={(id) => {
                onToggleUserStatus(id);
                notify("User status updated.", "info");
              }}
              onResetUserPassword={async (id, newPassword, name) => {
                await onResetUserPassword(id, newPassword);
                notify(`Password updated for ${name}.`);
              }}
            />
          ) : user.role === "Admin" && activeNav === "Teams" ? (
            <AdminTeamsView
              teams={teams}
              users={users}
              onCreateTeam={(data) => {
                onCreateTeam(data);
                notify("Team created.");
              }}
              onUpdateTeam={(id, updates) => {
                onUpdateTeam(id, updates);
                notify("Team updated.", "info");
              }}
            />
          ) : user.role === "Admin" && activeNav === "All Projects" ? (
            <AdminProjectsView
              projects={scopedProjects}
              teams={teams}
              users={users}
              tasks={tasks}
              onSaveProject={(id, data) => {
                onSaveProject(id, data);
                notify(id ? "Project updated." : "Project created.");
              }}
            />
          ) : user.role === "Admin" && activeNav === "Reports" ? (
            <AdminReportsView tasks={tasks} activities={activities} />
          ) : user.role === "Employee" && selectedTask ? (
            <TaskDetails
              task={selectedTask}
              onBack={() => setSelectedTaskId(null)}
              onStartWork={(id) => {
                onStartWork(id);
                notify("Task moved to In Progress.");
              }}
              onOpenSubmitModal={() => setSubmitModalTaskId(selectedTask.id)}
              onQuerySent={() => {
                notify("Query sent to your manager.");
                onSyncWorkspace?.();
              }}
            />
          ) : user.role === "Employee" && activeNav === "My Tasks" ? (
            <EmployeeMyTasks
              tasks={visibleTasks}
              onSelectTask={setSelectedTaskId}
            />
          ) : user.role === "Employee" &&
            activeNav === "Submission History" ? (
            <EmployeeSubmissionHistory
              tasks={visibleTasks}
              onSelectTask={setSelectedTaskId}
            />
          ) : user.role === "Employee" && activeNav === "Team" ? (
            <EmployeeTeam employees={employees} user={user} users={users} />
          ) : user.role === "Manager" && reviewTask ? (
            <ManagerReviewDetail
              task={reviewTask}
              onBack={() => setReviewTaskId(null)}
              onApprove={handleManagerApprove}
              onRequestChanges={handleManagerRequestChanges}
            />
          ) : user.role === "Manager" && activeNav === "Projects" ? (
            <ManagerProjectsView
              projects={scopedProjects}
              tasks={roleTasks}
              onOpenCreateTask={(projName) =>
                setCreateTaskProject(projName || scopedProjects[0]?.name || "")
              }
              onCompleteProject={async (projId, payload) => {
                try {
                  await onCompleteProject(projId, payload);
                  notify("Project submitted as Completed and Admin has been notified.");
                } catch (err) {
                  notify(err.message || "Could not complete project.", "error");
                }
              }}
            />
          ) : user.role === "Manager" && activeNav === "Pending Reviews" ? (
            <ManagerPendingReviews
              tasks={visibleTasks}
              onViewSubmission={handleManagerViewSubmission}
            />
          ) : user.role === "Manager" && activeNav === "Review History" ? (
            <ManagerReviewHistory tasks={visibleTasks} />
          ) : user.role === "Manager" && activeNav === "Queries" ? (
            <ManagerQueriesView
              queries={queries}
              projects={scopedProjects}
              onReply={async (id, reply) => {
                await onReplyQuery(id, reply);
                notify("Reply sent to employee.");
              }}
            />
          ) : user.role === "Manager" && activeNav === "Team" ? (
            <ManagerTeam
              employees={employees}
              tasks={roleTasks}
              activities={activities}
              managerId={user.id}
              onAddMember={(id) => {
                onAddTeamMember(id);
                notify("Employee added to your team.");
              }}
              onRemoveMember={(id) => {
                onRemoveTeamMember(id);
                notify("Employee removed from your team (account preserved).", "info");
              }}
            />
          ) : user.role === "Manager" && activeNav === "Reports" ? (
            <ManagerReportsView
              tasks={roleTasks}
              employees={employees}
              managerId={user.id}
            />
          ) : (
            <>
              <section className="stats-grid" aria-label="Workspace summary">
                {computedStats.map((stat) => (
                  <div
                    key={stat.label}
                    className={`dash-stat-card card-accent-${stat.accent}`}
                  >
                    <span className="dash-stat-label">{stat.label}</span>
                    <strong className={`dash-stat-value accent-${stat.accent}`}>
                      {stat.value}
                    </strong>
                  </div>
                ))}
              </section>

              {(user.role === "Employee" || user.role === "Manager") && (() => {
                const STATUS_WEIGHT = {
                  [TASK_STATUS.TODO]: 0,
                  [TASK_STATUS.CHANGES_REQUESTED]: 20,
                  [TASK_STATUS.IN_PROGRESS]: 40,
                  [TASK_STATUS.SUBMITTED]: 75,
                  [TASK_STATUS.IN_REVIEW]: 80,
                  [TASK_STATUS.COMPLETED]: 100,
                };
                const total = roleTasks.length;
                const progressPct =
                  total === 0
                    ? 0
                    : Math.round(
                        roleTasks.reduce(
                          (sum, t) => sum + (STATUS_WEIGHT[t.status] ?? 0),
                          0
                        ) / total
                      );
                const reworkCount = roleTasks.filter(
                  (t) => t.status === TASK_STATUS.CHANGES_REQUESTED
                ).length;
                const inProgressCount = roleTasks.filter(
                  (t) => t.status === TASK_STATUS.IN_PROGRESS
                ).length;
                const submittedCount = roleTasks.filter(
                  (t) =>
                    t.status === TASK_STATUS.SUBMITTED ||
                    t.status === TASK_STATUS.IN_REVIEW
                ).length;
                const completedCount = roleTasks.filter(
                  (t) => t.status === TASK_STATUS.COMPLETED
                ).length;

                return (
                  <section className="emp-progress-card" aria-label="Work progress">
                    <div className="emp-progress-head">
                      <div>
                        <span className="emp-progress-title">
                          {user.role === "Manager"
                            ? "Team & Project Work Progress"
                            : "Overall Work Progress"}
                        </span>
                        <p className="emp-progress-sub">
                          {user.role === "Manager"
                            ? "Tracks overall progress across your assigned projects and team tasks."
                            : "Updates as you start tasks, submit deliverables, or address manager rework requests."}
                        </p>
                      </div>
                      <strong className="emp-progress-pct">{progressPct}%</strong>
                    </div>

                    <div
                      className="emp-progress-track"
                      role="progressbar"
                      aria-valuenow={progressPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Overall work progress ${progressPct}%`}
                    >
                      <div
                        className={`emp-progress-fill ${reworkCount > 0 ? "has-rework" : ""}`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="emp-progress-meta">
                      <span>{inProgressCount} In Progress</span>
                      <span>{submittedCount} Submitted / In Review</span>
                      <span>{completedCount} Completed</span>
                      {reworkCount > 0 && (
                        <span className="emp-rework-note">
                          {reworkCount} Rework Requested (reduces progress)
                        </span>
                      )}
                    </div>
                  </section>
                );
              })()}

              {user.role === "Admin" && (
                <AdminReportsView tasks={tasks} activities={activities} />
              )}

              {user.role === "Employee" ? (
                <EmployeeMyTasks
                  tasks={visibleTasks}
                  onSelectTask={setSelectedTaskId}
                />
              ) : (
                <KanbanBoard
                  tasks={visibleTasks}
                  onTaskClick={
                    user.role === "Manager"
                      ? (t) => {
                          if (
                            t.status === TASK_STATUS.SUBMITTED ||
                            t.status === TASK_STATUS.IN_REVIEW
                          ) {
                            handleManagerViewSubmission(t.id);
                          }
                        }
                      : undefined
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      {submitModalTask && (
        <SubmitWorkModal
          task={submitModalTask}
          onSubmit={handleEmployeeSubmit}
          onClose={() => setSubmitModalTaskId(null)}
        />
      )}

      {createTaskProject !== null && (
        <CreateTaskModal
          projects={scopedProjects}
          employees={employees.filter(
            (e) => e.managerId === user.id && e.status === "Active"
          )}
          defaultProject={createTaskProject}
          onClose={() => setCreateTaskProject(null)}
          onCreate={(data) => {
            onCreateTask(data);
            setCreateTaskProject(null);
            notify(`Task assigned to ${data.assignee}.`);
          }}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
