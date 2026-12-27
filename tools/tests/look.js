// PTO-629: pictures of the page's states for the visual review (docs/ui-review.md).
//   node tools/tests/look.js [out folder] [--only a,b] [--at 1440,390] [--dark] [--theme hiroshige] [--sheets]
// One PNG a state, mode (Basic, Advanced) and window width, in out/look by default; --sheets joins this run's into sheet-*.png, four desktops or eight phones on each.
"use strict";
const fs = require("fs"), path = require("path"), { STATES, launch, pool } = require("./ui-lib.js");
const av = process.argv.slice(2), opt = k => { const i = av.indexOf(k); return i < 0 ? null : av[i + 1]; };
const out = av[0] && !av[0].startsWith("--") ? av[0] : path.join(__dirname, "../../out/look"), only = opt("--only")?.split(","), at = (opt("--at") || "1440").split(",").map(Number), dark = av.includes("--dark"), theme = opt("--theme") || "";
(async () => {
  fs.mkdirSync(out, { recursive: true }); const L = await launch(), jobs = [], bad = [], made = [];
  for (const st of STATES) { if (only && !only.includes(st[0])) continue;
    for (const basic of st[1] === "a" ? [false] : st[1] === "b" ? [true] : [true, false]) for (const w of at) jobs.push(async () => {
      const n = `${st[0]}-${basic ? "basic" : "advanced"}-${w}${dark ? "-dark" : ""}${theme ? "-" + theme : ""}`;
      try { const p = await L.show(st, { w, dark, theme, basic }); await p.screenshot({ path: path.join(out, n + ".png") }); made.push([w, n]); bad.push(...p.errors); await p.context().close(); } catch (e) { bad.push(`${n}: ${e.message.split("\n")[0]}`); } }); }
  await pool(jobs);
  if (av.includes("--sheets")) { const set = `${dark ? "-dark" : ""}${theme ? "-" + theme : ""}`; for (const w of at) { const names = made.filter(m => m[0] === w).map(m => m[1]).sort(), k = w < 700 ? 8 : 4;
    for (let i = 0; i < names.length; i += k) await L.sheet(names.slice(i, i + k).map(n => path.join(out, n + ".png")), path.join(out, `sheet-${w}${set}-${String(i / k + 1).padStart(2, "0")}.png`), w < 700 ? 4 : 2); } }
  await L.close(); console.log(`${jobs.length} pictures in ${out}`); if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
})();
