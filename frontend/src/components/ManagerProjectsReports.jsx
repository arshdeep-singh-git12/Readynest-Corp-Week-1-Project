import { useState } from "react";
import { formatDateLabel, TASK_STATUS, todayISO } from "../data/tasks";
import { ProjectModal } from "./AdminViews";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

export function ManagerProjectsView({
  projects,
  teams,
  tasks,
  onSaveProject,
  onOpenCreateTask,
}) {
  const [modalProj, setModalProj] = useState(null);

  return (
    <section className="ws-section" aria-label="Manager projects">
      <div className="team-header-row">
        <div>
          <h2>Managed Projects ({projects.length})</h2>
          <p className="team-sub">
            Create or edit projects and assign tasks to your team.
          </p>
        </div>
        <div className="ws-detail-actions">
          <button
            type="button"
            className="ws-btn-secondary"
            onClick={onOpenCreateTask}
          >
            + Assign Task
          </button>
          <button
            type="button"
            className="primary-dark-btn"
            onClick={() => setModalProj("new")}
          >
            + New Project
          </button>
        </div>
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
                  Due {formatDateLabel(proj.deadline)}
                </span>
              </div>
              <span className="project-team">{proj.team}</span>
              <p className="ws-emp-card-desc">{proj.description}</p>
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
                  Edit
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

export function CreateTaskModal({ projects, employees, onClose, onCreate }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    project: projects[0]?.name || "WorkSphere UI",
    assignee: employees[0]?.name || "Arshdeep Singh",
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
    onCreate(form);
  };

  return (
    <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ws-modal ws-modal-sm">
        <header className="ws-modal-header">
          <h2>Create &amp; Assign Task</h2>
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
                value={form.assignee}
                onChange={(e) =>
                  setForm((p) => ({ ...p, assignee: e.target.value }))
                }
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.name}>
                    {emp.name}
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
              return (
                <div key={s} className="perf-bar-row">
                  <div className="perf-bar-label">
                    <StatusBadge status={s} />
                    <span>{count} tasks</span>
                  </div>
                  <div className="perf-track">
                    <div className="perf-fill" style={{ width: `${pct}%` }} />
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

