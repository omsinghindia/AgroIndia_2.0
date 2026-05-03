import { API_BASE } from "../../config/apiBase";
import React, { Component } from "react";
import { sha256 } from "js-sha256";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { jsPDF } from "jspdf";
import "./signup.css";
import UTTAR_PRADESH_DISTRICTS from "../../constants/uttarPradeshDistricts";

export default class SignUp extends Component {
  constructor(props) {
    super(props);
    this.state = {
      Districtdata: [],
      Talukadata: [],
      Name: "",
      Lastname: "",
      Mobilenum: "",
      Adharnum: "",
      Email: "",
      Password: "",
      Gender: "",
      Category: "",
      Physical_handicap: "",
      Qualification: "",
      Dateofbirth: "",
      Rationcardcategory: "",
      Rationcardnum: "",
      State: "Uttar Pradesh",
      District: "",
      Districtsdata: "",
      Taluka: "",
      Village: "",
      Address: "",
      Contract_Farming : "",
      Pincode : "",
      Bankname: "",
      IFSC: "",
      Accountnum: "",
      Confirmpass: "",
      alertbox2: false,
      alertbox2Adhar: false,
      alertbox3: false,
      alertbox4: false,
      signupSubmitting: false,
      registrationStep: 1,
      maxRegistrationStep: 1,
      registrationSuccess: null,
    };

    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleDistrict = this.handleDistrict.bind(this);
    this.registrationNextStep = this.registrationNextStep.bind(this);
    this.registrationPrevStep = this.registrationPrevStep.bind(this);
    this.registrationGoToStep = this.registrationGoToStep.bind(this);
    this.closeRegistrationSuccessModal = this.closeRegistrationSuccessModal.bind(
      this
    );
    this.downloadRegistrationTxt = this.downloadRegistrationTxt.bind(this);
    this.downloadRegistrationPdf = this.downloadRegistrationPdf.bind(this);
    this.copyFarmerId = this.copyFarmerId.bind(this);
  }

  closeRegistrationSuccessModal() {
    this.setState({ registrationSuccess: null });
  }

