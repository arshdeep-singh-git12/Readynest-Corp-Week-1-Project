import { useState } from "react";
import { filesApi } from "../services/api";
import {
  formatDateLabel,
  STATUS_META,
  TASK_STATUS,
  todayISO,
} from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

const PROJECT_WEIGHTS = {
  [TASK_STATUS.TODO]: 0,
  [TASK_STATUS.CHANGES_REQUESTED]: 20,
  [TASK_STATUS.IN_PROGRESS]: 40,
  [TASK_STATUS.SUBMITTED]: 75,
  [TASK_STATUS.IN_REVIEW]: 80,
  [TASK_STATUS.COMPLETED]: 100,
};

function calcWeightedProgress(list) {
  if (!list.length) return 0;
  return Math.round(
    list.reduce((sum, t) => sum + (PROJECT_WEIGHTS[t.status] ?? 0), 0) /
      list.length
  );
}

export function ManagerProjectsView({
  projects,
  tasks,
  onOpenCreateTask,
  onCompleteProject,
}) {
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) || null;

  if (selectedProject) {
    const projTasks = tasks.filter((t) => t.project === selectedProject.name);
    const doneCount = projTasks.filter(
      (t) => t.status === TASK_STATUS.COMPLETED
    ).length;
    const inProgressCount = projTasks.filter(
      (t) => t.status === TASK_STATUS.IN_PROGRESS
    ).length;
    const reviewCount = projTasks.filter(
      (t) =>
        t.status === TASK_STATUS.SUBMITTED ||
        t.status === TASK_STATUS.IN_REVIEW
    ).length;
    const reworkCount = projTasks.filter(
      (t) => t.status === TASK_STATUS.CHANGES_REQUESTED
    ).length;
    const todoCount = projTasks.filter(
      (t) => t.status === TASK_STATUS.TODO
    ).length;
    const pct = calcWeightedProgress(projTasks);
    const allTasksDone =
      projTasks.length > 0 && doneCount === projTasks.length;
    const isProjectCompleted = selectedProject.status === "Completed";

    // Group tasks by assigned employee
    const byEmployeeMap = new Map();
    for (const t of projTasks) {
      const key = t.assignee || "Unassigned";
      if (!byEmployeeMap.has(key)) {
        byEmployeeMap.set(key, {
          name: key,
          email: t.assigneeEmail || "",
          tasks: [],
        });
      }
      byEmployeeMap.get(key).tasks.push(t);
    }
    const employeeGroups = Array.from(byEmployeeMap.values());

    return (
      <section className="ws-section" aria-label="Project breakdown">
        <div className="team-header-row">
          <div>
            <button
              type="button"
              className="ws-btn-secondary"
              style={{ marginBottom: "0.75rem" }}
              onClick={() => setSelectedProjectId(null)}
            >
              ← Back to Assigned Projects
            </button>
            <h2>{selectedProject.name}</h2>
            <p className="team-sub">
              {selectedProject.team} · Due{" "}
              {formatDateLabel(selectedProject.deadline)} · {projTasks.length}{" "}
              {projTasks.length === 1 ? "task" : "tasks"}
            </p>
          </div>
          <div className="ws-file-actions">
            {isProjectCompleted ? (
              <span className="emp-status-pill is-active">
                Submitted &amp; Completed
              </span>
            ) : (
              onCompleteProject && (
                <button
                  type="button"
                  className="ws-btn-secondary"
                  disabled={!allTasksDone}
                  title={
                    allTasksDone
                      ? "Submit completed project to Admin"
                      : "All tasks must be Completed before submitting the project"
                  }
                  onClick={() => setShowCompleteModal(true)}
                >
                  Submit Completed Project
                </button>
              )
            )}
            <button
              type="button"
              className="primary-dark-btn"
              onClick={() => onOpenCreateTask(selectedProject.name)}
            >
              + Divide into Task
            </button>
          </div>
        </div>

        <div className="ws-detail-card" style={{ marginBottom: "1.1rem" }}>
          <h3>Project Overview</h3>
          <p className="ws-detail-desc" style={{ marginBottom: "0.85rem" }}>
            {selectedProject.description || "No project description provided."}
          </p>
          <div className="project-progress-row" style={{ marginBottom: "0.85rem" }}>
            <div className="project-track" aria-hidden="true">
              <div className="project-fill" style={{ width: `${pct}%` }} />
            </div>
            <span>{pct}% Completed</span>
          </div>
          <div className="ws-pill-group">
            <span className="count-pill">{todoCount} To Do</span>
            <span className="count-pill">{inProgressCount} In Progress</span>
            <span className="count-pill">{reviewCount} Submitted / Review</span>
            <span className="count-pill">{reworkCount} Rework</span>
            <span className="count-pill">{doneCount} Completed</span>
          </div>
          {isProjectCompleted && selectedProject.handoverSummary && (
            <div
              style={{
                marginTop: "0.95rem",
                paddingTop: "0.85rem",
                borderTop: "1px solid rgba(148, 163, 184, 0.25)",
              }}
            >
              <strong style={{ display: "block", fontSize: "0.86rem", marginBottom: "0.3rem" }}>
                Final Handover Summary
                {selectedProject.completedAt
                  ? ` · Submitted ${formatDateLabel(selectedProject.completedAt)}`
                  : ""}
              </strong>
              <p className="ws-detail-desc" style={{ marginBottom: "0.5rem" }}>
                {selectedProject.handoverSummary}
              </p>
              <div className="ws-file-actions">
                {selectedProject.finalGithubUrl && (
                  <a
                    href={selectedProject.finalGithubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ws-file-btn"
                  >
                    Final GitHub Repo ↗
                  </a>
                )}
                {selectedProject.finalLiveUrl && (
                  <a
                    href={selectedProject.finalLiveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ws-file-btn"
                  >
                    Final Live URL ↗
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="ws-detail-card" style={{ marginBottom: "1.1rem" }}>
          <h3>How This Project Is Divided Across Employees</h3>
          {employeeGroups.length === 0 ? (
            <p className="ws-muted" style={{ margin: 0 }}>
              No tasks have been assigned to employees for this project yet. Click{" "}
              <strong>+ Divide into Task</strong> to assign work.
            </p>
          ) : (
            <div className="projects-grid">
              {employeeGroups.map((group) => {
                const empDone = group.tasks.filter(
                  (t) => t.status === TASK_STATUS.COMPLETED
                ).length;
                const empPct = Math.round(
                  (empDone / group.tasks.length) * 100
                );
                return (
                  <div key={group.name} className="project-card">
                    <div className="project-card-top">
                      <strong>{group.name}</strong>
                      <span className="count-pill">
                        {group.tasks.length}{" "}
                        {group.tasks.length === 1 ? "task" : "tasks"}
                      </span>
                    </div>
                    {group.email && (
                      <span className="project-team">{group.email}</span>
                    )}
                    <div className="project-progress-row">
                      <div className="project-track" aria-hidden="true">
                        <div
                          className="project-fill"
                          style={{ width: `${empPct}%` }}
                        />
                      </div>
                      <span>{empPct}%</span>
                    </div>
                    <ul
                      style={{
                        listStyle: "none",
                        margin: "0.5rem 0 0",
                        padding: 0,
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.45rem",
                      }}
                    >
                      {group.tasks.map((task) => (
                        <li
                          key={task.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.5rem",
                            fontSize: "0.82rem",
                          }}
                        >
                          <span>{task.title}</span>
                          <StatusBadge status={task.status} />
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="ws-detail-card">
          <h3>All Tasks in {selectedProject.name}</h3>
          {projTasks.length === 0 ? (
            <p className="ws-muted" style={{ margin: 0 }}>
              No tasks created yet.
            </p>
          ) : (
            <div className="ws-table-wrap">
              <table className="ws-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Assigned To</th>
                    <th>Priority</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {projTasks.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <strong>{task.title}</strong>
                      </td>
                      <td>{task.assignee || "Unassigned"}</td>
                      <td>
                        <span
                          className={`ws-prio-pill prio-pill-${(task.priority || "medium").toLowerCase()}`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td>{formatDateLabel(task.dueDate)}</td>
                      <td>
                        <StatusBadge status={task.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {showCompleteModal && (
          <CompleteProjectModal
            project={selectedProject}
            onClose={() => setShowCompleteModal(false)}
            onSubmit={async (payload) => {
              await onCompleteProject(selectedProject.id, payload);
              setShowCompleteModal(false);
            }}
          />
        )}
      </section>
    );
  }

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
            const pct = calcWeightedProgress(projTasks);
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
                <div className="ws-file-actions" style={{ marginTop: "0.4rem" }}>
                  <button
                    type="button"
                    className="ws-file-btn"
                    onClick={() => setSelectedProjectId(proj.id)}
                  >
                    View Project
                  </button>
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

function CompleteProjectModal({ project, onClose, onSubmit }) {
  const [handoverSummary, setHandoverSummary] = useState("");
  const [finalGithubUrl, setFinalGithubUrl] = useState("");
  const [finalLiveUrl, setFinalLiveUrl] = useState("");
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const MAX_FILE_BYTES = 5 * 1024 * 1024;
  const ALLOWED_EXT = /\.(png|jpe?g|webp|pdf|docx?|md|txt|csv|zip)$/i;

  const handleFileAdd = async (e) => {
    const selected = Array.from(e.target.files || []);
    const toUpload = [];
    const rejected = [];

    for (const file of selected) {
      if (!ALLOWED_EXT.test(file.name)) {
        rejected.push(`${file.name} (unsupported file type)`);
      } else if (file.size > MAX_FILE_BYTES) {
        rejected.push(`${file.name} (exceeds 5 MB limit)`);
      } else {
        toUpload.push(file);
      }
    }

    setFileError(rejected.length > 0 ? `Skipped: ${rejected.join(", ")}` : "");

    if (toUpload.length > 0) {
      setIsUploading(true);
      try {
        const uploaded = await Promise.all(
          toUpload.map((f) => filesApi.upload(f))
        );
        setFiles((current) => [...current, ...uploaded]);
      } catch (err) {
        setFileError(err.message || "Failed to upload file.");
      } finally {
        setIsUploading(false);
      }
    }
    e.target.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (handoverSummary.trim().length < 10) {
      setError("Please enter a handover summary (at least 10 characters).");
      return;
    }
    setSubmitting(true);
    setError("");
    const attachmentNote =
      files.length > 0
        ? `\n\nAttached deliverables: ${files.map((f) => `${f.name} (${f.size})`).join(", ")}`
        : "";
    try {
      await onSubmit({
        handoverSummary: `${handoverSummary.trim()}${attachmentNote}`,
        finalGithubUrl: finalGithubUrl.trim() || null,
        finalLiveUrl: finalLiveUrl.trim() || null,
      });
    } catch (err) {
      setError(err.message || "Could not submit project.");
      setSubmitting(false);
    }
  };

  return (
    <div className="ws-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ws-modal">
        <header className="ws-modal-header">
          <div>
            <span className="ws-breadcrumb">{project.name}</span>
            <h2>Submit Completed Project</h2>
          </div>
          <button type="button" className="ws-modal-close" onClick={onClose}>
            ✕
          </button>
        </header>
        <form className="ws-modal-form" onSubmit={handleSubmit}>
          <div className="ws-field">
            <label htmlFor="proj-handover-summary">
              Final Handover Summary *
            </label>
            <textarea
              id="proj-handover-summary"
              rows={4}
              placeholder="Summarize completed deliverables, integration status, and handover notes for Admin..."
              value={handoverSummary}
              onChange={(e) => {
                setHandoverSummary(e.target.value);
                setError("");
              }}
            />
          </div>

          <div className="ws-field-row">
            <div className="ws-field">
              <label htmlFor="proj-final-github">
                Final GitHub URL (optional)
              </label>
              <input
                id="proj-final-github"
                type="url"
                placeholder="https://github.com/org/project"
                value={finalGithubUrl}
                onChange={(e) => setFinalGithubUrl(e.target.value)}
              />
            </div>
            <div className="ws-field">
              <label htmlFor="proj-final-live">
                Final Live URL (optional)
              </label>
              <input
                id="proj-final-live"
                type="url"
                placeholder="https://project.vercel.app"
                value={finalLiveUrl}
                onChange={(e) => setFinalLiveUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="ws-field">
            <label htmlFor="proj-attach-files">
              Attach Files (optional · must be under 5 MB)
            </label>
            <label className="ws-upload-box" htmlFor="proj-attach-files">
              <span>
                {isUploading
                  ? "Uploading file..."
                  : "Click to upload files (optional)"}
              </span>
              <small>
                Optional if you added a GitHub/Live URL · Max 5 MB per file (PNG,
                JPG, PDF, DOC, MD, CSV, ZIP)
              </small>
              <input
                id="proj-attach-files"
                type="file"
                multiple
                disabled={isUploading}
                accept=".png,.jpg,.jpeg,.webp,.pdf,.doc,.docx,.md,.txt,.csv,.zip"
                onChange={handleFileAdd}
                className="sr-only"
              />
            </label>
            {fileError && <span className="ws-error">{fileError}</span>}
            {files.length > 0 && (
              <ul className="ws-file-list">
                {files.map((file, idx) => (
                  <li key={`${file.name}-${idx}`} className="ws-file-item">
                    <span>
                      📎 <strong>{file.name}</strong> ({file.size})
                    </span>
                    <button
                      type="button"
                      className="ws-file-remove"
                      onClick={() =>
                        setFiles((cur) => cur.filter((_, i) => i !== idx))
                      }
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {error && <p className="ws-field-error">{error}</p>}

          <div className="ws-modal-actions">
            <button
              type="button"
              className="ws-btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="primary-dark-btn"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit to Admin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ManagerQueriesView({ queries = [], projects = [], onReply }) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [sendingId, setSendingId] = useState(null);
  const [errorId, setErrorId] = useState(null);

  const projectNames = [
    "ALL",
    ...new Set([
      ...projects.map((p) => p.name),
      ...queries.map((q) => q.projectName).filter(Boolean),
    ]),
  ];

  const filtered = queries.filter((q) => {
    if (statusFilter !== "ALL" && q.status !== statusFilter) return false;
    if (projectFilter !== "ALL" && q.projectName !== projectFilter)
      return false;
    return true;
  });

  const handleSendReply = async (queryId) => {
    const text = (replyDrafts[queryId] || "").trim();
    if (text.length < 2) {
      setErrorId(queryId);
      return;
    }
    setSendingId(queryId);
    setErrorId(null);
    try {
      await onReply(queryId, text);
      setReplyDrafts((prev) => ({ ...prev, [queryId]: "" }));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <section className="ws-section" aria-label="Project queries from employees">
      <div className="team-header-row">
        <div>
          <h2>Project Queries ({filtered.length})</h2>
          <p className="team-sub">
            Questions submitted by employees on your assigned projects and tasks.
          </p>
        </div>
      </div>

      <div className="ws-pill-toolbar" style={{ marginBottom: "1rem" }}>
        <div className="ws-pill-group" role="group" aria-label="Filter by status">
          <span className="ws-pill-label">Status:</span>
          {[
            { id: "ALL", label: "All" },
            { id: "OPEN", label: "Open" },
            { id: "ANSWERED", label: "Answered" },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              className={`ws-filter-pill ${statusFilter === s.id ? "active" : ""}`}
              onClick={() => setStatusFilter(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="ws-pill-group" role="group" aria-label="Filter by project">
          <span className="ws-pill-label">Project:</span>
          {projectNames.map((proj) => (
            <button
              key={proj}
              type="button"
              className={`ws-filter-pill ${projectFilter === proj ? "active" : ""}`}
              onClick={() => setProjectFilter(proj)}
            >
              {proj === "ALL" ? "All" : proj}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ws-empty-state">
          No project queries match the selected filters.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {filtered.map((q) => (
            <article key={q.id} className="ws-detail-card">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  marginBottom: "0.55rem",
                }}
              >
                <div>
                  <span className="ws-breadcrumb">
                    {q.projectName} · {q.taskTitle}
                  </span>
                  <h3 style={{ margin: "0.15rem 0 0" }}>
                    {q.employeeName}{" "}
                    <span className="ws-muted" style={{ fontWeight: 400, fontSize: "0.82rem" }}>
                      ({q.employeeEmail})
                    </span>
                  </h3>
                </div>
                <span
                  className={`emp-status-pill ${
                    q.status === "ANSWERED" ? "is-active" : "is-leave"
                  }`}
                >
                  {q.status === "ANSWERED" ? "Answered" : "Open"}
                </span>
              </div>

              <p className="ws-detail-desc" style={{ marginBottom: "0.35rem" }}>
                {q.question}
              </p>
              <span className="ws-muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: "0.75rem" }}>
                Asked {q.createdAt}
              </span>

              {q.reply ? (
                <div
                  style={{
                    padding: "0.75rem 0.95rem",
                    borderRadius: "10px",
                    background: "rgba(16, 185, 129, 0.08)",
                    border: "1px solid rgba(16, 185, 129, 0.25)",
                  }}
                >
                  <strong style={{ fontSize: "0.82rem", display: "block", marginBottom: "0.2rem" }}>
                    Your Reply · {q.repliedAt}
                  </strong>
                  <p style={{ margin: 0, fontSize: "0.88rem" }}>{q.reply}</p>
                </div>
              ) : (
                <div className="ws-modal-form" style={{ gap: "0.55rem" }}>
                  <div className="ws-field">
                    <label htmlFor={`reply-${q.id}`}>Reply to {q.employeeName}</label>
                    <textarea
                      id={`reply-${q.id}`}
                      rows={2}
                      placeholder="Write your answer or guidance..."
                      value={replyDrafts[q.id] || ""}
                      onChange={(e) => {
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }));
                        if (errorId === q.id) setErrorId(null);
                      }}
                    />
                  </div>
                  {errorId === q.id && (
                    <p className="ws-error">Please enter a reply before sending.</p>
                  )}
                  <div>
                    <button
                      type="button"
                      className="primary-dark-btn"
                      disabled={sendingId === q.id}
                      onClick={() => handleSendReply(q.id)}
                    >
                      {sendingId === q.id ? "Sending..." : "Send Reply"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
