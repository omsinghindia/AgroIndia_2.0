import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaLeaf,
  FaBug,
  FaClipboardList,
  FaCloudSun,
  FaComments,
  FaRobot,
  FaChartLine,
  FaBell,
  FaUser,
  FaLightbulb,
  FaArrowRight,
  FaSeedling,
} from "react-icons/fa";
import "./Farmer_homepage.css";

function displayFirstName() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return "";
    const u = JSON.parse(raw);
    const n = String(u.Name || "").trim();
    if (!n) return "";
    return n.split(/\s+/)[0];
  } catch {
    return "";
  }
}

const FARMING_TIPS = [
  "Match sowing dates with the 5-day forecast — avoid planting right before heavy rain if drainage is poor.",
  "Rotate cereals with legumes when possible to improve soil nitrogen naturally.",
  "For disease photos: use natural light, focus on lesions, and include a healthy leaf for contrast.",
  "Keep NPK applications aligned with soil tests; over-fertilizing can hurt yield and water quality.",
  "Check scheme deadlines monthly — many programmes have fixed application windows each season.",
];

const FEATURE_CARDS = [
  {
    id: "crop",
    to: "/Croprek",
    img: "Crop Recommendation.jpg",
    mediaBg: "linear-gradient(145deg, #15803d 0%, #052e16 85%)",
    title: "Crop recommendation & yield",
    desc: "Soil, season, and farm details for crop suggestions with stronger yield potential.",
    tag: "AI-assisted",
    Icon: FaLeaf,
  },
  {
    id: "disease",
    to: "/Diseasepre",
    img: "Disease Prediction.jpg",
    mediaBg: "linear-gradient(145deg, #b45309 0%, #422006 90%)",
    title: "Disease detection",
    desc: "Upload crop photos for guidance on possible issues and protective steps.",
    tag: "Vision model",
    Icon: FaBug,
  },
  {
    id: "schemes",
    to: "/SchemesMain",
    img: "Alert And Update System.jpg",
    mediaBg: "linear-gradient(145deg, #0e7490 0%, #164e63 90%)",
    title: "Schemes & updates",
    desc: "Explore schemes, applications, and approvals tailored to your profile.",
    tag: "Government",
    Icon: FaClipboardList,
  },
  {
    id: "weather",
    to: "/Weatherdetails",
    img: "Weather1.jpg",
    mediaBg: "linear-gradient(145deg, #2563eb 0%, #1e3a8a 90%)",
    title: "Weather intelligence",
    desc: "Forecasts and alerts for irrigation planning and crop protection.",
    tag: "Live data",
    Icon: FaCloudSun,
  },
  {
    id: "expert",
    to: "/ExpertTalk",
    img: "Expert talk.png",
    mediaBg: "linear-gradient(145deg, #7c3aed 0%, #3b0764 90%)",
    title: "Expert talk",
    desc: "Connect with specialists for agronomy, inputs, and best practices.",
    tag: "Human support",
    Icon: FaComments,
  },
  {
    id: "isha",
    to: "#isha-assistant",
    img: "Chatbot Grow.jpg",
    mediaBg: "linear-gradient(145deg, #0d9488 0%, #134e4a 90%)",
    title: "ISHA assistant",
    desc: "Floating AI help for crops, schemes, soil, and portal features.",
    tag: "Chat",
    Icon: FaRobot,
    isAnchor: true,
  },
];

const SHORTCUTS = [
  { to: "/yieldfinder", label: "Yield finder", sub: "Uttar Pradesh districts", Icon: FaChartLine },
  { to: "/Myaccount", label: "My account", sub: "Profile & farm details", Icon: FaUser },
  { to: "/Notification", label: "Notifications", sub: "Alerts & updates", Icon: FaBell },
  { to: "/Applied", label: "My applications", sub: "Scheme tracking", Icon: FaClipboardList },
];

function tipForToday() {
  const d = new Date();
  const idx = (d.getFullYear() * 31 + d.getMonth() * 12 + d.getDate()) % FARMING_TIPS.length;
  return FARMING_TIPS[idx];
}

