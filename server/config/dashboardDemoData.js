/**
 * Shown when the farmer collection is empty so the admin UI still shows charts.
 */
module.exports.demoRegistrationTrend = function demoRegistrationTrend() {
  const now = new Date();
  const out = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      label: d.toLocaleString("en-IN", { month: "short", year: "numeric" }),
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      count: [38, 52, 64, 71, 84, 91][5 - i],
    });
  }
  return out;
};

module.exports.demoTopDistricts = function demoTopDistricts() {
  return [
    { district: "Lucknow", count: 48 },
    { district: "Kanpur Nagar", count: 36 },
    { district: "Varanasi", count: 31 },
    { district: "Allahabad", count: 28 },
    { district: "Ghaziabad", count: 26 },
    { district: "Agra", count: 22 },
    { district: "Meerut", count: 19 },
    { district: "Gorakhpur", count: 17 },
  ];
};
