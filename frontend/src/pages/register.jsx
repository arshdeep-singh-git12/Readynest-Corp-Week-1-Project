import { useState } from "react";
import BrandLogo from "../components/BrandLogo";
import "./login.css";

const ROLES = ["Admin", "Manager", "Employee"];

export default function Register({
  onRegister,
  onGoLogin,
  onGoHome,
  theme: controlledTheme,
  onToggleTheme,
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Employee",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [localTheme, setLocalTheme] = useState("light");

  const theme = controlledTheme ?? localTheme;
  const isDark = theme === "dark";

  const handleThemeToggle = () => {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      setLocalTheme((t) => (t === "light" ? "dark" : "light"));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleRoleSelect = (role) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const validate = () => {
    const found = {};
    if (form.name.trim().length < 2) {
      found.name = "Enter your full name.";
    }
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
      const result = onRegister?.({
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      });
      if (result && !result.ok) {
        setErrors({ email: result.error });
      }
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
              Create your WorkSphere account in seconds.
            </h2>
            <p className="hero-copy">
              Choose your role to start managing projects, tracking Kanban
              tasks, and collaborating with your team.
            </p>
          </div>

          <div className="bento-chips">
            <span>Instant Workspace Setup</span>
            <span>Role-Based Access</span>
            <span>Kanban Ready</span>
          </div>
        </section>

        <section className="login-container">
          <div className="mobile-brand">
            <BrandLogo size="md" />
          </div>

          <form className="login-card" onSubmit={handleSubmit} noValidate>
            <div className="card-heading">
              <h2>Create account</h2>
              <p>Enter your details to join WorkSphere</p>
            </div>

            <div className="role-section">
              <span className="field-label" id="reg-role-label">
                Role
              </span>
              <div
                className="role-tabs"
                role="radiogroup"
                aria-labelledby="reg-role-label"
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
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Arshdeep Singh"
                value={form.name}
                onChange={handleChange}
                aria-invalid={!!errors.name}
                aria-describedby="reg-name-error"
              />
              {errors.name && (
                <span id="reg-name-error" className="error">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="reg-email">Work Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={handleChange}
                aria-invalid={!!errors.email}
                aria-describedby="reg-email-error"
              />
              {errors.email && (
                <span id="reg-email-error" className="error">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="reg-password">Password</label>
              <div className="password-row">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  aria-invalid={!!errors.password}
                  aria-describedby="reg-password-error"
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
                <span id="reg-password-error" className="error">
                  {errors.password}
                </span>
              )}
            </div>

            <button type="submit" className="submit">
              Create {form.role} account
            </button>

            <p className="auth-switch">
              Already have an account?{" "}
              <button type="button" className="text-link" onClick={onGoLogin}>
                Sign in
              </button>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}

