import iconImg from "../assets/worksphere-icon.png";
import "./BrandLogo.css";

/**
 * Reusable WorkSphere brand logo for use across login, dashboards, and sidebars.
 */
export default function BrandLogo({ size = "md", showTagline = true }) {
  return (
    <div className={`ws-brand-logo ws-brand-logo--${size}`}>
      <img
        src={iconImg}
        alt="WorkSphere logo"
        className="ws-brand-logo__icon"
      />
      <div className="ws-brand-logo__text">
        <span className="ws-brand-logo__name">
          <span className="ws-brand-logo__work">Work</span>
          <span className="ws-brand-logo__sphere">Sphere</span>
        </span>
        {showTagline && (
          <span className="ws-brand-logo__tagline">
            Collaborative Workspace Solutions
          </span>
        )}
      </div>
    </div>
  );
}
