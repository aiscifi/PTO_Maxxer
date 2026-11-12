/*DATA*/
// All data (days, categories, bank holidays, defaults) comes from META / PATHS / EV, generated from build/source tables.
// PTO-009: three scenarios and the theme are kept in this browser's localStorage. Nothing leaves the browser.
// Several years in a row (META.years); day numbers count from Jan 1 of the first. Lead-in day before, lead-out days after: view only.
const YEARS = META.years, YEAR = YEARS[0], YLAST = YEARS[YEARS.length - 1];
const D0 = new Date(YEAR, 0, 1);
const NDAYS = Math.round((new Date(YLAST + 1, 0, 1) - D0) / 864e5), LEADOUT = META.leadOut;
const dateOf = i => new Date(YEAR, 0, 1 + i);
const yearOf = i => dateOf(i).getFullYear();
const dayIndex = (y, m, d) => Math.round((new Date(y, m, d) - D0) / 864e5);
const MNAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MSH = MNAMES.map(m => m.slice(0, 3));
const DSH = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = YEARS.flatMap(y => MNAMES.map((_, m) => ({ y, m, start: dayIndex(y, m, 1), len: new Date(y, m + 1, 0).getDate() })));
const dowOf = i => dateOf(i).getDay();
const fmt = (i, yr) => { const d = dateOf(i), y = d.getFullYear();
  return `${DSH[d.getDay()]}, ${MSH[d.getMonth()]} ${d.getDate()}${yr || y !== YEAR ? ", " + y : ""}`; };
const noYear = i => { const d = dateOf(i); return `${DSH[d.getDay()]}, ${MSH[d.getMonth()]} ${d.getDate()}`; };
const mmdd = (m, d) => String(m).padStart(2, "0") + "/" + String(d).padStart(2, "0");
const short = i => fmt(i).replace(/^\w+, /, "");
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

// ---------- taxonomy ----------
const TOP = META.cats;
const TOPC = Object.fromEntries(TOP.map(t => [t.id, t.c])); TOPC.bank = "--c-legal"; TOPC.personal = "--c-personal";
const topOf = p => p.split("/")[0];
const leafName = p => p.split("/").pop();
const TREE = {}; PATHS.forEach(p => { const [t, a, b] = p.split("/"); TREE[t] = TREE[t] || { leaves: [], subs: {} };
  if (b) (TREE[t].subs[a] = TREE[t].subs[a] || []).push(p); else TREE[t].leaves.push(p); });
const LEAVES_OF = t => TREE[t] ? [...TREE[t].leaves, ...Object.values(TREE[t].subs).flat()] : [];
const BANK = META.bank;
// PTO-053: employer holiday packages. Five of the six are subsets of bank_holidays.tsv, but Extended
// needs five days the table does not carry. They are computed here rather than added to the table,
// under Lief's chat-10 build fork: data needed at 0.3 ships in page code and is logged for the 0.7
// rebuild alongside DROP_TAIL and BANK_ICON. Computed, not hard-coded, so later years need no edit.
const easterOf = y => {                                   // anonymous Gregorian computus
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i2 = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i2 - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return [Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1];
};
const nthDow = (y, mo, dow, n) => dayIndex(y, mo, 1) + ((dow - new Date(y, mo, 1).getDay() + 7) % 7) + 7 * (n - 1);
const EXTRA_DEF = [
  ["gf",  "Good Friday",            y => { const [m, d] = easterOf(y); return dayIndex(y, m, d - 2); }],
  ["es",  "Easter Sunday",          y => { const [m, d] = easterOf(y); return dayIndex(y, m, d); }],
  ["dat", "Day after Thanksgiving", y => nthDow(y, 10, 4, 4) + 1],
  ["ce",  "Christmas Eve",          y => dayIndex(y, 11, 24)],
  ["nye", "New Year's Eve",         y => dayIndex(y, 11, 31)],
];
// A table row may already sit on one of these dates -- Dec 24 2027 is both Christmas Eve and the
// Saturday alternate for Christmas. Two rows on one day read as a duplicate, so the extra day is not
// added there; the All package ticks the row that already exists instead.
const OCCUPIED = new Map(BANK.map(h => [h.i, h]));
const ALL_FORCE = [];
for (const y of YEARS) for (const [k, name, f] of EXTRA_DEF) {
  const i = f(y), clash = OCCUPIED.get(i);
  if (clash) { ALL_FORCE.push(clash.id); continue; }
  const id = k + y; BANK.push({ id, of: id, name, i, obs: false, def: false });
}
BANK.sort((a, b) => a.i - b.i || (a.obs ? 1 : 0) - (b.obs ? 1 : 0));   // plain date order, even where an observed date precedes its own holiday
const baseId = h => String(h.of).replace(/\d+$/, "");
const FED11 = ["ny", "mlk", "pres", "mem", "jun", "ind", "lab", "ipd", "vet", "thx", "xmas"];
const PKGS = [
  { k: "fed",  name: "Federal",   set: FED11, opm: true },                 // the default (Lief, chat 10)
  { k: "bank", name: "Bank",      set: FED11 },
  { k: "ess",  name: "Essential", set: ["ny", "mem", "ind", "lab", "thx", "xmas"] },
  { k: "all",  name: "All",       set: [...FED11, "gf", "es", "dat", "ce", "nye"], force: ALL_FORCE, every: true },
];
const PKG_MATCH = ["fed", "bank", "ess", "all"];
// The table carries two kinds of Observed row and they are not interchangeable. One is the Fed's own
// Sunday-to-Monday observance, on by default and part of every schedule. The other is the Saturday-to-
// Friday alternate, off by default, which is exactly the OPM rule -- so OPM ticks it and unticks the
// Saturday it replaces. h.def is what separates them.
const OPM_MOVED = new Set(BANK.filter(h => h.obs && !h.def).map(h => h.of));
const pkgMap = pk => Object.fromEntries(BANK.map(h => {
  if (pk.every || (pk.force && pk.force.includes(h.id))) return [h.id, true];   // All ticks every row, Saturday alternates included
  if (!pk.set.includes(baseId(h))) return [h.id, false];
  if (h.obs) return [h.id, !!h.def || !!pk.opm];
  return [h.id, !(pk.opm && OPM_MOVED.has(h.id))];
}));
const holKind = h => FED11.includes(baseId(h)) ? "Federal holiday" : "Employer holiday";
const bankLabel = h => h.obs ? `${h.name} (observed)` : h.name;
const SRC = META.src;
const DAYNAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
// Icons for Common calendar days (icons.tsv: exact name or name prefix → symbol id)
const ICON_EXACT = new Map(META.icons.filter(r => r.match === "exact").map(r => [r.text, r.icon]));
const ICON_PREFIX = META.icons.filter(r => r.match === "prefix");
// PTO-085: icons.tsv carries no rule for the Federal holidays, and that file is data we cannot
// rebuild in a page-code-only session, so the map lives here as display copy -- alongside DROP_TAIL,
// and flagged to move into a table with it at 0.7.
const BANK_ICON = { ny: "star", mlk: "dove", pres: "column", mem: "wreath", jun: "burst",
                    ind: "flag", lab: "briefcase", ipd: "feather", vet: "medal", thx: "leaf", xmas: "tree" };
const bankIconOf = id => BANK_ICON[String(BANK_BY_ID[id]?.of ?? "").replace(/\d+$/, "")] || null;
const iconFor = e => e.bank ? bankIconOf(e.bank)
  : e.top !== "common" ? null : ICON_EXACT.get(e.n) || ICON_PREFIX.find(r => e.n.startsWith(r.text))?.icon || null;
const svgIcon = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
// Links in Day details (links.tsv: key = holiday id, "*bank" = every Federal Reserve holiday)
const LINKS = {}; for (const l of META.links) (LINKS[l.key] = LINKS[l.key] || []).push(l);
const BANK_BY_ID = Object.fromEntries(BANK.map(h => [h.id, h]));
const linkOf = e => (e.bank ? LINKS[BANK_BY_ID[e.bank].of] : LINKS[e.n])?.[0];
// Wikipedia opens in the page's theme: explicit light/dark when the viewer chose one, otherwise automatic (follows the device).
const wikiTheme = () => { const t = document.documentElement.dataset.theme; return t === "dark" ? 1 : t === "light" ? 0 : 2; };
const themed = url => /^https:\/\/[a-z]+\.(m\.)?wikipedia\.org\//.test(url) ? url + (url.includes("?") ? "&" : "?") + `vectornightmode=${wikiTheme()}&minervanightmode=${wikiTheme()}` : url;
const aLink = (l, text) => `<a href="${esc(themed(l.url))}" target="_blank" rel="noopener noreferrer" title="${esc(l.label)}">${text}</a>`;
const FED_LINK = LINKS["*bank"]?.[0];   // the Federal Reserve schedule, linked from each year title in the holiday list

// ---------- state (the scenario on screen; kept by the scenarios section at the end) ----------
const S = {
  weekOff: DAYNAMES.map(d => META.defaults.weekOff.includes(d)),
  bank: Object.fromEntries(BANK.map(h => [h.id, h.def])),
  maxGap: 7,   // settings.tsv default_bridge is 5. Raised to 7 (PTO-096): a one-week break on a schedule with scattered days off needs seven workdays, and the fully-absorbed option Lief wanted is a 7-day pick. Logged for the 0.7 table rebuild.
  maxSpan: 16,  // PTO-110: the span ceiling on the two-week move -- two weeks plus the off-block it ends on. A seventh page-code constant; migrates at 0.7 with maxGap.
  // per year: PTO days. The header shows the first year only (how later years show is not decided yet).
  bal: Object.fromEntries(YEARS.map(y => [y, { grant: META.defaults.grant }])),
};
const PTO = new Set(), OPEN = new Set();
const SEL = new Set(TOP.filter(t => t.def).flatMap(t => LEAVES_OF(t.id)));

// ---------- events by day (offset 1 for the lead-in day before Jan 1) ----------
const OFF = 1, BYDAY = Array.from({ length: NDAYS + OFF + LEADOUT }, () => []);
const at = i => BYDAY[i + OFF] || [];
for (const [i, n, pi, p, s, al] of EV) { const path = PATHS[pi]; at(i).push({ n, path, top: topOf(path), p, src: SRC[s], al: al ? al.split("|") : null }); }
for (const h of BANK) at(h.i).unshift({ n: bankLabel(h), path: "bank", top: "bank", p: 1, src: { tag: "" }, bank: h.id });
at(META.leadIn.i).push({ n: META.leadIn.name, path: "common/Popular days", top: "common", p: 1, src: SRC[0] });
const COUNT = {}; for (const day of BYDAY) for (const e of day) COUNT[e.path] = (COUNT[e.path] || 0) + 1;
const countOf = paths => paths.reduce((s, p) => s + (COUNT[p] || 0), 0);
const srcTag = e => (e.top === "world" || e.top === "region" ? ` <span class="src">${esc(leafName(e.path))}</span>` : "") + (e.src && e.src.tag ? ` <span class="src">${esc(e.src.tag)}</span>` : "");

