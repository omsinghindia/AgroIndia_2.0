import { API_BASE } from "../../config/apiBase";
import React, { useState } from "react";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import "./Expertlogin.css";

function Expertlogin() {
  const [formData, setFormData] = useState({
    Email: "",
    Password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) =>
    setFormData({ ...formData, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const email = (formData.Email || "").trim();
    const password = formData.Password || "";
    if (!email) {
      setError("Enter your email.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/expert/expert_login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ Email: email, Password: password }),
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        setError("Invalid response from server.");
        return;
      }

      if (data.status === "error" || data.error) {
        setError(data.error || "Login failed.");
        return;
      }

      if (data.Email && data._id) {
        const safe = { ...data };
        delete safe.Password;
        localStorage.setItem("expertUser", JSON.stringify(safe));
        window.location.href = "/ExpertDashboard";
        return;
      }

      setError("Unexpected response. Try again.");
    } catch (err) {
      console.error(err);
      setError("Could not reach server. Start the API (GrowFarm-main/server, port 8000).");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-brand-page">
      <div className="auth-brand-card">
        <div className="auth-brand-left auth-brand-left--expert">
          <img
            src={`${process.env.PUBLIC_URL}/logopng.png`}
            alt="AgroIndia"
            className="auth-brand-logo-img"
          />
          <h1>AgroIndia — Expert portal</h1>
          <p>
            Sign in to manage farmer conversations, send advisories, share files, and use voice or
            video — all from your professional inbox.
          </p>
          <div className="auth-brand-badge">Expert</div>
        </div>

        <div className="auth-brand-right">
          <form id="expertlogin_form" onSubmit={handleSubmit} noValidate>
            <h2>Expert login</h2>
            <p className="auth-brand-subtitle">
              Use the email and password you registered with
            </p>

            <div className="auth-brand-field">
              <label htmlFor="expert_login_email">Email</label>
              <div className="auth-brand-input-wrap">
                <span className="auth-brand-input-icon" aria-hidden>
                  <FaEnvelope />
                </span>
                <input
                  id="expert_login_email"
                  type="email"
                  name="Email"
                  value={formData.Email}
                  placeholder="Professional email"
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-brand-field">
              <label htmlFor="expert_login_password">Password</label>
              <div className="auth-brand-input-wrap">
                <span className="auth-brand-input-icon" aria-hidden>
                  <FaLock />
                </span>
                <input
                  id="expert_login_password"
                  type={showPassword ? "text" : "password"}
                  name="Password"
                  value={formData.Password}
                  placeholder="Enter password"
                  className="auth-brand-input--with-toggle"
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-brand-pw-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                </button>
              </div>
            </div>

            {error ? (
              <div className="auth-brand-error" role="alert">
                {error}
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
              <a href="/Expertregistration">Expert registration</a>
              <a href="/sign-in">Farmer sign in</a>
              <a href="/adminlogin">Admin</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Expertlogin;
