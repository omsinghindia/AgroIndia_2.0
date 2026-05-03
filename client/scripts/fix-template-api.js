const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..", "src");

function walk(d, acc = []) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p, acc);
    else if (f.name.endsWith(".js")) acc.push(p);
  }
  return acc;
}

const needle = '" + API_BASE + "/';
const repl = "${API_BASE}/";

for (const file of walk(root)) {
  let s = fs.readFileSync(file, "utf8");
  if (!s.includes(needle)) continue;
  const n = s.split(needle).length - 1;
  s = s.split(needle).join(repl);
  fs.writeFileSync(file, s, "utf8");
  console.log("fixed", n, path.relative(root, file));
}
