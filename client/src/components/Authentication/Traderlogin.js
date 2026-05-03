import { API_BASE } from "../../config/apiBase";
import React, { Component } from "react";
import { FaIdCard, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import "./Traderlogin.css";

export default class Traderlogin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      GST_No: "",
      Password: "",
      loginerroralert: "",
      loading: false,
      showPassword: false,
    };
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleSubmit(e) {
    e.preventDefault();
    const GST_No = (this.state.GST_No || "").trim();
    const Password = (this.state.Password || "").trim();

    if (!GST_No || !Password) {
      this.setState({
        loginerroralert: "Enter GST number and password.",
      });
      return;
    }

    this.setState({ loading: true, loginerroralert: "" });

    fetch(`${API_BASE}/trader/trader_login`, {
      method: "POST",
      crossDomain: true,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        GST_No,
        Password,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data._id) {
          localStorage.setItem("userTrader", JSON.stringify(data));
          window.location.href = "/Trader_Accountpage";
        } else {
          this.setState({
            loginerroralert: data.error || "Login failed.",
          });
        }
      })
      .catch(() => {
        this.setState({
          loginerroralert:
            "Cannot reach server. Is the API running on http://localhost:8000 ?",
        });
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
            <p>Trader workspace for APMC billing, buyers, and digital records.</p>
            <div className="auth-brand-badge">Trader</div>
          </div>

          <div className="auth-brand-right">
            <form id="traderlogin_form" onSubmit={this.handleSubmit} noValidate>
              <h2>Trader Login</h2>
              <p className="auth-brand-subtitle">
                Sign in with your registered GST number
              </p>

              <div className="auth-brand-field">
                <label htmlFor="trader_gst">GST number</label>
                <div className="auth-brand-input-wrap">
                  <span className="auth-brand-input-icon" aria-hidden>
                    <FaIdCard />
                  </span>
                  <input
                    id="trader_gst"
                    type="text"
                    autoComplete="username"
                    placeholder="e.g. 24AAAAA0000A1Z5"
                    value={this.state.GST_No}
                    onChange={(e) =>
                      this.setState({
                        GST_No: e.target.value,
                        loginerroralert: "",
                      })
                    }
                  />
                </div>
              </div>

              <div className="auth-brand-field">
                <label htmlFor="trader_password">Password</label>
                <div className="auth-brand-input-wrap">
                  <span className="auth-brand-input-icon" aria-hidden>
                    <FaLock />
                  </span>
                  <input
                    id="trader_password"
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

              <p className="auth-brand-footer">
                <a href="/sign-in">← Farmer login</a>
              </p>
            </form>
          </div>
        </div>
      </div>
    );
  }
}
