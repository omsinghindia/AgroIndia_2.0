import React, { useCallback } from "react";
import { MapContainer, TileLayer, LayersControl, useMap } from "react-leaflet";
import {
  BsArrowRepeat,
  BsBoundingBox,
  BsCompass,
  BsGeoAlt,
  BsGlobe2,
  BsGraphUp,
  BsLayersHalf,
  BsMoisture,
  BsSpeedometer2,
} from "react-icons/bs";
import "leaflet/dist/leaflet.css";
import "./BhoomiPage.css";

const INDIA_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

const ANALYSIS_FEATURES = [
  {
    icon: BsArrowRepeat,
    title: "Multi-temporal",
    text: "Compare clear-sky scenes to track canopy, bare soil, and seasonal shifts.",
  },
  {
    icon: BsGraphUp,
    title: "Vegetation signal",
    text: "Greenness trends aligned with crop vigor and stress between field visits.",
  },
  {
    icon: BsBoundingBox,
    title: "Boundary context",
    text: "Relate plot edges to roads, water, and neighbouring land from above.",
  },
];

const METRICS = [
  { id: "veg", label: "Vegetation health", value: 72, hint: "NDVI-style index", color: "bhoomi-ring--veg" },
  { id: "moist", label: "Moisture signal", value: 58, hint: "Soil / canopy", color: "bhoomi-ring--moist" },
  { id: "land", label: "Land suitability", value: 81, hint: "Composite score", color: "bhoomi-ring--land" },
];

function MapLocateButton() {
  const map = useMap();
  const flyToMe = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        map.flyTo([pos.coords.latitude, pos.coords.longitude], 14, { duration: 1.2 });
      },
      () => {}
    );
  }, [map]);

  return (
    <div className="bhoomi-map-toolbar">
      <button type="button" className="bhoomi-map-btn" onClick={flyToMe}>
        <BsGeoAlt className="bhoomi-map-btn-icon" aria-hidden />
        My location
      </button>
    </div>
  );
}

function MetricRing({ value, label, hint, ringClass }) {
  const deg = (value / 100) * 360;
  return (
    <div className="bhoomi-metric-card">
      <div
        className={`bhoomi-ring ${ringClass}`}
        style={{ "--bhoomi-pct": `${deg}deg` }}
        role="img"
        aria-label={`${label} ${value} percent`}
      >
        <span className="bhoomi-ring-inner">
          <span className="bhoomi-ring-value">{value}</span>
          <span className="bhoomi-ring-unit">%</span>
        </span>
      </div>
      <div className="bhoomi-metric-card-text">
        <span className="bhoomi-metric-card-label">{label}</span>
        <span className="bhoomi-metric-card-hint">{hint}</span>
      </div>
    </div>
  );
}

export default function BhoomiPage() {
  return (
    <div className="bhoomi-shell">
      <div className="bhoomi-page">
        <header className="bhoomi-hero">
          <div className="bhoomi-hero-bg" aria-hidden />
          <div className="bhoomi-hero-inner">
            <div className="bhoomi-hero-badge">
              <BsGlobe2 aria-hidden />
              Land intelligence
            </div>
            <h1 className="bhoomi-hero-title">
              <span className="bhoomi-hero-title-mark">BHOOMI</span>
            </h1>
            <p className="bhoomi-hero-lead">
              Live satellite imagery, vegetation insight, and land context — so you can monitor fields
              from orbit and ground truth with confidence.
            </p>
            <div className="bhoomi-hero-chips">
              <span className="bhoomi-chip">
                <BsLayersHalf aria-hidden /> Multi-layer maps
              </span>
              <span className="bhoomi-chip">
                <BsSpeedometer2 aria-hidden /> Demo analytics
              </span>
              <span className="bhoomi-chip">
                <BsCompass aria-hidden /> Geolocate &amp; zoom
              </span>
            </div>
          </div>
        </header>

        <section className="bhoomi-map-section" aria-label="Satellite map">
          <div className="bhoomi-map-card">
            <div className="bhoomi-map-card-head">
              <div className="bhoomi-map-card-title-block">
                <div className="bhoomi-map-icon-wrap">
                  <BsGlobe2 aria-hidden />
                </div>
                <div>
                  <h2 className="bhoomi-map-card-title">Live satellite view</h2>
                  <p className="bhoomi-map-card-sub">
                    Esri World Imagery — switch layers, pan, and zoom. Use street map to match features
                    on the ground.
                  </p>
                </div>
              </div>
              <span className="bhoomi-live-pill">
                <span className="bhoomi-live-dot" aria-hidden />
                Live tiles
              </span>
            </div>
            <div className="bhoomi-map-wrap">
              <MapContainer
                center={INDIA_CENTER}
                zoom={DEFAULT_ZOOM}
                scrollWheelZoom
                style={{ height: "100%", width: "100%" }}
              >
                <LayersControl position="topright">
                  <LayersControl.BaseLayer checked name="Satellite (live imagery)">
                    <TileLayer
                      attribution='Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
                      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    />
                  </LayersControl.BaseLayer>
                  <LayersControl.BaseLayer name="Street map">
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                  </LayersControl.BaseLayer>
                </LayersControl>
                <MapLocateButton />
              </MapContainer>
            </div>
          </div>
        </section>

        <div className="bhoomi-grid">
          <section className="bhoomi-panel bhoomi-panel--analysis" aria-label="Satellite image analysis">
            <div className="bhoomi-panel-head">
              <div className="bhoomi-panel-icon bhoomi-panel-icon--sat">
                <BsGlobe2 aria-hidden />
              </div>
              <div>
                <h2 className="bhoomi-panel-title">Satellite image analysis</h2>
                <p className="bhoomi-panel-dek">What you can read from multi-temporal imagery</p>
              </div>
            </div>
            <ul className="bhoomi-feature-list">
              {ANALYSIS_FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="bhoomi-feature-item">
                  <span className="bhoomi-feature-icon" aria-hidden>
                    <Icon />
                  </span>
                  <div>
                    <span className="bhoomi-feature-title">{title}</span>
                    <span className="bhoomi-feature-text">{text}</span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="bhoomi-callout">
              <BsMoisture className="bhoomi-callout-icon" aria-hidden />
              <p>
                Zoom to your farm on satellite, then toggle <strong>Street map</strong> to line up
                roads, bunds, and boundaries with what you see in the field.
              </p>
            </div>
          </section>

          <section className="bhoomi-panel bhoomi-panel--metrics" aria-label="Farming and land analysis">
            <div className="bhoomi-panel-head">
              <div className="bhoomi-panel-icon bhoomi-panel-icon--land">
                <BsGeoAlt aria-hidden />
              </div>
              <div>
                <h2 className="bhoomi-panel-title">Farming &amp; land analysis</h2>
                <p className="bhoomi-panel-dek">Illustrative scores — connect your NDVI &amp; soil APIs</p>
              </div>
            </div>
            <div className="bhoomi-metrics-row">
              {METRICS.map((m) => (
                <MetricRing key={m.id} value={m.value} label={m.label} hint={m.hint} ringClass={m.color} />
              ))}
            </div>
            <p className="bhoomi-footnote">
              Values are placeholders for demo. Replace with live indices from your backend or GIS pipeline.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