// ---------- day status ----------
const bankAt = i => BANK.find(h => h.i === i && S.bank[h.id]);
const regOff = i => S.weekOff[dowOf(i)] || !!bankAt(i);
const isOff = i => regOff(i) || PTO.has(i);
const inRange = i => i >= 0 && i < NDAYS;
// PTO-005: once the first year starts, days before today are view only.
const TODAY_I = (() => { const n = new Date(); return dayIndex(n.getFullYear(), n.getMonth(), n.getDate()); })();
const isPast = i => i < TODAY_I;
const isWork = i => inRange(i) && !isPast(i) && !regOff(i);
const MINI = META.leadIn.i, MAXI = NDAYS + LEADOUT - 1;
const viewOnly = i => !inRange(i) || isPast(i);
function runAround(i, offFn) { let a = i, b = i; while (a - 1 >= MINI && offFn(a - 1)) a--; while (b + 1 <= MAXI && offFn(b + 1)) b++; return [a, b]; }
const streakAround = i => runAround(i, isOff);
function prune() { for (const i of [...PTO]) if (!inRange(i) || regOff(i)) PTO.delete(i); }
const visible = e => e.bank ? !!S.bank[e.bank] : e.pers ? true : SEL.has(e.path);

// ---------- masthead ----------
// One row: PTO days · Available · Selected · Remaining, for the first year. Available = PTO days for now (kept for later use). Each year keeps its own count (no carryover).
const usedIn = y => [...PTO].filter(i => yearOf(i) === y).length;
function balance() {
  const out = {};
  for (const y of YEARS) { const avail = S.bal[y].grant || 0, used = usedIn(y); out[y] = { avail, used, left: avail - used }; }
  return out;
}
const leftIn = y => balance()[y].left;
function buildMeter() {
  const y = YEAR;
  $("meter").innerHTML = `<span class="mh" data-s="PTO">PTO days</span><span class="mh" data-s="Avail">Available</span><span class="mh" data-s="Used">Selected</span><span class="mh" data-s="Left">Remaining</span>`
    + `<label class="cell entry"><input id="grant" type="number" min="0" max="365" step="1" inputmode="numeric" aria-label="PTO days for ${y}"></label><span class="cell"><span class="v" id="avail"></span></span><span class="cell"><span class="v" id="used"></span></span><span class="cell big"><span class="v" id="left"></span></span>`;
  const inp = $("grant"); inp.value = S.bal[y].grant;
  inp.addEventListener("input", () => { const v = parseInt(inp.value, 10); S.bal[y].grant = isNaN(v) ? 0 : Math.max(0, v); renderMeter(); renderSugs(); });
  inp.addEventListener("blur", () => { if (inp.value === "") inp.value = S.bal[y].grant; });
  // any click or tab into the box selects what is there, so typing replaces it instead of inserting
  inp.addEventListener("focus", () => inp.select());
  inp.addEventListener("mouseup", e => e.preventDefault());
}
function renderMeter() {
  const B = balance(), b = B[YEAR];
  $("avail").textContent = b.avail; $("used").textContent = b.used; $("left").textContent = b.left; $("left").classList.toggle("over", b.left < 0);
  $("meter").title = `PTO for ${YEAR}`;
}
buildMeter();

// ---------- schedule + bank holidays ----------
function pkgOf() { for (const k of PKG_MATCH) { const m = pkgMap(PKGS.find(x => x.k === k)); if (BANK.every(h => !!S.bank[h.id] === m[h.id])) return k; } return ""; }
// Ticking a row by hand can land on a state no package describes. Nothing is then shown as chosen,
// which is the truthful reading -- there is no "Custom" package to point at.
function syncPkg() { const k = pkgOf(); S.pkg = k;
  for (const pk of PKGS) $("pk-" + pk.k).checked = pk.k === k; }
function buildPkg() {
  const s = $("hpkg");
  s.innerHTML = PKGS.map(pk => `<input type="radio" name="hpkg" id="pk-${pk.k}" value="${pk.k}"><label for="pk-${pk.k}">${esc(pk.name)}</label>`).join("");
  s.addEventListener("change", ev => { const pk = PKGS.find(x => x.k === ev.target.value); if (!pk) return;
    Object.assign(S.bank, pkgMap(pk)); prune(); renderSchedule(); baseChanged(); });
  Object.assign(S.bank, pkgMap(PKGS[0]));   // Federal is the default schedule
}
function renderSchedule() {
  const el = $("week"); el.innerHTML = "";
  // US week progression, matching the month grids' S M T W T F S header.
  // PTO-077 tracks making the week start follow the user's geography.
  [0,1,2,3,4,5,6].forEach(d => {
    const b = document.createElement("button"); b.type = "button"; b.id = "wk-" + d; b.textContent = DSH[d];
    b.setAttribute("aria-pressed", !!S.weekOff[d]); b.setAttribute("aria-label", `${DSH[d]}: ${S.weekOff[d] ? "day off" : "workday"}`);
    b.addEventListener("click", () => { S.weekOff[d] = !S.weekOff[d]; prune(); renderSchedule(); baseChanged(); });
    el.appendChild(b);
  });
  const lg = $("legal"); lg.innerHTML = ""; let lastY = null;
  for (const h of BANK) {
    const y = yearOf(BANK_BY_ID[h.of].i); if (!YEARS.includes(y)) continue;   // lead-out holidays stay on, unlisted
    if (y !== lastY) { const t = document.createElement("h4"); t.className = "lyear"; t.textContent = `${y} Calendar`; lg.appendChild(t); lastY = y; }
    const l = document.createElement("label");
    l.innerHTML = `<input type="checkbox" id="bk-${h.id}" ${S.bank[h.id] ? "checked" : ""}><span>${esc(bankLabel(h))}</span><span class="d">${noYear(h.i)}${yearOf(h.i) !== y ? ", " + yearOf(h.i) : ""}</span>`;
    l.querySelector("input").addEventListener("change", ev => { S.bank[h.id] = ev.target.checked; prune(); syncPkg(); baseChanged(); });
    lg.appendChild(l);
  }
  syncPkg();
}

// ---------- category tree: checkbox rows at every level; only the arrow opens and closes ----------
function triState(input, leaves) { const on = leaves.filter(p => SEL.has(p)).length; input.checked = on > 0 && on === leaves.length; input.indeterminate = on > 0 && on < leaves.length; }
function setLeaves(leaves, on) { leaves.forEach(p => on ? SEL.add(p) : SEL.delete(p)); }
const idOf = key => "cat-" + key.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
function treeRow(level, key, label, leaves, color, expandable) {
  const r = document.createElement("div"); r.className = "node l" + level; r.style.setProperty("--c", `var(${color})`);
  const id = level === 0 ? "cat-" + key : idOf(key);
  r.innerHTML = (expandable ? `<button type="button" class="exp" aria-expanded="${OPEN.has(key)}" aria-label="${OPEN.has(key) ? "Hide" : "Show"} ${esc(label)}"></button>` : `<span class="exp-sp"></span>`)
    + `<input type="checkbox" id="${id}"><label class="nm" for="${id}">${esc(label)}</label><span class="cnt">${countOf(leaves).toLocaleString()}</span>`;
  const cb = r.querySelector("input"); triState(cb, leaves);
  cb.addEventListener("change", () => { setLeaves(leaves, cb.checked); renderTree(); filtersChanged(); });
  if (expandable) r.querySelector(".exp").addEventListener("click", () => { OPEN.has(key) ? OPEN.delete(key) : OPEN.add(key); renderTree(); });
  return r;
}
function renderTree() {
  const el = $("tree"); el.innerHTML = "";
  for (const t of TOP) {
    const node = TREE[t.id]; if (!node) continue;
    el.appendChild(treeRow(0, t.id, t.name, LEAVES_OF(t.id), t.c, true));
    if (!OPEN.has(t.id)) continue;
    if (t.hint) { const h = document.createElement("div"); h.className = "hint tree-hint"; h.textContent = t.hint; el.appendChild(h); }
    for (const p of [...node.leaves].sort((a, b) => leafName(a).localeCompare(leafName(b)))) el.appendChild(treeRow(1, p, leafName(p), [p], t.c, false));
    for (const s of Object.keys(node.subs).sort((a, b) => a.localeCompare(b))) {
      const key = t.id + "/" + s, sl = node.subs[s];
      el.appendChild(treeRow(1, key, s, sl, t.c, true));
      if (OPEN.has(key)) for (const p of [...sl].sort((a, b) => leafName(a).localeCompare(leafName(b)))) el.appendChild(treeRow(2, p, leafName(p), [p], t.c, false));
    }
  }
}

// ---------- personal dates (in memory only). One per month/day; yearly by default, or one chosen year. ----------
const PERS = []; let persSeq = 0;
// PTO-061 (chat 11): cycles Recurring -> each year in turn. Labels come from META.years, so they
// follow the calendar's window rather than naming 2027/2028 anywhere in the code.
// Three states, and the first year never needs naming: entering a date already says 2027.
//   off  -> pill reads "Recurring", unfilled. The reminder is in the first year only.
//   rec  -> pill reads "Recurring", filled.   Every year shown.
//   <y>  -> pill reads "<y> Only",  filled.   That later year alone.
// Generalises: a third year in the window simply adds a step before the cycle returns to off.
const MODES = ["off", "rec", ...YEARS.slice(1)];
const modeLabel = m => m === "off" || m === "rec" ? "Recurring" : `${m} Only`;
const modeAria = m => m === "off" ? `Recurring off, this reminder is in ${YEAR} only`
  : m === "rec" ? "Recurring, every year shown" : `${m} only`;
function persValid(v) { const r = v.match(/^(\d{2})\/(\d{2})$/); if (!r) return null; const m = +r[1], d = +r[2];
  return m >= 1 && m <= 12 && d >= 1 && d <= new Date(2000, m, 0).getDate() ? { m, d } : null; }   // 2000: Feb 29 allowed
const occur = p => (p.mode === "rec" ? YEARS : p.mode === "off" ? [YEAR] : [p.mode]).map(y => dayIndex(y, p.m - 1, Math.min(p.d, new Date(y, p.m, 0).getDate())));
function place(p) { p.ev = occur(p).map(i => { const e = { n: p.name, path: "personal", top: "personal", p: 1, src: { tag: "" }, pers: p.id };
  const day = at(i); let k = 0; while (k < day.length && day[k].bank) k++; day.splice(k, 0, e); return [i, e]; }); }
