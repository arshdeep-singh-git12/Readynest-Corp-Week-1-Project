import { useState } from "react";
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
  onCreateTeam,
  onUpdateTeam,
  onSaveProject,
  onLogout,
  theme,
  onToggleTheme,
}) {
  const roleConfig = ROLE_CONFIG[user.role] || ROLE_CONFIG.Employee;
  const [activeNav, setActiveNav] = useState(roleConfig.navItems[0].label);
  const [activeProject, setActiveProject] = useState("ALL");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const notify = (message, type = "success") => {
    setToast({ message, type });
  };

  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [submitModalTaskId, setSubmitModalTaskId] = useState(null);
  const [reviewTaskId, setReviewTaskId] = useState(null);
  const [createTaskProject, setCreateTaskProject] = useState(null); // null | string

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

            {roleConfig.actionLabel && activeNav === "Overview" && (
              <button
                type="button"
                className="primary-dark-btn"
                onClick={handleTopAction}
              >
                {roleConfig.actionLabel}
              </button>
            )}
          </div>

          {activeNav === "Profile & Settings" ? (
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
              onAddUser={(data) => {
                onAddUser(data);
                notify("User created successfully.");
              }}
              onUpdateUser={(id, updates) => {
                onUpdateUser(id, updates);
                notify("User updated.");
              }}
              onToggleUserStatus={(id) => {
                onToggleUserStatus(id);
                notify("User status updated.", "info");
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
            />
          ) : user.role === "Manager" && activeNav === "Pending Reviews" ? (
            <ManagerPendingReviews
              tasks={visibleTasks}
              onViewSubmission={handleManagerViewSubmission}
            />
          ) : user.role === "Manager" && activeNav === "Review History" ? (
            <ManagerReviewHistory tasks={visibleTasks} />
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
