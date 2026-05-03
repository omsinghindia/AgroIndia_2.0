import React, { useCallback, useMemo, useState } from "react";
import axios from "axios";
import { Button, Card, ProgressBar } from "react-bootstrap";
import ReactApexChart from "react-apexcharts";
import { BsCloudSun, BsCrop, BsGeoAlt, BsGraphUp } from "react-icons/bs";
import { getMlApiBase } from "../../../config/apiBase";
import "./cropRecommendation.css";

const ML_HINT =
  process.env.NODE_ENV === "development" && !process.env.REACT_APP_ML_API_URL
    ? "same-origin (dev proxy → http://127.0.0.1:5000)"
    : getMlApiBase() || "http://127.0.0.1:5000";

function parseUser() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function normalizeCropPayload(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.Top)) return data.Top;
  return [];
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function scalar(v) {
  if (v == null) return 0;
  if (Array.isArray(v)) return num(v[0], 0);
  return num(v, 0);
}

/** Free weather (no API key): Open-Meteo geocoding + forecast */
async function fetchOpenMeteoSnapshot(city) {
  const name = String(city || "").trim();
  if (name.length < 2) return null;
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      name
    )}&count=1&language=en&format=json`
  );
  const geo = await geoRes.json();
  if (!geo.results?.length) return { error: "City not found for weather lookup." };
  const { latitude, longitude, name: resolved } = geo.results[0];
  const wRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation&timezone=auto`
  );
  const w = await wRes.json();
  const c = w.current;
  if (!c) return { error: "Weather data unavailable." };
  return {
    label: resolved,
    temp: c.temperature_2m,
    humidity: c.relative_humidity_2m,
    precip: c.precipitation,
  };
}

function buildRecommendationUrl(city, N, P, K, Ph, rain) {
  const base = getMlApiBase();
  const citySeg = encodeURIComponent(String(city).trim());
  const phSeg = encodeURIComponent(String(Ph));
  const rainSeg = encodeURIComponent(String(rain));
  const path = `/Crop_Recommandation/${citySeg}/${N}/${P}/${K}/${phSeg}/${rainSeg}`;
  if (!base) return path;
  return `${base.replace(/\/+$/, "")}${path}`;
}

