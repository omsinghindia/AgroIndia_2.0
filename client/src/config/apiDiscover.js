import { getApiBase } from "./apiBase";

export const API_BASE_STORAGE_KEY = "growfarm_resolved_api_base_v2";

function storageGet() {
  try {
    return sessionStorage.getItem(API_BASE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storageSet(value) {
  try {
    if (value === null || value === undefined) sessionStorage.removeItem(API_BASE_STORAGE_KEY);
    else sessionStorage.setItem(API_BASE_STORAGE_KEY, value);
  } catch {
    /* ignore */
  }
}

/** Relative (CRA proxy) — stored as __RELATIVE__ */
const REL_MARKER = "__RELATIVE__";

function toStored(base) {
  return base === "" ? REL_MARKER : base;
}

function fromStored(stored) {
  return stored === REL_MARKER ? "" : stored;
}

/**
 * True if /admin/searchfarmers returns JSON (array or API error object), not HTML shell.
 */
async function probeSearchFarmers(base, timeoutMs = 6000) {
  const path =
    base === "" ? "/admin/searchfarmers" : `${base.replace(/\/$/, "")}/admin/searchfarmers`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(path, {
      method: "GET",
      cache: "no-store",
      signal: ctrl.signal,
    });
    clearTimeout(t);
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("json")) return false;
    const data = await res.json();
    return Array.isArray(data) || (data && typeof data === "object" && "status" in data);
  } catch {
    clearTimeout(t);
    return false;
  }
}

/**
 * Returns a working API base: "" (proxy), or "http://127.0.0.1:8000", etc.
 * Caches in sessionStorage when found.
 */
export async function discoverWorkingApiBase() {
  const preferred = getApiBase();
  const candidates = [];
  const push = (b) => {
    if (!candidates.includes(b)) candidates.push(b);
  };

  const cached = storageGet();
  if (cached) push(fromStored(cached));

  push(preferred);
  push("");
  push("http://127.0.0.1:8000");

  for (const base of candidates) {
    if (await probeSearchFarmers(base)) {
      storageSet(toStored(base));
      return base;
    }
  }

  storageSet(null);
  return preferred;
}

export function clearResolvedApiBase() {
  storageSet(null);
}
