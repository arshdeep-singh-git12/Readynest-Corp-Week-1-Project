import { useState } from "react";
import { filesApi } from "../services/api";
import Avatar from "./Avatar";
import "./ReviewViews.css";

const AVATAR_PRESETS = [
  { id: "char:blazergirl", label: "Riya" },
  { id: "char:navyguy", label: "Kabir" },
  { id: "char:suitbeard", label: "Aarav" },
  { id: "char:glasses", label: "Neha" },
  { id: "char:teal", label: "Meera" },
  { id: "char:sardar", label: "Sardar" },
];

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

export default function ProfileSettings({
  user,
  theme,
  onToggleTheme,
  onUpdateProfile,
}) {
  const [name, setName] = useState(user.name || user.role);
  const [email, setEmail] = useState(user.email || "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [isUploading, setIsUploading] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const canCustomizeAvatar =
    user.role === "Manager" || user.role === "Employee";

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_EXT.test(file.name)) {
      setErrorMsg("Please upload a PNG, JPG, or WEBP image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setErrorMsg("Profile image must be 5 MB or smaller.");
      return;
    }

    setIsUploading(true);
    setErrorMsg("");
    setSavedMsg("");
    try {
      const uploaded = await filesApi.upload(file);
      setAvatarUrl(uploaded.url);
      await onUpdateProfile({
        name: name.trim() || user.name,
        email: email.trim() || user.email,
        avatarUrl: uploaded.url,
      });
      setSavedMsg("Profile photo updated.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to upload profile photo.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectPreset = async (presetId) => {
    setAvatarUrl(presetId);
    setErrorMsg("");
    setSavedMsg("");
    try {
      await onUpdateProfile({
        name: name.trim() || user.name,
        email: email.trim() || user.email,
        avatarUrl: presetId,
      });
      setSavedMsg("Profile avatar updated.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to update avatar.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErrorMsg("Name and email are required.");
      return;
    }
    try {
      setErrorMsg("");
      await onUpdateProfile({
        name: name.trim(),
        email: email.trim(),
        avatarUrl,
      });
      setSavedMsg("Profile updated in MySQL.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to update profile.");
    }
  };

  return (
    <section className="ws-section" aria-label="Profile and settings">
      <div className="ws-review-split">
        <form className="ws-detail-card" onSubmit={handleSave}>
          <h3>Profile Information</h3>

          {canCustomizeAvatar && (
            <div className="td-task-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.85rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                <Avatar user={user} avatarUrlOverride={avatarUrl} size="lg" />
                <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                  <strong>Profile Picture</strong>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <label
                      htmlFor="avatar-upload"
                      className="ws-btn-secondary ws-btn-sm"
                      style={{ cursor: isUploading ? "wait" : "pointer" }}
                    >
                      {isUploading ? "Uploading..." : "Upload Photo"}
                    </label>
                    <input
                      id="avatar-upload"
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp"
                      disabled={isUploading}
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                    {avatarUrl && (
                      <button
                        type="button"
                        className="ws-file-btn"
                        onClick={() => handleSelectPreset("")}
                      >
                        Reset to Initials
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ width: "100%" }}>
                <span className="td-task-sub" style={{ display: "block", marginBottom: "0.45rem" }}>
                  Or choose an avatar style:
                </span>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {AVATAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.label}
                      aria-label={`Select ${preset.label} avatar`}
                      aria-pressed={avatarUrl === preset.id}
                      onClick={() => handleSelectPreset(preset.id)}
                      style={{
                        padding: "2px",
                        borderRadius: "50%",
                        background: "transparent",
                        border:
                          avatarUrl === preset.id
                            ? "2px solid #2563eb"
                            : "2px solid transparent",
                        cursor: "pointer",
                      }}
                    >
                      <Avatar user={user} avatarUrlOverride={preset.id} size="md" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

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

          {errorMsg && <span className="ws-error">{errorMsg}</span>}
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
                (saved across sessions)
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
        </div>
      </div>
    </section>
  );
}
