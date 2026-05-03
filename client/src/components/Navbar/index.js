import { Link, useMatch, useNavigate, useResolvedPath, useLocation } from "react-router-dom";
import React, { useContext, useState, useEffect } from "react";
import "./Navbar.css";
import { BsBookmarkStar, BsCloudRain, BsGeoAlt } from "react-icons/bs";
import { AppContext } from "../AuthenticateFarmer/Farmer_account/appContext";
import Modal from "react-bootstrap/Modal";
import { Nav, NavDropdown } from "react-bootstrap";

function parseUserIsAdmin(authRaw) {
  if (!authRaw) return false;
  try {
    const u = JSON.parse(authRaw);
    const name = String(u.Username ?? u.username ?? "").trim();
    return name === "admin";
  } catch {
    return false;
  }
}

/** Farmer hub shell provides its own chrome — hide duplicate top nav */
const FARMER_HUB_PATHS = new Set([
  "/Farmer_homepage",
  "/Myaccount",
  "/ExpertTalk",
  "/Weatherdetails",
  "/SchemesMain",
  "/schemes",
  "/Applied",
  "/Approved",
  "/Croprek",
  "/Diseasepre",
  "/yieldfinder",
  "/Notification",
]);

function GuestMoreDropdown({ pathname }) {
  const item = (to, title, Icon) => {
    const active = pathname === to;
    return (
      <NavDropdown.Item
        as={Link}
        to={to}
        className={`more-dd-item${active ? " more-dd-item--active" : ""}`}
      >
        <span className="more-dd-icon" aria-hidden>
          <Icon />
        </span>
        <span className="more-dd-title">{title}</span>
      </NavDropdown.Item>
    );
  };

  return (
    <NavDropdown
      title={
        <span className="nav-more-trigger-inner">
          More
          <span className="nav-more-chevron" aria-hidden>
            ▾
          </span>
        </span>
      }
      id="guest-nav-more-dropdown"
      className="nav-more-dd"
      menuClassName="nav-more-menu shadow"
      align="end"
      flip
    >
      <NavDropdown.Header className="more-dd-section-label">Portals</NavDropdown.Header>
      {item("/more/janki", "JANKI", BsBookmarkStar)}
      {item("/more/bhoomi", "BHOOMI", BsGeoAlt)}
      {item("/more/indra", "INDRA", BsCloudRain)}
    </NavDropdown>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = localStorage.getItem("user");
  const auth2 = localStorage.getItem("userTrader");
  const userIsAdmin = parseUserIsAdmin(auth);
  const [notifidata, setNotifidata] = useState([]);
  const { socket } = useContext(AppContext);
  const [show, setShow] = useState(false);
  const [notifyCount, setnotifyCount] = useState("");

    // socket.emit("join-notificationroom", {
    //   to: JSON.parse(auth).Farmerid,
    // });
    // socket.off("get-notification").on("get-notification", (data) => {
    //   const newone = data;
    //   console.log(newone);
    //   setNotifidata(data);
    //   console.warn(notifyCount);
    //   setnotifyCount(data.length);
    // });

    
   


  // const notifications = () => {
  //   setShow(true);
  //       socket.emit("join-notificationroom", {
  //     to: JSON.parse(auth).Farmerid,
  //   });
  //   socket.off("get-notification").on("get-notification", (data) => {
  //     const newone = data;
  //     console.log(newone);
  //     setNotifidata(data);
  //     console.warn(notifyCount);
  //     setnotifyCount(data.length);
  //   });
  // };

  const logout = () => {
    localStorage.clear();
    navigate("/sign-in");
  };

  const expertPortalActive = location.pathname.startsWith("/ExpertDashboard");

  const farmerHubActive =
    auth &&
    !userIsAdmin &&
    !auth2 &&
    FARMER_HUB_PATHS.has(location.pathname);

  if (expertPortalActive || farmerHubActive) {
    return null;
  }

  return (
    <>
      <Nav
        className={`navbar fixed-top navbar-expand-lg navbar-light bg-light${userIsAdmin ? " nav-admin" : ""}`}
        id="nav"
      >
        <div className="container-fluid">
          <Link to="/Farmer_homepage" className="site-title">
            <img
              src={`${process.env.PUBLIC_URL}/logopng.png`}
              alt="AgroIndia"
              className="mainlogo1"
            />
            <span style={{ color: "#228944" }}>Agro</span>India
          </Link>
          {!userIsAdmin ? (
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarSupportedContent"
              aria-controls="navbarSupportedContent"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
          ) : null}

          {auth2 ? (
            <ul>
              <CustomLink to="/Genratebill"> Genrate bill</CustomLink>
              <CustomLink onClick={logout} to="/sign-in">
                {" "}
                Logout
              </CustomLink>
            </ul>
          ) : (
            <>
              {auth ? (
                userIsAdmin ? (
                  <div className="nav-admin-links" id="navbarSupportedContent">
                    <ul className="navbar-nav nav-admin-menu mb-2 mb-lg-0 flex-row flex-wrap">
                      <CustomLink to="/findfarmer">Home</CustomLink>
                      <CustomLink to="/Dashboard">Dashboard</CustomLink>
                      <CustomLink to="/Apmc">APMC</CustomLink>
                      <CustomLink to="/Yield_analysis">Yield Analysis</CustomLink>
                      <CustomLink to="/Soilanalysis">Soil Analysis</CustomLink>
                      <CustomLink to="/Irrigationanalysis">Irrigation Analysis</CustomLink>
                      <CustomLink to="/findfarmer">Find Farmer</CustomLink>
                      <CustomLink to="/AdminSchemesMain">Scheme </CustomLink>
                      <CustomLink onClick={logout} to="/sign-in">
                        Logout
                      </CustomLink>
                    </ul>
                  </div>
                ) : (
                  <div>
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                      <CustomLink to="/Myaccount">My Account</CustomLink>
                      <CustomLink to="/ExpertTalk">Expert Talk</CustomLink>
                      <CustomLink to="/Weatherdetails">Weather Details</CustomLink>
                      <CustomLink to="/SchemesMain">Schemes</CustomLink>
                      <NavDropdown title="Smart Farming" id="basic-nav-dropdown">
                        <NavDropdown.Item>
                          <CustomLink to="/Croprek">Crop Recomendation </CustomLink>
                        </NavDropdown.Item>
                        <NavDropdown.Item>
                          <CustomLink to="/Diseasepre">Disease Prediction</CustomLink>
                        </NavDropdown.Item>
                        <NavDropdown.Item>
                          <CustomLink to="/yieldfinder">Yield Finder</CustomLink>
                        </NavDropdown.Item>
                      </NavDropdown>
                      <CustomLink onClick={logout} to="/sign-in">
                        Logout
                      </CustomLink>
                    </ul>
                  </div>
                )
              ) : (
                <ul>
                  <CustomLink to="/sign-up">Farmer Registration</CustomLink>
                  <CustomLink to="/Expertregistration"> Expert Registration</CustomLink>
                  <CustomLink to="/sign-in">Farmer Login</CustomLink>
                  <CustomLink to="/adminlogin">Admin Login</CustomLink>
                  <CustomLink to="/traderlogin">Trader Login</CustomLink>
                  <GuestMoreDropdown pathname={location.pathname} />
                </ul>
              )}
            </>
          )}
        </div>
      </Nav>

      {show ? (
        <div>
          <Modal
            animation={false}
            show={show}
            onHide={() => setShow(false)}
            id="notifiModel"
          >
            <Modal.Header closeButton>
              <Modal.Title>Notifications</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {notifidata.map((dataa, idx) => {
                return (
                  <>
                    <h4>
                      {idx + 1}
                      {dataa.content}
                    </h4>
                  </>
                );
              })}
            </Modal.Body>
            <Modal.Footer></Modal.Footer>
          </Modal>
        </div>
      ) : null}
    </>
  );
}

function CustomLink({ to, children, ...props }) {
  const resolvedPath = useResolvedPath(to);
  const isActive = useMatch({ path: resolvedPath.pathname, end: true });

  return (
    <>
      <li className={isActive ? "active" : ""}>
        <Link to={to} {...props}>
          {children}
        </Link>
      </li>
    </>
  );
}