function unplace(p) { for (const [i, e] of p.ev) { const day = at(i); day.splice(day.indexOf(e), 1); } p.ev = []; }
// Typing: digits become mm/dd as you go ("312" → 03/12, "1/5" → 01/05); backspace removes the slash too.
function maskDate(raw, deleting) {
  const s = raw.replace(/[^\d/]/g, ""), slash = s.indexOf("/"); let m, d;
  if (slash >= 0) { m = s.slice(0, slash).replace(/\D/g, ""); d = s.slice(slash + 1).replace(/\D/g, ""); if (m.length === 1) m = "0" + m; }
  else { const g = s.replace(/\D/g, ""); m = g.slice(0, 2); d = g.slice(2); if (m.length === 1 && +m > 1) m = "0" + m; }
  m = m.slice(0, 2); d = d.slice(0, 2); if (d.length === 1 && +d > 3) d = "0" + d;
  return m.length < 2 ? m : m + (d || !deleting ? "/" : "") + d;
}
// PTO-091: a reminder can become a PTO day. The control acts on every occurrence the reminder
// resolves to (the pill already says which years those are), skipping any that is not a workday --
// a weekend, a regular day off, a Federal holiday or a past day. If none is workable it is disabled
// rather than silently doing nothing. Clicking an active control removes those days again.
const persDays = p => p.ev.map(([i]) => i);
const persWork = p => persDays(p).filter(isWork);
const persOn = p => { const w = persWork(p); return w.length > 0 && w.every(i => PTO.has(i)); };
// A reminder's PTO days, and any bridge taken from its own group, live and die with the anchor
// (Lief, chat 10). Groups are keyed per OCCURRENCE -- "p:<id>:<day>" -- so a recurring reminder has
// one group per year; this drops every one of them.
function dropPersPicks(p) {
  for (const [k, v] of [...SUGPICK]) if (k.startsWith("p:" + p.id + ":")) {
    v.split(",").forEach(x => PTO.delete(+x)); SUGPICK.delete(k);
  }
}
function persPtoBtn(p) {
  const occ = persDays(p), w = persWork(p), on = persOn(p);
  let tip;
  if (!w.length) tip = occ.every(i => !inRange(i) || isPast(i)) ? "Outside the calendar, or already past"
    : "Not a workday: a weekend, a regular day off or a Federal holiday";
  else { tip = (on ? "Remove " : "Create ") + plural(w.length, "PTO day") + ": " + w.map(short).join(", ")
    + (w.length < occ.length ? " (its other dates aren't workdays)" : "");
    const yrs = [...new Set(w.map(yearOf))].filter(y => (balance()[y]?.left ?? 0) < (on ? 0 : w.filter(i => yearOf(i) === y).length));
    if (yrs.length) tip += ` -- over your ${yrs.join(" and ")} balance`; }
  return `<button type="button" class="ptoadd${on ? " on" : ""}" data-id="${p.id}"${w.length ? "" : " disabled"} aria-pressed="${on}" title="${esc(tip)}" aria-label="${esc(tip)}">PTO</button>`;
}
function renderPersonal() {
  $("pers-list").innerHTML = PERS.map(p => `<li><span class="sw"></span><button type="button" class="pd" data-id="${p.id}" title="Show on the calendar">${mmdd(p.m, p.d)}</button><span class="pn" title="${esc(p.name)}">${esc(p.name)}</span>${persPtoBtn(p)}<button type="button" class="rep${p.mode === "off" ? "" : " yr"}" data-id="${p.id}" aria-label="${esc(modeAria(p.mode))}. Change" title="Click to change">${modeLabel(p.mode)}</button><button type="button" class="x" data-id="${p.id}" aria-label="Remove ${esc(p.name)}" title="Remove">×</button></li>`).join("");
  const ok = !!persValid($("pers-date").value); $("pers-go").classList.toggle("ready", ok);
}
const persErr = (msg, el) => { $("pers-err").textContent = msg; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };
$("pers-date").addEventListener("input", ev => { const el = ev.target, v = maskDate(el.value, (ev.inputType || "").startsWith("delete"));
  if (v !== el.value) el.value = v; el.removeAttribute("aria-invalid"); $("pers-err").textContent = ""; $("pers-go").classList.toggle("ready", !!persValid(v)); });
