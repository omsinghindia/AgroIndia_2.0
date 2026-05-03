import React from "react";
import "./AdminToolPage.css";

/**
 * Shared layout for admin tools (APMC, analysis pages, find farmer).
 * Matches the dashboard page background and card styling.
 */
export default function AdminToolPage({
  kicker,
  title,
  description,
  children,
  descriptionClassName,
}) {
  const descClass = ["admin-tool-desc", descriptionClassName].filter(Boolean).join(" ");
  return (
    <div className="admin-tool-page">
      <div className="admin-tool-inner">
        <header className="admin-tool-hero">
          {kicker ? <p className="admin-tool-kicker">{kicker}</p> : null}
          <h1>{title}</h1>
          {description ? <p className={descClass}>{description}</p> : null}
        </header>
        <div className="admin-tool-panel">{children}</div>
      </div>
    </div>
  );
}