/** Image area: loads `/public/imgs/...` when present; gradient + icon when file is missing. */
function FeatureCardMedia({ publicUrl, card, CardIcon }) {
  const [imgFailed, setImgFailed] = useState(false);
  const encoded = encodeURIComponent(card.img);
  const src = `${publicUrl}/imgs/${encoded}`;

  if (imgFailed) {
    return (
      <div
        className="fh-feature-media fh-feature-media--fallback"
        style={{ "--fh-media-bg": card.mediaBg }}
      >
        <span className="fh-feature-fallback-icon" aria-hidden>
          <CardIcon />
        </span>
        <span className="fh-feature-tag">{card.tag}</span>
      </div>
    );
  }

  return (
    <div className="fh-feature-media">
      <img
        src={src}
        alt=""
        className="fh-feature-img"
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
      />
      <div className="fh-feature-media-scrim" aria-hidden />
      <span className="fh-feature-tag">{card.tag}</span>
      <span className="fh-feature-icon-wrap" aria-hidden>
        <CardIcon />
      </span>
    </div>
  );
}

function Farmer_homepage() {
  const first = useMemo(() => displayFirstName(), []);
  const [tip] = useState(() => tipForToday());

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#isha-assistant") {
        const fab = document.querySelector(".isha-fab");
        fab?.focus?.();
        fab?.click?.();
      }
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const publicUrl = process.env.PUBLIC_URL || "";

  return (
    <div className="farmer-landing-root">
      <div className="fh-ambient" aria-hidden="true">
        <span className="fh-orb fh-orb-a" />
        <span className="fh-orb fh-orb-b" />
        <span className="fh-orb fh-orb-c" />
      </div>

      <section className="fh-welcome fh-reveal">
        <div className="fh-welcome-copy">
          <p className="fh-welcome-eyebrow">
            <FaSeedling className="fh-eyebrow-icon" aria-hidden />
            Farmer hub
          </p>
          <h1 className="fh-welcome-title">
            {first ? (
              <>
                Welcome back, <span className="fh-welcome-name">{first}</span>
              </>
            ) : (
              "Welcome to your farm dashboard"
            )}
          </h1>
          <p className="fh-welcome-sub">
            Schemes, weather, crop intelligence, and expert support — organised in one workspace. Use the
            shortcuts below or open a tool card.
          </p>
          <div className="fh-welcome-actions">
            <Link className="fh-btn fh-btn-primary" to="/SchemesMain">
              Browse schemes
            </Link>
            <Link className="fh-btn fh-btn-ghost" to="/Weatherdetails">
              Weather
            </Link>
            <Link className="fh-btn fh-btn-ghost" to="/ExpertTalk">
              Expert talk
            </Link>
            <Link className="fh-btn fh-btn-ghost" to="/yieldfinder">
              Yield finder
            </Link>
          </div>
        </div>
      </section>

      <section className="fh-stats fh-reveal fh-reveal-delay-1" aria-label="Hub highlights">
        <div className="fh-stat">
          <span className="fh-stat-value">6+</span>
          <span className="fh-stat-label">Smart tools</span>
        </div>
        <div className="fh-stat">
          <span className="fh-stat-value">24/7</span>
          <span className="fh-stat-label">ISHA assistant</span>
        </div>
        <div className="fh-stat">
          <span className="fh-stat-value">UP</span>
          <span className="fh-stat-label">District yield data</span>
        </div>
        <div className="fh-stat">
          <span className="fh-stat-value">Live</span>
          <span className="fh-stat-label">Weather &amp; chat</span>
        </div>
      </section>

      <div className="fh-tip fh-reveal fh-reveal-delay-2" role="note">
        <FaLightbulb className="fh-tip-icon" aria-hidden />
        <div>
          <strong>Tip of the day</strong>
          <p>{tip}</p>
        </div>
      </div>

      <nav className="fh-shortcuts fh-reveal fh-reveal-delay-2" aria-label="Quick shortcuts">
        {SHORTCUTS.map(({ to, label, sub, Icon }) => (
          <Link key={to} to={to} className="fh-shortcut">
            <span className="fh-shortcut-icon" aria-hidden>
              <Icon />
            </span>
            <span className="fh-shortcut-text">
              <span className="fh-shortcut-label">{label}</span>
              <span className="fh-shortcut-sub">{sub}</span>
            </span>
            <FaArrowRight className="fh-shortcut-arrow" aria-hidden />
          </Link>
        ))}
      </nav>

      <div
        id="carouselExampleDark"
        className="carousel carousel-dark slide fh-carousel fh-reveal fh-reveal-delay-3"
        data-bs-ride="carousel"
      >
        <div className="carousel-indicators">
          <button
            type="button"
            data-bs-target="#carouselExampleDark"
            data-bs-slide-to="0"
            className="active"
            aria-current="true"
            aria-label="Slide 1"
          />
          <button type="button" data-bs-target="#carouselExampleDark" data-bs-slide-to="1" aria-label="Slide 2" />
          <button type="button" data-bs-target="#carouselExampleDark" data-bs-slide-to="2" aria-label="Slide 3" />
        </div>
        <div className="carousel-inner">
          <div className="carousel-item active" data-bs-interval="10000">
            <img
              src={`${publicUrl}/imgs/slider1.jpeg`}
              className="d-block w-100 fh-carousel-img"
              alt="Farm landscape"
            />
            <div className="carousel-caption d-none d-md-block fh-carousel-caption">
              <h5>Digital farming</h5>
              <p>Track your profile, land, and benefits in one secure place.</p>
            </div>
          </div>
          <div className="carousel-item" data-bs-interval="2000">
            <img src={`${publicUrl}/imgs/slider2.jpg`} className="d-block w-100 fh-carousel-img" alt="Crops" />
            <div className="carousel-caption d-none d-md-block fh-carousel-caption">
              <h5>Smarter decisions</h5>
              <p>Recommendations, disease checks, and yield insights.</p>
            </div>
          </div>
          <div className="carousel-item">
            <img src={`${publicUrl}/imgs/Overview.jpg`} className="d-block w-100 fh-carousel-img" alt="Overview" />
            <div className="carousel-caption d-none d-md-block fh-carousel-caption">
              <h5>Government schemes</h5>
              <p>Apply, track, and get notified about programmes you qualify for.</p>
            </div>
          </div>
        </div>
        <button className="carousel-control-prev" type="button" data-bs-target="#carouselExampleDark" data-bs-slide="prev">
          <span className="carousel-control-prev-icon" aria-hidden="true" />
          <span className="visually-hidden">Previous</span>
        </button>
        <button className="carousel-control-next" type="button" data-bs-target="#carouselExampleDark" data-bs-slide="next">
          <span className="carousel-control-next-icon" aria-hidden="true" />
          <span className="visually-hidden">Next</span>
        </button>
      </div>

      <div className="allcard">
        <div className="fh-card-grid">
          {FEATURE_CARDS.map((card, i) => {
            const CardIcon = card.Icon;
            return (
            <article
              key={card.id}
              className={`fh-feature-card fh-reveal fh-card-stagger-${Math.min(i + 1, 6)}`}
            >
              <FeatureCardMedia publicUrl={publicUrl} card={card} CardIcon={CardIcon} />
              <div className="fh-feature-body">
                <h3 className="fh-feature-title">{card.title}</h3>
                <p className="fh-feature-desc">{card.desc}</p>
              </div>
              <div className="fh-feature-footer">
                {card.isAnchor ? (
                  <a href="#isha-assistant" className="fh-card-link">
                    Open ISHA →
                  </a>
                ) : (
                  <Link to={card.to} className="fh-card-link">
                    Open tool →
                  </Link>
                )}
              </div>
            </article>
            );
          })}
        </div>
      </div>

      <h2 id="overview_content" className="fh-overview-heading fh-reveal">
        Overview
      </h2>
      <div id="overview" className="fh-overview-box fh-reveal">
        A centralised system that includes each basic detail of the farmer — personal information, communication,
        farm location, field and yield data, credit, insurance, and qualification — to build a digital profile and a
        common database for advancing agriculture. Policymakers can use it to target programmes and subsidies. The
        portal adds recommendations (crops, inputs), alerts (including weather), disease detection, notifications for
        schemes, and expert support.
      </div>
      <span id="isha-assistant" className="fh-sr-only">
        ISHA assistant anchor
      </span>
    </div>
  );
}

export default Farmer_homepage;