$("pers-form").addEventListener("submit", ev => {
  ev.preventDefault(); const d = $("pers-date"), nm = $("pers-name"), v = persValid(d.value);
  if (!d.value) return persErr("Type a month and day first, like 03/12.", d);
  if (!v) return persErr(`${d.value} isn't a date. Use mm/dd, like 03/12.`, d);
  if (PERS.some(p => p.m === v.m && p.d === v.d)) return persErr(`${mmdd(v.m, v.d)} is already in your list.`, d);
  const typed = nm.value.trim();
  const p = { id: ++persSeq, m: v.m, d: v.d, name: typed || $("pers-form").dataset.default, named: !!typed, mode: MODES[0], ev: [] };
  place(p); PERS.push(p); PERS.sort((a, b) => a.m - b.m || a.d - b.d);
  d.removeAttribute("aria-invalid"); $("pers-err").textContent = ""; d.value = ""; nm.value = "";
  renderPersonal(); filtersChanged(); d.focus();          // not selDay: the day keeps its pink ring and gains no blue outline
  CELLS.get(p.ev[0][0])?.scrollIntoView({ block: "center", behavior: "smooth" });   // centre it, as clicking a break does
});
$("pers-list").addEventListener("click", ev => {
  const b = ev.target.closest("button[data-id]"); if (!b) return; const p = PERS.find(x => x.id === +b.dataset.id); if (!p) return;
  // Lief, chat 10: a PTO day created from a reminder should not outlive the reminder.
  if (b.classList.contains("x")) {
    dropPersPicks(p);                                            // and any bridge taken from its own group
    for (const [i] of p.ev) PTO.delete(i);
    unplace(p); PERS.splice(PERS.indexOf(p), 1); ptoChanged(); filtersChanged(); return; }
  if (b.classList.contains("ptoadd")) { const w = persWork(p); if (!w.length) return;
    const on = persOn(p);
    // A bridge picked from this reminder's own PTO Maxxer group exists because of the anchor day, so
    // switching the anchor off takes it with it. Leaving those days behind read as a stray request
    // (Lief, chat 10); cascading matches what deleting the reminder already does, and needs no prompt.
    if (on) dropPersPicks(p);
    w.forEach(i => on ? PTO.delete(i) : PTO.add(i));
    selDay = w[0];                                          // the highlighted day moves to the reminder
    ptoChanged(); $("pers-list").querySelector(`.ptoadd[data-id="${p.id}"]`)?.focus();
    CELLS.get(w[0])?.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
  if (b.classList.contains("rep")) { const was = p.ev.map(([i]) => i), wasOn = persOn(p);
    unplace(p); p.mode = MODES[(MODES.indexOf(p.mode) + 1) % MODES.length]; place(p);
    const now = new Set(p.ev.map(([i]) => i));
    was.forEach(i => { if (!now.has(i)) PTO.delete(i); });   // a dropped occurrence takes its PTO day with it
    if (wasOn) persWork(p).forEach(i => PTO.add(i));         // and a gained one arrives already requested
    ptoChanged(); filtersChanged();
    $("pers-list").querySelector(`.rep[data-id="${p.id}"]`)?.focus(); return; }
  selDay = p.ev[0][0]; refreshYear(); renderDetail(); CELLS.get(selDay)?.scrollIntoView({ block: "center", behavior: "smooth" });
});

// ---------- days in your selection (list of everything shown on the calendar) ----------
const SEL_PAGE = 300; let selLimit = SEL_PAGE;
function renderSelList() {
  const el = $("sel-list"), rows = [];
  for (let k = 0; k < BYDAY.length; k++) for (const e of BYDAY[k]) if (!e.bank && visible(e)) rows.push([k - OFF, e]);
  $("sel-count").textContent = rows.length ? rows.length.toLocaleString() + " days" : "";
  if (!rows.length) { el.innerHTML = `<p class="note">Check a category under Show on calendar to list its days here.</p>`; return; }
  let html = "", lastM = null;
  for (const [i, e] of rows.slice(0, selLimit)) {
    const d = dateOf(i), mk = d.getFullYear() * 12 + d.getMonth();
    if (mk !== lastM) { html += `<h4>${MNAMES[d.getMonth()]} ${d.getFullYear()}</h4>`; lastM = mk; }
    html += `<button type="button" data-i="${i}" class="${selDay === i ? "cur" : ""}"><span class="dt">${short(i)}</span><span class="sw" style="--c:var(${TOPC[e.top]})"></span><span class="tx">${esc(e.n)}${srcTag(e)}<span class="leaf">${esc(e.path.split("/").slice(1).join(" › "))}</span></span></button>`;
  }
  if (rows.length > selLimit) html += `<button type="button" class="more-btn" id="sel-more">Show ${Math.min(SEL_PAGE, rows.length - selLimit)} more of ${(rows.length - selLimit).toLocaleString()}</button>`;
  el.innerHTML = html;
}
$("sel-list").addEventListener("click", ev => {
  if (ev.target.closest("#sel-more")) { selLimit += SEL_PAGE; renderSelList(); return; }
  const b = ev.target.closest("button[data-i]"); if (!b) return;
  selDay = +b.dataset.i; refreshYear(); renderDetail(); renderSelList(); CELLS.get(selDay)?.scrollIntoView({ block: "center", behavior: "smooth" });
});

// ---------- calendar (built once, refreshed in place) ----------
let selDay = null, candDays = new Set();
const CELLS = new Map();
function buildYear() {
  const el = $("year"), ctxNum = i => { const d = dateOf(i); return `<span class="n">${d.getDate()} <span class="mon">${MSH[d.getMonth()].toUpperCase()}</span></span>`; };
  MONTHS.forEach((M, x) => {
    if (M.m === 0 && x > 0) { const yb = document.createElement("div"); yb.className = "ybreak"; yb.id = "y" + M.y; yb.innerHTML = `<h2>${M.y}</h2>`; el.appendChild(yb); }
    const box = document.createElement("section"); box.className = "month"; box.id = "m" + x;
    box.innerHTML = `<h3>${MNAMES[M.m]}<span class="mm" id="mm${x}"></span></h3><div class="dow">${["S","M","T","W","T","F","S"].map(x => `<div>${x}</div>`).join("")}</div>`;
    const g = document.createElement("div"); g.className = "grid";
    const lead = dowOf(M.start);
    for (let k = 0; k < lead; k++) {
      const i = M.start - lead + k;
      if (x === 0 && i === META.leadIn.i) { g.appendChild(cell(i, ctxNum(i))); continue; }   // lead-in only before the first year
      const e = document.createElement("div"); e.className = "empty-day"; g.appendChild(e);
    }
    for (let d = 1; d <= M.len; d++) g.appendChild(cell(M.start + d - 1, `<span class="n">${d}</span>`));
    if (x === MONTHS.length - 1) for (let i = NDAYS; i < NDAYS + LEADOUT && dowOf(i) !== 0; i++) g.appendChild(cell(i, ctxNum(i)));  // finish the last week
    box.appendChild(g); el.appendChild(box);
  });
}
function cell(i, num) {
  const btn = document.createElement("button"); btn.type = "button"; btn.dataset.i = i;
  btn.innerHTML = `<span class="top">${num}<span class="ics"></span></span><span class="lbl"></span><span class="dots"></span><span class="badge"></span>`;
  btn._ics = btn.querySelector(".ics"); CELLS.set(i, btn); return btn;
}
function refreshYear() {
  const streakFirst = new Map(), inStreak = new Set();
  for (let i = MINI; i <= MAXI; ) {
    if (isOff(i)) { const [a, b] = streakAround(i), len = b - a + 1;
      if (len >= 3) { for (let k = a; k <= b; k++) inStreak.add(k); streakFirst.set(a, len); }
      i = b + 1; } else i++;
  }
  for (const [i, btn] of CELLS) {
    const bk = bankAt(i), cls = ["day"];
    if (bk) cls.push("legal"); else if (regOff(i)) cls.push("off");
    if (PTO.has(i)) cls.push("pto"); if (inStreak.has(i)) cls.push("str"); if (streakFirst.has(i)) cls.push("first");
    if (at(i).some(e => e.pers)) cls.push("pers");
    if (candDays.has(i)) cls.push("cand"); if (selDay === i) cls.push("sel"); if (viewOnly(i)) cls.push("ctx");
    btn.className = cls.join(" ");
    const ev = at(i).filter(visible), tops = [...new Set(ev.filter(e => !iconFor(e) && !e.bank).map(e => e.top))];  // the cell fill already shows a holiday
    btn.children[1].innerHTML = ev.slice(0, 3).map(e => `<span class="ln">${esc(e.n)}</span>`).join("") + (ev.length > 3 ? `<span class="more">+${ev.length - 3} more</span>` : "");
    btn._ics.innerHTML = [...new Set(ev.map(iconFor).filter(Boolean))].slice(0, 2).map(svgIcon).join("");
    btn.children[2].innerHTML = tops.slice(0, 5).map(t => `<i style="--c:var(${TOPC[t]})"></i>`).join("");
    btn.children[3].textContent = streakFirst.has(i) ? streakFirst.get(i) + "d" : "";
    const state = PTO.has(i) ? "PTO" : bk ? holKind(bk) : regOff(i) ? "day off" : "workday";
    btn.setAttribute("aria-label", `${fmt(i, true)}, ${state}${ev.length ? `, ${ev.length} on calendar` : ""}`);
    btn.setAttribute("aria-pressed", PTO.has(i));
    btn.title = `${fmt(i, true)}${ev.length ? "\n" + ev.slice(0, 6).map(e => "• " + e.n).join("\n") + (ev.length > 6 ? `\n+${ev.length - 6} more` : "") : ""}`;
  }
  MONTHS.forEach((M, x) => { let n = 0; for (let d = 0; d < M.len; d++) if (PTO.has(M.start + d)) n++; $("mm" + x).textContent = n ? `${n} PTO` : ""; });
  let vis = 0; for (const day of BYDAY) for (const e of day) if (!e.bank && visible(e)) vis++;
  $("vis-count").textContent = vis ? vis.toLocaleString() + " shown" : "";
}
$("year").addEventListener("click", ev => {
  const b = ev.target.closest(".day"); if (!b) return;
  const i = +b.dataset.i; selDay = i;
  if (isWork(i)) { PTO.has(i) ? PTO.delete(i) : PTO.add(i); }
  const [ra] = streakAround(i);                                    // outline the break this day now sits in, if any
  curBreak = isOff(i) && segments().some(x => x.a === ra) ? ra : null;
  if (isWork(i) || PTO.has(i)) { ptoChanged(); $("blocks").querySelector(".brk.cur")?.scrollIntoView({ block: "nearest" }); }
  else { refreshYear(); renderDetail(); renderBlocks(); }
  if (document.body.classList.contains("xp")) openDrawer();
});

// ---------- detail ----------
// PTO-004: what this day IS, and nothing about the plan — the PTO and break pills restated the break list.
function renderDetail() {
  const el = $("detail");
  if (selDay === null) { el.innerHTML = ""; return; }   // no stale day once nothing is selected
  const i = selDay, bk = bankAt(i), tags = [];
  if (bk) tags.push(`<span class="tag legal">${holKind(bk)}</span>`);
  else if (S.weekOff[dowOf(i)]) tags.push(`<span class="tag">Regular day off</span>`);
  if (!regOff(i)) tags.push(`<span class="tag">${viewOnly(i) ? "View only" : "Workday"}</span>`);
  const all = at(i).filter(e => !e.bank || S.bank[e.bank]);
  const vis = all.filter(visible), hid = all.filter(e => !visible(e));
  // One link per item: the name itself (links.tsv). Opens in a new tab.
  const li = e => { const ic = iconFor(e), l = linkOf(e); return `<li${e.al ? ` title="Also listed as: ${esc(e.al.join("; "))}"` : ""}><span class="sw" style="--c:var(${TOPC[e.top]})"></span><span>${ic ? svgIcon(ic) : ""}${l ? aLink(l, esc(e.n)) : esc(e.n)}${srcTag(e)}</span></li>`; };
  el.innerHTML = `<h3>${fmt(i, true)}</h3><div class="status">${tags.join("")}</div>
    ${vis.length ? `<ul class="evs">${vis.map(li).join("")}</ul>` : ""}
    ${hid.length ? `<details class="more"><summary>${hid.length} more in other categories</summary><ul class="evs">${hid.map(li).join("")}</ul></details>` : ""}`;
}

// ---------- suggestions: ONE engine (PTO-104), generating NAMED MOVES (PTO-107) ----------
// Until chat 12 there were two searches and only one had ever been fixed: reminder anchors walked
// outward ACROSS days off, while holiday groups kept the 0.2 search, which looked only INSIDE one
// unbroken run of workdays and gated on a TOTAL ratio. That is why a 7-day option was unreachable
// at any bridge value under Wed/Sat, and why a 4-day MLK card that only added the Tuesday after
// still passed the gate. There is now one search for every anchor.
//
// It no longer enumerates every cost and filters the result. Lief does not think in costs; every
// expectation he has stated reads as a small set of NAMED MOVES -- the day itself, the days before,
// the days after, both, add a day, the longest break. A span always ends on a run of days off and
// whole workday runs are bought, never a partial stub, so the dangle rule, the dominance rule and
// the ratio gate all disappear with the ladder they were invented to prune.
let SUGS = [];
// >>> ENGINE
const runFwd = i => { let b = i; while (isWork(b + 1)) b++; return b; };
const runBack = i => { let a = i; while (isWork(a - 1)) a--; return a; };
// From `from`, step across one block of days off and return the whole workday run beyond it.
function runBeyond(from, step) {
  let k = from;
  while (k >= MINI && k <= MAXI && regOff(k)) k += step;
  if (!isWork(k)) return null;
  return step < 0 ? range(runBack(k), k) : range(k, runFwd(k));
}
// What a set of PTO days actually buys: the days themselves plus the off-blocks either end.
function spanOf(days) {
  let lo = days[0], hi = days[days.length - 1];
  while (lo - 1 >= MINI && regOff(lo - 1)) lo--;
  while (hi + 1 <= MAXI && regOff(hi + 1)) hi++;
  return [lo, hi];
}
// The named moves for one anchor. A FREE anchor (a holiday off-block, or a reminder landing on a
// day off) carries `block`; a WORKDAY anchor (a reminder the user has turned into a PTO day)
// carries `core`, which since PTO-118 is the anchor day alone: a PTO day already taken is a day
// off like a holiday, so cards build outward from it either way instead of first running forward. `back`/`fwd` are the whole workday runs outward from there, in order.
function movesFor(A) {
  const core = A.core, back = [], fwd = [];
  let k = (A.block ? A.block[0] : core[0]) - 1;
  for (let n = 0; n < 6; n++) { const r = runBeyond(k, -1); if (!r) break; back.push(r); k = r[0] - 1; }
  k = (A.block ? A.block[1] : core[core.length - 1]) + 1;
  for (let n = 0; n < 6; n++) { const r = runBeyond(k, 1); if (!r) break; fwd.push(r); k = r[r.length - 1] + 1; }
  const mv = [];
  // PTO-116: "Add a day" is gone. A single PTO day that joins the anchor to nothing is not a card.
  if (core.length) mv.push(["This day", core]);
  if (back[0]) mv.push(["The days before", core.concat(back[0])]);
  if (fwd[0]) mv.push(["The days after", core.concat(fwd[0])]);
  if (back[0] && fwd[0]) mv.push(["Before and after", core.concat(back[0], fwd[0])]);
  // PTO-115: a forward-only week. Where the first run after a holiday block is a LONE workday,
  // "The days after" buys only that day, and every larger move also reaches backward, so a break
  // that STARTS on the holiday was unreachable (Wed/Sun MLK: Jan 17 to Jan 24, 8 days off for 4).
  // An addition only: no existing move changes. Offered where the anchor touches a HOLIDAY (A.hol):
  // a holiday block, a reminder on a day off inside one, or a reminder taken as PTO whose own run
  // meets one (Lief, chat 16). A reminder on an ordinary weekend does not get it.
  if (A.hol && fwd[0] && fwd[0].length === 1 && fwd[1]) mv.push(["The week after", core.concat(fwd[0], fwd[1])]);
  { let best = null;                                   // the largest combination of whole runs inside the gap limit
    for (let j = 0; j <= back.length; j++) for (let n = 0; n <= fwd.length; n++) {
      const days = core.concat(...back.slice(0, j), ...fwd.slice(0, n)).sort((a, b) => a - b);
      if (!days.length || days.length > S.maxGap) continue;
      const [lo, hi] = spanOf(days), total = hi - lo + 1;
      if (!best || total > best.total || (total === best.total && days.length < best.days.length)) best = { days, total };
    }
    if (best) mv.push(["The longest break", best.days]); }
  // PTO-110: a two-week option. The longest break is bounded by PTO COST, so a span that needs nine
  // PTO days is unreachable at any schedule -- which is why no ~2-week card existed. This move is
  // bounded by SPAN instead, and grows EVENLY either side of the anchor: maximising raw span alone
  // drifts one-sided and returned a fortnight that did not touch the holiday it was anchored to.
  // The even-growth test is skipped where one side has no runs at all, or New Year's would starve.
  // PTO-119 (Lief, chat 16): "the current week, plus the following week". A.wkStart is the last
  // week boundary on or before the anchor -- the first weekly day off counting from Sunday -- and
  // the card is every workday in the fifteen days from there. Unlike the centred fortnights below it
  // always runs forward from the anchor's own week (Wed/Sun, PTO Tue Aug 17: Aug 15 to Aug 29).
  if (A.wkStart != null) { const d = []; for (let k = A.wkStart; k <= A.wkStart + 14; k++) if (isWork(k)) d.push(k);
    if (d.length) mv.push(["This week and next", d]); }
  // PTO-116, NO STRANDING: a card never leaves a LONE workday between itself and the next day off.
  // Where it would, it grows to take that day (and repeats). This replaces the dangle filter: the
  // Wed/Sun Veterans Day 3-day card becomes the 5-day card and is shown once.
  const outRun = (i, step) => { let n = 0, k = i; while (k >= MINI && k <= MAXI && isWork(k)) { n++; k += step; } return n; };
  const absorb = d => { const days = d.slice(); for (;;) { const [lo, hi] = spanOf(days);
    if (outRun(lo - 1, -1) === 1) { days.unshift(lo - 1); continue; }
    if (outRun(hi + 1, 1) === 1) { days.push(hi + 1); continue; }
    return days; } };
  // PTO-116, TWO WEEKS: one card per weekday a fortnight can start on (so Wed/Sun offers a Sunday-
  // to-Sunday and a Wednesday-to-Wednesday break), each the most centred on the anchor, a tie going
  // to the later one. Where no span reaches a fortnight, the old even-growth choice is the fallback.
  { const aLo = A.block ? A.block[0] : core[0], aHi = A.block ? A.block[1] : core[core.length - 1], cands = [];
    for (let j = 0; j <= back.length; j++) for (let n = 0; n <= fwd.length; n++) {
      const raw = core.concat(...back.slice(0, j), ...fwd.slice(0, n)).sort((a, b) => a - b);
      if (!raw.length) continue;
      const days = absorb(raw), [lo, hi] = spanOf(days), total = hi - lo + 1;
      if (total > S.maxSpan) continue;
      cands.push({ days, total, lo, skew: Math.abs((aLo - lo) - (hi - aHi)), even: !(back.length && fwd.length && Math.abs(j - n) > 1) });
    }
    const two = cands.filter(c => c.total >= S.maxSpan - 1);
    if (two.length) {
      const by = new Map();
      for (const c of two) { const k = ((c.lo % 7) + 7) % 7, b = by.get(k);
        if (!b || c.skew < b.skew || (c.skew === b.skew && c.lo > b.lo)) by.set(k, c); }
      for (const c of by.values()) mv.push(["About two weeks", c.days]);
    } else {
      let best = null;
      for (const c of cands) if (c.even && (!best || c.total > best.total || (c.total === best.total && c.days.length < best.days.length))) best = c;
      if (best) mv.push(["About two weeks", best.days]);
    } }
  const out = [], seen = new Set();
  for (const [move, raw] of mv) {
    let days = [...new Set(raw)].sort((a, b) => a - b);
    if (!days.length || !days.every(isWork)) continue;
    days = absorb(days);
    // No PTO-cost ceiling here (PTO-110). It silently discarded "Before and after" wherever it cost
    // more than the gap limit -- 9 PTO on a Sat/Sun MLK -- which contradicts the rule that a named
    // move is never dropped. The named moves are bounded by the runs that exist; only the extras
    // need a ceiling, and the two-week move carries its own in S.maxSpan.
    if (!days.length || !days.every(isWork)) continue;
    const [lo, hi] = spanOf(days), total = hi - lo + 1;
    if (!regOff(hi) && hi !== A.keep) continue;        // every option ends on a day off (chat 11); a PTO day already taken counts (PTO-118)
    if (total <= days.length || isPast(days[0])) continue;   // PTO-005
    const key = days.join(","); if (seen.has(key)) continue; seen.add(key);
    out.push({ move, days, key, total, ratio: total / days.length, keep: A.keep, start: lo, end: hi });
  }
  out.sort((x, y) => x.days.length - y.days.length || x.total - y.total);
  // The four named moves are never dropped for being dominated -- they are different answers, not
  // competing prices, and dominance is exactly what used to suppress the before-option Lief asked
  // for by name. The two EXTRAS are different: "Add a day" and "The longest break" exist only to
  // fill a gap, so one goes when a named move costs no more and buys strictly more -- the 1-PTO
  // Wednesday before Thanksgiving (2 days off) against the 1-PTO Friday after it (4 days off).
  const EXTRA = new Set(["The longest break", "About two weeks", "This week and next"]);
  const named = out.filter(s => !EXTRA.has(s.move));
  for (let i = out.length - 1; i >= 0; i--) if (EXTRA.has(out[i].move)
    && named.some(m => m.days.length <= out[i].days.length && m.total >= out[i].total)) out.splice(i, 1);
  // PTO-116 (Lief, chat 16) retired the dangle FILTER and its two exemptions. A card that would
  // strand a lone workday is no longer dropped: absorb() above has already grown it to take that
  // day, so the entry option and the maximum cannot disappear and nothing here needs filtering.
  return out;
}
// <<< ENGINE
function computeSugs() {
  const anchors = [], groups = new Map();
  // Holiday groups are keyed by OFF-BLOCK, not by holiday, so two checked holidays in one block
  // (Good Friday with Easter, Thanksgiving with the day after) are one group with a joined label
  // rather than two groups offering the same cards.
  const seenBlock = new Set();
  // PTO-115: does an off-block hold a checked holiday? Decides whether "The week after" is offered.
  const HOLS = new Set(BANK.filter(h => S.bank[h.id]).map(h => h.i));
  // PTO-119: the week boundary is the first weekly day off counting from Sunday; wkStart(i) is the last one on or before i.
  let wk = -1; for (let d = 6; d >= 0; d--) if (S.weekOff[d]) wk = d;
  const wkStart = i => { if (wk < 0) return null; let k = i; while (dowOf(k) !== wk) k--; return k; };
  const holAt = k => { if (!regOff(k)) return false; const [lo, hi] = runAround(k, regOff); for (let d = lo; d <= hi; d++) if (HOLS.has(d)) return true; return false; };
  for (const h of BANK) {
    if (!S.bank[h.id] || h.i < MINI || h.i > MAXI) continue;
    const [lo, hi] = runAround(h.i, regOff);
    if (seenBlock.has(lo)) continue; seenBlock.add(lo);
    const names = [...new Set(BANK.filter(x => S.bank[x.id] && x.i >= lo && x.i <= hi).map(x => BANK_BY_ID[x.of].name))];
    anchors.push({ gkey: "h:" + lo, label: names.join(" + "), block: [lo, hi], core: [], keep: null, hol: true, wkStart: wkStart(lo) });
  }
  // PTO-010(a): a reminder is an anchor in its own right, so the bridges around a birthday sit in
  // PTO Maxxer beside the holiday ones. A reminder on a regular day off cannot itself be PTO --
  // prune() would delete it and it buys no extra time off -- but it still anchors a break, and such
  // a group has no anchor day of its own, so every day in a pick is the user's to take back.
  for (const p of PERS) for (const [i] of p.ev) {
    if (!inRange(i) || isPast(i)) continue;
    const gkey = "p:" + p.id + ":" + i;                 // per occurrence: a recurring reminder is one group per year
    if (isWork(i)) { if (!PTO.has(i)) continue;         // a workday anchor must itself be PTO
      anchors.push({ gkey, label: `${p.name} · ${short(i)}`, block: null, core: [i], keep: i, hol: holAt(i - 1) || holAt(runFwd(i) + 1), wkStart: wkStart(i) }); }
    else { const [lo, hi] = runAround(i, regOff);
      anchors.push({ gkey, label: `${p.name} · ${short(i)} (day off)`, block: [lo, hi], core: [], keep: null, hol: holAt(i), wkStart: wkStart(lo) }); }
  // group labels above join the name and the date with a middot: \u00b7
  }
  for (const A of anchors) { const list = movesFor(A); if (list.length) groups.set(A.gkey, { key: A.gkey, label: A.label, list }); }
  SUGS = [...groups.values()].sort((x, y) => Math.min(...x.list.map(s => s.start)) - Math.min(...y.list.map(s => s.start)));
}
// PTO-080: one active suggestion per group. The pick is held explicitly rather than derived from
// the calendar, because a shorter option nested inside a longer one would otherwise light up with
// it. The calendar stays authoritative: if the picked days stop being PTO, the pick is dropped.
const SUGPICK = new Map();
function renderSugs() {
  const el = $("sugs"); el.innerHTML = "";
  // PTO-103 (Lief, chat 11): one tally per year, always visible, drawn as the masthead balance row
  // in miniature -- the year label ABOVE a bordered box, the number alone and signed. The v0.3.f
  // version summed REMAINING across years and hid itself when nothing was selected, so on a grant
  // of 10 it showed nothing at load and then 19 where the header -- which is first-year only --
  // showed 9. A figure that reports a BALANCE is worth stating at load; one that reported the
  // selection would not be. Chat 12: the boxes are sized for two digits and a sign, and the words
  // "left" and "over" are gone -- the sign carries that, which is also what PTO-023 asks for.
  { const B0 = balance(), c = $("sug-count"); c.className = "tals";
    c.innerHTML = YEARS.map(y => { const l = B0[y].left;
      return `<span class="tal"><span class="ty">${y}</span><span class="tb ${l < 0 ? "bad" : "ok"}">${l}</span></span>`;
    }).join(""); }
  // until v0.3.i this line read year, separator, figure, with the separator written as \u00b7
  const B = balance(); let lastY = null;
  if (!SUGS.length) { el.innerHTML = `<p class="note">No bridges next to your holidays at this setting.</p>`; return; }
  for (const G of SUGS) {
    const of = G.key, list = G.list, y = yearOf(list[0].days[0]);     // grouped under the year the PTO days fall in
    if (y !== lastY) { const yh = document.createElement("h4"); yh.className = "sugyear"; yh.textContent = y; el.appendChild(yh); lastY = y; }
    const hd = document.createElement("h3"); hd.className = "sughead";
    hd.textContent = G.label; el.appendChild(hd);   // no tally: the right panel carries the totals

    const picked = list.find(x => x.key === SUGPICK.get(of));
    if (picked && !picked.days.every(k => PTO.has(k))) SUGPICK.delete(of);   // changed on the calendar
    for (const s of list) {
      const on = SUGPICK.get(of) === s.key, need = s.days.filter(k => !PTO.has(k)).length, n = s.days.length;
      // PTO-078: no Add/Remove button -- the whole card toggles the suggestion.
      const sy = yearOf(s.days[0]), left = B[sy]?.left ?? 0;
      // Switching within a group drops the current pick first, so those days are not spent twice.
      // Without this an alternative that would bring the year back under budget still showed red.
      const cur = list.find(x => x.key === SUGPICK.get(of));
      const freed = cur && cur.key !== s.key
        ? cur.days.filter(k => k !== cur.keep && PTO.has(k) && !s.days.includes(k) && yearOf(k) === sy).length : 0;
      // PTO-058 is explicit that nothing may be blocked, and a disabled card is a blocked selection
      // with no explanation beyond a tooltip. Over-allocation is now shown instead: the card can be
      // picked, and a pick that puts the year over budget shades red rather than green.
      const over = on ? left < 0 : need > left + freed;
      const d = document.createElement("button"); d.type = "button";
      d.className = "sug" + (on ? " on" : "") + (over ? " over" : "");
      if (over) d.title = on ? `${plural(-left, "PTO day")} over your ${sy} balance`
                             : `Uses ${plural(need, "PTO day")}; ${plural(Math.max(0, left), "day")} left in ${sy}`;
      d.setAttribute("aria-pressed", on);
      const take = n === 1 ? short(s.days[0]) : `${short(s.days[0])} – ${short(s.days[n-1])}`;
      // PTO-098: the result leads, the cost follows. Lief: "that is how folks would think about
      // the process of conceptualizing what the value of the tool provides." Deliberately the
      // opposite order to the PTO Requests break card (PTO-093), because that pane answers a
      // different question -- what have I spent, rather than what could I get.
      d.innerHTML = `<span class="t"><span class="ratio">${plural(s.total, "day")} off</span> · ${short(s.start)} – ${short(s.end)}</span>`
                  + `<span class="s">${plural(n, "PTO day")}: ${take}</span>`;
      d.addEventListener("mouseenter", () => { candDays = new Set(s.days); refreshYear(); });
      d.addEventListener("mouseleave", () => { candDays = new Set(); refreshYear(); });
      // PTO-080: the cards in a group are alternatives, so only one can be active. Switching drops the
      // previous one's days first, which stops a nested shorter option lighting up with a longer one.
      d.addEventListener("click", () => {
        // a reminder's own day is what anchors its group, so unpicking a bridge never takes it away
        const drop = x => x.days.forEach(k => { if (k !== x.keep) PTO.delete(k); });   // keep is null on a holiday or day-off group: all days return
        if (on) { drop(s); SUGPICK.delete(of); }
        else {
          const prev = list.find(x => x.key === SUGPICK.get(of));
          if (prev) drop(prev);                                // swap, not add: the group holds one choice
          s.days.forEach(k => PTO.add(k)); SUGPICK.set(of, s.key);
        }
        ptoChanged();
        CELLS.get(s.days[0])?.scrollIntoView({ block: "center", behavior: "smooth" });   // centre the week it starts in, as a break click does
      });
      el.appendChild(d);
    }
  }
}

// ---------- PTO segments + request ----------
// A segment is the PTO days inside one continuous break (weekends and holidays between them don't split it).
function segments() {
  const days = [...PTO].sort((a, b) => a - b), seen = new Set(), out = [];
  for (const i of days) {
    if (seen.has(i)) continue;
    const [a, b] = streakAround(i), p = days.filter(k => k >= a && k <= b); p.forEach(k => seen.add(k));
    const runs = []; for (const k of p) { const r = runs[runs.length - 1]; if (r && k === r[1] + 1) r[1] = k; else runs.push([k, k]); }
    out.push({ a, b, p, runs });
  }
  return out;
}
const runShort = r => r[0] === r[1] ? short(r[0]) : `${short(r[0])} – ${short(r[1])}`;
// PTO-004: a break is named after the observance it is anchored to, with a month fallback. Renaming is offered, never forced.
// A break's title is settled the first time the break is seen and then frozen, so adding a personal
// reminder later never rewrites a title already on screen. A break that grows or shrinks keeps its
// title (matched by any shared PTO day); a break that is removed loses it, and a fresh one re-derives.
const BRKNAME = new Map();                                  // first day off -> { name, days }
let curBreak = null;                                        // the break to outline in PTO Requests
// An occasion keeps its own name. Only the few that are conventionally said without the trailing
// word lose it, so we get "Thanksgiving break" but "Mother's Day break" and "Memorial Day break".
// This is display copy, not calendar data; see pto-decisions.md PTO-066 on moving it to a table.
const DROP_TAIL = new Set(["Thanksgiving Day", "Christmas Day", "New Year's Day", "Easter Sunday", "Halloween Day"]);
const occName = n => DROP_TAIL.has(n) ? n.replace(/\s+\w+$/, "") : n;
const holShort = n => /Martin Luther King/.test(n) ? "MLK" : occName(n.replace(/^Birthday of /, ""));
function anchorOf(x) {
  for (let k = x.a; k <= x.b; k++) { const h = bankAt(k); if (h) return holShort(BANK_BY_ID[h.of].name); }
  for (let k = x.a; k <= x.b; k++) { const e = at(k).find(e => e.path === "common/Popular days"); if (e) return occName(e.n); }   // Popular days only: moon phases and novelty days are not anchors
  return null;
}
// PTO-062: a personal reminder on one of the break's own PTO days names the break, ahead of any observance.
function persNameIn(x) {
  for (const k of x.p) for (const e of at(k)) if (e.pers) { const p = PERS.find(q => q.id === e.pers); if (p) return p.named ? `${p.name} Break` : "Personal Reminder Break"; }
  return null;
}
// "weekend" and "week" are both retired: days off vary by schedule, so every span is a break.
const obsTitle = x => { const a = anchorOf(x); return `${a || MNAMES[dateOf(x.a).getMonth()]} Break`; };
// A break only takes its name from a personal reminder at the moment it first appears.
const newTitle = x => { const pn = persNameIn(x); return pn ? { name: pn, pers: true } : { name: obsTitle(x), pers: false }; };
function syncTitles(bl) {
  const keep = new Map(), used = new Set();
  for (const x of bl) {
    let rec = BRKNAME.get(x.a);
    if (rec && used.has(rec)) rec = null;
    // a break that grew or shrank is the same break: match it by any shared PTO day
    if (!rec) for (const [k, r] of BRKNAME) { if (used.has(r) || k === x.a) continue; if (r.days.some(d => x.p.includes(d))) { rec = r; break; } }
    if (!rec) rec = newTitle(x);                             // brand new: a reminder on it may name it
    else if (!rec.user && !rec.pers) rec.name = obsTitle(x);  // already on screen: follows the observance, never a late reminder
    used.add(rec); rec.days = x.p.slice(); keep.set(x.a, rec);
  }
  BRKNAME.clear(); for (const [k, v] of keep) BRKNAME.set(k, v);
}
const brkTitle = x => BRKNAME.get(x.a)?.name ?? obsTitle(x);
function startRename(btn, x) {
  const inp = document.createElement("input");
  inp.type = "text"; inp.className = "bname"; inp.value = btn.textContent; inp.maxLength = 40;
  inp.setAttribute("aria-label", "Name this break");
  btn.replaceWith(inp); inp.focus(); inp.select();
  let settled = false;
  const done = keep => {
    if (settled) return; settled = true;
    if (keep) { const v = inp.value.trim(), r = BRKNAME.get(x.a);
      if (r) { if (v) { r.name = v; r.user = true; } else Object.assign(r, newTitle(x), { user: false }); } }   // cleared: back to the derived name
    renderBlocks();
  };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); done(true); } else if (e.key === "Escape") { e.preventDefault(); done(false); } });
  inp.addEventListener("blur", () => done(true));
}
function renderBlocks() {
  const bl = segments(), el = $("blocks"), sum = $("sumline");
  syncTitles(bl);
  if (curBreak !== null && !bl.some(x => x.a === curBreak)) curBreak = null;
  const offDays = bl.reduce((s, x) => s + (x.b - x.a + 1), 0);
  const stat = (n, w, cap) => `<span class="st"><span class="n">${n}</span><span class="l">${n === 1 ? w : w + "s"}${cap || ""}</span></span>`;
  const B2 = balance(), over = YEARS.filter(y => B2[y].left < 0);
  sum.innerHTML = bl.length
    ? stat(PTO.size, "PTO day") + stat(offDays, "day", " off") + stat(bl.length, "Break")
      + (over.length ? `<span class="sub warn">${over.map(y => `${plural(-B2[y].left, "PTO day")} over your ${y} balance`).join(" \u00b7 ")}</span>` : "")
    : `<span class="sub">Pick workdays on the calendar or add a bridge from PTO Maxxer. Your totals show here.</span>`;
  sum.classList.toggle("over", over.length > 0);
  el.innerHTML = "";
  for (const x of bl) {
    const card = document.createElement("div"); card.className = "brk" + (x.a === curBreak ? " cur" : "");
    const head = document.createElement("div"); head.className = "bh";
    const t = document.createElement("button");
    t.type = "button"; t.className = "bt"; t.textContent = brkTitle(x); t.title = "Click to rename this break";
    t.addEventListener("click", () => startRename(t, x));
    const del = document.createElement("button");
    del.type = "button"; del.className = "bx"; del.textContent = "\u00d7";
    del.title = "Remove this break"; del.setAttribute("aria-label", `Remove ${brkTitle(x)}, ${plural(x.p.length, "PTO day")}`);
    del.addEventListener("click", () => { x.p.forEach(k => PTO.delete(k)); BRKNAME.delete(x.a); if (curBreak === x.a) curBreak = null; ptoChanged(); });
    head.append(t, del);
    const go = document.createElement("button"); go.type = "button"; go.className = "bgo";
    // Lief, chat 10: cost first, then what it buys, then the span. "1 PTO day" beside "2 days off"
    // read as a contradiction until the arrow made the two causal.
    go.innerHTML = `<span class="o">${plural(x.p.length, "PTO day")} \u2192 ${plural(x.b - x.a + 1, "day")} off</span><span class="d">${x.a === x.b ? short(x.a) : `${short(x.a)} to ${short(x.b)}`}</span>`;
    go.addEventListener("click", () => { curBreak = x.a; selDay = x.p[0]; candDays = new Set(x.p); refreshYear(); renderDetail(); renderBlocks();
      CELLS.get(x.a)?.scrollIntoView({ block: "center", behavior: "smooth" });   // centre the week the break starts in
      setTimeout(() => { candDays = new Set(); refreshYear(); }, 1600); });
    card.append(head, go); el.appendChild(card);
  }
  for (const id of ["copy", "clear", "pdf"]) $(id).disabled = !bl.length;
}
const DFULL = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const reqDay = i => { const d = dateOf(i); return `${MSH[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} (${DFULL[d.getDay()]})`; };
function requestLines() {
  // PTO-008: one flat chronological list, each day with its weekday, then a single balance sentence.
  const days = [...PTO].sort((a, b) => a - b); if (!days.length) return [];
  const B = balance(), yrs = YEARS.filter(y => usedIn(y));
  const lines = ["I am requesting the following PTO days:", ""];
  for (const i of days) lines.push(`* ${reqDay(i)}`);
  lines.push("");
  if (yrs.length > 1) for (const y of yrs) lines.push(`For ${y} I should have ${plural(B[y].avail, "day")} of PTO available, and this request is for ${plural(usedIn(y), "PTO day")}.`);
  else lines.push(`I should have ${plural(B[yrs[0]].avail, "day")} of PTO available, and this request is for ${plural(PTO.size, "PTO day")}.`);
  lines.push("", "Thank you,");
  return lines;
}
const toast = m => { $("toast").textContent = m; clearTimeout(toast.t); toast.t = setTimeout(() => $("toast").textContent = "", 4000); };
$("copy").addEventListener("click", () => {
  const txt = requestLines().join("\n"), ta = $("reqtext");
  const fallback = () => { ta.hidden = false; ta.value = txt; ta.select(); toast("Select the text below and copy it."); };
  try { navigator.clipboard.writeText(txt).then(() => toast("Copied. Paste it into your request."), fallback); } catch (e) { fallback(); }
});
const disarmClear = () => { const c = $("clear"); if (!c.dataset.arm) return; delete c.dataset.arm; c.removeAttribute("aria-label"); clearTimeout(c.t); $("toast").textContent = ""; };
$("clear").addEventListener("click", ev => {
  ev.stopPropagation();
  const c = $("clear");
  if (c.dataset.arm) { PTO.clear(); BRKNAME.clear(); SUGPICK.clear(); selDay = null; curBreak = null; disarmClear(); ptoChanged(); toast("All PTO cleared."); }
  else { c.dataset.arm = 1; c.setAttribute("aria-label", "Confirm clearing all PTO"); toast("Click Confirm to clear all PTO, or anywhere else to cancel."); clearTimeout(c.t); c.t = setTimeout(disarmClear, 6000); }
});
// backing out: Escape, or a click anywhere else
document.addEventListener("click", disarmClear);
document.addEventListener("keydown", ev => { if (ev.key === "Escape") disarmClear(); });
let dl = null;
// The Claude viewer needs its downloads capability; on the open web a Blob + <a download> does the same job.
(async () => { try { dl = await window.claude?.use?.("downloads"); } catch (e) { dl = null; } renderBlocks(); })();
function blobSave(filename, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type })), a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function offer(filename, data, done, type = "application/pdf") {
  if (dl) {
    try { await dl.save({ filename, data }); toast(done); return; }
    catch (e) { if (e && e.code === "declined") { toast("Download cancelled."); return; } }
  }
  try { blobSave(filename, data, type); toast(done); }
  catch (e) { toast("Download isn't available here. Use Copy request."); }
}
// Print: the viewer blocks the print dialog, so build a PDF the viewer can save and print.
let jspdf = null;
function loadPdfLib() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return jspdf || (jspdf = new Promise((ok, no) => { const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; s.onload = () => ok(window.jspdf); s.onerror = () => { jspdf = null; no(); }; document.head.appendChild(s); }));
}
$("pdf").addEventListener("click", async () => {
  const b = $("pdf"); b.disabled = true; b.textContent = "Preparing…";
  try {
    const { jsPDF } = await loadPdfLib(), doc = new jsPDF({ unit: "pt", format: "letter" });
    const lines = requestLines(); let y = 72;
    doc.setFontSize(11);
    lines.forEach((l, n) => {
      if (y > 720) { doc.addPage(); y = 72; }
      doc.setFont("helvetica", n === 0 ? "bold" : "normal");
      if (l) doc.text(l, l.startsWith("* ") ? 90 : 72, y); y += l ? 16 : 10;
    });
    const pdf = doc.output("arraybuffer");
    await offer(`pto-request-${[...new Set([...PTO].map(yearOf))].sort().join("-")}.pdf`, pdf, "PDF saved. Open it to print.");
  } catch (e) { toast("Couldn't build the PDF here. Use Copy request."); }
  b.disabled = !PTO.size; b.textContent = "Print (PDF)";
});

