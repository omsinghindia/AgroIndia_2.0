import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../../config/apiBase";
import {
  FaComments,
  FaLeaf,
  FaBookReader,
  FaArrowRight,
  FaInbox,
  FaHeadset,
} from "react-icons/fa";
import "./ExpertDashboardHome.css";

function parseExpert() {
  const raw = localStorage.getItem("expertUser");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function ExpertDashboardHome() {
  const expert = useMemo(() => parseExpert(), []);
  const [count, setCount] = useState(null);
  const [synced, setSynced] = useState(null);

  useEffect(() => {
    if (!expert?.Email) return;
    let cancelled = false;
    fetch(`${API_BASE}/expert/conversations/${encodeURIComponent(expert.Email)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data)) setCount(data.length);
        else setCount(0);
        setSynced(new Date());
      })
      .catch(() => {
        if (!cancelled) {
          setCount(0);
          setSynced(new Date());
        }
      });
    return () => {
      cancelled = true;
    };
  }, [expert?.Email]);

  const name = String(expert?.Name || expert?.Email || "Expert").trim();
  const first = name.split(/\s+/)[0] || name;
  const field = String(expert?.Field || "").trim();

  return (
    <div className="ep-dash-page">
      <section className="ep-dash-hero">
        <p className="ep-dash-eyebrow">AgroIndia expert workspace</p>
        <h1 className="ep-dash-title">
          Welcome back, <span>{first}</span>
        </h1>
        <p className="ep-dash-lead">
          {field
            ? `Your focus: ${field}. Use Messages for live farmer chat, voice, and video — all in one professional inbox.`
            : "Review farmer conversations, share agronomy guidance, and coordinate follow-ups from your dashboard."}
        </p>
        <div className="ep-dash-actions">
          <Link className="ep-dash-btn ep-dash-btn--primary" to="/ExpertDashboard/messages">
            <FaInbox /> Open message inbox
            <FaArrowRight size={12} />
          </Link>
          <a
            className="ep-dash-btn ep-dash-btn--ghost"
            href="/ExpertTalk"
            target="_blank"
            rel="noopener noreferrer"
            title="Opens the farmer-side Expert Talk page (sign in as a farmer to test the full flow)"
          >
            <FaHeadset /> Preview farmer Expert Talk
          </a>
        </div>
      </section>

      <div className="ep-dash-stats">
        <div className="ep-dash-stat">
          <div className="ep-dash-stat-icon">
            <FaComments />
          </div>
          <div className="ep-dash-stat-label">Active threads</div>
          <div className="ep-dash-stat-value">
            {count === null ? "—" : count}
          </div>
          <p className="ep-dash-stat-hint">
            Distinct farmer conversations where you have exchanged messages.
          </p>
        </div>

        <div className="ep-dash-stat">
          <div className="ep-dash-stat-icon ep-dash-stat-icon--teal">
            <FaLeaf />
          </div>
          <div className="ep-dash-stat-label">Advisory</div>
          <div className="ep-dash-stat-value">24/7</div>
          <p className="ep-dash-stat-hint">
            Reply with text, images, or documents — align advice with local conditions and schemes.
          </p>
        </div>

        <div className="ep-dash-stat">
          <div className="ep-dash-stat-icon ep-dash-stat-icon--violet">
            <FaBookReader />
          </div>
          <div className="ep-dash-stat-label">Best practice</div>
          <div className="ep-dash-stat-value">Tips</div>
          <p className="ep-dash-stat-hint">
            Cite package-of-practice, soil health, and water-saving steps when you guide farmers.
          </p>
        </div>
      </div>

      <div className="ep-dash-grid">
        <div className="ep-dash-card">
          <div className="ep-dash-card-icon">
            <FaComments />
          </div>
          <h3>Farmer messages</h3>
          <p>
            Every conversation from Expert Talk appears here with previews. Select a thread to
            reply in real time and start voice or video when needed.
          </p>
          <Link className="ep-dash-card-link" to="/ExpertDashboard/messages">
            Go to inbox →
          </Link>
        </div>

        <div className="ep-dash-card">
          <div className="ep-dash-card-icon" style={{ color: "#2dd4bf" }}>
            <FaLeaf />
          </div>
          <h3>Crop &amp; soil guidance</h3>
          <p>
            Share fertiliser schedules, pest scouting steps, and crop rotation ideas. Attach photos
            or PDFs for clarity.
          </p>
        </div>

        <div className="ep-dash-card">
          <div className="ep-dash-card-icon" style={{ color: "#a78bfa" }}>
            <FaBookReader />
          </div>
          <h3>Schemes &amp; compliance</h3>
          <p>
            When farmers ask about programmes, point them to eligibility basics and documentation
            they should keep ready.
          </p>
        </div>
      </div>

      <p className="ep-dash-footnote">
        {synced
          ? `Dashboard synced ${synced.toLocaleTimeString()}. Ensure the API (port 8000) and socket (7000) are running for live messaging.`
          : "Loading activity…"}
      </p>
    </div>
  );
}
