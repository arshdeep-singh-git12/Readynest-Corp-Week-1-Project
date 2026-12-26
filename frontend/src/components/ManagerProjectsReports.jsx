import { useState } from "react";
import {
  formatDateLabel,
  STATUS_META,
  TASK_STATUS,
  todayISO,
} from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

export function ManagerProjectsView({
  projects,
  tasks,
  onOpenCreateTask,
}) {
  return (
    <section className="ws-section" aria-label="Assigned projects">
      <div className="team-header-row">
        <div>
          <h2>Assigned Projects ({projects.length})</h2>
          <p className="team-sub">
            Projects assigned to you by Admin. Divide each project into tasks
            for your team members.
          </p>
        </div>
        <button
          type="button"
          className="primary-dark-btn"
          onClick={() => onOpenCreateTask()}
          disabled={projects.length === 0}
        >
          + Assign Task
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="ws-empty-state">
          No projects have been assigned to you by an Admin yet.
        </div>
      ) : (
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
                    Due {formatDateLabel(proj.deadline)}
                  </span>
                </div>
                <span className="project-team">
                  {proj.team} · {projTasks.length}{" "}
                  {projTasks.length === 1 ? "task" : "tasks"}
                </span>
                <p className="ws-emp-card-desc">{proj.description}</p>
                <div className="project-progress-row">
                  <div className="project-track" aria-hidden="true">
                    <div
                      className="project-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span>{pct}%</span>
                </div>
                <div style={{ marginTop: "0.4rem" }}>
                  <button
                    type="button"
                    className="ws-file-btn"
                    onClick={() => onOpenCreateTask(proj.name)}
                  >
                    + Divide into Task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function CreateTaskModal({
  projects,
  employees,
  defaultProject,
  onClose,
  onCreate,
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    project: defaultProject || projects[0]?.name || "",
    assigneeId: employees[0]?.id ? String(employees[0].id) : "",
    assignee: employees[0]?.name || "",
    priority: "Medium",
    dueDate: todayISO(),
  });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      setError("Task title is required.");
      return;
    }
    if (!form.project || !form.assigneeId) {
      setError("Select a project and a team member.");
      return;
    }
    onCreate({
      ...form,
      assigneeId: Number(form.assigneeId),
    });
  };

  return (
    <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ws-modal">
        <header className="ws-modal-header">
          <h2>Assign Task to Team Member</h2>
          <button type="button" className="ws-modal-close" onClick={onClose}>
            ✕
          </button>
        </header>
        <form className="ws-modal-form" onSubmit={handleSubmit}>
          <div className="ws-field">
            <label htmlFor="ct-title">Task Title *</label>
            <input
              id="ct-title"
              type="text"
              placeholder="e.g. Build Sprint Reports API"
              value={form.title}
              onChange={(e) => {
                setForm((p) => ({ ...p, title: e.target.value }));
                setError("");
              }}
            />
          </div>

          <div className="ws-field-row">
            <div className="ws-field">
              <label htmlFor="ct-proj">Project</label>
              <select
                id="ct-proj"
                value={form.project}
                onChange={(e) =>
                  setForm((p) => ({ ...p, project: e.target.value }))
                }
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="ws-field">
              <label htmlFor="ct-emp">Assign To</label>
              <select
                id="ct-emp"
                value={form.assigneeId}
                onChange={(e) => {
                  const chosen = employees.find(
                    (emp) => String(emp.id) === e.target.value
                  );
                  setForm((p) => ({
                    ...p,
                    assigneeId: e.target.value,
                    assignee: chosen?.name || "",
                  }));
                }}
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={String(emp.id)}>
                    {emp.name} ({emp.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ws-field-row">
            <div className="ws-field">
              <label htmlFor="ct-prio">Priority</label>
              <select
                id="ct-prio"
                value={form.priority}
                onChange={(e) =>
                  setForm((p) => ({ ...p, priority: e.target.value }))
                }
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div className="ws-field">
              <label htmlFor="ct-due">Due Date</label>
              <input
                id="ct-due"
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dueDate: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="ws-field">
            <label htmlFor="ct-desc">Description</label>
            <textarea
              id="ct-desc"
              rows={3}
              placeholder="Describe the acceptance criteria..."
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>

          {error && <span className="ws-error">{error}</span>}

          <div className="ws-modal-actions">
            <button type="button" className="ws-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-dark-btn">
              Assign Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ManagerReportsView({ tasks, employees, managerId }) {
  const team = employees.filter((e) => e.managerId === managerId);
  const statuses = Object.values(TASK_STATUS);

  return (
    <section className="ws-section" aria-label="Manager reports">
      <div className="team-bottom-grid">
        <div className="ws-detail-card">
          <h3>Team Completion Performance</h3>
          <div className="perf-chart">
            {team.map((m) => {
              const empTasks = tasks.filter((t) => t.assignee === m.name);
              const done = empTasks.filter(
                (t) => t.status === TASK_STATUS.COMPLETED
              ).length;
              const pct =
                empTasks.length > 0
                  ? Math.round((done / empTasks.length) * 100)
                  : 0;
              return (
                <div key={m.id} className="perf-bar-row">
                  <div className="perf-bar-label">
                    <strong>{m.name}</strong>
                    <span>
                      {done}/{empTasks.length} completed ({pct}%)
                    </span>
                  </div>
                  <div className="perf-track">
                    <div className="perf-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ws-detail-card">
          <h3>Tasks by Workflow Stage</h3>
          <div className="perf-chart">
            {statuses.map((s) => {
              const count = tasks.filter((t) => t.status === s).length;
              const pct =
                tasks.length > 0 ? Math.round((count / tasks.length) * 100) : 0;
              const tone = STATUS_META[s]?.tone || "todo";
              return (
                <div key={s} className="perf-bar-row">
                  <div className="perf-bar-label">
                    <StatusBadge status={s} />
                    <span>
                      {count} {count === 1 ? "task" : "tasks"} ({pct}%)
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
      </div>
    </section>
  );
}
