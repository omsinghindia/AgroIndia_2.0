import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  NavLink,
  Outlet,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  FaHome,
  FaLeaf,
  FaUser,
  FaComments,
  FaCloudSun,
  FaClipboardList,
  FaCheckCircle,
  FaBell,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaBug,
  FaChartLine,
  FaGlobe,
  FaBookmark,
  FaTint,
} from "react-icons/fa";
import "./FarmerHubLayout.css";

function parseUserIsAdmin(authRaw) {
  if (!authRaw) return false;
  try {
    const u = JSON.parse(authRaw);
    return String(u.Username ?? u.username ?? "").trim() === "admin";
  } catch {
    return false;
  }
}

function farmerDisplayName(authRaw) {
  if (!authRaw) return "Farmer";
  try {
    const u = JSON.parse(authRaw);
    const n = String(u.Name ?? "").trim();
    return n || "Farmer";
  } catch {
    return "Farmer";
  }
}

function initials(name) {
  const p = String(name).trim().split(/\s+/).filter(Boolean);
  if (!p.length) return "F";
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
  return (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function formatHubClock(d) {
  const date = d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const time = d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date} · ${time}`;
}

export default function FarmerHubLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState(() => formatHubClock(new Date()));

  useEffect(() => {
    const tick = () => setClock(formatHubClock(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const auth = localStorage.getItem("user");
  const displayName = useMemo(() => farmerDisplayName(auth), [auth]);
  const av = useMemo(() => initials(displayName), [displayName]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const logout = useCallback(() => {
    localStorage.removeItem("user");
    navigate("/sign-in");
  }, [navigate]);

  if (!auth) return <Navigate to="/sign-in" replace />;
  if (parseUserIsAdmin(auth)) return <Navigate to="/Dashboard" replace />;

  const navClass = ({ isActive }) =>
    "farmer-hub-nav-link" + (isActive ? " active" : "");

  return (
    <div className="farmer-hub-root">
      <header className="farmer-hub-header">
        <button
          type="button"
          className="farmer-hub-menu-btn"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <NavLink to="/Farmer_homepage" className="farmer-hub-brand" onClick={closeMenu}>
          <img
            src={`${process.env.PUBLIC_URL}/logopng.png`}
            alt=""
            className="farmer-hub-brand-logo"
            height={40}
          />
          <span>
            <span className="accent">Agro</span>India
          </span>
        </NavLink>

        <div className="farmer-hub-clock" title="Local time" aria-live="polite">
          {clock}
        </div>

        <div className="farmer-hub-header-actions">
          <div className="farmer-hub-user" title={displayName}>
            <span className="farmer-hub-user-avatar" aria-hidden>
              {av}
            </span>
            <div className="farmer-hub-user-meta">
              <div className="farmer-hub-user-name">{displayName}</div>
              <div className="farmer-hub-user-role">Farmer hub</div>
            </div>
          </div>
          <button type="button" className="farmer-hub-logout" onClick={logout}>
            <FaSignOutAlt className="farmer-hub-logout-icon" aria-hidden />
            <span className="farmer-hub-logout-label">Logout</span>
          </button>
        </div>
      </header>

      <div
        className={
          "farmer-hub-backdrop" + (menuOpen ? " is-open" : "")
        }
        aria-hidden
        onClick={closeMenu}
      />

      <div className="farmer-hub-shell">
        <aside
          className={"farmer-hub-sidebar" + (menuOpen ? " is-open" : "")}
          aria-label="Farmer navigation"
        >
          <div className="farmer-hub-sidebar-inner">
            <p className="farmer-hub-sidebar-tagline">Quick access</p>
            <nav onClick={() => window.innerWidth < 992 && closeMenu()}>
            <div className="farmer-hub-nav-section">
              <div className="farmer-hub-nav-label">Home</div>
              <NavLink className={navClass} to="/Farmer_homepage" end>
                <FaHome /> Farmer hub
              </NavLink>
              <NavLink className={navClass} to="/Myaccount">
                <FaUser /> My account
              </NavLink>
            </div>

            <div className="farmer-hub-nav-section">
              <div className="farmer-hub-nav-label">Services</div>
              <NavLink className={navClass} to="/ExpertTalk">
                <FaComments /> Expert talk
              </NavLink>
              <NavLink className={navClass} to="/Weatherdetails">
                <FaCloudSun /> Weather details
              </NavLink>
            </div>

            <div className="farmer-hub-nav-section">
              <div className="farmer-hub-nav-label">Schemes</div>
              <NavLink className={navClass} to="/SchemesMain">
                <FaClipboardList /> Browse schemes
              </NavLink>
              <NavLink className={navClass} to="/Applied">
                <FaClipboardList /> My applications
              </NavLink>
              <NavLink className={navClass} to="/Approved">
                <FaCheckCircle /> Approved
              </NavLink>
            </div>

            <div className="farmer-hub-nav-section">
              <div className="farmer-hub-nav-label">Smart farming</div>
              <NavLink className={navClass} to="/Croprek">
                <FaLeaf /> Crop recommendation
              </NavLink>
              <NavLink className={navClass} to="/Diseasepre">
                <FaBug /> Disease prediction
              </NavLink>
              <NavLink className={navClass} to="/yieldfinder">
                <FaChartLine /> Yield finder
              </NavLink>
            </div>

            <div className="farmer-hub-nav-section">
              <div className="farmer-hub-nav-label">Portals</div>
              <NavLink className={navClass} to="/more/janki">
                <FaBookmark /> JANKI
              </NavLink>
              <NavLink className={navClass} to="/more/bhoomi">
                <FaGlobe /> BHOOMI
              </NavLink>
              <NavLink className={navClass} to="/more/indra">
                <FaTint /> INDRA
              </NavLink>
            </div>

            <div className="farmer-hub-nav-section">
              <div className="farmer-hub-nav-label">More</div>
              <NavLink className={navClass} to="/Notification">
                <FaBell /> Notifications
              </NavLink>
            </div>
          </nav>
          </div>
        </aside>

        <main className="farmer-hub-main">
          <div className="farmer-hub-main-inner">
            <Outlet key={location.pathname} />
          </div>
        </main>
      </div>
    </div>
  );
}
