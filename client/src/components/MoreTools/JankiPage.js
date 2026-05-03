import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  BsBookmarkStar,
  BsBroadcast,
  BsCpu,
  BsDroplet,
  BsGraphUp,
  BsLightningCharge,
  BsMoisture,
  BsPlug,
  BsShieldCheck,
  BsSpeedometer2,
  BsThermometerHalf,
  BsWifi,
  BsWifiOff,
} from "react-icons/bs";
import "./JankiPage.css";

const DEMO_DEVICES = [
  { id: "nd-01", name: "Node — North plot", type: "LoRa", online: true, rssi: -72, lastSeen: "2s ago" },
  { id: "nd-02", name: "Node — Borewell", type: "Wi-Fi", online: true, rssi: -58, lastSeen: "5s ago" },
  { id: "gw-01", name: "Gateway — Shed", type: "Ethernet", online: true, rssi: null, lastSeen: "1s ago" },
  { id: "nd-03", name: "Node — South bund", type: "LoRa", online: false, rssi: null, lastSeen: "14m ago" },
];

const DEMO_ALERTS = [
  { id: "a1", level: "warn", text: "South bund node last seen 14m ago — check power or range." },
  { id: "a2", level: "ok", text: "Soil moisture plot A within target band (42–48%)." },
];

const SPARK_BARS = [62, 45, 71, 38, 55, 68, 52, 44, 59, 63, 48, 56];

const PRIMARY_DEVICE_LABEL = "Primary field gateway";

