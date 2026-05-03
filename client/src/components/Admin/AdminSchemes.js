import { API_BASE } from "../../config/apiBase";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import Table from "react-bootstrap/Table";
import "./schemes.css";
import "./AdminSchemesWorkspace.css";
import Modal from "react-bootstrap/Modal";
import Moment from "moment";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
import Spinner from "react-bootstrap/Spinner";
import jsPDF from "jspdf";
import ReactApexChart from "react-apexcharts";
import { Container, Col, Row } from "reactstrap";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx/xlsx.mjs";
import {
  FaSearch,
  FaSync,
  FaFilePdf,
  FaFileExcel,
  FaFileCsv,
  FaInfoCircle,
  FaCheckCircle,
  FaTimesCircle,
  FaChartBar,
  FaTrash,
  FaArrowLeft,
} from "react-icons/fa";

function pendingCount(s) {
  const a = Number(s.Applied) || 0;
  const ap = Number(s.Approved) || 0;
  const r = Number(s.Reject) || 0;
  return Math.max(0, a - ap - r);
}

export default function AdminSchemes() {
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [schemedata, setschemedata] = useState([]);
  const [morebtntry, setmorebtntry] = useState();
  const [Schemeid, setSchemeid] = useState();
  const [show, setShow] = useState(false);
  const [Applicationsinfo, setApplicationsinfo] = useState([]);
  const [ApplicationsinfoG2, setApplicationsinfoG2] = useState([]);
  const [Applieddatatable, setApplieddatatable] = useState(true);
  const [FullApplicationstable, setFullApplicationstable] = useState(false);
  const [FulltableReject, setFulltableReject] = useState(false);
  const [Analysisdatatable, setAnalysisdatatable] = useState(false);
  const [Districdrop, setDistricdrop] = useState([]);
  const [Talukadrop, setTalukadrop] = useState([]);
  const [villagedrop, setvillagedrop] = useState([]);
  const [districnewdata, setdistricnewdata] = useState("");
  const [Taluka, setTaluka] = useState("");
  const [Taluka2, setTaluka2] = useState("0");
  const [Villagename, setVillagename] = useState("0");
  const [districnewdata2, setdistricnewdata2] = useState("");
  const [districnewdata3, setdistricnewdata3] = useState("");
  const [disn, setdisn] = useState([]);
  const [Talukadata, setTalukadata] = useState([]);
  const [Talukadata2, setTalukadata2] = useState([]);
  const [Villagedata, setVillagedata] = useState([]);
  const [highApptableDistric, sethighApptableDistric] = useState([]);
  const [highApptableTaluka, sethighApptableTaluka] = useState([]);
  const [highApptableVillage, sethighApptableVillage] = useState([]);
  const [SchemeTitle, setSchemeTitle] = useState("");

  const [series, setSeries] = useState([
    {
      name: "Intake",
      data: [],
    },
  ]);
  const [options, setObject] = useState({
    Chart: {
      id: "bar",
    },
    stroke: {
      width: [1, 1, 1],
    },

    markers: {
      size: 0,
    },
    xaxis: {
      categories: [],
    },
  });
  const [series2, setSeries2] = useState([
    {
      name: "Intake",
      data: [],
    },
  ]);
  const [options2, setObject2] = useState({
    Chart: {
      id: "bar",
    },
    stroke: {
      width: [1, 1, 1],
    },

    markers: {
      size: 0,
    },
    xaxis: {
      categories: [],
    },
  });
  const [series3, setSeries3] = useState([
    {
      name: "Intake",
      data: [],
    },
  ]);
  const [options3, setObject3] = useState({
    Chart: {
      id: "bar",
    },
    stroke: {
      width: [1, 1, 1],
    },

    markers: {
      size: 0,
    },
    xaxis: {
      categories: [],
    },
  });
  const [series4, setSeries4] = useState([
    {
      name: "Intake",
      data: [],
    },
  ]);
  const [options4, setObject4] = useState({
    Chart: {
      id: "bar",
    },
    stroke: {
      width: [1, 1, 1],
    },

    markers: {
      size: 0,
    },
    xaxis: {
      categories: [],
    },
  });

  const getschemedata = useCallback(() => {
    setListLoading(true);
    fetch(`${API_BASE}/scheme/allactivescheme`)
      .then((response) => response.json())
      .then((data) => {
        setschemedata(Array.isArray(data) ? data : []);
        setApplieddatatable(true);
        setFullApplicationstable(false);
        setFulltableReject(false);
        setAnalysisdatatable(false);
      })
      .catch(() => setschemedata([]))
      .finally(() => setListLoading(false));
  }, []);

  const filteredSchemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return schemedata;
    return schemedata.filter((s) =>
      String(s.Title || "")
        .toLowerCase()
        .includes(q)
    );
  }, [schemedata, searchQuery]);

  const stats = useMemo(() => {
    const list = filteredSchemes;
    let applied = 0;
    let approved = 0;
    let rejected = 0;
    let pend = 0;
    list.forEach((s) => {
      applied += Number(s.Applied) || 0;
      approved += Number(s.Approved) || 0;
      rejected += Number(s.Reject) || 0;
      pend += pendingCount(s);
    });
    return {
      count: list.length,
      applied,
      approved,
      rejected,
      pending: pend,
    };
  }, [filteredSchemes]);

  const downloadpdf = () => {
    const doc = new jsPDF();
    doc.text("Active schemes (filtered)", 20, 10);
    const body = filteredSchemes.map((s) => [
      String(s.Title ?? ""),
      s.Expired ? Moment(s.Expired).format("DD-MM-YYYY") : "",
      String(s.Applied ?? ""),
      String(s.Approved ?? ""),
      String(s.Reject ?? ""),
      String(pendingCount(s)),
    ]);
    doc.autoTable({
      theme: "grid",
      head: [["Title", "Last date", "Applied", "Approved", "Rejected", "Pending"]],
      body,
    });
    doc.save("active-schemes.pdf");
  };

  const downloadExcel = () => {
    const newData = filteredSchemes.map((s) => ({
      Title: s.Title,
      Expired: s.Expired ? Moment(s.Expired).format("YYYY-MM-DD") : "",
      Applied: s.Applied,
      Approved: s.Approved,
      Rejected: s.Reject,
      Pending: pendingCount(s),
      Schemeid: s.Schemeid,
    }));
    const workSheet = XLSX.utils.json_to_sheet(newData);
    const workBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, "Schemes");
    XLSX.writeFile(workBook, "active-schemes.xlsx");
  };

  function downloadCsv() {
    const rows = [
      [
        "Title",
        "Expired",
        "Applied",
        "Approved",
        "Rejected",
        "Pending",
        "Schemeid",
      ],
    ];
    filteredSchemes.forEach((s) => {
      rows.push([
        s.Title,
        s.Expired ? Moment(s.Expired).format("YYYY-MM-DD") : "",
        s.Applied,
        s.Approved,
        s.Reject,
        pendingCount(s),
        s.Schemeid,
      ]);
    });
    const esc = (c) => `"${String(c ?? "").replace(/"/g, '""')}"`;
    const csv = rows.map((r) => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `active-schemes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  useEffect(() => {
    getschemedata();
  }, [getschemedata]);

  function handlemoreinfo(Schemeid) {
    fetch(`${API_BASE}/scheme/schemeinfo/${Schemeid}`, { method: "GET" })
      .then((response) => response.json())
      .then((data) => {
        setmorebtntry(data);
        setShow(true);
      })
      .catch(() => {
        setmorebtntry(null);
        setShow(true);
      });
  }

  function performDelete(Schemeid) {
    fetch(`${API_BASE}/scheme/deletescheme/${Schemeid}`, { method: "DELETE" })
      .then((response) => response.json())
      .then(() => {
        setDeleteTarget(null);
        getschemedata();
      })
      .catch(() => setDeleteTarget(null));
  }

  function handleApplications(Schemeid) {
    fetch(
      `${API_BASE}/scheme/listofapprovedapplications/${Schemeid}`,
      {
        method: "GET",
      }
    )
      .then((response) => response.json())
      .then((data) => {
        setApplicationsinfo(Array.isArray(data) ? data : []);
        setFullApplicationstable(true);
        setApplieddatatable(false);
        setSchemeid(Schemeid);
      });
  }
  function handleApplicationsR(Schemeid) {
    fetch(
      `${API_BASE}/scheme/listofrejectedapplications/${Schemeid}`,
      {
        method: "GET",
      }
    )
      .then((response) => response.json())
      .then((data) => {
        setApplicationsinfo(Array.isArray(data) ? data : []);
        setFulltableReject(true);
        setApplieddatatable(false);
        setSchemeid(Schemeid);
      });
  }

  function handleApplicationsAnalysis(scheme) {
    const Eligible_farmers = [];
    const Applications = [];
    const Approved = [];
    const Reject = [];
    const Category = [];

    setSchemeid(scheme.Schemeid);
    setSchemeTitle(scheme.Title)
    console.log(scheme.Schemeid)

    fetch(`${API_BASE}/scheme/farmerdetailsforscheme/${scheme.Schemeid}`, {
      method: "GET",
    })
      .then((response) => response.json())
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) {
          setApplicationsinfo([]);
          setFulltableReject(false);
          setApplieddatatable(false);
          setAnalysisdatatable(true);
          return;
        }
        setApplicationsinfo(data);
        setFulltableReject(false);
        setApplieddatatable(false);
        setAnalysisdatatable(true);
        data.forEach((AnalysisGraphn) => {
          Eligible_farmers.push(AnalysisGraphn.Eligible_farmers);
          Applications.push(AnalysisGraphn.Applications);
          Approved.push(AnalysisGraphn.Approved);
          Reject.push(AnalysisGraphn.Reject);
          Category.push(AnalysisGraphn.Category);
        });
        if (Eligible_farmers.length > 0) {
          Eligible_farmers.shift();
          Applications.shift();
          Approved.shift();
          Reject.shift();
          Category.shift();
        }
        setSeries([
          {
            name: "Eligible farmers",
            data: Eligible_farmers,
            type: "bar",
          },
          {
            name: "Total Applications",
            data: Applications,
            type: "bar",
          },
          {
            name: "Approved",
            data: Approved,
            type: "bar",
          },
          {
            name: "Rejected",
            data: Reject,
            type: "bar",
          },
        ]);
        setObject({
          chart: {
            type: "bar",
            height: 430,
            width: 700,
          },
          title: {
            text: "Title",
          },
          plotOptions: {
            bar: {
              horizontal: false,
              dataLabels: {
                position: "top",
              },
            },
          },
          dataLabels: {
            enabled: true,
            offsetX: -6,
            style: {
              fontSize: "12px",
              colors: ["#fff"],
            },
          },
          stroke: {
            show: true,
            width: 1,
            colors: ["#fff"],
          },
          tooltip: {
            shared: true,
            intersect: false,
          },
          xaxis: {
            categories: Category,
          },
        });
      });
  }

  useEffect(() => {
    const getDistrict = async () => {
      const rescountry = await fetch(`${API_BASE}/scheme/list`);
      const rescon = await rescountry.json();
      console.log(rescon);
      setdisn(rescon);
    };
    getDistrict();
  }, []);

  useEffect(() => {
    const getTaluka = async () => {
      const rescountry = await fetch(
        `${API_BASE}/scheme/list/${districnewdata2}`
      );
      const rescon = await rescountry.json();
      console.log(rescon);
      setTalukadata(await rescon);
      console.warn(Talukadata);
    };
    getTaluka();
  }, [districnewdata2]);

  useEffect(() => {
    const getTaluka = async () => {
      const rescountry = await fetch(
        `${API_BASE}/scheme/list/${districnewdata3}`
      );
      const rescon = await rescountry.json();
      console.log(rescon);
      setTalukadata2(await rescon);
      console.warn(Talukadata2);
    };
    getTaluka();
  }, [districnewdata3]);

  useEffect(() => {
    const getVillage = async () => {
      const rescountry = await fetch(
        `${API_BASE}/scheme/list/${districnewdata3}/${Taluka2}`
      );
      const rescon = await rescountry.json();
      console.log(rescon);
      setVillagedata(await rescon);
      console.warn("what");
    };
    getVillage();
  }, [districnewdata3, Taluka2]);

  const handleDistric = (event) => {
    const getDistrictname = event.target.value;
    setdistricnewdata(getDistrictname);
  };
  const handleDistric2 = (event) => {
    const getDistrictname2 = event.target.value;
    setdistricnewdata2(getDistrictname2);
  };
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
    const getVillagename = event.target.value;
    setVillagename(getVillagename);
  };



  useEffect(() => {
    console.log(Schemeid);
    const Eligible_farmers = [];
    const Applications = [];
    const Approved = [];
    const Reject = [];
    const Category = [];
    const getstate = async () => {
      await fetch(
        `${API_BASE}/scheme/analysis/${Schemeid}/${districnewdata3}/${Taluka2}/${Villagename}`,
        {
          method: "GET",
        }
      )
        .then((response) => response.json())
        .then((data) => {
          console.warn(data, "newapi");
          console.warn(Schemeid);
          sethighApptableVillage(
            Array.isArray(data.highestapplications) ? data.highestapplications : []
          );
          const rows = Array.isArray(data.newdata) ? data.newdata : [];
          rows.forEach((AnalysisGraphn) => {
            Eligible_farmers.push(AnalysisGraphn.Eligible_farmers);
            Applications.push(AnalysisGraphn.Applications);
            Approved.push(AnalysisGraphn.Approved);
            Reject.push(AnalysisGraphn.Reject);
            Category.push(AnalysisGraphn.Category);
          });
          setSeries4([
            {
              name: "Eligible farmers",
              data: Eligible_farmers,
              type: "bar",
            },
            {
              name: "Total Applications",
              data: Applications,
              type: "bar",
            },
            {
              name: "Approved",
              data: Approved,
              type: "bar",
            },
            {
              name: "Rejected",
              data: Reject,
              type: "bar",
            },
          ]);
          setObject4({
            chart: {
              type: "bar",
              height: 430,
              width: 700,
            },
            title: {
              text: "Title",
            },
            plotOptions: {
              bar: {
                horizontal: false,
                dataLabels: {
                  position: "top",
                },
              },
            },
            dataLabels: {
              enabled: true,
              offsetX: -6,
              style: {
                fontSize: "12px",
                colors: ["#fff"],
              },
            },
            stroke: {
              show: true,
              width: 1,
              colors: ["#fff"],
            },
            tooltip: {
              shared: true,
              intersect: false,
            },
            xaxis: {
              categories: Category,
            },
          });
        });
    };
    console.log("what");
    getstate();
  }, [districnewdata3, Schemeid, Taluka2, Villagename]);

  return (
    <>
      <div>
        {Applieddatatable ? (
          <>
            <div className="asw-panel-head">
              <div>
                <h2>Active schemes</h2>
                <p>
                  Manage live schemes, open approved or rejected applicant lists, run category analytics, or retire a scheme.
                </p>
              </div>
            </div>

            <div className="asw-toolbar">
              <div className="asw-toolbar-field">
                <label htmlFor="asw-scheme-search">Search</label>
                <div style={{ position: "relative" }}>
                  <FaSearch
                    style={{
                      position: "absolute",
                      left: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#94a3b8",
                    }}
                  />
                  <input
                    id="asw-scheme-search"
                    className="asw-search"
                    style={{ paddingLeft: 36 }}
                    placeholder="Filter by scheme title…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="asw-toolbar-actions">
                <button
                  type="button"
                  className="asw-btn asw-btn-primary"
                  onClick={() => getschemedata()}
                  disabled={listLoading}
                >
                  {listLoading ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <FaSync />
                  )}{" "}
                  Refresh
                </button>
                <button type="button" className="asw-btn asw-btn-ghost" onClick={downloadCsv}>
                  <FaFileCsv /> CSV
                </button>
                <button type="button" className="asw-btn asw-btn-ghost" onClick={downloadpdf}>
                  <FaFilePdf /> PDF
                </button>
                <button type="button" className="asw-btn asw-btn-ghost" onClick={downloadExcel}>
                  <FaFileExcel /> Excel
                </button>
              </div>
            </div>

            <div className="asw-stats">
              <div className="asw-stat-card asw-stat-card--accent">
                <div className="asw-stat-label">Matching schemes</div>
                <div className="asw-stat-value">{stats.count}</div>
              </div>
              <div className="asw-stat-card">
                <div className="asw-stat-label">Total applied</div>
                <div className="asw-stat-value">{stats.applied}</div>
              </div>
              <div className="asw-stat-card">
                <div className="asw-stat-label">Approved</div>
                <div className="asw-stat-value">{stats.approved}</div>
              </div>
              <div className="asw-stat-card">
                <div className="asw-stat-label">Rejected</div>
                <div className="asw-stat-value">{stats.rejected}</div>
              </div>
              <div className="asw-stat-card">
                <div className="asw-stat-label">Pending</div>
                <div className="asw-stat-value">{stats.pending}</div>
              </div>
            </div>

            {listLoading ? (
              <div className="asw-empty">
                <Spinner animation="border" variant="success" />
                <p className="mt-3 mb-0">Loading schemes…</p>
              </div>
            ) : filteredSchemes.length === 0 ? (
              <div className="asw-empty">
                <p className="mb-0">
                  {searchQuery.trim()
                    ? "No schemes match your search."
                    : "No active schemes in the database."}
                </p>
              </div>
            ) : (
              <div className="asw-table-wrap">
                <Table striped bordered hover responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Scheme Title</th>
                      <th>Last Date</th>
                      <th>Applied</th>
                      <th>Approved</th>
                      <th>Rejected</th>
                      <th>Total pending</th>
                      <th>More Info</th>
                      <th>Approved Applications</th>
                      <th>Rejected Applications</th>
                      <th>Scheme Analytics</th>
                      <th>Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSchemes.map((scheme, idx) => (
                      <tr key={scheme.Schemeid || idx}>
                        <td>{idx + 1}</td>
                        <td>
                          <strong>{scheme.Title}</strong>
                          <div className="text-muted small">ID {scheme.Schemeid}</div>
                        </td>
                        <td>
                          {scheme.Expired ? Moment(scheme.Expired).format("DD-MM-YYYY") : "—"}
                        </td>
                        <td>{scheme.Applied ?? 0}</td>
                        <td>{scheme.Approved ?? 0}</td>
                        <td>{scheme.Reject ?? 0}</td>
                        <td>
                          <Badge
                            bg={pendingCount(scheme) > 0 ? "warning" : "secondary"}
                            className="asw-badge-pending text-dark"
                          >
                            {pendingCount(scheme)}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="d-inline-flex align-items-center gap-1"
                            onClick={() => handlemoreinfo(scheme.Schemeid)}
                          >
                            <FaInfoCircle /> Info
                          </Button>
                        </td>
                        <td>
                          <Button
                            variant="outline-success"
                            size="sm"
                            className="d-inline-flex align-items-center gap-1"
                            onClick={() => handleApplications(scheme.Schemeid)}
                          >
                            <FaCheckCircle /> View
                          </Button>
                        </td>
                        <td>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="d-inline-flex align-items-center gap-1"
                            onClick={() => handleApplicationsR(scheme.Schemeid)}
                          >
                            <FaTimesCircle /> View
                          </Button>
                        </td>
                        <td>
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            className="d-inline-flex align-items-center gap-1"
                            onClick={() => handleApplicationsAnalysis(scheme)}
                          >
                            <FaChartBar /> Analysis
                          </Button>
                        </td>
                        <td>
                          <Button variant="outline-danger" size="sm" onClick={() => setDeleteTarget(scheme)}>
                            <FaTrash /> Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </>
        ) : null}
      </div>

      <Modal show={show} onHide={() => setShow(false)} backdrop="static" size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Scheme details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {morebtntry ? (
            <div className="asw-modal-detail">
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Title</span>
                <span className="asw-dt-value">{morebtntry.Title}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Description</span>
                <span className="asw-dt-value">{morebtntry.Description}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Benefits</span>
                <span className="asw-dt-value">{morebtntry.Benefits}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">How to claim</span>
                <span className="asw-dt-value">{morebtntry.How}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">More info</span>
                <span className="asw-dt-value">{morebtntry.More}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Start</span>
                <span className="asw-dt-value">
                  {morebtntry.Start ? Moment(morebtntry.Start).format("DD-MM-YYYY") : "—"}
                </span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Expires</span>
                <span className="asw-dt-value">
                  {morebtntry.Expired ? Moment(morebtntry.Expired).format("DD-MM-YYYY") : "—"}
                </span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Categories</span>
                <span className="asw-dt-value">
                  {Array.isArray(morebtntry.Category) ? morebtntry.Category.join(", ") : "—"}
                </span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Farmer types</span>
                <span className="asw-dt-value">
                  {Array.isArray(morebtntry.Farmertype) ? morebtntry.Farmertype.join(", ") : "—"}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-muted mb-0">Could not load scheme details.</p>
          )}
        </Modal.Body>
      </Modal>

      <Modal show={!!deleteTarget} onHide={() => setDeleteTarget(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete scheme?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {deleteTarget ? (
            <p className="mb-0">
              This will mark <strong>{deleteTarget.Title}</strong> as deleted. Farmers will no longer see it as active.
            </p>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => deleteTarget && performDelete(deleteTarget.Schemeid)}>
            Delete scheme
          </Button>
        </Modal.Footer>
      </Modal>

      {FullApplicationstable ? (
        <>
          <div className="asw-subview-bar">
            <Button variant="outline-secondary" className="d-inline-flex align-items-center gap-2" onClick={() => getschemedata()}>
              <FaArrowLeft /> Back to active schemes
            </Button>
          </div>
          <div className="asw-table-wrap">
          <Table striped bordered hover responsive className="mb-0">
            <thead>
              <tr>
                <th>No.</th>
                <th>Farmer's Name</th>
                <th>Farmer's Unique Id </th>
                <th>Applied date</th>
                <th> Approved date</th>
                <th> Status</th>
              </tr>
            </thead>
            <tbody>
              {(Array.isArray(Applicationsinfo) ? Applicationsinfo : []).map((Application, idx) => (
                    <tr key={`${Application.Farmerid}-${idx}`}>
                      <td>{idx + 1}</td>
                      <td>{Application.Name}</td>
                      <td>{Application.Farmerid}</td>
                      <td>
                        {Application.Applieddate
                          ? Moment(Application.Applieddate).format("DD-MM-YYYY")
                          : "—"}
                      </td>
                      <td>{Application.Reponcedate || "—"}</td>
                      <td>{Application.Status}</td>
                    </tr>
              ))}
            </tbody>
          </Table>
          </div>
        </>
      ) : null}
      {FulltableReject ? (
        <>
          <div className="asw-subview-bar">
            <Button variant="outline-secondary" className="d-inline-flex align-items-center gap-2" onClick={() => getschemedata()}>
              <FaArrowLeft /> Back to active schemes
            </Button>
          </div>
          <div className="asw-table-wrap">
          <Table striped bordered hover responsive className="mb-0">
            <thead>
              <tr>
                <th>No.</th>
                <th>Farmer's Name</th>
                <th>Farmer's Unique id</th>
                <th>Applied date</th>
                <th>Rejected date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(Array.isArray(Applicationsinfo) ? Applicationsinfo : []).map((Application, idx) => (
                    <tr key={`rej-${Application.Farmerid}-${idx}`}>
                      <td>{idx + 1}</td>
                      <td>{Application.Name}</td>
                      <td>{Application.Farmerid}</td>
                      <td>
                        {Application.Applieddate
                          ? Moment(Application.Applieddate).format("DD-MM-YYYY")
                          : "—"}
                      </td>
                      <td>{Application.Reponcedate || "—"}</td>
                      <td>{Application.Status}</td>
                    </tr>
              ))}
            </tbody>
          </Table>
          </div>
        </>
      ) : null}
      {Analysisdatatable ? (
        <>
          <div className="asw-subview-bar">
            <Button variant="outline-secondary" className="d-inline-flex align-items-center gap-2" onClick={() => getschemedata()}>
              <FaArrowLeft /> Back to active schemes
            </Button>
          </div>
          <hr />
          <h5 style={{marginTop : "5px"}}>Scheme Name :- {SchemeTitle}</h5>

          <>
            <div className="Main_admin_Schemes_Graph">
              <div className="Mainin_admin_Schemes_Graph">
          <Table striped bordered hover className="TableAllskims">
            <thead>
              <tr>
                <th>No</th>
                <th>Category</th>
                <th>Eligible Farmers</th>
                <th>Total Applications</th>
                <th>Total Approved</th>
                <th>Total Reject</th>
              </tr>
            </thead>
            <tbody>
              {Applicationsinfo.map((Application, idx) => {
                return (
                  <>
                    <tr>
                      <td>{idx + 1}</td>
                      <td>{Application.Category}</td>
                      <td>{Application.Eligible_farmers}</td>
                      <td>{Application.Applications}</td>
                      <td>{Application.Approved}</td>
                      <td>{Application.Reject}</td>
                    </tr>
                  </>
                );
              })}
            </tbody>
          </Table>
                <div>
                <h6 style={{ fontSize: "22px" }}>
                Overall Analysis of  Scheme :<b style={{ color: "green" }}>{SchemeTitle}</b>{" "}
                  </h6>
                  <Container fluid>
                    <Row>
                      <Col xs={15} style={{ margin: "auto" }}>
                        <ReactApexChart
                          className="SchemeA_C1"
                          options={options}
                          series={series}
                          type="bar"
                          height={500}
                        />
                      </Col>
                    </Row>
                  </Container>
                </div>
                <div className="Scheme_char4div">
                 <h6>Select the below  options for the analyses of the selected schemes</h6>

                  <div className="Select_Dropdown1">
                    <select onChange={(e) => handleDistric3(e)} className="form-control">
                      <option value={"0"} selected>
                        Select District
                      </option>
                      {disn.map((Districdropnew) => {
                        return (
                          <>
                            <option value={Districdropnew}>
                              {Districdropnew}
                            </option>
                          </>
                        );
                      })}
                    </select>
                  </div>
                  <br />
                  <div className="Select_Dropdown2">
                    <select onChange={(e) => handleTaluka2(e)} className="form-control">
                      <option value={"0"} selected>
                        Select Taluka
                      </option>
                      {Talukadata2.map((Talukadropnew) => {
                        return (
                          <>
                            <option value={Talukadropnew}>
                              {Talukadropnew}
                            </option>
                          </>
                        );
                      })}
                    </select>
                  </div>
                  <br />
                  <div className="Select_Dropdown3">
                    <select onChange={(e) => handleVillagename(e)} className="form-control">
                      <option value={"0"} selected>
                        Select Village
                      </option>
                      {Villagedata.map((Villagedropnew) => {
                        return (
                          <>
                            <option value={Villagedropnew}>
                              {Villagedropnew}
                            </option>
                          </>
                        );
                      })}
                    </select>
                  </div>
                  <h6 style={{ fontSize: "22px" }}>
                  Category wise highest schemes in  the {Villagename} for {Taluka2} of {districnewdata3}.
                  </h6>
                  
                  
                  <Table striped bordered hover className="TableAllskims">
                    <thead>
                      <tr>
                        <th>No</th>
                        <th>Category</th>
                        {Taluka2 === "0" && Villagename === "0" ? (
                                <th>District</th>
                              ) : Villagename === "0" ? (
                                <th>Taluka</th>
                              ) : (
                                <th>Village</th>
                              )}
                        <th>Total Applications</th>
                      </tr>
                    </thead>
                    <tbody>
                      {highApptableVillage.map((Application, idx) => {
                        return (
                          <>
                            <tr>
                              <td>{idx + 1}</td>
                              <td>{Application.Category}</td>
                              {Taluka2 === "0" && Villagename === "0" ? (
                                <td>{Application.District}</td>
                              ) : Villagename === "0" ? (
                                <td>{Application.Taluka}</td>
                              ) : (
                                <td>{Application.Village}</td>
                              )}
                              <td>{Application.Applications}</td>
                            </tr>
                          </>
                        );
                      })}
                    </tbody>
                  </Table>

                  <h6 style={{ fontSize: "22px" }}>
                  Category wise highest schemes in the selected location (Uttar Pradesh)
                  </h6>

                  <Container fluid>
                    <Row>
                      <Col xs={15} style={{ margin: "auto" }}>
                        <ReactApexChart
                          className="SchemeA_C4"
                          options={options4}
                          series={series4}
                          type="bar"
                          height={500}
                        />
                      </Col>
                    </Row>
                  </Container>
                </div>
              </div>
            </div>
          </>
        </>
      ) : null}
    </>
  );
}
