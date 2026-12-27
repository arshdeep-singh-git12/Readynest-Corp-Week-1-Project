import BrandLogo from "./BrandLogo";
import Avatar from "./Avatar";
import "./sidebar.css";

function NavIcon({ name }) {
  const icons = {
    grid: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
    folder: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </svg>
    ),
    calendar: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
    users: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    doc: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M16 13H8M16 17H8" />
      </svg>
    ),
    layers: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
    check: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="9 11 12 14 22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    inbox: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      </svg>
    ),
    bell: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
    activity: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    message: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
    settings: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  };

  return <span className="nav-icon" aria-hidden="true">{icons[name] || icons.grid}</span>;
}

export default function Sidebar({
  navItems,
  activeNav,
  onSelectNav,
  projects = [],
  activeProject = "ALL",
  onSelectProject,
  user,
  pendingCount = 0,
  unreadNotifCount = 0,
  openQueriesCount = 0,
  onLogout,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`ws-sidebar ${isOpen ? "open" : ""}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <BrandLogo size="sm" showTagline={false} />
            <button
              type="button"
              className="sidebar-close"
              onClick={onClose}
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`sidebar-link ${
                  activeNav === item.label ? "active" : ""
                }`}
                onClick={() => {
                  onSelectNav(item.label);
                  onClose();
                }}
              >
                <span className="sidebar-link-main">
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </span>
                {item.badgeKey === "pendingReviews" && pendingCount > 0 && (
                  <span className="sidebar-badge" aria-label={`${pendingCount} pending reviews`}>
                    {pendingCount}
                  </span>
                )}
                {item.badgeKey === "unreadNotifications" && unreadNotifCount > 0 && (
                  <span className="sidebar-badge" aria-label={`${unreadNotifCount} unread notifications`}>
                    {unreadNotifCount}
                  </span>
                )}
                {item.badgeKey === "openQueries" && openQueriesCount > 0 && (
                  <span className="sidebar-badge" aria-label={`${openQueriesCount} open queries`}>
                    {openQueriesCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {projects.length > 0 && onSelectProject && (
            <div className="sidebar-workspaces">
              <span className="workspaces-heading">Projects</span>
              <button
                type="button"
                className={`workspace-btn ${
                  activeProject === "ALL" ? "active" : ""
                }`}
                onClick={() => {
                  onSelectProject("ALL");
                  onClose();
                }}
              >
                All Projects
              </button>
              {projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  className={`workspace-btn ${
                    activeProject === proj.name ? "active" : ""
                  }`}
                  onClick={() => {
                    onSelectProject(proj.name);
                    onClose();
                  }}
                >
                  {proj.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <Avatar user={user} size="sm" />
            <div className="sidebar-user-meta">
              <strong>{user.name || user.role}</strong>
              <span>{user.role}</span>
            </div>
          </div>

          <button type="button" className="logout-btn" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
