import React, { useMemo, useState } from "react";
import axios from "axios";
import Select from "react-select";
import { Button, Card } from "react-bootstrap";
import { BsBarChartLine, BsGeoAlt, BsInfoCircle, BsSpeedometer2 } from "react-icons/bs";
import { getMlApiBase } from "../../../config/apiBase";
import UTTAR_PRADESH_DISTRICTS from "../../../constants/uttarPradeshDistricts";
import YIELD_MODEL_CROPS from "../../../constants/yieldModelCrops";
import "./yieldFinderPage.css";

const UP_STATE = "Uttar Pradesh";
const YIELD_SEASONS = [
  { value: "Kharif", label: "Kharif" },
  { value: "Rabi", label: "Rabi" },
  { value: "Summer", label: "Summer (incl. Zaid-style crops)" },
  { value: "WholeYear", label: "Whole year" },
];

function parseUser() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function buildYieldUrl(dist, season, crop, area, N, P, K, ph) {
  const base = getMlApiBase();
  const path = `/Crop_Yield/${encodeURIComponent(String(dist).trim())}/${encodeURIComponent(
    String(season).trim()
  )}/${encodeURIComponent(String(crop).trim())}/${area}/${N}/${P}/${K}/${encodeURIComponent(String(ph))}`;
  const qs = `?state=${encodeURIComponent(UP_STATE)}`;
  if (!base) return `${path}${qs}`;
  return `${base.replace(/\/+$/, "")}${path}${qs}`;
}

function formatYieldPayload(yieldVal) {
  if (yieldVal == null) return "—";
  if (typeof yieldVal === "number") return String(yieldVal);
  if (typeof yieldVal === "string") return yieldVal;
  try {
    return JSON.stringify(yieldVal, null, 2);
  } catch {
    return String(yieldVal);
  }
}

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: state.isFocused ? "#3b82f6" : "#e2e8f0",
    boxShadow: state.isFocused ? "0 0 0 3px rgba(59, 130, 246, 0.2)" : "none",
    fontSize: "0.95rem",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: 12,
    overflow: "hidden",
    zIndex: 20,
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.92rem",
    backgroundColor: state.isSelected ? "#2563eb" : state.isFocused ? "#eff6ff" : "#fff",
    color: state.isSelected ? "#fff" : "#0f172a",
  }),
  placeholder: (base) => ({ ...base, color: "#94a3b8" }),
  singleValue: (base) => ({ ...base, color: "#0f172a" }),
};

