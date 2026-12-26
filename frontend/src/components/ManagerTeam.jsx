import { useMemo, useState } from "react";
import { formatDateLabel, isTaskOverdue, TASK_STATUS } from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./ManagerTeam.css";

function computeEmployeeMetrics(employee, tasks) {
  const empTasks = tasks.filter(
    (t) => t.assigneeId === employee.id || t.assignee === employee.name
  );
  const completed = empTasks.filter(
    (t) => t.status === TASK_STATUS.COMPLETED
  ).length;
  const overdue = empTasks.filter((t) => isTaskOverdue(t)).length;
  const pending = empTasks.length - completed;
  const completionRate =
    empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0;

  const taskProjects = [...new Set(empTasks.map((t) => t.project).filter(Boolean))];
  const projects =
    taskProjects.length > 0
      ? taskProjects
      : employee.projects || (employee.team ? [employee.team] : []);

  return {
    tasks: empTasks,
    projects,
    assigned: empTasks.length,
    completed,
    pending,
    overdue,
    completionRate,
  };
}

export default function ManagerTeam({
  employees,
  tasks,
  activities,
  managerId,
  onAddMember,
  onRemoveMember,
}) {
  const [search, setSearch] = useState("");
  const [designationFilter, setDesignationFilter] = useState("ALL");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedEmpId, setSelectedEmpId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);

  // Only show employees assigned to this manager's team
  const teamMembers = useMemo(
    () => employees.filter((e) => e.managerId === managerId),
    [employees, managerId]
  );

  // Existing unassigned employees available to add
  const availableEmployees = useMemo(
    () => employees.filter((e) => !e.managerId),
    [employees]
  );

  const enrichedMembers = useMemo(
    () =>
      teamMembers.map((emp) => ({
        ...emp,
        metrics: computeEmployeeMetrics(emp, tasks),
      })),
    [teamMembers, tasks]
  );

  const teamOverview = useMemo(() => {
    const totalMembers = enrichedMembers.length;
    const activeMembers = enrichedMembers.filter(
      (m) => m.status === "Active"
    ).length;
    const assignedTasks = enrichedMembers.reduce(
      (sum, m) => sum + m.metrics.assigned,
      0
    );
    const completedTasks = enrichedMembers.reduce(
      (sum, m) => sum + m.metrics.completed,
      0
    );
    const pendingTasks = enrichedMembers.reduce(
      (sum, m) => sum + m.metrics.pending,
      0
    );
    const overdueTasks = enrichedMembers.reduce(
      (sum, m) => sum + m.metrics.overdue,
      0
    );
    return {
      totalMembers,
      activeMembers,
      assignedTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
    };
  }, [enrichedMembers]);

  const designations = [
    "ALL",
    ...new Set(teamMembers.map((e) => e.designation).filter(Boolean)),
  ];
  const projects = [
    "ALL",
    ...new Set(enrichedMembers.flatMap((m) => m.metrics.projects || [])),
  ];

  const filteredMembers = enrichedMembers.filter((m) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !m.name.toLowerCase().includes(q) &&
        !m.email.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (
      designationFilter !== "ALL" &&
      m.designation !== designationFilter
    ) {
      return false;
    }
    if (
      projectFilter !== "ALL" &&
      !(m.metrics.projects || []).includes(projectFilter)
    ) {
      return false;
    }
    if (statusFilter !== "ALL" && m.status !== statusFilter) {
      return false;
    }
    return true;
  });

  const selectedEmployee =
    enrichedMembers.find((m) => m.id === selectedEmpId) || null;

  // Employee Details View
  if (selectedEmployee) {
    const { metrics } = selectedEmployee;
    const submissionHistory = metrics.tasks.filter(
      (t) => t.submission || t.reviewDate
    );

    return (
      <section className="team-detail-view" aria-label="Employee details">
        <div className="team-detail-topbar">
          <button
            type="button"
            className="ws-btn-secondary"
            onClick={() => setSelectedEmpId(null)}
          >
            ← Back to Team
          </button>

          <button
            type="button"
            className="ws-btn-danger"
            onClick={() => setRemoveTarget(selectedEmployee)}
          >
            Remove from Team
          </button>
        </div>

        <div className="team-profile-card">
          <div className="team-profile-head">
            <span className="emp-avatar emp-avatar-lg" aria-hidden="true">
              {selectedEmployee.initials}
            </span>
            <div className="team-profile-meta">
              <div className="emp-name-row">
                <h2>{selectedEmployee.name}</h2>
                <span
                  className={`emp-status-pill ${
                    selectedEmployee.status === "Active"
                      ? "is-active"
                      : "is-leave"
                  }`}
                >
                  {selectedEmployee.status}
                </span>
              </div>
              <p className="emp-designation">
                {selectedEmployee.designation} · {selectedEmployee.email}
              </p>
              <div className="emp-skills-row">
                {selectedEmployee.skills.map((skill) => (
                  <span key={skill} className="emp-skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="team-detail-stats">
            <div className="td-stat">
              <span>Assigned</span>
              <strong>{metrics.assigned}</strong>
            </div>
            <div className="td-stat">
              <span>Completed</span>
              <strong className="accent-emerald">{metrics.completed}</strong>
            </div>
            <div className="td-stat">
              <span>Pending</span>
              <strong className="accent-blue">{metrics.pending}</strong>
            </div>
            <div className="td-stat">
              <span>Overdue</span>
              <strong className="text-danger">{metrics.overdue}</strong>
            </div>
            <div className="td-stat">
              <span>Completion Rate</span>
              <strong className="accent-teal">{metrics.completionRate}%</strong>
            </div>
          </div>

          <div className="team-projects-strip">
            <span className="ws-sub-label">Assigned Projects</span>
            <div className="emp-skills-row">
              {(metrics.projects || []).map((p) => (
                <span key={p} className="ws-project-chip">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="team-detail-grid">
          <div className="ws-detail-card">
            <h3>Assigned Tasks ({metrics.tasks.length})</h3>
            {metrics.tasks.length === 0 ? (
              <p className="ws-muted">No tasks currently assigned.</p>
            ) : (
              <div className="td-task-list">
                {metrics.tasks.map((t) => (
                  <div key={t.id} className="td-task-item">
                    <div>
                      <strong>{t.title}</strong>
                      <span className="td-task-sub">
                        {t.project} · Due {formatDateLabel(t.dueDate)}
                        {isTaskOverdue(t) ? " (Overdue)" : ""}
                      </span>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ws-detail-card">
            <h3>Submission &amp; Review History ({submissionHistory.length})</h3>
            {submissionHistory.length === 0 ? (
              <p className="ws-muted">No submissions or reviews yet.</p>
            ) : (
              <div className="td-task-list">
                {submissionHistory.map((t) => (
                  <div key={t.id} className="td-history-item">
                    <div className="td-history-top">
                      <strong>{t.title}</strong>
                      <StatusBadge status={t.status} />
                    </div>
                    <span className="td-task-sub">
                      Submitted: {t.submission?.submittedAt || "—"}
                      {t.reviewDate ? ` · Reviewed: ${t.reviewDate}` : ""}
                    </span>
                    {t.managerFeedback && (
                      <p className="td-feedback">{t.managerFeedback}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {removeTarget && (
          <RemoveConfirmDialog
            member={removeTarget}
            onCancel={() => setRemoveTarget(null)}
            onConfirm={() => {
              onRemoveMember(removeTarget.id);
              setRemoveTarget(null);
              setSelectedEmpId(null);
            }}
          />
        )}
      </section>
    );
  }

  return (
    <section className="manager-team-page" aria-label="Team management">
      {/* 1. Team Overview */}
      <div className="team-header-row">
        <div>
          <h2>Team Overview</h2>
          <p className="team-sub">
            Monitor team capacity, workload distribution, and delivery performance.
          </p>
        </div>
        <button
          type="button"
          className="primary-dark-btn"
          onClick={() => setShowAddModal(true)}
        >
          + Add Member
        </button>
      </div>

      <div className="team-kpi-grid">
        <div className="team-kpi-card">
          <span>Total Members</span>
          <strong>{teamOverview.totalMembers}</strong>
        </div>
        <div className="team-kpi-card">
          <span>Active Members</span>
          <strong className="accent-emerald">{teamOverview.activeMembers}</strong>
        </div>
        <div className="team-kpi-card">
          <span>Assigned Tasks</span>
          <strong className="accent-blue">{teamOverview.assignedTasks}</strong>
        </div>
        <div className="team-kpi-card">
          <span>Completed</span>
          <strong className="accent-teal">{teamOverview.completedTasks}</strong>
        </div>
        <div className="team-kpi-card">
          <span>Pending</span>
          <strong>{teamOverview.pendingTasks}</strong>
        </div>
        <div className="team-kpi-card">
          <span>Overdue</span>
          <strong className="text-danger">{teamOverview.overdueTasks}</strong>
        </div>
      </div>

      {/* 3. Search & Filters */}
      <div className="team-filter-bar">
        <input
          type="search"
          className="team-search-input"
          placeholder="Search team members by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search team members"
        />

        <select
          value={designationFilter}
          onChange={(e) => setDesignationFilter(e.target.value)}
          aria-label="Filter by designation"
        >
          {designations.map((d) => (
            <option key={d} value={d}>
              {d === "ALL" ? "All Designations" : d}
            </option>
          ))}
        </select>

        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          aria-label="Filter by project"
        >
          {projects.map((p) => (
            <option key={p} value={p}>
              {p === "ALL" ? "All Projects" : p}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="On Leave">On Leave</option>
        </select>
      </div>

      {/* 2. Team Members */}
      <div className="team-section-block">
        <div className="team-block-head">
          <h3>Team Members ({filteredMembers.length})</h3>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="ws-empty-state">
            No team members match your search or filter criteria.
          </div>
        ) : (
          <div className="team-members-grid">
            {filteredMembers.map((member) => {
              const { metrics } = member;
              return (
                <article key={member.id} className="member-card">
                  <div className="member-card-top">
                    <button
                      type="button"
                      className="member-identity-btn"
                      onClick={() => setSelectedEmpId(member.id)}
                    >
                      <span className="emp-avatar" aria-hidden="true">
                        {member.initials}
                      </span>
                      <div className="member-identity-text">
                        <strong>{member.name}</strong>
                        <span>{member.designation}</span>
                        <small>{member.email}</small>
                      </div>
                    </button>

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
                    <span>Projects:</span>{" "}
                    <strong>
                      {(metrics.projects || []).length > 0
                        ? metrics.projects.join(", ")
                        : "Unassigned"}
                    </strong>
                  </div>

                  {/* 5. Workload summary inside card */}
                  <div className="member-stats-row">
                    <span>Assigned: {metrics.assigned}</span>
                    <span>Done: {metrics.completed}</span>
                    <span>Pending: {metrics.pending}</span>
                    <span className={metrics.overdue > 0 ? "text-danger" : ""}>
                      Overdue: {metrics.overdue}
                    </span>
                  </div>

                  <div className="member-progress-wrap">
                    <div className="member-progress-labels">
                      <span>Completion rate</span>
                      <span>{metrics.completionRate}%</span>
                    </div>
                    <div className="project-track" aria-hidden="true">
                      <div
                        className="project-fill"
                        style={{ width: `${metrics.completionRate}%` }}
                      />
                    </div>
                  </div>

                  <div className="member-card-actions">
                    <button
                      type="button"
                      className="ws-btn-secondary ws-btn-sm"
                      onClick={() => setSelectedEmpId(member.id)}
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      className="ws-btn-danger ws-btn-sm"
                      onClick={() => setRemoveTarget(member)}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* 5 & 6. Workload & Performance Charts + 8. Team Activity */}
      <div className="team-bottom-grid">
        <div className="ws-detail-card">
          <h3>Team Performance &amp; Workload</h3>
          <p className="team-sub">
            Individual completion rates and task distribution across your team.
          </p>

          <div className="perf-chart" role="img" aria-label="Team completion rate chart">
            {enrichedMembers.map((m) => (
              <div key={m.id} className="perf-bar-row">
                <div className="perf-bar-label">
                  <strong>{m.name}</strong>
                  <span>
                    {m.metrics.completed}/{m.metrics.assigned} completed (
                    {m.metrics.completionRate}%)
                  </span>
                </div>
                <div className="perf-track">
                  <div
                    className="perf-fill"
                    style={{ width: `${m.metrics.completionRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ws-detail-card">
          <h3>Recent Team Activity</h3>
          <p className="team-sub">
            Latest submissions, approvals, change requests, and team updates.
          </p>

          <ul className="activity-feed">
            {activities.slice(0, 6).map((act) => (
              <li key={act.id} className="activity-item">
                <span className={`activity-dot dot-${act.type}`} aria-hidden="true" />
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

      {/* 7. Add Member Modal */}
      {showAddModal && (
        <div
          className="ws-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-member-title"
        >
          <div className="ws-modal ws-modal-sm">
            <header className="ws-modal-header">
              <div>
                <h2 id="add-member-title">Add Existing Employee to Team</h2>
              </div>
              <button
                type="button"
                className="ws-modal-close"
                onClick={() => setShowAddModal(false)}
                aria-label="Close add member dialog"
              >
                ✕
              </button>
            </header>

            {availableEmployees.length === 0 ? (
              <p className="ws-muted">
                All existing employees are already assigned to a team.
              </p>
            ) : (
              <div className="add-member-list">
                {availableEmployees.map((emp) => (
                  <div key={emp.id} className="add-member-row">
                    <div className="dir-left">
                      <span className="emp-avatar" aria-hidden="true">
                        {emp.initials}
                      </span>
                      <div>
                        <strong>{emp.name}</strong>
                        <span className="td-task-sub">
                          {emp.designation} · {emp.skills.join(", ")}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="primary-dark-btn ws-btn-sm"
                      onClick={() => {
                        onAddMember(emp.id);
                        setShowAddModal(false);
                      }}
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {removeTarget && (
        <RemoveConfirmDialog
          member={removeTarget}
          onCancel={() => setRemoveTarget(null)}
          onConfirm={() => {
            onRemoveMember(removeTarget.id);
            setRemoveTarget(null);
          }}
        />
      )}
    </section>
  );
}

function RemoveConfirmDialog({ member, onCancel, onConfirm }) {
  return (
    <div
      className="ws-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="remove-member-title"
    >
      <div className="ws-modal ws-modal-sm">
        <header className="ws-modal-header">
          <h2 id="remove-member-title">Remove from Team?</h2>
          <button
            type="button"
            className="ws-modal-close"
            onClick={onCancel}
            aria-label="Close confirmation"
          >
            ✕
          </button>
        </header>
        <p className="ws-detail-desc">
          Remove <strong>{member.name}</strong> from your team? Their employee
          account and task history will remain intact.
        </p>
        <div className="ws-modal-actions">
          <button type="button" className="ws-btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="ws-btn-danger" onClick={onConfirm}>
            Confirm Remove
          </button>
        </div>
      </div>
    </div>
  );
}