export default function JankiPage() {
  const [pumpMain, setPumpMain] = useState(true);
  const [valveA, setValveA] = useState(false);
  const [valveB, setValveB] = useState(true);
  const [deviceConnected, setDeviceConnected] = useState(true);

  const onlineCount = DEMO_DEVICES.filter((d) => d.online).length;

  const handleConnect = () => {
    if (deviceConnected) return;
    setDeviceConnected(true);
    toast.success("Connected — your device is online. Telemetry is live.");
  };

  const handleDisconnect = () => {
    if (!deviceConnected) return;
    setDeviceConnected(false);
    toast.info("Disconnected — your device is offline. Telemetry is paused.");
  };

  return (
    <div className="janki-shell">
      <ToastContainer position="top-center" autoClose={3200} theme="colored" closeOnClick />
      <div className="janki-page">
        <header className="janki-hero">
          <div className="janki-hero-bg" aria-hidden />
          <div className="janki-hero-inner">
            <div className="janki-hero-badge">
              <BsCpu aria-hidden />
              IoT &amp; telemetry
            </div>
            <h1 className="janki-hero-title">
              <span className="janki-hero-title-mark">JANKI</span>
            </h1>
            <p className="janki-lead">
              Field devices, gateways, and live readings in one dashboard — wire MQTT, REST, or LoRa
              backends to replace demo values.
            </p>
            <div className="janki-hero-chips">
              <span className="janki-chip">
                <BsBroadcast aria-hidden /> Sensors &amp; nodes
              </span>
              <span className="janki-chip">
                <BsLightningCharge aria-hidden /> Pumps &amp; valves
              </span>
              <span className="janki-chip">
                <BsSpeedometer2 aria-hidden /> Live telemetry
              </span>
            </div>
          </div>
        </header>

        <div className="janki-dashboard">
          <section className="janki-kpi-row" aria-label="Summary metrics">
            <article className="janki-kpi">
              <span className="janki-kpi-label">Online devices</span>
              <span className="janki-kpi-value">
                {onlineCount}
                <span className="janki-kpi-unit">/{DEMO_DEVICES.length}</span>
              </span>
              <span className="janki-kpi-hint">Gateways &amp; field nodes</span>
            </article>
            <article className="janki-kpi">
              <span className="janki-kpi-label">Soil moisture (avg)</span>
              <span className="janki-kpi-value">
                46<span className="janki-kpi-unit">%</span>
              </span>
              <span className="janki-kpi-hint">Depth 15 cm — demo</span>
            </article>
            <article className="janki-kpi">
              <span className="janki-kpi-label">Air temperature</span>
              <span className="janki-kpi-value">
                28.4<span className="janki-kpi-unit">°C</span>
              </span>
              <span className="janki-kpi-hint">Shed weather station</span>
            </article>
            <article className="janki-kpi">
              <span className="janki-kpi-label">System health</span>
              <span className="janki-kpi-value janki-kpi-value--ok">
                <BsShieldCheck aria-hidden /> OK
              </span>
              <span className="janki-kpi-hint">No critical faults</span>
            </article>
          </section>

          <div className="janki-dash-grid">
            <section className="janki-panel janki-panel--connection" aria-label="Your device connection">
              <div className="janki-panel-head">
                <h2>
                  <BsPlug aria-hidden />
                  Your device
                </h2>
                <span className="janki-panel-tag janki-panel-tag--demo">Demo</span>
              </div>
              <div className="janki-connection-body">
                <div className="janki-connection-device">
                  <span className="janki-connection-name">{PRIMARY_DEVICE_LABEL}</span>
                  <span className="janki-connection-id">ID: gw-field-01 · Wi-Fi / MQTT</span>
                </div>
                <div
                  className={`janki-connection-status ${deviceConnected ? "janki-connection-status--on" : "janki-connection-status--off"}`}
                  role="status"
                  aria-live="polite"
                >
                  {deviceConnected ? (
                    <>
                      <BsWifi aria-hidden />
                      <span>Connected</span>
                    </>
                  ) : (
                    <>
                      <BsWifiOff aria-hidden />
                      <span>Not connected</span>
                    </>
                  )}
                </div>
                <p className="janki-connection-hint">
                  {deviceConnected
                    ? "Live data from this device is flowing to the dashboard."
                    : "No live link — connect to resume telemetry (demo toggle)."}
                </p>
                <div className="janki-connection-actions">
                  <button
                    type="button"
                    className="janki-conn-btn janki-conn-btn--connect"
                    onClick={handleConnect}
                    disabled={deviceConnected}
                  >
                    Connect
                  </button>
                  <button
                    type="button"
                    className="janki-conn-btn janki-conn-btn--disconnect"
                    onClick={handleDisconnect}
                    disabled={!deviceConnected}
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            </section>

            <section className="janki-panel janki-panel--chart" aria-label="Soil moisture trend">
              <div className="janki-panel-head">
                <h2>
                  <BsMoisture aria-hidden />
                  Soil moisture — 24h (demo)
                </h2>
                <span className="janki-panel-tag">Sampled hourly</span>
              </div>
              <div className="janki-spark" role="img" aria-label="Bar chart placeholder for moisture trend">
                {SPARK_BARS.map((h, i) => (
                  <div key={i} className="janki-spark-bar-wrap">
                    <div className="janki-spark-bar" style={{ height: `${h}%` }} />
                  </div>
                ))}
              </div>
              <p className="janki-panel-foot">
                Connect your time-series store (InfluxDB, Timescale, etc.) to plot real series.
              </p>
            </section>

            <section className="janki-panel" aria-label="Device list">
              <div className="janki-panel-head">
                <h2>
                  <BsWifi aria-hidden />
                  Devices
                </h2>
              </div>
              <ul className="janki-device-list">
                {DEMO_DEVICES.map((d) => (
                  <li key={d.id} className="janki-device">
                    <div className="janki-device-main">
                      <span className={`janki-device-dot ${d.online ? "janki-device-dot--on" : ""}`} aria-hidden />
                      <div>
                        <span className="janki-device-name">{d.name}</span>
                        <span className="janki-device-meta">
                          {d.type}
                          {d.rssi != null ? ` · RSSI ${d.rssi} dBm` : ""} · {d.lastSeen}
                        </span>
                      </div>
                    </div>
                    <span className="janki-device-status">
                      {d.online ? (
                        <>
                          <BsWifi aria-hidden /> Online
                        </>
                      ) : (
                        <>
                          <BsWifiOff aria-hidden /> Offline
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="janki-panel" aria-label="Live readings">
              <div className="janki-panel-head">
                <h2>
                  <BsSpeedometer2 aria-hidden />
                  Live readings
                </h2>
              </div>
              <div className="janki-readings">
                <div className="janki-reading">
                  <BsThermometerHalf className="janki-reading-icon" aria-hidden />
                  <div>
                    <span className="janki-reading-label">Canopy temp</span>
                    <span className="janki-reading-value">31.2 °C</span>
                  </div>
                </div>
                <div className="janki-reading">
                  <BsDroplet className="janki-reading-icon" aria-hidden />
                  <div>
                    <span className="janki-reading-label">Humidity</span>
                    <span className="janki-reading-value">58 %</span>
                  </div>
                </div>
                <div className="janki-reading">
                  <BsMoisture className="janki-reading-icon" aria-hidden />
                  <div>
                    <span className="janki-reading-label">Soil — Plot A</span>
                    <span className="janki-reading-value">44 %</span>
                  </div>
                </div>
                <div className="janki-reading">
                  <BsGraphUp className="janki-reading-icon" aria-hidden />
                  <div>
                    <span className="janki-reading-label">Flow — Main line</span>
                    <span className="janki-reading-value">12.4 L/min</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="janki-panel janki-panel--controls" aria-label="Actuators">
              <div className="janki-panel-head">
                <h2>
                  <BsLightningCharge aria-hidden />
                  Pumps &amp; valves
                </h2>
                <span className="janki-panel-tag janki-panel-tag--demo">Demo toggles</span>
              </div>
              <div className="janki-controls">
                <label className="janki-toggle">
                  <input
                    type="checkbox"
                    checked={pumpMain}
                    onChange={(e) => setPumpMain(e.target.checked)}
                  />
                  <span className="janki-toggle-ui" />
                  <span className="janki-toggle-text">Main pump</span>
                </label>
                <label className="janki-toggle">
                  <input type="checkbox" checked={valveA} onChange={(e) => setValveA(e.target.checked)} />
                  <span className="janki-toggle-ui" />
                  <span className="janki-toggle-text">Valve — Plot A</span>
                </label>
                <label className="janki-toggle">
                  <input type="checkbox" checked={valveB} onChange={(e) => setValveB(e.target.checked)} />
                  <span className="janki-toggle-ui" />
                  <span className="janki-toggle-text">Valve — Plot B</span>
                </label>
              </div>
              <p className="janki-panel-foot">
                Hook relay / motor drivers via your IoT gateway; these switches are UI-only for now.
              </p>
            </section>

            <section className="janki-panel janki-panel--alerts" aria-label="Alerts">
              <div className="janki-panel-head">
                <h2>Alerts</h2>
              </div>
              <ul className="janki-alert-list">
                {DEMO_ALERTS.map((a) => (
                  <li key={a.id} className={`janki-alert janki-alert--${a.level}`}>
                    {a.text}
                  </li>
                ))}
              </ul>
            </section>

            <section className="janki-panel janki-panel--links">
              <div className="janki-panel-head">
                <h2>
                  <BsBookmarkStar aria-hidden />
                  Related tools
                </h2>
              </div>
              <div className="janki-link-row">
                <Link className="janki-link-tile" to="/more/indra">
                  INDRA — irrigation
                </Link>
                <Link className="janki-link-tile" to="/more/bhoomi">
                  BHOOMI — maps
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