export default function Yieldfinder() {
  const auth = parseUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nitrogen, setNitrogen] = useState("69");
  const [season, setSeason] = useState("Kharif");
  const [crop, setCrop] = useState("Rice");
  const [area, setArea] = useState("50");
  const [district, setDistrict] = useState("Lucknow");
  const [phosphorus, setPhosphorus] = useState("50");
  const [potassium, setPotassium] = useState("40");
  const [ph, setPh] = useState("5.2");
  const [showResult, setShowResult] = useState(false);
  const [yieldData, setYieldData] = useState(null);

  const districtOptions = useMemo(
    () => UTTAR_PRADESH_DISTRICTS.map((d) => ({ value: d, label: d })),
    []
  );
  const cropOptions = useMemo(() => YIELD_MODEL_CROPS.map((c) => ({ value: c, label: c })), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setYieldData(null);
    setShowResult(false);

    const N = Math.round(Number(nitrogen) || 0);
    const P = Math.round(Number(phosphorus) || 0);
    const K = Math.round(Number(potassium) || 0);
    const a = Math.round(Number(area) || 0);
    const phVal = parseFloat(String(ph).replace(",", ".")) || 0;
    const dist = String(district || "").trim();
    const s = String(season || "").trim();
    const c = String(crop || "").trim();

    if (!dist || !s || !c) {
      setError("Choose district, season, and crop.");
      return;
    }

    setLoading(true);
    try {
      const url = buildYieldUrl(dist, s, c, a, N, P, K, phVal);
      const { data } = await axios.get(url, { timeout: 120000 });
      setYieldData(data);
      setShowResult(true);
    } catch (err) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;
      setError(
        !err.response
          ? "Cannot reach the yield API. Start FastAPI on port 5000 and restart npm start for the proxy."
          : status === 404
          ? "Yield API path not found. Check /Crop_Yield on the ML service."
          : typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((x) => x?.msg || x).join(" ")
          : err.message || "Request failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const yieldDisplay = yieldData?.Yield != null ? formatYieldPayload(yieldData.Yield) : null;
  const productionDisplay =
    yieldData?.Production != null ? formatYieldPayload(yieldData.Production) : null;
  const meta = yieldData?.meta;

  if (!auth) {
    return (
      <div className="yf-login">
        <Card className="yf-login-card">
          <Card.Body>
            <Card.Title>Sign in required</Card.Title>
            <Card.Text>Log in as a farmer to use yield finder.</Card.Text>
            <Button variant="primary" href="/sign-in">
              Farmer sign in
            </Button>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <>
      {loading ? (
        <div className="yf-loading" role="status">
          <div className="yf-spinner" aria-hidden />
          <p style={{ fontWeight: 700, color: "#1e40af" }}>Estimating yield…</p>
        </div>
      ) : null}

      <div className="yf-shell">
        <header className="yf-hero">
          <div className="yf-hero-badge">
            <BsBarChartLine aria-hidden /> Uttar Pradesh · yield estimate
          </div>
          <h1>Yield finder</h1>
          <p>
            Choose your <strong>Uttar Pradesh</strong> district, season, and crop. Weather uses your district;
            the ML model was trained on <strong>Gujarat</strong> crop records — see the note below the result
            for how to read the number.
          </p>
        </header>

        <div className="yf-layout">
          <div className="yf-card yf-form-card">
            <form onSubmit={handleSubmit}>
              <div className="yf-section-title">
                <BsGeoAlt aria-hidden /> Inputs
              </div>
              <div className="yf-fields">
                <div className="yf-field yf-field-full">
                  <label htmlFor="yf_dist">District (Uttar Pradesh)</label>
                  <Select
                    inputId="yf_dist"
                    options={districtOptions}
                    value={districtOptions.find((o) => o.value === district) || null}
                    onChange={(opt) => setDistrict(opt?.value || "")}
                    styles={selectStyles}
                    placeholder="Search or select district…"
                    isSearchable
                    classNamePrefix="yf-rs"
                  />
                </div>
                <div className="yf-field">
                  <label htmlFor="yf_season">Season</label>
                  <select id="yf_season" value={season} onChange={(e) => setSeason(e.target.value)}>
                    {YIELD_SEASONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="yf-field">
                  <label htmlFor="yf_crop">Crop (model labels)</label>
                  <Select
                    inputId="yf_crop"
                    options={cropOptions}
                    value={cropOptions.find((o) => o.value === crop) || null}
                    onChange={(opt) => setCrop(opt?.value || "")}
                    styles={selectStyles}
                    placeholder="Select crop…"
                    isSearchable
                  />
                </div>
                <div className="yf-field">
                  <label htmlFor="yf_area">Area (ha, as in training data)</label>
                  <input
                    id="yf_area"
                    inputMode="numeric"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="50"
                  />
                </div>
                <div className="yf-field">
                  <label htmlFor="yf_n">Nitrogen (N)</label>
                  <input
                    id="yf_n"
                    inputMode="decimal"
                    value={nitrogen}
                    onChange={(e) => setNitrogen(e.target.value)}
                  />
                </div>
                <div className="yf-field">
                  <label htmlFor="yf_p">Phosphorus (P)</label>
                  <input
                    id="yf_p"
                    inputMode="decimal"
                    value={phosphorus}
                    onChange={(e) => setPhosphorus(e.target.value)}
                  />
                </div>
                <div className="yf-field">
                  <label htmlFor="yf_k">Potassium (K)</label>
                  <input
                    id="yf_k"
                    inputMode="decimal"
                    value={potassium}
                    onChange={(e) => setPotassium(e.target.value)}
                  />
                </div>
                <div className="yf-field">
                  <label htmlFor="yf_ph">Soil pH</label>
                  <input
                    id="yf_ph"
                    inputMode="decimal"
                    value={ph}
                    onChange={(e) => setPh(e.target.value)}
                  />
                </div>
              </div>
              <div className="yf-actions">
                <button type="submit" className="yf-submit" disabled={loading}>
                  <BsBarChartLine aria-hidden style={{ marginRight: 6 }} />
                  Estimate yield
                </button>
                <p className="yf-hint">Requests go to FastAPI <code>/Crop_Yield</code> (dev proxy → :5000)</p>
              </div>
              {error ? (
                <div className="yf-error" role="alert">
                  {error}
                </div>
              ) : null}
            </form>
          </div>

          {showResult && yieldData ? (
            <aside className="yf-card yf-result-card">
              <h2 className="yf-result-heading">
                <BsSpeedometer2 aria-hidden style={{ marginRight: 8 }} />
                Result
              </h2>
              <div className="yf-result-highlight">
                <div className="yf-stat-label">Model output (by season)</div>
                <div className="yf-stat-value yf-stat-value--mono">{yieldDisplay ?? "—"}</div>
              </div>
              {productionDisplay ? (
                <div className="yf-result-secondary">
                  <span className="yf-muted">Production (if provided)</span>
                  <div className="yf-mono">{productionDisplay}</div>
                </div>
              ) : null}
              {meta ? (
                <div className="yf-meta">
                  <div className="yf-meta-title">
                    <BsInfoCircle aria-hidden /> How this run was computed
                  </div>
                  <ul className="yf-meta-list">
                    <li>
                      <strong>Weather</strong>: {meta.weather_query} → {meta.temperature_c_used}°C
                    </li>
                    <li>
                      <strong>Season / crop sent to model</strong>: {meta.season_used} · {meta.crop_used}
                    </li>
                    <li>
                      <strong>Internal encoder district</strong> (Gujarat proxy): {meta.model_encoding_district}
                    </li>
                  </ul>
                  <p className="yf-meta-note">{meta.note}</p>
                </div>
              ) : null}
            </aside>
          ) : (
            <aside className="yf-card yf-placeholder-card" aria-hidden>
              <div className="yf-placeholder-inner">
                <BsSpeedometer2 className="yf-placeholder-icon" aria-hidden />
                <p>Submit the form to see yield estimate and methodology notes here.</p>
              </div>
            </aside>
          )}
        </div>
      </div>
    </>
  );
}
