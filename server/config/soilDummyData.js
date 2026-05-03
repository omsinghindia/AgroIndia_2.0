/**
 * Deterministic sample soil profiles (1000 ha scale) for analytics when DB has no row.
 * District names should match upMapDistricts / client UP list; any string still gets a stable profile.
 */
const upDistrictNames = require("./upDistrictNames");

function districtSeed(name) {
  let h = 2166136261;
  const s = String(name || "");
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a) {
  return function next() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SOIL_POOL = [
  "Alluvial",
  "Loam",
  "Clay loam",
  "Sandy loam",
  "Red & yellow",
  "Black cotton (patches)",
  "Sodic / saline patches",
  "Lateritic (pockets)",
];

/**
 * @param {string} district
 * @returns {{ Soil: string, Area: number, Persantage: number }[]}
 */
function buildDummySoil(district) {
  const rng = mulberry32(districtSeed(district));
  const shuffled = [...SOIL_POOL].sort(() => rng() - 0.5);
  const count = 4 + Math.floor(rng() * 3);
  const uniqueSoils = shuffled.slice(0, Math.min(count, SOIL_POOL.length));
  const weights = uniqueSoils.map(() => 0.35 + rng() * 0.65);
  const sumW = weights.reduce((a, b) => a + b, 0);
  const totalArea = 320 + Math.floor(rng() * 520);

  return uniqueSoils.map((Soil, i) => {
    const share = weights[i] / sumW;
    const Area = Math.round(totalArea * share * 10) / 10;
    const Persantage = Math.round(share * 1000) / 10;
    return { Soil, Area, Persantage };
  });
}

module.exports = {
  upDistrictNames,
  buildDummySoil,
};
