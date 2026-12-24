import { TASK_STATUS } from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./ReviewViews.css";

export default function TaskDetails({
  task,
  onBack,
  onStartWork,
  onOpenSubmitModal,
}) {
  const canSubmit =
    task.status === TASK_STATUS.TODO ||
    task.status === TASK_STATUS.IN_PROGRESS ||
    task.status === TASK_STATUS.CHANGES_REQUESTED;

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
          {task.status === TASK_STATUS.TODO && (
            <button
              type="button"
              className="ws-btn-secondary"
              onClick={() => onStartWork(task.id)}
            >
              Start Working
            </button>
          )}

          {canSubmit && (
            <button
              type="button"
              className="primary-dark-btn"
              onClick={onOpenSubmitModal}
            >
              {task.status === TASK_STATUS.CHANGES_REQUESTED
                ? "Resubmit for Review"
                : "Submit for Review"}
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
            <span className="task-id">{task.id}</span>
            <StatusBadge status={task.status} />
            <span className={`task-priority prio-${task.priority.toLowerCase()}`}>
              {task.priority} Priority
            </span>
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
            <strong>{task.assignedDate}</strong>
          </div>
          <div className="ws-info-item">
            <span>Due Date</span>
            <strong>{task.dueDate}</strong>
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
            {task.reviewDate && <small>Reviewed on {task.reviewDate}</small>}
          </div>
        )}

        {task.submission && (
          <div className="ws-prev-submission">
            <div className="ws-prev-head">
              <h3>Submission Details</h3>
              <span>Submitted on {task.submission.submittedAt}</span>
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
    </section>
  );
}

