import axios from "axios";
import React, { useState } from "react";
import { BsCamera, BsCrop, BsShieldCheck } from "react-icons/bs";
import { getMlApiBase } from "../../../config/apiBase";
import "./diseasePage.css";

function diseasePostUrl() {
  const base = getMlApiBase();
  const path = "/Crop_Diseas";
  if (!base) return path;
  return `${base.replace(/\/+$/, "")}${path}`;
}

export default function DiseaseDetection() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onFileChange = (event) => {
    const file = event.target.files?.[0];
    setError("");
    setResult(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
    setSelectedFile(file || null);
  };

  const onFileUpload = async () => {
    if (!selectedFile) {
      setError("Choose a leaf or plant image first.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    const formData = new FormData();
    formData.append("file", selectedFile, selectedFile.name);
    try {
      // Let the runtime set multipart boundary; a bare "multipart/form-data" header breaks uploads.
      const { data } = await axios.post(diseasePostUrl(), formData, {
        timeout: 120000,
      });
      setResult(data);
    } catch (err) {
      const status = err?.response?.status;
      setError(
        !err.response
          ? "Cannot reach the ML service. Start FastAPI on port 5000 (Crop_Diseas) and use the dev proxy."
          : status === 404
          ? "Disease API not found. Check FastAPI route /Crop_Diseas."
          : err?.response?.data?.detail || err.message || "Upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const diseaseName = result?.Diseas ?? "";
  const suggestions =
    result?.["Steps & Suggestions"] ?? result?.Suggestions ?? result?.Sugession ?? "";
  const topPredictions = Array.isArray(result?.top_predictions) ? result.top_predictions : [];
  const predictionSource = result?.prediction_source;
  const localHint = result?.local_model_hint;

  return (
    <>
      {loading ? (
        <div className="dp-loading" role="status" aria-live="polite">
          <div className="dp-spinner" aria-hidden />
          <p style={{ fontWeight: 700, color: "#9a3412" }}>Analyzing image…</p>
        </div>
      ) : null}

      <div className="dp-shell">
        <header className="dp-hero">
          <div className="dp-hero-badge">
            <BsCrop aria-hidden /> Vision model
          </div>
          <h1>Disease prediction</h1>
          <p>
            Upload a clear, close-up leaf photo. Results use the on-device PlantVillage-style model; if the
            server has <code style={{ fontSize: "0.88em" }}>PLANT_ID_API_KEY</code> set, Plant.id cloud health
            assessment is used first (free trial credits at{" "}
            <a href="https://web.plant.id/" target="_blank" rel="noopener noreferrer">
              plant.id
            </a>
            ).
          </p>
        </header>

        <div className="dp-grid">
          <div className="dp-card">
            <h2>
              <BsCamera aria-hidden /> Upload image
            </h2>
            <label className="dp-drop">
              <span style={{ fontWeight: 700, color: "#57534e" }}>Tap to choose a file</span>
              <br />
              <span style={{ fontSize: "0.85rem", color: "#78716c" }}>JPG, PNG — leaf close-up works best</span>
              <input type="file" accept="image/*" onChange={onFileChange} />
            </label>
            {previewUrl ? (
              <div className="dp-preview">
                <img src={previewUrl} alt="Your upload preview" />
              </div>
            ) : null}
            <button type="button" className="dp-btn" onClick={onFileUpload} disabled={loading || !selectedFile}>
              Run prediction
            </button>
            {error ? (
              <div className="dp-error" role="alert">
                {error}
              </div>
            ) : null}
          </div>

          <div className="dp-card dp-result">
            <h2>
              <BsShieldCheck aria-hidden /> Result
            </h2>
            {result ? (
              <>
                <table className="dp-table">
                  <tbody>
                    <tr>
                      <th>Likely condition</th>
                      <td>{diseaseName || "—"}</td>
                    </tr>
                    {predictionSource ? (
                      <tr>
                        <th>Source</th>
                        <td style={{ textTransform: "capitalize" }}>{predictionSource}</td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
                {localHint?.top_predictions?.length > 0 ? (
                  <div style={{ marginTop: "0.75rem", fontSize: "0.9rem", color: "#57534e" }}>
                    <strong>On-device model (reference)</strong>
                    <span style={{ color: "#78716c" }}> — {localHint.Diseas}</span>
                    <ul style={{ margin: "0.35rem 0 0", paddingLeft: "1.2rem" }}>
                      {localHint.top_predictions.slice(0, 3).map((row, i) => (
                        <li key={`${row.class}-${i}`}>
                          {row.label ?? row.class}
                          {typeof row.confidence === "number"
                            ? ` (${(row.confidence * 100).toFixed(1)}%)`
                            : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {topPredictions.length > 0 ? (
                  <div style={{ marginTop: "1rem" }}>
                    <strong style={{ color: "#57534e" }}>Top matches (confidence)</strong>
                    <ol style={{ margin: "0.5rem 0 0", paddingLeft: "1.25rem", color: "#44403c" }}>
                      {topPredictions.map((row, i) => (
                        <li key={`${row.class ?? row.label}-${i}`}>
                          {row.label ?? row.class ?? "—"}{" "}
                          <span style={{ color: "#78716c" }}>
                            ({typeof row.confidence === "number" ? (row.confidence * 100).toFixed(1) : "—"}%)
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}
                {suggestions ? (
                  <div className="dp-suggestions">
                    <strong>Steps &amp; suggestions</strong>
                    <div style={{ marginTop: "0.5rem" }}>{suggestions}</div>
                  </div>
                ) : null}
              </>
            ) : (
              <p style={{ margin: 0, color: "#78716c", fontSize: "0.95rem" }}>
                Results appear here after you run prediction. Ensure the ML API is running on port 5000.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
