import { API_BASE } from "../../../config/apiBase";
import moment from "moment";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Modal, Spinner, Tab, Tabs, Badge } from "react-bootstrap";
import {
  FaSync,
  FaFileCsv,
  FaSearch,
  FaUser,
  FaArrowUp,
  FaArrowDown,
  FaMapMarkerAlt,
} from "react-icons/fa";
import AdminToolPage from "../AdminToolPage";
import UTTAR_PRADESH_DISTRICTS from "../../../constants/uttarPradeshDistricts";
import "./Apmc.css";

const API = "" + API_BASE;

function toNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function downloadCsv(rows, filename) {
  const esc = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((row) => row.map(esc).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function Apmc() {
  const [Apmcdata, setApmcdata] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");

  const [profileModal, setProfileModal] = useState({ open: false, data: null, loading: false });
  const [billModal, setBillModal] = useState({
    open: false,
    role: null,
    gst: "",
    tradeName: "",
    rows: [],
    loading: false,
  });

  const getapmcdata = useCallback((silent) => {
    if (!silent) setLoading(true);
    setLoadError(null);
    return fetch(`${API}/APMC/getall_traders`)
      .then((r) => r.json())
      .then((data) => {
        if (data && data.error) {
          setApmcdata([]);
          setLoadError(data.error || "Could not load traders");
          return;
        }
        if (!Array.isArray(data)) {
          setApmcdata([]);
          setLoadError("Unexpected response from server");
          return;
        }
        setApmcdata(data);
      })
      .catch(() => {
        setApmcdata([]);
        setLoadError("Network error — is the API running?");
      })
      .finally(() => {
        if (!silent) setLoading(false);
      });
  }, []);

  useEffect(() => {
    getapmcdata(false);
  }, [getapmcdata]);

  const upDistrictSet = useMemo(() => new Set(UTTAR_PRADESH_DISTRICTS), []);

  const districtsInDataUp = useMemo(() => {
    const s = new Set();
    Apmcdata.forEach((t) => {
      const d = t.District != null ? String(t.District).trim() : "";
      if (d && upDistrictSet.has(d)) s.add(d);
    });
    return s.size;
  }, [Apmcdata, upDistrictSet]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Apmcdata.filter((t) => {
      if (districtFilter && String(t.District || "").trim() !== districtFilter) return false;
      if (!q) return true;
      const hay = [
        t.Trade_Name,
        t.Name,
        t.GST_No,
        t.Email,
        t.District,
        t.Taluka,
        t.Administrative_Office,
        t.Mobile != null ? String(t.Mobile) : "",
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [Apmcdata, search, districtFilter]);

  const stats = useMemo(() => {
    const total = Apmcdata.length;
    const shown = filtered.length;
    const distCount = districtsInDataUp;
    let withMobile = 0;
    Apmcdata.forEach((t) => {
      if (t.Mobile != null && String(t.Mobile).trim() !== "") withMobile += 1;
    });
    return { total, shown, distCount, withMobile };
  }, [Apmcdata, filtered.length, districtsInDataUp]);

  const districtDistribution = useMemo(() => {
    const map = {};
    Apmcdata.forEach((t) => {
      const d = String(t.District || "").trim();
      if (!d || !upDistrictSet.has(d)) return;
      map[d] = (map[d] || 0) + 1;
    });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const max = entries.length ? Math.max(...entries.map(([, c]) => c), 1) : 1;
    return entries.map(([name, count]) => ({ name, count, pct: Math.round((count / max) * 100) }));
  }, [Apmcdata, upDistrictSet]);

  const handleRefresh = () => {
    setRefreshing(true);
    getapmcdata(true).finally(() => setRefreshing(false));
  };

  const exportTradersCsv = () => {
    const rows = [
      [
        "Trade_Name",
        "Administrative_Office",
        "GST_No",
        "Name",
        "Mobile",
        "Email",
        "District",
        "Taluka",
      ],
    ];
    filtered.forEach((t) => {
      rows.push([
        t.Trade_Name,
        t.Administrative_Office,
        t.GST_No,
        t.Name,
        t.Mobile,
        t.Email,
        t.District,
        t.Taluka,
      ]);
    });
    downloadCsv(rows, `apmc-traders-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const openProfile = (gst) => {
    setProfileModal({ open: true, data: null, loading: true });
    fetch(`${API}/trader/get_trader_details/${encodeURIComponent(gst)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data && data.error) {
          setProfileModal({ open: true, data: null, loading: false, error: data.error });
          return;
        }
        setProfileModal({ open: true, data, loading: false, error: null });
      })
      .catch(() =>
        setProfileModal({ open: true, data: null, loading: false, error: "Request failed" })
      );
  };

  const openBills = (role, gst, tradeName) => {
    setBillModal({
      open: true,
      role,
      gst,
      tradeName: tradeName || "",
      rows: [],
      loading: true,
    });
    fetch(`${API}/trader/listofbill_trader/${role}/${encodeURIComponent(gst)}`)
      .then((r) => r.json())
      .then((data) => {
        const rows = Array.isArray(data) ? data : [];
        setBillModal((m) => ({ ...m, open: true, rows, loading: false }));
      })
      .catch(() =>
        setBillModal((m) => ({ ...m, open: true, rows: [], loading: false }))
      );
  };

  const billTotals = useMemo(() => {
    const rows = billModal.rows;
    let bags = 0;
    let amount = 0;
    let billTotal = 0;
    rows.forEach((b) => {
      bags += toNum(b.Bags);
      amount += toNum(b.Amount);
      billTotal += toNum(b.Bill_Amount);
    });
    return {
      count: rows.length,
      bags,
      amount,
      billTotal,
      other: Math.max(0, billTotal - amount),
    };
  }, [billModal.rows]);

  const exportBillsCsv = () => {
    const rows = [
      ["Bill_type", "Party", "Crop", "GST_No", "Bill_date", "Bags", "Amount", "Other_charges", "Bill_Amount"],
    ];
    billModal.rows.forEach((b) => {
      rows.push([
        billModal.role,
        b.Party,
        b.Crop,
        b.GST_No,
        b.Bill_date ? moment(b.Bill_date).format("YYYY-MM-DD") : "",
        b.Bags,
        b.Amount,
        toNum(b.Bill_Amount) - toNum(b.Amount),
        b.Bill_Amount,
      ]);
    });
    downloadCsv(
      rows,
      `apmc-bills-${billModal.role}-${billModal.gst}-${new Date().toISOString().slice(0, 10)}.csv`
    );
  };

  return (
    <AdminToolPage
      kicker="Admin operations"
      title="APMC workspace"
      description="Registered mandi traders, GST master data, and seller / buyer billing — search, export, and open bill ledgers in one place."
      descriptionClassName="admin-tool-desc--center"
    >
      <div className="apmc-admin">
        <div className="apmc-stats">
          <div className="apmc-stat-card apmc-stat-card--accent">
            <div className="apmc-stat-label">Registered traders</div>
            <div className="apmc-stat-value">{stats.total.toLocaleString()}</div>
            <div className="apmc-stat-hint">In GST master list</div>
          </div>
          <div className="apmc-stat-card">
            <div className="apmc-stat-label">Matching filter</div>
            <div className="apmc-stat-value">{stats.shown.toLocaleString()}</div>
            <div className="apmc-stat-hint">Rows in table below</div>
          </div>
          <div className="apmc-stat-card">
            <div className="apmc-stat-label">Districts covered</div>
            <div className="apmc-stat-value">{stats.distCount.toLocaleString()}</div>
            <div className="apmc-stat-hint">U.P. districts represented in data</div>
          </div>
          <div className="apmc-stat-card">
            <div className="apmc-stat-label">With mobile</div>
            <div className="apmc-stat-value">{stats.withMobile.toLocaleString()}</div>
            <div className="apmc-stat-hint">Traders with phone on file</div>
          </div>
        </div>

        <div className="apmc-toolbar">
          <div className="apmc-toolbar-field">
            <label htmlFor="apmc-search">Search</label>
            <div style={{ position: "relative" }}>
              <FaSearch
                style={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                  fontSize: 14,
                }}
              />
              <input
                id="apmc-search"
                className="apmc-search-input"
                style={{ paddingLeft: 36 }}
                placeholder="Name, trade, GST, district, email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="apmc-toolbar-field">
            <label htmlFor="apmc-district">District</label>
            <select
              id="apmc-district"
              className="apmc-select"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            >
              <option value="">All districts</option>
              {UTTAR_PRADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="apmc-toolbar-actions">
            <button
              type="button"
              className="apmc-btn apmc-btn-primary"
              onClick={handleRefresh}
              disabled={refreshing || loading}
            >
              {refreshing ? (
                <span className="apmc-spinner-wrap">
                  <Spinner animation="border" size="sm" />
                  Refreshing
                </span>
              ) : (
                <>
                  <FaSync /> Refresh
                </>
              )}
            </button>
            <button
              type="button"
              className="apmc-btn apmc-btn-ghost"
              onClick={exportTradersCsv}
              disabled={!filtered.length}
            >
              <FaFileCsv /> Export CSV
            </button>
          </div>
        </div>

        {loadError ? (
          <div className="apmc-empty">
            <h4>Could not load data</h4>
            <p>{loadError}</p>
            <button type="button" className="apmc-btn apmc-btn-primary mt-2" onClick={handleRefresh}>
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="apmc-empty">
            <Spinner animation="border" variant="success" />
            <p className="mt-3 mb-0">Loading trader registry…</p>
          </div>
        ) : (
          <Tabs defaultActiveKey="registry" id="apmc-tabs" className="mb-3 apmc-tabs">
            <Tab eventKey="registry" title="Trader registry">
              {!filtered.length ? (
                <div className="apmc-empty">
                  <h4>No traders match</h4>
                  <p>Clear search or district filter to see more rows.</p>
                </div>
              ) : (
                <div className="apmc-table-wrap">
                  <table className="apmc-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Trade name</th>
                        <th>Office</th>
                        <th>GST</th>
                        <th>Contact</th>
                        <th>Location</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((t, idx) => (
                        <tr key={t.GST_No || idx}>
                          <td>{idx + 1}</td>
                          <td>
                            <strong>{t.Trade_Name || "—"}</strong>
                            <div className="text-muted small">{t.Name || "—"}</div>
                          </td>
                          <td>{t.Administrative_Office || "—"}</td>
                          <td>
                            <span className="apmc-gst">{t.GST_No || "—"}</span>
                          </td>
                          <td>
                            <div className="small">{t.Mobile ?? "—"}</div>
                            <div className="small text-truncate" style={{ maxWidth: 160 }}>
                              {t.Email || "—"}
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center gap-1 small">
                              <FaMapMarkerAlt className="text-success" />
                              {t.District || "—"}
                              {t.Taluka ? ` · ${t.Taluka}` : ""}
                            </div>
                          </td>
                          <td>
                            <div className="apmc-actions">
                              <button
                                type="button"
                                className="apmc-action-btn apmc-action-btn--profile"
                                onClick={() => openProfile(t.GST_No)}
                              >
                                <FaUser /> Profile
                              </button>
                              <button
                                type="button"
                                className="apmc-action-btn apmc-action-btn--seller"
                                onClick={() => openBills("Seller", t.GST_No, t.Trade_Name)}
                              >
                                <FaArrowUp /> Seller bills
                              </button>
                              <button
                                type="button"
                                className="apmc-action-btn apmc-action-btn--buyer"
                                onClick={() => openBills("Buyer", t.GST_No, t.Trade_Name)}
                              >
                                <FaArrowDown /> Buyer bills
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Tab>
            <Tab eventKey="snapshot" title="District snapshot">
              <p className="apmc-snapshot-intro">
                Distribution of registered traders by Uttar Pradesh district (GST master list). Use the
                registry tab to search and open bills.
              </p>
              {!districtDistribution.length ? (
                <div className="apmc-empty">
                  <p>No district data yet.</p>
                </div>
              ) : (
                <div className="apmc-district-bars">
                  {districtDistribution.slice(0, 12).map(({ name, count, pct }) => (
                    <div key={name} className="apmc-district-row">
                      <span className="apmc-district-name" title={name}>
                        {name}
                      </span>
                      <div className="apmc-district-track">
                        <div className="apmc-district-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="apmc-district-count">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Tab>
          </Tabs>
        )}

        <Modal
          show={profileModal.open}
          onHide={() => setProfileModal({ open: false, data: null, loading: false })}
          centered
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>
              <FaUser className="me-2 text-success" />
              Trader profile
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {profileModal.loading ? (
              <div className="text-center py-4">
                <Spinner animation="border" variant="success" />
              </div>
            ) : profileModal.error ? (
              <p className="text-danger mb-0">{profileModal.error}</p>
            ) : profileModal.data ? (
              <div className="apmc-profile-grid">
                {[
                  ["Trade name", profileModal.data.Trade_Name],
                  ["Legal name", profileModal.data.Name],
                  ["GST number", profileModal.data.GST_No],
                  ["Mobile", profileModal.data.Mobile],
                  ["Email", profileModal.data.Email],
                  ["District", profileModal.data.District],
                  ["Taluka", profileModal.data.Taluka],
                  ["Administrative office", profileModal.data.Administrative_Office],
                ].map(([label, val]) => (
                  <div key={label} className="apmc-profile-item">
                    <label>{label}</label>
                    <p>{val != null && String(val).trim() !== "" ? String(val) : "—"}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted mb-0">No details returned.</p>
            )}
          </Modal.Body>
        </Modal>

        <Modal
          show={billModal.open}
          onHide={() =>
            setBillModal({
              open: false,
              role: null,
              gst: "",
              tradeName: "",
              rows: [],
              loading: false,
            })
          }
          backdrop="static"
          size="xl"
          dialogClassName="modal-90w apmc-modal-bills"
        >
          <Modal.Header closeButton>
            <Modal.Title>
              {billModal.role === "Seller" ? (
                <FaArrowUp className="me-2 text-info" />
              ) : (
                <FaArrowDown className="me-2 text-primary" />
              )}
              {billModal.role} bills
              {billModal.tradeName ? (
                <Badge bg="success" className="ms-2 fw-normal">
                  {billModal.tradeName}
                </Badge>
              ) : null}
              <span className="text-muted small ms-2 font-monospace">{billModal.gst}</span>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {billModal.loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="success" />
              </div>
            ) : !billModal.rows.length ? (
              <div className="apmc-empty py-4">
                <h4>No bills found</h4>
                <p className="mb-0">No {billModal.role?.toLowerCase()} bills for this GST in the database.</p>
              </div>
            ) : (
              <>
                <div className="apmc-bill-summary">
                  <span>
                    <strong>{billTotals.count}</strong> bill(s)
                  </span>
                  <span>
                    Total bags: <strong>{billTotals.bags.toLocaleString()}</strong>
                  </span>
                  <span>
                    Crop amount: <strong>₹{billTotals.amount.toLocaleString()}</strong>
                  </span>
                  <span>
                    Other charges: <strong>₹{billTotals.other.toLocaleString()}</strong>
                  </span>
                  <span>
                    Bill total: <strong>₹{billTotals.billTotal.toLocaleString()}</strong>
                  </span>
                </div>
                <div className="d-flex justify-content-end mb-2">
                  <button type="button" className="apmc-btn apmc-btn-ghost" onClick={exportBillsCsv}>
                    <FaFileCsv /> Export these bills
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="table table-sm table-striped align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>#</th>
                        <th>Party</th>
                        <th>Crop</th>
                        <th>GST</th>
                        <th>Date</th>
                        <th>Bags</th>
                        <th>Amount</th>
                        <th>Other</th>
                        <th>Bill amt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billModal.rows.map((b, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td>{b.Party}</td>
                          <td>{b.Crop}</td>
                          <td className="small font-monospace">{b.GST_No}</td>
                          <td>{b.Bill_date ? moment(b.Bill_date).format("DD-MM-YYYY") : "—"}</td>
                          <td>{b.Bags}</td>
                          <td>{b.Amount}</td>
                          <td>{toNum(b.Bill_Amount) - toNum(b.Amount)}</td>
                          <td>
                            <strong>{b.Bill_Amount}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Modal.Body>
        </Modal>
      </div>
    </AdminToolPage>
  );
}

export default Apmc;
