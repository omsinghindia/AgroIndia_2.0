import { API_BASE } from "../../config/apiBase";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaPhone, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import "./Expertregistration.css";

function passwordOk(p) {
  return (
    typeof p === "string" &&
    p.length >= 8 &&
    /[0-9]/.test(p) &&
    /[!@#$%^&*]/.test(p) &&
    /[a-zA-Z]/.test(p)
  );
}

function Expertregistration() {
  const [formData, setFormData] = useState({
    Name: "",
    Email: "",
    Mobile_no: "",
    Password: "",
    Field: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) =>
    setFormData({ ...formData, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const name = (formData.Name || "").trim();
    const email = (formData.Email || "").trim();
    const mobile = String(formData.Mobile_no || "").replace(/\D/g, "");
    const password = formData.Password || "";

    if (!name) {
      setError("Enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (mobile.length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (!passwordOk(password)) {
      setError(
        "Password must be at least 8 characters and include letters, a number, and a special character (!@#$%^&*)."
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/expert/registration`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          Name: name,
          Email: email,
          Mobile_no: mobile,
          Password: password,
          Field: (formData.Field || "").trim(),
        }),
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
        setError(data.error || "Registration failed.");
        return;
      }

      if (data.status === "ok") {
        setSuccess(
          "Account created successfully. You can sign in to the AgroIndia Expert portal with your email and password."
        );
        setFormData({
          Name: "",
          Email: "",
          Mobile_no: "",
          Password: "",
          Field: "",
        });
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
    <div className="auth-brand-page auth-brand-page--photo">
      <div className="auth-brand-card">
        <div className="auth-brand-left auth-brand-left--expert-reg">
          <img
            src={`${process.env.PUBLIC_URL}/logopng.png`}
            alt="AgroIndia"
            className="auth-brand-logo-img"
          />
          <h1>AgroIndia</h1>
          <p>
            Join the expert network — advise farmers on crops, soil, schemes, and smart farming
            through chat and calls.
          </p>
          <div className="auth-brand-badge">Expert portal</div>
        </div>

        <div className="auth-brand-right">
          <form id="expertsignup_form" onSubmit={handleSubmit} noValidate>
            <h2>Expert registration</h2>
            <p className="auth-brand-subtitle">
              Create your profile. You can sign in after registration.
            </p>

            <div className="auth-brand-field">
              <label htmlFor="expert_name">Full name</label>
              <div className="auth-brand-input-wrap">
                <span className="auth-brand-input-icon" aria-hidden>
                  <FaUser />
                </span>
                <input
                  id="expert_name"
                  type="text"
                  name="Name"
                  value={formData.Name}
                  placeholder="Your full name"
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="auth-brand-field">
              <label htmlFor="expert_email">Email</label>
              <div className="auth-brand-input-wrap">
                <span className="auth-brand-input-icon" aria-hidden>
                  <FaEnvelope />
                </span>
                <input
                  id="expert_email"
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
              <label htmlFor="expert_mobile">Mobile number</label>
              <div className="auth-brand-input-wrap">
                <span className="auth-brand-input-icon" aria-hidden>
                  <FaPhone />
                </span>
                <input
                  id="expert_mobile"
                  type="tel"
                  name="Mobile_no"
                  value={formData.Mobile_no}
                  placeholder="10-digit mobile"
                  onChange={handleChange}
                  autoComplete="tel"
                />
              </div>
            </div>

            <div className="auth-brand-field">
              <label htmlFor="expert_field">Field of expertise (optional)</label>
              <div className="auth-brand-input-wrap">
                <span className="auth-brand-input-icon" aria-hidden>
                  <FaUser />
                </span>
                <input
                  id="expert_field"
                  type="text"
                  name="Field"
                  value={formData.Field}
                  placeholder="e.g. Soil science, horticulture, agronomy"
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="auth-brand-field">
              <label htmlFor="expert_password">Password</label>
              <div className="auth-brand-input-wrap">
                <span className="auth-brand-input-icon" aria-hidden>
                  <FaLock />
                </span>
                <input
                  id="expert_password"
                  type={showPassword ? "text" : "password"}
                  name="Password"
                  value={formData.Password}
                  placeholder="Strong password"
                  className="auth-brand-input--with-toggle"
                  onChange={handleChange}
                  autoComplete="new-password"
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
              <p className="auth-brand-hint">8+ characters, letters, number, and !@#$%^&*</p>
            </div>

            {error ? (
              <div className="auth-brand-error" role="alert">
                {error}
              </div>
            ) : null}

            {success ? (
              <div className="auth-brand-success" role="status">
                {success}
              </div>
            ) : null}

            <button
              type="submit"
              className={`auth-brand-btn${loading ? " is-loading" : ""}`}
              disabled={loading}
            >
              <span className="auth-brand-btn-spinner" aria-hidden />
              <span className="auth-brand-btn-text">Create expert account</span>
            </button>

            <div className="auth-brand-footer auth-brand-footer-row">
              <Link to="/Expertlogin">Expert login</Link>
              <Link to="/sign-in">Farmer sign in</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Expertregistration;
