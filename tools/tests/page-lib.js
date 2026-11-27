// PTO-195: the headless page harness shared by tools/tests/page.js. It assembles the page the way build/build.sh does
// (template + script + the data block built from build/source), serves it to headless Chrome on a made-up origin so localStorage works,
// freezes the clock at 11/26/2026 so every day of 2027 and 2028 stays in the future whatever day the test runs on, and
// installs T: helpers that act on the page through its own controls (calendar cells, card bars, Day details rows, the
// reminder form, Auto-plan's buttons) and read back what it shows.
"use strict";
const fs = require("fs"), path = require("path");
const top = path.resolve(__dirname, "../..");

function findPlaywright() {
  const tries = ["playwright", "playwright-core", "/opt/npm-tools/node_modules/playwright", path.join(process.env.NODE_PATH || "", "playwright")];
  for (const t of tries) { try { return require(t); } catch (e) {} }
  try { const g = require("child_process").execSync("npm root -g", { encoding: "utf8" }).trim(); return require(path.join(g, "playwright")); } catch (e) {}
  return null;
}
function findChrome() {
  for (const p of [process.env.PTO_CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]) if (p && fs.existsSync(p)) return p;
  return null;   // playwright's own browser, if it has one
}
// The data block, built from build/source the way build/build.sh builds it, in a temporary folder. The tracked
// build/work/data2.js is not used: it is restored after every publish and is not kept level with the source tables.
// PTO_DATA names a data2.js to use instead.
function dataBlock() {
  if (process.env.PTO_DATA) return fs.readFileSync(process.env.PTO_DATA, "utf8");
  const os = require("os"), cp = require("child_process"), src = path.join(top, "build/source"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pto-data-"));
  try { for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(tmp, f));
    for (const py of ["build.py", "taxonomy.py"]) cp.execFileSync("python3", [path.join(top, "build/scripts", py)], { cwd: tmp, stdio: ["ignore", "ignore", "inherit"] });
    return fs.readFileSync(path.join(tmp, "data2.js"), "utf8"); }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
function assemble(scriptPath) {
  const t = fs.readFileSync(path.join(top, "build/page/template.html"), "utf8");
  const s = fs.readFileSync(scriptPath || path.join(top, "build/page/script.js"), "utf8"), d = dataBlock();
  return t.replace("/*SCRIPT*/", () => s).replace("/*DATA*/", () => d);
}
const NOW = "2026-11-26T12:00:00", URL = "http://pto.test/";

// Everything below this line runs inside the page.
function install() {
  const T = window.T = {};
  const pad = n => String(n).padStart(2, "0");
  T.day = s => { const [m, d, y] = s.split("/").map(Number); return dayIndex(y, m - 1, d); };
  T.md = i => { const d = dateOf(i); return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}`; };
  T.reset = () => { localStorage.clear(); applyScenario(null); YF.sug = new Set(YEARS); YF.sel = new Set([YEAR]); paintYearPills(); ptoChanged(); renderTree(); };
  T.click = i => CELLS.get(i).click();
  T.pipEl = (g, side, n) => [...document.querySelectorAll("#sugs .pip")].find(p => p.dataset.g === g && p.dataset.side === side && +p.dataset.n === n && !p.disabled) || null;
  T.pip = (g, side, n) => { const p = T.pipEl(g, side, n); if (!p) return false; p.click(); return true; };
  T.cardEl = g => { const p = [...document.querySelectorAll("#sugs .pip")].find(p => p.dataset.g === g); return p ? p.closest(".sug") : null; };
  T.centre = g => { const c = T.cardEl(g); if (!c) return false; c.querySelector(".sugc").click(); return true; };
  // What a card reads: its figures, whether its centre is on, how many bars are lit each side, the Auto tag.
  T.read = g => { const c = T.cardEl(g); if (!c) return null; const q = s => c.querySelector(s).textContent, num = s => +(/\d+/.exec(s) || [NaN])[0];
    const lit = side => [...c.querySelectorAll(".pip.lit")].filter(p => p.dataset.side === side).length;
    return { key: g, on: c.querySelector(".sugc").getAttribute("aria-pressed") === "true", off: num(q(".ratio")), when: q(".when"), pto: num(q(".cost")), ratio: (/[\d.]+(?=×)/.exec(q(".cost")) || [""])[0], L: lit("L"), R: lit("R"), auto: q(".tag.auto") === "Auto" }; };
  T.cards = () => SUGS.map(G => G.key).filter(g => T.cardEl(g));
  T.cardAt = i => SUGS.filter(G => G.lad.core.lo <= i && G.lad.core.hi >= i).map(G => G.key);
  T.ev = name => [...BY_ID.values()].find(e => e.n === name) || [...BY_ID.values()].find(e => e.n.startsWith(name));
  // One step of an event from its Day details row, the way a user clicks it.
  T.stepAt = (id, i) => { selDay = i; renderDetail(); const li = document.querySelector(`#detail li.step[data-ev="${id}"]`); if (!li) return false; li.click(); return true; };
  T.toTier = (id, i, tier) => { for (let n = 0; n < 5 && BY_ID.get(id).tier !== tier; n++) if (!T.stepAt(id, i)) return false; return BY_ID.get(id).tier === tier; };
  // An event on day i that loads Off, can be stepped through On Planner and Official, and is a one-day event.
  T.evOn = (i, skip) => at(i).find(e => e instanceof Ent && e.t0 >= 4 && !NO_MAJOR.has(topOf(e.home)) && (DAYS_OF.get(e.id) || []).every((k, x, a) => !a.includes(k - 1) && !a.includes(k + 1)) && !(skip || []).includes(e.id)) || null;
  T.remind = (i, name) => { const d = dateOf(i); $("pers-date").value = `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`; $("pers-name").value = name || "Test"; $("pers-form").requestSubmit();
    const p = PERS.find(p => p.m === d.getMonth() + 1 && p.d === d.getDate()); if (!p) return null;
    for (let n = 0; n < 3 && !(p.ev.length === 1 && p.ev[0][0] === i); n++) document.querySelector(`#pers-list .rep[data-id="${p.id}"]`).click();   // a later year: the Recurring pill steps to "<year> Only"
    return p.ev.some(([k]) => k === i) ? p.id : null; };
  T.remPto = id => document.querySelector(`#pers-list .ptoadd[data-id="${id}"]`).click();
  T.remOn = id => document.querySelector(`#pers-list .ptoadd[data-id="${id}"]`).getAttribute("aria-pressed") === "true";
  T.pre = (a, b) => { const f = i => { const d = dateOf(i); return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${String(d.getFullYear()).slice(2)}`; }; $("pre-a").value = f(a); $("pre-b").value = b == null ? "" : f(b); $("pre-form").requestSubmit(); };
  T.auto = (k, n) => { document.querySelector(`#au-strat button[data-k="${k}"]`).click(); const inp = $("au-n"); inp.value = n == null ? "" : String(n); inp.dispatchEvent(new Event("input", { bubbles: true })); $("au-go").click(); return $("au-msg").textContent; };
  T.undo = () => { if ($("au-undo").hidden) return false; $("au-undo").click(); return true; };
  T.clear = () => { if ($("clear").disabled) return false; $("clear").click(); $("clear").click(); return true; };
  T.sched = k => $("sp-" + k).click();
  T.weekOff = names => { S.weekOff = DAYNAMES.map(d => names.includes(d)); S.week2 = null; S.rot = null; schedChanged(); };   // the day buttons toggle one day each; this sets the row
  T.noHolidays = () => { for (const h of BANK) { S.bank[h.id] = false; INBANK[h.id] = false; } bankSync(); ptoChanged(); renderTree(); };   // Employer Holidays all unticked in Inputs
  T.holiday = (id, on) => { const box = document.getElementById("bk-" + id); if (box.checked !== on) box.click(); };
  T.save = () => JSON.parse(JSON.stringify(snapshot()));
  T.load = d => applyScenario(d);
  // The plan as the page holds it: days and holders, what was given back, and what every card reads.
  T.state = () => ({ pto: [...PTO].sort((a, b) => a - b), hold: holdRows().map(r => [r[0], r[1], r[2], r[3]]), given: givenRows().map(r => [r[0], r[1], r[2]]),
    cards: T.cards().map(T.read), tiers: [...EVS].sort((a, b) => a[0] - b[0]), cal: [...US_CAL].sort(), bank: BANK.filter(h => S.bank[h.id]).map(h => h.id) });
  T.sig = () => JSON.stringify(T.state());
  T.full = () => JSON.stringify([holdRows(), givenRows(), [...EVS].sort((a, b) => a[0] - b[0]), [...US_CAL].sort()]);
  T.holder = i => { const h = HOLD.get(i); return h ? h.k + (h.id != null ? ":" + h.id : "") + (h.a ? "+auto" : "") : null; };
  // The calendar as drawn: a day off or a PTO day, read from the cell's classes.
  const cls = i => CELLS.get(i)?.classList, drawnOff = i => { const c = cls(i); return !!c && (c.contains("off") || c.contains("legal") || c.contains("pto") || c.contains("pre")); };
  T.drawnBreak = i => { let a = i, b = i; while (drawnOff(a - 1)) a--; while (drawnOff(b + 1)) b++; let n = 0; for (let k = a; k <= b; k++) if (cls(k).contains("pto")) n++; return { a, b, total: b - a + 1, pto: n }; };
  // I1, I2, I5, I6 and the rule that a card's days are one of its steps. Returns what is broken, as text.
  T.inv = () => { const bad = [];
    for (const i of PTO) { if (!HOLD.has(i)) bad.push(`I1: ${T.md(i)} is PTO with no holder`); if (!isWork(i)) bad.push(`I2: PTO on ${T.md(i)}, which is not a workday in the window`); if (!cls(i).contains("pto")) bad.push(`${T.md(i)} is PTO but not drawn so`); }
    for (const i of HOLD.keys()) if (!PTO.has(i)) bad.push(`I1: ${T.md(i)} has a holder and is not PTO`);
    for (const [i] of CELLS) if (cls(i).contains("pto") && !PTO.has(i)) bad.push(`${T.md(i)} is drawn as PTO and is not`);
    for (const [i, g] of GIVEN) if (PTO.has(i)) bad.push(`${T.md(i)} is both PTO and given back`);
    const byCard = new Map(); for (const [i, h] of HOLD) if (h.k === "c") { if (!byCard.has(h.id)) byCard.set(h.id, []); byCard.get(h.id).push(i); }
    for (const [g, days] of byCard) { const G = SUGS.find(G => G.key === g); if (!G) bad.push(`card ${g} holds days and does not exist`); else if (!stepOf(G.lad, days.sort((a, b) => a - b))) bad.push(`card ${g} holds ${days.map(T.md)} which is none of its steps`); }
    // I5: every card whose block sits in a break reads that break, counted on the calendar as drawn.
    for (const G of SUGS) { const r = T.read(G.key); if (!r) continue; const i = G.lad.keep != null ? G.lad.keep : G.A.block[0], d = T.drawnBreak(i);
      if (!drawnOff(i) || !d.pto) continue;
      const ratio = (d.total / d.pto).toFixed(1).replace(/\.0$/, "");
      if (r.off !== d.total || r.pto !== d.pto || r.ratio !== ratio) bad.push(`I5: card ${G.label} reads ${r.off} days off, ${r.pto} PTO, ${r.ratio}x; the calendar shows ${d.total}, ${d.pto}, ${ratio}x`);
      if (r.on !== (cardDays(G.key).length > 0 || (G.lad.keep != null && PTO.has(G.lad.keep)))) bad.push(`C3: card ${G.label} reads ${r.on ? "taken" : "not taken"} against what it holds`); }
    // I6: the header and PTO Requests.
    for (const y of YEARS) { const n = [...PTO, ...PRE].filter(i => yearOf(i) === y).length; if (+$("used" + y).textContent !== n) bad.push(`I6: header Selected ${y} reads ${$("used" + y).textContent}; PTO plus pre-approved is ${n}`); }
    { let n = 0; for (const o of document.querySelectorAll("#blocks .brk .o")) n += +/\d+/.exec(o.textContent)[0]; if (n !== PTO.size) bad.push(`I6: PTO Requests cards hold ${n} PTO days; the plan has ${PTO.size}`); }
    return bad; };
  // I7: no workday left alone beside a break that holds a card's or Auto-plan's days.
  // less: days already left alone before the action under test (a setup made by hand may strand one itself).
  T.stranded = less => { const bad = [], free = w => isWork(w) && !PTO.has(w); less = less || new Set();
    for (const x of segments()) { if (!x.p.some(k => { const h = HOLD.get(k); return h.k === "c" || h.k === "a"; })) continue;
      for (const [w, st] of [[x.a - 1, -1], [x.b + 1, 1]]) if (free(w) && !free(w + st) && !loneBySched(w) && !less.has(w)) bad.push(`I7: ${T.md(w)} is left alone beside the break ${T.md(x.a)}-${T.md(x.b)}`); }
    return bad; };
  T.alone = () => { const s = new Set(), free = w => isWork(w) && !PTO.has(w); for (const x of segments()) for (const [w, st] of [[x.a - 1, -1], [x.b + 1, 1]]) if (free(w) && !free(w + st) && !loneBySched(w)) s.add(w); return s; };
}

async function open(opts = {}) {
  const pw = findPlaywright(); if (!pw) throw new Error("playwright is not installed (npm i -g playwright), the page test cannot run");
  const exe = findChrome(), html = assemble(opts.script);
  const browser = await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
  const pages = [];
  const newPage = async () => {
    const ctx = await browser.newContext({ viewport: { width: 1500, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage(); page.errors = [];
    page.on("pageerror", e => page.errors.push(e.message)); page.on("console", m => { if (m.type() === "error") page.errors.push(m.text()); });
    await page.route(URL + "**", r => r.fulfill({ contentType: "text/html; charset=utf-8", body: html }));
    await page.route(u => !String(u).startsWith(URL), r => r.abort());   // nothing leaves the test
    await page.clock.setFixedTime(new Date(NOW));
    await page.addInitScript(() => { Element.prototype.scrollIntoView = function () {}; });   // smooth scrolling has nothing to show here
    await page.goto(URL); await page.waitForFunction(() => typeof SUGS !== "undefined" && typeof scnInit === "function" && SCN_DEFAULT !== "");
    await page.evaluate(`(${install.toString()})()`); pages.push(page); return page;
  };
  return { browser, newPage, close: () => browser.close() };
}
module.exports = { open, assemble, install, top };
