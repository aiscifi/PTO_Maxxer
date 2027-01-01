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
  EVERY = true;   // PTO-626: the cases read every card, one that is there only for a Reminder of Events too
  if (typeof CMP === "boolean") T.opened = [CMP ? "cmp" : BASIC ? "basic" : "adv", SCN.cur, [...SCN.on].sort().join(), SCN.list.map((L, k) => L.data ? scnName(k) + L.data.pto.length : "-").join(), PTO.size, $("cmp-n").hidden ? "" : $("cmp-n").textContent];   // PTO-653: as the page opened
  if (typeof setMode === "function") setMode("adv", false);   // PTO-434: the cases run in Advanced, where every control is on screen; Basic has its own case
  const pad = n => String(n).padStart(2, "0");
  T.day = s => { const [m, d, y] = s.split("/").map(Number); return dayIndex(y, m - 1, d); };
  T.md = i => { const d = dateOf(i); return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}`; };
  T.reset = () => { localStorage.clear(); viewYears([YEAR]); applyScenario(null); YF.sug = new Set(YEARS); YF.sel = new Set([YEAR]); paintYearPills(); ptoChanged(); renderTree(); };
  T.click = i => CELLS.get(i).click();
  // PTO-626: a break is one card on screen (.bk), and the cards the rules count by (SUGS) stand in it. CARDS holds, for each, the card on screen (el) and its own steps and figures (m). A step
  // between two cards of one break is not drawn; its rules are still read here, on the button the page made for it. The case FT2 presses only what is on screen.
  T.pipEl = (g, side, n) => { const c = CARDS.get(g), x = c && c.m.pips.find(q => q.side === side && q.n === n); return x ? x.p : null; };
  T.pip = (g, side, n) => { const p = T.pipEl(g, side, n); if (!p) return false; p.click(); return true; };
  T.cardEl = g => CARDS.get(g)?.el || null;
  // The days of card g given back at once, or taken when it is at rest: what presses on its days in the strip do one by one (A3, A4)
  T.centre = g => { const G = SUGS.find(G => G.key === g); if (!G || !T.cardEl(g)) return false; selDay = G.day; candDays = new Set();
    if (G.rest) { for (const k of G.own) if (isWork(k) && !PTO.has(k)) put(k, claimOf(k) || takeBack(G)); }
    else if (G.rel.length) { const own = g[0] === "h" ? G.own.slice() : [], a = own.some(autoTag); G.rel.forEach(letGo); const d = own.filter(k => !PTO.has(k)); if (d.length) AWAY.push({ d, a }); }
    ptoChanged(); scnKeep(); return true; };
  // What a card reads: its figures, whether it holds its break or is at rest, how many chevrons are lit each side, the Auto tag.
  T.read = g => { const c = CARDS.get(g), G = SUGS.find(G => G.key === g); if (!c || !G) return null; const f = c.m.now, n = G.rest ? G.own.length : G.p.length;
    return { key: g, on: !G.rest, rest: !!G.rest, off: f.total, when: rng(f.a, f.z, monDay).replace("–", "-"), pto: n, boost: n ? parseInt(boost(f.total, n), 10) + "" : "", L: c.m.pips.filter(q => q.side === "L" && q.p.classList.contains("lit")).length, R: c.m.pips.filter(q => q.side === "R" && q.p.classList.contains("lit")).length, auto: G.p.some(autoTag) }; };
  T.cards = () => SUGS.map(G => G.key).filter(g => T.cardEl(g));
  // PTO-209. The card of day i: the active card that holds it as a PTO day; else the active card whose anchor (a block of days
  // off, or a run of Hand days) spans it; else the card at rest whose own day it is. T.mirrors(i): every active card of the
  // break that holds day i (the name is from v0.7.49; the cards are no longer mirrors).
  T.card = i => { const G = SUGS.find(G => !G.rest && G.p.includes(i)) || SUGS.find(G => !G.rest && G.at <= i && G.to >= i) || SUGS.find(G => G.rest && G.own.includes(i)); return G ? G.key : null; };
  T.mirrors = i => SUGS.filter(G => !G.rest && G.a <= i && G.b >= i).map(G => G.key);
  // The band round the card of day i (D10): its title, figures and how many cards it holds; null when the card is in none.
  T.band = i => { const g = T.card(i), G = SUGS.find(G => G.key === g), c = T.cardEl(g); if (!c || !G || G.rest) return null; const l = SUGS.filter(H => !H.rest && H.a === G.a), part = [...c.querySelectorAll(".partrow")].length > 0 && l.some(H => H.p.length); if (l.length < 2 && !part) return null;
    const x = segments().find(s => s.a <= G.at && s.b >= G.at); if (!x) return null; const un = [...PART.keys()].filter(k => !PTO.has(k) && c.querySelector(`.partrow[data-i="${k}"]`)), d = boost(x.b - x.a + 1, x.p.length + un.reduce((n, k) => n + dayFrac(k), 0));
    return { title: brkTitle(x), off: x.b - x.a + 1, when: rng(x.a, x.b, k => dh(k, yearOf(x.a))).replace(/–/g, "-"), pto: x.p.length, boost: d ? parseInt(d, 10) : "", n: l.length }; };
  T.isBand = (F, tag, i, want) => { const r = T.band(i);
    if (want === null) { if (r) F.push(`${tag}: the card of ${T.md(i)} is in a band and should be in none (${JSON.stringify(r)})`); return; }
    if (!r) { F.push(`${tag}: no band round the card of ${T.md(i)}`); return; }
    for (const k in want) if (String(r[k]) !== String(want[k])) F.push(`${tag}: the band of ${T.md(i)} reads ${k} ${r[k]}; the case says ${want[k]}`); };
  T.head = g => SUGS.find(G => G.key === g && T.cardEl(g))?.label ?? null;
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
  T.toTier = (id, i, tier) => { for (let n = 0; n < 5 && BY_ID.get(id).tier !== tier; n++) if (!T.stepAt(id, i)) return false; if (tier === 2 && isWork(i) && !PTO.has(i)) T.stepAt(id, i); return BY_ID.get(id).tier === tier; };   // PTO-633: past Reminder, to PTO
  // An event on day i that loads Off, can be stepped through On Planner and Official, and is a one-day event.
  T.evOn = (i, skip) => at(i).find(e => e instanceof Ent && e.t0 >= 4 && !NO_MAJOR.has(topOf(e.home)) && (DAYS_OF.get(e.id) || []).every((k, x, a) => !a.includes(k - 1) && !a.includes(k + 1)) && !(skip || []).includes(e.id)) || null;
  // The names a day holds, as the pencils give them: its break, reminder and Blackout date
  T.names = i => { const p = persAt(i), x = segments().find(s => i >= s.a && i <= s.b), r = S.mand.list.find(r => mandOk(r) && i >= mandIdx(r.a) && i <= mandIdx(r.b)); return [x && nmBreak([x]), p && nmPers(p, i), r && nmBlk(r)].filter(Boolean); };
  T.remind = (i, name) => { const d = dateOf(i), ys = [...YS]; YS.clear(); YS.add(yearOf(i)); $("pers-date").value = `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`; $("pers-name").value = name || "Test"; $("pers-form").requestSubmit(); YS.clear(); ys.forEach(y => YS.add(y));   // PTO-204: a reminder is made in the year shown
    const p = PERS.find(p => p.m === d.getMonth() + 1 && p.d === d.getDate()); if (!p) return null;
    return p.ev.some(([k]) => k === i) ? p.id : null; };
  T.remPto = id => document.querySelector(`#pers-list .ptoadd[data-id="${id}"]`).click();
  T.remOn = id => document.querySelector(`#pers-list .ptoadd[data-id="${id}"]`).getAttribute("aria-pressed") === "true";
  T.pre = (a, b) => { const res = preDays(isoOf(a), isoOf(b ?? a)); if (res.err) { preErr(res.err); return; } res.days.forEach(k => { PRE.add(k); unput(k); }); ptoChanged(); };   // PTO-646: pre-approved days come only from a saved plan
  T.auto = (k, n) => { for (const y of YEARS) { const inp = $("au-n" + y); inp.value = n == null ? inp.max : String(n); inp.dispatchEvent(new Event("input", { bubbles: true })); } document.querySelector(`#au-strat button[data-k="${k}"]`).click(); };   // PTO-319: no result line to return   // PTO-278: the pill runs it
  T.undo = () => { if (!autoHas()) return false; autoUndo(); return true; };   // PTO-683: the plan taken away, the settings left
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
  const pct = (off, n) => Math.round(off / n * 100);   // PTO-614 (Lief, 12/28/2026): the boost: the days off in a row over the PTO days
  // I1 to I6 of docs/pto-rules.md, section 8. Returns what is broken, as text.
  T.inv = () => { const bad = [], shown = G => YF.sug.has(cardYear(G));
    for (const i of PTO) { if (!isWork(i)) bad.push(`I1: PTO on ${T.md(i)}, which is not a workday in the window`); if (!cls(i).contains("pto")) bad.push(`I1: ${T.md(i)} is PTO but not drawn so`); }
    for (const [i] of CELLS) if (cls(i).contains("pto") && !PTO.has(i)) bad.push(`I1: ${T.md(i)} is drawn as PTO and is not`);
    for (const i of PTO) { const n = SUGS.filter(G => !G.rest && G.p.includes(i)); if (n.length !== 1) bad.push(`I2: ${T.md(i)} is held by ${n.length} cards`); for (const G of n) if (shown(G) && !T.cardEl(G.key)) bad.push(`I2: the card of ${T.md(i)} is not listed`);
      const h = HOLD.get(i); if (h.k !== "c" && n.filter(G => G.own.includes(i)).length !== 1) bad.push(`I2: the Maxxer Day ${T.md(i)} is the own day of ${n.filter(G => G.own.includes(i)).length} cards`);
      if (h.k === "c" && h.s !== "L" && h.s !== "R") bad.push(`I2: the chevron day ${T.md(i)} keeps no side`); }
    { const keys = new Set(); for (const G of SUGS) { if (keys.has(G.key)) bad.push(`I2: two cards with the key ${G.key}`); keys.add(G.key); const el = T.cardEl(G.key); if (!el) continue; if (G.rest) continue;
        // D10 (PTO-626): the cards of one break stand in one card on screen
        if (SUGS.some(H => !H.rest && H.a === G.a && T.cardEl(H.key) && T.cardEl(H.key) !== el)) bad.push(`I2: ${G.label} and another card of its break are apart`); } }
    // I3, D10: each card on screen against the calendar as drawn: its strip holds every day of its breaks and the days given back, its figures are the days off and the PTO days of the breaks
    for (const el of document.querySelectorAll(".sugs .bk")) { const L = SUGS.filter(G => T.cardEl(G.key) === el), act = L.filter(G => !G.rest), nm = el.querySelector(".ttl").firstChild.textContent, cells = [...el.querySelectorAll(".bkd > *")], runs = [...new Set(act.map(G => G.a))].map(a => T.drawnBreak(a)), n = runs.reduce((t, d) => t + d.pto, 0);
      if (act.length && el.querySelector(".bkn").textContent !== runs.map(d => d.total).join(" + ") + (runs.length === 1 && runs[0].total === 1 ? " Day" : " Days")) bad.push(`I3: ${nm} reads ${el.querySelector(".bkn").textContent}; the calendar shows ${runs.map(d => d.total)}`);
      if (cells.filter(c => c.classList.contains("p")).length !== n || (n && parseInt(el.querySelector(".bkc").textContent, 10) !== n)) bad.push(`I3: ${nm} reads ${el.querySelector(".bkc").textContent}, its strip has ${cells.filter(c => c.classList.contains("p")).length}; the calendar shows ${n} PTO`);
      const given = L.filter(G => G.rest).flatMap(G => G.own).length; if (cells.filter(c => c.classList.contains("o")).length !== given) bad.push(`I4: ${nm}: ${given} days not taken, not all outlined`); }
    for (const G of SUGS) { const r = T.band(G.at); if (!r || G.rest) continue; const d = T.drawnBreak(G.p.length ? G.p[0] : G.at), b = d.pto ? pct(d.total, d.pto) : "";
      if (r.off !== d.total || r.pto !== d.pto || (!PART.size && String(r.boost) !== String(b))) bad.push(`I3: the break ${r.title} reads ${r.off} days off, ${r.pto} PTO, ${r.boost}%; the calendar shows ${d.total}, ${d.pto}, ${b}%`); }
    for (const G of SUGS) { const r = T.read(G.key); if (!r) continue;
      if (G.rest) { if (r.on) bad.push(`I4: the card at rest ${G.label} has its centre selected`); for (const k of G.own) if (PTO.has(k)) bad.push(`I4: the card at rest ${G.label} has PTO on ${T.md(k)}`); continue; }
      if (!r.on) bad.push(`I3: the centre of ${G.label} is not selected`);
      // C6: a direct count of the days the card holds, from the calendar as drawn: its anchor and its PTO days, the plain days off after them up
      // to the next card, and the plain days off before them when no card stands there
      const mine = new Set(G.p), c = k => cls(k), plain = k => { const x = c(k); return !!x && !x.contains("pto") && (x.contains("off") || x.contains("legal") || x.contains("pre")); };
      const others = SUGS.filter(H => !H.rest && H !== G), theirs = k => others.some(H => H.p.includes(k) || (H.key[0] === "k" && k >= H.at && k <= H.to));
      let a = Math.min(G.at, ...G.p), z = Math.max(G.to, ...G.p); { let k = a - 1; while (plain(k) && !theirs(k)) k--; if (!theirs(k)) a = k + 1; } while (plain(z + 1) && !theirs(z + 1)) z++;
      let m = 0, u = 0; for (let k = a; k <= z; k++) if (mine.has(k)) u = 0; else m = Math.max(m, ++u);
      const boost = G.p.length ? String(pct(z - a + 1, G.p.length)) : r.boost;
      if (r.off !== z - a + 1 || r.pto !== G.p.length || r.boost !== boost) bad.push(`I3: card ${G.label} reads ${r.off} days off, ${r.pto} PTO, ${r.boost}%; the days it holds are ${z - a + 1}, ${G.p.length}, ${boost}%`); }
    // C6: the cards of a break add up to it (chat 48)
    for (const a of new Set(SUGS.filter(G => !G.rest).map(G => G.a))) { const all = SUGS.filter(G => !G.rest && G.a === a), r = T.band(all[0].at); if (!r || all.some(G => !T.cardEl(G.key))) continue; const rs = all.map(G => T.read(G.key));
      const off = rs.reduce((s, x) => s + x.off, 0), pto = rs.reduce((s, x) => s + x.pto, 0); if (off !== r.off || pto !== r.pto) bad.push(`I3: the cards of the break ${r.title} add up to ${off} days off and ${pto} PTO days; it reads ${r.off} and ${r.pto}`); }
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
module.exports = { open, assemble, install, top, findPlaywright, findChrome };
