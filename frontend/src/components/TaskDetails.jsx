import { useEffect, useState } from "react";
import { formatDateLabel, isTaskOverdue, TASK_STATUS } from "../data/tasks";
import { employeeApi } from "../services/api";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

export default function TaskDetails({
  task,
  onBack,
  onStartWork,
  onOpenSubmitModal,
  onQuerySent,
}) {
  const [queries, setQueries] = useState([]);
  const [question, setQuestion] = useState("");
  const [queryError, setQueryError] = useState("");
  const [sendingQuery, setSendingQuery] = useState(false);

  useEffect(() => {
    let active = true;
    employeeApi
      .getTaskQueries(task.id)
      .then((list) => {
        if (active) setQueries(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [task.id]);

  const handleAskSubmit = async (e) => {
    e.preventDefault();
    if (question.trim().length < 5) {
      setQueryError("Please enter a question (at least 5 characters).");
      return;
    }
    setSendingQuery(true);
    setQueryError("");
    try {
      const created = await employeeApi.askTaskQuery(task.id, question.trim());
      setQueries((prev) => [created, ...prev]);
      setQuestion("");
      onQuerySent?.();
    } catch (err) {
      setQueryError(err.message || "Could not send query.");
    } finally {
      setSendingQuery(false);
    }
  };
  const canStartWork = task.status === TASK_STATUS.TODO;
  const canStartRework = task.status === TASK_STATUS.CHANGES_REQUESTED;
  const canSubmit = task.status === TASK_STATUS.IN_PROGRESS;

  const isLocked =
    task.status === TASK_STATUS.SUBMITTED ||
    task.status === TASK_STATUS.IN_REVIEW ||
    task.status === TASK_STATUS.COMPLETED;

  return (
    <section className="ws-detail-page" aria-label="Task details">
      <div className="ws-detail-topbar">
        <button type="button" className="ws-btn-secondary" onClick={onBack}>
          ← Back to My Tasks
        </button>

        <div className="ws-detail-actions">
          {canStartWork && (
            <button
              type="button"
              className="primary-dark-btn"
              onClick={() => onStartWork(task.id)}
            >
              Start Working
            </button>
          )}

          {canStartRework && (
            <button
              type="button"
              className="primary-dark-btn"
              onClick={() => onStartWork(task.id)}
            >
              Start Rework (Move to In Progress)
            </button>
          )}

          {canSubmit && (
            <button
              type="button"
              className="primary-dark-btn"
              onClick={onOpenSubmitModal}
            >
              {task.submission ? "Resubmit for Review" : "Submit for Review"}
            </button>
          )}

          {isLocked && (
            <button type="button" className="primary-dark-btn" disabled>
              {task.status === TASK_STATUS.COMPLETED
                ? "Completed"
                : "Already Submitted"}
            </button>
          )}
        </div>
      </div>

      <div className="ws-detail-card">
        <div className="ws-detail-header">
          <div className="ws-detail-badges">
            <StatusBadge status={task.status} />
            <span className={`task-priority prio-${task.priority.toLowerCase()}`}>
              {task.priority} Priority
            </span>
            {isTaskOverdue(task) && (
              <span className="ws-status-badge tone-changes">Overdue</span>
            )}
          </div>
          <h2>{task.title}</h2>
          <p className="ws-detail-desc">{task.description}</p>
        </div>

        <div className="ws-info-grid">
          <div className="ws-info-item">
            <span>Project</span>
            <strong>{task.project}</strong>
          </div>
          <div className="ws-info-item">
            <span>Assigned Date</span>
            <strong>{formatDateLabel(task.assignedDate)}</strong>
          </div>
          <div className="ws-info-item">
            <span>Due Date</span>
            <strong>{formatDateLabel(task.dueDate)}</strong>
          </div>
          <div className="ws-info-item">
            <span>Assigned Manager</span>
            <strong>{task.manager}</strong>
            <small>{task.managerEmail}</small>
          </div>
        </div>

        {task.managerFeedback && (
          <div
            className={`ws-feedback-box ${
              task.status === TASK_STATUS.CHANGES_REQUESTED
                ? "is-warning"
                : "is-success"
            }`}
          >
            <strong>
              {task.status === TASK_STATUS.CHANGES_REQUESTED
                ? "Manager Feedback — Changes Requested"
                : "Manager Feedback"}
            </strong>
            <p>{task.managerFeedback}</p>
            {task.reviewDate && (
              <small>Reviewed on {formatDateLabel(task.reviewDate)}</small>
            )}
          </div>
        )}

        {task.submission && (
          <div className="ws-prev-submission">
            <div className="ws-prev-head">
              <h3>Submission Details</h3>
              <span>
                Submitted on {formatDateLabel(task.submission.submittedAt)}
              </span>
            </div>
            <p className="ws-prev-desc">{task.submission.workDescription}</p>

            {(task.submission.githubUrl || task.submission.liveUrl) && (
              <div className="ws-link-row">
                {task.submission.githubUrl && (
                  <a
                    href={task.submission.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ws-ext-link"
                  >
                    GitHub Repository ↗
                  </a>
                )}
                {task.submission.liveUrl && (
                  <a
                    href={task.submission.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ws-ext-link"
                  >
                    Live Project ↗
                  </a>
                )}
              </div>
            )}

            {task.submission.files?.length > 0 && (
              <ul className="ws-file-list">
                {task.submission.files.map((file, i) => (
                  <li key={`${file.name}-${i}`} className="ws-file-item">
                    <span>
                      📎 <strong>{file.name}</strong> ({file.size})
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {task.submission.comments && (
              <p className="ws-prev-comments">
                <strong>Comments:</strong> {task.submission.comments}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="ws-detail-card" style={{ marginTop: "1rem" }}>
        <h3>Ask Manager ({task.manager || "Manager"})</h3>
        <p className="ws-detail-desc" style={{ marginBottom: "0.75rem" }}>
          Have a question or blocker related to <strong>{task.project}</strong> or this task? Send it directly to your manager.
        </p>

        <form className="ws-modal-form" onSubmit={handleAskSubmit} style={{ marginBottom: "1rem" }}>
          <div className="ws-field">
            <label htmlFor="ask-manager-input">Your Question</label>
            <textarea
              id="ask-manager-input"
              rows={3}
              placeholder={`Ask ${task.manager || "your manager"} about ${task.project}...`}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setQueryError("");
              }}
            />
          </div>
          {queryError && <p className="ws-error">{queryError}</p>}
          <div>
            <button
              type="submit"
              className="primary-dark-btn"
              disabled={sendingQuery}
            >
              {sendingQuery ? "Sending..." : "Ask Manager"}
            </button>
          </div>
        </form>

        {queries.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {queries.map((q) => (
              <div
                key={q.id}
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  border: "1px solid rgba(148, 163, 184, 0.28)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    marginBottom: "0.35rem",
                  }}
                >
                  <strong style={{ fontSize: "0.84rem" }}>Your Query</strong>
                  <span
                    className={`emp-status-pill ${
                      q.status === "ANSWERED" ? "is-active" : "is-leave"
                    }`}
                  >
                    {q.status === "ANSWERED" ? "Answered" : "Open"}
                  </span>
                </div>
                <p style={{ margin: "0 0 0.25rem", fontSize: "0.88rem" }}>
                  {q.question}
                </p>
                <span className="ws-muted" style={{ fontSize: "0.76rem" }}>
                  {q.createdAt}
                </span>

                {q.reply && (
                  <div
                    style={{
                      marginTop: "0.65rem",
                      paddingTop: "0.6rem",
                      borderTop: "1px solid rgba(148, 163, 184, 0.2)",
                    }}
                  >
                    <strong style={{ fontSize: "0.82rem", display: "block", marginBottom: "0.2rem" }}>
                      {q.managerName || "Manager"} Replied · {q.repliedAt}
                    </strong>
                    <p style={{ margin: 0, fontSize: "0.86rem" }}>{q.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
