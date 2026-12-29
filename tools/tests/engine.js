// PTO-111, rewritten for PTO-117: engine regression test. Usage: node engine.js <script.js> <fixtures.json>
// Slices the suggestion engine out of the page script between its two markers, runs it over a
// hand-built calendar (no page, no data block) and compares each anchor's LADDER with the settled
// one: the core, the rungs each side, the break at rest, and named combinations of the two sides.
// The anchors are built the way computeSugs() builds them: a holiday, or a reminder on a day off,
// is a FREE anchor on its off-block; a reminder taken as PTO on a workday anchors on that day.
// It then checks, for every Federal holiday on every schedule in the fixtures, the rules that hold
// for any ladder: the sides add, nothing is removed, no break strands a lone workday (one the schedule
// itself leaves alone is not stranded, PTO-012), and no break runs past 80 days (60 until PTO-286).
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

// PTO-012: off2, when given, is the days off of every other week (a two-week schedule such as a 9/80).
// Weeks are counted from the Sunday on or before January 1, as the page counts them.
// cycle, when given, is a rotation counted from a first day on (1 is a day off); first is that day.
// long, when given, is a long mandated break [from, to]: days off that no break may hold or cross.
function world(off, off2, cycle, first, long) {
  const offDow = (off || []).map(d => DOW.indexOf(d)), off2Dow = (off2 || off || []).map(d => DOW.indexOf(d)), H = new Set(HOL);
  const MINI = C.leadIn, MAXI = NDAYS + C.leadOut - 1;
  const dowOf = i => new Date(D0 + i * DAY).getUTCDay();
  const W0 = new Date(D0).getUTCDay(), par = i => ((Math.floor((i + W0) / 7) % 2) + 2) % 2;
  const c0 = cycle ? idx(first) : 0, cyc = i => cycle[((i - c0) % cycle.length + cycle.length) % cycle.length];
  const schedOff = i => cycle ? !!cyc(i) : (par(i) ? off2Dow : offDow).includes(dowOf(i));
  const L0 = long ? idx(long[0]) : 1, L1 = long ? idx(long[1]) : 0, inLong = i => i >= L0 && i <= L1;
  const regOff = i => (schedOff(i) || H.has(i)) && !inLong(i);
  const wrkAt = () => false;
  const loneBySched = i => !schedOff(i) && schedOff(i - 1) && schedOff(i + 1);
  const inRange = i => i >= 0 && i < NDAYS, isPast = () => false;
  const isWork = i => inRange(i) && !isPast(i) && !regOff(i) && !inLong(i);
  const range = (x, y) => Array.from({ length: y - x + 1 }, (_, k) => x + k);
  const runAround = (i, f) => { let p = i, q = i; while (p - 1 >= MINI && f(p - 1)) p--; while (q + 1 <= MAXI && f(q + 1)) q++; return [p, q]; };
  // eval in a function scope does not leak const, so the engine returns what the test needs
  const E = new Function("isWork", "regOff", "inRange", "isPast", "runAround", "range", "MINI", "MAXI", "NDAYS", "loneBySched", "wrkAt",
    engine + "\nreturn { ladderFor, breakAt };")(isWork, regOff, inRange, isPast, runAround, range, MINI, MAXI, NDAYS, loneBySched, wrkAt);
  const free = i => E.ladderFor({ block: runAround(i, regOff), keep: null });
  const holiday = free, reminder = i => isWork(i) ? E.ladderFor({ block: null, keep: i }) : free(i);
  return { holiday, reminder, breakAt: E.breakAt, isWork, loneBySched, inLong };
}

