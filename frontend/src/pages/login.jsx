import { useState } from "react";
import BrandLogo from "../components/BrandLogo";
import "./login.css";

const ROLES = ["Admin", "Manager", "Employee"];

const ROLE_SUMMARIES = {
  Admin: {
    email: "admin@worksphere.io",
    title: "Admin Workspace",
    desc: "Full organization control",
    items: [
      "Manage users, teams & role permissions",
      "Monitor all projects & delivery health",
    ],
  },
  Manager: {
    email: "manager@worksphere.io",
    title: "Manager Workspace",
    desc: "Sprint & team execution",
    items: [
      "Create projects & assign team tasks",
      "Track Kanban flow & sprint velocity",
    ],
  },
  Employee: {
    email: "employee@worksphere.io",
    title: "Employee Workspace",
    desc: "Focused daily delivery",
    items: [
      "View assigned tasks & priorities",
      "Move cards from To Do to Done",
    ],
  },
};

export default function Login({
  onLogin,
  onGoRegister,
  onGoHome,
  theme: controlledTheme,
  onToggleTheme,
}) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "Employee",
    remember: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [localTheme, setLocalTheme] = useState("light");

  const theme = controlledTheme ?? localTheme;
  const handleThemeToggle = () => {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      setLocalTheme((t) => (t === "light" ? "dark" : "light"));
    }
  };

  const roleSummary = ROLE_SUMMARIES[form.role];
  const isDark = theme === "dark";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setNotice("");
  };

  const handleRoleSelect = (role) => {
    setForm((prev) => ({ ...prev, role }));
    setNotice("");
  };

  const handleDemoFill = () => {
    setForm((prev) => ({
      ...prev,
      email: ROLE_SUMMARIES[prev.role].email,
      password: "Password@123",
    }));
    setErrors({});
    setNotice(`Demo credentials filled for ${form.role}.`);
  };

  const validate = () => {
    const found = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      found.email = "Enter an email like name@company.com.";
    }
    if (form.password.length < 6) {
      found.password = "Password needs at least 6 characters.";
    }
    return found;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) {
      // Demo only: replace with a backend auth call later.
      onLogin?.({
        email: form.email.trim(),
        role: form.role,
        remember: form.remember,
      });
    }
  };

  return (
    <main className="login-page" data-theme={theme}>
      {onGoHome && (
        <button type="button" className="back-home-btn" onClick={onGoHome}>
          ← Home
        </button>
      )}

      <button
        type="button"
        className="theme-toggle"
        onClick={handleThemeToggle}
        aria-pressed={isDark}
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      >
        {isDark ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </button>

      <div className="bento-shell">
        <section className="bento-showcase" aria-label="WorkSphere overview">
          <div className="showcase-hero">
            <div className="brand-row">
              <BrandLogo size="lg" />
            </div>
            <h2 className="hero-headline">
              One workspace for projects, sprints, and team delivery.
            </h2>
            <p className="hero-copy">
              Built for Admins, Managers, and Employees to plan clearly, track
              Kanban progress, and ship on schedule.
            </p>
          </div>

          <div className="bento-grid">
            <div className="bento-role-card">
              <div className="bento-card-top">
                <span className="bento-badge">{roleSummary.title}</span>
                <span className="bento-sub">{roleSummary.desc}</span>
              </div>
              <ul className="bento-list">
                {roleSummary.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bento-stats-card">
              <span className="stats-title">Live Snapshot</span>
              <div className="stats-row">
                <div className="stat-item">
                  <strong>8</strong>
                  <span>Projects</span>
                </div>
                <div className="stat-item">
                  <strong>24</strong>
                  <span>Open</span>
                </div>
                <div className="stat-item">
                  <strong>61</strong>
                  <span>Done</span>
                </div>
              </div>
              <div className="progress-wrap">
                <div className="progress-labels">
                  <span>Sprint progress</span>
                  <span>72%</span>
                </div>
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" />
                </div>
              </div>
            </div>
          </div>

          <div className="bento-chips">
            <span>Role-Based Access</span>
            <span>Kanban Boards</span>
            <span>Team Analytics</span>
          </div>
        </section>

        <section className="login-container">
          <div className="mobile-brand">
            <BrandLogo size="md" />
          </div>

          <form className="login-card" onSubmit={handleSubmit} noValidate>
            <div className="card-heading">
              <h2>Sign in</h2>
              <p>Select your role and enter your credentials</p>
            </div>

            <div className="role-section">
              <span className="field-label" id="role-group-label">
                Role
              </span>
              <div
                className="role-tabs"
                role="radiogroup"
                aria-labelledby="role-group-label"
              >
                {ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    role="radio"
                    aria-checked={form.role === r}
                    className={`role-tab ${form.role === r ? "active" : ""}`}
                    onClick={() => handleRoleSelect(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="email">Work Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={handleChange}
                aria-invalid={!!errors.email}
                aria-describedby="email-error"
              />
              {errors.email && (
                <span id="email-error" className="error">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="password">Password</label>
              <div className="password-row">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  aria-invalid={!!errors.password}
                  aria-describedby="password-error"
                />
                <button
                  type="button"
                  className="toggle"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && (
                <span id="password-error" className="error">
                  {errors.password}
                </span>
              )}
            </div>

            <div className="form-options">
              <label className="remember-label">
                <input
                  type="checkbox"
                  name="remember"
                  checked={form.remember}
                  onChange={handleChange}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="text-link"
                onClick={() =>
                  setNotice(
                    "Password reset will connect to backend auth in Week 2."
                  )
                }
              >
                Forgot password?
              </button>
            </div>

            {notice && (
              <p className="demo-notice" role="status">
                {notice}
              </p>
            )}

            <button type="submit" className="submit">
              Sign in as {form.role}
            </button>

            <button
              type="button"
              className="demo-fill"
              onClick={handleDemoFill}
            >
              Fill demo credentials ({form.role})
            </button>

            {onGoRegister && (
              <p className="auth-switch">
                New to WorkSphere?{" "}
                <button
                  type="button"
                  className="text-link"
                  onClick={onGoRegister}
                >
                  Create an account
                </button>
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
