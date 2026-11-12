// PTO-111: engine regression test. Usage: node engine.js <script.js> <fixtures.json>
// Slices the suggestion engine out of the page script between its two markers, runs it over a
// hand-built calendar (no page, no data block) and compares the cards with the settled sets.
// The anchors are built the way computeSugs() builds them: a holiday is a FREE anchor on its
// off-block; a reminder on a workday is a WORKDAY anchor whose core runs to the next day off.
"use strict";
const fs = require("fs");
const [scriptPath, fixPath] = process.argv.slice(2);
const src = fs.readFileSync(scriptPath, "utf8");
const FX = JSON.parse(fs.readFileSync(fixPath, "utf8"));
const OPEN = "// >>> ENGINE", CLOSE = "// <<< ENGINE";
const a = src.indexOf(OPEN), b = src.indexOf(CLOSE);
if (a < 0 || b < a || src.indexOf(OPEN, a + 1) >= 0 || src.indexOf(CLOSE, b + 1) >= 0) {
  console.error("engine test: the ENGINE markers are missing or repeated in " + scriptPath);
  process.exit(1);
}
const engine = src.slice(a, b);

const C = FX.calendar, Y = C.year, DAY = 864e5;
const D0 = Date.UTC(Y, 0, 1), NDAYS = Math.round((Date.UTC(Y + 1, 0, 1) - D0) / DAY);
const idx = md => { const [m, d] = md.split("/").map(Number); return Math.round((Date.UTC(Y, m - 1, d) - D0) / DAY); };
const md = i => { const t = new Date(D0 + i * DAY); return String(t.getUTCMonth() + 1).padStart(2, "0") + "/" + String(t.getUTCDate()).padStart(2, "0"); };
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOL = Object.values(C.holidays).map(idx).sort((x, y) => x - y);

function world(off) {
  const offDow = off.map(d => DOW.indexOf(d)), H = new Set(HOL);
  const MINI = C.leadIn, MAXI = NDAYS + C.leadOut - 1, S = { maxGap: C.maxGap, maxSpan: C.maxSpan };
  const dowOf = i => new Date(D0 + i * DAY).getUTCDay();
  const regOff = i => offDow.includes(dowOf(i)) || H.has(i);
  const inRange = i => i >= 0 && i < NDAYS, isPast = () => false;
  const isWork = i => inRange(i) && !isPast(i) && !regOff(i);
  const range = (x, y) => Array.from({ length: y - x + 1 }, (_, k) => x + k);
  const runAround = (i, f) => { let p = i, q = i; while (p - 1 >= MINI && f(p - 1)) p--; while (q + 1 <= MAXI && f(q + 1)) q++; return [p, q]; };
  // eval in a function scope does not leak const, so the engine returns what the test needs
  const E = new Function("isWork", "regOff", "inRange", "isPast", "runAround", "range", "MINI", "MAXI", "NDAYS", "S",
    engine + "\nreturn { movesFor, runFwd };")(isWork, regOff, inRange, isPast, runAround, range, MINI, MAXI, NDAYS, S);
  // PTO-115: `hol` says the anchor touches a holiday, as computeSugs() sets it.
  const holAt = k => { if (!regOff(k)) return false; const [lo, hi] = runAround(k, regOff); for (let d = lo; d <= hi; d++) if (H.has(d)) return true; return false; };
  // PTO-119: the week boundary, as computeSugs() sets it: the first weekly day off counting from Sunday.
  const wk = Math.min(...offDow), wkStart = i => { let k = i; while (dowOf(k) !== wk) k--; return k; };
  const holiday = i => { const [lo, hi] = runAround(i, regOff); return { lo, list: E.movesFor({ block: [lo, hi], core: [], keep: null, hol: true, wkStart: wkStart(lo) }) }; };
  const reminder = i => {
    if (!isWork(i)) { const [lo, hi] = runAround(i, regOff); return E.movesFor({ block: [lo, hi], core: [], keep: null, hol: holAt(i), wkStart: wkStart(lo) }); }
    return E.movesFor({ block: null, core: [i], keep: i, hol: holAt(i - 1) || holAt(E.runFwd(i) + 1), wkStart: wkStart(i) });
  };
  return { holiday, reminder };
}

const fails = [];
let n = 0;
const show = list => list.map(s => `${s.total} days off for ${s.days.length} PTO (${s.move}, ${md(s.start)}-${md(s.end)})`).join("\n        ");
for (const c of FX.cases) {
  n++;
  let list;
  try { const W = world(c.off); list = c.holiday ? W.holiday(idx(c.holiday)).list : W.reminder(idx(c.reminder)); }
  catch (e) { fails.push(`${c.name}: the engine threw: ${e.message}`); continue; }
  const got = list.map(s => s.total);
  if (got.join(" / ") !== c.cards.join(" / ")) {
    fails.push(`${c.name}: settled ${c.cards.join(" / ")}, engine gives ${got.join(" / ") || "no cards"}\n        ${show(list)}`);
    continue;
  }
  for (const [total, want] of Object.entries(c.pto || {})) {
    const card = list.find(s => s.total === Number(total)), have = card.days.map(md);
    if (have.join(",") !== want.join(",")) fails.push(`${c.name}: the ${total}-day card should take ${want.join(", ")}; engine takes ${have.join(", ")}`);
  }
}
for (const t of FX.totals) {
  n++;
  try {
    const W = world(t.off), seen = new Set(); let groups = 0, cards = 0;
    for (const h of HOL) { const g = W.holiday(h); if (seen.has(g.lo)) continue; seen.add(g.lo); if (g.list.length) { groups++; cards += g.list.length; } }
    if (groups !== t.groups || cards !== t.cards) fails.push(`${t.name}: settled ${t.groups} groups / ${t.cards} cards, engine gives ${groups} / ${cards}`);
  } catch (e) { fails.push(`${t.name}: the engine threw: ${e.message}`); }
}
if (fails.length) {
  console.error(`engine test: ${fails.length} of ${n} settled cases changed`);
  for (const f of fails) console.error("  - " + f);
  process.exit(1);
}
console.log(`engine test: ${n} settled cases pass`);