// ---------- search ----------
const ALL = []; BYDAY.forEach((day, k) => day.forEach(e => ALL.push({ i: k - OFF, e, k: (e.n + " " + (e.al || []).join(" ") + " " + (e.top === "world" || e.top === "region" ? leafName(e.path) : "")).toLowerCase() })));
$("q").addEventListener("input", () => {
  const v = $("q").value.trim().toLowerCase(), r = $("results");
  if (v.length < 2) { r.hidden = true; return; }
  const pool = PERS.flatMap(p => p.ev.map(([i, e]) => ({ i, e, k: p.name.toLowerCase() }))).concat(ALL);
  const hits = pool.filter(x => x.k.includes(v) && !(x.e.bank && !S.bank[x.e.bank])).slice(0, 60);
  r.innerHTML = hits.length ? hits.map(h => `<button type="button" data-i="${h.i}"><span class="dt">${short(h.i)}</span><span class="sw" style="--c:var(${TOPC[h.e.top]})"></span><span>${esc(h.e.n)}${srcTag(h.e)}</span></button>`).join("")
    : `<div class="empty">No days match “${esc(v)}”.</div>`;
  r.hidden = false;
});
$("results").addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; selDay = +b.dataset.i; $("results").hidden = true; refreshYear(); renderDetail(); CELLS.get(selDay)?.scrollIntoView({ block: "center", behavior: "smooth" }); });
document.addEventListener("click", ev => { if (!ev.target.closest(".search")) $("results").hidden = true; });
$("q").addEventListener("keydown", ev => { if (ev.key === "Escape") $("results").hidden = true; });

