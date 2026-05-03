import { API_BASE } from "../../../config/apiBase";
import React, { useMemo, useState, useEffect, useCallback } from "react";
import { Col, Row } from "react-bootstrap";
import Chart from "react-apexcharts";
import AdminToolPage from "../AdminToolPage";
import "./Soilanalysis.css";

const CHART_COLORS = [
  "#2ecc71",
  "#1a6b2f",
  "#3498db",
  "#9b59b6",
  "#e67e22",
  "#1abc9c",
  "#e74c3c",
  "#95a5a6",
];

function tipForSoil(dominant) {
  if (!dominant) return "";
  const d = dominant.toLowerCase();
  if (d.includes("alluvial"))
    return "Alluvial tracts suit cereals and pulses; monitor waterlogging in monsoon.";
  if (d.includes("loam"))
    return "Loam balances drainage and retention — good for diversified cropping.";
  if (d.includes("clay"))
    return "Clay loam holds nutrients well; avoid working when waterlogged.";
  if (d.includes("sandy"))
    return "Sandy / sandy loam needs organic matter and split fertilizer doses.";
  if (d.includes("black"))
    return "Black cotton soils are fertile but crack when dry; plan deep-rooted crops carefully.";
  if (d.includes("saline") || d.includes("sodic"))
    return "Saline/sodic patches: consider gypsum, drainage, and salt-tolerant varieties.";
  if (d.includes("lateritic"))
    return "Lateritic pockets are lower in bases; build organic carbon over seasons.";
  if (d.includes("red"))
    return "Red/yellow soils often need balanced NPK and moisture conservation.";
  return "Rotate crops, test soil periodically, and match irrigation to texture.";
}

