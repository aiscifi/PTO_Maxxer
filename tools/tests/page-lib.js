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
  // What a card reads: its three lines, whether its centre is selected, whether it is at rest, how many chevrons are lit each side, the Auto tag.
  T.read = g => { const c = T.cardEl(g); if (!c) return null; const q = s => c.querySelector(s).textContent, num = s => +(/\d+/.exec(s) || [NaN])[0], G = SUGS.find(G => G.key === g);
    const lit = side => [...c.querySelectorAll(".pip.lit")].filter(p => p.dataset.side === side).length;
    return { key: g, on: c.querySelector(".sugc").getAttribute("aria-pressed") === "true", rest: !!(G && G.rest), off: num(q(".ratio")), when: q(".when").replace("–", "-"), pto: num(q(".cost")), ratio: (/[\d.]+(?=×)/.exec(q(".cost")) || [""])[0], L: lit("L"), R: lit("R"), auto: q(".tag.auto") === "Auto" }; };
  T.cards = () => SUGS.map(G => G.key).filter(g => T.cardEl(g));
  // The card of day i: the active card whose break holds it, else the card at rest whose own day it is.
  // The card of day i: the active card whose own anchor holds it (a block of days off, or its Maxxer Days); else the first card of the
  // break that holds it; else the card at rest whose own day it is. T.mirrors(i): every active card of the break that holds day i.
  T.card = i => { const G = SUGS.find(G => !G.rest && (G.key[0] === "k" ? G.at <= i && G.to >= i : G.own.includes(i))) || SUGS.find(G => !G.rest && G.a <= i && G.b >= i) || SUGS.find(G => G.rest && G.own.includes(i)); return G ? G.key : null; };
  T.mirrors = i => SUGS.filter(G => !G.rest && G.a <= i && G.b >= i).map(G => G.key);
  T.head = g => { const c = T.cardEl(g); return c && c.previousElementSibling ? c.previousElementSibling.textContent : null; };
  // How many chevrons a card offers on a side (C4), and what chevron n says it would make.
  T.pipsN = (g, side) => [1, 2, 3].filter(n => T.pipEl(g, side, n)).length;
  T.pipSays = (g, side, n) => { const p = T.pipEl(g, side, n); return p ? p.title.replace("–", "-") : null; };
  // A6: the cards in the pane, named so that a card at rest and the same card active are one name.
  T.ids = () => T.cards().map(k => k.replace(/^[hr]:/, "H:"));
  T.kept = (F, tag, before) => { const now = new Set(T.ids()); for (const k of before) if (!now.has(k)) F.push(`${tag}: A6, the card ${k} left the pane on a click in the pane`); };
  // all(F, tag, i, n, want): the break that holds day i has n cards, each reads want, and all carry one name (mirrors).
  T.all = (F, tag, i, n, want) => { const ks = T.mirrors(i); if (ks.length !== n) F.push(`${tag}: the break of ${T.md(i)} has ${ks.length} cards; the case says ${n}`);
    const names = new Set(ks.map(T.head)); if (names.size > 1) F.push(`${tag}: the cards of one break carry different names: ${[...names].join(" / ")}`);
    for (const [x, g] of ks.entries()) { const r = T.read(g); if (!r) { F.push(`${tag}: the card ${g} is not listed`); continue; }
      for (const k in want) { if ((k === "L" && x > 0) || (k === "R" && x < ks.length - 1)) continue; if (String(r[k]) !== String(want[k])) F.push(`${tag}: the card ${g} reads ${k} ${r[k]}; the case says ${want[k]}`); }
      if (x > 0 && T.pipsN(g, "L")) F.push(`${tag}: C7, the card ${g} is not the first of its run and offers back chevrons`);
      if (x < ks.length - 1 && T.pipsN(g, "R")) F.push(`${tag}: C7, the card ${g} is not the last of its run and offers forward chevrons`); } };
  T.rd = i => { const g = T.card(i); return g ? T.read(g) : null; };
  T.cardAt = i => { const g = T.card(i); return g ? [g] : []; };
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
  // Reads used by the cases. Each case checks the page against docs/pto-rules.md, section 8, as written there.
  T.pto = () => [...PTO].sort((a, b) => a - b).map(i => T.md(i).slice(0, 5)).join(" ");
  T.selected = y => +$("used" + (y || YEAR)).textContent;
  T.requests = () => [...document.querySelectorAll("#blocks .brk .o")].map(o => +/\d+/.exec(o.textContent)[0]);
  // The word Day details shows for an event on day i (On Planner, On Calendar, Official, Off).
  T.word = (id, i) => { const was = selDay; selDay = i; renderDetail(); const li = document.querySelector(`#detail li.step[data-ev="${id}"] .stw`); const w = li ? li.textContent : null; selDay = was; renderDetail(); return w; };
  // is(F, tag, i, want): the card of day i reads what the case says. want: { off, when, pto, ratio, on, rest, L, R }, any subset; null: no card.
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
  T.handRest = () => SUGS.filter(G => G.rest && !/^[pe]:/.test(G.key)).length;   // D4: there is no Hand card at rest; a card at rest is a reminder's (p:) or an event's (e:)
  T.holder = i => { const h = HOLD.get(i); return h ? h.k + (h.id != null ? ":" + h.id : "") + (h.a ? "+auto" : "") : null; };
  // The calendar as drawn: a day off or a PTO day, read from the cell's classes.
  const cls = i => CELLS.get(i)?.classList, drawnOff = i => { const c = cls(i); return !!c && (c.contains("off") || c.contains("legal") || c.contains("pto") || c.contains("pre")); };
  T.drawnBreak = i => { let a = i, b = i; while (drawnOff(a - 1)) a--; while (drawnOff(b + 1)) b++; let n = 0; for (let k = a; k <= b; k++) if (cls(k).contains("pto")) n++; return { a, b, total: b - a + 1, pto: n }; };
  // I1 to I6 of docs/pto-rules.md, section 8. Returns what is broken, as text.
  T.inv = () => { const bad = [], shown = G => YF.sug.has(cardYear(G));
    for (const i of PTO) { if (!isWork(i)) bad.push(`I1: PTO on ${T.md(i)}, which is not a workday in the window`); if (!cls(i).contains("pto")) bad.push(`I1: ${T.md(i)} is PTO but not drawn so`); }
    for (const [i] of CELLS) if (cls(i).contains("pto") && !PTO.has(i)) bad.push(`I1: ${T.md(i)} is drawn as PTO and is not`);
    for (const i of PTO) { const n = SUGS.filter(G => !G.rest && G.a <= i && G.b >= i); if (!n.length) bad.push(`I2: ${T.md(i)} is in no card`); for (const G of n) if (shown(G) && !SUGSHUT.has(cardYear(G)) && !T.cardEl(G.key)) bad.push(`I2: a card of ${T.md(i)} is not listed`);
      const h = HOLD.get(i); if (h.k !== "c" && n.filter(G => G.own.includes(i)).length !== 1) bad.push(`I2: the Maxxer Day ${T.md(i)} is the own day of ${n.filter(G => G.own.includes(i)).length} cards`); }
    { const by = new Map(), keys = new Set(); for (const G of SUGS) { if (keys.has(G.key)) bad.push(`I2: two cards with the key ${G.key}`); keys.add(G.key); if (G.rest) continue; const r = T.read(G.key); if (!r) continue; const sig = [T.head(G.key), r.off, r.when, r.pto, r.ratio, r.on].join("|"), was = by.get(G.a);
        if (was !== undefined && was !== sig) bad.push(`I2: the cards of the break that starts ${T.md(G.a)} are not mirrors: ${was} against ${sig}`); by.set(G.a, sig); } }
    for (const G of SUGS) { const r = T.read(G.key); if (!r) continue;
      if (G.rest) { if (r.on) bad.push(`I4: the card at rest ${G.label} has its centre selected`); for (const k of G.own) if (PTO.has(k)) bad.push(`I4: the card at rest ${G.label} has PTO on ${T.md(k)}`); continue; }
      if (!r.on) bad.push(`I3: the centre of ${G.label} is not selected`);
      if (!G.p.length) { if (r.pto !== 0) bad.push(`I3: ${G.label} holds no PTO day and reads ${r.pto}`); continue; }
      const d = T.drawnBreak(G.p[0]), ratio = (d.total / d.pto).toFixed(1).replace(/\.0$/, "");
      if (r.off !== d.total || r.pto !== d.pto || r.ratio !== ratio) bad.push(`I3: card ${G.label} reads ${r.off} days off, ${r.pto} PTO, ${r.ratio}x; the calendar shows ${d.total}, ${d.pto}, ${ratio}x`); }
    for (const y of YEARS) { const n = [...PTO, ...PRE].filter(i => yearOf(i) === y).length; if (+$("used" + y).textContent !== n) bad.push(`I5: header Selected ${y} reads ${$("used" + y).textContent}; PTO plus pre-approved is ${n}`); }
    { let n = 0; for (const o of document.querySelectorAll("#blocks .brk .o")) n += +/\d+/.exec(o.textContent)[0]; if (n !== PTO.size) bad.push(`I5: PTO Requests cards hold ${n} PTO days; the plan has ${PTO.size}`); }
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
