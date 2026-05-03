import { API_BASE } from "../../../config/apiBase";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import Chart from "react-apexcharts";
import ReactFusioncharts from "react-fusioncharts";
import "./Dashboard.css";

const API = `${API_BASE}/admin`;

const PIE_LABELS = ["SC", "ST", "OBC", "EWS", "GENERAL"];
const PIE_COLORS = ["#1565c0", "#2e7d32", "#ef6c00", "#6a1b9a", "#00838f"];

const basePieOptions = {
  chart: {
    type: "pie",
    id: "admin-pie",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    toolbar: { show: false },
    animations: { enabled: true, speed: 600 },
  },
  labels: PIE_LABELS,
  colors: PIE_COLORS,
  legend: {
    position: "bottom",
    fontSize: "13px",
    markers: { width: 10, height: 10, radius: 3 },
  },
  dataLabels: {
    enabled: true,
    formatter: (val) => `${Math.round(val)}%`,
    style: { fontSize: "12px", fontWeight: 600 },
  },
  plotOptions: {
    pie: {
      expandOnClick: true,
    },
  },
  stroke: { width: 2, colors: ["#fff"] },
  tooltip: {
    y: {
      formatter: (val) => `${val} farmers`,
    },
  },
  responsive: [
    {
      breakpoint: 768,
      options: { chart: { height: 320 }, legend: { position: "bottom" } },
    },
  ],
};