  copyFarmerId() {
    const id = this.state.registrationSuccess?.Farmerid;
    if (!id) return;
    const s = String(id);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(
        () => alert("Farmer ID copied to clipboard."),
        () => alert(s)
      );
    } else {
      alert(s);
    }
  }

  downloadRegistrationTxt() {
    const s = this.state.registrationSuccess;
    if (!s) return;
    const lines = [
      "AgroIndia — Farmer registration summary",
      "=====================================",
      `Farmer ID: ${s.Farmerid}`,
      `Name: ${s.Name || "—"}`,
      `Mobile: ${s.Mobilenum || "—"}`,
      `Email: ${s.Email || "—"}`,
      `Aadhaar: ${s.Adharnum || "—"}`,
      `State: ${s.State || "—"}`,
      `District: ${s.District || "—"}`,
      `Taluka: ${s.Taluka || "—"}`,
      `Village: ${s.Village || "—"}`,
      `Pincode: ${s.Pincode || "—"}`,
      `Address: ${s.Address || "—"}`,
      `Bank: ${s.Bankname || "—"}`,
      `IFSC: ${s.IFSC || "—"}`,
      `Account: ${s.Accountnum != null ? s.Accountnum : "—"}`,
      "",
      "Keep your Farmer ID safe for login and scheme applications.",
    ];
    const blob = new Blob([lines.join("\r\n")], {
      type: "text/plain;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `AgroIndia-Farmer-${s.Farmerid}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  downloadRegistrationPdf() {
    const s = this.state.registrationSuccess;
    if (!s) return;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    let y = 18;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(20, 83, 45);
    doc.text("AgroIndia — Registration complete", 14, y);
    y += 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    const rows = [
      ["Farmer ID", String(s.Farmerid)],
      ["Full name", s.Name || "—"],
      ["Mobile", s.Mobilenum || "—"],
      ["Email", s.Email || "—"],
      ["Aadhaar", s.Adharnum || "—"],
      ["State", s.State || "—"],
      ["District", s.District || "—"],
      ["Taluka", s.Taluka || "—"],
      ["Village", s.Village || "—"],
      ["Pincode", s.Pincode || "—"],
      ["Address", s.Address || "—"],
      ["Bank", s.Bankname || "—"],
      ["IFSC", s.IFSC || "—"],
      ["Account", s.Accountnum != null ? String(s.Accountnum) : "—"],
    ];
    rows.forEach(([k, v]) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${k}:`, 14, y);
      doc.setFont("helvetica", "normal");
      doc.text(String(v), 56, y);
      y += 8;
      if (y > 270) {
        doc.addPage();
        y = 18;
      }
    });
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text(
      "Save this document. Sign in with your Farmer ID (or mobile) and password.",
      14,
      y,
      { maxWidth: 180 }
    );
    doc.save(`AgroIndia-Farmer-${s.Farmerid}.pdf`);
  }

  handleSubmit(e) {
    e.preventDefault();
    if (this.state.registrationStep < 4) {
      this.registrationNextStep();
      return;
    }

    const mob = String(this.state.Mobilenum || "").replace(/\D/g, "");
    const adhar = String(this.state.Adharnum || "").replace(/\D/g, "");
    if (mob.length !== 10) {
      this.setState({ alertbox2: true });
      return;
    }
    if (adhar.length !== 12) {
      this.setState({ alertbox2Adhar: true });
      return;
    }

    if (this.state.Password === this.state.Confirmpass) {
      if (
        this.state.Password.match(
          `^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{7,15}$`
        )
      ) {
          this.setState({
            alertbox4: false,
          });
          const Password = sha256(this.state.Password);
          const Confirmpass = sha256(this.state.Confirmpass);
          const {
            Name,
            Lastname,
            Mobilenum,
            Email,
            Gender,
            Category,
            Physical_handicap,
            Qualification,
            Dateofbirth,
            Adharnum,
            Rationcardcategory,
            Rationcardnum,
            State,
            District,
            Taluka,
            Village,
            Contract_Farming,
            Address,
            Pincode,
            Bankname,
            IFSC,
            Accountnum,
          } = this.state;

          console.log(
            Name,
            Lastname,
            Mobilenum,
            Email,
            Password,
            Gender,
            Category,
            Physical_handicap,
            Qualification,
            Dateofbirth,
            Adharnum,
            Rationcardcategory,
            Rationcardnum,
            State,
            District,
            Physical_handicap,
            Taluka,
            Village,
            Contract_Farming,
            Pincode,
            Address,
            Bankname,
            IFSC,
            Accountnum
          );

          console.log(Password, "lol");
          this.setState({ signupSubmitting: true });
          fetch(`${API_BASE}/farmer/farmersignup`, {
            method: "POST",
            crossDomain: true,
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              "Access-Control-Allow-Origin": "*",
            },
            body: JSON.stringify({
              Name,
              Password,
              Mobilenum: mob,
              Email,
              Gender,
              Category,
              Qualification,
              Physical_handicap,
              Dateofbirth,
              Adharnum: adhar,
              Rationcardcategory,
              Rationcardnum,
              State,
              District,
              Taluka,
              Village,
              Contract_Farming,
              Pincode,
              Address,
              Bankname,
              IFSC,
              Accountnum,
              // Confirmpass,
            }),
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.status === "ok" && data.Farmerid) {
                this.setState({
                  registrationSuccess: {
                    Farmerid: data.Farmerid,
                    Name: this.state.Name,
                    Mobilenum: mob,
                    Email: this.state.Email,
                    Adharnum: adhar,
                    State: this.state.State,
                    District: this.state.District,
                    Taluka: this.state.Taluka,
                    Village: this.state.Village,
                    Pincode: this.state.Pincode,
                    Address: this.state.Address,
                    Bankname: this.state.Bankname,
                    IFSC: this.state.IFSC,
                    Accountnum: this.state.Accountnum,
                  },
                });
              } else {
                alert(data.error || "Registration could not be completed.");
              }
            })
            .catch(() => {
              alert("Network error — check that the server is running.");
            })
            .finally(() => this.setState({ signupSubmitting: false }));
        } else {
          this.setState({
            alertbox4: true,
          });
        }
      } else {
        this.setState({
          alertbox3: true,
        });
      }
  }

  changeMobile(e) {
    const v = e.target.value;
    const digits = v.replace(/\D/g, "");
    this.setState((prev) => ({
      Mobilenum: v,
      alertbox2: digits.length === 10 ? false : prev.alertbox2,
    }));
  }
  changeAdharnum(e) {
    const v = e.target.value;
    const digits = v.replace(/\D/g, "");
    this.setState((prev) => ({
      Adharnum: v,
      alertbox2Adhar: digits.length === 12 ? false : prev.alertbox2Adhar,
    }));
  }
  changeEmail(e) {
    this.setState({ Email: e.target.value });
  }

  Password(e) {
    this.setState({ Password: e.target.value }, function () {
      const Password = sha256(this.state.Password);
      console.log(Password);
      if (
        this.state.Password.match(
          `^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{7,15}$`
        )
      ) {
        this.setState({
          alertbox4: false,
        });
      } else {
        this.setState({
          alertbox4: true,
        });
      }
    });
  }

  handleDistrict(e) {
    const district = e.target.value;
    this.setState({ District: district, Districtdata: [], Talukadata: [] }, async function () {
      if (!district) return;
      try {
        const response = await fetch(
          `${API_BASE}/district/${encodeURIComponent(district)}`
        );
        const data = await response.json();
        console.log(data);
        this.setState({ Districtdata: Array.isArray(data) ? data : [] });
      } catch (err) {
        console.log(err);
      }
    });
  }
  handleTaluka(e) {
    this.setState({ Taluka: e.target.value }, async function () {
      try {
        const response = await fetch(
          `${API_BASE}/district/${encodeURIComponent(this.state.District)}/${encodeURIComponent(this.state.Taluka)}`
        );
        const data = await response.json();
        console.log(data);
        this.setState({ Talukadata: Array.isArray(data) ? data : [] });
      } catch (err) {
        console.log(err);
      }
    });
  }

  // ContractYes(e){
  //   alert("lol")
  // }

  ContractYes(e) {
    this.setState({  Contract_Farming: e.target.value }, function () {
      if (this.state.Contract_Farming === "Yes") {
       window.alert("Your Some Personal Information will be Shere with Private Company ,are you Agree ?");
      }else {
      // alert("no")
      }
    });
  }

  registrationNextStep() {
    this.setState((s) => {
      const next = Math.min(4, s.registrationStep + 1);
      return {
        registrationStep: next,
        maxRegistrationStep: Math.max(s.maxRegistrationStep, next),
        alertbox2: false,
        alertbox2Adhar: false,
        alertbox3: false,
        alertbox4: false,
      };
    });
  }

  registrationPrevStep() {
    this.setState((s) => ({
      registrationStep: Math.max(1, s.registrationStep - 1),
      alertbox2: false,
      alertbox2Adhar: false,
      alertbox3: false,
      alertbox4: false,
    }));
  }

  registrationGoToStep(step) {
    if (step < 1 || step > 4) return;
    if (step > this.state.maxRegistrationStep) return;
    this.setState({
      registrationStep: step,
      alertbox2: false,
      alertbox2Adhar: false,
      alertbox3: false,
      alertbox4: false,
    });
  }

  render() {
    const { Districtdata } = this.state;
    const { Talukadata } = this.state;
    const { registrationStep, maxRegistrationStep } = this.state;
    const regStepTitles = [
      "Personal info",
      "Farm & address",
      "Bank details",
      "Account",
    ];
    const regStepLabels = [
      "Personal info",
      "Farm & address",
      "Bank details",
      "Account",
    ];

    return (
      <div className="auth-brand-page auth-brand-page--register auth-brand-page--photo">
        <div className="auth-brand-card auth-brand-card--register">
          <div className="auth-brand-left">
            <img
              src={`${process.env.PUBLIC_URL}/logopng.png`}
              alt="AgroIndia"
              className="auth-brand-logo-img"
            />
            <h1>AgroIndia</h1>
            <p>
              Register for digital farmer ID, schemes, crop guidance, and market
              access.
            </p>
            <div className="auth-brand-badge">Registration</div>
          </div>
          <div className="auth-brand-right auth-brand-right--register">
          <form className="auth-brand-register-form" onSubmit={this.handleSubmit}>
            <h3 className="justtest auth-reg-main-title">Farmer registration</h3>
            <p className="auth-reg-lead">
              Go step by step. Use <strong>Continue</strong> to move forward; you can
              go back or jump to a completed step from the bar above.
            </p>
            <div className="auth-reg-progress-sticky">
              <nav
                className="auth-reg-progress"
                aria-label="Registration steps"
                data-step={registrationStep}
              >
                <div className="auth-reg-progress-line-bg" aria-hidden="true">
                  <div
                    className="auth-reg-progress-line-fill"
                    style={{
                      transform: `scaleX(${(registrationStep - 1) / 3})`,
                    }}
                  />
                </div>
                <ol>
                  {[1, 2, 3, 4].map((step) => {
                    const done = registrationStep > step;
                    const active = registrationStep === step;
                    const canJump = step <= maxRegistrationStep;
                    return (
                      <li
                        key={step}
                        className={
                          (active ? " is-active" : "") +
                          (done ? " is-done" : "") +
                          (canJump ? " is-reachable" : "")
                        }
                      >
                        <button
                          type="button"
                          className="auth-reg-progress-btn"
                          title={regStepTitles[step - 1]}
                          onClick={() => this.registrationGoToStep(step)}
                          disabled={!canJump}
                          aria-current={active ? "step" : undefined}
                        >
                          <span className="auth-reg-progress-num">{step}</span>
                          <span className="auth-reg-progress-label">
                            {regStepLabels[step - 1]}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
            <hr className="auth-reg-hr" />

            <div
              key={registrationStep}
              className="auth-reg-step-surface"
              aria-live="polite"
            >
            {registrationStep === 1 && (
            <section className="auth-reg-section-shell" id="reg-section-profile">
              <header className="auth-reg-section-head">
                <span className="auth-reg-step-pill" aria-hidden="true">
                  01
                </span>
                <div className="auth-reg-section-head-text">
                  <h5 className="auth-reg-heading">Personal information</h5>
                  <p className="auth-reg-section-desc">
                    Basic identity and demographic details for your digital farmer
                    profile.
                  </p>
                </div>
              </header>
              <div className="auth-reg-grid">
            <div className="FnameSignup auth-reg-field">
              <label>Full name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter your full name"
                onChange={(e) => this.setState({ Name: e.target.value })}
              />
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Gender</label>
              <select
                type="text"
                className="form-control"
                placeholder="Last name"
                onChange={(e) => this.setState({ Gender: e.target.value })}
              >
                <option selected>Select your gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Category </label>
              <select
                type="text"
                className="form-control"
                placeholder="Last name"
                onChange={(e) => this.setState({ Category: e.target.value })}
              >
                <option selected>Select your Category</option>
                <option>GENERAL</option>
                <option>EWS</option>
                <option>OBC</option>
                <option>SC</option>
                <option>ST</option>
              </select>
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Physical handicap</label>
              <select
                type="text"
                className="form-control"
                placeholder="Last name"
                onChange={(e) =>
                  this.setState({ Physical_handicap: e.target.value })
                }
              >
                <option selected>Select disability</option>
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Qualification </label>
              <select
                type="text"
                className="form-control"
                placeholder="Last name"
                onChange={(e) =>
                  this.setState({ Qualification: e.target.value })
                }
              >
                <option selected>Select your Qualification</option>
                <option>Graduation</option>
                <option value={"HSC"}>Higher secondary (12th Passed)</option>
                <option value={"SSC"}>Secondary (10th Passed)</option>
                <option>Primary</option>
                <option>None</option>
              </select>
            </div>
              <div className="Compdivsignup auth-reg-field">
                <label>Date Of Birth </label>
                <input
                  type="date"
                  className="form-control"
                  placeholder="Last name"
                  onChange={(e) =>
                    this.setState({ Dateofbirth: e.target.value })
                  }
                />
              </div>

              <div className="Compdivsignup auth-reg-field">
                <label> Ration Card Category </label>
                <select
                  type="text"
                  className="form-control"
                  placeholder="Last name"
                  onChange={(e) =>
                    this.setState({ Rationcardcategory: e.target.value })
                  }
                >
                  <option selected>Select your RationCard Category </option>
                  <option value={"APL"}>Above Poverty Line (APL)</option>
                  <option value={"BPL"}>Below Poverty Line (BPL)</option>
                  <option value={"AY"}>Annapoorna Yojana (AY)</option>
                </select>
              </div>
              <div className="Compdivsignup auth-reg-field">
                <label>Ration Card Number </label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="1967-425-5901"
                  onChange={(e) =>
                    this.setState({ Rationcardnum: e.target.value })
                  }
                />
              </div>
              </div>
            </section>
            )}

            {registrationStep === 2 && (
            <section className="auth-reg-section-shell" id="reg-section-farm">
              <header className="auth-reg-section-head">
                <span className="auth-reg-step-pill" aria-hidden="true">
                  02
                </span>
                <div className="auth-reg-section-head-text">
                  <h4 className="auth-reg-heading">Farm location &amp; address</h4>
                  <p className="auth-reg-section-desc">
                    Where you farm — used for schemes, soil data, and local services.
                  </p>
                </div>
              </header>
              <div className="auth-reg-grid">
            <div className="Compdivsignup auth-reg-field">
              <label>State</label>
              <input
                type="text"
                className="form-control"
                placeholder="Uttar Pradesh"
                value={"Uttar Pradesh"}
                onChange={(e) => this.setState({ State: e.target.value })}
                disabled
              />
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>District</label>
              <select
                type="text"
                className="form-control"
                placeholder="Last name"
                onChange={(e) => this.handleDistrict(e)}
                defaultValue=""
              >
                <option value="">Select your district</option>
                {UTTAR_PRADESH_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Taluka </label>

              <select
                type="text"
                className="form-control"
                placeholder="Last name"
                onChange={(e) => this.handleTaluka(e)}
              >
                <option>Select Taluka</option>
                {Districtdata.map((getst) => {
                  return <option>{getst}</option>;
                })}
              </select>
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Village</label>

              <select
                type="text"
                className="form-control"
                placeholder="Last name"
                onChange={(e) => this.setState({ Taluka: e.target.value })}
              >
                <option selected>Select Village</option>
                {Talukadata.map((getst) => {
                  return <option>{getst}</option>;
                })}
              </select>
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Pincode</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Your Pincode"
                onChange={(e) => this.setState({ Pincode: e.target.value })}
              />
            </div>


            <div className="Compdivsignuptextarea auth-reg-grid-full auth-reg-field">
              <label>Farmer Address </label>
              <textarea
                type="text"
                className="form-control"
                placeholder="Full Address"
                onChange={(e) => this.setState({ Address: e.target.value })}
              />
            </div>
           
              </div>
            </section>
            )}

            {registrationStep === 3 && (
            <section className="auth-reg-section-shell" id="reg-section-bank">
              <header className="auth-reg-section-head">
                <span className="auth-reg-step-pill" aria-hidden="true">
                  03
                </span>
                <div className="auth-reg-section-head-text">
                  <h4 className="auth-reg-heading">Bank details</h4>
                  <p className="auth-reg-section-desc">
                    For subsidies and direct benefit transfers — kept encrypted on our
                    servers.
                  </p>
                </div>
              </header>
              <div className="auth-reg-grid">
            <div className="Compdivsignup auth-reg-field">
              <label>Bank Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Bank Name"
                onChange={(e) => this.setState({ Bankname: e.target.value })}
              />
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>IFSC Code</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter IFSC code"
                onChange={(e) => this.setState({ IFSC: e.target.value })}
              />
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Account Number </label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Account Number"
                onChange={(e) => this.setState({ Accountnum: e.target.value })}
              />
            </div>
            <div className="Compdivsignup auth-reg-field">
              <label>Confirm Account Number</label>
              <input
                type="text"
                className="form-control"
                placeholder="Confirm Account Number"
                onChange={(e) =>
                  this.setState({ ConfirmFarmertype: e.target.value })
                }
              />
            </div>
              </div>
            </section>
            )}

            {registrationStep === 4 && (
            <section className="auth-reg-section-shell" id="reg-section-verify">
              <header className="auth-reg-section-head">
                <span className="auth-reg-step-pill" aria-hidden="true">
                  04
                </span>
                <div className="auth-reg-section-head-text">
                  <h4 className="auth-reg-heading">Account</h4>
                  <p className="auth-reg-section-desc">
                    Aadhaar, mobile, email, and password — saved securely when you
                    complete registration.
                  </p>
                </div>
              </header>
              <div className="auth-reg-grid">
                <div className="Compdivsignup auth-reg-field">
                  <label>Aadhaar number</label>
                  <input
                    className="form-control"
                    placeholder="12-digit Aadhaar number"
                    inputMode="numeric"
                    onChange={(e) => this.changeAdharnum(e)}
                  />
                  {this.state.alertbox2Adhar ? (
                    <p style={{ color: "red" }}>Enter 12 digit Aadhaar number</p>
                  ) : null}
                </div>
                <div className="Compdivsignup auth-reg-field">
                  <label>Mobile</label>
                  <input
                    className="form-control"
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    onChange={(e) => this.changeMobile(e)}
                  />
                  {this.state.alertbox2 ? (
                    <p style={{ color: "red" }}>Enter 10 digit mobile number</p>
                  ) : null}
                </div>
                <div className="Compdivsignup auth-reg-field">
                  <label>Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="your@email.com"
                    onChange={(e) => this.changeEmail(e)}
                  />
                </div>
              </div>

            <div className="auth-reg-subpanel">
            <div className="Compdivsignup auth-reg-field auth-reg-grid-full">
              <label>Are you interested in Contract Farming ? </label>
              <select 
              // onChange={(e) =>this.setState({ Contract_Farming: e.target.value })}
              onChange={(e) => this.ContractYes(e)}
              type="text"
              className="form-control"
              >
                  <option onClick={(e) => this.ContractYes(e)}>Yes</option>
                  <option selected>No</option>
              </select>
            </div>

            <div className="auth-reg-password-row">
            <div className="mb-3 auth-reg-field">
              <label>Create password</label>
              <input
                type="Password"
                className="form-control"
                placeholder="Enter Password"
                onChange={(e) => this.Password(e)}
              />
              <p className="auth-reg-hint">
                7–15 characters, at least one number and one special character
                (!@#$%^&amp;*).
              </p>
              {this.state.alertbox4 ? (
                <p className="auth-reg-inline-error">Password is not strong enough</p>
              ) : null}
            </div>

            <div className="mb-3 auth-reg-field">
              <label>Confirm Password</label>
              <input
                type="Confirmpass"
                className="form-control"
                placeholder="Confirm Password"
                onChange={(e) => this.setState({ Confirmpass: e.target.value })}
              />
              {this.state.alertbox3 ? (
                <p className="auth-reg-inline-error">Passwords do not match</p>
              ) : null}
            </div>
            </div>
            </div>
            </section>
            )}
            </div>

            <div className="auth-reg-step-nav">
              <button
                type="button"
                className="auth-reg-btn-back"
                onClick={this.registrationPrevStep}
                disabled={registrationStep === 1}
              >
                Back
              </button>
              {registrationStep < 4 ? (
                <button
                  type="button"
                  className="auth-reg-btn-next"
                  onClick={this.registrationNextStep}
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  className={`auth-brand-btn auth-reg-submit${this.state.signupSubmitting ? " is-loading" : ""}`}
                  disabled={this.state.signupSubmitting}
                >
                  <span className="auth-brand-btn-spinner" aria-hidden />
                  <span className="auth-brand-btn-text">Complete registration</span>
                </button>
              )}
            </div>
            <p className="auth-brand-footer auth-brand-footer-row">
              Already registered? <a href="/sign-in">Farmer sign in</a>
            </p>
          </form>

          <Modal
            show={!!this.state.registrationSuccess}
            onHide={this.closeRegistrationSuccessModal}
            centered
            size="lg"
            backdrop="static"
            className="auth-reg-success-modal"
          >
            <Modal.Header closeButton className="auth-reg-success-modal-head">
              <Modal.Title>Registration complete</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {this.state.registrationSuccess ? (
                <>
                  <div className="auth-reg-success-id-block">
                    <span className="auth-reg-success-id-label">Your Farmer ID</span>
                    <div className="auth-reg-success-id-row">
                      <code className="auth-reg-success-id-code">
                        {this.state.registrationSuccess.Farmerid}
                      </code>
                      <Button
                        type="button"
                        variant="outline-success"
                        size="sm"
                        onClick={this.copyFarmerId}
                      >
                        Copy ID
                      </Button>
                    </div>
                    <p className="auth-reg-success-hint">
                      Save this ID — you can sign in with this ID or your mobile
                      number.
                    </p>
                  </div>
                  <div className="auth-reg-success-grid">
                    <div>
                      <span className="k">Name</span>
                      <span className="v">
                        {this.state.registrationSuccess.Name || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Mobile</span>
                      <span className="v">
                        {this.state.registrationSuccess.Mobilenum || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Email</span>
                      <span className="v">
                        {this.state.registrationSuccess.Email || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Aadhaar</span>
                      <span className="v">
                        {this.state.registrationSuccess.Adharnum || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">District</span>
                      <span className="v">
                        {this.state.registrationSuccess.District || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Taluka</span>
                      <span className="v">
                        {this.state.registrationSuccess.Taluka || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Village</span>
                      <span className="v">
                        {this.state.registrationSuccess.Village || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">State</span>
                      <span className="v">
                        {this.state.registrationSuccess.State || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Pincode</span>
                      <span className="v">
                        {this.state.registrationSuccess.Pincode || "—"}
                      </span>
                    </div>
                    <div className="auth-reg-success-grid-span2">
                      <span className="k">Address</span>
                      <span className="v">
                        {this.state.registrationSuccess.Address || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Bank</span>
                      <span className="v">
                        {this.state.registrationSuccess.Bankname || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">IFSC</span>
                      <span className="v">
                        {this.state.registrationSuccess.IFSC || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="k">Account</span>
                      <span className="v">
                        {this.state.registrationSuccess.Accountnum != null
                          ? String(this.state.registrationSuccess.Accountnum)
                          : "—"}
                      </span>
                    </div>
                  </div>
                  <div className="auth-reg-success-actions">
                    <Button
                      variant="success"
                      onClick={this.downloadRegistrationTxt}
                    >
                      Download summary (.txt)
                    </Button>
                    <Button
                      variant="outline-success"
                      onClick={this.downloadRegistrationPdf}
                    >
                      Download PDF
                    </Button>
                  </div>
                </>
              ) : null}
            </Modal.Body>
            <Modal.Footer className="auth-reg-success-modal-foot">
              <Button
                variant="outline-secondary"
                onClick={this.closeRegistrationSuccessModal}
              >
                Close
              </Button>
              <Button variant="success" href="/sign-in">
                Go to sign in
              </Button>
              <Button variant="link" href="/aftersignup">
                What happens next
              </Button>
            </Modal.Footer>
          </Modal>
          </div>
        </div>
      </div>
    );
  }
}