function Soilanalysis() {
  const apiRoot = API_BASE;
  const [soilDistricts, setSoilDistricts] = useState([]);
  const [districtQuery, setDistrictQuery] = useState("");
  const [Districtname, setDistrictname] = useState("");
  const [listNote, setListNote] = useState(null);
  const [hasDatabaseSoil, setHasDatabaseSoil] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(true);
  const [loadingSoil, setLoadingSoil] = useState(false);

  const [rows, setRows] = useState([]);
  const [dataSource, setDataSource] = useState(null);

  const [chartOptions, setChartOptions] = useState({
    chart: { id: "soil-donut", fontFamily: "Segoe UI, system-ui, sans-serif" },
    labels: [],
    colors: CHART_COLORS,
    legend: { position: "bottom", fontSize: "13px" },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Area (1000 ha)",
              fontSize: "14px",
            },
          },
        },
      },
    },
    dataLabels: { enabled: true, style: { fontSize: "11px" } },
    stroke: { width: 2, colors: ["#fff"] },
    tooltip: {
      y: {
        formatter(val) {
          return `${val} (1000 ha)`;
        },
      },
    },
  });
  const [series, setSeries] = useState([]);

  const filteredDistricts = useMemo(() => {
    const q = districtQuery.trim().toLowerCase();
    const base = !q
      ? soilDistricts
      : soilDistricts.filter((d) => d.toLowerCase().includes(q));
    if (Districtname && !base.includes(Districtname)) {
      return [Districtname, ...base];
    }
    return base;
  }, [soilDistricts, districtQuery, Districtname]);

  const kpis = useMemo(() => {
    if (!rows.length) {
      return {
        totalArea: 0,
        dominant: "—",
        count: 0,
      };
    }
    let totalArea = 0;
    let maxArea = -1;
    let dominant = rows[0].Soil;
    rows.forEach((r) => {
      const a = Number(r.Area) || 0;
      totalArea += a;
      if (a > maxArea) {
        maxArea = a;
        dominant = r.Soil;
      }
    });
    return {
      totalArea: Math.round(totalArea * 10) / 10,
      dominant,
      count: rows.length,
    };
  }, [rows]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingDistricts(true);
      try {
        const response = await fetch(apiRoot + "/area/soil_district_names", { method: "GET" });
        const body = await response.json().catch(() => ({}));
        if (cancelled) return;
        const list = Array.isArray(body.districts) ? body.districts : [];
        setSoilDistricts(list);
        setHasDatabaseSoil(!!body.hasDatabaseSoil);
        if (body.degraded) {
          setListNote("District list loaded in fallback mode (database query failed). Sample soil still works.");
        } else if (!body.hasDatabaseSoil) {
          setListNote("No soil documents in MongoDB — showing illustrative UP profiles (sample data). Import districtwise_soil to use live records.");
        } else {
          setListNote(null);
        }
        setDistrictname((prev) =>
          prev && list.includes(prev) ? prev : list[0] || ""
        );
      } catch {
        if (!cancelled) {
          setSoilDistricts([]);
          setListNote("Could not reach the backend. Is the server running?");
        }
      } finally {
        if (!cancelled) setLoadingDistricts(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!Districtname) {
      setRows([]);
      setDataSource(null);
      setSeries([]);
      setChartOptions((o) => ({ ...o, labels: [] }));
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingSoil(true);
      try {
        const soilPath =
          apiRoot +
          "/area/district_soil/" +
          encodeURIComponent(Districtname);
        const response = await fetch(soilPath, { method: "GET" });
        const data = await response.json().catch(() => null);
        if (cancelled) return;
        if (!data || data.error) {
          setRows([]);
          setDataSource(null);
          setSeries([]);
          setChartOptions((o) => ({ ...o, labels: [] }));
          return;
        }
        setDataSource(data._source || null);
        const list = Array.isArray(data.Types_of_soil) ? data.Types_of_soil : [];
        const normalized = list
          .filter((r) => r && typeof r.Area === "number" && r.Soil)
          .map((r) => ({
            Soil: r.Soil,
            Area: r.Area,
            Persantage:
              typeof r.Persantage === "number"
                ? r.Persantage
                : null,
          }));
        if (!normalized.length) {
          setRows([]);
          setSeries([]);
          setChartOptions((o) => ({ ...o, labels: [] }));
          return;
        }
        const withPct = normalized.map((r) => {
          if (r.Persantage != null) return r;
          return { ...r, Persantage: null };
        });
        const totalA = withPct.reduce((s, r) => s + r.Area, 0);
        const finalRows = withPct.map((r) => ({
          ...r,
          Persantage:
            r.Persantage != null
              ? r.Persantage
              : totalA > 0
                ? Math.round((r.Area / totalA) * 1000) / 10
                : 0,
        }));
        setRows(finalRows);
        setChartOptions((o) => ({
          ...o,
          labels: finalRows.map((r) => r.Soil),
          plotOptions: {
            ...o.plotOptions,
            pie: {
              ...o.plotOptions.pie,
              donut: {
                ...o.plotOptions.pie.donut,
                labels: {
                  ...o.plotOptions.pie.donut.labels,
                  total: {
                    ...o.plotOptions.pie.donut.labels.total,
                    formatter() {
                      return String(totalA.toFixed(1));
                    },
                  },
                },
              },
            },
          },
        }));
        setSeries(finalRows.map((r) => r.Area));
      } catch {
        if (!cancelled) {
          setRows([]);
          setSeries([]);
          setChartOptions((o) => ({ ...o, labels: [] }));
        }
      } finally {
        if (!cancelled) setLoadingSoil(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [Districtname]);

  const exportCsv = useCallback(() => {
    if (!Districtname || !rows.length) return;
    const header = ["District", "Soil", "Area_1000ha", "Percentage", "Source"];
    const lines = [
      header.join(","),
      ...rows.map((r) =>
        [
          `"${Districtname.replace(/"/g, '""')}"`,
          `"${String(r.Soil).replace(/"/g, '""')}"`,
          r.Area,
          r.Persantage,
          dataSource || "",
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `soil_${Districtname.replace(/\s+/g, "_")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [Districtname, rows, dataSource]);

  const hasChartData = series.length > 0 && chartOptions.labels && chartOptions.labels.length > 0;

  return (
    <AdminToolPage
      kicker="Analytics"
      title="Soil analysis"
      description="District-wise soil-type mix (area in 1000 ha). Live data comes from MongoDB when present; otherwise stable sample profiles are generated for every Uttar Pradesh district."
    >
      <div className="soil-adv-toolbar admin-tool-toolbar">
        <div className="soil-adv-search">
          <label htmlFor="soil-filter">Find district</label>
          <input
            id="soil-filter"
            type="search"
            placeholder="Type to filter…"
            value={districtQuery}
            onChange={(e) => setDistrictQuery(e.target.value)}
            disabled={loadingDistricts}
          />
        </div>
        <div>
          <label htmlFor="soil-district">District</label>
          <select
            id="soil-district"
            className="admin-tool-select"
            value={Districtname}
            onChange={(e) => setDistrictname(e.target.value)}
            disabled={!soilDistricts.length || loadingDistricts}
          >
            {!soilDistricts.length ? (
              <option value="">{loadingDistricts ? "Loading…" : "No districts"}</option>
            ) : (
              filteredDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {listNote && <p className="soil-muted" style={{ marginBottom: "0.75rem" }}>{listNote}</p>}

      {dataSource && (
        <div
          className={`soil-source-pill ${dataSource === "database" ? "live" : "sample"}`}
          role="status"
        >
          {dataSource === "database" ? "Live database record" : "Sample profile (illustrative)"}
        </div>
      )}

      {loadingSoil && <p className="soil-muted">Loading soil breakdown…</p>}

      {!loadingSoil && hasChartData && (
        <>
          <div className="soil-kpi-grid">
            <div className="soil-kpi-card">
              <div className="kpi-label">Total mapped area</div>
              <div className="kpi-value">{kpis.totalArea}</div>
              <div className="kpi-sub">1000 hectares (units as per dataset)</div>
            </div>
            <div className="soil-kpi-card">
              <div className="kpi-label">Dominant soil</div>
              <div className="kpi-value" style={{ fontSize: "1.05rem" }}>
                {kpis.dominant}
              </div>
              <div className="kpi-sub">Largest share by area</div>
            </div>
            <div className="soil-kpi-card">
              <div className="kpi-label">Soil categories</div>
              <div className="kpi-value">{kpis.count}</div>
              <div className="kpi-sub">Distinct types in view</div>
            </div>
            <div className="soil-kpi-card">
              <div className="kpi-label">Database</div>
              <div className="kpi-value" style={{ fontSize: "1rem" }}>
                {hasDatabaseSoil ? "Connected" : "Sample only"}
              </div>
              <div className="kpi-sub">MongoDB districtwise_soil</div>
            </div>
          </div>

          <p className="soil-insight">
            <strong>ISHA-style note:</strong> {tipForSoil(kpis.dominant)}
          </p>

          <div className="soil-chart-wrap">
            <Chart
              options={chartOptions}
              series={series}
              type="donut"
              width={420}
              height={400}
            />
          </div>

          <Row>
            <Col xs={12}>
              <div className="soil-table-wrap">
                <table className="table table-sm table-borderless mb-0">
                  <thead>
                    <tr>
                      <th>Soil type</th>
                      <th>Area (1000 ha)</th>
                      <th>Share</th>
                      <th className="soil-bar-cell">Visual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.Soil}>
                        <td>{r.Soil}</td>
                        <td>{r.Area}</td>
                        <td>{r.Persantage}%</td>
                        <td className="soil-bar-cell">
                          <div className="soil-bar-track">
                            <div
                              className="soil-bar-fill"
                              style={{ width: `${Math.min(100, r.Persantage)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="soil-actions">
                <button type="button" className="soil-btn-csv" onClick={exportCsv}>
                  Export CSV
                </button>
              </div>
            </Col>
          </Row>
        </>
      )}

      {!loadingSoil && !hasChartData && Districtname && (
        <p className="soil-muted" style={{ padding: "2rem", textAlign: "center" }}>
          No soil rows returned for this district.
        </p>
      )}
    </AdminToolPage>
  );
}

export default Soilanalysis;
