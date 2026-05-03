/**
 * API origin for REST calls (no trailing slash).
 * - Development: "" → same origin as the React dev server; package.json "proxy" forwards to Express (avoids
 *   cross-origin localhost:3000 → 127.0.0.1:8000 failures).
 * - REACT_APP_API_URL set → explicit override (use http://127.0.0.1:8000 if you skip the proxy).
 * - Production: same hostname as the page, port 8000 (localhost → 127.0.0.1).
 */
function trimSlash(s) {
  return String(s || "").replace(/\/+$/, "");
}

function normalizeLocalhostInOrigin(url) {
  if (!url) return url;
  return String(url).replace(/\/\/localhost\b/gi, "//127.0.0.1");
}

export function getApiBase() {
  const fromEnv = process.env.REACT_APP_API_URL;
  if (fromEnv != null && String(fromEnv).trim() !== "") {
    const base = trimSlash(fromEnv);
    if (base === "" || base === "/") {
      return "";
    }
    return normalizeLocalhostInOrigin(base);
  }
  if (process.env.NODE_ENV === "development") {
    return "";
  }
  if (typeof window !== "undefined" && window.location && window.location.hostname) {
    let host = window.location.hostname;
    if (host === "localhost" || host === "::1") {
      host = "127.0.0.1";
    }
    return `${window.location.protocol}//${host}:8000`;
  }
  return "http://127.0.0.1:8000";
}

export const API_BASE = getApiBase();

/**
 * FastAPI ML service (crop recommendation, disease, yield) — no trailing slash.
 * - Development + no env: "" (same origin as CRA) → setupProxy forwards /Crop_* to port 5000.
 * - REACT_APP_ML_API_URL set → use that (e.g. direct http://127.0.0.1:5000).
 * - Production build: same host, port 5000 unless env overrides.
 */
export function getMlApiBase() {
  const fromEnv = process.env.REACT_APP_ML_API_URL;
  if (fromEnv != null && String(fromEnv).trim() !== "") {
    return trimSlash(fromEnv);
  }
  if (process.env.NODE_ENV === "development") {
    return "";
  }
  if (typeof window !== "undefined" && window.location && window.location.hostname) {
    let host = window.location.hostname;
    if (host === "localhost" || host === "::1") {
      host = "127.0.0.1";
    }
    return `${window.location.protocol}//${host}:5000`;
  }
  return "http://127.0.0.1:5000";
}

export const ML_API_BASE = getMlApiBase();

/** Socket.IO (not proxied by CRA default). */
export function getSocketUrl() {
  const fromEnv = trimSlash(process.env.REACT_APP_SOCKET_URL);
  if (fromEnv) {
    return normalizeLocalhostInOrigin(fromEnv);
  }
  if (process.env.NODE_ENV === "development") {
    return "http://127.0.0.1:7000";
  }
  if (typeof window !== "undefined" && window.location && window.location.hostname) {
    let host = window.location.hostname;
    if (host === "localhost" || host === "::1") {
      host = "127.0.0.1";
    }
    return `${window.location.protocol}//${host}:7000`;
  }
  return "http://127.0.0.1:7000";
}
