// Function and byte coverage of script.js under the named page cases (V8 block coverage, the union over every page the cases opened)
const fs = require("fs"); const C = JSON.parse(fs.readFileSync(process.env.COV || "/tmp/pto-cov.json", "utf8")); const scr = fs.readFileSync(require("path").resolve(__dirname, "../../../build/page/script.js"), "utf8");
const fn = new Map(); let base = null, len = null;
// per page: build a "covered" byte map, then union
let U = null;
for (const pg of C) for (const e of pg) { if (e.at < 0) continue; const start = e.at - scr.indexOf("// ---------- taxonomy ----------"); base = start; len = e.len; const m = new Uint8Array(e.len);
  // V8: ranges nest; apply in order of (start asc, size desc) so inner ranges override outer
  const rs = []; for (const f of e.functions) { for (const r of f.ranges) rs.push(r); const k = f.ranges[0].startOffset + ":" + f.functionName; fn.set(k, Math.max(fn.get(k) || 0, f.ranges[0].count), 0); if (!fn.meta) fn.meta = new Map(); fn.meta.set(k, f); }
  rs.sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset); for (const r of rs) m.fill(r.count > 0 ? 1 : 2, r.startOffset, r.endOffset);
  if (!U) U = new Uint8Array(e.len); for (let i = 0; i < e.len; i++) if (m[i] === 1) U[i] = 1; else if (m[i] === 2 && U[i] === 0) U[i] = 2; }
const a = base, b = base + scr.length; let cov = 0, un = 0; for (let i = a; i < b; i++) { if (U[i] === 1) cov++; else if (U[i] === 2) un++; }
const inScr = [...fn].filter(([k]) => { const o = +k.split(":")[0]; return o >= a && o < b; }); const named = inScr.filter(([k]) => k.split(":")[1]);
console.log("script bytes", scr.length, "covered", cov, "uncovered", un, "pct", (100 * cov / (cov + un)).toFixed(1));
console.log("functions (all, incl. arrow/anonymous)", inScr.length, "never called", inScr.filter(([, c]) => !c).length, "pct called", (100 * inScr.filter(([, c]) => c).length / inScr.length).toFixed(1));
const never = named.filter(([, c]) => !c).map(([k]) => { const f = fn.meta.get(k); return [k.split(":")[1], f.ranges[0].endOffset - f.ranges[0].startOffset, scr.slice(0, f.ranges[0].startOffset - a).split("\n").length]; }).sort((x, y) => y[1] - x[1]);
console.log("named functions", named.length, "never called", never.length); console.log(never.slice(0, 45).map(x => `${x[0]}(L${x[2]},${x[1]}b)`).join(" "));
// uncovered bytes by section
const secs = [...scr.matchAll(/^\/\/ ---------- (.{0,60})/gm)].map(m => [m.index, m[1]]); secs.push([scr.length, "end"]);
for (let i = 0; i < secs.length - 1; i++) { let c = 0, u = 0; for (let j = a + secs[i][0]; j < a + secs[i + 1][0]; j++) { if (U[j] === 1) c++; else if (U[j] === 2) u++; } console.log(String(Math.round(100 * c / Math.max(1, c + u))).padStart(3) + "%", String(c + u).padStart(6), secs[i][1].slice(0, 70)); }