// ---------- expand calendar: hides both side columns; Your PTO and Day details open as a drawer ----------
const XP_LABEL = { false: ["expand", "Expand calendar"], true: ["collapse", "Collapse calendar"] };
function setExpanded(on) {
  document.body.classList.toggle("xp", on); if (!on) closeDrawer();
  const b = $("expand"), [ic, tx] = XP_LABEL[on]; b.setAttribute("aria-pressed", on);
  b.querySelector("use").setAttribute("href", "#i-" + ic); b.querySelector("span").textContent = tx;
}
function openDrawer() { document.body.classList.add("drawer"); }
function closeDrawer() { document.body.classList.remove("drawer"); }
$("expand").addEventListener("click", () => setExpanded(!document.body.classList.contains("xp")));
$("drawer-close").addEventListener("click", closeDrawer);
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && document.body.classList.contains("drawer")) closeDrawer(); });

// ---------- adjustable column widths (gutters; in memory only, double-click resets) ----------
const ROOT = document.documentElement, LIM = { "--lw": [240, 520], "--rw": [260, 560] }, MIN_CENTER = 420;
const widthOf = v => parseFloat(getComputedStyle(ROOT).getPropertyValue(v)) || 0;
function setWidth(v, px) {
  const [lo, hi] = LIM[v], other = v === "--lw" ? (window.innerWidth > 1320 ? widthOf("--rw") : 0) : widthOf("--lw");
  const room = window.innerWidth - other - MIN_CENTER - 80;
  ROOT.style.setProperty(v, Math.round(Math.max(lo, Math.min(hi, room, px))) + "px");
}
for (const [id, v, dir] of [["g-left", "--lw", 1], ["g-right", "--rw", -1]]) {
  const g = $(id);
  g.addEventListener("pointerdown", ev => {
    ev.preventDefault(); g.setPointerCapture(ev.pointerId); g.classList.add("drag");
    const x0 = ev.clientX, w0 = widthOf(v);
    const mv = e => setWidth(v, w0 + dir * (e.clientX - x0));
    const up = () => { g.classList.remove("drag"); g.removeEventListener("pointermove", mv); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up); };
    g.addEventListener("pointermove", mv); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  });
  g.addEventListener("keydown", ev => { const k = { ArrowLeft: -16, ArrowRight: 16 }[ev.key]; if (k) { ev.preventDefault(); setWidth(v, widthOf(v) + dir * k); } });
  g.addEventListener("dblclick", () => ROOT.style.removeProperty(v));
}

