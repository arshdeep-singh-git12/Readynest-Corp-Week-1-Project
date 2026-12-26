import { useState } from "react";
import BrandLogo from "../components/BrandLogo";
import "./landing.css";

const NAV_LINKS = [
  { label: "Features", target: "features" },
  { label: "Workflows", target: "workflows" },
  { label: "Roles", target: "roles" },
  { label: "Kanban", target: "kanban" },
  { label: "Enterprise", target: "enterprise" },
];

const HIGHLIGHTS = [
  { value: "3 Portals", label: "Admin, Manager & Employee" },
  { value: "6 Stages", label: "Enforced task lifecycle" },
  { value: "JWT + RBAC", label: "Stateless role security" },
  { value: "PostgreSQL", label: "Cloud-backed persistence" },
];

const FEATURES = [
  {
    tag: "Governance",
    title: "Role-Based Portals",
    desc: "Every user lands in a tailored workspace—Admins govern the org, Managers run projects, and Employees focus on execution.",
  },
  {
    tag: "Execution",
    title: "Structured Kanban Boards",
    desc: "Track work from To Do through In Progress, Submitted, In Review, and Completed with priority and deadline visibility.",
  },
  {
    tag: "Review Loop",
    title: "Deliverables & Feedback",
    desc: "Employees submit GitHub links, live URLs, and file attachments; Managers approve work or request changes with feedback.",
  },
  {
    tag: "Visibility",
    title: "Team Workload & Reports",
    desc: "Monitor task completion rates, overdue items, and individual workload distribution across your assigned teams.",
  },
  {
    tag: "Accountability",
    title: "Live Activity & Alerts",
    desc: "Automatic in-app notifications and organization activity logs keep everyone aligned on assignments and reviews.",
  },
  {
    tag: "Security",
    title: "Scoped Access Control",
    desc: "Backend-enforced permissions ensure managers only manage their assigned teams and employees cannot self-approve tasks.",
  },
];

const ROLES = [
  {
    role: "Admin Portal",
    badge: "Organization Control",
    points: [
      "Create and manage users, roles, and account status",
      "Build teams and assign dedicated managers",
      "Create projects and delegate them to managers",
      "Monitor organization-wide reports and activity logs",
    ],
  },
  {
    role: "Manager Portal",
    badge: "Project & Review Lead",
    points: [
      "Assign tasks with priorities, deadlines, and descriptions",
      "Track team progress across a 5-column Kanban board",
      "Review employee submissions, links, and uploaded files",
      "Approve completed work or request changes with feedback",
    ],
  },
  {
    role: "Employee Portal",
    badge: "Focused Delivery",
    points: [
      "View assigned tasks sorted by priority and due date",
      "Start tasks and submit deliverables for manager review",
      "Attach screenshots, documents, repo, and live links",
      "Track submission history and resubmit after feedback",
    ],
  },
];

const WORKFLOW_STEPS = [
  { code: "TODO", title: "To Do", note: "Assigned by manager" },
  { code: "IN_PROGRESS", title: "In Progress", note: "Employee working" },
  { code: "SUBMITTED", title: "Submitted", note: "Deliverable uploaded" },
  { code: "IN_REVIEW", title: "In Review", note: "Manager inspecting" },
  { code: "COMPLETED", title: "Completed", note: "Approved & closed" },
];

export default function Landing({ onGoLogin, onGoRegister }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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
                key={link.target}
                href={`#${link.target}`}
                className="landing-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.target);
                }}
              >
                {link.label}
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
                key={link.target}
                href={`#${link.target}`}
                className="mobile-nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.target);
                }}
              >
                {link.label}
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

      <main className="landing-main">
        {/* Hero */}
        <section className="landing-hero">
          <div className="hero-content">
            <span className="hero-eyebrow">Enterprise Project &amp; Task Management</span>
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

            <a
              href="#features"
              className="hero-scroll-hint"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("features");
              }}
            >
              Explore WorkSphere ↓
            </a>
          </div>
        </section>

        {/* Highlights strip */}
        <section className="landing-section landing-highlights" aria-label="Platform highlights">
          <div className="landing-container">
            <div className="highlights-grid">
              {HIGHLIGHTS.map((item) => (
                <div key={item.value} className="highlight-card">
                  <div className="highlight-value">{item.value}</div>
                  <div className="highlight-label">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="landing-section">
          <div className="landing-container">
            <div className="section-head">
              <span className="section-kicker">Features</span>
              <h2 className="section-title">Everything your team needs in one workspace</h2>
              <p className="section-desc">
                Built to replace scattered chats and spreadsheets with clear ownership, structured reviews, and real-time progress tracking.
              </p>
            </div>

            <div className="features-grid">
              {FEATURES.map((f) => (
                <article key={f.title} className="glass-card">
                  <span className="card-tag">{f.tag}</span>
                  <h3 className="card-title">{f.title}</h3>
                  <p className="card-desc">{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Role Portals */}
        <section id="roles" className="landing-section">
          <div className="landing-container">
            <div className="section-head">
              <span className="section-kicker">Three Dedicated Portals</span>
              <h2 className="section-title">Designed around real organizational roles</h2>
              <p className="section-desc">
                Each role sees only the tools, data, and actions relevant to their responsibilities.
              </p>
            </div>

            <div className="roles-grid">
              {ROLES.map((r) => (
                <article key={r.role} className="glass-card role-card">
                  <div className="role-card-top">
                    <h3 className="card-title">{r.role}</h3>
                    <span className="card-tag">{r.badge}</span>
                  </div>
                  <ul className="role-list">
                    {r.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Workflows & Kanban */}
        <section id="workflows" className="landing-section">
          <div className="landing-container" id="kanban">
            <div className="section-head">
              <span className="section-kicker">Workflow &amp; Kanban</span>
              <h2 className="section-title">A disciplined task lifecycle from assignment to approval</h2>
              <p className="section-desc">
                Invalid status jumps are blocked automatically. If a manager requests changes, tasks return cleanly to In Progress for resubmission.
              </p>
            </div>

            <div className="workflow-strip">
              {WORKFLOW_STEPS.map((step, idx) => (
                <div key={step.code} className="workflow-node">
                  <span className="workflow-step-num">0{idx + 1}</span>
                  <div className="workflow-step-title">{step.title}</div>
                  <div className="workflow-step-note">{step.note}</div>
                </div>
              ))}
            </div>

            <div className="kanban-preview glass-card">
              <div className="kanban-preview-head">
                <div>
                  <div className="kanban-preview-title">WorkSphere Review Loop</div>
                  <div className="kanban-preview-sub">
                    Employees submit deliverables with GitHub &amp; live links; Managers inspect and approve or request changes.
                  </div>
                </div>
                <span className="rework-pill">Rework: Changes Requested → In Progress</span>
              </div>
            </div>
          </div>
        </section>

        {/* Enterprise */}
        <section id="enterprise" className="landing-section">
          <div className="landing-container">
            <div className="enterprise-banner glass-card">
              <div className="enterprise-copy">
                <span className="section-kicker">Enterprise Architecture</span>
                <h2 className="section-title">Ready to organize your team&apos;s execution?</h2>
                <p className="section-desc">
                  Powered by React, Spring Boot, stateless JWT authentication, and cloud PostgreSQL—built for reliability from day one.
                </p>
              </div>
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
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <BrandLogo size="sm" showTagline={false} />
          <p className="footer-note">
            WorkSphere · Enterprise Project &amp; Task Management System
          </p>
        </div>
      </footer>
    </div>
  );
}