export default function Croprek() {
  const auth = useMemo(() => parseUser(), []);
  const [top5datacrop0, setTop5data0] = useState([]);
  const [Cropfert, setCropfert] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nitrogen, setNitrogen] = useState("85");
  const [city, setCity] = useState(() => (auth?.Taluka ? String(auth.Taluka) : ""));
  const [phosphorus, setPhosphorus] = useState("70");
  const [potassium, setPotassium] = useState("60");
  const [ph, setPh] = useState("6");
  const [rain, setRain] = useState("90");
  const [shownCrop, setShownCrop] = useState(null);
  const [showTop5, setShowTop5] = useState(false);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const refreshWeather = useCallback(async (c) => {
    setWeatherLoading(true);
    setWeather(null);
    try {
      const snap = await fetchOpenMeteoSnapshot(c);
      setWeather(snap);
    } catch {
      setWeather({ error: "Could not load weather (network)." });
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const handleShow = (crop) => {
    setShownCrop(crop);
    if (crop?.Fert) setCropfert(crop.Fert);
    else setCropfert("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShownCrop(null);
    setShowTop5(false);
    setTop5data0([]);

    const N = Math.round(num(nitrogen, 0));
    const P = Math.round(num(phosphorus, 0));
    const K = Math.round(num(potassium, 0));
    const phVal = parseFloat(String(ph).replace(",", ".")) || 0;
    const rainVal = parseFloat(String(rain).replace(",", ".")) || 0;
    const cityTrim = String(city || "").trim();

    if (!cityTrim) {
      setError("Enter a city or taluka name for soil–weather context.");
      return;
    }

    setLoading(true);
    try {
      const url = buildRecommendationUrl(cityTrim, N, P, K, phVal, rainVal);
      const { data } = await axios.get(url, { timeout: 120000 });
      const crops = normalizeCropPayload(data);
      if (!crops.length) {
        setError("No crop suggestions returned. Check ML API and city name.");
        setLoading(false);
        return;
      }
      setTop5data0(crops);
      setShowTop5(true);
      refreshWeather(cityTrim);
    } catch (err) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;
      let msg;
      if (!err.response) {
        msg =
          "Cannot reach the crop API. Start FastAPI from the project folder: python -m uvicorn main:app1 --host 127.0.0.1 --port 5000 (then restart npm start if you use the dev proxy).";
      } else if (status === 502 || status === 503) {
        msg =
          "ML service is down or not reachable on port 5000. Start the FastAPI app, then try again.";
      } else if (status === 404) {
        msg =
          "Crop API path not found. Ensure FastAPI is running on port 5000 with route /Crop_Recommandation/…";
      } else {
        msg =
          (typeof detail === "string" ? detail : null) ||
          err?.message ||
          "Request failed.";
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const chartvalue = top5datacrop0.map((i) => num(i.Prob, 0) * 100);
  const labelvalue = top5datacrop0.map((i) => i.Crop);

  const soilChartSeries = shownCrop
    ? [
        {
          name: "Your input",
          data: [
            num(nitrogen, 0),
            num(phosphorus, 0),
            num(potassium, 0),
            num(ph, 0),
          ],
        },
        {
          name: "Typical need (dataset)",
          data: [
            scalar(shownCrop.Requir_Nitro),
            scalar(shownCrop.Require_Phosp),
            scalar(shownCrop.Require_cal),
            scalar(shownCrop.Requir_Ph),
          ],
        },
      ]
    : [];

  const weatherChartSeries = shownCrop
    ? [
        {
          name: "Your inputs / live",
          data: [
            num(rain, 0),
            scalar(shownCrop.User_temp),
            scalar(shownCrop.User_humidity),
          ],
        },
        {
          name: "Crop preference (mean)",
          data: [
            scalar(shownCrop.Require_rain),
            scalar(shownCrop.Require_temp),
            scalar(shownCrop.Require_humidity),
          ],
        },
      ]
    : [];

  if (!auth) {
    return (
      <div className="cr-login-gate">
        <Card style={{ maxWidth: 420, padding: "1.5rem" }}>
          <Card.Body>
            <Card.Title>Sign in required</Card.Title>
            <Card.Text>Log in as a farmer to use crop recommendation.</Card.Text>
            <Button variant="success" href="/sign-in">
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
        <div className="cr-loading-overlay" role="status" aria-live="polite">
          <div className="cr-spinner" aria-hidden />
          <p style={{ fontWeight: 700, color: "#14532d" }}>Running crop model…</p>
        </div>
      ) : null}

      <div className="cr-shell">
        <header className="cr-hero">
          <div className="cr-hero-badge">
            <BsCrop aria-hidden /> ML + live weather
          </div>
          <h1>Crop recommendation</h1>
          <p>
            Enter soil NPK, pH, and rainfall, plus your location. We call your{" "}
            <strong>FastAPI</strong> model ({ML_HINT}) and enrich the page with{" "}
            <strong>Open-Meteo</strong> (free, no key) for current weather at that place.
          </p>
        </header>

        <div className="cr-grid">
          <div className="cr-card">
            <h2>
              <BsGeoAlt aria-hidden /> Soil &amp; location
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="cr-fields">
                <div className="cr-field">
                  <label htmlFor="cr_city">City / taluka</label>
                  <input
                    id="cr_city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Ahmedabad"
                    autoComplete="off"
                  />
                </div>
                <div className="cr-field">
                  <label htmlFor="cr_n">Nitrogen (N)</label>
                  <input
                    id="cr_n"
                    inputMode="decimal"
                    value={nitrogen}
                    onChange={(e) => setNitrogen(e.target.value)}
                    placeholder="85"
                  />
                </div>
                <div className="cr-field">
                  <label htmlFor="cr_p">Phosphorus (P)</label>
                  <input
                    id="cr_p"
                    inputMode="decimal"
                    value={phosphorus}
                    onChange={(e) => setPhosphorus(e.target.value)}
                    placeholder="70"
                  />
                </div>
                <div className="cr-field">
                  <label htmlFor="cr_k">Potassium (K)</label>
                  <input
                    id="cr_k"
                    inputMode="decimal"
                    value={potassium}
                    onChange={(e) => setPotassium(e.target.value)}
                    placeholder="60"
                  />
                </div>
                <div className="cr-field">
                  <label htmlFor="cr_ph">Soil pH</label>
                  <input
                    id="cr_ph"
                    inputMode="decimal"
                    value={ph}
                    onChange={(e) => setPh(e.target.value)}
                    placeholder="6"
                  />
                </div>
                <div className="cr-field">
                  <label htmlFor="cr_rain">Rainfall (mm)</label>
                  <input
                    id="cr_rain"
                    inputMode="decimal"
                    value={rain}
                    onChange={(e) => setRain(e.target.value)}
                    placeholder="90"
                  />
                </div>
              </div>
              <div className="cr-actions">
                <button type="submit" className="cr-submit" disabled={loading}>
                  Get recommendations
                </button>
                <p className="cr-hint">ML: {ML_HINT}</p>
              </div>
              {error ? (
                <div className="cr-error" role="alert">
                  {error}
                </div>
              ) : null}
            </form>
          </div>

          <div className="cr-card cr-card--weather">
            <h2>
              <BsCloudSun aria-hidden /> Internet weather
            </h2>
            {weatherLoading ? (
              <p className="cr-weather-strip">Loading Open-Meteo…</p>
            ) : weather?.error ? (
              <p className="cr-weather-strip">{weather.error}</p>
            ) : weather?.label ? (
              <div className="cr-weather-strip">
                <strong>{weather.label}</strong>
                <br />
                {weather.temp != null ? (
                  <>
                    Now: <strong>{Math.round(weather.temp)}°C</strong>
                    {weather.humidity != null ? (
                      <>
                        {" "}
                        · humidity <strong>{Math.round(weather.humidity)}%</strong>
                      </>
                    ) : null}
                    {weather.precip != null ? (
                      <>
                        {" "}
                        · precip <strong>{weather.precip} mm</strong>
                      </>
                    ) : null}
                  </>
                ) : (
                  "No current values."
                )}
                <p className="cr-weather-muted">
                  Data from Open-Meteo (free). Submit the form to refresh for your city.
                </p>
              </div>
            ) : (
              <p className="cr-weather-strip">
                Submit the form to fetch live weather for your city from the internet.
              </p>
            )}
            <button
              type="button"
              className="btn btn-outline-success btn-sm mt-2"
              onClick={() => refreshWeather(city)}
              disabled={weatherLoading || !String(city).trim()}
            >
              Refresh weather
            </button>
          </div>
        </div>

        {showTop5 ? (
          <>
            <div className="cr-results-head">
              <p>
                <strong>Top matches</strong> for <strong>{city}</strong> with N{" "}
                <strong>{nitrogen}</strong>, P <strong>{phosphorus}</strong>, K{" "}
                <strong>{potassium}</strong>, pH <strong>{ph}</strong>, rain{" "}
                <strong>{rain}</strong> mm.
              </p>
            </div>

            <div className="cr-cards">
              {top5datacrop0.map((crop, idx) => (
                <div key={`${crop.Crop}-${idx}`} className="cr-crop-card">
                  <div className="cr-crop-img-wrap" style={{ position: "relative" }}>
                    <span className="cr-crop-rank">{idx + 1}</span>
                    <img
                      src={`${process.env.PUBLIC_URL}/crop_image/${crop.Crop}.jpg`}
                      alt=""
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                  <div className="cr-crop-body">
                    <div className="cr-crop-title">{crop.Crop}</div>
                    <div className="cr-progress-wrap">
                      <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#4b5563" }}>
                        Match score
                      </div>
                      <ProgressBar
                        now={num(crop.Prob, 0) * 100}
                        max={100}
                        label={`${Math.round(num(crop.Prob, 0) * 100)}%`}
                        animated
                        style={{ height: 10, borderRadius: 8 }}
                      />
                    </div>
                    <Button variant="success" size="sm" className="w-100" onClick={() => handleShow(crop)}>
                      View soil &amp; weather
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {shownCrop ? (
              <div className="cr-detail-block">
                <h3>
                  <BsGraphUp aria-hidden /> {shownCrop.Crop} — soil &amp; weather
                </h3>
                <div className="cr-charts">
                  <div className="cr-chart-box">
                    <ReactApexChart
                      options={{
                        chart: { type: "bar", toolbar: { show: false }, fontFamily: "inherit" },
                        title: { text: "Soil analysis", align: "left" },
                        plotOptions: { bar: { borderRadius: 6, columnWidth: "55%" } },
                        dataLabels: { enabled: true },
                        xaxis: {
                          categories: ["Nitrogen", "Phosphorus", "Potassium", "pH"],
                        },
                        colors: ["#22c55e", "#0ea5e9"],
                        legend: { position: "top" },
                      }}
                      series={soilChartSeries}
                      type="bar"
                      height={320}
                    />
                  </div>
                  <div className="cr-chart-box">
                    <ReactApexChart
                      options={{
                        chart: { type: "bar", toolbar: { show: false }, fontFamily: "inherit" },
                        title: { text: "Rain & climate (model vs preference)", align: "left" },
                        plotOptions: { bar: { borderRadius: 6, columnWidth: "55%" } },
                        dataLabels: { enabled: true },
                        xaxis: {
                          categories: ["Rain", "Temperature", "Humidity"],
                        },
                        colors: ["#22c55e", "#a855f7"],
                        legend: { position: "top" },
                      }}
                      series={weatherChartSeries}
                      type="bar"
                      height={320}
                    />
                  </div>
                </div>
                <div className="cr-fert">
                  <strong>Fertilizer &amp; notes</strong>
                  <br />
                  {Cropfert || (
                    <>
                      The ML response did not include a text fertilizer line. Use your soil test and
                      local extension advice; charts above show NPK vs typical crop needs.
                    </>
                  )}
                </div>
              </div>
            ) : null}

            {chartvalue.length > 0 ? (
              <div className="cr-pie-wrap">
                <h3>Share of top crops</h3>
                <ReactApexChart
                  options={{
                    chart: { type: "pie", fontFamily: "inherit" },
                    labels: labelvalue,
                    legend: { position: "bottom" },
                    responsive: [{ breakpoint: 480, options: { chart: { width: 300 } } }],
                  }}
                  series={chartvalue}
                  type="pie"
                  width="100%"
                />
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </>
  );
}