// ---------- light / dark (PTO-024) ----------
// The dark palette already existed under prefers-color-scheme, with a :root[data-theme] override
// wired to it and nothing setting it. This is the control that sets it. The icon shows the theme in
// force rather than the one a click would bring, so the button states what is true now; the tooltip
// carries the action. With no explicit choice the page still follows the device.
const MQ = window.matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (ROOT.dataset.theme || (MQ.matches ? "dark" : "light")) === "dark";
function paintTheme() {
  const d = isDark(), b = $("theme"), tip = `${d ? "Dark" : "Light"} theme. Switch to ${d ? "light" : "dark"}.`;
  b.querySelector("use").setAttribute("href", d ? "#i-moon" : "#i-sun");
  b.title = tip; b.setAttribute("aria-label", tip);
}
$("theme").addEventListener("click", () => { ROOT.dataset.theme = isDark() ? "light" : "dark"; paintTheme(); renderDetail(); });
MQ.addEventListener?.("change", () => { if (!ROOT.dataset.theme) paintTheme(); });   // still following the device
paintTheme();

// ---------- wiring ----------
function ptoChanged() { computeSugs(); refreshYear(); renderDetail(); renderSugs(); renderBlocks(); renderMeter(); renderPersonal(); }
function baseChanged() { ptoChanged(); }   // computeSugs now runs inside ptoChanged: personal anchors depend on the PTO set
function filtersChanged() { selLimit = SEL_PAGE; refreshYear(); renderDetail(); renderSelList(); }

