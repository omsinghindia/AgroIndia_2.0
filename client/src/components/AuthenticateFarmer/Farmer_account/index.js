import { API_BASE } from "../../../config/apiBase";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";
import Modal from "react-bootstrap/Modal";
import Moment from "moment";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
import { BsCheckCircleFill } from "react-icons/bs";
import { AiOutlineCopy } from "react-icons/ai";
import {
  FaCameraRetro,
  FaUserCircle,
  FaComments,
  FaFileInvoiceDollar,
  FaChartLine,
  FaTractor,
} from "react-icons/fa";
import copy from "copy-to-clipboard";
import { Form, Card, Table } from "react-bootstrap";
import Select from "react-select";
import ProfilePhotoModal from "./ProfilePhotoModal";

const options = [
  { value: "Rice", label: "Rice" },
  { value: "Maize", label: "Maize" },
  { value: "Kidneybeans", label: "Kidneybeans" },
  { value: "Pigeonpeas", label: "Pigeonpeas" },
  { value: "Mothbeans", label: "Mothbeans" },
];

function parseFarmerUser() {
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function InfoRow({ label, value }) {
  return (
    <div className="fa-info-row">
      <span className="fa-info-label">{label}</span>
      <span className="fa-info-value">{value != null && value !== "" ? value : "—"}</span>
    </div>
  );
}

function Myaccount() {
  const navigate = useNavigate();
  const user = parseFarmerUser();

  const [farmdata, setFarmdata] = useState([]);
  const [farmdrop, setFarmdrop] = useState([]);
  const [Soil_type, setSoil_type] = useState("");
  const [Season, setSeason] = useState("");
  const [Sow_date, setSow_date] = useState("");
  const [Harvest_date, setHarvest_date] = useState("");
  const [Production, setProduction] = useState("");
  const [UPIN, setUPIN] = useState("");
  const [Farmerid, setFarmerid] = useState("");
  const [Name, setName] = useState("");
  const [UPINinfo, setUPINinfo] = useState("");
  const [Irigation_sources_used, setIrigation_sources_used] = useState("");
  const auth = localStorage.getItem("user");
  const [Yielddata, setYielddata] = useState([]);
  const [Crop, setCrop] = useState([]);
  const [Cropproduction, setCropproduction] = useState([]);
  const [Ratio, setRatio] = useState([]);
  const [values, setValues] = useState([]);
  const [show, setShow] = useState(false);
  const [Pro, setPro] = useState([]);
  const [valuespro, setValuespro] = useState([]);
  const [Billhistorydata, setBillhistorydata] = useState([]);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState(() => {
    const u = parseFarmerUser();
    if (!u?.Farmerid) return "/Profileimage.svg";
    return (
      localStorage.getItem(`growfarm_farmer_avatar_${u.Farmerid}`) ||
      "/Profileimage.svg"
    );
  });

  const handleChangecrop = (selectedOption) => {
    setCrop(selectedOption);
    setCropproduction(selectedOption);
  };

  const handleChangeRatio = (event, index) => {
    const updatedValues = [...values];
    updatedValues[index] = event.target.value;
    setValues(updatedValues);
    setRatio(updatedValues);
  };

  const handleChangeProduction = (event, index) => {
    const updatedValuespro = [...valuespro];
    updatedValuespro[index] = event.target.value;
    setValuespro(updatedValuespro);
    setPro(updatedValuespro);
  };

  useEffect(() => {
    if (!user?.Adharnum) return;
    getschemedata();
    getApmcbilldata();
  }, [user?.Adharnum, user?.Farmerid]);

  function getschemedata() {
    if (!user?.Adharnum) return;
    fetch(`${API_BASE}/farm/farminfo/${user.Adharnum}`, {
      method: "GET",
      crossDomain: true,
    })
      .then((response) => response.json())
      .then((data) => {
        setFarmdata(data);
        setFarmdrop(data);
      });
  }

  function getApmcbilldata() {
    if (!user?.Farmerid) return;
    fetch(`${API_BASE}/farmer/bills_farmers/${user.Farmerid}`, {
      method: "GET",
      crossDomain: true,
    })
      .then((response) => response.json())
      .then((data) => {
        setBillhistorydata(data);
      });
  }

  function getYielddata() {
    fetch(`${API_BASE}/cropdata/crophistory/${UPINinfo}`, {
      method: "GET",
      crossDomain: true,
    })
      .then((response) => response.json())
      .then((data) => {
        setYielddata(data);
      });
  }

  function AddnewCrop() {
    if (user) {
      setFarmerid(user.Farmerid);
      setName(user.Name);
    }
    setShow(true);
  }

  const copyToClipboard = () => {
    if (!user?.Farmerid) return;
    copy(String(user.Farmerid));
    alert(`Copied farmer ID: ${user.Farmerid}`);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await fetch(`${API_BASE}/cropdata/crophistoryform`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          UPIN,
          Farmerid,
          Name,
          Crop,
          Ratio,
          Pro,
          Soil_type,
          Season,
          Sow_date,
          Harvest_date,
          Irigation_sources_used,
        }),
      });
    } catch (error) {
      console.error(error);
    }
  };

  if (!auth || !user) {
    return (
      <div className="fa-login-required">
        <h2>Login required</h2>
        <p className="text-muted">Sign in as a farmer to view your account.</p>
        <Button variant="success" onClick={() => navigate("/sign-in")}>
          Go to login
        </Button>
      </div>
    );
  }

  const dob =
    user.Dateofbirth != null
      ? Moment(user.Dateofbirth).format("DD-MM-YYYY")
      : "—";

  return (
    <>
      <ProfilePhotoModal
        show={photoModalOpen}
        onHide={() => setPhotoModalOpen(false)}
        farmerId={user.Farmerid}
        onSaved={(url) => setAvatarSrc(url)}
      />

      <div className="fa-page fa-page--full">
        <div className="fa-main">
          <header className="fa-profile-hero">
            <div className="fa-profile-hero-bg" aria-hidden />
            <div className="fa-profile-hero-inner">
              <button
                type="button"
                className="fa-avatar-wrap"
                onClick={() => setPhotoModalOpen(true)}
                title="Change profile photo — camera or upload"
              >
                <img className="fa-avatar-img" src={avatarSrc} alt="" />
                <span className="fa-avatar-badge">
                  <FaCameraRetro />
                </span>
              </button>
              <div className="fa-profile-titles">
                <h1 className="fa-profile-name">{user.Name}</h1>
                <div className="fa-profile-id-row">
                  <code className="fa-farmer-id">{user.Farmerid}</code>
                  <Button
                    variant="outline-light"
                    size="sm"
                    className="fa-copy-btn"
                    onClick={copyToClipboard}
                  >
                    <AiOutlineCopy /> Copy ID
                  </Button>
                </div>
                <div className="fa-chip-row">
                  <span className="fa-chip">
                    <FaTractor /> {user.Farmertype || "—"}
                  </span>
                  <span className="fa-chip">{user.Category || "—"}</span>
                  <span className="fa-chip">{user.Gender || "—"}</span>
                </div>
              </div>
            </div>
          </header>

          <div className="fa-stats-grid">
            <div className="fa-stat-card">
              <span className="fa-stat-value">{farmdata.length}</span>
              <span className="fa-stat-label">Registered farms</span>
            </div>
            <div className="fa-stat-card">
              <span className="fa-stat-value">{Billhistorydata.length}</span>
              <span className="fa-stat-label">APMC bills</span>
            </div>
            <div className="fa-stat-card">
              <span className="fa-stat-value">{user.Pincode || "—"}</span>
              <span className="fa-stat-label">Area pincode</span>
            </div>
          </div>

          <div className="fa-detail-grid">
            <Card className="fa-card fa-card-identity">
              <Card.Body>
                <h3 className="fa-card-title">
                  <FaUserCircle /> Identity &amp; profile
                </h3>
                <div className="fa-info-grid">
                  <InfoRow label="Farmer type" value={user.Farmertype} />
                  <InfoRow label="Category" value={user.Category} />
                  <InfoRow label="Gender" value={user.Gender} />
                  <InfoRow label="Date of birth" value={dob} />
                  <InfoRow label="Qualification" value={user.Qualification} />
                  <InfoRow
                    label="Physical disability"
                    value={user.Physical_handicap}
                  />
                  <InfoRow
                    label="Ration card category"
                    value={user.Rationcardcategory}
                  />
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="fa-tabs-shell">
            <Tabs
              defaultActiveKey="profile"
              id="farmer-account-tabs"
              className="fa-tabs mb-3"
            >
              <Tab
                eventKey="profile"
                title={
                  <span className="fa-tab-label">
                    <FaComments /> Communication &amp; bank
                  </span>
                }
              >
                <Card className="fa-card fa-tab-card">
                  <Card.Body>
                    <h3 className="fa-section-title">Communication</h3>
                    <div className="fa-comm-grid">
                      <div className="fa-comm-item">
                        <span className="fa-comm-label">Email</span>
                        <div className="fa-comm-value">
                          {user.Email || "—"}
                          <Badge bg="success" className="ms-2">
                            Verified <BsCheckCircleFill className="ms-1" />
                          </Badge>
                        </div>
                      </div>
                      <div className="fa-comm-item">
                        <span className="fa-comm-label">Mobile</span>
                        <div className="fa-comm-value">
                          {user.Mobilenum ?? "—"}
                          <Badge bg="success" className="ms-2">
                            Verified <BsCheckCircleFill className="ms-1" />
                          </Badge>
                        </div>
                      </div>
                      <div className="fa-comm-item">
                        <span className="fa-comm-label">Pincode</span>
                        <div className="fa-comm-value">{user.Pincode ?? "—"}</div>
                      </div>
                      <div className="fa-comm-item fa-comm-full">
                        <span className="fa-comm-label">Address</span>
                        <div className="fa-comm-value">
                          {[user.Village, user.Taluka, user.State]
                            .filter(Boolean)
                            .join(", ") || "—"}
                        </div>
                      </div>
                    </div>

                    <h3 className="fa-section-title mt-4">Bank details</h3>
                    <div className="fa-info-grid">
                      <InfoRow label="Bank name" value={user.Bankname} />
                      <InfoRow label="IFSC code" value={user.IFSC} />
                      <InfoRow label="Account number" value={user.Accountnum} />
                    </div>
                  </Card.Body>
                </Card>
              </Tab>

              <Tab
                eventKey="home"
                title={
                  <span className="fa-tab-label">
                    <FaTractor /> Farm information
                  </span>
                }
              >
                <div className="fa-farm-list">
                  {farmdata.length === 0 ? (
                    <Card className="fa-card fa-empty-card">
                      <Card.Body>
                        No farm records linked yet. Complete registration or
                        contact support if this looks wrong.
                      </Card.Body>
                    </Card>
                  ) : (
                    farmdata.map((farm, idx) => (
                      <Card key={farm.UPIN || idx} className="fa-card fa-farm-card">
                        <Card.Body>
                          <div className="fa-farm-card-head">
                            <h3>
                              Farm {idx + 1}
                              <span className="text-muted">
                                {" "}
                                · {farm.Farmname}
                              </span>
                            </h3>
                            <Badge bg="secondary">UPIN {farm.UPIN}</Badge>
                          </div>
                          <div className="fa-farm-sections">
                            <section>
                              <h4>Location</h4>
                              <div className="fa-info-grid fa-info-grid-tight">
                                <InfoRow label="State" value={farm.State || "Uttar Pradesh"} />
                                <InfoRow label="District" value={farm.District} />
                                <InfoRow label="Taluka" value={farm.Taluka} />
                                <InfoRow label="Village" value={farm.Village} />
                              </div>
                            </section>
                            <section>
                              <h4>Land information</h4>
                              <div className="fa-info-grid fa-info-grid-tight">
                                <InfoRow label="Survey number" value={farm.Surveynumber} />
                                <InfoRow label="Old survey no." value={farm.Oldsurveynumber} />
                                <InfoRow label="Khata no." value={farm.Khatanum} />
                              </div>
                            </section>
                            <section>
                              <h4>Land area</h4>
                              <div className="fa-info-grid fa-info-grid-tight">
                                <InfoRow
                                  label="Total (Ha.Are.SqM)"
                                  value={`${farm.Hectare}.${farm.Are}.${farm.Square_meters}`}
                                />
                                <InfoRow label="Land use" value={farm.Landusefor} />
                                <InfoRow
                                  label="Assessment (₹)"
                                  value={farm.Totalassessmentrs}
                                />
                              </div>
                            </section>
                            <section>
                              <h4>Ownership</h4>
                              <ul className="fa-list-plain">
                                {(farm.Ownership_Details || []).map((o, i) => (
                                  <li key={i}>
                                    {i + 1}. {o.Farmername}
                                  </li>
                                ))}
                              </ul>
                            </section>
                            <section>
                              <h4>Other rights</h4>
                              <ul className="fa-list-plain">
                                {(farm.OtherRightsDetails || []).map((t, i) => (
                                  <li key={i}>
                                    {i + 1}. {t}
                                  </li>
                                ))}
                              </ul>
                            </section>
                          </div>
                        </Card.Body>
                      </Card>
                    ))
                  )}
                </div>
              </Tab>

              <Tab
                eventKey="Yieldinfo"
                title={
                  <span className="fa-tab-label">
                    <FaChartLine /> Yield information
                  </span>
                }
              >
                <Card className="fa-card fa-tab-card">
                  <Card.Body>
                    <div className="fa-yield-toolbar d-flex flex-wrap gap-2 align-items-end">
                      <Form.Group className="fa-form-group">
                        <Form.Label>Select farm (UPIN)</Form.Label>
                        <Form.Select
                          value={UPINinfo}
                          onChange={(e) => setUPINinfo(e.target.value)}
                        >
                          <option value="">Select farm</option>
                          {farmdrop.map((f) => (
                            <option key={f.UPIN} value={f.UPIN}>
                              {f.Farmname} ({f.UPIN})
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                      <Button variant="success" type="button" onClick={getYielddata}>
                        Load history
                      </Button>
                      <Button variant="outline-primary" type="button" onClick={AddnewCrop}>
                        Add crop details
                      </Button>
                    </div>

                    {Yielddata.length === 0 ? (
                      <p className="text-muted mt-3 mb-0">
                        Choose a farm and tap &quot;Load history&quot; to see yield records.
                      </p>
                    ) : (
                      <Table striped bordered hover responsive className="fa-table mt-3">
                        <thead>
                          <tr>
                            <th>No.</th>
                            <th>Crop</th>
                            <th>Production</th>
                            <th>Ratio</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Yielddata.map((newdata, idx) => (
                            <React.Fragment key={idx}>
                              {(newdata.Crop || []).map((newdataa, j) => (
                                <tr key={`${idx}-${j}`}>
                                  <td>{j + 1}</td>
                                  <td>{newdataa.value}</td>
                                  <td>{newdata.Production}</td>
                                  <td>{newdata.Ratio}</td>
                                </tr>
                              ))}
                            </React.Fragment>
                          ))}
                        </tbody>
                      </Table>
                    )}

                    {show ? (
                      <Modal
                        show={show}
                        backdrop="static"
                        keyboard={true}
                        size="xl"
                        onHide={() => setShow(false)}
                        dialogClassName="modal-90w"
                      >
                        <Modal.Header closeButton>
                          <Modal.Title>Add crop</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                          <form onSubmit={handleSubmit}>
                            <Form.Group className="mb-3">
                              <Form.Label>Select farm</Form.Label>
                              <Form.Select
                                value={UPIN}
                                onChange={(e) => setUPIN(e.target.value)}
                              >
                                <option value="">Select farm</option>
                                {farmdrop.map((farmdropnew) => (
                                  <option key={farmdropnew.UPIN} value={farmdropnew.UPIN}>
                                    {farmdropnew.Farmname}
                                  </option>
                                ))}
                              </Form.Select>
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label>Crop</Form.Label>
                              <Select
                                isMulti
                                value={Crop}
                                onChange={handleChangecrop}
                                options={options}
                              />
                            </Form.Group>
                            <Form.Label>Ratio per crop</Form.Label>
                            {Crop.map((value, index) => (
                              <input
                                key={index}
                                type="text"
                                className="form-control_Crop mb-2"
                                name={`value${index}`}
                                placeholder={value.value}
                                onChange={(event) => handleChangeRatio(event, index)}
                              />
                            ))}
                            <Form.Label>Production per crop</Form.Label>
                            {Cropproduction.map((value, index) => (
                              <input
                                key={index}
                                type="text"
                                className="form-control_Crop mb-2"
                                name={`pro${index}`}
                                placeholder={value.value}
                                onChange={(event) =>
                                  handleChangeProduction(event, index)
                                }
                              />
                            ))}
                            <Form.Group className="mb-3">
                              <Form.Label>Soil type</Form.Label>
                              <Form.Control
                                onChange={(e) => setSoil_type(e.target.value)}
                              />
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label>Season</Form.Label>
                              <Form.Control
                                onChange={(e) => setSeason(e.target.value)}
                              />
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label>Sow date</Form.Label>
                              <Form.Control
                                type="date"
                                onChange={(e) => setSow_date(e.target.value)}
                              />
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label>Harvest date</Form.Label>
                              <Form.Control
                                type="date"
                                onChange={(e) => setHarvest_date(e.target.value)}
                              />
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label>Production</Form.Label>
                              <Form.Control
                                type="number"
                                onChange={(e) => setProduction(e.target.value)}
                              />
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label>Irrigation sources used</Form.Label>
                              <Form.Control
                                onChange={(e) =>
                                  setIrigation_sources_used(e.target.value)
                                }
                              />
                            </Form.Group>
                            <Button type="submit" variant="primary">
                              Submit
                            </Button>
                          </form>
                        </Modal.Body>
                      </Modal>
                    ) : null}
                  </Card.Body>
                </Card>
              </Tab>

              <Tab
                eventKey="Apmc bill"
                title={
                  <span className="fa-tab-label">
                    <FaFileInvoiceDollar /> APMC bills
                  </span>
                }
              >
                <Card className="fa-card fa-tab-card">
                  <Card.Body>
                    {Billhistorydata.length === 0 ? (
                      <p className="text-muted mb-0">
                        No APMC bill history yet. Bills appear here after trades are
                        recorded.
                      </p>
                    ) : (
                      <Table striped bordered hover responsive className="fa-table">
                        <thead>
                          <tr>
                            <th>No.</th>
                            <th>Trade name</th>
                            <th>Crop</th>
                            <th>Bill date</th>
                            <th>Bags</th>
                            <th>Rate</th>
                            <th>Other charges</th>
                            <th>Bill amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Billhistorydata.map((newdata, idx) => (
                            <tr key={idx}>
                              <td>{idx + 1}</td>
                              <td>{newdata.Trade_name}</td>
                              <td>{newdata.Crop}</td>
                              <td>
                                {Moment(newdata.Bill_date).format("DD-MM-YYYY")}
                              </td>
                              <td>{newdata.Bags}</td>
                              <td>{newdata.Rate}</td>
                              <td>{newdata.Bill_Amount - newdata.Amount}</td>
                              <td>{newdata.Bill_Amount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                </Card>
              </Tab>
            </Tabs>
          </div>
        </div>
      </div>
    </>
  );
}

export default Myaccount;