const fails = [];
let n = 0;
const span = x => `${md(x.start)}-${md(x.end)}`;
const same = (name, what, got, want) => { if (String(got) !== String(want)) fails.push(`${name}: ${what} is settled as ${want}; the engine gives ${got}`); };
for (const c of FX.cases) {
  n++;
  try {
    const W = world(c.off), lad = c.holiday ? W.holiday(idx(c.holiday)) : W.reminder(idx(c.reminder));
    same(c.name, "the core", `${md(lad.core.lo)}-${md(lad.core.hi)}`, c.core);
    same(c.name, "the core's PTO days", lad.core.days.map(md).join(",") || "none", (c.corePto || []).join(",") || "none");
    same(c.name, "the left rungs (first day)", lad.L.map(x => md(x.edge)).join(",") || "none", c.left.join(",") || "none");
    same(c.name, "the right rungs (last day)", lad.R.map(x => md(x.edge)).join(",") || "none", c.right.join(",") || "none");
    const at = (l, r) => (l <= lad.L.length && r <= lad.R.length) ? W.breakAt(lad, l, r) : null;
    const line = x => x ? `${span(x)}, ${x.total} days off, ${x.days.length} PTO` : "no such step";
    if (!lad.rest) fails.push(`${c.name}: the engine gives no break at rest`);
    else { same(c.name, "the level at rest", `L${lad.rest[0]} R${lad.rest[1]}`, `L${c.rest.l} R${c.rest.r}`);
      same(c.name, "the break at rest", line(at(...lad.rest)), `${c.rest.span}, ${c.rest.total} days off, ${c.rest.pto} PTO`); }
    for (const k of c.breaks || []) { const x = at(k.l, k.r);
      same(c.name, `L${k.l} R${k.r}`, x ? span(x) : "no such step", k.span);
      if (x && k.total != null) same(c.name, `L${k.l} R${k.r} days off`, x.total, k.total);
      if (x && k.pto != null) same(c.name, `L${k.l} R${k.r} PTO`, x.days.length, k.pto); }
  } catch (e) { fails.push(`${c.name}: the engine threw: ${e.message}`); }
}
// The rules every ladder obeys, over every Federal holiday on each schedule.
for (const t of FX.rules) {
  n++;
  try {
    const W = world(t.off, t.off2, t.cycle, t.first, t.long), seen = new Set(); let groups = 0;
    for (const h of HOL) {
      if (W.inLong(h)) continue;                          // a holiday inside a long mandated break anchors no card
      const lad = W.holiday(h); if (seen.has(lad.core.lo)) continue; seen.add(lad.core.lo);
      const who = `${t.name}, ${md(h)}`;
      if (lad.rest) groups++;
      if (lad.L.length > 4 || lad.R.length > 4) fails.push(`${who}: more than four steps on a side`);   // PTO-286: three until v0.8.r
      if (lad.rest && !W.breakAt(lad, ...lad.rest).days.length) fails.push(`${who}: the break at rest costs no PTO`);
      for (let l = 0; l <= lad.L.length; l++) for (let r = 0; r <= lad.R.length; r++) {
        const x = W.breakAt(lad, l, r), tag = `${who} L${l} R${r} (${span(x)})`;
        if (x.start !== W.breakAt(lad, l, 0).start || x.end !== W.breakAt(lad, 0, r).end) fails.push(`${tag}: the sides do not add`);
        if (l && x.start >= W.breakAt(lad, l - 1, r).start) fails.push(`${tag}: a left step did not move the first day back`);
        if (r && x.end <= W.breakAt(lad, l, r - 1).end) fails.push(`${tag}: a right step did not move the last day forward`);
        if (!x.days.every(W.isWork)) fails.push(`${tag}: a PTO day falls on a day off`);
        let w = 0; for (let k = x.start; k <= x.end; k++) if (W.isWork(k)) w++;
        if (w !== x.days.length) fails.push(`${tag}: ${w} workdays inside the break but ${x.days.length} PTO days`);
        if (W.isWork(x.start - 1) && !W.isWork(x.start - 2) && !W.loneBySched(x.start - 1)) fails.push(`${tag}: strands ${md(x.start - 1)}`);
        if (W.isWork(x.end + 1) && !W.isWork(x.end + 2) && !W.loneBySched(x.end + 1)) fails.push(`${tag}: strands ${md(x.end + 1)}`);
        if (x.total > 80) fails.push(`${tag}: runs ${x.total} days`);   // PTO-286: 60 until v0.8.r; four rungs on 4/4 reach 69
        if (W.isWork(x.end) && !W.inLong(x.end + 1)) fails.push(`${tag}: ends on a workday`);
        for (let k = x.start; k <= x.end; k++) if (W.inLong(k)) { fails.push(`${tag}: holds a day of a long mandated break`); break; }
      }
    }
    if (groups !== t.groups) fails.push(`${t.name}: settled ${t.groups} anchors with a card, the engine gives ${groups}`);
  } catch (e) { fails.push(`${t.name}: the engine threw: ${e.message}`); }
}
if (fails.length) {
  console.error(`engine test: ${fails.length} difference(s) in ${n} settled cases`);
  for (const f of fails) console.error("  - " + f);
  process.exit(1);
}
console.log(`engine test: ${n} settled cases pass`);
