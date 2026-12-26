import { useEffect, useState } from "react";
import { formatDateLabel, STATUS_META, TASK_STATUS } from "../data/tasks";
import { getToken } from "../services/api";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

function authFileUrl(url) {
  if (!url) return "";
  const token = getToken();
  return token ? `${url}?token=${encodeURIComponent(token)}` : url;
}

export function ManagerPendingReviews({ tasks, onViewSubmission }) {
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [employeeFilter, setEmployeeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const pending = tasks.filter(
    (t) =>
      t.status === TASK_STATUS.SUBMITTED || t.status === TASK_STATUS.IN_REVIEW
  );

  const projects = ["ALL", ...new Set(pending.map((t) => t.project))];
  const employees = ["ALL", ...new Set(pending.map((t) => t.assignee))];

  const filtered = pending.filter((t) => {
    if (projectFilter !== "ALL" && t.project !== projectFilter) return false;
    if (employeeFilter !== "ALL" && t.assignee !== employeeFilter) return false;
    if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
    return true;
  });

  return (
    <section className="ws-section" aria-label="Pending reviews">
      <div className="ws-filter-bar">
        <div className="ws-filter-group">
          <label htmlFor="mgr-filter-project">Project</label>
          <select
            id="mgr-filter-project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p} value={p}>
                {p === "ALL" ? "All Projects" : p}
              </option>
            ))}
          </select>
        </div>

        <div className="ws-filter-group">
          <label htmlFor="mgr-filter-emp">Employee</label>
          <select
            id="mgr-filter-emp"
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
          >
            {employees.map((emp) => (
              <option key={emp} value={emp}>
                {emp === "ALL" ? "All Employees" : emp}
              </option>
            ))}
          </select>
        </div>

        <div className="ws-filter-group">
          <label htmlFor="mgr-filter-status">Submission Status</label>
          <select
            id="mgr-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Pending</option>
            <option value={TASK_STATUS.SUBMITTED}>
              {STATUS_META.SUBMITTED.label}
            </option>
            <option value={TASK_STATUS.IN_REVIEW}>
              {STATUS_META.IN_REVIEW.label}
            </option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ws-empty-state">
          No pending submissions match the selected filters.
        </div>
      ) : (
        <div className="ws-table-wrap">
          <table className="ws-table">
            <thead>
              <tr>
                <th>Task Title</th>
                <th>Employee</th>
                <th>Project</th>
                <th>Submitted</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => (
                <tr key={task.id}>
                  <td>
                    <strong>{task.title}</strong>
                    <div className="ws-sub-cell">{task.id}</div>
                  </td>
                  <td>{task.assignee}</td>
                  <td>{task.project}</td>
                  <td>{formatDateLabel(task.submission?.submittedAt || task.lastUpdated)}</td>
                  <td>
                    <span
                      className={`task-priority prio-${task.priority.toLowerCase()}`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={task.status} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="primary-dark-btn ws-btn-sm"
                      onClick={() => onViewSubmission(task.id)}
                    >
                      View Submission
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function ManagerReviewDetail({
  task,
  onBack,
  onApprove,
  onRequestChanges,
}) {
  const [dialogMode, setDialogMode] = useState(null); // "approve" | "changes" | null
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (!dialogMode && !previewFile) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setDialogMode(null);
        setPreviewFile(null);
        setPreviewError(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialogMode, previewFile]);

  const handleConfirm = (e) => {
    e.preventDefault();
    if (dialogMode === "changes" && feedback.trim().length < 5) {
      setFeedbackError("Feedback is required when requesting changes.");
      return;
    }

    if (dialogMode === "approve") {
      onApprove(task.id, feedback.trim());
    } else if (dialogMode === "changes") {
      onRequestChanges(task.id, feedback.trim());
    }
    setDialogMode(null);
    setFeedback("");
    setFeedbackError("");
  };

  const sub = task.submission;

  return (
    <section className="ws-detail-page" aria-label="Review submission">
      <div className="ws-detail-topbar">
        <button type="button" className="ws-btn-secondary" onClick={onBack}>
          ← Back to Pending Reviews
        </button>

        <div className="ws-detail-actions">
          <button
            type="button"
            className="ws-btn-danger"
            onClick={() => {
              setDialogMode("changes");
              setFeedback("");
              setFeedbackError("");
            }}
          >
            Request Changes
          </button>
          <button
            type="button"
            className="ws-btn-approve"
            onClick={() => {
              setDialogMode("approve");
              setFeedback("");
              setFeedbackError("");
            }}
          >
            Approve Submission
          </button>
        </div>
      </div>

      <div className="ws-review-split">
        <div className="ws-detail-card">
          <div className="ws-detail-badges">
            <span className="task-id">{task.id}</span>
            <StatusBadge status={task.status} />
          </div>
          <h2>{task.title}</h2>
          <p className="ws-detail-desc">{task.description}</p>

          <div className="ws-info-grid">
            <div className="ws-info-item">
              <span>Project</span>
              <strong>{task.project}</strong>
            </div>
            <div className="ws-info-item">
              <span>Assigned Employee</span>
              <strong>{task.assignee}</strong>
            </div>
            <div className="ws-info-item">
              <span>Due Date</span>
              <strong>{formatDateLabel(task.dueDate)}</strong>
            </div>
            <div className="ws-info-item">
              <span>Submission Date</span>
              <strong>
                {formatDateLabel(sub?.submittedAt || task.lastUpdated)}
              </strong>
            </div>
          </div>
        </div>

        <div className="ws-detail-card">
          <h3>Employee Submission</h3>
          {sub ? (
            <>
              <div className="ws-sub-block">
                <span className="ws-sub-label">Work Description</span>
                <p>{sub.workDescription}</p>
              </div>

              {(sub.githubUrl || sub.liveUrl) && (
                <div className="ws-sub-block">
                  <span className="ws-sub-label">Project Links</span>
                  <div className="ws-link-row">
                    {sub.githubUrl && (
                      <a
                        href={sub.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="ws-ext-link"
                      >
                        GitHub Repository ↗
                      </a>
                    )}
                    {sub.liveUrl && (
                      <a
                        href={sub.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="ws-ext-link"
                      >
                        Live Project ↗
                      </a>
                    )}
                  </div>
                </div>
              )}

              {sub.files?.length > 0 && (
                <div className="ws-sub-block">
                  <span className="ws-sub-label">Uploaded Files</span>
                  <ul className="ws-file-list">
                    {sub.files.map((file, i) => (
                      <li key={`${file.name}-${i}`} className="ws-file-item">
                        <span>
                          📎 <strong>{file.name}</strong> ({file.size})
                        </span>
                        <div className="ws-file-actions">
                          <button
                            type="button"
                            className="ws-file-btn"
                            onClick={() => {
                              setPreviewError(false);
                              setPreviewFile(file);
                            }}
                          >
                            Preview
                          </button>
                          {file.url && (
                            <a
                              href={authFileUrl(file.url)}
                              download={file.name}
                              className="ws-file-btn"
                            >
                              Download
                            </a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {sub.comments && (
                <div className="ws-sub-block">
                  <span className="ws-sub-label">Additional Comments</span>
                  <p>{sub.comments}</p>
                </div>
              )}
            </>
          ) : (
            <p className="ws-muted">No submission payload attached.</p>
          )}
        </div>
      </div>

      {previewFile && (
        <div
          className="ws-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="File preview"
        >
          <div className="ws-modal ws-modal-sm">
            <header className="ws-modal-header">
              <h2>File Preview: {previewFile.name}</h2>
              <button
                type="button"
                className="ws-modal-close"
                onClick={() => setPreviewFile(null)}
                aria-label="Close preview"
              >
                ✕
              </button>
            </header>
            <div className="ws-preview-body">
              {previewFile.url &&
              previewFile.type?.startsWith("image/") &&
              !previewError ? (
                <img
                  src={authFileUrl(previewFile.url)}
                  alt={previewFile.name}
                  className="ws-preview-img"
                  onError={() => setPreviewError(true)}
                />
              ) : previewFile.url && !previewError ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <p className="ws-muted">
                    Deliverable: <strong>{previewFile.name}</strong> (
                    {previewFile.size}).
                  </p>
                  <a
                    href={authFileUrl(previewFile.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="ws-ext-link"
                    style={{ width: "fit-content" }}
                  >
                    Open / Download File ↗
                  </a>
                </div>
              ) : (
                <p className="ws-muted">
                  Deliverable: <strong>{previewFile.name}</strong> (
                  {previewFile.size}).{" "}
                  {previewError
                    ? "Could not load file from server."
                    : "No file URL stored for this legacy demo attachment."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {dialogMode && (
        <div
          className="ws-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-dialog-title"
        >
          <div className="ws-modal ws-modal-sm">
            <header className="ws-modal-header">
              <h2 id="review-dialog-title">
                {dialogMode === "approve"
                  ? "Confirm Approval"
                  : "Request Changes"}
              </h2>
              <button
                type="button"
                className="ws-modal-close"
                onClick={() => setDialogMode(null)}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </header>

            <form className="ws-modal-form" onSubmit={handleConfirm} noValidate>
              <div className="ws-field">
                <label htmlFor="mgr-feedback">
                  {dialogMode === "approve"
                    ? "Optional Feedback"
                    : "Feedback (required) *"}
                </label>
                <textarea
                  id="mgr-feedback"
                  rows={4}
                  placeholder={
                    dialogMode === "approve"
                      ? "Great work! Approved."
                      : "Explain clearly what changes the employee needs to make..."
                  }
                  value={feedback}
                  onChange={(e) => {
                    setFeedback(e.target.value);
                    setFeedbackError("");
                  }}
                  aria-invalid={!!feedbackError}
                />
                {feedbackError && (
                  <span className="ws-error">{feedbackError}</span>
                )}
              </div>

              <div className="ws-modal-actions">
                <button
                  type="button"
                  className="ws-btn-secondary"
                  onClick={() => setDialogMode(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={
                    dialogMode === "approve" ? "ws-btn-approve" : "ws-btn-danger"
                  }
                >
                  {dialogMode === "approve"
                    ? "Confirm Approval"
                    : "Send Change Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export function ManagerReviewHistory({ tasks }) {
  const reviewed = tasks.filter(
    (t) =>
      t.status === TASK_STATUS.COMPLETED ||
      t.status === TASK_STATUS.CHANGES_REQUESTED
  );

  return (
    <section className="ws-section" aria-label="Review history">
      {reviewed.length === 0 ? (
        <div className="ws-empty-state">No completed reviews yet.</div>
      ) : (
        <div className="ws-table-wrap">
          <table className="ws-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Employee</th>
                <th>Status</th>
                <th>Review Date</th>
                <th>Manager Feedback</th>
              </tr>
            </thead>
            <tbody>
              {reviewed.map((task) => (
                <tr key={task.id}>
                  <td>
                    <strong>{task.title}</strong>
                    <div className="ws-sub-cell">{task.project}</div>
                  </td>
                  <td>{task.assignee}</td>
                  <td>
                    <StatusBadge status={task.status} />
                  </td>
                  <td>{formatDateLabel(task.reviewDate || task.lastUpdated)}</td>
                  <td>
                    <span className="ws-feedback-snippet">
                      {task.managerFeedback || "Approved without comments"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

