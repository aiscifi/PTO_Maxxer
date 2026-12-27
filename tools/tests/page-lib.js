// PTO-195: the headless page harness of tools/tests/page.js. It assembles the page the way build/build.sh does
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
// The data block. PTO-252: by default the frozen 2027-2028 block beside the tests (data-2027-2028.js), so the named cases,
// which name days of 2027 and 2028, keep running when the page moves to a new year window. PTO_DATA=source builds the block
// from build/source the way build/build.sh does, in a temporary folder; PTO_DATA=<file> reads that data2.js. Refresh the
// frozen block (copy build/work/data2.js after a build) when the page starts to read a field the block does not carry.
function dataBlock() {
  const env = process.env.PTO_DATA;
  if (!env) return fs.readFileSync(path.join(__dirname, "data-2027-2028.js"), "utf8");
  if (env !== "source") return fs.readFileSync(env, "utf8");
  const os = require("os"), cp = require("child_process"), src = path.join(top, "build/source"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pto-data-"));
  try { for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(tmp, f));
    for (const py of ["build.py", "taxonomy.py"]) cp.execFileSync("python3", [path.join(top, "build/scripts", py)], { cwd: tmp, stdio: ["ignore", "ignore", "inherit"] });
    return fs.readFileSync(path.join(tmp, "data2.js"), "utf8"); }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
function assemble(scriptPath) {
  const t = fs.readFileSync(path.join(top, "build/page/template.html"), "utf8");
  const s = fs.readFileSync(scriptPath || path.join(top, "build/page/script.js"), "utf8"), d = dataBlock();
  const pdf = fs.readFileSync(path.join(top, "build/vendor/jspdf.umd.min.js"), "utf8");   // PTO-493: jsPDF in the page, as the artifact has it, so case F3 can print
  return t.replace("/*JSPDF*/", () => pdf).replace("/*SCRIPT*/", () => s).replace("/*DATA*/", () => d);
}
const NOW = "2026-11-26T12:00:00", URL = "http://pto.test/";

// Everything below this line runs inside the page.
function install() {
  const T = window.T = {};
  if (typeof FLT0 !== "undefined") { FLT0 = ["hol", "auto", "imp"]; FLT = new Set(FLT0); }   // PTO-620: the cases read every card; the filter has its own case
  if (typeof setMode === "function") setMode(false, false);   // PTO-434: the cases run in Advanced, where every control is on screen; Basic has its own case
  const pad = n => String(n).padStart(2, "0");
  T.day = s => { const [m, d, y] = s.split("/").map(Number); return dayIndex(y, m - 1, d); };
  T.md = i => { const d = dateOf(i); return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}`; };
  T.reset = () => { localStorage.clear(); viewYears([YEAR]); applyScenario(null); YF.sug = new Set(YEARS); YF.sel = new Set([YEAR]); paintYearPills(); ptoChanged(); renderTree(); };
  T.click = i => CELLS.get(i).click();
  T.pipEl = (g, side, n) => [...document.querySelectorAll(".sugs .pip")].find(p => p.dataset.g === g && p.dataset.side === side && +p.dataset.n === n && !p.disabled) || null;
  T.pip = (g, side, n) => { const p = T.pipEl(g, side, n); if (!p) return false; p.click(); return true; };
  T.cardEl = g => { const p = [...document.querySelectorAll(".sugs .pip")].find(p => p.dataset.g === g); return p ? p.closest(".sug") : null; };
  T.centre = g => { const c = T.cardEl(g); if (!c) return false; c.querySelector(".sugc").click(); return true; };
  // What a card reads: its three lines, whether its centre is selected, whether it is at rest, how many chevrons are lit each side, the Auto tag.
  T.read = g => { const c = T.cardEl(g); if (!c) return null; const q = s => c.querySelector(s).textContent, num = s => +(/\d+/.exec(s) || [NaN])[0], G = SUGS.find(G => G.key === g);
    const lit = side => [...c.querySelectorAll(".pip.lit")].filter(p => p.dataset.side === side).length;
    return { key: g, on: c.querySelector(".sugc").getAttribute("aria-pressed") === "true", rest: !!(G && G.rest), off: num(q(".ratio")), when: q(".when").replace("–", "-"), pto: num(q(".cost")), boost: (/\d+(?=%)/.exec(q(".cost")) || [""])[0], L: lit("L"), R: lit("R"), auto: q(".tag.auto") === "Auto" }; };
  T.cards = () => SUGS.map(G => G.key).filter(g => T.cardEl(g));
  // PTO-209. The card of day i: the active card that holds it as a PTO day; else the active card whose anchor (a block of days
  // off, or a run of Hand days) spans it; else the card at rest whose own day it is. T.mirrors(i): every active card of the
  // break that holds day i (the name is from v0.7.49; the cards are no longer mirrors).
  T.card = i => { const G = SUGS.find(G => !G.rest && G.p.includes(i)) || SUGS.find(G => !G.rest && G.at <= i && G.to >= i) || SUGS.find(G => G.rest && G.own.includes(i)); return G ? G.key : null; };
  T.mirrors = i => SUGS.filter(G => !G.rest && G.a <= i && G.b >= i).map(G => G.key);
  // The band round the card of day i (D10): its title, figures and how many cards it holds; null when the card is in none.
  T.band = i => { const c = T.cardEl(T.card(i)), b = c ? c.closest(".sugrun") : null; if (!b) return null; const t = b.querySelector(".runh b").textContent, f = b.querySelector(".runh span").textContent.replace(/–/g, "-").split(" · "), num = x => +(/[\d.]+/.exec(x) || [NaN])[0];
    return { title: t, off: num(f[0]), when: f[1], pto: num(f[2]), boost: f[3] ? parseInt(f[3], 10) : "", n: b.querySelectorAll(".sug").length }; };
  T.isBand = (F, tag, i, want) => { const r = T.band(i);
    if (want === null) { if (r) F.push(`${tag}: the card of ${T.md(i)} is in a band and should be in none (${JSON.stringify(r)})`); return; }
    if (!r) { F.push(`${tag}: no band round the card of ${T.md(i)}`); return; }
    for (const k in want) if (String(r[k]) !== String(want[k])) F.push(`${tag}: the band of ${T.md(i)} reads ${k} ${r[k]}; the case says ${want[k]}`); };
  T.head = g => { const c = T.cardEl(g); return c && c.previousElementSibling ? c.previousElementSibling.firstChild.textContent : null; };   // the title text, not the x (PTO-210)
  // How many chevrons a card offers on a side (C4), and what chevron n says it would make.
  T.pipsN = (g, side) => [1, 2, 3].filter(n => T.pipEl(g, side, n)).length;
  T.pipSays = (g, side, n) => { const p = T.pipEl(g, side, n); return p ? p.title.replace("–", "-") : null; };
  // A6: the cards in the pane, named so that a card at rest and the same card active are one name.
  T.ids = () => T.cards().map(k => k.replace(/^[hr]:/, "H:"));
  T.kept = (F, tag, before) => { const now = new Set(T.ids()); for (const k of before) if (!now.has(k)) F.push(`${tag}: A6, the card ${k} left the pane on a click in the pane`); };
  T.rd = i => { const g = T.card(i); return g ? T.read(g) : null; };
  T.cardAt = i => { const g = T.card(i); return g ? [g] : []; };
  T.ev = name => [...BY_ID.values()].find(e => e.n === name) || [...BY_ID.values()].find(e => e.n.startsWith(name));
  // One step of an event from its Day details row, the way a user clicks it.
  T.stepAt = (id, i) => { selDay = i; renderDetail(); const li = document.querySelector(`#detail li.step[data-ev="${id}"]`); if (!li) return false; li.querySelector("button.stw").click(); return true; };
  T.toTier = (id, i, tier) => { for (let n = 0; n < 5 && BY_ID.get(id).tier !== tier; n++) if (!T.stepAt(id, i)) return false; return BY_ID.get(id).tier === tier; };
  // An event on day i that loads Off, can be stepped through On Planner and Official, and is a one-day event.
  T.evOn = (i, skip) => at(i).find(e => e instanceof Ent && e.t0 >= 4 && !NO_MAJOR.has(topOf(e.home)) && (DAYS_OF.get(e.id) || []).every((k, x, a) => !a.includes(k - 1) && !a.includes(k + 1)) && !(skip || []).includes(e.id)) || null;
  T.remind = (i, name) => { const d = dateOf(i), ys = [...YS]; YS.clear(); YS.add(yearOf(i)); $("pers-date").value = `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`; $("pers-name").value = name || "Test"; $("pers-form").requestSubmit(); YS.clear(); ys.forEach(y => YS.add(y));   // PTO-204: a reminder is made in the year shown
    const p = PERS.find(p => p.m === d.getMonth() + 1 && p.d === d.getDate()); if (!p) return null;
    return p.ev.some(([k]) => k === i) ? p.id : null; };
  T.remPto = id => document.querySelector(`#pers-list .ptoadd[data-id="${id}"]`).click();
  T.remOn = id => document.querySelector(`#pers-list .ptoadd[data-id="${id}"]`).getAttribute("aria-pressed") === "true";
  T.pre = (a, b) => { const f = i => { const d = dateOf(i); return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${String(d.getFullYear()).slice(2)}`; }; if ($("bo-pto").getAttribute("aria-pressed") !== "true") $("bo-pto").click();   // PTO-338: the entry row of Blackout Dates, PTO on
    for (const [id, v] of [["bo-a", f(a)], ["bo-b", b == null ? "" : f(b)]]) { $(id).value = v; $(id).dispatchEvent(new Event("input", { bubbles: true })); } $("bo-go").click(); };
  T.auto = (k, n) => { for (const y of YEARS) { const inp = $("au-n" + y); inp.value = n == null ? inp.max : String(n); inp.dispatchEvent(new Event("input", { bubbles: true })); } document.querySelector(`#au-strat button[data-k="${k}"]`).click(); };   // PTO-319: no result line to return   // PTO-278: the pill runs it
  T.undo = () => { const p = document.querySelector('#au-strat button[aria-pressed="true"]'); if (!p) return false; p.click(); return true; };   // PTO-284: the picked pill, clicked again, is Reset
  T.clear = () => { const c = $("pdef"); c.click(); if (!c.dataset.arm) return false; c.click(); return true; };   // K7: PTO Balance's Reset, armed then confirmed (PTO-546, PTO-500: PTO Maxxer has no Reset since v2.1.q)
  T.sched = k => $("sp-" + k).click();
  T.weekOff = names => { S.weekOff = DAYNAMES.map(d => names.includes(d)); S.week2 = null; S.rot = null; schedChanged(); };   // the day buttons toggle one day each; this sets the row
  T.noHolidays = () => { for (const h of BANK) { S.bank[h.id] = false; INBANK[h.id] = false; } bankSync(); ptoChanged(); renderTree(); };   // Employer Holidays all unticked in Inputs
  T.holiday = (id, on) => { const box = document.getElementById("bk-" + id); if (box.checked !== on) box.click(); };
  T.save = () => JSON.parse(JSON.stringify(snapshot()));
  T.load = d => applyScenario(d);
  // Reads used by the cases. Each case checks the page against docs/pto-rules.md, section 8, as written there.
  T.pto = () => [...PTO].sort((a, b) => a - b).map(i => T.md(i).slice(0, 5)).join(" ");
  T.selected = y => +$("used" + (y || YEAR)).textContent;
  T.requests = () => shownBreaks().map(x => x.p.length);   // the breaks the HR request and My Plan list (the PTO Requests cards until v0.8.49, PTO-113)
  // The word Day details shows for an event on day i (On Planner, On Calendar, Official, Off).
  T.word = (id, i) => { const was = selDay; selDay = i; renderDetail(); const li = document.querySelector(`#detail li.step[data-ev="${id}"] .stw`); const w = li ? li.textContent : null; selDay = was; renderDetail(); return w; };
  // is(F, tag, i, want): the card of day i reads what the case says. want: { off, when, pto, boost, on, rest, L, R }, any subset; null: no card.
  T.is = (F, tag, i, want) => { const r = T.rd(i);
    if (want === null) { if (r) F.push(`${tag}: there is a card for ${T.md(i)} and there should be none (it reads ${JSON.stringify(r)})`); return; }
    if (!r) { F.push(`${tag}: no card for ${T.md(i)}`); return; }
    for (const k in want) if (String(r[k]) !== String(want[k])) F.push(`${tag}: the card of ${T.md(i)} reads ${k} ${r[k]}; the case says ${want[k]}`); };
  T.eq = (F, tag, got, want) => { if (String(got) !== String(want)) F.push(`${tag}: ${got}; the case says ${want}`); };
  // The plan as the page holds it: days and kinds, and what every card reads.
  T.state = () => ({ pto: [...PTO].sort((a, b) => a - b), hold: holdRows(),
    cards: T.cards().map(T.read), tiers: [...EVS].sort((a, b) => a[0] - b[0]), cal: [...US_CAL].sort(), bank: BANK.filter(h => S.bank[h.id]).map(h => h.id) });
  T.sig = () => JSON.stringify(T.state());
  T.full = () => JSON.stringify([holdRows(), [...EVS].sort((a, b) => a[0] - b[0]), [...US_CAL].sort()]);
  T.handRest = () => SUGS.filter(G => G.rest && !/^[pe]:/.test(G.key)).length;   // D4: the Hand cards at rest (PTO-623); the others are a reminder's (p:) or an event's (e:)
  T.holder = i => { const h = HOLD.get(i); return h ? h.k + (h.id != null ? ":" + h.id : "") + (h.a ? "+auto" : "") : null; };
  // The calendar as drawn: a day off or a PTO day, read from the cell's classes.
  const cls = i => CELLS.get(i)?.classList, drawnOff = i => { const c = cls(i); return !!c && (c.contains("off") || c.contains("legal") || c.contains("pto") || c.contains("pre")); };
  T.drawnBreak = i => { let a = i, b = i; while (drawnOff(a - 1)) a--; while (drawnOff(b + 1)) b++; let n = 0, m = 0, r = 0; for (let k = a; k <= b; k++) if (cls(k).contains("pto")) { n++; r = 0; } else m = Math.max(m, ++r); return { a, b, total: b - a + 1, pto: n, add: b - a + 1 - m }; };
  const pct = (add, n) => Math.round((add / n - 1) * 100);   // PTO-614: the boost: the days off added past the PTO days
  // I1 to I6 of docs/pto-rules.md, section 8. Returns what is broken, as text.
  T.inv = () => { const bad = [], shown = G => YF.sug.has(cardYear(G));
    for (const i of PTO) { if (!isWork(i)) bad.push(`I1: PTO on ${T.md(i)}, which is not a workday in the window`); if (!cls(i).contains("pto")) bad.push(`I1: ${T.md(i)} is PTO but not drawn so`); }
    for (const [i] of CELLS) if (cls(i).contains("pto") && !PTO.has(i)) bad.push(`I1: ${T.md(i)} is drawn as PTO and is not`);
    for (const i of PTO) { const n = SUGS.filter(G => !G.rest && G.p.includes(i)); if (n.length !== 1) bad.push(`I2: ${T.md(i)} is held by ${n.length} cards`); for (const G of n) if (shown(G) && !T.cardEl(G.key)) bad.push(`I2: the card of ${T.md(i)} is not listed`);
      const h = HOLD.get(i); if (h.k !== "c" && n.filter(G => G.own.includes(i)).length !== 1) bad.push(`I2: the Maxxer Day ${T.md(i)} is the own day of ${n.filter(G => G.own.includes(i)).length} cards`);
      if (h.k === "c" && h.s !== "L" && h.s !== "R") bad.push(`I2: the chevron day ${T.md(i)} keeps no side`); }
    { const keys = new Set(); for (const G of SUGS) { if (keys.has(G.key)) bad.push(`I2: two cards with the key ${G.key}`); keys.add(G.key); const el = T.cardEl(G.key); if (!el) continue; const inBand = !!el.closest(".sugrun"), n = G.rest ? 1 : SUGS.filter(H => !H.rest && H.a === G.a).length;
        // H6 (PTO-421): a break with a PTO day also has a box where a part day stands in it, or touches it (an earlier break takes a part day that touches two)
        let part = false; if (!G.rest && !isPast(G.at)) { const [s, z] = streakAround(G.at), open = i => PART.has(i) && !PTO.has(i); let pto = false; for (let i = s; i <= z; i++) { if (PTO.has(i)) pto = true; if (PART.has(i)) part = true; }
          if (open(z + 1)) part = true; let k = s - 1; while (open(k)) k--; if (k < s - 1 && !(isOff(k) && SUGS.some(H => !H.rest && T.cardEl(H.key) && H.a <= k && H.b >= k))) part = true; part = part && pto; }
        if (inBand !== (n > 1 || part)) bad.push(`I2: ${G.label} is ${inBand ? "" : "not "}in a band and its break has ${n} card(s)`); } }
    for (const b of document.querySelectorAll(".sugs .sugrun")) { const g = b.querySelector(".pip").dataset.g, G = SUGS.find(G => G.key === g), r = T.band(G.at), d = T.drawnBreak(G.p.length ? G.p[0] : G.at), boost = d.pto ? pct(d.add, d.pto) : "";
      if (r.off !== d.total || r.pto !== d.pto || String(r.boost) !== String(boost)) bad.push(`I3: the band ${r.title} reads ${r.off} days off, ${r.pto} PTO, ${r.boost}%; the calendar shows ${d.total}, ${d.pto}, ${boost}%`); }
    for (const G of SUGS) { const r = T.read(G.key); if (!r) continue;
      if (G.rest) { if (r.on) bad.push(`I4: the card at rest ${G.label} has its centre selected`); for (const k of G.own) if (PTO.has(k)) bad.push(`I4: the card at rest ${G.label} has PTO on ${T.md(k)}`); continue; }
      if (!r.on) bad.push(`I3: the centre of ${G.label} is not selected`);
      // C6: a direct count of the days the card holds, from the calendar as drawn: its anchor and its PTO days, the plain days off after them up
      // to the next card, and the plain days off before them when no card stands there
      const mine = new Set(G.p), c = k => cls(k), plain = k => { const x = c(k); return !!x && !x.contains("pto") && (x.contains("off") || x.contains("legal") || x.contains("pre")); };
      const others = SUGS.filter(H => !H.rest && H !== G), theirs = k => others.some(H => H.p.includes(k) || (H.key[0] === "k" && k >= H.at && k <= H.to));
      let a = Math.min(G.at, ...G.p), z = Math.max(G.to, ...G.p); { let k = a - 1; while (plain(k) && !theirs(k)) k--; if (!theirs(k)) a = k + 1; } while (plain(z + 1) && !theirs(z + 1)) z++;
      let m = 0, u = 0; for (let k = a; k <= z; k++) if (mine.has(k)) u = 0; else m = Math.max(m, ++u);
      const boost = G.p.length ? String(pct(z - a + 1 - m, G.p.length)) : r.boost;
      if (r.off !== z - a + 1 || r.pto !== G.p.length || r.boost !== boost) bad.push(`I3: card ${G.label} reads ${r.off} days off, ${r.pto} PTO, ${r.boost}%; the days it holds are ${z - a + 1}, ${G.p.length}, ${boost}%`); }
    // A break that crosses the year end is boxed once under each year's heading, each box with the break's figures: its cards are summed across both boxes (chat 48).
    for (const b of document.querySelectorAll(".sugs .sugrun")) { const G0 = SUGS.find(G => G.key === b.querySelector(".pip").dataset.g), all = SUGS.filter(G => !G.rest && G.a === G0.a); if (all.some(G => !T.cardEl(G.key))) continue;
      const rs = all.map(G => T.read(G.key)), r = T.band(G0.at);
      const off = rs.reduce((s, x) => s + x.off, 0), pto = rs.reduce((s, x) => s + x.pto, 0); if (off !== r.off || pto !== r.pto) bad.push(`I3: the cards of the band ${r.title} add up to ${off} days off and ${pto} PTO days; the band reads ${r.off} and ${r.pto}`); }
    for (const y of YEARS) { const inY = [...PTO, ...PRE].filter(i => yearOf(i) === y), part = [...PART].filter(([i]) => yearOf(i) === y && !PTO.has(i));   // PTO-050: in Hours, the hours of those days and of the part days
      const n = S.hrs.on ? inY.reduce((t, i) => t + lenOf(i), 0) + part.reduce((t, [, q]) => t + q.h, 0) : Math.round((inY.length + part.reduce((t, [i, q]) => t + q.h / lenOf(i), 0)) * 100) / 100; if (+$("used" + y).textContent !== n) bad.push(`I5: header Selected ${y} reads ${$("used" + y).textContent}; PTO plus pre-approved is ${n}`); }
    { let n = 0; for (const x of shownBreaks()) n += x.p.length; if (n !== PTO.size) bad.push(`I5: the breaks hold ${n} PTO days; the plan has ${PTO.size}`); }
    for (const p of PERS) { const w = p.ev.map(e => e[0]).filter(i => isWork(i)), b = document.querySelector(`#pers-list .ptoadd[data-id="${p.id}"]`); if (!b || !w.length) continue;
      const box = b.getAttribute("aria-pressed") === "true", all = w.every(i => PTO.has(i)); if (box !== all) bad.push(`I6: the PTO box of ${p.name} is ${box ? "on" : "off"} and its workdays are ${all ? "" : "not "}PTO`); }
    return bad; };
  // I7: no workday left alone beside a break that holds chevron days or Auto-plan's days.
  // less: days already left alone before the action under test (a setup made by hand may strand one itself).
  T.stranded = less => { const bad = [], free = w => isWork(w) && !PTO.has(w); less = less || new Set();
    for (const x of segments()) { if (!x.p.some(k => { const h = HOLD.get(k); return h.k === "c" || h.a; })) continue;
      for (const [w, st] of [[x.a - 1, -1], [x.b + 1, 1]]) if (free(w) && !free(w + st) && !loneBySched(w) && !less.has(w)) bad.push(`I7: ${T.md(w)} is left alone beside the break ${T.md(x.a)}-${T.md(x.b)}`); }
    return bad; };
  T.alone = () => { const s = new Set(), free = w => isWork(w) && !PTO.has(w); for (const x of segments()) for (const [w, st] of [[x.a - 1, -1], [x.b + 1, 1]]) if (free(w) && !free(w + st) && !loneBySched(w)) s.add(w); return s; };
}

async function open(opts = {}) {
  const pw = findPlaywright(); if (!pw) throw new Error("playwright is not installed (npm i -g playwright), the page test cannot run");
  const exe = findChrome(), html = assemble(opts.script);
  const browser = await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
  const pages = [];
  const newPage = async (with_, now) => {   // with_: a page whose browser context (and so its localStorage) the new page shares, as a second tab; now: the frozen clock (PTO-241)
    const ctx = with_ ? with_.context() : await browser.newContext({ viewport: { width: 1500, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage(); page.errors = [];
    page.on("pageerror", e => page.errors.push(e.message)); page.on("console", m => { if (m.type() === "error") page.errors.push(m.text()); });
    await page.route(URL + "**", r => r.fulfill({ contentType: "text/html; charset=utf-8", body: html }));
    await page.route(u => !String(u).startsWith(URL), r => r.abort());   // nothing leaves the test
    await page.clock.setFixedTime(new Date(now || NOW));
    await page.addInitScript(() => { Element.prototype.scrollIntoView = function () {}; });   // smooth scrolling has nothing to show here
    await page.goto(URL); await page.waitForFunction(() => typeof SUGS !== "undefined" && typeof scnInit === "function" && SCN_DEFAULT !== "");
    await page.evaluate(`(${install.toString()})()`); pages.push(page); return page;
  };
  return { browser, newPage, close: () => browser.close() };
}
module.exports = { open, assemble, install, top };
