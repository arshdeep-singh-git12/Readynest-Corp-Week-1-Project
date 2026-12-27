import { useState } from "react";
import {
  formatDateLabel,
  STATUS_META,
  TASK_STATUS,
  todayISO,
} from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

export function AdminUsersView({
  users,
  onAddUser,
  onUpdateUser,
  onToggleUserStatus,
  onResetUserPassword,
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [modalUser, setModalUser] = useState(null); // null | "new" | userObj
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);

  const filtered = users.filter((u) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <section className="ws-section" aria-label="User management">
      <div className="ws-pill-toolbar">
        <div className="ws-pill-group">
          <span className="ws-pill-label">Role:</span>
          {["ALL", "Admin", "Manager", "Employee"].map((r) => (
            <button
              key={r}
              type="button"
              className={`ws-filter-pill ${roleFilter === r ? "active" : ""}`}
              onClick={() => setRoleFilter(r)}
            >
              {r === "ALL" ? "All" : r}
            </button>
          ))}
        </div>

        <div className="ws-pill-group">
          <input
            type="search"
            className="team-search-input"
            style={{ maxWidth: "240px" }}
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search users"
          />
          <button
            type="button"
            className="primary-dark-btn ws-btn-sm"
            onClick={() => setModalUser("new")}
          >
            + Add User
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ws-empty-state">
          No users match your search or role filter.
        </div>
      ) : (
        <div className="ws-table-wrap">
          <table className="ws-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Team</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      aria-label={`Role for ${u.name}`}
                      className="task-status-mini"
                      value={u.role}
                      disabled={u.email?.toLowerCase() === "admin@worksphere.io"}
                      title={
                        u.email?.toLowerCase() === "admin@worksphere.io"
                          ? "Primary Admin role cannot be changed"
                          : undefined
                      }
                      onChange={(e) =>
                        onUpdateUser(u.id, { role: e.target.value })
                      }
                    >
                      <option value="Admin">Admin</option>
                      <option value="Manager">Manager</option>
                      <option value="Employee">Employee</option>
                    </select>
                  </td>
                  <td>{u.team}</td>
                  <td>
                    <span
                      className={`emp-status-pill ${
                        u.status === "Active" ? "is-active" : "is-leave"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td>
                    <div className="ws-file-actions">
                      <button
                        type="button"
                        className="ws-file-btn"
                        onClick={() => setModalUser(u)}
                      >
                        Edit
                      </button>
                      {u.role !== "Admin" && onResetUserPassword && (
                        <button
                          type="button"
                          className="ws-file-btn"
                          onClick={() => setResetTarget(u)}
                        >
                          Reset Password
                        </button>
                      )}
                      <button
                        type="button"
                        className="ws-file-btn"
                        disabled={u.email?.toLowerCase() === "admin@worksphere.io"}
                        title={
                          u.email?.toLowerCase() === "admin@worksphere.io"
                            ? "Primary Admin account cannot be deactivated"
                            : undefined
                        }
                        onClick={() => {
                          if (u.status === "Active") {
                            setConfirmDeactivate(u);
                          } else {
                            onToggleUserStatus(u.id);
                          }
                        }}
                      >
                        {u.status === "Active" ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirmDeactivate && (
        <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
          <div className="ws-modal ws-modal-sm">
            <header className="ws-modal-header">
              <h2>Deactivate User?</h2>
              <button
                type="button"
                className="ws-modal-close"
                onClick={() => setConfirmDeactivate(null)}
              >
                ✕
              </button>
            </header>
            <p className="ws-detail-desc">
              Deactivate <strong>{confirmDeactivate.name}</strong>? They will not
              be able to sign in until reactivated.
            </p>
            <div className="ws-modal-actions">
              <button
                type="button"
                className="ws-btn-secondary"
                onClick={() => setConfirmDeactivate(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ws-btn-danger"
                onClick={() => {
                  onToggleUserStatus(confirmDeactivate.id);
                  setConfirmDeactivate(null);
                }}
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

      {modalUser && (
        <UserFormModal
          initial={modalUser === "new" ? null : modalUser}
          onClose={() => setModalUser(null)}
          onSave={async (data) => {
            try {
              if (modalUser === "new") {
                await onAddUser(data);
              } else {
                await onUpdateUser(modalUser.id, data);
              }
              setModalUser(null);
            } catch {
              // Error toast is displayed by dashboard handler
            }
          }}
        />
      )}

      {resetTarget && (
        <ResetPasswordModal
          user={resetTarget}
          onClose={() => setResetTarget(null)}
          onSubmit={async (newPassword) => {
            await onResetUserPassword(resetTarget.id, newPassword, resetTarget.name);
            setResetTarget(null);
          }}
        />
      )}
    </section>
  );
}

function ResetPasswordModal({ user, onClose, onSubmit }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSubmit(newPassword);
    } catch (err) {
      setError(err.message || "Could not reset password.");
      setSaving(false);
    }
  };

  return (
    <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ws-modal">
        <header className="ws-modal-header">
          <div>
            <span className="ws-breadcrumb">
              {user.role} · {user.email}
            </span>
            <h2>Emergency Password Reset</h2>
          </div>
          <button type="button" className="ws-modal-close" onClick={onClose}>
            ✕
          </button>
        </header>
        <form className="ws-modal-form" onSubmit={handleSubmit}>
          <p className="ws-detail-desc" style={{ margin: 0 }}>
            Set a new password for <strong>{user.name}</strong>. They will be
            notified and can sign in immediately with the new password.
          </p>
          <div className="ws-field">
            <label htmlFor="admin-reset-pw">New Password *</label>
            <input
              id="admin-reset-pw"
              type="password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setError("");
              }}
            />
          </div>
          <div className="ws-field">
            <label htmlFor="admin-reset-pw-confirm">Confirm Password *</label>
            <input
              id="admin-reset-pw-confirm"
              type="password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError("");
              }}
            />
          </div>
          {error && <p className="ws-error">{error}</p>}
          <div className="ws-modal-actions">
            <button
              type="button"
              className="ws-btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="primary-dark-btn"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserFormModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    email: initial?.email || "",
    role: initial?.role || "Employee",
    team: initial?.team || "WorkSphere UI",
  });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError("Enter a valid name and email address.");
      return;
    }
    onSave({
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      team: form.team.trim() || "General",
    });
  };

  return (
    <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ws-modal ws-modal-sm">
        <header className="ws-modal-header">
          <h2>{initial ? "Edit User" : "Add New User"}</h2>
          <button type="button" className="ws-modal-close" onClick={onClose}>
            ✕
          </button>
        </header>
        <form className="ws-modal-form" onSubmit={handleSubmit}>
          <div className="ws-field">
            <label htmlFor="u-name">Full Name</label>
            <input
              id="u-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div className="ws-field">
            <label htmlFor="u-email">Email</label>
            <input
              id="u-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div className="ws-field-row">
            <div className="ws-field">
              <label htmlFor="u-role">Role</label>
              <select
                id="u-role"
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({ ...p, role: e.target.value }))
                }
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
            <div className="ws-field">
              <label htmlFor="u-team">Team</label>
              <input
                id="u-team"
                type="text"
                value={form.team}
                onChange={(e) =>
                  setForm((p) => ({ ...p, team: e.target.value }))
                }
              />
            </div>
          </div>
          {error && <span className="ws-error">{error}</span>}
          <div className="ws-modal-actions">
            <button type="button" className="ws-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-dark-btn">
              {initial ? "Save Changes" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminTeamsView({
  teams,
  users,
  onCreateTeam,
  onUpdateTeam,
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [focus, setFocus] = useState("");
  const [manager, setManager] = useState("");

  const managers = users.filter((u) => u.role === "Manager");
  const employees = users.filter((u) => u.role === "Employee");

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateTeam({
      name: name.trim(),
      focus: focus.trim() || "Cross-functional delivery",
      manager: manager || managers[0]?.name || "Unassigned",
    });
    setName("");
    setFocus("");
    setShowCreate(false);
  };

  return (
    <section className="ws-section" aria-label="Team management">
      <div className="team-header-row">
        <div>
          <h2>Organization Teams ({teams.length})</h2>
          <p className="team-sub">
            Create teams, assign managers, and manage team membership.
          </p>
        </div>
        <button
          type="button"
          className="primary-dark-btn"
          onClick={() => setShowCreate(true)}
        >
          + Create Team
        </button>
      </div>

      <div className="team-members-grid">
        {teams.map((team) => {
          const availableEmps = employees.filter(
            (e) => !team.members.includes(e.name)
          );
          return (
            <article key={team.id} className="member-card">
              <div className="member-card-top">
                <div>
                  <strong style={{ fontSize: "1rem" }}>{team.name}</strong>
                  <p className="team-sub">{team.focus}</p>
                </div>
                <span className="count-pill">{team.members.length} members</span>
              </div>

              <div className="ws-field">
                <label htmlFor={`mgr-${team.id}`}>Assigned Manager</label>
                <select
                  id={`mgr-${team.id}`}
                  value={team.manager}
                  onChange={(e) =>
                    onUpdateTeam(team.id, { manager: e.target.value })
                  }
                >
                  {managers.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="emp-skills-row">
                {team.members.map((mName) => (
                  <span key={mName} className="emp-skill-tag">
                    {mName}{" "}
                    <button
                      type="button"
                      style={{
                        border: 0,
                        background: "transparent",
                        cursor: "pointer",
                        color: "inherit",
                        fontWeight: 700,
                      }}
                      aria-label={`Remove ${mName} from ${team.name}`}
                      onClick={() =>
                        onUpdateTeam(team.id, {
                          members: team.members.filter((x) => x !== mName),
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              {availableEmps.length > 0 && (
                <div className="ws-field">
                  <select
                    aria-label={`Add employee to ${team.name}`}
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      onUpdateTeam(team.id, {
                        members: [...team.members, e.target.value],
                      });
                    }}
                  >
                    <option value="">+ Add employee to team...</option>
                    {availableEmps.map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {showCreate && (
        <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
          <div className="ws-modal ws-modal-sm">
            <header className="ws-modal-header">
              <h2>Create New Team</h2>
              <button
                type="button"
                className="ws-modal-close"
                onClick={() => setShowCreate(false)}
              >
                ✕
              </button>
            </header>
            <form className="ws-modal-form" onSubmit={handleCreate}>
              <div className="ws-field">
                <label htmlFor="t-name">Team Name</label>
                <input
                  id="t-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="ws-field">
                <label htmlFor="t-focus">Focus Area</label>
                <input
                  id="t-focus"
                  type="text"
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                />
              </div>
              <div className="ws-field">
                <label htmlFor="t-mgr">Assign Manager</label>
                <select
                  id="t-mgr"
                  value={manager || managers[0]?.name || ""}
                  onChange={(e) => setManager(e.target.value)}
                >
                  {managers.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="ws-modal-actions">
                <button
                  type="button"
                  className="ws-btn-secondary"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-dark-btn">
                  Create Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export function AdminProjectsView({
  projects,
  teams,
  users = [],
  tasks,
  onSaveProject,
}) {
  const [modalProj, setModalProj] = useState(null);

  return (
    <section className="ws-section" aria-label="Organization projects">
      <div className="team-header-row">
        <div>
          <h2>All Projects ({projects.length})</h2>
          <p className="team-sub">
            Manage organization projects, assigned teams, and deadlines.
          </p>
        </div>
        <button
          type="button"
          className="primary-dark-btn"
          onClick={() => setModalProj("new")}
        >
          + New Project
        </button>
      </div>

      <div className="projects-grid">
        {projects.map((proj) => {
          const projTasks = tasks.filter((t) => t.project === proj.name);
          const done = projTasks.filter(
            (t) => t.status === TASK_STATUS.COMPLETED
          ).length;
          const pct =
            projTasks.length > 0
              ? Math.round((done / projTasks.length) * 100)
              : 0;
          return (
            <div key={proj.id} className="project-card">
              <div className="project-card-top">
                <strong>{proj.name}</strong>
                <span className="project-due">
                  {proj.status === "Completed"
                    ? "Completed"
                    : `Due ${formatDateLabel(proj.deadline)}`}
                </span>
              </div>
              <span className="project-team">
                {proj.team} · Mgr: {proj.manager}
              </span>
              <p className="ws-emp-card-desc">{proj.description}</p>
              {proj.status === "Completed" && proj.handoverSummary && (
                <div
                  style={{
                    marginTop: "0.35rem",
                    marginBottom: "0.45rem",
                    padding: "0.55rem 0.7rem",
                    borderRadius: "8px",
                    background: "rgba(16, 185, 129, 0.08)",
                    border: "1px solid rgba(16, 185, 129, 0.25)",
                    fontSize: "0.8rem",
                  }}
                >
                  <strong style={{ display: "block", marginBottom: "0.2rem" }}>
                    Manager Handover
                    {proj.completedAt
                      ? ` · ${formatDateLabel(proj.completedAt)}`
                      : ""}
                  </strong>
                  <p style={{ margin: "0 0 0.4rem" }}>{proj.handoverSummary}</p>
                  <div className="ws-file-actions">
                    {proj.finalGithubUrl && (
                      <a
                        href={proj.finalGithubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="ws-file-btn"
                      >
                        GitHub ↗
                      </a>
                    )}
                    {proj.finalLiveUrl && (
                      <a
                        href={proj.finalLiveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="ws-file-btn"
                      >
                        Live App ↗
                      </a>
                    )}
                  </div>
                </div>
              )}
              <div className="project-progress-row">
                <div className="project-track" aria-hidden="true">
                  <div className="project-fill" style={{ width: `${pct}%` }} />
                </div>
                <span>{pct}%</span>
              </div>
              <div style={{ marginTop: "0.35rem" }}>
                <button
                  type="button"
                  className="ws-file-btn"
                  onClick={() => setModalProj(proj)}
                >
                  Edit Project
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalProj && (
        <ProjectModal
          initial={modalProj === "new" ? null : modalProj}
          teams={teams}
          users={users}
          onClose={() => setModalProj(null)}
          onSave={(data) => {
            onSaveProject(modalProj === "new" ? null : modalProj.id, data);
            setModalProj(null);
          }}
        />
      )}
    </section>
  );
}

export function ProjectModal({ initial, teams, users = [], onClose, onSave }) {
  const managers = users.filter((u) => u.role === "Manager");
  const [form, setForm] = useState({
    name: initial?.name || "",
    team: initial?.team || teams[0]?.name || "WorkSphere UI",
    managerId:
      initial?.managerId || managers[0]?.id || teams[0]?.managerId || "USR-02",
    manager:
      initial?.manager ||
      managers[0]?.name ||
      teams[0]?.manager ||
      "Priya Sharma",
    deadline: initial?.deadline || todayISO(),
    description: initial?.description || "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave(form);
  };

  return (
    <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ws-modal ws-modal-sm">
        <header className="ws-modal-header">
          <h2>{initial ? "Edit Project" : "Create Project"}</h2>
          <button type="button" className="ws-modal-close" onClick={onClose}>
            ✕
          </button>
        </header>
        <form className="ws-modal-form" onSubmit={handleSubmit}>
          <div className="ws-field">
            <label htmlFor="p-name">Project Name</label>
            <input
              id="p-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div className="ws-field-row">
            <div className="ws-field">
              <label htmlFor="p-team">Team</label>
              <select
                id="p-team"
                value={form.team}
                onChange={(e) =>
                  setForm((p) => ({ ...p, team: e.target.value }))
                }
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="ws-field">
              <label htmlFor="p-mgr">Assign Manager</label>
              <select
                id="p-mgr"
                value={form.managerId}
                onChange={(e) => {
                  const mgr = managers.find((m) => m.id === e.target.value);
                  setForm((p) => ({
                    ...p,
                    managerId: e.target.value,
                    manager: mgr?.name || p.manager,
                  }));
                }}
              >
                {managers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="ws-field">
            <label htmlFor="p-due">Deadline</label>
            <input
              id="p-due"
              type="date"
              value={form.deadline}
              onChange={(e) =>
                setForm((p) => ({ ...p, deadline: e.target.value }))
              }
            />
          </div>
          <div className="ws-field">
            <label htmlFor="p-desc">Description</label>
            <textarea
              id="p-desc"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>
          <div className="ws-modal-actions">
            <button type="button" className="ws-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-dark-btn">
              {initial ? "Save Project" : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminReportsView({ tasks, activities }) {
  const counts = Object.values(TASK_STATUS).map((status) => ({
    status,
    count: tasks.filter((t) => t.status === status).length,
  }));

  return (
    <section className="ws-section" aria-label="Organization reports">
      <div className="team-bottom-grid">
        <div className="ws-detail-card">
          <h3>Task Status Distribution</h3>
          <div className="perf-chart">
            {counts.map((item) => {
              const pct =
                tasks.length > 0
                  ? Math.round((item.count / tasks.length) * 100)
                  : 0;
              const tone = STATUS_META[item.status]?.tone || "todo";
              return (
                <div key={item.status} className="perf-bar-row">
                  <div className="perf-bar-label">
                    <StatusBadge status={item.status} />
                    <span>
                      {item.count} {item.count === 1 ? "task" : "tasks"} ({pct}
                      %)
                    </span>
                  </div>
                  <div className={`perf-track track-${tone}`}>
                    <div
                      className={`perf-fill fill-${tone}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ws-detail-card">
          <h3>Organization Activity Log</h3>
          <ul className="activity-feed">
            {activities.slice(0, 6).map((act) => (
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
        </div>
      </div>
    </section>
  );
}

