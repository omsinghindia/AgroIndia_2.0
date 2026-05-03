import React, { useCallback, useEffect, useMemo, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
import Spinner from "react-bootstrap/Spinner";
import Form from "react-bootstrap/Form";
import AdminToolPage from "./AdminToolPage";
import {
  FaSearch,
  FaSync,
  FaIdCard,
  FaMobileAlt,
  FaFingerprint,
  FaUser,
  FaMapMarkerAlt,
  FaDownload,
  FaTimes,
  FaPlug,
  FaDatabase,
  FaEye,
} from "react-icons/fa";
import "./findfarmer.css";
import {
  discoverWorkingApiBase,
  clearResolvedApiBase,
} from "../../config/apiDiscover";
import { FIND_FARMER_PREVIEW_ROWS } from "./findfarmerDemoPreview";

function isErrorPayload(data) {
  return data && data.status === "error";
}

function isFarmerDoc(data) {
  return data && data.Farmerid && !isErrorPayload(data);
}

function DetailRow({ label, value }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="ff-detail-row">
      <span className="ff-detail-label">{label}</span>
      <span className="ff-detail-value">{String(value)}</span>
    </div>
  );
}

export default function Findfarmer() {
  const [smartQuery, setSmartQuery] = useState("");
  const [debouncedSmart, setDebouncedSmart] = useState("");
  const [pinExactResult, setPinExactResult] = useState(false);
  const [farmers, setFarmers] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);
  /** True when showing built-in rows (no MongoDB / API). */
  const [previewMode, setPreviewMode] = useState(false);

  const [apiOrigin, setApiOrigin] = useState(null);
  const [apiReady, setApiReady] = useState(false);

  const [exactKind, setExactKind] = useState("mobile");
  const [exactInput, setExactInput] = useState("");
  const [exactLoading, setExactLoading] = useState(false);

  const [banner, setBanner] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [detailFarmer, setDetailFarmer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  const [setupOpen, setSetupOpen] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSmart(smartQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [smartQuery]);

  useEffect(() => {
    if (smartQuery.trim()) setPinExactResult(false);
  }, [smartQuery]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const base = await discoverWorkingApiBase();
      if (!cancelled) {
        setApiOrigin(base);
        setApiReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadSmartList = useCallback(
    async (q, originOverride) => {
      if (previewMode) return;
      const base = originOverride !== undefined ? originOverride : apiOrigin;
      if (base === null) return;
      if (originOverride === undefined && !apiReady) return;
      setListLoading(true);
      setListError(null);
      const label = base === "" ? "dev proxy (port 3000 → 8000)" : base;
      try {
        const url = `${base}/admin/searchfarmers${q ? `?q=${encodeURIComponent(q)}` : ""}`;
        const res = await fetch(url);
        const data = await res.json();
        if (Array.isArray(data)) {
          setFarmers(data);
        } else if (isErrorPayload(data)) {
          setFarmers([]);
          setListError(data.error || "Could not load farmers.");
        } else {
          setFarmers([]);
          setListError("Unexpected response from the server.");
        }
      } catch {
        setFarmers([]);
        setListError(
          `The app could not load farmer data from the API (${label}). Use the checklist below, or load preview rows to explore the UI.`
        );
      } finally {
        setListLoading(false);
      }
    },
    [apiOrigin, apiReady, previewMode]
  );

  const handleRetryConnection = async () => {
    setPreviewMode(false);
    setListError(null);
    setBanner(null);
    setListLoading(true);
    clearResolvedApiBase();
    const base = await discoverWorkingApiBase();
    setApiOrigin(base);
    setApiReady(true);
    setPinExactResult(false);
    await loadSmartList(debouncedSmart, base);
  };

  useEffect(() => {
    if (!apiReady || previewMode || pinExactResult) return;
    loadSmartList(debouncedSmart);
  }, [debouncedSmart, loadSmartList, pinExactResult, apiReady, previewMode]);

  const loadPreviewData = () => {
    setPreviewMode(true);
    setListError(null);
    setPinExactResult(false);
    setSmartQuery("");
    setDebouncedSmart("");
    setFarmers(FIND_FARMER_PREVIEW_ROWS);
    setListLoading(false);
    setBanner({
      variant: "warning",
      text: "Preview mode: sample rows only. They are not in your database. Run npm run seed in the server folder to insert real demo farmers into MongoDB.",
    });
  };

  const exitPreview = () => {
    setPreviewMode(false);
    setBanner(null);
    setFarmers([]);
    setListLoading(true);
    setTimeout(() => loadSmartList(""), 0);
  };

  const runExactSearch = async (e) => {
    e.preventDefault();
    if (previewMode) {
      setBanner({
        variant: "warning",
        text: "Turn off preview mode (Use live API) to run exact lookup against the database.",
      });
      return;
    }
    const raw = exactInput.trim();
    setBanner(null);
    if (!apiReady || apiOrigin === null) {
      setBanner({ variant: "warning", text: "Still connecting to the API. Wait a moment or use the checklist below." });
      return;
    }
    if (!raw) {
      setBanner({ variant: "warning", text: "Enter mobile, farmer ID, or Aadhaar number." });
      return;
    }
    setExactLoading(true);
    const base = apiOrigin;
    try {
      let path;
      if (exactKind === "mobile") {
        const digits = raw.replace(/\D/g, "");
        if (digits.length !== 10) {
          setBanner({ variant: "warning", text: "Enter a 10-digit mobile number." });
          setExactLoading(false);
          return;
        }
        path = `${base}/admin/findfarmerbymobilenum/${encodeURIComponent(digits)}`;
      } else if (exactKind === "farmerid") {
        path = `${base}/admin/findfarmerbyid/${encodeURIComponent(raw)}`;
      } else {
        const digits = raw.replace(/\D/g, "");
        if (digits.length !== 12) {
          setBanner({ variant: "warning", text: "Enter a 12-digit Aadhaar number." });
          setExactLoading(false);
          return;
        }
        path = `${base}/admin/findfarmerbyadharnum/${encodeURIComponent(digits)}`;
      }

      const res = await fetch(path, { method: "GET" });
      const data = await res.json();
      if (isFarmerDoc(data)) {
        setPinExactResult(true);
        setFarmers([data]);
        setSmartQuery("");
        setDebouncedSmart("");
        setBanner({ variant: "success", text: "Match found — shown in the table below." });
      } else {
        setBanner({
          variant: "danger",
          text: data.error || "No farmer found for that exact value.",
        });
      }
    } catch {
      setBanner({ variant: "danger", text: "Network error — check the API checklist and retry." });
    } finally {
      setExactLoading(false);
    }
  };

  const openDetail = async (farmerid) => {
    if (!farmerid) return;
    if (previewMode) {
      const row = farmers.find((f) => f.Farmerid === farmerid);
      setModalOpen(true);
      setDetailLoading(false);
      setDetailError(null);
      setDetailFarmer(row || null);
      if (!row) setDetailError("Row not found.");
      return;
    }
    if (apiOrigin === null) return;
    setModalOpen(true);
    setDetailLoading(true);
    setDetailError(null);
    setDetailFarmer(null);
    try {
      const res = await fetch(
        `${apiOrigin}/admin/findfarmerbyid/${encodeURIComponent(farmerid)}`,
        { method: "GET" }
      );
      const data = await res.json();
      if (isFarmerDoc(data)) {
        setDetailFarmer(data);
      } else {
        setDetailError(data.error || "Could not load farmer details.");
      }
    } catch {
      setDetailError("Network error.");
    } finally {
      setDetailLoading(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setDetailFarmer(null);
    setDetailError(null);
  };

  const exportCsv = () => {
    if (!farmers.length) return;
    const headers = [
      "Farmerid",
      "Name",
      "Mobilenum",
      "District",
      "Taluka",
      "Village",
      "Category",
      "Farmertype",
    ];
    const esc = (c) => `"${String(c ?? "").replace(/"/g, '""')}"`;
    const rows = farmers.map((f) => headers.map((h) => esc(f[h])).join(","));
    const csv = [headers.map(esc).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `farmers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statsText = useMemo(() => {
    if (previewMode) {
      return `Preview: ${farmers.length} sample row${farmers.length === 1 ? "" : "s"} (not from MongoDB).`;
    }
    if (!apiReady) return "Detecting API connection…";
    if (listLoading && !farmers.length) return "Loading…";
    const n = farmers.length;
    if (pinExactResult && n <= 1) {
      return n === 1
        ? "Exact match — refresh or type in smart search to open the directory again."
        : "No exact match.";
    }
    if (!debouncedSmart) return `Showing ${n} farmer${n === 1 ? "" : "s"} (latest first, max 400).`;
    return `${n} result${n === 1 ? "" : "s"} for “${debouncedSmart}”.`;
  }, [
    farmers.length,
    listLoading,
    debouncedSmart,
    pinExactResult,
    previewMode,
    apiReady,
  ]);

  const apiLabel =
    apiOrigin === null
      ? "…"
      : apiOrigin === ""
      ? "relative URL (CRA proxy → http://127.0.0.1:8000)"
      : apiOrigin;

  const showSetupPanel = Boolean(listError) || (setupOpen && !previewMode && farmers.length === 0 && !listLoading && apiReady);

  return (
    <AdminToolPage
      kicker="Admin operations"
      title="Find farmer"
      description="Search the farmer register. Connect the API and MongoDB for live data, or load preview rows to explore the screen."
    >
      <div className="ff-layout">
        <section className="ff-card ff-card--feed" aria-label="Load data">
          <div className="ff-feed-head">
            <FaDatabase className="ff-card-icon" aria-hidden />
            <div>
              <h2 className="ff-card-title ff-card-title--inline">Feed data into Find farmer</h2>
              <p className="ff-card-desc mb-0">
                Live rows come from MongoDB. After the API is running, insert demo farmers with one command, or use
                preview rows to see the table without a database.
              </p>
            </div>
          </div>
          <div className="ff-feed-actions">
            <Button
              type="button"
              variant="outline-primary"
              size="sm"
              className="d-inline-flex align-items-center gap-2"
              onClick={() => setSetupOpen((o) => !o)}
            >
              <FaPlug />
              {setupOpen ? "Hide setup steps" : "Show setup steps"}
            </Button>
            <Button
              type="button"
              variant="warning"
              size="sm"
              className="d-inline-flex align-items-center gap-2"
              onClick={loadPreviewData}
            >
              <FaEye />
              Load preview rows (offline)
            </Button>
            {previewMode ? (
              <Button type="button" variant="success" size="sm" onClick={exitPreview}>
                Use live API
              </Button>
            ) : null}
          </div>

          {showSetupPanel ? (
            <div className="ff-setup-panel">
              <p className="ff-setup-lead">
                <strong>Working API address:</strong> <code>{apiLabel}</code>
              </p>
              <ol className="ff-setup-steps">
                <li>
                  Start <strong>MongoDB</strong> (default URI{" "}
                  <code>mongodb://127.0.0.1:27017/growfarm</code>).
                </li>
                <li>
                  In <code>GrowFarm-main/server</code> run <code>npm start</code> — you should see{" "}
                  <code>REST API on 0.0.0.0:8000</code>.
                </li>
                <li>
                  In the same folder run <code>npm run seed</code> to insert <code>DEMO-F001</code>… demo farmers and
                  schemes (password <code>demo123</code> for those accounts).
                </li>
                <li>
                  Restart <code>npm start</code> in <code>GrowFarm-main/client</code> if you changed{" "}
                  <code>.env</code> or <code>package.json</code> proxy.
                </li>
              </ol>
              <p className="ff-setup-note">
                Optional: add farmers directly in MongoDB collection <code>Farmer&apos;s information</code> (match the
                schema in <code>server/models/farmer_info.js</code>).
              </p>
              <div className="ff-setup-buttons">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="d-inline-flex align-items-center gap-2"
                  onClick={handleRetryConnection}
                >
                  <FaSync />
                  Clear saved API route &amp; reconnect
                </Button>
              </div>
            </div>
          ) : null}
        </section>

        <section className="ff-card ff-card--search" aria-label="Smart search">
          <div className="ff-card-head">
            <div>
              <h2 className="ff-card-title">
                <FaSearch className="ff-card-icon" aria-hidden />
                Smart directory search
              </h2>
              <p className="ff-card-desc">
                Matches name or farmer ID (partial). Full 10-digit mobile or 12-digit Aadhaar runs an exact match in
                this box.
              </p>
            </div>
            <div className="ff-card-actions">
              <Button
                type="button"
                variant="outline-secondary"
                size="sm"
                className="d-inline-flex align-items-center gap-2"
                onClick={() => {
                  setPinExactResult(false);
                  if (previewMode) return;
                  loadSmartList(debouncedSmart);
                }}
                disabled={listLoading || !apiReady || previewMode}
              >
                {listLoading ? <Spinner animation="border" size="sm" /> : <FaSync />}
                Refresh
              </Button>
              <Button
                type="button"
                variant="outline-primary"
                size="sm"
                className="d-inline-flex align-items-center gap-2"
                onClick={exportCsv}
                disabled={!farmers.length || listLoading}
              >
                <FaDownload />
                Export CSV
              </Button>
            </div>
          </div>
          <div className="ff-search-wrap">
            <FaSearch className="ff-search-icon" aria-hidden />
            <Form.Control
              type="search"
              className="ff-search-input"
              placeholder="Search by name, farmer ID, mobile, or Aadhaar…"
              value={smartQuery}
              onChange={(e) => setSmartQuery(e.target.value)}
              aria-label="Search farmers"
              disabled={previewMode}
            />
            {smartQuery ? (
              <button
                type="button"
                className="ff-search-clear"
                onClick={() => {
                  setPinExactResult(false);
                  setSmartQuery("");
                }}
                aria-label="Clear search"
              >
                <FaTimes />
              </button>
            ) : null}
          </div>
          <p className="ff-stats" role="status">
            {statsText}
          </p>
        </section>

        <section className="ff-card ff-card--exact" aria-label="Exact lookup">
          <h2 className="ff-card-title">
            <FaFingerprint className="ff-card-icon" aria-hidden />
            Exact lookup
          </h2>
          <p className="ff-card-desc">
            Use when you know the exact mobile number, unique farmer ID, or Aadhaar number (live API only).
          </p>
          <Form onSubmit={runExactSearch} className="ff-exact-form">
            <div className="ff-exact-types" role="radiogroup" aria-label="Lookup type">
              <label className={`ff-type-pill ${exactKind === "mobile" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="exactKind"
                  checked={exactKind === "mobile"}
                  onChange={() => setExactKind("mobile")}
                />
                <FaMobileAlt aria-hidden />
                Mobile
              </label>
              <label className={`ff-type-pill ${exactKind === "farmerid" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="exactKind"
                  checked={exactKind === "farmerid"}
                  onChange={() => setExactKind("farmerid")}
                />
                <FaIdCard aria-hidden />
                Farmer ID
              </label>
              <label className={`ff-type-pill ${exactKind === "aadhaar" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="exactKind"
                  checked={exactKind === "aadhaar"}
                  onChange={() => setExactKind("aadhaar")}
                />
                <FaFingerprint aria-hidden />
                Aadhaar
              </label>
            </div>
            <div className="ff-exact-row">
              <Form.Control
                type="text"
                className="ff-exact-input"
                placeholder={
                  exactKind === "mobile"
                    ? "10-digit mobile number"
                    : exactKind === "farmerid"
                    ? "Farmer unique ID"
                    : "12-digit Aadhaar"
                }
                value={exactInput}
                onChange={(e) => setExactInput(e.target.value)}
                autoComplete="off"
                disabled={previewMode}
              />
              <Button type="submit" variant="success" disabled={exactLoading || previewMode} className="ff-exact-btn">
                {exactLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Searching…
                  </>
                ) : (
                  <>
                    <FaSearch className="me-2" />
                    Find
                  </>
                )}
              </Button>
            </div>
          </Form>
        </section>

        {banner ? (
          <div className={`ff-banner ff-banner--${banner.variant}`} role="alert">
            {banner.text}
          </div>
        ) : null}

        {listError ? (
          <div className="ff-banner ff-banner--danger" role="alert">
            {listError}
          </div>
        ) : null}

        <section className="ff-table-section" aria-label="Results">
          <div className="ff-table-scroll">
            <Table responsive hover className="ff-table mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Farmer ID</th>
                  <th>Mobile</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {!apiReady && !previewMode ? (
                  <tr>
                    <td colSpan={8} className="ff-table-empty">
                      <Spinner animation="border" size="sm" className="me-2" />
                      Detecting API…
                    </td>
                  </tr>
                ) : null}
                {apiReady && listLoading && !farmers.length && !previewMode ? (
                  <tr>
                    <td colSpan={8} className="ff-table-empty">
                      <Spinner animation="border" size="sm" className="me-2" />
                      Loading farmers…
                    </td>
                  </tr>
                ) : null}
                {apiReady && !listLoading && !farmers.length && !previewMode ? (
                  <tr>
                    <td colSpan={8} className="ff-table-empty">
                      No farmers in the database yet, or nothing matched your search. Run <code>npm run seed</code> in
                      the server folder, or use <strong>Load preview rows</strong> above.
                    </td>
                  </tr>
                ) : null}
                {farmers.map((f, idx) => (
                  <tr key={f.Farmerid || idx}>
                    <td className="text-muted">{idx + 1}</td>
                    <td>
                      <strong>{f.Name || "—"}</strong>
                    </td>
                    <td>
                      <code className="ff-mono">{f.Farmerid || "—"}</code>
                    </td>
                    <td>{f.Mobilenum != null ? String(f.Mobilenum) : "—"}</td>
                    <td>
                      <span className="ff-loc">
                        <FaMapMarkerAlt className="ff-loc-icon" aria-hidden />
                        {[f.Village, f.Taluka, f.District].filter(Boolean).join(", ") || "—"}
                      </span>
                    </td>
                    <td>
                      {f.Category ? (
                        <Badge bg="secondary" className="ff-badge">
                          {f.Category}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>{f.Farmertype || "—"}</td>
                    <td className="text-end">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="d-inline-flex align-items-center gap-1"
                        onClick={() => openDetail(f.Farmerid)}
                        disabled={!f.Farmerid}
                      >
                        <FaUser />
                        Profile
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </section>
      </div>

      <Modal show={modalOpen} onHide={closeModal} size="lg" centered scrollable>
        <Modal.Header closeButton className="ff-modal-header">
          <Modal.Title className="d-flex align-items-center gap-2">
            <FaUser className="text-success" />
            Farmer profile
            {previewMode ? <Badge bg="warning text-dark">Preview</Badge> : null}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="ff-modal-body">
          {detailLoading ? (
            <div className="ff-modal-loading">
              <Spinner animation="border" />
              <span>Loading details…</span>
            </div>
          ) : null}
          {detailError ? <div className="ff-banner ff-banner--danger">{detailError}</div> : null}
          {detailFarmer ? (
            <div className="ff-detail-grid">
              <DetailRow label="Name" value={detailFarmer.Name} />
              <DetailRow label="Farmer ID" value={detailFarmer.Farmerid} />
              <DetailRow label="Gender" value={detailFarmer.Gender} />
              <DetailRow label="Mobile" value={detailFarmer.Mobilenum} />
              <DetailRow label="Email" value={detailFarmer.Email} />
              <DetailRow label="Category" value={detailFarmer.Category} />
              <DetailRow label="Farmer type" value={detailFarmer.Farmertype} />
              <DetailRow label="Qualification" value={detailFarmer.Qualification} />
              <DetailRow
                label="Date of birth"
                value={
                  detailFarmer.Dateofbirth
                    ? new Date(detailFarmer.Dateofbirth).toLocaleDateString()
                    : ""
                }
              />
              <DetailRow label="State" value={detailFarmer.State} />
              <DetailRow label="District" value={detailFarmer.District} />
              <DetailRow label="Taluka" value={detailFarmer.Taluka} />
              <DetailRow label="Village" value={detailFarmer.Village} />
              <DetailRow label="Pincode" value={detailFarmer.Pincode} />
              <DetailRow label="Address" value={detailFarmer.Address} />
              <DetailRow label="Bank" value={detailFarmer.Bankname} />
              <DetailRow label="IFSC" value={detailFarmer.IFSC} />
              <DetailRow label="Account no." value={detailFarmer.Accountnum} />
              <DetailRow label="Contract farming" value={detailFarmer.Contract_Farming} />
              <DetailRow label="Aadhaar" value={detailFarmer.Adharnum} />
            </div>
          ) : null}
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="secondary" onClick={closeModal}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </AdminToolPage>
  );
}
