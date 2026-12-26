import { useState } from "react";
import { formatDateLabel, TASK_STATUS } from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

const PRIORITY_RANK = { High: 1, Medium: 2, Low: 3 };

const BOARD_COLUMNS = [
  {
    key: "todo",
    label: "To Do",
    tone: "todo",
    statuses: [TASK_STATUS.TODO],
  },
  {
    key: "progress",
    label: "In Progress & Rework",
    tone: "progress",
    statuses: [TASK_STATUS.IN_PROGRESS, TASK_STATUS.CHANGES_REQUESTED],
  },
  {
    key: "submitted",
    label: "Submitted & Approved",
    tone: "done",
    statuses: [
      TASK_STATUS.SUBMITTED,
      TASK_STATUS.IN_REVIEW,
      TASK_STATUS.COMPLETED,
    ],
  },
];

export function EmployeeMyTasks({ tasks, onSelectTask }) {
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("priority"); // "priority" | "deadline"

  const projects = ["ALL", ...new Set(tasks.map((t) => t.project))];
  const priorities = ["ALL", "High", "Medium", "Low"];

  const filtered = tasks
    .filter((t) => {
      if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;
      if (projectFilter !== "ALL" && t.project !== projectFilter) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "deadline") {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      const rankDiff =
        (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9);
      if (rankDiff !== 0) return rankDiff;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

  return (
    <section className="ws-section" aria-label="My assigned tasks">
      <div className="ws-pill-toolbar">
        <div className="ws-pill-group" role="group" aria-label="Filter by priority">
          <span className="ws-pill-label">Priority:</span>
          {priorities.map((p) => (
            <button
              key={p}
              type="button"
              className={`ws-filter-pill ${priorityFilter === p ? "active" : ""}`}
              onClick={() => setPriorityFilter(p)}
            >
              {p === "ALL" ? "All" : p}
            </button>
          ))}
        </div>

        <div className="ws-pill-group" role="group" aria-label="Filter by project">
          <span className="ws-pill-label">Project:</span>
          {projects.map((proj) => (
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

        <div className="ws-pill-group" role="group" aria-label="Sort tasks">
          <span className="ws-pill-label">Sort:</span>
          <button
            type="button"
            className={`ws-filter-pill ${sortBy === "priority" ? "active" : ""}`}
            onClick={() => setSortBy("priority")}
          >
            Priority first
          </button>
          <button
            type="button"
            className={`ws-filter-pill ${sortBy === "deadline" ? "active" : ""}`}
            onClick={() => setSortBy("deadline")}
          >
            Earliest deadline
          </button>
        </div>
      </div>

      <div className="kanban-board">
        {BOARD_COLUMNS.map((col) => {
          const items = filtered.filter((t) => col.statuses.includes(t.status));
          return (
            <div key={col.key} className="kanban-column">
              <header className="kanban-col-header">
                <div className="kanban-col-title">
                  <span
                    className={`col-dot col-dot--${col.tone}`}
                    aria-hidden="true"
                  />
                  <h3>{col.label}</h3>
                </div>
                <span className="col-subcount">
                  {items.length} {items.length === 1 ? "task" : "tasks"}
                </span>
              </header>

              <div className="kanban-col-body">
                {items.length === 0 ? (
                  <p className="kanban-empty">No tasks in this stage</p>
                ) : (
                  items.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      className={`ws-emp-task-card prio-border-${task.priority.toLowerCase()}`}
                      onClick={() => onSelectTask(task.id)}
                    >
                      <div className="ws-emp-card-top">
                        <span className="ws-project-chip">{task.project}</span>
                        <StatusBadge status={task.status} />
                      </div>

                      <h4 className="ws-emp-card-title">{task.title}</h4>
                      <p className="ws-emp-card-desc">{task.description}</p>

                      <div className="ws-emp-card-meta">
                        <span className="ws-due-pill">
                          Due {formatDateLabel(task.dueDate)}
                        </span>
                        <span
                          className={`ws-prio-pill prio-pill-${task.priority.toLowerCase()}`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      <div className="ws-emp-card-footer">
                        <span>Mgr: {task.manager}</span>
                        <span className="ws-open-link">Open →</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function EmployeeSubmissionHistory({ tasks, onSelectTask }) {
  const submitted = tasks.filter((t) => t.submission);

  return (
    <section className="ws-section" aria-label="My submission history">
      {submitted.length === 0 ? (
        <div className="ws-empty-state">
          You have not submitted any tasks yet.
        </div>
      ) : (
        <div className="ws-table-wrap">
          <table className="ws-table">
            <thead>
              <tr>
                <th>Task Name</th>
                <th>Submission Date</th>
                <th>Review Status</th>
                <th>Manager Feedback</th>
                <th>Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {submitted.map((task) => (
                <tr
                  key={task.id}
                  className="ws-table-row-clickable"
                  onClick={() => onSelectTask(task.id)}
                >
                  <td>
                    <strong>{task.title}</strong>
                    <div className="ws-sub-cell">{task.project}</div>
                  </td>
                  <td>{formatDateLabel(task.submission.submittedAt)}</td>
                  <td>
                    <StatusBadge status={task.status} />
                  </td>
                  <td>
                    {task.managerFeedback ? (
                      <span className="ws-feedback-snippet">
                        {task.managerFeedback}
                      </span>
                    ) : (
                      <span className="ws-muted">Awaiting review</span>
                    )}
                  </td>
                  <td>{formatDateLabel(task.lastUpdated)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function EmployeeTeam({ employees, user, users = [] }) {
  const [search, setSearch] = useState("");
  const currentEmp = employees.find(
    (e) =>
      e.id === user?.id ||
      e.email?.toLowerCase() === user?.email?.toLowerCase()
  );
  const managerUser = users.find((u) => u.id === currentEmp?.managerId);
  const teamMembers = currentEmp?.managerId
    ? employees.filter((e) => e.managerId === currentEmp.managerId)
    : employees.filter((e) => e.managerId);

  const filtered = search.trim()
    ? teamMembers.filter((m) => {
        const q = search.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.designation.toLowerCase().includes(q) ||
          m.skills.some((s) => s.toLowerCase().includes(q))
        );
      })
    : teamMembers;

  return (
    <section className="ws-section" aria-label="My team">
      <div className="ws-pill-toolbar">
        <div className="ws-pill-group">
          <span className="ws-pill-label">
            Team Members ({teamMembers.length})
            {managerUser ? ` · Manager: ${managerUser.name}` : ""}
          </span>
        </div>
        <input
          type="search"
          className="team-search-input"
          style={{ maxWidth: "280px" }}
          placeholder="Search teammates or skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search teammates"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="ws-empty-state">No teammates match your search.</div>
      ) : (
        <div className="team-members-grid">
          {filtered.map((member) => (
            <article key={member.id} className="member-card">
              <div className="member-card-top">
                <div className="member-identity-btn" style={{ cursor: "default" }}>
                  <span className="emp-avatar" aria-hidden="true">
                    {member.initials}
                  </span>
                  <div className="member-identity-text">
                    <strong>{member.name}</strong>
                    <span>{member.designation}</span>
                    <small>{member.email}</small>
                  </div>
                </div>
                <span
                  className={`emp-status-pill ${
                    member.status === "Active" ? "is-active" : "is-leave"
                  }`}
                >
                  {member.status}
                </span>
              </div>

              <div className="emp-skills-row">
                {(member.skills || []).map((skill) => (
                  <span key={skill} className="emp-skill-tag">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="member-projects-line">
                <span>Team:</span>{" "}
                <strong>
                  {(member.projects || []).length > 0
                    ? member.projects.join(", ")
                    : member.team || "WorkSphere"}
                </strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
