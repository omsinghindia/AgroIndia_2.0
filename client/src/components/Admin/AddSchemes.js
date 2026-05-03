import { API_BASE } from "../../config/apiBase";
import React, { useState } from "react";
import "./AdminSchemesWorkspace.css";

function CategoryCheckbox({ value, category, setCategory }) {
  const id = `scheme-cat-${value}`;
  return (
    <div>
      <label htmlFor={id}>{value}</label>
      <input
        type="checkbox"
        checked={category.includes(value)}
        id={id}
        value={value}
        onChange={(e) => {
          if (e.target.checked) {
            setCategory((prev) => [...prev, value]);
          } else {
            setCategory((prev) => prev.filter((x) => x !== value));
          }
        }}
      />
    </div>
  );
}

function FarmerTypeCheckbox({ value, farmertype, setFarmertype }) {
  const id = `scheme-ft-${value}`;
  return (
    <div>
      <label htmlFor={id}>{value}</label>
      <input
        type="checkbox"
        checked={farmertype.includes(value)}
        id={id}
        value={value}
        onChange={(e) => {
          if (e.target.checked) {
            setFarmertype((prev) => [...prev, value]);
          } else {
            setFarmertype((prev) => prev.filter((x) => x !== value));
          }
        }}
      />
    </div>
  );
}

export default function AddSchemes() {
  const [Title, setTitle] = useState("");
  const [Description, setDescription] = useState("");
  const [Benefits, setBenefits] = useState("");
  const [How, setHow] = useState("");
  const [More, setMore] = useState("");
  const [Start, setStart] = useState("");
  const [Expired, setExpired] = useState("");
  const [Farmertype, setFarmertype] = useState([]);
  const [Category, setCategory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/scheme/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          Title,
          Description,
          Benefits,
          How,
          More,
          Start,
          Expired,
          Category,
          Farmertype,
        }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        alert(data.result);
      } else {
        alert(data.error || "Could not add scheme");
      }
    } catch {
      alert("Network error — is the API running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="asw-panel">
      <div className="asw-toolbar" style={{ marginBottom: 20 }}>
        <p className="mb-0 text-muted" style={{ flex: 1 }}>
          Fields marked with eligibility drive which farmers receive WhatsApp alerts when the scheme is saved (if Twilio is configured).
        </p>
      </div>
      <h3 className="mb-4" style={{ fontWeight: 800, color: "#0f2418" }}>
        Scheme form
      </h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Scheme Title</label>
          <textarea
            className="form-control"
            placeholder="Enter Scheme Title"
            value={Title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label>Description</label>
          <textarea
            className="form-control"
            placeholder="Enter Scheme Description"
            value={Description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label>Benefits</label>
          <textarea
            className="form-control"
            placeholder="Enter Scheme Benefits"
            value={Benefits}
            onChange={(e) => setBenefits(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label>How to claim Scheme</label>
          <textarea
            className="form-control"
            placeholder="Info about how to claim a scheme"
            value={How}
            onChange={(e) => setHow(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label>More Info About Scheme</label>
          <textarea
            className="form-control"
            placeholder="Info about scheme"
            value={More}
            onChange={(e) => setMore(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label>Expired Date</label>
          <input
            type="date"
            className="form-control"
            placeholder="Enter Last Date of Scheme"
            value={Expired}
            onChange={(e) => setExpired(e.target.value)}
          />
        </div>

        <p>Select Category</p>
        <div className="mb-3">
          <CategoryCheckbox value="ST" category={Category} setCategory={setCategory} />
          <CategoryCheckbox value="SC" category={Category} setCategory={setCategory} />
        </div>

        <p>Select Farmer Type</p>
        <div className="mb-3">
          <FarmerTypeCheckbox value="Small" farmertype={Farmertype} setFarmertype={setFarmertype} />
          <FarmerTypeCheckbox value="Medium" farmertype={Farmertype} setFarmertype={setFarmertype} />
        </div>

        <div className="d-grid">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Submitting…" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}