// ---------- scenarios (PTO-009) ----------
// Three scenarios, drawn as tabs in the header. Each is a whole plan: PTO days per year, the weekly
// schedule, the holiday rows, the PTO days, break names, reminders and the picks in PTO Maxxer.
// There is no save step and no restore step. What is on screen IS the current scenario and is
// written to this browser's localStorage after every change; switching tabs writes the one being
// left and draws the other, so nothing is ever loaded on top of unsaved work. The only action that
// overwrites another scenario is "Copy to", which takes two deliberate clicks.
// Column widths, open panels and the calendar categories are form, not substance, and are not part
// of a scenario. The theme is kept once, for the page. The storage key carries the calendar's
// years, and so does the stored object, so a later year window starts clean instead of misreading
// day numbers saved under this one.
const SCN_KEY = "pto-planner.scenarios.v1." + YEARS.join("-");
const SCN_NAMES = ["Plan A", "Plan B", "Plan C"];
const SCN = { cur: 0, arm: false, last: "", list: SCN_NAMES.map(() => ({ name: null, data: null, sum: null })) };
const SCN_BTN = [];
let SCN_DEFAULT = "";
const scnName = k => SCN.list[k].name || SCN_NAMES[k];
function snapshot() {
  return { years: YEARS.slice(), weekOff: S.weekOff.map(Boolean),
    bank: Object.fromEntries(BANK.map(h => [h.id, !!S.bank[h.id]])),
    grant: Object.fromEntries(YEARS.map(y => [y, S.bal[y].grant])),
    pto: [...PTO].sort((a, b) => a - b),
    pers: PERS.map(p => ({ id: p.id, m: p.m, d: p.d, name: p.name, named: !!p.named, mode: p.mode })),
    brk: [...BRKNAME].map(([k, r]) => [k, { name: r.name, days: (r.days || []).slice(), user: !!r.user, pers: !!r.pers }]),
    pick: [...SUGPICK] };
}
// Draw a stored scenario, or the defaults when it holds nothing. Everything read from storage is
// checked on the way in: a damaged entry costs that entry, never the page.
function applyScenario(d) {
  const def = JSON.parse(SCN_DEFAULT), arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === "object" ? v : {};
  d = obj(d || def);
  const wk = Array.isArray(d.weekOff) ? d.weekOff : def.weekOff, bank = obj(d.bank), grant = obj(d.grant);
  for (const p of PERS) unplace(p); PERS.length = 0;       // reminders live inside the day lists, so they leave first
  S.weekOff = DAYNAMES.map((_, k) => !!wk[k]);
  for (const h of BANK) S.bank[h.id] = h.id in bank ? !!bank[h.id] : def.bank[h.id];
  for (const y of YEARS) { const g = parseInt(grant[y], 10); S.bal[y].grant = g >= 0 ? g : def.grant[y]; }
  PTO.clear(); for (const i of arr(d.pto)) if (Number.isInteger(i) && inRange(i)) PTO.add(i);
  for (const r of arr(d.pers)) {
    if (!r || !persValid(mmdd(r.m, r.d)) || PERS.some(p => p.m === r.m && p.d === r.d)) continue;
    const p = { id: +r.id || ++persSeq, m: r.m, d: r.d, name: String(r.name || $("pers-form").dataset.default), named: !!r.named,
      mode: MODES.includes(r.mode) ? r.mode : MODES[0], ev: [] };
    persSeq = Math.max(persSeq, p.id); place(p); PERS.push(p);
  }
  PERS.sort((a, b) => a.m - b.m || a.d - b.d);
  BRKNAME.clear(); for (const e of arr(d.brk)) if (Array.isArray(e) && e[1] && typeof e[1].name === "string")
    BRKNAME.set(e[0], { name: e[1].name, days: arr(e[1].days).slice(), user: !!e[1].user, pers: !!e[1].pers });
  SUGPICK.clear(); for (const e of arr(d.pick)) if (Array.isArray(e)) SUGPICK.set(String(e[0]), String(e[1]));
  selDay = null; curBreak = null; candDays = new Set(); disarmClear(); $("reqtext").hidden = true;
  prune(); $("grant").value = S.bal[YEAR].grant; renderSchedule(); ptoChanged(); filtersChanged();
}
const scnSerial = () => JSON.stringify({ v: 1, years: YEARS, cur: SCN.cur, theme: ROOT.dataset.theme || null, list: SCN.list });
// The one line at the foot of the page that says what is kept (Lief, chat 13: a disclaimer, never
// an interruption). It changes only if this browser refuses storage, because then it would be untrue.
function scnNote(kept) {
  $("keepnote").textContent = kept
    ? "Your three scenarios and the theme are kept in this browser only. Nothing is sent anywhere."
    : "This browser is not keeping your scenarios, so they last only until this page is closed. Nothing is sent anywhere.";
}
function scnWrite() {
  const out = scnSerial(); if (out === SCN.last) return; SCN.last = out;
  try { localStorage.setItem(SCN_KEY, out); scnNote(true); } catch (e) { scnNote(false); }
}
// Fold what is on screen into the current scenario, then write. A scenario identical to the
// defaults is stored as nothing at all, which is what "Empty" on its tab means.
function scnKeep() {
  const L = SCN.list[SCN.cur], d = snapshot(), empty = JSON.stringify(d) === SCN_DEFAULT;
  L.data = empty ? null : d;
  L.sum = empty ? null : { pto: PTO.size, off: segments().reduce((s, x) => s + (x.b - x.a + 1), 0) };
  scnWrite(); paintTabs();
}
function scnLoad() {
  let raw = null, o = null;
  try { raw = localStorage.getItem(SCN_KEY); scnNote(true); } catch (e) { scnNote(false); }
  try { o = raw && JSON.parse(raw); } catch (e) { o = null; }
  if (!o || o.v !== 1 || !Array.isArray(o.list)) return;
  SCN.list.forEach((L, k) => { const s = o.list[k]; if (!s || typeof s !== "object") return;
    L.name = typeof s.name === "string" && s.name.trim() ? s.name.trim().slice(0, 16) : null;
    L.data = s.data && typeof s.data === "object" ? s.data : null;
    L.sum = L.data && s.sum && Number.isInteger(s.sum.pto) && Number.isInteger(s.sum.off) ? { pto: s.sum.pto, off: s.sum.off } : null; });
  SCN.cur = [0, 1, 2].includes(o.cur) ? o.cur : 0;
  if (o.theme === "dark" || o.theme === "light") { ROOT.dataset.theme = o.theme; paintTheme(); }
}
// The tabs are built once and repainted in place, so a repaint never takes focus or a half-typed name.
function paintTabs() {
  SCN_BTN.forEach((b, k) => {
    const L = SCN.list[k], on = k === SCN.cur, tgt = SCN.arm && !on;
    const sub = tgt ? (L.data ? "Replace" : "Copy here") : !L.data ? "Empty" : L.sum ? `${L.sum.pto} PTO · ${L.sum.off} off` : "Saved";
    const tip = tgt ? `Copy ${scnName(SCN.cur)} into ${scnName(k)}${L.data ? ", replacing what it holds" : ""}`
      : on ? `${scnName(k)}, showing now. Click to rename` : `Show ${scnName(k)}`;
    b.children[0].textContent = scnName(k); b.children[1].textContent = sub;
    b.setAttribute("aria-pressed", on); b.classList.toggle("tgt", tgt);
    b.title = tip; b.setAttribute("aria-label", `${tip}. ${sub}`);
  });
}
function scnShow(k) {
  if (k === SCN.cur) return;
  scnKeep(); SCN.cur = k;
  try { applyScenario(SCN.list[k].data); } catch (e) { applyScenario(null); }
  scnKeep();
}
function scnArm(on) {
  SCN.arm = on; const c = $("scn-copy");
  if (on) { c.dataset.arm = 1; c.setAttribute("aria-label", "Cancel copying this scenario"); }
  else { delete c.dataset.arm; c.removeAttribute("aria-label"); }
  paintTabs();
}
function scnCopyTo(k) {
  scnKeep(); const A = SCN.list[SCN.cur], from = scnName(SCN.cur);
  SCN.list[k].data = A.data ? JSON.parse(JSON.stringify(A.data)) : null;
  SCN.list[k].sum = A.sum ? { pto: A.sum.pto, off: A.sum.off } : null;
  scnArm(false); scnShow(k); toast(`Copied ${from} into ${scnName(k)}.`);
}
// Renaming is the break card's affordance (PTO-004 decision 4): click the name, type, Enter or
// click away to keep, Escape to cancel, clear it to get the default name back.
function scnRename(k) {
  const b = SCN_BTN[k], inp = document.createElement("input");
  inp.type = "text"; inp.className = "sname"; inp.value = scnName(k); inp.maxLength = 16;
  inp.setAttribute("aria-label", "Name this scenario");
  b.hidden = true; b.before(inp); inp.focus(); inp.select();
  let settled = false;
  const done = keep => {
    if (settled) return; settled = true;
    if (keep) SCN.list[k].name = inp.value.trim() || null;
    inp.remove(); b.hidden = false; scnKeep();
  };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); done(true); b.focus(); } else if (e.key === "Escape") { e.preventDefault(); done(false); b.focus(); } });
  inp.addEventListener("blur", () => done(true));
}
const disarmReset = () => { const r = $("scn-reset"); if (!r.dataset.arm) return; delete r.dataset.arm; r.removeAttribute("aria-label"); clearTimeout(r.t); };
$("scn").addEventListener("click", ev => {
  const b = ev.target.closest(".scb"); if (!b) return; const k = +b.dataset.k;
  if (SCN.arm) { if (k !== SCN.cur) scnCopyTo(k); else scnArm(false); return; }
  if (k === SCN.cur) scnRename(k); else scnShow(k);
});
$("scn-copy").addEventListener("click", ev => { ev.stopPropagation(); disarmReset(); disarmClear(); scnArm(!SCN.arm); });
// Reset uses the Clear all pattern: the button asks once, and a second press does it.
$("scn-reset").addEventListener("click", ev => {
  ev.stopPropagation(); scnArm(false); disarmClear();
  const r = $("scn-reset");
  if (r.dataset.arm) { disarmReset(); SCN.list[SCN.cur].data = null; applyScenario(null); scnKeep(); toast(`${scnName(SCN.cur)} is back to the defaults.`); }
  else { r.dataset.arm = 1; r.setAttribute("aria-label", `Confirm resetting ${scnName(SCN.cur)} to the defaults`); clearTimeout(r.t); r.t = setTimeout(disarmReset, 6000); }
});
document.addEventListener("click", ev => { disarmReset(); if (SCN.arm && !ev.target.closest("#scn")) scnArm(false); });
document.addEventListener("keydown", ev => { if (ev.key === "Escape") { disarmReset(); if (SCN.arm) scnArm(false); } });
// Every change to a scenario starts with something the user did, so rather than hook each of the
// thirty-odd places state changes, anything the user does schedules a keep. The listeners sit in the
// capture phase, so a handler that stops propagation cannot hide a change from them.
let scnT = 0;
const scnSoon = () => { clearTimeout(scnT); scnT = setTimeout(scnKeep, 150); };
for (const t of ["click", "input", "change", "keydown", "focusout"]) document.addEventListener(t, scnSoon, true);
window.addEventListener("pagehide", scnKeep);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") scnKeep(); });
function scnInit() {
  SCN_DEFAULT = JSON.stringify(snapshot());               // taken before anything stored is drawn
  SCN_NAMES.forEach((_, k) => { const b = document.createElement("button"); b.type = "button"; b.className = "scb"; b.dataset.k = k;
    b.innerHTML = `<span class="sn"></span><span class="ss"></span>`; SCN_BTN.push(b); $("scn").appendChild(b); });
  scnLoad();
  if (SCN.list[SCN.cur].data) { try { applyScenario(SCN.list[SCN.cur].data); } catch (e) { applyScenario(null); } }
  SCN.last = scnSerial(); paintTabs();
}

prune(); buildYear(); buildPkg(); renderSchedule(); renderPersonal(); renderTree(); computeSugs(); ptoChanged(); renderSelList();
scnInit();

