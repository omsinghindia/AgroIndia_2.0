/** Uttar Pradesh district names only — same order as upMapDistricts.js */
const upMapDistricts = require("./upMapDistricts");
module.exports = upMapDistricts.map((row) => row.District);
