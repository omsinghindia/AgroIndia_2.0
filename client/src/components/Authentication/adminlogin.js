import React, { Component } from "react";
import { sha256 } from "js-sha256";
import { FaUser, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { getApiBase } from "../../config/apiBase";
import "./adminlogin.css";

function isNetworkError(err) {
  return (
    err instanceof TypeError ||
    (err && String(err.message || "").includes("Failed to fetch"))
  );
}

function uniqueBasesInOrder(values) {
  const seen = new Set();
  const out = [];
  for (const v of values) {
    if (seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

/**
 * POST /admin/login — prefer a direct URL to Express (avoids CRA proxy 404s), then same-origin proxy.
 * Default API: http://127.0.0.1:8000 (server/index.js). If REACT_APP_API_URL is set, that is tried first.
 */
async function postAdminLogin(username, passwordHash) {
  const primary = getApiBase();
  const hasEnvApi =
    process.env.REACT_APP_API_URL != null &&
    String(process.env.REACT_APP_API_URL).trim() !== "";
  const bases = uniqueBasesInOrder(
    hasEnvApi
      ? [primary, "http://127.0.0.1:8000", ""]
      : ["http://127.0.0.1:8000", primary, ""]
  );
  let lastNet = null;

  for (let i = 0; i < bases.length; i++) {
    const base = bases[i];
    try {
      const res = await fetch(`${base}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          Username: username,
          Password: passwordHash,
        }),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        // Dev proxy may return 404 HTML while Express on :8000 is fine — try next base.
        if (!res.ok && i < bases.length - 1) {
          continue;
        }
        throw new Error(
          res.ok
            ? "Server returned invalid JSON."
            : `Server error (${res.status}). Start GrowFarm-main/server with npm start (REST on port 8000 by default). If you use the React dev server, ensure nothing else uses port 8000.`
        );
      }
      return { data, baseTried: base };
    } catch (err) {
      if (isNetworkError(err)) {
        lastNet = err;
        continue;
      }
      throw err;
    }
  }
  const e = new Error("NETWORK_ALL_FAILED");
  e.triedBases = bases;
  e.cause = lastNet;
  throw e;
}

export default class AdminLogin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      Username: "admin",
      Password: "",
      loginerroralert: "",
      loading: false,
      showPassword: false,
    };
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleSubmit(e) {
    e.preventDefault();

    const Username = (this.state.Username || "").trim();
    const plain = (this.state.Password || "").trim();

    if (!Username || !plain) {
      this.setState({
        loginerroralert: "Enter User ID and password.",
      });
      return;
    }

    const Password = sha256(plain);
    this.setState({ loading: true, loginerroralert: "" });

    postAdminLogin(Username, Password)
      .then(({ data }) => {
        if (data._id) {
          localStorage.setItem("user", JSON.stringify(data));
          window.location.href = "/findfarmer";
        } else {
          this.setState({
            loginerroralert: data.error || "Login failed.",
          });
        }
      })
      .catch((err) => {
        if (err && err.message === "NETWORK_ALL_FAILED") {
          const tried = (err.triedBases || [])
            .map((b) => (b === "" ? "same-origin (dev proxy)" : b))
            .join(" → ");
          this.setState({
            loginerroralert: `Could not reach the AgroIndia API after trying: ${tried}. From GrowFarm-main/server run npm start (port 8000). From GrowFarm-main/client run npm start and open http://localhost:3000 so /admin/login is proxied. Ensure MongoDB is running (default mongodb://127.0.0.1:27017/growfarm).`,
          });
          return;
        }
        const isNetwork = isNetworkError(err);
        this.setState({
          loginerroralert: isNetwork
            ? `Connection problem: ${err.message || "Failed to fetch"}. Start the server (npm start in the server folder) and use the React dev server (npm start in client) with package.json "proxy" pointing to port 8000.`
            : err.message || "Sign-in failed.",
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
            <p>Government &amp; analytics portal for farmer data and schemes.</p>
            <div className="auth-brand-badge">Administrator</div>
          </div>

          <div className="auth-brand-right">
            <form id="adminlogin_form" onSubmit={this.handleSubmit} noValidate>
              <h2>Admin Login</h2>
              <p className="auth-brand-subtitle">
                Secure access to dashboards, schemes, and farmer records.
              </p>

              <div className="auth-brand-field">
                <label htmlFor="admin_username">User ID</label>
                <div className="auth-brand-input-wrap">
                  <span className="auth-brand-input-icon" aria-hidden>
                    <FaUser />
                  </span>
                  <input
                    id="admin_username"
                    type="text"
                    autoComplete="username"
                    placeholder="Enter your username"
                    value={this.state.Username}
                    onChange={(e) =>
                      this.setState({
                        Username: e.target.value,
                        loginerroralert: "",
                      })
                    }
                  />
                </div>
              </div>

              <div className="auth-brand-field">
                <label htmlFor="admin_password">Password</label>
                <div className="auth-brand-input-wrap">
                  <span className="auth-brand-input-icon" aria-hidden>
                    <FaLock />
                  </span>
                  <input
                    id="admin_password"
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
