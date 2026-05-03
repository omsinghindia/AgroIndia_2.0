/**
 * Live API smoke test — run with Express + MongoDB already up:
 *   cd server && npm start
 *   cd server && node scripts/verify-api-live.js
 *
 * Env: API_BASE (default http://127.0.0.1:8000)
 */
"use strict";

const http = require("http");
const https = require("https");
const { URL } = require("url");

const BASE = (process.env.API_BASE || "http://127.0.0.1:8000").replace(/\/+$/, "");
const TIMEOUT_MS = Number(process.env.API_VERIFY_TIMEOUT_MS || 20000);

function request(urlString, { method = "GET", body = null, timeout = TIMEOUT_MS } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlString);
    const lib = u.protocol === "https:" ? https : http;
    const port = u.port || (u.protocol === "https:" ? 443 : 80);
    const payload = body != null ? JSON.stringify(body) : null;
    const opts = {
      hostname: u.hostname,
      port,
      path: u.pathname + u.search,
      method,
      headers: payload
        ? {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(payload),
          }
        : {},
    };

    const req = lib.request(opts, (res) => {
      const chunks = [];
      res.on("data", (d) => chunks.push(d));
      res.on("end", () => {
        resolve({
          status: res.statusCode,
          body: Buffer.concat(chunks).toString("utf8"),
        });
      });
    });

    req.on("error", reject);
    req.setTimeout(timeout, () => {
      req.destroy(new Error(`timeout after ${timeout}ms`));
    });
    if (payload) req.write(payload);
    req.end();
  });
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function run() {
  const results = [];
  let sampleDistrict = "Lucknow";

  async function step(name, fn) {
    try {
      await fn();
      console.log("PASS:", name);
      results.push({ name, ok: true });
    } catch (e) {
      console.error("FAIL:", name, "-", e.message);
      results.push({ name, ok: false, error: e.message });
    }
  }

  console.log("API smoke test against", BASE, "\n");

  await step("GET / (root)", async () => {
    const { status, body } = await request(`${BASE}/`);
    assert(status === 200, `expected 200, got ${status}`);
    assert(/hello/i.test(body), "body should mention Hello");
  });

  await step("GET /district/names", async () => {
    const { status, body } = await request(`${BASE}/district/names`);
    assert(status === 200, `expected 200, got ${status}`);
    const j = JSON.parse(body);
    assert(Array.isArray(j) && j.length > 0, "expected non-empty JSON array");
    if (j[0]) sampleDistrict = j[0];
  });

  await step("GET /district/:district (taluka list)", async () => {
    const enc = encodeURIComponent(sampleDistrict);
    const { status, body } = await request(`${BASE}/district/${enc}`);
    assert(status === 200, `expected 200, got ${status}`);
    const j = JSON.parse(body);
    assert(Array.isArray(j), "expected JSON array");
  });

  await step("POST /farmer/farmerlogin (invalid → JSON error)", async () => {
    const { status, body } = await request(`${BASE}/farmer/farmerlogin`, {
      method: "POST",
      body: { Mobilenum: "0000000000", Password: "deadbeef" },
    });
    assert(
      status === 200 || status === 503,
      `expected 200 or 503, got ${status}`
    );
    if (status === 503) {
      const j = JSON.parse(body);
      assert(j.error || j.status === "error", "expected error payload on 503");
      return;
    }
    const j = JSON.parse(body);
    assert(j.status === "error" || j.error, "expected error payload");
  });

  await step("POST /admin/login (invalid → JSON error)", async () => {
    const { status, body } = await request(`${BASE}/admin/login`, {
      method: "POST",
      body: { Username: "___not_a_real_admin___", Password: "deadbeef" },
    });
    assert(
      status === 200 || status === 503,
      `expected 200 or 503, got ${status}`
    );
    if (status === 503) {
      const j = JSON.parse(body);
      assert(j.error || j.status === "error", "expected error payload on 503");
      return;
    }
    const j = JSON.parse(body);
    assert(j.status === "error" || j.error, "expected error payload");
  });

  await step("GET /scheme/allactivescheme", async () => {
    const { status, body } = await request(`${BASE}/scheme/allactivescheme`);
    assert(status === 200, `expected 200, got ${status}`);
    JSON.parse(body);
  });

  await step("GET /scheme/list", async () => {
    const { status, body } = await request(`${BASE}/scheme/list`);
    assert(status === 200, `expected 200, got ${status}`);
    JSON.parse(body);
  });

  await step("GET /admin/findallfarmers", async () => {
    const { status, body } = await request(`${BASE}/admin/findallfarmers`);
    assert(status === 200, `expected 200, got ${status}`);
    JSON.parse(body);
  });

  await step("GET /farmer/day_wise_price", async () => {
    const { status, body } = await request(`${BASE}/farmer/day_wise_price`);
    assert(status === 200, `expected 200, got ${status}`);
    JSON.parse(body);
  });

  const failed = results.filter((r) => !r.ok);
  console.log("\n---");
  console.log(
    failed.length === 0
      ? `All ${results.length} checks passed.`
      : `${failed.length} of ${results.length} failed.`
  );
  if (failed.length) {
    console.log("Fix: start MongoDB, then from server/ run npm start (ports 8000 + 7000).");
    process.exit(1);
  }
}

run().catch((e) => {
  console.error("Fatal:", e.message);
  console.error("Is the API running?", BASE);
  process.exit(1);
});
