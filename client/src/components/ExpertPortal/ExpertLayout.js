import React, { useMemo, useState, useEffect, useCallback, useContext } from "react";
import { NavLink, Outlet, Navigate, useNavigate } from "react-router-dom";
import {
  FaThLarge,
  FaInbox,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";
import { AppContext } from "../AuthenticateFarmer/Farmer_account/appContext";
import "./ExpertLayout.css";

function parseExpert() {
  const raw = localStorage.getItem("expertUser");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function initials(name) {
  const p = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!p.length) return "E";
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
  return (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

export default function ExpertLayout() {
  const navigate = useNavigate();
  const { socket } = useContext(AppContext);
  const expert = useMemo(() => parseExpert(), []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [socketLive, setSocketLive] = useState(() => !!socket?.connected);

  useEffect(() => {
    if (!socket) {
      setSocketLive(false);
      return;
    }
    const onConnect = () => setSocketLive(true);
    const onDisconnect = () => setSocketLive(false);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    setSocketLive(socket.connected);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [socket]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  if (!expert || !expert.Email) {
    return <Navigate to="/Expertlogin" replace />;
  }

  const displayName = String(expert.Name || expert.Email || "Expert").trim();
  const av = initials(displayName);

  const logout = () => {
    localStorage.removeItem("expertUser");
    navigate("/Expertlogin");
  };

  const navClass = ({ isActive }) =>
    isActive ? "active" : undefined;

  return (
    <div className="expert-portal-root">
      <header className="expert-portal-header">
        <button
          type="button"
          className="expert-portal-menu-btn"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <NavLink to="/ExpertDashboard" className="expert-portal-brand" onClick={closeMenu}>
          <img
            src={`${process.env.PUBLIC_URL}/logopng.png`}
            alt=""
            className="expert-portal-brand-logo"
            height={32}
          />
          <span className="expert-portal-brand-text">
            <span className="expert-portal-brand-title">AgroIndia — Expert portal</span>
            <span className="expert-portal-brand-sub">Advisory · chat · calls</span>
          </span>
        </NavLink>

        <div className="expert-portal-header-actions">
          <span
            className={"ep-live-pill" + (socketLive ? "" : " is-off")}
            title={socketLive ? "Connected to live messaging" : "Offline — start API & refresh"}
          >
            <span className="ep-live-dot" />
            <span>{socketLive ? "Live" : "Offline"}</span>
          </span>

          <div className="expert-portal-user-chip">
            <span className="expert-portal-user-avatar" aria-hidden>
              {av}
            </span>
            <div className="expert-portal-user-meta">
              <div className="expert-portal-user-name">{displayName}</div>
              <div className="expert-portal-user-role">Verified expert</div>
            </div>
          </div>

          <button type="button" className="expert-portal-btn-logout" onClick={logout}>
            <FaSignOutAlt style={{ marginRight: 6 }} />
            Logout
          </button>
        </div>
      </header>

      <div
        className={"expert-portal-backdrop" + (menuOpen ? " is-open" : "")}
        aria-hidden
        onClick={closeMenu}
      />

      <div className="expert-portal-shell">
        <nav
          className={"expert-portal-nav" + (menuOpen ? " is-open" : "")}
          aria-label="Expert portal"
          onClick={() => window.innerWidth < 992 && closeMenu()}
        >
          <div className="expert-portal-nav-section-label">Workspace</div>
          <NavLink to="/ExpertDashboard" end className={navClass}>
            <FaThLarge /> Dashboard
          </NavLink>
          <NavLink to="/ExpertDashboard/messages" className={navClass}>
            <FaInbox /> Messages
          </NavLink>

          <div className="expert-portal-nav-foot">
            Farmers reach you from <strong style={{ color: "#cbd5e1" }}>Expert Talk</strong> on
            their account. Replies, files, and voice/video use this live connection when the API is
            running.
          </div>
        </nav>

        <main className="expert-portal-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
