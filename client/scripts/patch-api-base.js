const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..", "src");
const importLine = 'import { API_BASE } from "config/apiBase";\n';

function walk(d, acc = []) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p, acc);
    else if (f.name.endsWith(".js")) acc.push(p);
  }
  return acc;
}

for (const file of walk(root)) {
  if (file.includes(`${path.sep}config${path.sep}apiBase.js`)) continue;
  let s = fs.readFileSync(file, "utf8");
  if (!s.includes("http://localhost:8000")) continue;
  if (!s.includes("config/apiBase")) {
    const firstImport = s.indexOf("import ");
    if (firstImport === -1) continue;
    s = s.slice(0, firstImport) + importLine + s.slice(firstImport);
  }
  // fetch("http://localhost:8000/foo") -> fetch("" + API_BASE + "/foo")
  s = s.replace(/http:\/\/localhost:8000\//g, '" + API_BASE + "/');
  // bare origin e.g. const API = "http://localhost:8000"
  s = s.replace(/"http:\/\/localhost:8000"/g, '"" + API_BASE');
  s = s.replace(/'http:\/\/localhost:8000'/g, "'' + API_BASE");
  fs.writeFileSync(file, s, "utf8");
  console.log("patched", path.relative(root, file));
}
