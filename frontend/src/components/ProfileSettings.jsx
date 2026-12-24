import { useState } from "react";
import "./ReviewViews.css";

export default function ProfileSettings({
  user,
  theme,
  onToggleTheme,
  onUpdateProfile,
}) {
  const [name, setName] = useState(user.name || user.role);
  const [email, setEmail] = useState(user.email || "");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [reviewAlerts, setReviewAlerts] = useState(true);
  const [savedMsg, setSavedMsg] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onUpdateProfile({ name: name.trim(), email: email.trim() });
    setSavedMsg("Profile and preferences saved.");
  };

  return (
    <section className="ws-section" aria-label="Profile and settings">
      <div className="ws-review-split">
        <form className="ws-detail-card" onSubmit={handleSave}>
          <h3>Profile Information</h3>

          <div className="ws-field">
            <label htmlFor="prof-name">Display Name</label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSavedMsg("");
              }}
            />
          </div>

          <div className="ws-field">
            <label htmlFor="prof-email">Work Email</label>
            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSavedMsg("");
              }}
            />
          </div>

          <div className="ws-field">
            <label htmlFor="prof-role">Assigned Role</label>
            <input id="prof-role" type="text" value={user.role} disabled />
          </div>

          {savedMsg && <p className="ws-feedback-box is-success">{savedMsg}</p>}

          <div>
            <button type="submit" className="primary-dark-btn">
              Save Changes
            </button>
          </div>
        </form>

        <div className="ws-detail-card">
          <h3>Workspace Preferences</h3>

          <div className="td-task-item">
            <div>
              <strong>Appearance Theme</strong>
              <span className="td-task-sub">
                Currently using {theme === "dark" ? "Dark" : "Light"} mode
              </span>
            </div>
            <button
              type="button"
              className="ws-btn-secondary"
              onClick={onToggleTheme}
            >
              Switch to {theme === "dark" ? "Light" : "Dark"}
            </button>
          </div>

          <label className="td-task-item" style={{ cursor: "pointer" }}>
            <div>
              <strong>Task Assignment Alerts</strong>
              <span className="td-task-sub">
                Notify when new tasks are assigned or updated
              </span>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
            />
          </label>

          <label className="td-task-item" style={{ cursor: "pointer" }}>
            <div>
              <strong>Submission &amp; Review Alerts</strong>
              <span className="td-task-sub">
                Notify when submissions are reviewed or approved
              </span>
            </div>
            <input
              type="checkbox"
              checked={reviewAlerts}
              onChange={(e) => setReviewAlerts(e.target.checked)}
            />
          </label>
        </div>
      </div>
    </section>
  );
}

