import { API_BASE } from "../../config/apiBase";
import React from "react";
import { useContext } from "react";
import { useEffect, useState, useMemo } from "react";
import Table from "react-bootstrap/Table";
import Modal from "react-bootstrap/Modal";
import Moment from "moment";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
import { AppContext } from "../AuthenticateFarmer/Farmer_account/appContext";
import "./AdminSchemesWorkspace.css";
import { FaSearch, FaSync, FaInfoCircle, FaArrowLeft } from "react-icons/fa";
// import { AppContext } from "./appContext";

export default function AdminAppliedSchemes() {
  const [schemedata, setschemedata] = useState([]);
  const [Schemeid, setSchemeid] = useState();
  const [Applicationsinfo, setApplicationsinfo] = useState([]);
  const [Applieddatatable, setApplieddatatable] = useState(false);
  const [FullApplicationstable, setFullApplicationstable] = useState(false);
  const [morebtntry, setmorebtntry] = useState();
  const [farmermorebtntry, setfarmermorebtntry] = useState();
  const [show, setShow] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [listLoading, setListLoading] = useState(true);
  const [show2, setShow2] = useState(false);
  const auth = localStorage.getItem("user");
  const [message, setMessage] = useState("");
  const { socket } = useContext(AppContext);
  
  // const { socket} = useContext(AppContext);

  useEffect(() => {
    getschemedata();
    try {
      const u = auth ? JSON.parse(auth) : null;
      if (u) console.log(u.Farmertype, u.Category);
    } catch {
      /* ignore */
    }
  }, []);

  function getschemedata() {
    setListLoading(true);
    fetch(`${API_BASE}/scheme/appliedschemes`, {
      method: "GET",
      crossDomain: true,
    })
      .then((response) => response.json())
      .then((data) => {
        setschemedata(Array.isArray(data) ? data : []);
        setApplieddatatable(true);
        setFullApplicationstable(false);
      })
      .catch(() => setschemedata([]))
      .finally(() => setListLoading(false));
  }

  function handlemoreinfo(Schemeid) {
    fetch(`${API_BASE}/scheme/schemeinfo/${Schemeid}`, {
      method: "GET",
    })
      .then((response) => response.json())
      .then((data) => {
        console.warn(data);
        console.warn(Schemeid);
        setmorebtntry(data);
        setShow(true);
      });
  }
  function handleFarmerinfo(Application) {
    fetch(`${API_BASE}/admin/farmerinformation/${Application.Farmerid}`, {
      method: "GET",
    })
      .then((response) => response.json())
      .then((data) => {
        console.warn(data);
        console.warn(Schemeid);
        setfarmermorebtntry(data);
        setShow2(true);
      });
  }
  function handleApplications(Schemeid) {
    fetch(`${API_BASE}/scheme/applicationsofscheme/${Schemeid}`, {
      method: "GET",
    })
      .then((response) => response.json())
      .then((data) => {
        setApplicationsinfo(Array.isArray(data) ? data : []);
        setFullApplicationstable(true);
        setApplieddatatable(false);
        setSchemeid(Schemeid);
      });
  }
  function handleApprove(Application) {
    fetch(
      `${API_BASE}/scheme/approve/${Schemeid}/${Application.Farmerid}`,
      {
        method: "POST",
      }
    )
      .then((response) => response.json())
      .then((data) => {
        console.warn(data);
        console.warn(Application);
        // alert("Approved");
        setMessage("Approved");
        handleApplications(Schemeid)

        socket?.emit("send-notification", {
          content: "Your scheme application was approved.",
          to: Application.Farmerid,
        });


      });
  }
  function handleReject(Application) {
    fetch(
      `${API_BASE}/scheme/reject/${Schemeid}/${Application.Farmerid}`,
      {
        method: "GET",
      }
    )
      .then((response) => response.json())
      .then((data) => {
        console.warn(data);
        handleApplications(Schemeid)
        // alert("Rejected");
        // handleApplications();
        socket?.emit("send-notification", {
          content: "Your scheme application was rejected.",
          to: Application.Farmerid,
        });
      });
  }

  const filteredPending = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return schemedata;
    return schemedata.filter((s) =>
      String(s.Title || "")
        .toLowerCase()
        .includes(q)
    );
  }, [schemedata, searchQuery]);

  const pendingNum = (s) => {
    const a = Number(s.Applied) || 0;
    const ap = Number(s.Approved) || 0;
    const r = Number(s.Reject) || 0;
    return Math.max(0, a - ap - r);
  };

  return (
    <>
      {Applieddatatable ? (
        <>
          <div className="asw-toolbar">
            <div className="asw-toolbar-field">
              <label htmlFor="pend-search">Search schemes</label>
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
                  id="pend-search"
                  className="asw-search"
                  style={{ paddingLeft: 36 }}
                  placeholder="Filter by title…"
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
                <FaSync /> Refresh
              </button>
            </div>
          </div>
          {listLoading ? (
            <div className="asw-empty">Loading pending schemes…</div>
          ) : (
            <div className="asw-table-wrap">
              <Table striped bordered hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Scheme Title</th>
                    <th>Last Date</th>
                    <th>Total pending</th>
                    <th>More Info</th>
                    <th>Applications</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPending.map((scheme, idx) => (
                    <tr key={scheme.Schemeid || idx}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{scheme.Title}</strong>
                        <div className="text-muted small">{scheme.Schemeid}</div>
                      </td>
                      <td>
                        {scheme.Expired ? Moment(scheme.Expired).format("DD-MM-YYYY") : "—"}
                      </td>
                      <td>
                        <Badge bg={pendingNum(scheme) > 0 ? "warning" : "secondary"} className="text-dark">
                          {pendingNum(scheme)}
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
                          onClick={() => handleApplications(scheme.Schemeid)}
                        >
                          Open queue
                        </Button>
                      </td>
                      <td>{scheme.Status}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </>
      ) : null}

      <Modal show={show} onHide={() => setShow(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>{morebtntry?.Title || "Scheme"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {morebtntry ? (
            <div className="asw-modal-detail">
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
          ) : null}
        </Modal.Body>
      </Modal>

      {FullApplicationstable ? (
        <>
          <div className="asw-subview-bar">
            <Button variant="outline-secondary" className="d-inline-flex align-items-center gap-2" onClick={() => getschemedata()}>
              <FaArrowLeft /> Back to scheme list
            </Button>
            {message ? <Badge bg="success">{message}</Badge> : null}
          </div>
          <div className="asw-table-wrap">
          <Table striped bordered hover responsive className="mb-0">
            <thead>
              <tr>
                <th>No.</th>
                <th>Farmer name</th>
                <th>Farmer ID</th>
                <th>Apply date</th>
                <th>Status</th>
                <th>Farmer</th>
                <th>Approve</th>
                <th>Reject</th>
              </tr>
            </thead>
            <tbody>
              {(Array.isArray(Applicationsinfo) ? Applicationsinfo : []).map((Application, idx) => (
                    <tr key={`${Application.Farmerid}-${idx}`}>
                      <td>{idx + 1}</td>
                      <td>{Application.Name}</td>
                      <td className="small text-muted">{Application.Farmerid}</td>
                      <td>
                        {Application.Applieddate
                          ? Moment(Application.Applieddate).format("DD-MM-YYYY")
                          : "—"}
                      </td>
                      <td>
                        <Badge bg="secondary">{Application.Status}</Badge>
                      </td>
                      <td>
                        <Button variant="outline-primary" size="sm" onClick={() => handleFarmerinfo(Application)}>
                          Profile
                        </Button>
                      </td>
                      <td>
                        <Button variant="success" size="sm" onClick={() => handleApprove(Application)}>
                          Approve
                        </Button>
                      </td>
                      <td>
                        <Button variant="outline-danger" size="sm" onClick={() => handleReject(Application)}>
                          Reject
                        </Button>
                      </td>
                    </tr>
              ))}
            </tbody>
          </Table>
          </div>
        </>
      ) : null}

      <Modal show={show2} onHide={() => setShow2(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Farmer details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {farmermorebtntry ? (
            <div className="asw-modal-detail">
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">ID</span>
                <span className="asw-dt-value">{farmermorebtntry._id}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Name</span>
                <span className="asw-dt-value">{farmermorebtntry.Name}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Gender</span>
                <span className="asw-dt-value">{farmermorebtntry.Gender}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Category</span>
                <span className="asw-dt-value">{farmermorebtntry.Category}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Qualification</span>
                <span className="asw-dt-value">{farmermorebtntry.Qualification}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Aadhaar</span>
                <span className="asw-dt-value">{farmermorebtntry.Adharnum}</span>
              </div>
              <div className="asw-modal-detail-row">
                <span className="asw-dt-label">Ration card</span>
                <span className="asw-dt-value">{farmermorebtntry.Rationcardcategory}</span>
              </div>
            </div>
          ) : (
            <p className="text-muted mb-0">No farmer loaded.</p>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}