function downloadCsv(lines, filename) {
  const esc = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const csv = lines.map((row) => row.map(esc).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function Dashboard() {
  const [mapdatanew, setmapdatanew] = useState([]);
  const [Category, setCategory] = useState("All");
  const [Taluka2, setTaluka2] = useState("0");
  const [Villagename, setVillagename] = useState("0");
  const [districnewdata3, setdistricnewdata3] = useState("Lucknow");
  const [disn, setdisn] = useState([]);
  const [Talukadata2, setTalukadata2] = useState([]);
  const [Villagedata, setVillagedata] = useState([]);

  const [insights, setInsights] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [primaryPieOptions, setPrimaryPieOptions] = useState(() => ({
    ...basePieOptions,
    chart: { ...basePieOptions.chart, id: "apex-primary" },
    labels: PIE_LABELS,
    title: {
      text: "Statewide distribution",
      align: "left",
      style: { fontSize: "16px", fontWeight: 700, color: "#1a2f1a" },
    },
  }));
  const [primarySeries, setPrimarySeries] = useState([0, 0, 0, 0, 0]);

  const [areaPieOptions, setAreaPieOptions] = useState(() => ({
    ...basePieOptions,
    chart: { ...basePieOptions.chart, id: "apex-area" },
    labels: PIE_LABELS,
    title: {
      text: "Local breakdown",
      align: "left",
      style: { fontSize: "16px", fontWeight: 700, color: "#1a2f1a" },
    },
  }));
  const [areaSeries, setAreaSeries] = useState([0, 0, 0, 0, 0]);

  const primaryTotal = useMemo(
    () => primarySeries.reduce((a, b) => a + (Number(b) || 0), 0),
    [primarySeries]
  );
  const areaTotal = useMemo(
    () => areaSeries.reduce((a, b) => a + (Number(b) || 0), 0),
    [areaSeries]
  );

  const mapSummary = useMemo(() => {
    if (!Array.isArray(mapdatanew) || mapdatanew.length === 0) {
      return {
        totalOnMap: 0,
        nonZeroDistricts: 0,
        peakDistrict: "—",
        peakValue: 0,
        avgPerDistrict: 0,
      };
    }
    let total = 0;
    let nonZero = 0;
    let peakDistrict = "—";
    let peakValue = 0;
    mapdatanew.forEach((row) => {
      const v = Number(row.value) || 0;
      total += v;
      if (v > 0) nonZero += 1;
      if (v > peakValue) {
        peakValue = v;
        peakDistrict = row.District || "—";
      }
    });
    return {
      totalOnMap: total,
      nonZeroDistricts: nonZero,
      peakDistrict,
      peakValue,
      avgPerDistrict: mapdatanew.length ? Math.round((total / mapdatanew.length) * 10) / 10 : 0,
    };
  }, [mapdatanew]);

  const fetchRegistered = useCallback(() => {
    return fetch(`${API}/registeredfarmerdetails`, { method: "GET" })
      .then((response) => response.json())
      .then((data) => {
        setPrimarySeries([
          data.SCfarmers ?? 0,
          data.STfarmers ?? 0,
          data.OBCfarmers ?? 0,
          data.EWSfarmers ?? 0,
          data.GENERALfarmers ?? 0,
        ]);
        setPrimaryPieOptions({
          ...basePieOptions,
          chart: { ...basePieOptions.chart, id: "apex-primary" },
          title: {
            text: "Statewide distribution",
            align: "left",
            style: { fontSize: "16px", fontWeight: 700, color: "#1a2f1a" },
          },
          labels: PIE_LABELS,
        });
      });
  }, []);

  const fetchInsights = useCallback(() => {
    return fetch(`${API}/dashboard-insights`, { method: "GET" })
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) {
          setInsights(data);
          setLastUpdated(data.generatedAt ? new Date(data.generatedAt) : new Date());
        }
      })
      .catch(() => setInsights(null));
  }, []);

  const fetchMap = useCallback(() => {
    return fetch(`${API}/mapdata/${Category}`, { method: "GET" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setmapdatanew(data);
      })
      .catch(() => setmapdatanew([]));
  }, [Category]);

  useEffect(() => {
    fetchRegistered();
    fetchInsights();
  }, [fetchRegistered, fetchInsights]);

  useEffect(() => {
    fetchMap();
  }, [fetchMap]);

  useEffect(() => {
    const TotaldatapieGraph2 = [];
    const getstate = async () => {
      await fetch(
        `${API}/analysis/${districnewdata3}/${Taluka2}/${Villagename}`,
        { method: "GET" }
      )
        .then((response) => response.json())
        .then((data) => {
          if (!data.data || !data.data[0]) return;
          TotaldatapieGraph2.push(data.data[0].SC);
          TotaldatapieGraph2.push(data.data[0].ST);
          TotaldatapieGraph2.push(data.data[0].OBC);
          TotaldatapieGraph2.push(data.data[0].EWS);
          TotaldatapieGraph2.push(data.data[0].GENERAL);
          setAreaPieOptions({
            ...basePieOptions,
            chart: { ...basePieOptions.chart, id: "apex-area" },
            title: {
              text: "Local breakdown",
              align: "left",
              style: { fontSize: "16px", fontWeight: 700, color: "#1a2f1a" },
            },
            labels: PIE_LABELS,
          });
          setAreaSeries(TotaldatapieGraph2);
        });
    };
    getstate();
  }, [districnewdata3, Taluka2, Villagename]);

  useEffect(() => {
    const getDistrict = async () => {
      const rescountry = await fetch(`${API_BASE}/scheme/list`);
      const rescon = await rescountry.json();
      setdisn(rescon);
    };
    getDistrict();
  }, []);

  useEffect(() => {
    const getTaluka = async () => {
      const rescountry = await fetch(
        `${API_BASE}/scheme/list/${districnewdata3}`
      );
      const rescon = await rescountry.json();
      setTalukadata2(await rescon);
    };
    getTaluka();
  }, [districnewdata3]);

  useEffect(() => {
    const getVillage = async () => {
      const rescountry = await fetch(
        `${API_BASE}/scheme/list/${districnewdata3}/${Taluka2}`
      );
      const rescon = await rescountry.json();
      setVillagedata(await rescon);
    };
    getVillage();
  }, [districnewdata3, Taluka2]);

  const handleRefresh = () => {
    setRefreshing(true);
    Promise.all([fetchRegistered(), fetchInsights(), fetchMap()]).finally(() =>
      setRefreshing(false)
    );
  };

  const handleExportCsv = () => {
    const rows = [
      ["section", "key", "value"],
      ["summary", "total_registered_statewide", primaryTotal],
      ["summary", "selection_total_local_pie", areaTotal],
      ["summary", "map_category", Category],
      ["summary", "map_total_farmers_shown", mapSummary.totalOnMap],
      ["summary", "districts_with_data_on_map", mapSummary.nonZeroDistricts],
      ["summary", "peak_district_on_map", mapSummary.peakDistrict],
      ["summary", "peak_count_on_map", mapSummary.peakValue],
    ];
    PIE_LABELS.forEach((label, i) => {
      rows.push(["category_statewide", label, primarySeries[i] ?? 0]);
    });
    PIE_LABELS.forEach((label, i) => {
      rows.push(["category_local_selection", label, areaSeries[i] ?? 0]);
    });
    if (insights?.trend?.length) {
      insights.trend.forEach((t) => {
        rows.push(["trend_month", t.label, t.count]);
      });
    }
    if (insights?.topDistricts?.length) {
      insights.topDistricts.forEach((d) => {
        rows.push(["top_district", d.district, d.count]);
      });
    }
    downloadCsv(rows, `agroindia-dashboard-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  function handleselectCategory(e) {
    setCategory(e.target.value);
  }

  const handleDistric3 = (event) => {
    const getDistrictname3 = event.target.value;
    setdistricnewdata3(getDistrictname3);
    setVillagename("0");
    setVillagedata([]);
    setTaluka2("0");
    setTalukadata2([]);
  };

  const handleTaluka2 = (event) => {
    const getTalukaname2 = event.target.value;
    setTaluka2(getTalukaname2);
    setVillagename("0");
    setVillagedata([]);
  };

  const handleVillagename = (event) => {
    setVillagename(event.target.value);
  };

  const dataSource = {
    chart: {
      caption: "Category-wise registered farmers (Uttar Pradesh)",
      numbersuffix: "",
      includevalueinlabels: "1",
      labelsepchar: ": ",
      entityfillhovercolor: "#FFF9C4",
      theme: "fusion",
      baseFont: "Segoe UI",
      baseFontSize: "12",
      captionFontSize: "14",
      captionFontBold: "1",
    },
    colorrange: {
      minvalue: "0",
      code: "#E8F5E9",
      gradient: "1",
      color: [
        { minvalue: "0.5", maxvalue: "1.0", color: "#A5D6A7" },
        { minvalue: "1.0", maxvalue: "2.0", color: "#43A047" },
        { minvalue: "2.0", maxvalue: "3.0", color: "#1B5E20" },
      ],
    },
    data: mapdatanew,
  };

  const statCards = PIE_LABELS.map((label, i) => ({
    label,
    value: primarySeries[i] ?? 0,
    color: PIE_COLORS[i],
  }));

  const trendLabels = insights?.trend?.map((t) => t.label) ?? [];
  const trendCounts = insights?.trend?.map((t) => t.count) ?? [];

  const trendOptions = useMemo(
    () => ({
      chart: {
        type: "area",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        toolbar: { show: false },
        zoom: { enabled: false },
        animations: { enabled: true, speed: 500 },
      },
      colors: ["#1a6b2f"],
      stroke: { curve: "smooth", width: 3 },
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.45,
          opacityTo: 0.05,
          stops: [0, 90, 100],
        },
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: trendLabels,
        labels: { style: { colors: "#5a6b62", fontSize: "11px" } },
      },
      yaxis: {
        labels: { style: { colors: "#5a6b62" } },
        title: { text: "Registrations", style: { fontSize: "12px" } },
      },
      grid: { borderColor: "#e8eef0", strokeDashArray: 4 },
      tooltip: { y: { formatter: (v) => `${v} farmers` } },
      title: {
        text: "Registration trend (6 months)",
        align: "left",
        style: { fontSize: "15px", fontWeight: 700, color: "#14261a" },
      },
    }),
    [trendLabels]
  );

  const topDistrictNames = (insights?.topDistricts ?? []).map((d) => d.district);
  const topDistrictCounts = (insights?.topDistricts ?? []).map((d) => d.count);

  const topDistrictOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        toolbar: { show: false },
        animations: { enabled: true, speed: 500 },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          borderRadius: 6,
          barHeight: "72%",
          distributed: true,
        },
      },
      colors: [
        "#1565c0",
        "#2e7d32",
        "#ef6c00",
        "#6a1b9a",
        "#00838f",
        "#c62828",
        "#4527a0",
        "#00695c",
        "#6d4c41",
        "#37474f",
      ],
      dataLabels: {
        enabled: true,
        formatter: (v) => `${v}`,
        style: { fontSize: "11px", fontWeight: 600 },
      },
      xaxis: {
        categories: topDistrictNames,
        labels: { style: { colors: "#5a6b62", fontSize: "11px" } },
      },
      yaxis: { labels: { maxWidth: 160, style: { fontSize: "11px" } } },
      legend: { show: false },
      grid: { borderColor: "#e8eef0", strokeDashArray: 4 },
      tooltip: { y: { formatter: (v) => `${v} farmers` } },
      title: {
        text: "Top districts by registrations",
        align: "left",
        style: { fontSize: "15px", fontWeight: 700, color: "#14261a" },
      },
    }),
    [topDistrictNames]
  );

  const categoryBarOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        toolbar: { show: false },
      },
      plotOptions: { bar: { columnWidth: "58%", borderRadius: 8, distributed: true } },
      colors: PIE_COLORS,
      dataLabels: { enabled: true, style: { fontSize: "11px", fontWeight: 600 } },
      xaxis: {
        categories: PIE_LABELS,
        labels: { style: { fontSize: "12px" } },
      },
      yaxis: { title: { text: "Farmers" } },
      legend: { show: false },
      grid: { borderColor: "#e8eef0" },
      title: {
        text: "Category comparison",
        align: "left",
        style: { fontSize: "15px", fontWeight: 700, color: "#14261a" },
      },
    }),
    []
  );

  const formattedUpdated =
    lastUpdated &&
    lastUpdated.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="admin-dashboard">
      {insights?.syntheticPreview && (
        <div className="admin-dash-preview-banner" role="status">
          <strong>Preview data.</strong> Your database has no farmers yet — trend and top districts
          below show sample numbers so you can see the layout. Live data will appear after
          registrations.
        </div>
      )}

      <header className="admin-dash-hero">
        <div className="admin-dash-hero-top">
          <div className="admin-dash-hero-text">
            <p className="admin-dash-kicker">Admin control center</p>
            <h1>Analytics dashboard</h1>
            <p className="admin-dash-sub">
              Monitor farmer registration by social category, explore Uttar Pradesh district maps,
              and drill into village-level analytics. Use refresh to sync all panels.
            </p>
          </div>
          <div className="admin-dash-toolbar">
            <button
              type="button"
              className="admin-dash-btn admin-dash-btn-primary"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing ? "Refreshing…" : "Refresh data"}
            </button>
            <button type="button" className="admin-dash-btn admin-dash-btn-ghost" onClick={handleExportCsv}>
              Export CSV
            </button>
            {formattedUpdated && (
              <span className="admin-dash-updated">Updated {formattedUpdated}</span>
            )}
          </div>
        </div>

        <div className="admin-dash-metrics-grid">
          <div className="admin-dash-metric-card">
            <span className="admin-dash-metric-label">Total registered</span>
            <span className="admin-dash-metric-value">
              {(insights?.totalFarmers ?? primaryTotal).toLocaleString()}
            </span>
            <span className="admin-dash-metric-hint">Statewide headcount</span>
          </div>
          <div className="admin-dash-metric-card accent-teal">
            <span className="admin-dash-metric-label">This month</span>
            <span className="admin-dash-metric-value">
              {(insights?.thisMonthRegistrations ?? 0).toLocaleString()}
            </span>
            <span className="admin-dash-metric-hint">New registrations (calendar month)</span>
          </div>
          <div className="admin-dash-metric-card accent-amber">
            <span className="admin-dash-metric-label">Districts with farmers</span>
            <span className="admin-dash-metric-value">
              {(insights?.activeDistrictCount ?? 0).toLocaleString()}
            </span>
            <span className="admin-dash-metric-hint">Distinct district values in DB</span>
          </div>
          <div className="admin-dash-metric-card accent-violet">
            <span className="admin-dash-metric-label">Map highlight</span>
            <span className="admin-dash-metric-value">{mapSummary.peakValue.toLocaleString()}</span>
            <span className="admin-dash-metric-hint">
              Peak: {mapSummary.peakDistrict} ({Category === "All" ? "all categories" : Category})
            </span>
          </div>
        </div>

        <div className="admin-dash-hero-stats admin-dash-hero-stats-inline">
          <div className="admin-dash-stat-tile primary">
            <span className="admin-dash-stat-label">Category total (state)</span>
            <span className="admin-dash-stat-value">{primaryTotal.toLocaleString()}</span>
            <span className="admin-dash-stat-hint">Matches pie chart below</span>
          </div>
          <div className="admin-dash-stat-tile secondary">
            <span className="admin-dash-stat-label">Local selection total</span>
            <span className="admin-dash-stat-value">{areaTotal.toLocaleString()}</span>
            <span className="admin-dash-stat-hint">District / block / village filter</span>
          </div>
        </div>
      </header>

      <div className="admin-dash-layout">
        <section className="admin-dash-span-6 admin-dash-card admin-dash-insight-card" aria-label="Registration trend">
          <div className="admin-dash-chart-wrap admin-dash-chart-tight">
            {!insights ? (
              <div className="admin-dash-chart-placeholder">Loading registration insights…</div>
            ) : (
              <Chart
                options={trendOptions}
                series={[{ name: "Registrations", data: trendCounts }]}
                type="area"
                height={320}
                width="100%"
              />
            )}
          </div>
        </section>
        <section className="admin-dash-span-6 admin-dash-card admin-dash-insight-card" aria-label="Top districts">
          <div className="admin-dash-chart-wrap admin-dash-chart-tight">
            {!insights ? (
              <div className="admin-dash-chart-placeholder">Loading district rankings…</div>
            ) : (
              <Chart
                options={topDistrictOptions}
                series={[{ name: "Farmers", data: topDistrictCounts }]}
                type="bar"
                height={320}
                width="100%"
              />
            )}
          </div>
        </section>

        <section
          className="admin-dash-span-12 admin-dash-section admin-dash-section--center"
          aria-label="Category overview"
        >
          <div className="admin-dash-section-head">
            <h2 className="admin-dash-section-title">Category pulse</h2>
            <p className="admin-dash-section-desc">
              Live counts per reservation category from the statewide register.
            </p>
          </div>
          <div className="admin-dash-stat-grid">
            {statCards.map((s) => (
              <div key={s.label} className="admin-dash-mini-stat" style={{ "--accent": s.color }}>
                <span className="admin-dash-mini-label">{s.label}</span>
                <span className="admin-dash-mini-value">{Number(s.value).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-dash-span-4 admin-dash-card chart-card">
          <div className="admin-dash-card-head">
            <h3>Statewide pie</h3>
            <span>All Uttar Pradesh farmers by category</span>
          </div>
          <div className="admin-dash-chart-wrap">
            <Chart options={primaryPieOptions} series={primarySeries} type="pie" width="100%" height={380} />
          </div>
        </section>
        <section className="admin-dash-span-4 admin-dash-card chart-card">
          <div className="admin-dash-card-head">
            <h3>Area-focused pie</h3>
            <span>Updates when you pick district, block & village</span>
          </div>
          <div className="admin-dash-chart-wrap">
            <Chart options={areaPieOptions} series={areaSeries} type="pie" width="100%" height={380} />
          </div>
        </section>
        <section className="admin-dash-span-4 admin-dash-card chart-card">
          <div className="admin-dash-card-head">
            <h3>Category bars</h3>
            <span>Same data as statewide pie, different view</span>
          </div>
          <div className="admin-dash-chart-wrap">
            <Chart
              options={categoryBarOptions}
              series={[{ name: "Farmers", data: primarySeries }]}
              type="bar"
              height={380}
              width="100%"
            />
          </div>
        </section>

        <section className="admin-dash-span-12 admin-dash-card map-section" aria-label="Uttar Pradesh map">
          <div className="admin-dash-card-head admin-dash-map-head-row">
            <div>
              <h3>Uttar Pradesh heat map</h3>
              <span>Farmer density by district — switch category or view all</span>
            </div>
            <div className="admin-dash-map-meta">
              <span>
                On map: <strong>{mapSummary.totalOnMap.toLocaleString()}</strong> farmers
              </span>
              <span>
                Districts with data: <strong>{mapSummary.nonZeroDistricts}</strong>
              </span>
              <span>
                Avg / district: <strong>{mapSummary.avgPerDistrict}</strong>
              </span>
            </div>
          </div>
          <div className="admin-dash-map-toolbar">
            <label className="admin-dash-field-label" htmlFor="map-category">
              Map category
            </label>
            <select
              id="map-category"
              className="admin-dash-select admin-dash-select-inline"
              value={Category}
              onChange={(e) => handleselectCategory(e)}
            >
              <option value="All">All categories</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="OBC">OBC</option>
              <option value="EWS">EWS</option>
              <option value="GENERAL">GENERAL</option>
            </select>
          </div>
          <div className="admin-dash-fusion-wrap">
            <ReactFusioncharts
              type="maps/uttarpradesh"
              width="100%"
              height="520"
              dataFormat="JSON"
              dataSource={dataSource}
            />
          </div>
        </section>

        <section className="admin-dash-span-12 admin-dash-card filters-section" aria-label="Local analysis filters">
          <div className="admin-dash-card-head">
            <h3>Local analysis</h3>
            <span>Refine the area pie chart and selection totals</span>
          </div>
          <div className="admin-dash-filters-row">
            <div className="admin-dash-filter-field">
              <label htmlFor="filter-district">District</label>
              <select
                id="filter-district"
                className="admin-dash-select"
                value={districnewdata3}
                onChange={(e) => handleDistric3(e)}
              >
                <option value="0">Select district</option>
                {disn.map((Districdropnew) => (
                  <option key={Districdropnew} value={Districdropnew}>
                    {Districdropnew}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-dash-filter-field">
              <label htmlFor="filter-taluka">Block / Taluka</label>
              <select
                id="filter-taluka"
                className="admin-dash-select"
                value={Taluka2}
                onChange={(e) => handleTaluka2(e)}
              >
                <option value="0">Select block</option>
                {Talukadata2.map((Talukadropnew) => (
                  <option key={Talukadropnew} value={Talukadropnew}>
                    {Talukadropnew}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-dash-filter-field">
              <label htmlFor="filter-village">Village</label>
              <select
                id="filter-village"
                className="admin-dash-select"
                value={Villagename}
                onChange={(e) => handleVillagename(e)}
              >
                <option value="0">Select village</option>
                {Villagedata.map((Villagedropnew) => (
                  <option key={Villagedropnew} value={Villagedropnew}>
                    {Villagedropnew}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="admin-dash-filter-summary">
            Showing category mix for{" "}
            <strong>{Villagename === "0" ? "…" : Villagename}</strong>
            {Taluka2 !== "0" && (
              <>
                , <strong>{Taluka2}</strong>
              </>
            )}
            {districnewdata3 && districnewdata3 !== "0" && (
              <>
                , <strong>{districnewdata3}</strong>
              </>
            )}
            .
          </p>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
