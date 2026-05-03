import { API_BASE, getSocketUrl } from "../../config/apiBase";
import React, { Component } from "react";
import { sha256 } from "js-sha256";
import io from "socket.io-client";
import {
  FaMobileAlt,
  FaIdBadge,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import "./login.css";

export default class Login extends Component {
  constructor(props) {
    super(props);
    this.state = {
      auth: localStorage.getItem("user"),
      Mobilenum: "",
      Farmerid: "",
      Password: "",
      Mobilenumfield: false,
      Uniqeidfield: false,
      loginerroralert: "",
      loading: false,
      showPassword: false,
    };
    this.handleSubmit = this.handleSubmit.bind(this);
    this.socket = io(getSocketUrl());
  }

  selectMobilenum() {
    this.setState({
      Mobilenumfield: true,
      Uniqeidfield: false,
      loginerroralert: "",
    });
  }

  selectUniqeid() {
    this.setState({
      Mobilenumfield: false,
      Uniqeidfield: true,
      loginerroralert: "",
    });
  }

  handleSubmit(e) {
    e.preventDefault();

    const plain = (this.state.Password || "").trim();
    if (!plain) {
      this.setState({ loginerroralert: "Enter your password." });
      return;
    }

    if (!this.state.Mobilenumfield && !this.state.Uniqeidfield) {
      this.setState({
        loginerroralert: "Choose Mobile number or Unique ID.",
      });
      return;
    }

    if (this.state.Mobilenumfield && !(this.state.Mobilenum || "").trim()) {
      this.setState({ loginerroralert: "Enter your mobile number." });
      return;
    }

    if (this.state.Uniqeidfield && !(this.state.Farmerid || "").trim()) {
      this.setState({ loginerroralert: "Enter your unique farmer ID." });
      return;
    }

    const Password = sha256(plain);
    const body = this.state.Uniqeidfield
      ? { Farmerid: this.state.Farmerid.trim(), Password }
      : { Mobilenum: this.state.Mobilenum.trim(), Password };

    this.setState({ loading: true, loginerroralert: "" });

    fetch(`${API_BASE}/farmer/farmerlogin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    })
      .then(async (res) => {
        const text = await res.text();
        let data;
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          throw new Error("NON_JSON");
        }
        if (data.Farmerid) {
          localStorage.setItem("user", JSON.stringify(data));
          window.location.href = "/Myaccount";
          return;
        }
        this.setState({
          loginerroralert: data.error || "Login failed.",
        });
      })
      .catch((err) => {
        const base = API_BASE || "http://127.0.0.1:8000";
        const hint =
          err && err.message === "NON_JSON"
            ? `Got a non-JSON response from ${base}. Start the API: cd server && npm start (port 8000).`
            : `Cannot reach ${base}. Start the API: open a terminal in GrowFarm-main/server and run npm start, then try again.`;
        this.setState({ loginerroralert: hint });
      })
      .finally(() => this.setState({ loading: false }));
  }

  render() {
    const { showPassword, loading } = this.state;
    return (
      <div className="auth-brand-page auth-brand-page--photo">
        <div className="auth-brand-card">
          <div className="auth-brand-left">
            <img
              src={`${process.env.PUBLIC_URL}/logopng.png`}
              alt="AgroIndia"
              className="auth-brand-logo-img"
            />
            <h1>AgroIndia</h1>
            <p>
              Your digital profile, schemes, crop tools, and weather — one secure
              login.
            </p>
            <div className="auth-brand-badge">Farmer</div>
          </div>

          <div className="auth-brand-right">
            <form id="loginform" onSubmit={this.handleSubmit} noValidate>
              <h2>Farmer login</h2>
              <p className="auth-brand-subtitle">
                Use your registered mobile number or unique farmer ID
              </p>

              <div className="auth-brand-radio-row">
                <label>
                  <input
                    type="radio"
                    name="login_mode"
                    checked={this.state.Mobilenumfield}
                    onChange={() => this.selectMobilenum()}
                  />
                  Mobile number
                </label>
                <label>
                  <input
                    type="radio"
                    name="login_mode"
                    checked={this.state.Uniqeidfield}
                    onChange={() => this.selectUniqeid()}
                  />
                  Unique ID
                </label>
              </div>

              {this.state.Mobilenumfield ? (
                <div className="auth-brand-field">
                  <label htmlFor="farmer_mobile">Mobile number</label>
                  <div className="auth-brand-input-wrap">
                    <span className="auth-brand-input-icon" aria-hidden>
                      <FaMobileAlt />
                    </span>
                    <input
                      id="farmer_mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="10-digit mobile number"
                      value={this.state.Mobilenum}
                      onChange={(e) =>
                        this.setState({
                          Mobilenum: e.target.value,
                          loginerroralert: "",
                        })
                      }
                    />
                  </div>
                </div>
              ) : null}

              {this.state.Uniqeidfield ? (
                <div className="auth-brand-field">
                  <label htmlFor="farmer_uid">Unique farmer ID</label>
                  <div className="auth-brand-input-wrap">
                    <span className="auth-brand-input-icon" aria-hidden>
                      <FaIdBadge />
                    </span>
                    <input
                      id="farmer_uid"
                      type="text"
                      autoComplete="username"
                      placeholder="Enter your farmer ID"
                      value={this.state.Farmerid}
                      onChange={(e) =>
                        this.setState({
                          Farmerid: e.target.value,
                          loginerroralert: "",
                        })
                      }
                    />
                  </div>
                </div>
              ) : null}

              <div className="auth-brand-field">
                <label htmlFor="farmer_password">Password</label>
                <div className="auth-brand-input-wrap">
                  <span className="auth-brand-input-icon" aria-hidden>
                    <FaLock />
                  </span>
                  <input
                    id="farmer_password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    className="auth-brand-input--with-toggle"
                    value={this.state.Password}
                    onChange={(e) =>
                      this.setState({
                        Password: e.target.value,
                        loginerroralert: "",
                      })
                    }
                  />
                  <button
                    type="button"
                    className="auth-brand-pw-toggle"
                    onClick={() =>
                      this.setState((s) => ({ showPassword: !s.showPassword }))
                    }
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                  </button>
                </div>
              </div>

              {this.state.loginerroralert ? (
                <div className="auth-brand-error" role="alert">
                  {this.state.loginerroralert}
                </div>
              ) : null}

              <button
                type="submit"
                className={`auth-brand-btn${loading ? " is-loading" : ""}`}
                disabled={loading}
              >
                <span className="auth-brand-btn-spinner" aria-hidden />
                <span className="auth-brand-btn-text">Sign in</span>
              </button>

              <div className="auth-brand-footer auth-brand-footer-row">
                <a href="/sign-up">Register</a>
                <a href="/Expertregistration">Expert signup</a>
                <a href="/Expertlogin">Expert login</a>
                <a href="/Traderlogin">Trader</a>
                <a href="/adminlogin">Admin</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}
