import { useState } from "react";
import BrandLogo from "../components/BrandLogo";
import "./landing.css";

const NAV_LINKS = [
  "Features",
  "Workflows",
  "Roles",
  "Kanban",
  "Enterprise",
  "Docs",
];

export default function Landing({ onGoLogin, onGoRegister }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="landing-page" data-theme="dark">
      <div className="landing-glow" aria-hidden="true" />
      <div className="landing-grain" aria-hidden="true" />

      <header className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <BrandLogo size="sm" showTagline={false} />
          </div>

          <nav className="landing-links" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="landing-link"
                onClick={(e) => {
                  e.preventDefault();
                  onGoLogin();
                }}
              >
                {link}
              </a>
            ))}
          </nav>

          <div className="landing-auth">
            <button
              type="button"
              className="nav-login-btn"
              onClick={onGoLogin}
            >
              Log In
            </button>
            <button
              type="button"
              className="nav-register-btn"
              onClick={onGoRegister}
            >
              Register
            </button>
          </div>

          <button
            type="button"
            className="landing-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {menuOpen && (
          <div className="landing-mobile-menu">
            {NAV_LINKS.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="mobile-nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                  onGoLogin();
                }}
              >
                {link}
              </a>
            ))}
            <div className="mobile-auth-row">
              <button
                type="button"
                className="nav-login-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onGoLogin();
                }}
              >
                Log In
              </button>
              <button
                type="button"
                className="nav-register-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onGoRegister();
                }}
              >
                Register
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="landing-hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Powering Teams With
            <br />
            Smart Projects &amp;
            <br />
            Clear Execution
          </h1>

          <p className="hero-subtitle">
            We provide the workspace, role-based dashboards, and Kanban tools
            to plan, track, and deliver enterprise projects at scale.
          </p>

          <div className="hero-ctas">
            <button
              type="button"
              className="cta-primary"
              onClick={onGoRegister}
            >
              Get Started <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="cta-secondary"
              onClick={onGoLogin}
            >
              Log In to Workspace
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

