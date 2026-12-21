// PTO-022: the Auto-plan choice, run alone. Usage: node autoplan.js <script.js>
// Slices autoSolve out of the page script between its two markers and checks it on hand-built candidates:
// the budget of each year holds, picks keep two workdays apart, the best total wins, the gap preference moves a
// tie and never forbids, a pick that crosses the year is charged to both years, and the ok() rule is obeyed.
"use strict";
const fs = require("fs");
const src = fs.readFileSync(process.argv[2], "utf8");
const OPEN = "// >>> AUTOPLAN", CLOSE = "// <<< AUTOPLAN", a = src.indexOf(OPEN), b = src.indexOf(CLOSE);
if (a < 0 || b < a) { console.error("autoplan test: the AUTOPLAN markers are missing"); process.exit(1); }
const autoSolve = new Function(src.slice(a, b) + "\nreturn autoSolve;")();
const c = (a, b, cost, y, more) => Object.assign({ a, b, v: b - a + 1, y0: y || 1, c0: cost, y1: y || 1, c1: 0 }, more);
let n = 0; const fails = [], span = p => p.map(x => `${x.a}-${x.b}`).join(" ") || "none";
const same = (name, got, want) => { n++; if (span(got) !== want) fails.push(`${name}: settled as ${want}; the solver gives ${span(got)}`); };
const NO = { gap: 60, gapW: 0 }, SP = { gap: 60, gapW: 6 };
// 9 days for 4, 4 days for 1 (twice), 18 days for 10
const SET = [c(10, 18, 4), c(100, 103, 1), c(114, 117, 1), c(200, 217, 10), c(300, 308, 4)];
same("budget 10 takes the four cheap breaks", autoSolve(SET, { 1: 10 }, NO), "10-18 100-103 114-117 300-308");
same("budget 1 takes one long weekend, the earlier on a tie", autoSolve(SET, { 1: 1 }, NO), "100-103");
same("budget 0 takes nothing", autoSolve(SET, { 1: 0 }, NO), "none");
same("no candidates", autoSolve([], { 1: 10 }, NO), "none");
same("two breaks one workday apart are never both taken", autoSolve([c(10, 13, 1), c(15, 18, 1)], { 1: 5 }, NO), "10-13");
same("two workdays apart is enough", autoSolve([c(10, 13, 1), c(16, 19, 1)], { 1: 5 }, NO), "10-13 16-19");
same("overlapping positions of one card: the best one", autoSolve([c(10, 13, 1), c(10, 18, 4), c(3, 18, 9)], { 1: 5 }, NO), "10-18");
// the gap preference: three equal weeks, budget for two; spread picks the far pair, and still takes a near break when it is all there is
const W = [c(10, 18, 4), c(31, 39, 4), c(200, 208, 4)];
same("spread prefers the pair farther apart", autoSolve(W, { 1: 8 }, SP), "10-18 200-208");
same("without spread the tie goes to the earlier pair", autoSolve(W, { 1: 8 }, NO), "10-18 31-39");
{ const ten = autoSolve(Array.from({ length: 10 }, (_, k) => c(10 + 21 * k, 13 + 21 * k, 1, 1, { v: 1004 })), { 1: 10 }, SP).length;
  n++; if (ten !== 10) fails.push(`with a sum per PTO day in the score, ten long weekends three weeks apart should all be taken whatever the gap preference; the solver takes ${ten}`); }
{ const few = autoSolve(Array.from({ length: 10 }, (_, k) => c(10 + 7 * k, 12 + 7 * k, 1, 1, { v: 1003 })).concat([c(200, 202, 1, 1, { v: 1003 }), c(300, 302, 1, 1, { v: 1003 })]), { 1: 3 }, SP);
  same("three days among weekly long weekends: no cluster, each pick at least the gap from the last", few, "10-12 73-75 200-202"); }
same("spread forbids nothing", autoSolve(W.slice(0, 2), { 1: 8 }, SP), "10-18 31-39");
// a pick across the year end costs 3 in year 1 and 2 in year 2
const X = [c(100, 108, 4), c(360, 369, 3, 1, { y1: 2, c1: 2 }), c(400, 408, 4, 2)];
same("cross-year pick charged to both years", autoSolve(X, { 1: 7, 2: 6 }, NO), "100-108 360-369 400-408");
same("cross-year pick refused when the second year is short", autoSolve(X, { 1: 7, 2: 1 }, NO), "100-108");
same("second year budget counts what the cross-year pick used", autoSolve(X, { 1: 7, 2: 5 }, NO), "100-108 360-369");
same("ok() refuses a pick, and 18 days off for 10 then beats 17 for 6", autoSolve(SET, { 1: 10 }, { gap: 60, gapW: 0, ok: (k, before) => k.a !== 10 }), "200-217");
same("ok() sees the days already used", autoSolve(SET, { 1: 10 }, { gap: 60, gapW: 0, ok: (k, before) => before + k.c0 <= 5 }), "10-18 100-103");
// time balance (v0.7.61): two picks that pass o.wk and stand closer than the gap lose score, whatever is picked between them
{ const wk = k => k.v >= 9, B = [c(100, 108, 4), c(120, 123, 1), c(140, 148, 4), c(300, 308, 4)];
  same("without time balance the tie goes to the earlier weeks", autoSolve(B, { 1: 9 }, NO), "100-108 120-123 140-148");
  same("time balance moves the second week away, across a long weekend", autoSolve(B, { 1: 9 }, { gap: 60, gapW: 0, wk, wkW: 3 }), "100-108 120-123 300-308"); }
// carried days with a use-by date (PTO-463): day 50 is the date, 3 are carried, 10 in all; what is unused then counts as used after it
{ const run = (k, y, before) => k.a > 50 ? Math.max(before, 3) + k.c0 : before + k.c0, Q = [c(5, 8, 1, 1, { v: 101 }), c(20, 25, 3, 1, { v: 302 }), c(100, 108, 7, 1, { v: 705 }), c(200, 212, 10, 1, { v: 1003 })];
  same("a plan uses the carried days first", autoSolve(Q, { 1: 10 }, { gap: 60, gapW: 0, run }), "20-25 100-108");
  same("days that keep are never spent on the carried ones", autoSolve(Q.slice(3), { 1: 10 }, { gap: 60, gapW: 0, run }), "none"); }
if (fails.length) { console.error(`autoplan test: ${fails.length} FAILED`); fails.forEach(f => console.error("  " + f)); process.exit(1); }
console.log(`autoplan test: ${n} settled cases pass`);
