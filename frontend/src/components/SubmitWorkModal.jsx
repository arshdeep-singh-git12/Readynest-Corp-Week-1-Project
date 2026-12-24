import { useEffect, useState } from "react";
import "./ReviewViews.css";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXT = /\.(png|jpe?g|webp|pdf|docx?|md|txt|csv|zip)$/i;

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function SubmitWorkModal({ task, onSubmit, onClose }) {
  const prev = task.submission || {};
  const [form, setForm] = useState({
    workDescription: prev.workDescription || "",
    githubUrl: prev.githubUrl || "",
    liveUrl: prev.liveUrl || "",
    comments: prev.comments || "",
  });
  const [files, setFiles] = useState(prev.files || []);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const isValidUrl = (val) => {
    if (!val.trim()) return true;
    try {
      const u = new URL(val.trim());
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  };

  const handleFileAdd = (e) => {
    const selected = Array.from(e.target.files || []);
    const valid = [];
    const rejected = [];

    for (const file of selected) {
      if (!ALLOWED_EXT.test(file.name)) {
        rejected.push(`${file.name} (unsupported file type)`);
      } else if (file.size > MAX_FILE_BYTES) {
        rejected.push(`${file.name} (exceeds 5 MB limit)`);
      } else {
        valid.push({
          name: file.name,
          size: formatFileSize(file.size),
          type: file.type || "application/octet-stream",
          url: URL.createObjectURL(file),
          isNewBlob: true,
        });
      }
    }

    if (rejected.length > 0) {
      setFileError(`Skipped: ${rejected.join(", ")}`);
    } else {
      setFileError("");
    }

    if (valid.length > 0) {
      setFiles((current) => [...current, ...valid]);
    }
    e.target.value = "";
  };

  const handleRemoveFile = (index) => {
    setFiles((current) => {
      const target = current[index];
      if (target?.isNewBlob && target.url) {
        URL.revokeObjectURL(target.url);
      }
      return current.filter((_, i) => i !== index);
    });
  };

  const handleCancel = () => {
    for (const f of files) {
      if (f.isNewBlob && f.url) {
        URL.revokeObjectURL(f.url);
      }
    }
    onClose();
  };

  const validate = () => {
    const found = {};
    if (form.workDescription.trim().length < 15) {
      found.workDescription =
        "Please describe your completed work (at least 15 characters).";
    }
    if (!isValidUrl(form.githubUrl)) {
      found.githubUrl = "Enter a valid URL starting with http:// or https://";
    }
    if (!isValidUrl(form.liveUrl)) {
      found.liveUrl = "Enter a valid URL starting with http:// or https://";
    }
    return found;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSubmitting(true);
    onSubmit(task.id, {
      workDescription: form.workDescription.trim(),
      githubUrl: form.githubUrl.trim(),
      liveUrl: form.liveUrl.trim(),
      files: files.map(({ name, size, type, url }) => ({
        name,
        size,
        type,
        url,
      })),
      comments: form.comments.trim(),
    });
  };

  return (
    <div
      className="ws-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-work-title"
    >
      <div className="ws-modal">
        <header className="ws-modal-header">
          <div>
            <span className="ws-modal-kicker">
              {task.id} · {task.project}
            </span>
            <h2 id="submit-work-title">
              {task.submission
                ? "Resubmit Work for Review"
                : "Submit Work for Review"}
            </h2>
          </div>
          <button
            type="button"
            className="ws-modal-close"
            onClick={handleCancel}
            aria-label="Close submission form"
          >
            ✕
          </button>
        </header>

        <form className="ws-modal-form" onSubmit={handleSubmit} noValidate>
          <div className="ws-field">
            <label htmlFor="workDescription">
              Work Description <span className="req">*</span>
            </label>
            <textarea
              id="workDescription"
              rows={4}
              placeholder="Explain what you built, tested, and verified..."
              value={form.workDescription}
              onChange={(e) => {
                setForm((p) => ({ ...p, workDescription: e.target.value }));
                setErrors((p) => ({ ...p, workDescription: "" }));
              }}
              aria-invalid={!!errors.workDescription}
            />
            {errors.workDescription && (
              <span className="ws-error">{errors.workDescription}</span>
            )}
          </div>

          <div className="ws-field-row">
            <div className="ws-field">
              <label htmlFor="githubUrl">GitHub Repository URL (optional)</label>
              <input
                id="githubUrl"
                type="url"
                placeholder="https://github.com/username/repo"
                value={form.githubUrl}
                onChange={(e) => {
                  setForm((p) => ({ ...p, githubUrl: e.target.value }));
                  setErrors((p) => ({ ...p, githubUrl: "" }));
                }}
                aria-invalid={!!errors.githubUrl}
              />
              {errors.githubUrl && (
                <span className="ws-error">{errors.githubUrl}</span>
              )}
            </div>

            <div className="ws-field">
              <label htmlFor="liveUrl">Live Project URL (optional)</label>
              <input
                id="liveUrl"
                type="url"
                placeholder="https://your-app.vercel.app"
                value={form.liveUrl}
                onChange={(e) => {
                  setForm((p) => ({ ...p, liveUrl: e.target.value }));
                  setErrors((p) => ({ ...p, liveUrl: "" }));
                }}
                aria-invalid={!!errors.liveUrl}
              />
              {errors.liveUrl && (
                <span className="ws-error">{errors.liveUrl}</span>
              )}
            </div>
          </div>

          <div className="ws-field">
            <label htmlFor="attachFiles">
              Attach Files (PNG, JPG, PDF, DOC, MD, CSV, ZIP · max 5 MB)
            </label>
            <label className="ws-upload-box" htmlFor="attachFiles">
              <span>Click to upload files</span>
              <small>Attachments are stored in demo session state for review</small>
              <input
                id="attachFiles"
                type="file"
                multiple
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
                      onClick={() => handleRemoveFile(idx)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="ws-field">
            <label htmlFor="comments">Additional Comments (optional)</label>
            <textarea
              id="comments"
              rows={2}
              placeholder="Any notes for your manager..."
              value={form.comments}
              onChange={(e) =>
                setForm((p) => ({ ...p, comments: e.target.value }))
              }
            />
          </div>

          <div className="ws-modal-actions">
            <button
              type="button"
              className="ws-btn-secondary"
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="primary-dark-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit for Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
