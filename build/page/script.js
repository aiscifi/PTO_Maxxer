/*DATA*/
// All data (days, categories, bank holidays, defaults) comes from META / PATHS / PLACES / EVT / DT, generated from build/source tables.
// PTO-009: the plans and the theme are kept in this browser's localStorage. Nothing leaves the browser unless the user shares it (PTO-036).
let SHV = null;   // PTO-036: the shared plan on screen, opened from a link; while it is on, nothing is kept (scnKeep, scnWrite, rngKeep) and no day can be changed (pickable)
// Several years in a row (META.years); day numbers count from Jan 1 of the first. Lead-in day before, lead-out days after: view only.
// PTO-205: the publish label, written in by build/scripts/assemble.py from PTO_LABEL (tools/publish-prep). A build without one, the page test included, reads "dev".
const BUILD_RAW = "/*LABEL*/", BUILD = BUILD_RAW[0] === "/" ? "dev" : BUILD_RAW;   // PTO-346: not shown on the page; publish-prep and tools/deploy check the label here
const YEARS = META.years, YEAR = YEARS[0], YLAST = YEARS[YEARS.length - 1];
// PTO-451 (Lief, chat 95): no field here is a login or a card. Each carries the marks LastPass, 1Password, Bitwarden and Dashlane read as "leave alone" (the template's fields carry them in the markup)
function noFill(i) { i.autocomplete = "off"; i.setAttribute("data-lpignore", "true"); i.setAttribute("data-1p-ignore", ""); i.setAttribute("data-bwignore", ""); i.setAttribute("data-form-type", "other"); return i; }
const NOFILL = 'autocomplete="off" data-lpignore="true" data-1p-ignore data-bwignore data-form-type="other"';
const rateId = y => "acr-each" + (y - YEAR);   // no year in a rate field's id, and no "date" in its class: beside "2027" they read as a card's expiration date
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
const mmdd = (m, d) => String(m).padStart(2, "0") + "/" + String(d).padStart(2, "0");
// PTO-232 (Lief, chat 67): one date form on the page, Jan 23, and one range form, Jan 23 – Feb 15. No year on a date under a year
// heading (dh: a date of another year than its heading carries its year, PTO-294); a year on every date elsewhere (dy). The Print
// texts and the calendar files keep the long form (fullDay).
const monDay = i => { const d = dateOf(i); return `${MSH[d.getMonth()]} ${d.getDate()}`; };
const dy = i => `${monDay(i)}, ${yearOf(i)}`;
const dh = (i, y) => yearOf(i) === y ? monDay(i) : dy(i);
const rng = (a, b, f) => a === b ? f(a) : `${f(a)} \u2013 ${f(b)}`;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

// ---------- taxonomy ----------
const TOP = META.cats;
const TOPC = Object.fromEntries(TOP.map(t => [t.id, t.c])); TOPC.bank = "--c-legal"; TOPC.personal = "--c-personal"; TOPC.own = "--c-common";
const topOf = p => p.split("/")[0];
const leafName = p => p.split("/").pop();
const TREE = {}; PATHS.forEach(p => { const [t, a, b] = p.split("/"); TREE[t] = TREE[t] || { leaves: [], subs: {} };
  if (b) (TREE[t].subs[a] = TREE[t].subs[a] || []).push(p); else TREE[t].leaves.push(p); });
const LEAVES_OF = t => TREE[t] ? [...TREE[t].leaves, ...Object.values(TREE[t].subs).flat()] : [];
const BANK = META.bank;
// PTO-053: employer holiday packages. Days the bank table does not carry are employer_days.tsv, dated here by their rules.
const nthDow = (y, mo, dow, n) => dayIndex(y, mo, 1) + ((dow - new Date(y, mo, 1).getDay() + 7) % 7) + 7 * (n - 1);
// PTO-170: the days and their rules are employer_days.tsv; this reads a rule, it holds no holiday.
const EXTRA_RULE = { nth: (y, mo, dow, n, plus) => nthDow(y, mo - 1, dow, n) + plus, date: (y, mo, d) => dayIndex(y, mo - 1, d) };
const EXTRA_DEF = META.extra.map(x => [x.k, x.name, y => EXTRA_RULE[x.rule[0]](y, ...x.rule.slice(1))]);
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
// PTO-170: the schedules are packages.tsv. The eleven federal holidays are the Federal schedule's days.
const PKGS = META.pkgs.map(p => p.every ? { ...p, force: ALL_FORCE } : p);
const FED11 = PKGS.find(p => p.k === "fed").set;
const PKG_MATCH = PKGS.map(p => p.k);
// PTO-706 (Lief, 12/31/2026: "Observed Holidays assumes weekend off: Fix this"): a holiday with an Observed row is given on one day (PTO-701: "Click only one"): its own date where the
// schedule has the person at work that day, else the Observed one. The Observed day is the nearest workday of the schedule, before a Saturday's holiday (h.def off) and after a Sunday's
// (on, the Fed's own rule and part of every package; the other is OPM's, in the packages marked opm). bankPlace dates the rows, so with Saturday and Sunday off they stand as in the table.
const OBS = new Map(BANK.filter(h => h.obs).map(h => [h.of, { o: h, h: BANK.find(x => x.id === h.of), i: h.i }])), ONDAY = new Set();   // ONDAY: the holidays kept on their own date
// PTO-706 (Lief, 12/31/2026: "Calculate the date for Federal and Bank"): only the packages marked sched follow the schedule. Core and All, and a list of no package, keep the published dates, the Saturday-and-Sunday ones.
// OBSC: the rows are dated by the schedule, for the package last on (S.pk) is such a one; OBSM: the schedule dates one of them apart from the table. A state's schedule (stPk, no k) goes with the rows as they are
let OBSC = true, OBSM = false; const pkSched = pk => pk.k ? !!pk.sched : OBSC;
const pkgMap = pk => Object.fromEntries(BANK.map(h => {
  if (pk.force && pk.force.includes(h.id)) return [h.id, true];
  if (!pk.set.includes(baseId(h))) return [h.id, false];
  const q = OBS.get(h.of), away = !!q && !(ONDAY.has(h.of) && pkSched(pk)) && (q.o.def || !!pk.opm || !!pk.every); return [h.id, h.obs ? away : !away]; }));
// The packages as they were until v2.2.35, for the plans kept then: every Sunday holiday was ticked with its Observed day, and the schedule played no part
const pkgWas = pk => Object.fromEntries(BANK.map(h => { const q = OBS.get(h.of); return [h.id, !!pk.every || (pk.set.includes(baseId(h)) && (h.obs ? h.def || !!pk.opm : !(q && !q.o.def && pk.opm)))]; }));
const bankLabel = h => h.obs ? `${h.name} (observed)` : h.name;
const SRC = META.src;
const DAYNAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
// Icons for Common calendar days (icons.tsv: exact name or name prefix → symbol id)
const ICON_EXACT = new Map(META.icons.filter(r => r.match === "exact").map(r => [r.text, r.icon]));
const ICON_PREFIX = META.icons.filter(r => r.match === "prefix");
// PTO-090: the holiday-to-icon map is the holiday rows of icons.tsv.
const BANK_ICON = Object.fromEntries(META.icons.filter(r => r.match === "holiday").map(r => [r.text, r.icon]));
const bankIconOf = id => BANK_ICON[String(BANK_BY_ID[id]?.of ?? "").replace(/\d+$/, "")] || null;
// PTO-216, PTO-521 (Lief, 01/01/2027): a Reminder's icon is the first of META.remIcons (reminder_icons.tsv) with a word in its name, unless the user chose one (p.ic: a symbol id, or "" for none)
const unacc = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");   // PTO-621 (Lief, chat 117): "dia" finds "Día"
const remWords = t => " " + unacc(t.toLowerCase()).replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
const REMIC = META.remIcons.map(([id, label, at, w]) => ({ id, label, at, re: new RegExp(` (?:${w.split("|").map(x => x.replace("#", "\\d+")).join("|")})s? `, "g") })), REMSET = REMIC.filter(r => r.id);
const remMatch = t => { let w = remWords(t); for (const r of REMIC) if (!r.id) w = w.replace(r.re, "  "); return REMSET.find(r => w.search(r.re) >= 0)?.id || ""; };
const remIcon = p => p.ic ?? remMatch(p.named ? p.name : "");
const iconFor = e => e.pers ? remIcon(PERS.find(p => p.id === e.pers) || { ic: "" }) || null : e.bank ? bankIconOf(e.bank)
  : ICON_EXACT.get(e.n) || ICON_PREFIX.find(r => e.n.startsWith(r.text))?.icon || null;
const svgIcon = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
// PTO-261: About's Attributions (META.attr) are drawn on the site's /about page (build/scripts/pages.py) since v2.1.q (PTO-561)
// Links in Day details (links.tsv: key = holiday id or day name)
const LINKS = {}; for (const l of META.links) (LINKS[l.key] = LINKS[l.key] || []).push(l);
const BANK_BY_ID = Object.fromEntries(BANK.map(h => [h.id, h]));
const attLink = e => { const u = e instanceof Ent && META.att && META.att[e.id]; return u ? { url: u, label: "Source: " + u.replace(/^https?:\/\/(www\.)?([^/]+).*$/, "$2") } : undefined; };   // PTO-261: the attesting page
const linkOf = e => (e.bank ? LINKS[String(BANK_BY_ID[e.bank].of).replace(/\d+$/, "")] : LINKS[e.n])?.[0] || attLink(e);   // PTO-242: a holiday's link by its id without the year, as bankIconOf
// Wikipedia opens in the page's theme: explicit light/dark when the viewer chose one, otherwise automatic (follows the device).
const wikiTheme = () => { const t = document.documentElement.dataset.theme; return t === "dark" ? 1 : t === "light" ? 0 : 2; };
const themed = url => /^https:\/\/[a-z]+\.(m\.)?wikipedia\.org\//.test(url) ? url + (url.includes("?") ? "&" : "?") + `vectornightmode=${wikiTheme()}&minervanightmode=${wikiTheme()}` : url;
// PTO-381: an outside page as the new-tab mark (#i-ext, the menu's Ko-fi mark)
const extLink = (l, name) => `<a class="ext" href="${esc(themed(l.url))}" target="_blank" rel="noopener noreferrer" title="${esc(l.label)} (opens a new tab)" aria-label="${esc(name)}: ${esc(l.label)} (opens a new tab)"><svg class="i" aria-hidden="true"><use href="#i-ext"/></svg></a>`;

// ---------- state (the scenario on screen; kept by the scenarios section at the end) ----------
const S = {
  weekOff: DAYNAMES.map(d => META.defaults.weekOff.includes(d)),
  week2: null,   // PTO-012: null on a weekly schedule; on a two-week one, the days off of the odd weeks (weekOff holds the even weeks)
  mand: { k: null, list: [], kept: {} },   // PTO-411: kept holds the rows, as the user left them, of the pill (teacher, manu) last switched away from; PTO-012: leave and shutdown breaks. list holds { name, a, b, t }: a and b as yyyy-mm-dd or "", t the pill that filled the row in (teacher, manu) or absent; k is the first pill that is on (mandNorm), kept for files of v1.0.a and before
  rot: null,     // PTO-012: null, or a rotation { k: a key of ROT, start: the day number of a first day on }; while set it replaces the weeks
  bank: Object.fromEntries(BANK.map(h => [h.id, h.def])),
  // PTO-095: each year keeps its own ledger: days for the year and an opening carryover. null is "not entered" (see balIn).
  bal: Object.fromEntries([YEAR - 1, ...YEARS].map(y => [y, { grant: null, carry: null }])),   // a PTO year each; the one that began before the page is in use only where PTO renews on another day than 01/01 (PTO-460)
  // PTO-095: granted (all on January 1) or accrued (each payday). cad is semi (the 15th and the last day of the month), biweekly, weekly or monthly; pay is a first payday as yyyy-mm-dd, or null for the first Friday.
  pin: { mode: "granted", cad: "semi", pay: null },
  // PTO-020, PTO-132: where the plan starts. d is null (New Year: the whole first year) or a date as yyyy-mm-dd; bal is the balance on that date, null while not entered.
  // PTO-050: grantH, carryH, balH and perH beside a figure: it was typed in hours, and is kept in hours (Lief, chat 88: "The unit typed stays the same")
  // PTO-050 (Lief, chat 88): the PTO Balance in Days or Hours. on: Hours; len: the hours of a workday, null until typed (8, or 9 on a 9/80); short: those of a 9/80's short day, null until typed (8).
  hrs: { on: false, len: null, short: null },
  useBy: null,   // PTO-038: { m, d }, the last day to use the carryover, the same month and day each year; null is the default, 12/31 (settings.tsv)
  start: { d: null, e: null },   // PTO-460: e, the last day of a Custom Range, or null: the end of the last year shown
  pro: null, hand: { v: null, H: false }, renew: null,   // PTO-460: the day Prorate PTO was ticked (yyyy-mm-dd), the PTO in hand on its anchor (H: typed in hours), and the day PTO renews ({ m, d }, null for 01/01)
  // PTO-021, PTO-022: how Auto-plan chooses. k is the strategy (bal, long, week, ext); n is the PTO days to use in each year, null for all that are left.
  auto: { k: null, s: "bal", w: [0, 12], n: Object.fromEntries([YEAR - 1, ...YEARS].map(y => [y, null])) },   // PTO-278: no strategy until a pill is clicked
};
const PTO = new Set(), OPEN = new Set();
// PTO-195, the Maxxer Day model (docs/pto-rules.md, section 2). HOLD: PTO day -> { k, id, a }.
//   k "h" Hand      a Maxxer Day clicked on the calendar, or (a) an Auto-plan long weekend
//   k "e" Event     a Maxxer Day: the day carries an event that is On Planner. id is the event's id, or "b" + a US holiday's id
//   k "r" Reminder  a Maxxer Day: the day carries a reminder. id is the reminder's id
//   k "c" chevron   a workday a chevron bought. s is the side it was bought from (PTO-209, D6): "R" a forward chevron, so the
//                   day belongs to the card before it; "L" a back chevron, the card after it. The one thing remembered.
// a: Auto-plan placed it (the Auto tag). "e" and "r" are read from what the day carries after every change (D2, holdSync).
// PTO stays the set every reader asks; put and unput are the only ways a day enters or leaves it.
const HOLD = new Map();
const put = (i, h) => { PTO.add(i); HOLD.set(i, h); };
const unput = i => { PTO.delete(i); HOLD.delete(i); };
// PTO-050 (Lief, chat 88): part days. PART: a workday -> { h: the hours of PTO the user takes on it, keep }. It is not a day off and no
// card holds it. When a click, a card or Auto Maxxer takes the day it is also in PTO and the rest of its hours are the fill; released, the
// user's hours stay (letGo). keep: the fill is the user's (Keep on its row, or the user's own click), so a release leaves a Hand day.
const PART = new Map();
function letGo(i) { const p = PART.get(i), h = HOLD.get(i);
  if (p && p.keep && h && (h.a || h.k === "c")) { HOLD.set(i, { k: h.k === "c" ? "h" : h.k, id: h.id }); return; }
  unput(i); if (p) p.keep = false; }
// PTO-623 (Lief, chat 117): the cards whose centre gave their days back stay, at rest: d the days, a whether Auto Maxxer had placed them. A card goes when a day of it is PTO
// again (it is an active card then), by its x, by a Reset, or when none of its days is a free workday any more
let AWAY = []; const awayOf = i => AWAY.find(g => g.d.includes(i));
function awayPrune() { AWAY = AWAY.filter(g => { if (g.d.some(i => PTO.has(i))) return false; g.d = g.d.filter(i => inRange(i) && isWork(i) && !isPast(i) && !MANDLONG.has(i) && !claimOf(i)); return g.d.length > 0; }); }
const isAnchor = i => { const h = HOLD.get(i); return !!h && (h.k === "e" || h.k === "r"); };
const isMax = i => { const h = HOLD.get(i); return !!h && h.k !== "c"; };
const autoTag = i => { const h = HOLD.get(i); return !!h && !!h.a; };
const untag = i => { const h = HOLD.get(i); if (h && h.a) HOLD.set(i, { k: h.k, id: h.id, s: h.s }); };
// One row per PTO day, in date order: what a plan saves, what Undo keeps, and how two states are compared.
const holdRows = () => [...HOLD].sort((a, b) => a[0] - b[0]).map(([i, h]) => [i, h.k, h.id ?? null, h.a ? 1 : 0, h.s ?? null]);
// PTO-132: pre-existing PTO, days already approved. They are days off and draw on the balance, but they are not part of
// the request: no click changes them, the PTO Requests Reset leaves them, and the HR text never lists them.
const PRE = new Set(), PRENAME = new Map();   // PRENAME: a run's own title, keyed by its first day; none means "Pre-approved PTO"
// Chat 37 (PTO-172, PTO-139): an event's tier is its state: 1 Official (Employer Holidays only), 2 Major, 3 On calendar, 4 Off.
// t0 is the state it loads with. LEAF holds a subcategory the user clicked (2, 3 or 4); EVS one event the user clicked.
// An event's own click wins; else the best of the lists the user clicked: a Major list makes it Major, an On list shows it
// (never below its default), an Off list hides it. With no clicked list it keeps its default.
const LEAF = new Map(), EVS = new Map(), T_ON = 3, T_OFF = 4;   // T_ON, On Calendar: the event's icon on its day and nothing in the Planner (PTO-633, Lief, 12/30/2026)
// PTO-190 (Lief, chat 40): Official is a state any event can take -- an employer's paid day off that is not a US holiday. EVS holds 1
// for it. OFFEV: day -> the event that is Official there, on the first day of each run of its dates only (a multi-day event gives
// one day; Blackout Dates covers more). US_CAL: the federal holidays at On Calendar (labelled workdays). Such a day is a day off, as a holiday that is on in Employer Holidays is. OFFKEPT: the holder of PTO placed
// by hand on such a day, put back when the event leaves Official.
const T_OFFICIAL = 1, OFFEV = new Map(), OFFKEPT = new Map(), US_CAL = new Set();
// PTO-185 (Lief, chats 53 and 54): STD holds the days off of the state chosen in Employer Holidays that are ticked there, day -> event.
// A state gives a day off on a date, not on every date an event has (Family Day is 11/26 in Nevada and 08/29 in Tennessee), so this
// is kept by day; the entry of that day reads Official, and OFFEV takes the day as it takes an Official event's (offBuild).
// SF: the states picked in the State and local filter in Events, a view like the year pills, in memory only.
const STD = new Map(), SF = new Set(), NONE = [];
// PTO-212 (Lief, chat 102): CO holds the days made a Company Holiday from Day Status that carry no US holiday: a paid day off as an Official
// event's is (OFFEV takes them in offBuild, named Company Holiday), listed in Employer Holidays, where unticking one removes it.
const CO = new Set(), COEV = new Map(), coEv = i => { if (!COEV.has(i)) COEV.set(i, { id: "co" + i, n: "Company Holiday", co: true }); return COEV.get(i); };
const leafOn = p => LEAF.get(p) < T_OFF;

// ---------- events by day (offset 1 for the lead-in day before Jan 1) ----------
const OFF = 1, BYDAY = Array.from({ length: NDAYS + OFF + LEADOUT }, () => []);
const at = i => BYDAY[i + OFF] || [];
// PTO-155: EVT is one row per event [id, name, home category, tier, source, aliases, scope, place tags, other lists, solemn]; DT is one
// row per date [day, event, states that alone keep this date, substitute day, states that keep the event's own date].
// A place tag is [place, day off (1 yes, 2 optional), city]. An event is the anchor: it is in its home category and in every
// other list it carries, shows when any of them is checked, and is one entry per date, so it is drawn and counted once
// (Lief, chat 34). `path` is the first of its lists that is checked, in category order, else its home: an event reads as a
// member of the list that is showing it. Labels name states and provinces in full (no postal codes; a city where one is
// set): `pl` always shows (a state event, or a date only some states keep); `plS` shows while a place list it is in is checked.
const TOP_RANK = Object.fromEntries(TOP.map((t, k) => [t.id, k]));
const placeLabel = (v, only) => {
  const tags = (v[7] || []).filter(t => PLACES[t[0]][0].includes("-") && (!only || only.includes(t[0]))); if (!tags.length) return "";
  const names = k => tags.filter(t => (t[1] === 2) === k).map(t => t[2] || PLACES[t[0]][1]).sort((a, b) => a.localeCompare(b)).join(", ");
  const yes = names(false), opt = names(true);
  return yes + (yes && opt ? "; " : "") + (opt ? opt + " (not statutory)" : "");
};
// PTO-185 (Lief, chat 53): a label names its states only when two or fewer share the day; more reads "Multi-state" (the names stay
// in the search key and in the chip's tooltip).
const isUS = k => PLACES[k][0].startsWith("US-");
const placeShort = (v, only) => (v[7] || []).filter(t => isUS(t[0]) && (!only || only.includes(t[0]))).length > 2 ? "Multi-state" : placeLabel(v, only);
// PTO-633 (Lief, 12/30/2026: "Drop the 'important' architecture throughout ... Off, Reminder, PTO Day, and Holiday"; On Calendar back between Off and Reminder on his word the same day): 2 is a Reminder, and a PTO Day while PTO is used on one of its dates. The events that load as one are
// the tier 2 rows of build/source/curation.tsv. tier 3 loads On Calendar; both are in Popular Calendar Days
const T_REM = 2;
class Ent {
  get tier() { if (STD.size && STD.get(this.di) === this.id) return T_OFFICIAL; const o = EVS.get(this.id); if (o) return o; if (!LEAF.size) return this.t0; let best = T_OFF;
    let any = false; for (const p of this.ps) { const l = LEAF.get(p); if (l === undefined) continue; any = true; const v = l === T_ON ? Math.min(this.t0, T_ON) : l; if (v < best) best = v; }
    return any ? best : this.t0; }
  get path() { for (const p of this.ps) if (leafOn(p)) return p; return this.home; } get top() { return topOf(this.path); } }
for (const [i, ei, dpl, sub, soft] of DT) { const v = EVT[ei], home = PATHS[v[2]];
  const ps = [home, ...(v[8] || []).map(k => PATHS[k])].map((p, k) => [TOP_RANK[topOf(p)], k, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  const plF = dpl ? placeLabel(v, dpl) : v[6] === 2 ? placeLabel(v) : "", pl = plF && (dpl ? placeShort(v, dpl) : placeShort(v));
  // sts: the states that keep this date (PTO-185)
  const tg = (v[7] || []).filter(t => isUS(t[0]) && (dpl ? dpl.includes(t[0]) : !soft || soft.includes(t[0])));
  at(i).push(Object.assign(new Ent(), { id: v[0], di: i, n: sub ? v[1] + " (substitute day)" : v[1], home, ps, t0: v[3], src: SRC[v[4]], al: v[5] ? v[5].split("|") : null,
    pl, plF, plS: pl ? "" : placeLabel(v, soft || null), solemn: !!v[9], sts: tg.length ? tg.map(t => t[0]) : NONE })); }
for (const h of BANK) at(h.i).unshift({ n: bankLabel(h), path: "bank", top: "bank", p: 1, get tier() { const of = BANK_BY_ID[this.bank].of; return BANK.some(x => x.of === of && S.bank[x.id]) ? 1 : US_CAL.has(this.bank) ? T_ON : T_REM; }   /* outside the set: a Reminder (PTO-633) */, src: { tag: "" }, bank: h.id, al: h.al ? h.al.split("|") : null, solemn: !!h.sol });
// New Year's Day after the window belongs to the US Holidays list of the nearest year (Lief, chat 38); the day before it is on no list (PTO-384, chat 82).
at(META.leadIn.i).push({ n: META.leadIn.name, path: "bank", top: "bank", p: 1, edge: "in", get tier() { return US_HID.has("in") ? T_OFF : T_ON; }   /* a label alone: it names no break */, src: { tag: "" } });
if (LEADOUT > 0 && !at(NDAYS).some(e => e.bank)) at(NDAYS).unshift({ n: "New Year's Day", path: "bank", top: "bank", p: 1, edge: "out", get tier() { return US_HID.has("out") ? T_OFF : 2; }, src: { tag: "" } });
// One representative entry per event, by list and by id: the tree reads states from these.
const EV_OF = new Map(), BY_ID = new Map();
for (const day of BYDAY) for (const e of day) if (e instanceof Ent && !BY_ID.has(e.id)) { BY_ID.set(e.id, e); for (const p of e.ps) { if (!EV_OF.has(p)) EV_OF.set(p, []); EV_OF.get(p).push(e); } }
// Popular Calendar Days (PTO-175): every event that loads On Calendar or as a Reminder. A list of pointers; each event lives in a category below.
const POP = [...BY_ID.values()].filter(e => e.t0 < T_OFF);
const NO_MAJOR = new Set(META.noMajorTops);
const placeOf = e => e.pl || (e.top === "world" ? leafName(e.path) : "");   // plS (states that keep a national day as a day off) is data for search only: no label (Lief, chat 38)
const icoOf = e => { const ic = iconFor(e); return !ic ? "" : e.pers ? svgIcon(ic).replace('"i"', '"i rp"') : svgIcon(ic); };   // PTO-216: a typed reminder's icon is in the color of reminders
const solTag = e => e.solemn ? ` <span class="sol" role="img" aria-label="Solemn day" title="A solemn day">${svgIcon("ribbon")}</span>` : "";
const chipTag = e => (placeOf(e) ? ` <span class="src${placeOf(e).includes(",") ? " pl" : ""}" title="${esc(e.plF || placeOf(e))}">${esc(placeOf(e))}</span>` : "") + (e.src && e.src.tag ? ` <span class="src">${esc(e.src.tag)}</span>` : "");
const srcTag = e => chipTag(e) + solTag(e);
const srcOnly = e => e.src && e.src.tag ? ` <span class="src">${esc(e.src.tag)}</span>` : "";   // PTO-382 (Lief, chat 81): catalog and Day details rows carry no state or region tag; it is in the row's hover text

// An entry of the calendar moved to another day: a holiday's Observed day (PTO-706), a celestial event (PTO-703). ALL, the search's list, is made after the first run
function evMove(e, from, to) { const day = at(from), k = day.indexOf(e); if (k < 0 || !BYDAY[to + OFF]) return false; day.splice(k, 1); if (e.bank) at(to).unshift(e); else at(to).push(e);
  if (e instanceof Ent) e.di = to; return true; }
// PTO-703 (Lief, 12/31/2026: "Standard convention is UTC"): the celestial events whose time is known (META.sky) stand on their UTC date; with a state outside Eastern and Central time
// (META.zones) in Company Holidays, on the date it has there. Their ids are made with the day in the tables, which is where they start.
const SKYT = (META.sky || []).map(([i, n, t]) => ({ e: at(i).find(e => e instanceof Ent && e.n === n), t, on: new Map() })).filter(x => x.e); let SKYZ = null;
function skyDay(x, z) { if (!z) return Math.floor(x.t / 1440); if (!x.on.has(z)) { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: z, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(Date.UTC(YEAR, 0, 1) + x.t * 6e4).map(q => [q.type, +q.value])); x.on.set(z, dayIndex(p.year, p.month - 1, p.day)); } return x.on.get(z); }
function skyPlace() { const z = (META.zones || {})[S.st] || "", first = SKYZ === null; if (z === SKYZ) return; SKYZ = z;
  for (const x of SKYT) { const from = x.e.di, to = skyDay(x, z); if (to === from || !evMove(x.e, from, to) || first) continue; const l = DAYS_OF.get(x.e.id); l[l.indexOf(from)] = to; l.sort((a, b) => a - b); }
  if (!first) allSync(); }
skyPlace();

// ---------- day status ----------
// PTO-706: the Observed rows dated by the schedule. True where a row or the day a holiday is given on changed
function bankPlace() { let ch = false; { const p = PKGS.find(p => p.k === S.pk), c = !p || !!p.sched; if (c !== OBSC) { OBSC = c; ch = true; } } OBSM = false;
  for (const [id, q] of OBS) { const on = !schedOff(q.h.i), st = q.o.def ? 1 : -1; let i = q.h.i + st; while (Math.abs(i - q.h.i) < 7 && schedOff(i)) i += st;
    const cal = on || schedOff(i) ? q.i : i, to = OBSC ? cal : q.i; if (on || cal !== q.i) OBSM = true; if (on !== ONDAY.has(id)) { ch = true; if (on) ONDAY.add(id); else ONDAY.delete(id); }
    if (to !== q.o.i) { const e = at(q.o.i).find(e => e.bank === q.o.id); if (e && evMove(e, q.o.i, to)) { q.o.i = to; ch = true; } } }
  if (ch) allSync(); return ch; }
// The rows follow the package they were ticked by: the one that fits best (every row, where a pill is on). was: that package's rows before the change. A holiday ticked in another way than
// the package has it is the user's own and stays
const pkgNear = (map, on) => { const c = META.closings[S.st]; return [...PKGS.filter(p => p.k === S.pk), ...PKGS, ...(c ? [stPk()] : [])].map(pk => ({ pk, m: map(pk) })).map(x => ({ ...x, n: BANK.filter(h => !!on[h.id] !== !!x.m[h.id]).length })).sort((a, b) => a.n - b.n)[0]; };
function bankFollow(x, ...sets) { const m = pkgMap(x.pk); for (const b of sets) for (const [id, q] of OBS) if (!!b[id] === !!x.m[id] && !!b[q.o.id] === !!x.m[q.o.id]) { b[id] = m[id]; b[q.o.id] = m[q.o.id]; } }
const bankAt = i => BANK.find(h => h.i === i && S.bank[h.id]);
// PTO-012: weeks are counted from the Sunday on or before the first day, so a two-week schedule keeps its place across years.
const WEEK0 = dowOf(0);
const weekPar = i => ((Math.floor((i + WEEK0) / 7) % 2) + 2) % 2;
const patFor = par => S.week2 && par ? S.week2 : S.weekOff;
// PTO-012: the rotations. Each is one cycle counted from a first day on; 1 is a day off. They are the
// definition of the pill, not tuned data. A shift is the calendar day it starts on (24/48: 1 on, 2 off;
// 48/96: 2 on, 4 off).
const ROT = { "223": [0,0,1,1,0,0,0,1,1,0,0,1,1,1], "44": [0,0,0,0,1,1,1,1], "2448": [0,1,1], "4896": [0,0,1,1,1,1] };
const rotAt = i => { const c = ROT[S.rot.k]; return ((i - S.rot.start) % c.length + c.length) % c.length; };
const schedOff = i => S.rot ? !!ROT[S.rot.k][rotAt(i)] : patFor(weekPar(i))[dowOf(i)];
// PTO-012: Mandated days off -- dated ranges the employer closes, costing no PTO. MAND maps each such
// day to its break's name and is rebuilt whenever the list changes. Dates are typed and shown as
// mm/dd/yy and held as yyyy-mm-dd; a break needs both, with the first day on or before the last.
const mandIdx = v => { const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); if (!r) return null;
  const t = new Date(+r[1], +r[2] - 1, +r[3]); return t.getMonth() === +r[2] - 1 && +r[1] >= YEAR - 1 && +r[1] <= YLAST + 1 ? dayIndex(+r[1], +r[2] - 1, +r[3]) : null; };
const mandParse = v => { const r = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(v); if (!r) return null;
  const iso = `${r[3].length === 2 ? 2000 + +r[3] : +r[3]}-${r[1].padStart(2, "0")}-${r[2].padStart(2, "0")}`; return mandIdx(iso) === null ? null : iso; };
const mandShow = v => v ? `${v.slice(5, 7)}/${v.slice(8, 10)}/${v.slice(2, 4)}` : "";
const mandOk = r => { const a = mandIdx(r.a), b = mandIdx(r.b); return a !== null && b !== null && a <= b; };
// A LONG mandated break -- an unbroken run of mandated days longer than the setting mandated_long_days
// (a week) -- is a wall (Lief, chat 26): its days are days off, but no break counts them, no PTO Maxxer
// card reaches into or across one, and a holiday or reminder inside one anchors no card. A short one
// (a shutdown week, a spring break) is ordinary days off. MANDLONG holds the days of the long ones.
const MAND = new Map(), MANDLONG = new Set();
// PTO-646 (Lief, 12/28/2026): a Blackout row is Off Work, as above, or At Work (r.w; Not Working and Working until v2.2.f): its workdays stay workdays, so PTO accrues on them and no break holds or
// crosses them, and no PTO of any kind goes there. WRK holds the dates of those rows; its days off by the schedule or a holiday stay days off, and an Off Work row over the same dates wins (wrkAt).
const WRK = new Map(), mandOff = r => !r.w && mandOk(r), wrkAt = i => WRK.has(i) && !dayOff(i);
function mandBuild() {
  MAND.clear(); MANDLONG.clear(); WRK.clear();
  for (const r of S.mand.list) if (r.w && mandOk(r)) for (let i = mandIdx(r.a), hi = mandIdx(r.b); i <= hi; i++) if (!WRK.has(i)) WRK.set(i, r.name);
  for (const r of S.mand.list) if (mandOff(r)) for (let i = mandIdx(r.a), hi = mandIdx(r.b); i <= hi; i++) if (!MAND.has(i)) MAND.set(i, r.name);
  for (const i of MAND.keys()) { if (MAND.has(i - 1)) continue; let j = i; while (MAND.has(j + 1)) j++;
    if (j - i + 1 > META.defaults.mandLong) for (let k = i; k <= j; k++) MANDLONG.add(k); }
}
// dayOff: not a workday, whatever the reason. regOff: a day off that a break can hold and count --
// every day off but those of a long mandated break. Breaks, streaks and the engine read regOff.
const dayOff = i => schedOff(i) || !!bankAt(i) || MAND.has(i) || OFFEV.has(i);
const holAt = i => bankAt(i) || OFFEV.get(i);   // PTO-190: what makes the day a holiday, a US holiday that is on or an Official event
// PTO-148: pre-approved PTO up to the same length is a day off a break can hold too, so PTO Maxxer builds to and
// across it; a longer run stays a wall, as a long leave does. PREOK holds the days of the short runs; a run is
// measured first day to last, the days off inside it included.
const PREOK = new Set();
function preBuild() { PREOK.clear(); for (const r of preRuns()) if (r.b - r.a + 1 <= META.defaults.mandLong) r.days.forEach(k => PREOK.add(k)); }
const regOff = i => (dayOff(i) && !MANDLONG.has(i)) || PREOK.has(i);
// PTO-012: a workday the schedule itself leaves alone between two of its own days off (every workday
// on Mon/Wed/Fri or a 24/48). Holidays play no part: a day a holiday isolates is not one of these.
const loneBySched = i => !schedOff(i) && schedOff(i - 1) && schedOff(i + 1);
const isOff = i => regOff(i) || PTO.has(i) || PRE.has(i);
const inRange = i => i >= 0 && i < NDAYS;
// PTO-005: once the first year starts, days before today are view only.
const TODAY_I = (() => { const n = new Date(); return dayIndex(n.getFullYear(), n.getMonth(), n.getDate()); })();
// PTO-020: a plan that starts on a date treats every day before it the same way. ST is that day's number, or null.
// EN (PTO-460, Lief, chat 96): the last day of a Custom Range, or null; the days after it are treated as those before ST.
let ST = null, EN = null;
const outR = i => (ST !== null && i < ST) || (EN !== null && i > EN);
const isPast = i => i < TODAY_I || outR(i);
// PTO-460 (Lief, chat 96): Prorate PTO and Fiscal Start are offered with a Custom Range alone, so they count only while one is on; PYK keeps what was set for the next one. Accruals bring PTO by the payday,
// so nothing is prorated with them; they run by the PTO year, so Fiscal Start counts (PTO-634, Lief, 12/28/2026; not with accruals until v2.1.83)
const PYK = { pro: null, renew: null };
for (const k of ["pro", "renew"]) Object.defineProperty(S, k, { get: () => ST === null || (k === "pro" && S.pin.mode === "accrued") ? null : PYK[k], set: v => { PYK[k] = v; } });
const floorI = () => ST !== null ? Math.max(ST, TODAY_I) : TODAY_I;   // PTO-460 (Lief, chat 95): the first day that can be planned: today, or the starting date
// The first day drawn: the whole year is, the days before today or before the starting date greyed (PTO-460, Lief, chat 96, with a starting date; PTO-731, Lief, 01/02/2027, always: "The calendar should show the previous days in the current year")
const showI = () => dayIndex(yearOf(floorI()), 0, 1);
const isWork = i => inRange(i) && !isPast(i) && !dayOff(i) && !PRE.has(i) && !WRK.has(i);   // a workday that can take PTO
const MINI = META.leadIn.i, MAXI = NDAYS + LEADOUT - 1;
function runAround(i, offFn) { let a = i, b = i; while (a - 1 >= MINI && offFn(a - 1)) a--; while (b + 1 <= MAXI && offFn(b + 1)) b++; return [a, b]; }
const streakAround = i => runAround(i, isOff);
// A part day goes when its day stops being a workday, is pre-approved or falls before the start; one that reaches the whole day is a whole PTO day.
function partPrune() { for (const [i, p] of [...PART]) { if (!inRange(i) || dayOff(i) || PRE.has(i) || WRK.has(i) || outR(i)) PART.delete(i);
  else if (p.h >= lenOf(i)) { PART.delete(i); if (!PTO.has(i)) put(i, claimOf(i) || { k: "h" }); } } }
function prune() { for (const set of [PTO, PRE]) for (const i of [...set]) if (!inRange(i) || dayOff(i) || WRK.has(i) || outR(i)) set.delete(i); for (const i of PRE) PTO.delete(i); partPrune(); for (const i of [...HOLD.keys()]) if (!PTO.has(i)) HOLD.delete(i); }   // H6: a day that becomes a day off stops being PTO and has no holder
// PTO-164: the US Holidays row shows every federal holiday on its own date, on or off in Employer Holidays (a holiday the
// employer does not give is a labeled day, not a day off). An observed alternate, and an employer day that is not a federal
// holiday (Day after Thanksgiving, Christmas Eve, New Year's Eve), shows only while it is on in Employer Holidays.
const INBANK = {};   // PTO-178: Employer Holidays as last set in Inputs; Reset in Events returns it (Lief, chat 39)
const US_HID = new Set();   // US Holidays rows switched off: a holiday id, or "in" / "out" for the two days outside the window. A view, not saved.
const bankShown = id => { const h = BANK_BY_ID[id]; return (!h.obs && FED11.includes(h.id.replace(/\d+$/, ""))) || !!S.bank[id]; };
// A federal holiday has four states (Lief, chat 38): Official (on in Employer Holidays: a day off), Reminder and On Calendar (labeled, a
// workday) and Off (unlabeled, a workday). Events and Employer Holidays show the same thing; a holiday that is on is always shown.
const bankState = id => S.bank[id] ? 1 : !US_HID.has(id) && bankShown(id) ? (US_CAL.has(id) ? T_ON : T_REM) : 4;
const visible = e => e.bank ? bankState(e.bank) < 4 : e.pers ? true : e.tier < T_OFF;

// ---------- balance and masthead (PTO-095) ----------
// Each year keeps its own ledger. A value that was not entered falls back: the first year to the
// settings table, a later year to the same days per year as the year before it. Carryover is the
// settings table's figure (zero: use it or lose it) in every year until one is entered (Lief, chat
// 27). Nothing here names a year, so a longer window
// needs no change. Values may be fractional and are rounded once, here, to the nearest whole day.
const R0 = v => Math.round(v + 1e-9) || 0;
// PTO-050: the ledger runs in days of S.hrs.len hours, exact (RN drops only floating dust); what is shown is rounded to hundredths (nd, bal).
// In Days a whole day costs 1 and a part day its share of its day; in Hours every day costs its own hours, a 9/80's short day included.
const RN = v => Math.round(v * 1e6) / 1e6 || 0, nd = v => Math.round(v * 100) / 100 || 0;
const is980 = () => !!S.week2 && !S.rot;
const dayLen = () => S.hrs.len ?? (is980() ? 9 : 8), shortLen = () => S.hrs.short ?? 8;
const isShort = i => is980() && !patFor(weekPar(i))[dowOf(i)] && patFor(1 - weekPar(i))[dowOf(i)];   // the workday of a 9/80 that is off the other week
const lenOf = i => isShort(i) ? shortLen() : dayLen();
const wholeCost = i => S.hrs.on ? lenOf(i) / dayLen() : 1, partCost = i => { const p = PART.get(i); return p ? p.h / (S.hrs.on ? dayLen() : lenOf(i)) : 0; };
const dayCost = i => PTO.has(i) || PRE.has(i) ? wholeCost(i) : partCost(i);
const addCost = i => wholeCost(i) - partCost(i);   // what taking the day adds, and what a release gives back: the fill only
const goneCost = i => { const p = PART.get(i), h = HOLD.get(i); return p && p.keep && h && (h.a || h.k === "c") ? 0 : addCost(i); };
const sumOf = (ks, f) => RN(ks.reduce((n, i) => n + f(i), 0));
const ptoDays = () => [...new Set([...PTO, ...PART.keys()])].sort((a, b) => a - b);   // whole and part days, in date order
const dayFrac = i => PTO.has(i) ? 1 : PART.has(i) ? PART.get(i).h / lenOf(i) : 0;   // for figures that read in days in either mode
const bal = v => numShow(S.hrs.on ? v * dayLen() : v), balAmt = v => plural(+bal(v), S.hrs.on ? "hour" : "day"), hrTxt = h => plural(nd(h), "hour");
const usedIn = y => sumOf(pyDays(y, ptoDays()), dayCost);
const preIn = y => sumOf(pyDays(y, [...PRE]), wholeCost);
// PTO-050 (Lief, chat 89): "All hours should be rounded to the nearest .25 value." In Hours every amount that enters the ledger (a typed figure, what has
// accrued by a day) is rounded here to a quarter hour, so the figures shown add up. Not rounded again as RN does: a day's cost must compare exactly.
const qh = h => Math.round(h * 4 + 1e-6) / 4, hq = v => S.hrs.on ? qh(v * dayLen()) / dayLen() : v;
const RB = RN;   // PTO-422 (Lief, chat 89, "Keep the rule"): the accrual forecast is exact in Days as in Hours (whole days in Days until v2.0.v), so a day is covered by what is in hand that date or is ahead
// PTO-460 (Lief, chat 95): the day PTO renews each year, 01/01 until another is typed (S.renew: { m, d } or null). A PTO year is named by the year it begins in; with 01/01 it is
// the calendar year and nothing here changes a figure. Where it is another day, the PTO year already running when the page's first year begins has its own row (YEAR - 1).
const PYS = [YEAR - 1, ...YEARS], renewAt = () => S.renew || { m: 1, d: 1 }, pyA = y => { const r = renewAt(); return dayIndex(y, r.m - 1, Math.min(r.d, new Date(y, r.m, 0).getDate())); }, pyB = y => pyA(y + 1);
const pyOf = i => { const y = yearOf(i); return S.renew && i < pyA(y) ? y - 1 : y; };
const pys = () => S.renew ? PYS : YEARS, pyName = y => S.renew ? `${y}\u2013${String(y + 1).slice(2)}` : String(y);
const pyLive = () => pys().filter(y => pyB(y) > (ST ?? 0) && pyA(y) <= (EN ?? Infinity));   // those a starting date leaves
const pyShown = y => { if (!S.renew) return YF.sug.has(y); const l = YEARS.filter(k => YF.sug.has(k)); return l.length > 0 && pyA(y) < dayIndex(l[l.length - 1] + 1, 0, 1) && pyB(y) > Math.max(dayIndex(l[0], 0, 1), floorI()); };
const pyOn = () => pyLive().filter(pyShown);
// PTO-340 (Lief, chat 95): Prorate PTO, off until ticked. What is typed is a whole year's PTO; the PTO year running on the anchor (the starting date, or the day the box was ticked: S.pro)
// gets what is left of it from that day on, and the years after it all of theirs. Granted: by calendar days. Accrued: the paydays still to come, and what is in hand that day is typed (S.hand,
// in Carryover's place). PTO before the anchor draws on nothing.
const proI = () => !S.pro ? null : ST !== null ? ST : startIdx(S.pro), proY = () => { const i = proI(); return i === null ? null : pyOf(i); };
const isAcc = () => S.pin.mode === "accrued", inHand = y => isAcc() && y === proY();
const grantOf = y => { const g = balIn(y, "grant"); if (y !== proY()) return g; if (isAcc()) { const R = payRun(y); return R.all ? hq(g * R.s / R.all) : 0; } { const v = g * (pyB(y) - proI()) / (pyB(y) - pyA(y)); return S.hrs.on ? hq(Math.round(v * 100) / 100) : Math.round(v); } };   // in Days a whole number of days (Lief, chat 96)
const pyDays = (y, ks) => { const p = proI(), from = y === proY() ? p : -Infinity; return ks.filter(i => pyOf(i) === y && i >= from); };
// PTO-442 (Lief, chat 93): Carryover has no switch: it is 0 until typed, and on while any year's is more (a starting date's carried-in balance too).
const carryOn = () => pyLive().some(y => carryOf(y) > 0);
function balIn(y, k) {
  const v = S.bal[y][k]; if (v !== null) return hq(S.bal[y][k + "H"] ? v / dayLen() : v);
  const l = pys(), x = l.indexOf(y);
  return k === "carry" || x <= 0 ? META.defaults[k] : balIn(l[x - 1], "grant");
}
// PTO-038 (Lief, chats 90 and 91): use it or lose it, by a month and day; December 31 until another is typed. PTO on or before it draws on the carryover
// first; what is left of the carryover leaves the balance the day after. useDay: that day in a year, null where the plan starts after it.
// With another renewal day the default is the last day of the PTO year. The date falls in the PTO year y where that year reaches it.
const useDef = () => { if (!S.renew) { const [m, d] = META.defaults.useBy.split("/").map(Number); return { m, d }; } const e = dateOf(pyB(YEAR) - 1); return { m: e.getMonth() + 1, d: e.getDate() }; };
const useBy = () => S.useBy || useDef(), useIsDef = u => u.m === useDef().m && u.d === useDef().d;
const useDay = y => { const u = useBy(), on = k => dayIndex(k, u.m - 1, Math.min(u.d, new Date(k, u.m, 0).getDate())), i = on(y) >= pyA(y) ? on(y) : on(y + 1), f = y === proY() ? proI() : ST; return f !== null && i < f ? null : i; };
// The carried days the date is about: the year's Carryover. What is in hand when prorating accruals counts only once a date is typed: it is not known how much of it was carried.
const useCarry = y => inHand(y) && !S.useBy ? 0 : carryOf(y);
// What a year holds once its PTO changes by `all`, `by` of it on or before the date. net: the balance less the carryover that goes unused, which no later PTO of
// the year can use; with the last day of the year (end) there is no later PTO, so all of it can be used.
const netWith = (b, all = 0, by = 0) => RN(b.gross - all - (b.end ? 0 : Math.max(0, b.exp - (b.by + by))));
const byDay = (b, y, ks, f) => b.day === null ? 0 : sumOf(pyDays(y, ks).filter(i => i <= b.day), f);
function balance() {
  const out = {};
  const live = pyLive();
  for (const y of pys()) { const used = usedIn(y);
    const avail = live.includes(y) ? RN(carryOf(y) + grantOf(y)) : 0;
    const pre = preIn(y), b = out[y] = { avail: RN(avail - pre), used, left: 0, pre, gross: RN(avail - pre - used), day: useDay(y), end: useDay(y) === pyB(y) - 1, exp: 0, by: 0 };   // PTO-132: pre-existing PTO comes off Available
    // PTO-038: left is what later PTO can use (every "over your balance" reads it); rem is the Remaining on screen, the carried days still to use included until their date has gone by
    if (b.day !== null) { b.exp = useCarry(y); b.by = RN(byDay(b, y, ptoDays(), dayCost) + byDay(b, y, [...PRE], wholeCost)); }
    b.left = netWith(b); b.lost = RN(Math.max(0, b.exp - b.by)); b.rem = b.day !== null && b.day < TODAY_I ? RN(b.gross - b.lost) : b.left < 0 ? b.left : b.gross; }
  return out;
}
// The calendar year a starting date is in. PTO-460 (Lief, chat 95): the date sets the first day of the calendar and changes no figure; the two figures of PTO-132 (what is in the balance on
// that date and what is still to come) gave way to Prorate PTO, above.
const startYear = () => ST === null ? null : yearOf(ST);
// PTO-443 (Lief, chat 93): no PTO accrues in Blackout Dates that use none (MAND); the year still brings its whole amount, so every other payday brings more. A payday counts by the share of its pay
// period's workdays, by the schedule, outside them: 1 with none, 0 where all of the period is blacked out. payRun: cum, each payday's running sum; s, their sum, what the year's amount is divided
// by (the number of paydays until v2.0.35); all, that sum for the whole year where s runs from the starting date; n, the paydays; off, the workdays with none. A payday on the start date is already in the balance.
const payRun = y => { const from = y === proY(), F = proI(), cut = MAND.size > 0, cum = new Map(), o = { cum, s: 0, all: 0, n: 0, off: 0 }; let prev = cut ? payDays(y - 1).pop() : 0;
  const add = (p, w, b) => { o.all += w; if (from && p <= F) return; o.n++; o.s += w; o.off += b; cum.set(p, o.s); };
  for (const p of payDays(y)) { let t = 0, b = 0; if (cut) { for (let i = prev + 1; i <= p; i++) if (!schedOff(i)) { t++; if (MAND.has(i)) b++; } prev = p; } add(p, b ? 1 - b / t : 1, b); }
  if (o.n && !(o.s > 1e-9)) { o.s = o.all = 0; o.off = 0; cum.clear(); const n = o.n; o.n = 0; for (const p of payDays(y)) add(p, 1, 0); o.n = n; }   // every period blacked out: the paydays share the year evenly
  return o; };
const liveYears = () => YEARS.filter(y => (ST === null || y >= startYear()) && (EN === null || y <= yearOf(EN)));
// PTO-020 step 3: a start year that does not begin on January 1 says so wherever the year is named.
const startPart = y => ST !== null && y === startYear() && ST !== dayIndex(y, 0, 1);
const proPart = y => y === proY() && proI() > pyA(y), proLong = () => { const d = dateOf(proI()); return `${MNAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };   // PTO-340
const yearFrom = y => { const md = i => { const d = dateOf(i); return `${MSH[d.getMonth()]} ${d.getDate()}`; }, a = startPart(y), b = EN !== null && y === yearOf(EN) && EN !== dayIndex(y + 1, 0, 1) - 1;
  return a && b ? `, ${md(ST)} to ${md(EN)}` : a ? `, from ${md(ST)}` : b ? `, to ${md(EN)}` : ""; };
// Paydays. Semi-monthly is the 15th and the last day of each month, monthly the last day; one that
// lands on a weekend or a Federal holiday is paid on the business day before it. Weekly and
// bi-weekly run on from one first payday across every year. When accrued, a year's days are spread
// evenly over that year's paydays, so the year ends on the figure entered.
const BANKDAYS = new Set(BANK.map(h => h.i));
const bizBack = i => { while (dowOf(i) === 0 || dowOf(i) === 6 || BANKDAYS.has(i)) i--; return i; };
const payAnchor = () => { const i = S.pin.pay ? mandIdx(S.pin.pay) : null; return i === null ? nthDow(YEAR, 0, 5, 1) : i; };
const payNext = () => { const a = payAnchor(), st = S.pin.cad === "weekly" ? 7 : 14, f = floorI(); return a >= f ? a : a + Math.ceil((f - a) / st) * st; };   // the date shown in First Payday: the one entered, or the next of its run once it has gone by
function payDays(y) {
  const a = pyA(y), b = pyB(y), out = [];
  if (S.pin.cad === "monthly" || S.pin.cad === "semi") { for (let m = 0; m < (S.renew ? 24 : 12); m++) { if (S.pin.cad === "semi") out.push(bizBack(dayIndex(y, m, 15))); out.push(bizBack(dayIndex(y, m + 1, 0))); } return S.renew ? out.filter(i => i >= a && i < b) : out; }
  const st = S.pin.cad === "weekly" ? 7 : 14, p = payAnchor();
  for (let i = p + Math.ceil((a - p) / st) * st; i < b; i += st) out.push(i);
  return out;
}
// pay: payday -> { v: the balance forecast for the end of that day, got: the days in hand by then,
// used }. When granted the whole year is in hand from January 1. ahead: when accrued, the PTO days
// that take the balance below zero on the day they are taken. v is the header's Remaining as of that day.
function accrual() {
  const pay = new Map(), ahead = new Set(), at = new Map(), acc = S.pin.mode === "accrued", BL = balance();
  for (const y of pyLive()) {
    const R = payRun(y), n = R.s, g = grantOf(y), c = carryOf(y);
    let k = 0, u = 0, was = c;
    for (let i = y === proY() ? proI() : pyA(y), b = pyB(y); i < b; i++) {
      const p = R.cum.has(i); if (p) k = R.cum.get(i);
      const t = PTO.has(i) || PART.has(i); if (t || PRE.has(i)) u += dayCost(i);
      const got = c + (acc ? (n ? hq(g * k / n) : 0) : g), v = RB(got - u - (BL[y].day !== null && i > BL[y].day ? BL[y].lost : 0));   // PTO-038
      if (acc && t && v < 0) ahead.add(i);
      if (p) pay.set(i, { v, got, used: u });
      at.set(i, { v, used: u, add: acc && p ? RN(got - was) : 0 }); was = got;   // PTO-423: the same figures on any day; add: what that day's payday brings
    }
  }
  return { pay, ahead, at, acc };
}
function buildMeter() {
  // PTO-389 (Lief, chat 85): a - and a + inside Available's and Carryover's boxes, either side of the figure
  const stp = (y, k, d, g) => `<button type="button" class="mstep ${d < 0 ? "dn" : "up"} ${g}" data-y="${y}" data-k="${k}" data-d="${d}" aria-label="${d < 0 ? "One less" : "One more"}, ${k === "grant" ? "Available" : "Carryover"} ${y}">${d < 0 ? "&minus;" : "+"}</button>`;
  $("meter").innerHTML = PYS.map(y => `<div class="mgrp" id="mg${y}" role="group" aria-label="PTO balance ${y}"><span class="myr" id="myr${y}"></span><span class="mh g1" data-s="Avail" id="mhg${y}">Available</span><span class="mh g2" data-s="Carry" id="cryl${y}">Carryover</span><span class="mh g3" data-s="Used">Used</span><span class="mh g4" data-s="Left">Remaining</span>`
    + `<span class="cell entry g1" id="mcg${y}">${stp(y, "grant", -1, "g1")}${stp(y, "grant", 1, "g1")}</span><span class="cell g2" id="cryb${y}"><span class="v" id="cry${y}"></span></span><span class="cell g3"><span class="v" id="used${y}"></span></span><span class="cell big g4"><span class="v" id="left${y}"></span></span></div>`).join("");
  // PTO-038 (Lief, chat 91): the fold's Carryover row, one a year shown: the entry, the last day to use it and what is used of it, side by side
  $("carryg").innerHTML = PYS.map(y => `<div class="mgrp" id="cg${y}" role="group" aria-label="Carryover ${y}"><span class="myr" id="cyr${y}">${y}</span><span class="mh" data-s="Carry">Carryover</span><span class="mh" data-s="Use by" id="ubl${y}">Use by</span><span class="mh" data-s="Used" id="cul${y}">Used</span>`
    + `<span class="cell entry" id="mcc${y}">${stp(y, "carry", -1, "")}${stp(y, "carry", 1, "")}</span><span class="cell entry" id="ubb${y}"><input type="text" id="ub-in${y}" inputmode="numeric" maxlength="5" placeholder="mm/dd" ${NOFILL} aria-label="Use the ${y} carryover by, month and day"></span><span class="cell" id="cub${y}"><span class="v" id="cu${y}"></span></span></div>`).join("");
  // A step adds or takes one day (one hour in Hours) from the figure shown (the box's own, or the one it follows), as if typed: 0 to 366
  $("p-days").addEventListener("click", ev => { const b = ev.target.closest(".mstep[data-y]"); if (!b) return; const r = PIN_IN.find(x => x.y === +b.dataset.y && x.k === b.dataset.k);
    if (!r || r.inp.disabled) return; const v = parseFloat(r.inp.value) || 0; r.inp.value = numShow(Math.min(balMax(), Math.max(0, Math.round((v + +b.dataset.d) * 100) / 100)));
    r.inp.dispatchEvent(new Event("input")); renderInputs(); scnKeep(); });
}
const CLK = `<svg class="i clk" aria-hidden="true"><use href="#i-clock"/></svg>`, PRT = `<svg class="i clk" role="img" aria-label="Prorated"><use href="#i-part"/></svg>`;
function renderMeter() {
  const B = balance(), live = pyOn(), many = live.length > 1; $("p-days").classList.toggle("yrs", many); $("strip").style.setProperty("--rows", Math.max(1, live.length)); $("p-days").style.setProperty("--yw", S.renew ? "52px" : "36px"); const anyC = live.some(y => carryOf(y) > 0);   // PTO-260 (Lief, chat 95): a row a year, led by its year, the words once under the last; the settings row is as tall as they need
  for (const y of PYS) $("mg" + y).classList.toggle("gone", !live.includes(y));
  for (const y of live) { const b = B[y]; for (const e of [$("mg" + y), $("cg" + y)]) e.classList.toggle("last", y === live[live.length - 1]); $("myr" + y).textContent = pyName(y); $("myr" + y).hidden = !many;   // PTO-184; PTO-272: in the PTO Days panel, a group per year shown
    $("myr" + y).title = `PTO for ${S.renew ? idxShow(pyA(y)) + " to " + idxShow(pyB(y) - 1) : y}`;
    $("used" + y).textContent = bal(b.used + b.pre);   // PTO-153: pre-approved days count as selected
    $("used" + y).parentNode.title = b.pre ? `${balAmt(b.used)} in this request and ${balAmt(b.pre)} pre-approved` : ""; $("left" + y).classList.toggle("over", b.left < 0);
    // PTO-622 (Lief, 12/28/2026): Remaining says when it comes from a prorated year: a half-filled circle before the figure, both in the switch's blue; the hover gives the share
    const pr = proPart(y); $("left" + y).innerHTML = (pr ? PRT : "") + bal(b.rem); $("left" + y).classList.toggle("prt", pr); $("left" + y).parentNode.title = pr ? `Prorated: ${balAmt(grantOf(y))} of ${bal(balIn(y, "grant"))}, from ${idxShow(proI())}` : "";
    // PTO-038 (Lief, chat 91): a Carryover typed in the fold shows in the row, to read only, so Available + Carryover - Used = Remaining. What has expired, or cannot pay for later PTO, is out of it as it is out of Remaining.
    const c = carryOf(y), n = RN(c - (b.gross - b.rem)), on = many ? anyC : c > 0; $("mg" + y).classList.toggle("c4", on); $("cryl" + y).hidden = $("cryb" + y).hidden = !on;
    // Carryover not used by its date (Lief, chat 93): a red clock before the figure here and in the fold's Used, and the label names the date; the hover says why (a red figure from v2.0.32 to v2.0.35)
    const t = on ? loseAmt(b) : "", at = b.day === null ? "" : `${monDay(b.day)}, ${yearOf(b.day)}`; $("cryb" + y).classList.toggle("lose", !!t); $("cub" + y).classList.toggle("lose", !!t);
    $("cry" + y).innerHTML = (t ? CLK : "") + bal(n); { const l = $("cryl" + y), by = !!t && b.day >= TODAY_I; l.textContent = by ? `Use by ${useShow(useBy())}` : inHand(y) ? "In Hand" : "Carryover"; l.dataset.s = by ? `By ${useShow(useBy())}` : inHand(y) ? "Hand" : "Carry"; l.classList.toggle("by", by); }
    $("cryb" + y).title = `${balAmt(c)} ${inHand(y) ? "in hand on " + idxShow(proI()) : "carried over"}. ` + (t ? b.day < TODAY_I ? `The red clock means days have expired: ${bal(b.lost)} not used by ${at}. ` : `The red clock means there are days that will expire: ${bal(b.lost)} not used by ${at}. PTO on or before that day uses the carryover first. ` : "") + "Change it in the line below."; }
}
const carryOf = y => !inHand(y) ? balIn(y, "carry") : S.hand.v === null ? 0 : hq(S.hand.H ? S.hand.v / dayLen() : S.hand.v);   // the Carryover on screen
buildMeter();
// PTO-272: a PTO Maxxer panel per year, after Auto-plan in the Basic tab; hidden while its year is off
$("sugscroll").prepend(...YEARS.map(y => { const d = document.createElement("details"); d.className = "fold sugfold"; d.id = "p-sug" + y; d.open = true;   // PTO-315: the first year has no divider; PTO-291: a fold of PTO Maxxer
  d.innerHTML = `<summary class="divlab" title="Click to show or hide the ${y} Maxxer"><span id="h-sug${y}">${y}</span></summary><div class="sugs" id="sugs${y}"></div>`; if (y === YEARS[0]) d.querySelector("summary").hidden = true; return d; }));   // PTO-546 (Lief, chat 107): the year dividers again; the first year has none (a row per year with a year pill and its own Reset at v2.1.p only)
// PTO-275, PTO-291 (Lief, chat 63): PTO Maxxer's Reset clears every PTO day of the years shown as if clicked (K7), Auto-plan's
// included; a confirm click (PTO-279). With nothing to clear it does nothing. PTO-315 (Lief, chat 68) gave Auto Maxxer a Reset of its own
// for Days to Use; PTO-349 (Lief, chat 76) moved that to PTO Days' Reset. The picked pill clicked again still removes Auto-plan's days (PTO-284).
const calcSay = () => BASIC ? "Reset Settings" : `Reset ${scnName(SCN.cur)} settings`;   // Basic names no Cal (PTO-742, Lief, 01/02/2027).   // PTO-727 (Lief, 01/02/2027: "Reset Cal [N] settings", for any Cal while one is on); Reset Plan in Compare and Reset All elsewhere until v2.2.59
const rallSay = () => CMP ? "Reset All Calendars" : BASIC ? "Reset All Settings" : "Reset All";   // PTO-717 (Lief, 12/31/2026): the menu's reset and its window
const disarmSugClr = () => { for (const id of ["pdef", "calcdef", "sdef", "hdef", "dd-def"]) { const c = $(id); if (c.dataset.arm) { delete c.dataset.arm; c.style.minWidth = ""; c.textContent = id === "calcdef" ? calcSay() : "Reset"; c.removeAttribute("aria-label"); clearTimeout(c.t); } } };
// PTO-474 (Lief, chat 96): the Resets of Your Schedule and Company Holidays ask too (Auto Maxxer's until v2.1.54). The first press reads Confirm, the second does it
const askReset = (id, what, go) => $(id).addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); const c = ev.currentTarget, armed = !!c.dataset.arm; disarmSugClr(); if (armed) return go();
  c.dataset.arm = 1; c.textContent = "Confirm"; c.setAttribute("aria-label", `Confirm resetting ${what}`); c.t = setTimeout(disarmSugClr, 6000); });
// PTO-683 (Lief, 12/30/2026): "Change the function of the Reset button so that its only purpose is Reset to default. Clicking on any of the break-shapes including the one that has already been pressed will
// generate or regenerate a plan": Reset takes away the days Auto Maxxer placed and puts its strategy, Timeframe and Days to Use back; the plans shown are forgotten, so a shape starts at its best plan again.
// The user's own days stay. Generate and Regenerate were its labels, or a button beside it, from v2.1.55 (PTO-410) to v2.2.30
const autoOff = () => { AWAY = AWAY.filter(g => !g.a); autoUndo(); };
const autoPlain = () => !autoHas() && !S.auto.k && S.auto.s === "bal" && S.auto.w[1] === 12 && Object.values(S.auto.n).every(n => n === null);   // nothing for its Reset to do
$("aureset").addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); disarmSugClr(); const go = () => { S.auto.s = "bal"; S.auto.w = [0, 12]; for (const y in S.auto.n) S.auto.n[y] = null; autoOff(); AUTOSEEN = { sig: null, l: [] }; renderAuto(); }; if (!scnMany()) return go(); AMP = { w: null, n: {} }; amFlush(); amEach(go); });
// PTO-546, PTO-500 (Lief, chat 107): PTO Maxxer has no Reset; PTO Balance's Reset (#pdef) clears the PTO days (one per year at v2.1.p, one in the views row until then)
// PTO-318 (Lief, chat 68): PTO Days has its Reset again (gone since PTO-306): Days and Carryover, and a starting date's two figures, back to not entered.
// PTO-349 (Lief, chat 76): it also clears the calendar: every PTO day still to come, in every year, as if clicked (K7), Auto-plan's with
// them and Days to Use back to All (Auto Maxxer's own Reset, #aureset, is gone). A second press confirms, as PTO Maxxer's Reset. Days
// already past stay, and so does Your Schedule, Blackout included.
$("pdef").addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); const c = ev.currentTarget;
  if (!c.dataset.arm) { disarmSugClr(); c.dataset.arm = 1; c.textContent = "Confirm"; c.setAttribute("aria-label", "Confirm resetting PTO Balance, with its Carryover, Accruals, Hours and PTO Year, and clearing every PTO day on the calendar"); c.t = setTimeout(disarmSugClr, 6000); return; }
  disarmSugClr(); autoDrop(); AWAY = []; AUTOUNDO = null; S.auto.k = null; for (const y of PYS) S.auto.n[y] = null;
  ptoDays().filter(i => !isPast(i)).forEach(unclick); brkPrune(); selDay = null; S.hrs = { on: false, len: null, short: null }; S.useBy = null;
  for (const y of PYS) S.bal[y] = { grant: null, carry: null }; S.hand = { v: null, H: false };
  S.pin = { mode: "granted", cad: "semi", pay: null }; S.pro = S.renew = null;   // PTO-639 (Lief, 12/28/2026): every submenu of the box: Accruals and PTO Year with Carryover and Hours
  ptoChanged(); scnKeep(); });
// PTO-747 (Lief, 01/02/2027): a box, a pane or a month keeps its outline for the focus inside it only while the keyboard moves the focus (data-kb on the root). The browser also counts a focus as the keyboard's when the
// window is come back to, or after a key such as Shift or Print Screen, and then the outline of the box last clicked stayed with the mouse elsewhere
addEventListener("keydown", ev => { if (/^(Tab|Arrow|Home|End|Page)/.test(ev.key)) ROOT.dataset.kb = ""; }, true); addEventListener("pointerdown", () => { delete ROOT.dataset.kb; }, true);
document.addEventListener("click", () => disarmSugClr()); document.addEventListener("keydown", ev => { if (ev.key === "Escape") disarmSugClr(); });

// ---------- PTO Days boxes and the Accruals fold (PTO-095; the PTO Inputs panel until PTO-281) ----------
const PAYCAD = ["semi", "biweekly", "weekly", "monthly"];
const PIN_IN = [];   // one per entry box: { y, k, x, inp, note }
const numShow = v => String(Math.round(v * 100) / 100 || 0);
const balMax = () => S.hrs.on ? 8784 : 366;
const idxShow = i => { const d = dateOf(i); return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${String(d.getFullYear()).slice(2)}`; };
function buildInputs() {
  PYS.forEach((y, x) => {
    for (const k of ["grant", "carry"]) {   // PTO-281 (Lief, chat 62): the boxes in PTO Days are the only ones; the PTO Inputs grid is gone
      const inp = document.createElement("input"); inp.type = "text"; inp.inputMode = "decimal"; inp.maxLength = 6; noFill(inp);
      // an empty box is "not entered", which puts the default back
      inp.addEventListener("input", () => { const t = inp.value.trim(), v = parseFloat(t), val = t === "" || isNaN(v) ? null : Math.min(balMax(), Math.max(0, S.hrs.on ? qh(v) : v));
        if (k === "carry" && inHand(y)) S.hand = { v: val, H: val !== null && S.hrs.on };
        else { const o = S.bal[y]; o[k] = val; if (val !== null && S.hrs.on) o[k + "H"] = true; else delete o[k + "H"]; } ptoChanged(); });
      inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
      inp.addEventListener("blur", () => renderInputs());
      inp.addEventListener("focus", () => inp.select()); inp.addEventListener("mouseup", e => e.preventDefault());
      { const c = $((k === "grant" ? "mcg" : "mcc") + y); c.insertBefore(inp, c.querySelector(".up")); } PIN_IN.push({ y, k, x, inp, note: null });
    }
  });
  // PTO-314 (Lief, chat 68): no Off/On pill. The pay-cycle pills are the switch: picking one turns accrual on with that cycle (green);
  // clicking the green one turns accrual off, and no pill reads picked.
  for (const c of PAYCAD) $("pc-" + c).addEventListener("click", () => { if (S.pin.mode === "accrued" && S.pin.cad === c) S.pin.mode = "granted"; else { S.pin.cad = c; S.pin.mode = "accrued"; } ptoChanged(); });
  const pi = $("acr-first");
  pi.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); pi.blur(); } });
  pi.addEventListener("change", () => { const v = pi.value.trim(), iso = v ? mandParse(v) : "";
    if (iso === null) { pi.setAttribute("aria-invalid", "true"); pi.title = "Enter a date as mm/dd/yy"; return; }
    if (iso && mandIdx(iso) < floorI()) { pi.setAttribute("aria-invalid", "true"); pi.title = before(); return; }   // PTO-460: no date before the first one shown
    S.pin.pay = iso || null; pi.removeAttribute("aria-invalid"); pi.title = ""; ptoChanged(); });
  pi.addEventListener("blur", () => { if (!pi.hasAttribute("aria-invalid")) renderInputs(); });
  // PTO-129: the accrual rate is the user's to set (Lief, chat 31), one box per year so a later year can earn more.
  // A box shows the rate its year's days figure gives. Typing one rewrites that figure, the year's paydays times
  // the rate; it holds no state of its own, so the next figure typed above simply takes over, and a year with no
  // figure of its own still follows the year before.
  for (const y of PYS) {
    const lab = document.createElement("label"), ri = document.createElement("input"); lab.id = "acr-ratel" + y; const pl = document.createElement("span"); pl.className = "pl"; pl.id = "acr-rl" + y; const sm = document.createElement("span"); sm.className = "sus"; sm.id = "acr-sus" + y; sm.hidden = true; lab.append(pl, ri, sm);   // PTO-289 (Lief, chat 63)
    ri.type = "text"; ri.className = "mnum"; ri.id = rateId(y); ri.maxLength = 6; ri.inputMode = "decimal"; noFill(ri); $("acr-rates").appendChild(lab);
    ri.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); ri.blur(); } });
    ri.addEventListener("focus", () => ri.select()); ri.addEventListener("mouseup", e => e.preventDefault());
    ri.addEventListener("change", () => { const v = ri.value.trim(), r = Number(v), n = payRun(y)[y === proY() ? "all" : "s"];
      if (!v) { ri.removeAttribute("aria-invalid"); renderInputs(); return; }
      if (!(r >= 0) || r * n > balMax()) { ri.setAttribute("aria-invalid", "true"); ri.title = S.hrs.on ? "Enter the hours you earn on each payday, such as 3.33" : "Enter the days you earn on each payday, such as 0.42"; return; }
      const d = S.hrs.on ? qh(r * n) : Math.round(r * n * 100) / 100, o = S.bal[y]; o.grant = d; if (S.hrs.on) o.grantH = true; else delete o.grantH;
      ri.removeAttribute("aria-invalid"); ptoChanged(); });
    ri.addEventListener("blur", () => { if (!ri.hasAttribute("aria-invalid")) renderInputs(); });
  }
}
// PTO-050 (Lief, chat 88): the Days / Hours pill and the hours of a day. A 9/80 has a second field: its short day.
function hrsSet(on) { if (S.hrs.on === on) return; S.hrs.on = on; hrPopShut(); ptoChanged(); scnKeep(); }
for (const [id, k] of [["hr-len", "len"], ["hr-short", "short"]]) { const inp = $(id);
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } }); inp.addEventListener("focus", () => inp.select()); inp.addEventListener("mouseup", e => e.preventDefault());
  inp.addEventListener("change", () => { const v = inp.value.trim(), n = Number(v); if (v && !(n >= 1 && n <= 24)) { inp.setAttribute("aria-invalid", "true"); inp.title = "Enter 1 to 24 hours"; return; }
    S.hrs[k] = v ? qh(n) : null; inp.removeAttribute("aria-invalid"); ptoChanged(); scnKeep(); });
  inp.addEventListener("blur", () => { if (!inp.hasAttribute("aria-invalid")) renderHrs(); }); }
function renderHrs() { const H = S.hrs, two = is980(), act = document.activeElement;
  for (const [id, on] of [["hr-off", !H.on], ["hr-on", H.on]]) $(id).setAttribute("aria-pressed", on);
  $("hrg").classList.toggle("c2", !two); $("hrg").classList.toggle("off", !H.on); for (const e of $("hrg").querySelectorAll("input, .mstep")) e.disabled = !H.on;
  $("hr-shortl").hidden = $("hr-shortn").hidden = !two;
  if (two) { const d = [0, 1, 2, 3, 4, 5, 6].find(k => S.weekOff[k] !== S.week2[k]); $("hr-shortn").textContent = d === undefined ? "Short Day" : DFULL[d]; }
  for (const [id, v, tip] of [["hr-len", dayLen(), "The hours in one of your workdays, 1 to 24"], ["hr-short", shortLen(), "The hours of the day you work every other week on your 9/80, 1 to 24"]]) { const i = $(id); if (act === i) continue; i.value = numShow(v); i.removeAttribute("aria-invalid"); i.title = tip; }
  $("acr-rateu").textContent = H.on ? "Hours Accrued per Payday" : "Days Accrued per Payday"; }
// PTO-038: the use-by date beside the Carryover box, mm/dd, the slash put in as you type. useParse: { m, d }, null for an empty box, undefined for no date.
const useParse = v => { v = v.trim(); if (!v) return null; const r = /^(\d{1,2})\/?(\d{1,2})$/.exec(v); if (!r) return undefined; const m = +r[1], d = +r[2]; return m >= 1 && m <= 12 && d >= 1 && d <= new Date(2028, m, 0).getDate() ? { m, d } : undefined; };
const useShow = u => u ? `${String(u.m).padStart(2, "0")}/${String(u.d).padStart(2, "0")}` : "";
const useSays = (y, b) => b.day < TODAY_I ? `${balAmt(b.exp - b.lost)} of ${bal(b.exp)} used by ${monDay(b.day)}, ${bal(b.lost)} expired` : b.lost ? `${bal(b.lost)} of ${balAmt(b.exp)} still to use by ${monDay(b.day)}` : `all ${balAmt(b.exp)} used by ${monDay(b.day)}`;
// PTO-038 (Lief, chat 91): what the notice of unused carryover reads; "" while there is none. b: a year of balance()
const loseAmt = b => b.day === null || !(b.exp > 0) || !(b.lost > 0) ? "" : `${bal(b.lost)} carryover ${S.hrs.on ? "hour" : "day"}${bal(b.lost) === "1" ? "" : "s"} ${b.day < TODAY_I ? "expired" : bal(b.lost) === "1" ? "expires" : "expire"}`;
const loseSays = b => { const t = loseAmt(b); return t && `${t} ${monDay(b.day)}`; };
// mm/dd as it is typed: Use by, Fiscal Start and a reminder's date
const mdOn = i => i.addEventListener("input", ev => { const del = (ev.inputType || "").startsWith("delete"); if (!del && /^\d{2}$/.test(i.value)) i.value += "/"; else if (!del && /^\d{3,4}$/.test(i.value)) i.value = i.value.slice(0, 2) + "/" + i.value.slice(2); });
for (const y of PYS) { const i = $("ub-in" + y); mdOn(i);
  i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); i.blur(); } }); i.addEventListener("focus", () => i.select()); i.addEventListener("mouseup", e => e.preventDefault());
  i.addEventListener("change", () => { const u = useParse(i.value.replace(/\/$/, "")); if (u === undefined) { i.setAttribute("aria-invalid", "true"); i.title = "Enter a month and day as mm/dd"; return; } S.useBy = u && !useIsDef(u) ? u : null; i.removeAttribute("aria-invalid"); ptoChanged(); scnKeep(); });
  i.addEventListener("blur", () => { if (!i.hasAttribute("aria-invalid")) renderUse(); }); }
// PTO-442 (Lief, chat 93): Carryover, Accruals and Hours are folds of their own, and the label of each says whether it is on. A carryover above 0 turns Carryover on, a pay cycle Accruals; their labels only
// open and close. The Hours label is the switch itself: a click turns Hours on and opens the fold, the next closes it and goes back to Days. Where Hours is on and the fold was closed by a click elsewhere, a click opens it again.
// PTO-464 (Lief, chat 95): the Off / On toggle in the fold counts in Hours or Days; the label only opens and closes, as the other two. The - and + step half an hour, 1 to 24
$("hr-off").addEventListener("click", () => hrsSet(false)); $("hr-on").addEventListener("click", () => hrsSet(true));
for (const b of $("hrg").querySelectorAll(".mstep")) b.addEventListener("click", () => { const k = b.dataset.h, v = k === "len" ? dayLen() : shortLen(); S.hrs[k] = Math.min(24, Math.max(1, qh(v + +b.dataset.d))); $(k === "len" ? "hr-len" : "hr-short").removeAttribute("aria-invalid"); ptoChanged(); scnKeep(); });
// The fold: a row a year shown. Use by is one date for every year.
const foldSay = (e, n, on) => { const h = `<span>${n}<span class="fn">${on ? " On" : ""}</span></span>`; if (e._h !== h) { e._h = h; e.innerHTML = h; } e.classList.toggle("on", on); foldFit(); };   // written only when it changes: a box that loses its focus to a press on a label draws this between the press and the release, and the click was lost (PTO-616). PTO-471 (Lief, chat 96): the name alone at rest; On, in green, once something in it is changed or added
// PTO-466, PTO-471 (Lief, chat 96): the labels keep one size whatever is on, and On stands beside its name at every width. The width alone sets them, measured with every On showing: the usual size, the
// small one (n1), then a label that is on without its chevron (n3), for all the boxes at once; Carry and Remind only in a box whose names do not fit (ab, PTO-629); a line that does not fit drops "Other" and "Holidays" (nar0).
function foldFit() { if (foldFit.q) return; foldFit.q = requestAnimationFrame(() => { foldFit.q = 0; const st = $("strip"), F = [...document.querySelectorAll(".folds3")].filter(f => f.offsetParent);
  const over = f => [...f.children].reduce((n, d) => n + d.offsetWidth, 0) > f.clientWidth - 6 * (f.children.length - 1); st.classList.add("mea");
  for (const lv of ["", "n1", "n1 now", "n3"]) { st.classList.remove("n1", "n3", "now"); if (lv) st.classList.add(...lv.split(" ")); let ok = true;
    for (const f of F) { f.classList.remove("nar0", "ab"); if (over(f)) f.classList.add("nar0"); if (lv === "n1 now" && over(f)) f.classList.add("ab"); if (over(f)) ok = false; } if (ok) break; }
  st.classList.remove("mea", "now"); if (document.querySelector(".folds3 > details[open]")) placeDrops(); }); }
function renderUse() { const B = balance(), ys = pyOn(), act = document.activeElement, co = carryOn(), acc = S.pin.mode === "accrued";
  for (const y of PYS) { const i = $("ub-in" + y); $("cg" + y).hidden = !ys.includes(y); if (act !== i) { i.value = useShow(useBy()); i.removeAttribute("aria-invalid"); }
    i.title = "The last day to use your carryover, each year. Clear it for " + useShow(useDef()) + "."; }
  for (const y of ys) { const b = B[y], c = carryOf(y); $("cyr" + y).hidden = ys.length < 2; $("cyr" + y).textContent = pyName(y); $("cg" + y).children[1].textContent = inHand(y) ? "In Hand" : "Carryover";
    const dt = b.day !== null && b.exp > 0; $("cu" + y).innerHTML = (loseAmt(b) ? CLK : "") + bal(dt ? RN(b.exp - b.lost) : Math.min(c, RN(b.used + b.pre))) + (c > 0 ? ` <span class="of">of ${bal(c)}</span>` : "");   // PTO draws on the carryover first
    $("cub" + y).title = dt ? `${y} carryover: ${useSays(y, b)}` : `PTO uses the ${y} carryover first`; }
  for (const [l, n, is] of [["cof-l", `Carry<span class="lw">over</span>`, co], ["acf-l", "Accruals", acc], ["hrf-l", "Hours", S.hrs.on]]) foldSay($(l), n, is);
  if (document.querySelector(".folds3 > details[open]")) placeDrops(); }   // green while on (Lief, chats 91 to 93)
function renderInputs() {
  renderHrs(); renderUse(); renderPro();
  const acc = isAcc(), act = document.activeElement, live = pyOn(), un = S.hrs.on ? "hours" : "days";
  $("acr-acc").classList.toggle("off", !acc);   // PTO-390 (Lief, chat 85): First Payday and the rates always shown, muted while accrual is off (hidden while off since PTO-304)
  // PTO-304: while Off no pay cycle is in effect, so none reads chosen; PTO-311: the pay-cycle pills show open, On or Off
  for (const r of PIN_IN) { if (!live.includes(r.y)) continue;
    const hand = r.k === "carry" && inHand(r.y), own = hand ? S.hand.v !== null : S.bal[r.y][r.k] !== null, l = pys(), x = l.indexOf(r.y), p = x > 0 ? pyName(l[x - 1]) : "", what = r.k === "grant" ? `${un === "hours" ? "Hours" : "Days"} per year` : hand ? `PTO in hand on ${idxShow(proI())}` : "Carryover", n = pyName(r.y);   // PTO-288: Carryover in both modes (Balance when accrued until v0.8.s)
    if (act !== r.inp) r.inp.value = bal(r.k === "carry" ? carryOf(r.y) : balIn(r.y, "grant")); r.inp.parentNode.classList.toggle("long", r.inp.value.length > 3);   // PTO-472: a long figure takes the room of - and + in a narrow box
    const src = !p ? "" : own ? "entered by you" : r.k === "grant" ? `same as ${p}` : "";
    r.inp.setAttribute("aria-label", `${what} for ${n}${src ? ", " + src : ""}`);
    r.inp.title = !p || r.k === "carry" ? `${what} for ${n}` : own ? `Entered by you. Clear the box to go back to the same as ${p}.` : `The same as ${p}. Type to change it.`;
  }
  for (const c of PAYCAD) $("pc-" + c).setAttribute("aria-pressed", acc && S.pin.cad === c);
  const fixed = S.pin.cad === "monthly" || S.pin.cad === "semi";   // the pay cycle sets these paydays, so the date is shown and not entered
  const pi = $("acr-first");
  pi.readOnly = fixed; pi.tabIndex = fixed ? -1 : 0;
  if (act !== pi || fixed) { pi.value = idxShow(fixed ? (pys().flatMap(payDays).find(p => p >= floorI()) ?? payDays(YEAR)[0]) : payNext()); pi.removeAttribute("aria-invalid");
    pi.title = fixed ? "Set by the pay cycle" : S.pin.pay ? "Your next payday, counted from the one you entered. Clear the box to go back to Fridays from the first of the year." : "Fridays, from the first of the year. Type any payday to come to change it."; }
  const RR = Object.fromEntries(live.map(y => [y, payRun(y)])), rate = (y, n = RR[y].s) => n ? grantOf(y) / n : 0;
  $("acr-raterow").hidden = false; for (const y of PYS) $("acr-ratel" + y).hidden = !live.includes(y);
  for (const y of live) { const ri = $(rateId(y)); $("acr-rl" + y).textContent = `${pyName(y)} Rate`; if (act === ri) continue;
    ri.value = String(Math.round(rate(y) * (S.hrs.on ? dayLen() : 1) * 1000) / 1000); ri.removeAttribute("aria-invalid"); ri.setAttribute("aria-label", `Accrual rate for ${pyName(y)}, ${S.hrs.on ? "hours" : "days"} on each payday` + (RR[y].off ? ", higher because none accrues in Blackout" : ""));
    ri.title = `${S.hrs.on ? "Hours" : "Days"} earned on each payday in ${pyName(y)}. Type your own rate to change it`; }
  // PTO-443 (Lief, chat 93): the words beside a rate that Blackout Dates raise
  { const un = S.hrs.on ? dayLen() : 1, r3 = v => Math.round(v * un * 1000) / 1000;
    for (const y of live) { const m = $("acr-sus" + y); m.hidden = !RR[y].off; m.textContent = RR[y].off ? "Blackout accrues no PTO" : ""; m.title = RR[y].off ? `No PTO accrues on the ${plural(RR[y].off, "workday")} of your Blackout in ${pyName(y)} marked Off Work, so the other paydays bring ${r3(rate(y))} each in place of ${r3(rate(y, RR[y].n))} and the year still brings all of it. A pay period partly blacked out brings its share.` : ""; } }
}

// ---------- schedule + bank holidays ----------
// PTO-185: the states, by name. PTO-221 (Lief, chat 54): a state's days off are the closings of its own offices (state_closings.tsv,
// META.closings): the days it adds, the federal holidays it stays open on, and whether a Saturday holiday moves to Friday.
// Each added day is tied to the event that sits on it: the state's own, else one of the same name, else none (the row stands alone).
const STATES = PLACES.map((p, k) => ({ k, code: p[0], name: p[1] })).filter(p => p.code.startsWith("US-")).sort((a, b) => a.name.localeCompare(b.name));
const ST_BY = Object.fromEntries(STATES.map(s => [s.code, s]));
const ST_DAYS = new Map(), stKey = n => n.toLowerCase().replace(/[^a-z]+/g, " ").trim(), stBare = n => stKey(n.replace(/\(.*?\)/g, "")), ST_STOP = new Set("day s the of a and after state holiday observed in on d c i eve".split(" "));
const stSq = n => stKey(n).replace(/ /g, "");   // "Farmworkers Day" is "National Farm Workers Day" (PTO-707)
const stWords = n => new Set(stKey(n).split(" ").filter(w => !ST_STOP.has(w)).map(w => w.replace(/s$/, "")));
for (const s of STATES) { const c = META.closings[s.code], days = []; if (!c) continue;
  for (const [n, list] of c.add) for (const i of list) { if (i < 0 || i >= NDAYS || days.some(d => d.i === i)) continue;
    const ents = at(i).filter(e => e instanceof Ent), w = stWords(n), k = stKey(n), share = e => [...stWords(e.n)].filter(x => w.has(x)).length;
    const own = ents.filter(e => e.sts.includes(s.k) && (share(e) || stSq(e.n).includes(stSq(n)))).sort((a, b) => share(b) - share(a))[0];
    days.push({ i, n, e: own || ents.find(e => { const x = stBare(e.n); return x === stBare(n) || (x.includes(" ") && k.includes(x)) || x.includes(stBare(n)); }) || { id: "s" + i, n, sd: i, path: "bank", top: "bank", p: 1, tier: 1, src: { tag: "" } } }); }
  ST_DAYS.set(s.k, days.sort((a, b) => a.i - b.i)); }
const stDays = () => S.st ? ST_DAYS.get(ST_BY[S.st].k) || [] : [];
const stFree = () => stDays().filter(d => !BANK.some(h => h.i === d.i));   // a state day on a holiday's date is that holiday's row
// The state's schedule: the federal holidays less those its offices stay open on, the holiday rows that sit on its added days, and its other added days.
const stPk = () => { const c = META.closings[S.st] || { open: [], sat: 1 }; return { set: FED11.filter(k => !c.open.includes(k)), opm: !!c.sat }; };
const stMap = () => { const m = pkgMap(stPk()), on = new Set(stDays().map(d => d.i));
  for (const h of BANK) if (on.has(h.i)) m[h.id] = true; return m; };
// PTO-249: a state's schedule is its own only where it differs from Federal (Idaho, Ohio and South Dakota add nothing; a state with no row is Federal).
const stOwn = () => { if (!S.st || !META.closings[S.st]) return false; const m = stMap(), f = pkgMap(PKGS[0]); return stFree().length > 0 || BANK.some(h => !!m[h.id] !== !!f[h.id]); };
let SADD = false;   // PTO-293 (Lief, chat 63): the state's days have been added (Add, or its schedule chosen); until then they are listed under the state only
let STNEW = new Set();   // PTO-444 (Lief, chat 93): the holiday rows that the state ticked and the package had not; clearing the state unticks these and no others
// PTO-729 (Lief, 01/01/2027): most banks stay open on a state's own days, so Bank takes none of them. They stay in the Holiday List, grayed and unticked, and a click adds one anyway.
// STWH: the days Bank took out, by date; any other package, or none, puts them back. Kept with the plan (cal.sw)
const STWH = new Set(), isBank = () => S.pk === "bank", ofBank = () => isBank() && SADD && stOwn();
function stBank() { if (!SADD) return;
  if (isBank()) { for (const i of STD.keys()) STWH.add(i); STD.clear(); for (const h of BANK) if (S.bank[h.id] && stRow(h)) { STWH.add(h.i); S.bank[h.id] = INBANK[h.id] = false; } return; }
  for (const d of stFree()) if (STWH.has(d.i)) STD.set(d.i, d.e.id); for (const h of BANK) if (STWH.has(h.i) && stRow(h)) S.bank[h.id] = true; STWH.clear(); }
// the year's list opens with the state's first day in sight
function stSee() { const y = YEARS.find(y => YF.legal.has(y)); if (y === undefined) return; LOPEN.clear(); LOPEN.add(y); renderSchedule();
  requestAnimationFrame(() => { const t = document.querySelector("#legal .lfold[open] label:has(.sttag)"), d = t?.closest(".drop"); if (!t || !d) return;
    const r = t.getBoundingClientRect(), q = d.getBoundingClientRect(); if (r.bottom > q.bottom || r.top < q.top) d.scrollTop += r.top - q.top - 8; }); }
const stDrop = id => { for (const [i, v] of STD) if (v === id) STD.delete(i); };
function pkgOf() { if (stOwn()) { const m = stMap(), f = stFree(); if (STD.size === f.length && f.every(d => STD.get(d.i) === d.e.id) && BANK.every(h => !!S.bank[h.id] === m[h.id])) return "st"; }
  for (const k of PKG_MATCH) { const m = pkgMap(PKGS.find(x => x.k === k)); if (BANK.every(h => !!S.bank[h.id] === m[h.id])) return k; } return ""; }
// PTO-418 (Lief, chat 88): a package keeps the state's own days as they are ticked, so a pill is read without them: it is on when every
// other row is as the package has it. An exact match comes first; the state field is on while all of the state's own days are ticked.
const stRow = h => SADD && stOwn() && !FED11.includes(baseId(h)) && !!stMap()[h.id];   // a holiday row of the state's own, as the list's preview shows it (PTO-444: no Federal holiday, a Saturday one the state does not move included)
const stKept = () => new Set(BANK.filter(h => S.bank[h.id] && stRow(h)).map(h => h.id));
const pillOf = () => { const own = new Set(BANK.filter(stRow).map(h => h.id)), fit = loose => [...(S.pk ? [S.pk] : []), ...PKG_MATCH].find(k => { const p = PKGS.find(x => x.k === k), m = pkgMap(p); return (!OBSM || pkSched(p) === OBSC) && BANK.every(h => !!S.bank[h.id] === !!m[h.id] || (loose && own.has(h.id) && S.bank[h.id])); }) || "";
  return fit(false) || (SADD && stOwn() ? fit(true) : ""); };
const stAll = () => { if (!SADD || !stOwn()) return false; const f = stFree(); return f.every(d => STD.get(d.i) === d.e.id) && BANK.every(h => S.bank[h.id] || !stRow(h)); };
// A year's Holiday List is Custom where its days are not those of a package (Lief, chat 93): a holiday ticked or unticked by hand, or an event made a holiday in Events. The state's own days, ticked or not, leave it
// Default. Where no package fits the whole list, each year is read against the one that fits best.
// PTO-667 (Lief, 12/30/2026: New Year's Eve "is not listed on the Company Holiday list"): a holiday is listed in the year its date falls in, so New Year's Day 2028, observed on Dec 31, 2027, is on the 2027 list; under its own year only where that list is not shown
const legY = h => { const y = yearOf(h.i); return YEARS.includes(y) && YF.legal.has(y) ? y : yearOf(BANK_BY_ID[h.of].i); };
function listOwn(y) { const own = new Set(BANK.filter(stRow).map(h => h.id)), rows = BANK.filter(h => !own.has(h.id)), inY = h => legY(h) === y;
  if ([...OFFEV.keys()].some(i => yearOf(i) === y && !STD.has(i))) return true; if (pillOf()) return false;
  const d = PKG_MATCH.map(k => { const m = pkgMap(PKGS.find(x => x.k === k)); return rows.filter(h => !!S.bank[h.id] !== !!m[h.id]); }).sort((a, b) => a.length - b.length)[0]; return d.some(inY); }
// Ticking a row by hand can land on a state no package describes. Nothing is then shown as chosen,
// which is the truthful reading -- there is no "Custom" package to point at.
function syncPkg() { const k = pillOf(); if (k) S.pk = k; S.pkg = pkgOf();   // S.pk: the package last on. Two can give the same days (Federal and Bank, for a person who works Saturdays), and the one picked stays (PTO-706)
  for (const pk of PKGS) if ($("pk-" + pk.k)) $("pk-" + pk.k).checked = pk.k === k;
  for (const y of YEARS) if ($("hl-l" + y)) { const c = listOwn(y); foldSay($("hl-l" + y), `${y}<span class="ot"> Holidays</span>`, c); }
  $("stbox").title = ofBank() ? `Most banks stay open on ${ST_BY[S.st].name}\u2019s own days. Add single ones in the list below` : "Adds your state\u2019s own holidays. Clear it to take them out";
  $("stbox").classList.toggle("on", S.pkg === "st" || stAll());   // PTO-415 (Lief, chat 88): the state field stands where the state's pill stood and takes the chosen look while its schedule is on
}
// PTO-397 (Lief, chat 85): each pill is on or off. A click on a pill that is off turns it on (one at a time, as before); a click on
// the pill that is on turns it off, and off is None: no holiday ticked. None has no pill (PTO-392's pill and the All / None
// click-through of v2.0.g to v2.0.i are gone); it stays a row of packages.tsv.
function bankTake(m) { bankPlace(); stBank(); const own = stKept(); STNEW = new Set([...own].filter(id => !m[id])); Object.assign(S.bank, m); for (const id of own) S.bank[id] = true;   // PTO-418: STD and the state's holiday rows stay
  Object.assign(INBANK, S.bank); cycDrop(null); US_HID.clear(); US_CAL.clear(); offBuild(); prune(); renderSchedule(); baseChanged(); renderTree(); }
const pkgNone = () => { S.pk = "none"; bankTake(pkgMap(PKGS.find(x => x.k === "none"))); };
// PTO-185: the schedules. The state's own is taken by the state field under them (PTO-415; a pill named for the state until v2.0.r).
function drawPkg() { const st = ST_BY[S.st], si = $("usst-in"), fid = $("hpkg").contains(document.activeElement) ? document.activeElement.id : null;   // PTO-023 (A2): the focus survives the redraw
  $("hpkg").innerHTML = PKGS.filter(pk => pk.k !== "none").map(pk => `<input type="radio" name="hpkg" id="pk-${pk.k}" value="${pk.k}"><label for="pk-${pk.k}" title="Click again to turn it off (no holidays)">${esc(pk.name)}</label>`).join("");
  if (fid && $(fid)) $(fid).focus({ preventScroll: true });
  if (document.activeElement !== si) si.value = st ? st.name : "";
  syncPkg(); }
// PTO-293 (Lief, chat 63): the days a state's offices close that Federal does not, for the years shown, and the federal holidays they stay open on
// PTO-386 (Lief, chat 85): a state's own days as HTML, for any state (the list's preview), read with S.st set to it for the moment
function stHtml(code) { const keep = S.st; S.st = code; try { return stHtml0(ST_BY[code], stOwn()); } finally { S.st = keep; } }
function stHtml0(st, own) {
  if (!own) return `<div class="sn">The Federal days: nothing of its own.</div>`;
  const m = stMap(), f = pkgMap(PKGS[0]), rows = [];
  for (const d of stFree()) rows.push({ i: d.i, n: d.n });
  for (const h of BANK) if (m[h.id] && !f[h.id] && !FED11.includes(baseId(h))) rows.push({ i: h.i, n: stDays().find(d => d.i === h.i)?.n || bankLabel(h) });
  const ys = rows.map(r => ({ ...r, y: yearOf(r.i) })).filter(r => YF.legal.has(r.y) && YEARS.includes(r.y)).sort((a, b) => a.i - b.i);
  let lastY = null, html = "";
  for (const r of ys) { if (r.y !== lastY) { html += `<div class="sy">${r.y}</div>`;   /* PTO-232: the year line, one year shown or two */ lastY = r.y; } html += `<div class="sr"><span class="d">${monDay(r.i)}</span><span>${esc(r.n)}</span></div>`; }
  if (html && isBank()) html = `<div class="sn">Most banks stay open on these days, so Bank leaves them out. Add single ones in the holiday list.</div>` + html;   // PTO-729
  const c = META.closings[S.st], open = (c ? c.open : []).map(k => BANK.find(h => baseId(h) === k && !h.obs)?.name).filter(Boolean);
  if (open.length) html += `<div class="sn">${esc(st.name)}\u2019s own offices stay open on ${esc(andList(open))}; that takes nothing off your list.</div>`;   // PTO-444
  return html || `<div class="sn">No days of its own in the years shown.</div>`; }
// The state chosen, or none (""). PTO-444 (Lief, chat 93): a state adds its own days to what Company Holidays holds and takes none away; a change of state, or the x, takes out what it added.
// (Until v2.0.35 a state's whole schedule took the package's place: a plan kept with one, which no package describes, goes back to Federal.)
function stSet(code) { if (code === S.st) return; const old = pkgOf() === "st" && !pillOf(); STD.clear(); for (const id of STNEW) S.bank[id] = INBANK[id] = false; STNEW.clear(); STWH.clear(); SADD = false; S.st = code; skyPlace();
  if (old) { Object.assign(S.bank, PKG0()); Object.assign(INBANK, S.bank); US_HID.clear(); US_CAL.clear(); }
  cycDrop(null); offBuild(); prune(); renderSchedule(); baseChanged(); renderTree(); }
// after a plan is read: the rows its state ticked are its own rows that the package does not hold
function stRead() { SADD = !!S.st && stOwn(); const k = pillOf(), m = k ? pkgMap(PKGS.find(x => x.k === k)) : {}; STNEW = new Set([...stKept()].filter(id => !m[id])); }
// PTO-386 (Lief, chat 85): Country and State / Province are typed or clicked. The list under a field narrows to the entries that
// start with what is typed (all of them while the field holds its choice whole); Up and Down move through it; a click or Enter takes
// an entry (Enter the first shown when none is marked); Escape closes the list. Leaving the field puts back the choice it holds.
function combo(inp, list, items, cur, pick, prev = null, place = null) {
  let act = -1, hov = null;
  list.innerHTML = (prev ? `<div class="cprev" aria-live="polite"></div>` : "") + `<div class="copts"></div>`;
  const opts = list.querySelector(".copts"), pv = list.querySelector(".cprev");
  // PTO-386 (Lief, chat 85): beside the states, the days the state hovered or arrowed to would add (the chosen one while none is)
  const showPrev = () => { if (!pv) return; const os = opts.querySelectorAll(".copt"), a = opts.querySelector(".copt.act");   // Lief, chat 85: typing down to one state shows its days
    const v = hov || a?.dataset.v || (os.length === 1 ? os[0].dataset.v : "") || (inp.value === cur().name ? cur().v : "");
    pv.innerHTML = v ? prev(v) : ""; pv.hidden = !v; };
  const shown = () => { const t = inp.value.trim().toLowerCase(), all = !t || inp.value === cur().name;
    return items().filter(x => x.sep ? all : all || x.name.toLowerCase().startsWith(t) || (x.alt || "").toLowerCase() === t); };
  const draw = open => { const xs = open ? shown() : [], c = cur().v; let j = -1;
    opts.innerHTML = xs.map(x => x.sep ? `<div class="csep" role="separator"></div>` : `<div class="copt${!x.off && ++j === act ? " act" : ""}" role="option" data-v="${x.v}" aria-selected="${x.v === c}"${x.off ? ` aria-disabled="true"` : ""}>${esc(x.name)}</div>`).join("");
    list.hidden = !xs.length; inp.setAttribute("aria-expanded", String(!list.hidden)); showPrev(); if (place) place(); };
  const take = v => { const x = items().find(y => y.v === v); if (!x || x.off) return; act = -1; hov = null; draw(false); pick(x); inp.value = cur().name; };
  inp.addEventListener("focus", () => { if (inp._quiet) { inp._quiet = false; return; } act = -1; hov = null; draw(true); opts.scrollTop = 0; inp.select(); });
  inp.addEventListener("click", () => { if (list.hidden) { act = -1; draw(true); opts.scrollTop = 0; inp.select(); } });   // the field still has the focus after Escape: a click opens its list again
  inp.addEventListener("input", () => { act = -1; draw(true); opts.scrollTop = 0; });
  inp.addEventListener("blur", () => { act = -1; hov = null; draw(false); inp.value = cur().name; });
  inp.addEventListener("keydown", ev => { const os = [...opts.querySelectorAll(".copt:not([aria-disabled])")];
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); if (list.hidden) { draw(true); return; } hov = null; act = Math.max(0, Math.min(os.length - 1, act + (ev.key === "ArrowDown" ? 1 : -1))); draw(true); opts.querySelector(".copt.act")?.scrollIntoView({ block: "nearest" }); return; }
    if (ev.key === "Enter") { ev.preventDefault(); const c = cur(), o = os[act] || (c.v && inp.value === c.name ? { dataset: { v: c.v } } : os[0]); if (o) take(o.dataset.v); inp.blur(); return; }   // PTO-415: Enter on the field's own choice takes it again (the first entry until v2.0.r)
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); act = -1; hov = null; inp.value = cur().name; draw(false); } });   // PTO-415 (Lief, chat 88): Escape closes the list and keeps the choice; only the clear mark empties the field (Escape emptied it from v2.0.g)
  list.addEventListener("pointerdown", ev => ev.preventDefault());   // the field keeps the focus
  list.addEventListener("click", ev => { const o = ev.target.closest(".copt:not([aria-disabled])"); if (o) { take(o.dataset.v); inp.blur(); } });
  opts.addEventListener("mouseover", ev => { const v = ev.target.closest(".copt")?.dataset.v || null; if (v && v !== hov) { hov = v; showPrev(); } });
  list.addEventListener("mouseleave", () => { if (hov) { hov = null; showPrev(); } });
}
// The countries: the United States, Canada, a line, then the rest A to Z (countries.tsv). PTO-426 (Lief, chat 89): every country but the United
// States is listed grayed and cannot be taken until its holidays are in the tables (off).
let CTRY = "US";
const CTRYS = () => { const o = (META.countries || []).filter(c => c.code !== "CA").map(c => ({ v: c.code, name: c.name, off: 1 })).sort((a, b) => a.name.localeCompare(b.name));
  const ca = (META.countries || []).find(c => c.code === "CA"); return [{ v: "US", name: "United States" }, ...(ca ? [{ v: "CA", name: ca.name, off: 1 }] : []), { sep: 1 }, ...o]; };
// A state field fills in as the user types: the first state whose name starts with what is typed, the rest of it selected so
// the next letter replaces it. Two letters that start no name are read as a postal code (DC).
const stFind = t => { t = t.trim().toLowerCase(); return !t ? null : STATES.find(s => s.name.toLowerCase().startsWith(t)) || STATES.find(s => s.code.slice(3).toLowerCase() === t) || null; };
function stFill(inp, ev) { if (ev.inputType && ev.inputType.startsWith("delete")) return null; const t = inp.value, s = stFind(t); if (!s) return null;
  if (s.name.toLowerCase().startsWith(t.toLowerCase())) { inp.value = s.name; inp.setSelectionRange(t.length, s.name.length); } return s; }
// PTO-415 (Lief, chat 88): the state list is fixed, as the settings row's drops are, since the box scrolls and would cut it. The states stand
// under the field at its width, the preview beside them: right of them, or left where the window ends (.lf); above them on a phone.
function placeSt() { const l = $("st-list"); if (l.hidden) return; const r = $("usst-in").getBoundingClientRect(), nar = innerWidth < 700, w = Math.max(200, r.width), lf = !nar && r.left + w + 300 > innerWidth - 8;
  l.classList.toggle("lf", lf); l.style.setProperty("--lw", w + "px"); l.style.top = r.bottom + 6 + "px"; l.style.left = lf ? "auto" : Math.max(8, Math.min(r.left, innerWidth - (nar ? 308 : 0))) + "px"; l.style.right = lf ? document.documentElement.clientWidth - r.right + "px" : "auto"; }
function buildPkg() {
  const s = $("hpkg"), si = $("usst-in");
  s.addEventListener("change", ev => { const pk = PKGS.find(x => x.k === ev.target.value); if (pk) { S.pk = pk.k; bankTake(pkgMap(pk)); if (ofBank()) stSee(); } });
  // PTO-444 (Lief, chat 93): the state's own days, added when the state is picked (its whole schedule until v2.0.35)
  function stTake() { SADD = true; if (isBank()) { for (const d of stFree()) STWH.add(d.i); for (const h of BANK) if (stRow(h) && !S.bank[h.id]) STWH.add(h.i); renderSchedule(); return; }   // PTO-729: listed only; what was ticked by hand stays
    for (const d of stFree()) STD.set(d.i, d.e.id);
    for (const h of BANK) if (stRow(h)) { if (!S.bank[h.id]) STNEW.add(h.id); S.bank[h.id] = INBANK[h.id] = true; US_HID.delete(h.id); US_CAL.delete(h.id); } cycDrop(null); offBuild(); prune(); renderSchedule(); baseChanged(); renderTree(); }
  // PTO-397 (Lief, chat 85): a click on the pill that is on turns it off: None. A click on a chosen radio fires no change, so it is read here.
  s.addEventListener("click", ev => { const l = ev.target.closest("label"); if (!l) return; const r = $(l.htmlFor); if (!r || !r.checked) return;
    ev.preventDefault(); pkgNone(); });
  // PTO-386 (Lief, chat 85): the state is typed or clicked (combo); The clear mark empties it.
  // A state cleared while its schedule is chosen puts back what was held before (PTO-293); one changed by hand since loses the state's own days only (PTO-412).
  const stClear = () => stSet("");   // stSet puts back what was held before the state's schedule
  combo(si, $("st-list"), () => STATES.map(x => ({ v: x.code, name: x.name, alt: x.code.slice(3) })), () => S.st ? { v: S.st, name: ST_BY[S.st].name } : { v: "", name: "" }, x => stPick(x.v), v => `<div class="ct">${esc(ST_BY[v].name)}</div><div class="stlist">${stHtml(v)}</div>`, placeSt);
  $("strip").addEventListener("scroll", placeSt, { passive: true }); addEventListener("scroll", placeSt, { passive: true }); addEventListener("resize", placeSt);
  // PTO-386 (Lief, chat 85): a pick adds the state's days, and the year's holiday list opens under
  // Employer Holidays with the added rows tagged; it closes on the next click elsewhere
  function stPick(code) { stSet(code); if (!stOwn()) return; stTake(); stSee(); }
  $("usst-clr").addEventListener("click", ev => { si.value = ""; stClear(); if (!ev.detail) { si._quiet = true; si.focus(); } });   // PTO-415 (Lief, chat 88): the list stays closed; a press by keyboard keeps the focus in the field
  const ci = $("ctry"), cname = () => CTRYS().find(x => x.v === CTRY)?.name || "United States";
  combo(ci, $("ctry-list"), CTRYS, () => ({ v: CTRY, name: cname() }), x => { CTRY = x.v; const us = CTRY === "US"; if (!us && S.st) stClear();
    si.disabled = !us; $("stbox").classList.toggle("off", !us); });
  // PTO-291 (Lief, chat 63): Employer Holidays Reset, the Your Schedule Reset's look: Federal, no state, every row as Federal has it
  askReset("hdef", "Company Holidays", () => { si.value = ""; STD.clear(); CO.clear(); STNEW.clear(); STWH.clear(); SADD = false; S.st = ""; skyPlace(); S.pk = PKGS[0].k; bankPlace(); Object.assign(S.bank, PKG0()); Object.assign(INBANK, S.bank);
    cycDrop(null); US_HID.clear(); US_CAL.clear(); offBuild(); prune(); renderSchedule(); baseChanged(); renderTree(); });
  S.st = ""; S.pk = PKGS[0].k; Object.assign(S.bank, pkgMap(PKGS[0])); Object.assign(INBANK, S.bank);   // Federal is the default schedule; no state
}
// PTO-012: Your Schedule. Weekly shows one row. 9/80 shows two: the top row is always the week
// that holds today, the bottom row the week after, and the pattern repeats every two weeks.
// PTO-338: a pill is on while a row it filled in is in the list. (PTO-130's Custom pill and its blank row are gone: the entry row is not in the list.)
function mandNorm() { S.mand.k = MSETS.find(k => S.mand.list.some(r => r.t === k)) || null; }
function schedChanged() { mandNorm(); mandBuild(); const x = pkgNear(pkgMap, S.bank), ch = bankPlace(); if (ch) { bankFollow(x, S.bank, INBANK); cycDrop(null); } prune(); renderSchedule(); baseChanged(); if (ch) renderTree(); }
function schedDefault() { S.weekOff = DAYNAMES.map(d => META.defaults.weekOff.includes(d)); S.week2 = null; S.rot = null; schedChanged(); }
function pickSched(k) {
  // A rotation starts with tomorrow as the first day on; a first day on already chosen is kept from pill to pill.
  if (ROT[k]) { S.rot = { k, start: S.rot ? S.rot.start : TODAY_I + 1 }; schedChanged(); return; }
  S.rot = null;                                          // the weeks underneath are as they were left
  const now = weekPar(TODAY_I), cur = patFor(now).slice();
  if (k === "week") { const o = S.week2 && patFor(1 - now), off = w => w.filter(Boolean).length; S.weekOff = o && off(o) < off(cur) ? o.slice() : cur; S.week2 = null; }   // a 9/80 turned off leaves its full week, whichever week this is
  else if (!S.week2) { const other = cur.slice(); other[5] = true;      // 9/80: every other Friday off, starting next week
    if (now) { S.weekOff = other; S.week2 = cur; } else { S.weekOff = cur; S.week2 = other; } }
  schedChanged();
}
// PTO-012, PTO-338 (Lief, chat 76): the Teacher and Manufacturer pills. A press fills in that set's breaks from mandated.tsv,
// each row marked as the set's (t); the user then edits them. A press on a pill that is on takes its rows out again, after a
// second press to confirm where the user changed them (PTO-462). Rows the user typed, and rows turned to PTO, are not the pill's and stay.
const mandPreset = k => META.mandated.filter(m => m.set === k).map(m => ({ name: m.name, a: m.a, b: m.b, t: k }));
const MSETS = ["leave", "teacher", "manu"], MNAME = { leave: "Leave", teacher: "Teaching", manu: "Manufacturing" };
// PTO-477 (Lief, chat 97): Leave is the third of the one-of-three pills and works as the other two (his word, v2.0.59). Its set has no preset dates: on, the entry
// row is named Personal Leave and each break added there while it is on is Leave's (t: "leave"); it is on from the press, before any break is added (SXD.lv, in memory).
const mandOn = k => S.mand.list.some(r => r.t === k) || (k === "leave" && SXD.lv);
const mandSig = l => JSON.stringify(l.map(r => [r.a, r.b, r.name, !!r.w]).sort()), mandChanged = k => mandSig(S.mand.list.filter(r => r.t === k)) !== mandSig(mandPreset(k));   // PTO-462: the set is no longer the standard one
const disarmMand = () => { for (const k of MSETS) { const b = $("mp-" + k); if (!b.dataset.arm) continue; delete b.dataset.arm; b.removeAttribute("aria-label"); clearTimeout(b.t); } };
function mandClick(k, ev) {
  ev.stopPropagation();
  const b = $("mp-" + k), on = mandOn(k), armed = !!b.dataset.arm;
  disarmMand();
  // PTO-462 (Lief, chat 95): a set as it was filled in goes at once; one the user changed asks first (Leave: any break of its own)
  if (on && !armed && mandChanged(k)) { b.dataset.arm = 1; b.setAttribute("aria-label", `Confirm removing the ${MNAME[k]} breaks and your changes to them`); b.t = setTimeout(disarmMand, 6000); return; }
  // PTO-411 (Lief, chats 87 and 88): the pills are one of a kind. A press on another pill takes this set's rows out and keeps them as they
  // stand (S.mand.kept), so a press back brings the user's own dates; a confirmed clear forgets them.
  const kept = S.mand.kept, lvOff = () => { SXD.lv = false; if (SXD.name.trim() === LEAVE) SXD.name = ""; if (sxBlank()) SXD.open = false; };
  if (on) { S.mand.list = S.mand.list.filter(r => r.t !== k); if (k === "leave") lvOff(); }
  else { for (const o of MSETS) if (o !== k && S.mand.list.some(r => r.t === o)) kept[o] = S.mand.list.filter(r => r.t === o);
    lvOff(); S.mand.list = [...S.mand.list.filter(r => !r.t), ...(kept[k] || mandPreset(k))].slice(0, MAND_MAX);
    if (k === "leave" && !kept[k]) { Object.assign(SXD, { open: true, lv: true, name: SXD.name.trim() || LEAVE, w: false }); sxFocus = SXD.a ? "bo-b" : "bo-a"; } }   // it has no dates to fill in, so its entry opens (PTO-711)
  delete kept[k];
  schedChanged();
}
const MAND_MAX = 24;
// ---------- PTO-338 (Lief, chat 76): Blackout Dates (Special PTO, PTO-149, until v1.0.a) ----------
// One list, drawn by renderPre. A row is a break that is already set: its name, first day, last day, whether the user works, and an x.
// A row is a leave or a shutdown, or dates that are worked (S.mand.list, PTO-012, PTO-646). A run of pre-approved days (PRE, PTO-132; its
// name is PRENAME) is listed too, from a plan of v2.2.d or before; none can be added. PTO-711 (Lief, 12/31/2026: a second entry that "just sits there and waits
// isn't satisfying"): Add Blackout stands under the rows and opens a new entry in its place (SXD, in memory only); Enter or Add keeps it, its x or Escape drops it, and the button is back.
const SXD = { name: "", a: "", b: "", w: false, lv: false, open: false };
const SXNONE = { name: "", a: "", b: "", w: false, lv: false, open: false }, sxBlank = () => !SXD.a.trim() && !SXD.b.trim() && ["", LEAVE].includes(SXD.name.trim());
let sxFocus = "", sxKey = true;   // sxKey: the control to focus was pressed by the keyboard, so it shows its outline; after a mouse it does not
function renderMand() { for (const k of MSETS) $("mp-" + k).setAttribute("aria-pressed", mandOn(k)); }
const LEAVE = "Personal Leave";   // PTO-711 (Lief, 12/31/2026); "Leave" until v2.2.41, still the name on breaks saved then
const LOPEN = new Set();   // PTO-290: the Employer Holidays year folds open
function renderSchedule() {
  renderMand();
  const now = weekPar(TODAY_I), rot = S.rot, two = !!S.week2 || !!rot;
  // On a rotation the rows show the next two weeks of it, and a click moves the first day on. The gold
  // ring is the first day on that was chosen, or the first start of a cycle once that has left the rows.
  const sun0 = TODAY_I - dowOf(TODAY_I);
  let ring = null;
  if (rot) { if (rot.start >= sun0 && rot.start < sun0 + 14) ring = rot.start; else for (let i = sun0; i < sun0 + 14 && ring === null; i++) if (!rotAt(i)) ring = i; }
  // US week progression, matching the month grids' S M T W T F S header.
  // PTO-077 tracks making the week start follow the user's geography.
  [["week", now], ["week2", 1 - now]].forEach(([id, par], r) => {
    const el = $(id), pat = patFor(par); el.innerHTML = "";
    [0,1,2,3,4,5,6].forEach(d => {
      const b = document.createElement("button"); b.type = "button"; b.id = (r ? "wk2-" : "wk-") + d; b.textContent = DSH[d][0];   // PTO-590/591 (Lief, chat 113): one letter; the label keeps the name
      const i = sun0 + r * 7 + d, off = rot ? schedOff(i) : !!pat[d];
      b.setAttribute("aria-pressed", off);
      b.setAttribute("aria-label", `${two ? (r ? "Next week, " : "This week, ") : ""}${DSH[d]}: ${off ? "day off" : "workday"}${i === ring ? ", first day on" : ""}`);
      if (rot) { b.classList.toggle("first", i === ring); b.title = i === ring ? "First day on" : "Make this the first day on"; }
      b.addEventListener("click", () => { if (S.rot) S.rot.start = i; else pat[d] = !pat[d]; schedChanged(); });
      el.appendChild(b);
    });
  });
  // PTO-274 (Lief, chat 61): the second week shows only on a two-week schedule; nothing is held for it. Other Shifts opens when the
  // schedule in use becomes one of its own (a click there, a plan or a load), so the pill in use is in view; otherwise it stays as left.
  $("week2").hidden = !two;
  // PTO-388 (Lief, chat 84): Other Shifts is a drop now; it opens on a click only (it opened on a change of schedule from PTO-274)
  foldSay($("osh-l"), "Shifts", two);   // Lief, chat 93
  $("sp-980").setAttribute("aria-pressed", two && !rot);
  for (const k in ROT) $("sp-" + k).setAttribute("aria-pressed", !!rot && rot.k === k);
  $("swapwk").style.visibility = two && !rot ? "" : "hidden"; $("swapwk").inert = !two || !!rot;
  const lg = $("legal"); lg.innerHTML = ""; lg.classList.toggle("folds3", YEARS.filter(y => YF.legal.has(y)).length > 1);   // PTO-260: two years or more stand on one line
  let lastY = null, cur = null;
  // PTO-290 (Lief, chat 63): each year's list is a fold, as Other Shifts, closed until opened; it stays as left across redraws
  const head = y => { if (y !== lastY) { const f = document.createElement("details"), s = document.createElement("summary"), t = document.createElement("span");
    f.className = "fold lfold"; f.open = LOPEN.has(y); s.className = "divlab"; s.title = `The ${y} holidays you are off for. Open it to change single days`; t.className = "fs"; t.id = "hl-l" + y;   // PTO-291 (Lief, chat 63); PTO-403 (Lief, chat 87): Holiday List (Holidays until v2.0.o); Holidays again, [year] Holidays [status], from PTO-468 (Lief, chat 96)
    const dp = document.createElement("div"); dp.className = "drop";   // PTO-388 (Lief, chat 84): the rows drop under the Employer Holidays box
    s.append(t); f.append(s, dp); f.addEventListener("toggle", () => { if (f.open) { LOPEN.add(y); if (lg.classList.contains("folds3")) for (const o of lg.children) if (o !== f && o.open) o.open = false; } else LOPEN.delete(y); }); lg.appendChild(f); cur = dp; lastY = y; } };
  // PTO-190 (Lief, chat 40): an event made Official is listed here with the holidays, in date order. Unticking it steps it down
  // to On Planner with no PTO (On Calendar where a list has no On Planner), as unticking a holiday does, and the row goes.
  // PTO-185: the chosen state's days off are listed with them, unticked until taken; a tick makes that day a day off (STD). PTO-293: only once Add (or the state's segment) has added them
  const offs = [...[...OFFEV].map(([i, e]) => ({ i, e, on: true })), ...(SADD ? stFree() : []).filter(d => !OFFEV.has(d.i)).map(d => ({ i: d.i, e: d.e, on: false }))]
    .map(o => ({ ...o, n: (STD.has(o.i) || !o.on) && stDays().find(d => d.i === o.i)?.n || o.e.n }))
    .map(o => ({ ...o, y: Math.min(Math.max(yearOf(o.i), YEARS[0]), YEARS[YEARS.length - 1]) })).filter(o => YF.legal.has(o.y)).sort((a, b) => a.i - b.i);
  // PTO-386 (Lief, chat 85): while the state's schedule is chosen, the rows it added carry its postal code
  // PTO-413 (Lief, chat 87): while a state with days of its own is chosen, its days carry the code and an outline (.stday), ticked or not (the code only on ticked rows while its pill was on until v2.0.q)
  const tag = S.st && stOwn() ? `<b class="sttag" title="${esc(ST_BY[S.st].name)}'s own day">${S.st.slice(3)}</b>` : "", stm = tag ? stMap() : {}, fdm = tag ? pkgMap(PKGS[0]) : {}, stFi = new Set(tag ? stFree().map(d => d.i) : []);
  // PTO-729: under Bank a state day that is not ticked is gray, and its hover text says why (Lief, 01/02/2027: his words; a line over the first of them until v2.2.59)
  const wh = ofBank(), why = (l, n, i, on) => { if (!wh || on || isPast(i)) return; l.classList.add("stno"); l.title = `Banks in ${ST_BY[S.st].name} are open on ${n}. Click to add it anyway.`; l.querySelector("input").setAttribute("aria-description", l.title); };
  const putOff = o => { head(o.y); const l = document.createElement("label"), gone = isPast(o.i); l.className = "offev" + (gone ? " before" : "");
    const sd = tag && stFi.has(o.i) && (STD.has(o.i) || !o.on); if (sd) l.classList.add("stday");
    l.innerHTML = `<input type="checkbox" id="bk-e${o.e.id}-${o.i}"${o.on ? " checked" : ""}${gone ? " disabled" : ""}><span class="d">${monDay(o.i)}</span><span>${sd ? tag : ""}${esc(o.n)}</span>`;
    l.querySelector("input").addEventListener("change", () => { if (o.e.co) { CO.delete(o.i); offBuild(); baseChanged(); return; }   // PTO-212: a Company Holiday of Day Status goes
      if (!o.on) { cycDrop(o.e); STD.set(o.i, o.e.id); } else if (STD.get(o.i) === o.e.id) { cycDrop(o.e); STD.delete(o.i); } else setEv(o.e, NO_MAJOR.has(topOf(o.e.home)) ? T_ON : T_REM); treeDone(); });
    if (sd) why(l, o.n, o.i, o.on); cur.appendChild(l); };
  for (const h of BANK) {
    const y = legY(h); if (!YEARS.includes(y)) continue;   // lead-out holidays stay on, unlisted
    if (!YF.legal.has(y)) continue;   // PTO-106: only the years picked on the pills are listed; the rest stay as set
    while (offs.length && (offs[0].y < y || (offs[0].y === y && offs[0].i < h.i))) putOff(offs.shift());
    head(y);
    const l = document.createElement("label");
    const gone = isPast(h.i); if (gone) l.className = "before";   // PTO-020: listed, greyed and not for changing before the starting date
    if (yearOf(h.i) !== y) cur.parentNode.classList.add("yr");   // PTO-294: a date in the other year carries its year, and the fold's dates widen as the Events lists' do
    l.innerHTML = `<input type="checkbox" id="bk-${h.id}" ${S.bank[h.id] ? "checked" : ""}${gone ? " disabled" : ""}><span class="d">${monDay(h.i)}${yearOf(h.i) !== y ? ", " + yearOf(h.i) : ""}</span><span>${tag && stm[h.id] && !fdm[h.id] ? tag : ""}${esc(yearOf(h.i) < yearOf(BANK_BY_ID[h.of].i) ? bankLabel(h).replace(" (", ` ${yearOf(BANK_BY_ID[h.of].i)} (`) : bankLabel(h))}</span>`; if (tag && stm[h.id] && !fdm[h.id]) { l.classList.add("stday"); if (stRow(h)) why(l, bankLabel(h), h.i, S.bank[h.id]); }
    l.querySelector("input").addEventListener("change", ev => { S.bank[h.id] = INBANK[h.id] = ev.target.checked; if (ev.target.checked && ofBank() && stRow(h)) STNEW.add(h.id); cycDrop(null); if (ev.target.checked) { US_HID.delete(h.id); US_CAL.delete(h.id); } prune(); if (wh && stRow(h)) { renderSchedule(); $(ev.target.id)?.focus({ preventScroll: true }); } else syncPkg(); baseChanged(); renderTree(); });
    cur.appendChild(l);
  }
  while (offs.length) putOff(offs.shift());
  drawPkg(); syncPkg();
}

// ---------- PTO-106: year pills (Employer Holidays, PTO Maxxer) and the left-pane tabs ----------
// PTO-204 (Lief, chats 58 and 59): the year pills in Calendar View choose the years shown (YS), one or more; Specific Date turns
// them off and shows the start year. YS drives the calendar, every list and the figures. YF keeps one set per list (legal:
// Employer Holidays, sug: PTO Maxxer, Auto-plan, the header, PTO Days, PTO Requests, Personal Reminders and the plan tabs; sel:
// the Events lists and search), each a copy of YS. In memory only, not part of a scenario. Days picked in a year not shown are
// kept. The page test may widen YF to every year to read both at once.
const YS = new Set([YEAR]);
const homeY = () => Math.min(...YS);   // the year a reminder is in when Recurring is off
const persY = (m, d) => [...YS].sort().find(y => !isPast(dayIndex(y, m - 1, d))) ?? homeY();   // PTO-460: its next date shown
const YF = { legal: new Set([YEAR]), sug: new Set([YEAR]), sel: new Set([YEAR]) };

// PTO-460 (Lief, chat 95): Range, in the header, in place of the year pills, Today and Future Date of Calendar View. A range is this year, the next ones or a run of them, three
// at most. The choice is kept in this browser as steps from this year, so it moves with the calendar; a date to start on is
// the plan's (S.start). A range whose years the page does not hold is not listed.
const RNG_KEY = "pto-planner.range.v1", Y0 = () => Math.min(YLAST, Math.max(YEAR, dateOf(TODAY_I).getFullYear())), RSETS = [["This Year", 0, 0], ["Next Year", 1, 1], ["This Year + Next", 0, 1], ["Three Years", 0, 2]];
const rngYears = (a, b) => YEARS.filter(y => y >= Y0() + a && y <= Y0() + b), rngSays = (a, b) => { const p = Y0() + a, q = Y0() + b; return p === q ? `${p}` : `${p} – ${q}`; };   // "Today – Dec 2027" until PTO-731
const rngAt = () => ST !== null ? -1 : RSETS.findIndex(([, a, b]) => YS.size === b - a + 1 && Math.min(...YS) === Y0() + a && Math.max(...YS) === Y0() + b);
function rngKeep() { if (SHV) return; try { localStorage.setItem(RNG_KEY, JSON.stringify([Math.min(...YS) - Y0(), Math.max(...YS) - Y0()])); } catch (e) {} }
function rngLoad() { try { const [a, b] = JSON.parse(localStorage.getItem(RNG_KEY)); const l = a >= 0 && b >= a && b <= 2 ? rngYears(a, b) : []; if (l.length) return l; } catch (e) {} return [Y0()]; }
function paintYearPills() { const at = rngAt(); if (!$("rng-l").childElementCount) $("rng-l").innerHTML = RSETS.map(([n, a, b], k) => b > YLAST - Y0() ? "" : `<button type="button" role="radio" data-k="${k}">${n}<small>${rngSays(a, b)}</small></button>`).join("") + `<button type="button" role="radio" data-k="c" title="Any first and last day, from today on">Custom Range<small id="rng-c"></small></button>`;
  for (const b of $("rng-l").children) { const on = b.dataset.k === "c" ? ST !== null : +b.dataset.k === at; b.setAttribute("aria-checked", on); b.tabIndex = on || (at < 0 && b === $("rng-l").firstChild) ? 0 : -1; }
  const q = Math.max(...YS), cr = ST === null ? "" : `${idxShow(ST)} – ${EN !== null ? idxShow(EN) : "Dec " + q}`; $("rng-c").textContent = cr; $("rng-v").textContent = ST !== null ? cr : at >= 0 ? rngSays(RSETS[at][1], RSETS[at][2]) : [...YS].join(", "); $("rng-b").setAttribute("aria-label", "Year: " + $("rng-v").textContent); }
function rngPick(ys) { if (ST !== null) return startAsk(null, ys); if (!(ys.length === YS.size && ys.every(y => YS.has(y)))) { viewYears(ys); viewChanged(); } rngKeep(); rngShut(true); }
let CRNG = null;   // PTO-598: what stood before Custom Range was pressed in this window
const rngShut = back => { if ($("rng").hidden) return; CRNG = null; $("rng").hidden = true; $("rng-b").setAttribute("aria-expanded", "false"); startUnask(); if (back) $("rng-b").focus(); };
{ const B = $("rng-b"), M = $("rng"), L = $("rng-l");
  B.addEventListener("click", () => { if (!M.hidden) return rngShut(true); M.hidden = false; B.setAttribute("aria-expanded", "true"); pkOpen(); paintYearPills(); pkSync(); (L.querySelector('[aria-checked="true"]') || L.firstChild)?.focus({ preventScroll: true }); if (PK.on) pkAim("a"); });
  L.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.k === "c") {
      // PTO-598 (Lief, chat 114): a second click shuts the window and leaves the dates as they are; where the first click only opened the picker and no date was picked, as they were before it
      if (CRNG || ST !== null) { const c = CRNG; return c && ST !== null && S.start.d === c.d && S.start.e === c.e ? startAsk(null, c.ys) : rngShut(true); }
      { const ys = [...YS]; PK.a = PK.f = pkMin(); PK.b = Math.min(NDAYS, dayIndex(Y0() + 1, 0, 1)) - 1; PK.on = true; pkTo(pkMo(PK.a)); CRNG = { ys, d: isoOf(PK.a), e: isoOf(PK.b) }; pkSync(); pkTake(true); } return pkAim("a"); }   // Custom Range: this year, from today on (Lief, 12/27/2026; to the end of next year until v2.1.55)
    const [, p, q] = RSETS[+b.dataset.k]; rngPick(rngYears(p, q)); });
  M.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); return rngShut(true); } if ((ev.key !== "ArrowDown" && ev.key !== "ArrowUp") || !L.contains(ev.target)) return;
    const l = [...L.children], i = l.indexOf(document.activeElement); ev.preventDefault(); l[(i + (ev.key === "ArrowDown" ? 1 : l.length - 1)) % l.length].focus(); });
  M.addEventListener("focusout", ev => { if (ev.relatedTarget && !$("rbox").contains(ev.relatedTarget)) rngShut(); });   // Tab past its last field
  document.addEventListener("pointerdown", ev => { if (!$("rbox").contains(ev.target)) rngShut(); }); }
// The calendar shows the months of the years shown; the day before and the day after a year shown sit greyed at its ends,
// unless that day's own year is shown too.
function viewYears(ys) {
  YS.clear(); ys.forEach(y => YS.add(y)); for (const k in YF) { YF[k].clear(); ys.forEach(y => YF[k].add(y)); }
  const fl = showI(), over = new Map(MONTHS.map((M, x) => ["m" + x, M.start + M.len <= fl]));
  for (const el of $("year").children) if (el.dataset.y) el.hidden = !YS.has(+el.dataset.y) || !!over.get(el.id); else if (el.dataset.yb) el.hidden = !(YS.has(+el.dataset.yb) && YS.has(+el.dataset.yb - 1) && dayIndex(+el.dataset.yb, 0, 1) > fl);
  for (const [i, b] of GHOST) b.style.visibility = YS.has(yearOf(i)) ? "hidden" : "";
  paintYearPills(); rove();
}
// PTO-023 (A7, Lief, chat 83): the calendar is one Tab stop. The day that holds it is the last one focused while its year is shown,
// else the day selected, today or the first day shown. Arrows move a day or a week, Home and End to the month's first and last day,
// Page Up and Page Down a month; Enter and Space act as a click. Nothing on the page looks different.
let ROVE = null;
const dayLive = b => !!b && !b._ghost && !b.closest(".month").hidden && !isPast(+b.dataset.i);
function rove(b) {
  if (!dayLive(b)) b = dayLive(ROVE) ? ROVE : [selDay, TODAY_I].map(i => CELLS.get(i)).find(dayLive) || [...CELLS.values()].find(dayLive);
  if (ROVE && ROVE !== b) ROVE.tabIndex = -1; ROVE = b || null; if (ROVE) ROVE.tabIndex = 0; return ROVE;
}
$("year").addEventListener("focusin", ev => { const b = ev.target.closest("button[data-i]"); if (b && dayLive(b) && b !== ROVE) rove(b); });
$("year").addEventListener("keydown", ev => {
  const b = ev.target.closest("button[data-i]"); if (!b || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const i = +b.dataset.i, d = dateOf(i), len = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const t = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - 7, ArrowDown: i + 7, Home: i - d.getDate() + 1, End: i + len - d.getDate(),
    PageUp: i - new Date(d.getFullYear(), d.getMonth(), 0).getDate(), PageDown: i + len }[ev.key];
  if (t === undefined) return; ev.preventDefault();
  const c = CELLS.get(t); if (dayLive(c)) { rove(c); c.focus(); }
});
for (const id of ["skip-top", "skip-lp"]) $(id).addEventListener("click", ev => { ev.preventDefault();
  if (NARROW.matches) goPane("cal");   // phones: the calendar has its own pane
  if (TLON) return $("tl-view").focus({ preventScroll: true });
  const c = rove(); if (c) { c.focus({ preventScroll: true }); see(c, { block: "center" }); } });
// PTO-306 (Lief, chat 66): the calendar opens on January 1 of the first year shown, or on the starting date, and moves
// there when Calendar View changes. PTO-691 (Lief, 12/31/2026: "The day to start should be whatever today is"): today is selected then, a gray day at the end of a year too;
// where today is not on the calendar (another year, or a range that starts later) no day is, and Day Details waits for one.
const homeDay = () => Math.max(floorI(), startIdx(`${Math.min(...YS)}-01-01`));
const openDay = () => !outR(TODAY_I) && [CELLS, GHOST].some(m => { const b = m.get(TODAY_I); return b && !b.closest(".month").hidden; }) ? TODAY_I : null;
function viewChanged() {
  selDay = openDay();
  PGL.clear(); KEEP.clear(); renderStart(); renderSchedule(); renderTree(); ptoChanged(); scnMulti(); calTop();
}
// PTO-114: below 901px each tab is a pane of the sideways row .desk, and the calendar is the pane .main. A day or a month is brought into
// view by scrolling its own pane up or down; the native scrollIntoView would also slide the row to that pane. From 901px it is the native call.
const NARROW = matchMedia("(max-width: 900px)");
let TLON = false;   // PTO-048 (Lief, chat 91): the Timeline stands in the calendar's place (setView)
const MO = { on: false, n: 3, fit: false, top: null, w: 0 }; const moOn = () => MO.on && !TLON && !YRON;   // PTO-312 (Lief, chat 103): Month is the span
let YRON = false; const YR = { y: null, f: null, q: 0, top: null, want: false };   // PTO-341 (Lief, chat 94): Year stands in the calendar's place (setYr)
let CAL_OK = false, CAL_ON = false, CAL_MP = null; const calMany = () => CAL_OK && SCN.on.size > 1 && !TLON && !YRON;   // PTO-592 (Lief, chat 113): several plans on the calendar; CAL_OK once the plans are read
function see(el, o = {}) {
  if (YRON && el && $("year").contains(el)) return;   // PTO-341: the whole year is on screen already
  if (TLON && el && $("year").contains(el)) { if (el.dataset.i) { TL.go = +el.dataset.i; tlSync(); } else TL.top = 0; return; }   // a day asked for shows on the Timeline
  if (!el) return; const sc = NARROW.matches && el.closest(".main, .sugscroll, .pane");   /* PTO-558: the cards scroll in #sugscroll */ if (!sc) return el.scrollIntoView(o);
  const r = el.getBoundingClientRect(), b = sc.getBoundingClientRect(), pad = parseFloat(getComputedStyle(sc).paddingTop) || 0;
  let dy;
  if (o.block === "center") dy = r.top - b.top - (sc.clientHeight - r.height) / 2;
  else if (o.block === "nearest") { if (r.top >= b.top && r.bottom <= b.bottom) return; dy = r.top < b.top ? r.top - b.top : r.bottom - b.bottom; }
  else dy = r.top - b.top - pad;
  sc.scrollTo({ top: sc.scrollTop + dy, behavior: o.behavior || "auto" });
}
const moFirst = () => $("year").querySelector(".month:not([hidden])"), moToday = () => CELLS.get(TODAY_I)?.closest(".month:not([hidden])") || moFirst();   // PTO-731: the months gone by stand over today's, so the calendar opens on today's
const atHome = () => ST === null && !TLON && !YRON && Math.abs(moToday().getBoundingClientRect().top - document.querySelector(".main").getBoundingClientRect().top) < 80;   // the calendar stands where it opened: a change of mode, which lays it out anew, keeps it there
const calTop = () => { if (ST !== null) return startShow(); const m = moToday(); if (m === moFirst() && NARROW.matches && !YRON && !TLON) document.querySelector(".main").scrollTo({ top: 0 }); else see(m, { block: "start" }); };   // PTO-273: no year heading since v0.8.j
// One group of panels at a time on wide screens (the CSS reads data-tab; below 901px it ignores it).
// A group's main panel opens the first time its tab is shown, so a tab never opens on a closed title.
// Each tab keeps its own place in the pane.
// PTO-114: below 901px the tabs are panes of the sideways row .desk, in the order PANES (Calendar is a tab there alone). A tap on a
// tab slides the row to its pane; a swipe that settles on a pane selects its tab. From 901px Calendar is hidden and the pane shows one group.
const PANES = ["max", "cal", "events"];   // PTO-388 (Lief, chat 84): Planner, Calendar, Events (Advanced last until PTO-466)
let goPane = () => {};
{ const LEFT = $("lpane"), TABS = [...$("ltabs").querySelectorAll("[role=tab]")], FIRST = {}, top = {}, DESK = document.querySelector(".desk");
  let aim = null, aimT = 0, raf = 0;
  const at = t => LEFT.querySelector(`.pane[data-p="${t}"]`) || LEFT;   // from 901px the tab's pane scrolls, under the tabs' own box (PTO-626)
  const setTab = (t, focus) => {
    if (t === "cal" && !NARROW.matches) t = "max";   // a wide window has no Calendar pane
    const from = LEFT.dataset.tab; if (from === t) return;
    top[from] = at(from).scrollTop; LEFT.dataset.tab = t;
    TABS.forEach(b => { const on = b.dataset.t === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    if (FIRST[t]) { $(FIRST[t]).open = true; delete FIRST[t]; }
    pfShut(); pcalShut(); pfTab(); fixTops(); if (!NARROW.matches) at(t).scrollTop = top[t] || 0;   // on a phone each pane keeps its own place
  };
  const slide = (t, smooth) => { const x = PANES.indexOf(t); if (x < 0 || Math.abs(DESK.scrollLeft - x * DESK.clientWidth) < 2) return;
    aim = t; clearTimeout(aimT); aimT = setTimeout(() => { aim = null; }, 900);
    DESK.scrollTo({ left: x * DESK.clientWidth, behavior: smooth ? "smooth" : "auto" }); };
  const pick = (t, focus) => { setTab(t, focus); if (NARROW.matches) slide(t, true); };
  goPane = (t, now) => { setTab(t); if (NARROW.matches) slide(t, !now); };
  DESK.addEventListener("scroll", () => { if (!NARROW.matches) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
    if (!NARROW.matches) return; const t = PANES[Math.round(DESK.scrollLeft / DESK.clientWidth)];
    if (aim) { if (t === aim) aim = null; return; }
    if (t) setTab(t); }); }, { passive: true });
  // From narrow to wide, Calendar gives way to the page's first tab (PTO-388). On both events: Chrome sends no "change" where a script has read NARROW.matches after the new width and before
  // its own report, as the resize handlers here do when the page is in a frame that its host widens (the preview's side panel to full screen; Lief, 12/30/2026: Planner and Events both showed)
  const fit = () => { if (NARROW.matches) slide(LEFT.dataset.tab, false); else if (LEFT.dataset.tab === "cal") setTab("max"); };
  addEventListener("resize", fit); NARROW.addEventListener("change", fit);
  const shown = () => TABS.filter(b => getComputedStyle(b).display !== "none");
  TABS.forEach(b => {
    b.addEventListener("click", () => { if (b.dataset.t === "max" && LEFT.dataset.tab === "max") return pfTog(); pfShut(); pick(b.dataset.t); });   // PTO-647: the selected Planner tab opens its filters
    b.addEventListener("keydown", ev => { if (ev.key === "ArrowDown" && b.dataset.t === "max" && LEFT.dataset.tab === "max") { ev.preventDefault(); if ($("pflt").hidden) pfTog(); $("pflt").querySelector("button").focus(); return; } const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (!d) return;
      ev.preventDefault(); const v = shown(), x = v.indexOf(b); pick(v[(x + d + v.length) % v.length].dataset.t, true); });
  });
}

// PTO-267 (Lief, chat 58): no right pane. Day details is a panel of the Events tab. PTO-296: Plans and PTO Requests are the menu's Save and Export windows.
// A click on the calendar does not switch tabs; a search result or a row of the Events lists opens Day details beside it.
// PTO-676 (Lief, 12/30/2026: "a reset button is needed in the Day Details section to change it back to the defaults for that day"): every event of the open day goes back to the state the page
// loads it with, a US holiday to the set chosen in Company Holidays. An event of several dates is one event, so all its dates go back. PTO stays,
// an event's too, which is then the user's own day; so do reminders and Blackout. Clear, in the right-click menu, is for those.
const ddOff = i => at(i).filter(e => e.pers ? false : e instanceof Ent ? EVS.has(e.id) : e.edge ? US_HID.has(e.edge) : !!e.bank && BANK.some(x => x.of === BANK_BY_ID[e.bank].of && (!!S.bank[x.id] !== !!INBANK[x.id] || US_HID.has(x.id) || US_CAL.has(x.id))));
function ddDefPaint() { const b = $("dd-def"); b.hidden = selDay === null; const l = selDay === null ? [] : ddOff(selDay); b.disabled = !l.length; if (b.disabled && b.dataset.arm) disarmSugClr();
  b.title = l.length ? `Puts ${l.length === 1 ? "one event" : l.length + " events"} of this day back to default, on every date. PTO stays` : "Every event of this day is at its default"; }
function ddReset(i) { const ids = new Set(); let bank = false;
  for (const e of ddOff(i)) { if (e instanceof Ent) { ids.add(e.id); setEv(e, e.t0); } else if (e.edge) { US_HID.delete(e.edge); bank = true; }
    else for (const x of BANK) if (x.of === BANK_BY_ID[e.bank].of) { ids.add("b" + x.id); S.bank[x.id] = !!INBANK[x.id]; US_HID.delete(x.id); US_CAL.delete(x.id); bank = true; } }
  for (const [k, h] of HOLD) if (h.k === "e" && ids.has(h.id)) HOLD.set(k, { k: "h", a: h.a });
  if (bank) { cycDrop(null); bankSync(); } DDO = null; treeDone(); }
const showDetail = () => { $("p-detail").open = true; };
// PTO-482 (Lief, chat 97): Day details steps a day back or forward. The day is the calendar's selected day, brought into view there, or under the
// Timeline's reading line; nothing is taken or given back. It stops at the first and last day the calendar draws.
const ddOk = i => CELLS.has(i) && YS.has(yearOf(i)) && i >= showI() && !outR(i);
function ddPaint() { const i = selDay; $("dd-prev").disabled = i === null || !ddOk(i - 1); $("dd-next").disabled = i === null || !ddOk(i + 1); $("dd-prev").hidden = $("dd-next").hidden = i === null; }
function ddStep(d) { if (selDay === null || !ddOk(selDay + d)) return; selDay += d; refreshYear(); renderDetail(); renderSum(); if (YRON) yrSync(); see(CELLS.get(selDay), { block: "nearest", behavior: "smooth" }); }
for (const [id, d] of [["dd-prev", -1], ["dd-next", 1]]) $(id).addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); ddStep(d); });   // inside the summary: no fold

askReset("dd-def", "this day's events", () => { ddReset(selDay); if ($("dd-def").disabled) $("detail").closest("details").querySelector("summary").focus({ preventScroll: true }); });

// ---------- Show on calendar (PTO-177, Lief, chat 38). A category or subcategory row opens and closes on a click and never
// changes a state; while open it carries Reset. The events under it are listed in the Days in your selection style, and a click
// on one steps that event: Off (faint), On calendar (regular), Major (bold), Off. A federal holiday steps shown and Off.
// The first row, Days in your selection, lists everything shown. The year pills filter every list and the count in the title.
const byLeaf = (a, b) => /^More\b/.test(leafName(a)) - /^More\b/.test(leafName(b)) || leafName(a).localeCompare(leafName(b));   // a "More ..." subcategory closes its list
const ALL_LEAVES = new Set(TOP.flatMap(t => LEAVES_OF(t.id)));
// PTO-322: category names went to Title Case (chat 72); a plan saved before then names its leaves in the old case.
const LEAF_CI = new Map([...ALL_LEAVES].map(p => [p.toLowerCase(), p])), leafCI = p => typeof p === "string" ? LEAF_CI.get(p.toLowerCase()) : undefined;
const idOf = key => "cat-" + key.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
const evsOf = leaves => leaves.length === 1 ? EV_OF.get(leaves[0]) || [] : [...new Set(leaves.flatMap(p => EV_OF.get(p) || []))];
function resetEvs(evs) { for (const e of evs) EVS.delete(e.id); }
const treeDone = () => { offBuild(); evSync(); renderTree(); ptoChanged(); scnKeep(); };   // ptoChanged: a step to or from Major can add or clear a PTO day
const SEL_PAGE = 100, US_HOL = "US Holidays", PGL = new Map(), KEEP = new Set();   // KEEP: rows stepped Off in Days in your selection stay, faint, until it closes
const keyOf = e => e instanceof Ent ? "e" + e.id : e.bank ? "b" + e.bank : e.edge ? "x" + e.edge : null;
const inYears = k => YF.sel.has(Math.min(Math.max(yearOf(k - OFF), YEARS[0]), YEARS[YEARS.length - 1]));   // a day outside the window counts with its nearest year
// PTO-384 (Lief, chat 82): New Year's Eve before the window (the lead-in) is off the catalog entirely, every list and the count; it stays on the calendar and in Day details.
function rowsOf(test) { const rows = []; for (let k = 0; k < BYDAY.length; k++) if (inYears(k)) for (const e of BYDAY[k]) if (!e.pers && e.edge !== "in" && e.sd === undefined && test(e)) rows.push([k - OFF, e]); return rows; }
const usRow = e => (e.bank && (bankShown(e.bank) || US_HID.has(e.bank))) || !!e.edge;   // a holiday stepped Off stays listed, faint
// The count in the title: everything shown in the years the pills have on.
const VC = document.createElement("span"); VC.id = "vis-count";   // PTO-180: the count sits at the right of the Current List row, which renderTree rebuilds
function selRows() { const rows = rowsOf(visible); VC.textContent = rows.length.toLocaleString(); VC.title = rows.length.toLocaleString() + " shown on the calendar in the years selected"; return rows; }
// PTO-178 (Lief, chat 39, after testing v0.7.32): a row's title only opens and closes it. An open row carries one pill at the
// right that reads the row's state -- Default, All, None, Custom -- and a click steps to the next. A change by hand under the
// row makes it Custom; stepping away from Custom keeps those selections, and the Custom step brings them back.
// all: { on: everything under the row is on, noAll: no All step, run(on)}; null leaves Default (and Custom) only.
// sc: what the row covers -- { evs, bank: the US Holidays too, def: the Default tooltip }.
const CYC = new Map();   // row key -> { mode: what the pill set, snap: the Custom selections it left, ids, bank }. In memory only
let BULK = false, LASTROW = null, CUR = null, CURD = null;   // CURD: the day CUR was marked on (PTO-181)   // LASTROW: the row last clicked keeps an outline, a breadcrumb back. CUR: the item row that is marked; a click on it steps it
// A change by hand ends what a pill set on every row that covers it: those rows read Custom (or whatever they now hold).
const cycDrop = e => { for (const [k, c] of CYC) if (e ? c.ids.has(e.id) : c.bank) CYC.delete(k); };
const isCustom = sc => sc.evs.some(e => EVS.has(e.id)) || (!!sc.bank && (US_HID.size > 0 || US_CAL.size > 0 || BANK.some(h => !!S.bank[h.id] !== !!INBANK[h.id])));
const takeSnap = () => ({ ev: new Map(EVS), bank: { ...S.bank }, uh: new Set(US_HID), uc: new Set(US_CAL),
  he: [...HOLD].filter(x => x[1].k === "e").map(([i, h]) => [i, h.id]) });
function putSnap(sc, s) { const ids = new Set();
  for (const e of sc.evs) { ids.add(e.id); s.ev.has(e.id) ? EVS.set(e.id, s.ev.get(e.id)) : EVS.delete(e.id); }
  // An event that is On Planner again takes back the PTO day its promotion held (or its card, given back from the centre).
  const back = ok => { for (const [i, id] of s.he) if (ok(id) && majLive(id) && isWork(i)) put(i, { k: "e", id }); };
  back(id => ids.has(id));
  if (sc.bank) { for (const h of BANK) S.bank[h.id] = !!s.bank[h.id]; US_HID.clear(); for (const k of s.uh) US_HID.add(k); US_CAL.clear(); for (const k of s.uc) US_CAL.add(k); bankSync();
    back(id => typeof id === "string"); } }
function catRow(level, key, label, color, lit, onReset, all, sc) {
  const r = document.createElement("div"), open = OPEN.has(key); r.className = `node l${level}${lit ? "" : " s-off"}${LASTROW === key ? " last" : ""}`; if (color) r.style.setProperty("--c", `var(${color})`);
  const c = CYC.get(key), mode = c ? c.mode : !isCustom(sc) ? "Default" : all && all.rem ? "Reminder" : all && !all.noAll && all.on && all.eq !== false ? "All" : !lit ? "None" : "Custom";
  const steps = ["Default", ...(!all ? [] : all.noAll ? ["None"] : ["All", ...(all.toRem ? ["Reminder"] : []), "None"]), ...(mode === "Custom" || (c && c.snap) ? ["Custom"] : [])], next = steps[(steps.indexOf(mode) + 1) % steps.length], nm = esc(label);
  const tip = `${mode === "Default" ? "As it loads" : mode === "All" ? "Everything on the calendar" : mode === "Reminder" ? "Every date is a Reminder" : mode === "None" ? "Nothing on the calendar" : "Your own selections"}. Click for ${next}: `
    + (next === "All" ? `everything under ${nm} on the calendar` : next === "Reminder" ? `every date under ${nm} a Reminder` : next === "None" ? `everything under ${nm} off the calendar` : next === "Default" ? (sc.def || `everything under ${nm} back as it loads`) : `your own selections under ${nm} again`);
  r.innerHTML = `<button type="button" class="st" id="${level === 0 ? "cat-" + key : idOf(key)}" aria-expanded="${open}" title="${open ? "Click to close" : "Click to list what it holds"}">${level === 0 ? `<span class="sw"></span>` : ""}<span class="nm">${esc(label)}</span></button>`
    + (open || sc.always ? `<button type="button" class="clr" data-act="${mode}" title="${tip}">${mode}</button>` : "");
  // One row open per level (Lief, chat 38): opening a row closes its siblings and everything under them.
  r.querySelector(".st").addEventListener("click", () => { LASTROW = key; const par = k => k.includes("/") ? k.slice(0, k.lastIndexOf("/")) : "";
    const shut = k => { for (const o of [...OPEN]) if (o === k || o.startsWith(k + "/")) { OPEN.delete(o); PGL.delete(o); if (o === "sel") KEEP.clear(); } };
    if (open) shut(key); else { for (const o of [...OPEN]) if (par(o) === par(key)) shut(o); OPEN.add(key); }
    renderTree(); see(document.getElementById(r.querySelector(".st").id), { block: "nearest" }); });
  if (open || sc.always) r.querySelector(".clr").addEventListener("click", () => { LASTROW = key; CUR = null;   // a pill step also clears the marked row's chip
    const ids = new Set(sc.evs.map(e => e.id)), snap = mode === "Custom" ? takeSnap() : c && c.snap;
    // Rows that share an event with this one (a parent, a subcategory, Popular Calendar Days, Current List) lose what their pill set.
    for (const [k, o] of [...CYC]) if (k !== key && ((sc.bank && o.bank) || [...o.ids].some(id => ids.has(id)))) CYC.delete(k);
    CYC.set(key, { mode: next, snap, ids, bank: !!sc.bank });
    BULK = true;
    try { if (next === "Default") onReset(); else if (next === "Custom") { putSnap(sc, snap); treeDone(); } else { next === "Reminder" ? all.toRem() : all.run(next === "All"); treeDone(); } }
    finally { BULK = false; } });
  return r;
}
const ST_WORD = (t, e) => t === 1 ? "Holiday" : t === T_REM ? e && evHeld(e) ? "PTO Day" : "Reminder" : t === T_ON ? "On Calendar" : "Off";   // PTO-633: the states, his words of 12/30/2026 (PTO-376, chat 80; Planner and Important until v2.2.z)
const stTip = steps => `Click to step: ${steps}`;
const setEv = (e, v) => { if (!BULK) cycDrop(e); if (STD.size) stDrop(e.id); v === e.t0 ? EVS.delete(e.id) : EVS.set(e.id, v); };   // a change by hand: see cycDrop

// Lief, chat 38: stepping an event to Major requests PTO on each of its dates that is a workday; leaving Major (a step, None,
// Reset) lets those days go. PTO on such a day is the event's Maxxer Day (HOLD, k "e"); rules D2 and E1 to E7 in docs/pto-rules.md.
const DAYS_OF = new Map();
// PTO-139 (Lief, chat 40): a US holiday stepped to On Planner in Events asks for its day too. Its holder id is "b" + the holiday id.
const majLive = id => typeof id === "string" ? !!BANK_BY_ID[id.slice(1)] && bankState(id.slice(1)) === 2 : BY_ID.get(id)?.tier === T_REM;
const bankDay = id => { for (let k = 0; k < BYDAY.length; k++) if (BYDAY[k].some(e => e.bank === id)) return k - OFF; return null; };
BYDAY.forEach((day, k) => { for (const e of day) if (e instanceof Ent) { if (!DAYS_OF.has(e.id)) DAYS_OF.set(e.id, []); DAYS_OF.get(e.id).push(k - OFF); } });
// days(i): which of the event's dates may take PTO -- the years the Events pills show, or the one day open in Day details.
// PTO-190: OFFEV follows the events that are Official. A day that becomes a paid day off drops its PTO (prune); PTO placed by hand
// there comes back when the event leaves Official. quiet: a plan is being read, nothing to keep or draw.
const firstDays = id => (DAYS_OF.get(id) || []).filter((d, x, a) => !a.includes(d - 1));
const STIN = new Set();
function offBuild(quiet) { const was = new Set(OFFEV.keys()); OFFEV.clear();
  for (const [id, v] of EVS) if (v === T_OFFICIAL) for (const i of firstDays(id)) if (!OFFEV.has(i)) OFFEV.set(i, BY_ID.get(id));
  for (const [i, id] of STD) { const d = stDays().find(x => x.i === i && x.e.id === id); if (d && !OFFEV.has(i)) OFFEV.set(i, d.e); else if (!d) STD.delete(i); }   // PTO-185: the state's days that are ticked
  // PTO-707 (Lief, 12/31/2026): a state's day that no event of the catalog stands on is an entry of the calendar itself while it is ticked, so it has its name there, on its card and in Day details
  for (const e of STIN) { const day = at(e.sd), k = day.indexOf(e); if (k >= 0) day.splice(k, 1); } STIN.clear();
  for (const e of OFFEV.values()) if (e.sd !== undefined) { at(e.sd).unshift(e); STIN.add(e); }
  for (const i of CO) if (!OFFEV.has(i)) OFFEV.set(i, coEv(i));   // PTO-212: the user's own Company Holidays
  if (quiet) { OFFKEPT.clear(); return; }
  // E4: a Hand or chevron day that becomes a paid day off comes back as a Hand day when the event leaves Official.
  let ch = was.size !== OFFEV.size; for (const i of OFFEV.keys()) if (!was.has(i)) { ch = true; const h = HOLD.get(i); if (h && h.k !== "e" && h.k !== "r") OFFKEPT.set(i, { k: "h" }); }
  if (!ch) return;
  prune();
  for (const [i, h] of [...OFFKEPT]) if (!OFFEV.has(i)) { OFFKEPT.delete(i); if (isWork(i) && !PTO.has(i)) put(i, h); }
  renderSchedule(); }
// E1, D2: an event stepped to On Planner, or a reminder whose day is taken, makes that workday its Maxxer Day, whatever was there.
function anchorTake(i, k, id) { if (!inRange(i) || isPast(i) || !isWork(i)) return false; const h = HOLD.get(i); put(i, { k, id, a: !!(h && h.a) }); return true; }
// E5: an On Planner event (or US holiday) with a workday in the window and no PTO on any of its workdays. It reads On Calendar.
// PTO-255 (Lief, chats 56 and 57): only the workdays count, so Christmas Eve and New Year's Eve follow the Employer Holidays items that make them days off.
const liveDays = id => (typeof id === "string" ? [bankDay(id.slice(1))] : DAYS_OF.get(id) || []).filter(i => i !== null && inRange(i) && !isPast(i));
const evAtRest = id => { const d = liveDays(id).filter(isWork); return d.length > 0 && d.every(i => !PTO.has(i)); };
const dispTier = e => e.tier ?? T_ON;
const evHeld = e => { const id = e instanceof Ent ? e.id : e.bank ? "b" + e.bank : null; return id !== null && liveDays(id).some(i => PTO.has(i)); };   // PTO-633: PTO is used on a day of it
// The steps (PTO-190, PTO-633): Off, On Calendar, Reminder, PTO Day, Holiday, Off. An observance month stops at On Calendar (Lief, chat 41).
// PTO-376 (Lief, chat 80): on a day that is already a holiday (a US holiday that is on, or another event at Holiday), an event steps
// Off, On Calendar, Reminder, Off: no PTO Day, no Holiday. The day is the one open in Day details, which is also the marked row's day in a list.
const holHeld = (i, e) => i !== null && (!!bankAt(i) || (OFFEV.has(i) && OFFEV.get(i).id !== e.id));
// PTO-382: the day is the row's own in the Event Catalog, the open day in Day details.
const STEPS = "Off, On Calendar, Reminder, PTO Day, Holiday", stepsOf = (e, at = selDay) => NO_MAJOR.has(topOf(e.home)) ? "Off, On Calendar" : holHeld(at, e) ? "Off, On Calendar, Reminder" : STEPS;
function stepEv(e, days, at = selDay) { const t = e.tier, rem = !NO_MAJOR.has(topOf(e.home)), major = rem && !holHeld(at, e);
  if (t === T_REM && major && evAtRest(e.id)) { let n = 0; for (const i of DAYS_OF.get(e.id) || []) if (days(i) && anchorTake(i, "e", e.id)) n++; if (n) return T_REM; }   // E5: with no PTO it reads Reminder; the next step takes its days
  const v = t >= T_OFF ? T_ON : t === T_ON && rem ? T_REM : t === T_REM && major ? T_OFFICIAL : T_OFF;
  setEv(e, v); return v; }
// E4: an event that is no longer On Planner lets its PTO days go.
function evSync() { let n = 0; for (const [i, h] of [...HOLD]) if (h.k === "e" && !majLive(h.id)) { n++; unput(i); } return n; }
// K5 (Lief, chat 38): when the PTO day of an On Planner event is clicked away on the calendar, or cleared by Reset or a PTO
// Requests card, and the event holds no other day, it steps down to On Calendar. Not from its card's centre (A3): that releases
// the day and nothing else.
let TREE_DIRTY = false;
// PTO-633: it is a Reminder again, so what the user chose is not lost with a click or a Reset.
function evLost() { TREE_DIRTY = true; }
// K2 to K6: one PTO day clicked away. K6: an Auto-tagged day takes the tag off the rest of its break (a break changed by hand is
// the user's). K3 and K6 need nothing here: holdSync settles what the card still holds, and a reminder's card goes with its day.
function unclick(i) { PART.delete(i); if (!PTO.has(i)) return; const h = HOLD.get(i);
  if (autoTag(i)) { const [a, b] = streakAround(i); for (let k = a; k <= b; k++) untag(k); }
  unput(i);
  if (h && h.k === "e") evLost(h.id); }
// All puts what is Off on the calendar and leaves the rest as they are; None takes everything off.
// eq (PTO-243): the row holds what its All step sets, every event as it loads or, where it loads Off, On Calendar; a change by hand that
// leaves everything on but differs from that reads Custom (pto-rules section 0, rule 2).
const allOf = evs => ({ on: evs.length > 0 && evs.every(e => e.tier < T_OFF), eq: evs.every(e => e.tier === (e.t0 < T_OFF ? e.t0 : T_ON)), run: on => { for (const e of evs) if (on ? e.tier >= T_OFF : e.tier < T_OFF) setEv(e, on ? T_ON : T_OFF); },
  // PTO-633 (Lief, 12/30/2026): the whole group as Reminders, for dates of one's own faith or country; an event that is a Holiday stays one. Not for Observance Months, which stop at On Calendar
  ...(evs.length && !evs.some(e => NO_MAJOR.has(topOf(e.home))) ? { rem: evs.every(e => e.tier <= T_REM), toRem: () => { for (const e of evs) if (e.tier > T_REM) setEv(e, T_REM); } } : {}) });
// PTO-186, PTO-189 (Lief, chat 40): one line a row, date then name, no dot, no category, no month headings; and what is on the
// calendar comes first, above a thin rule. TOPSET holds that first group as it stood when the list was opened, so a row does not
// jump when its state changes (ux-invariants 4); it is rebuilt the next time the list opens. Current List ("sel") is all on.
const TOPSET = new Map();
function topFirst(key, rows) { if (key === "sel") return [rows, 0];
  if (!TOPSET.has(key)) TOPSET.set(key, new Set(rows.filter(r => (visible(r[1]) ? r[1].tier ?? T_ON : T_OFF) < T_OFF).map(r => keyOf(r[1]))));
  const top = TOPSET.get(key), a = rows.filter(r => top.has(keyOf(r[1]))), b = rows.filter(r => !top.has(keyOf(r[1])));
  return [a.concat(b), a.length && b.length ? a.length : 0]; }
// PTO-185 (Lief, chat 53): stf, the State and local list: a filter by state (over the list, and for all of it, from v2.2.40). The field fills in
// as he types and Enter takes the state; each state taken is a pill, and a click on it lets it go.
const stBar = () => `<div class="stf"><input type="text" id="stf-in" placeholder="Filter by state" aria-label="Filter by state: type a state and press Enter" ${NOFILL} spellcheck="false">${STATES.filter(s => SF.has(s.k)).map(s => `<button type="button" class="stp" data-st="${s.k}" aria-pressed="true" title="Stop filtering by ${esc(s.name)}">${esc(s.name)} \u00d7</button>`).join("")}</div>`;
function evList(el, level, key, rows0, empty, stf) {
  const box = document.createElement("div"); box.className = `sel-list in-tree l${level}`; box.dataset.key = key;
  let [rows, cut] = topFirst(key, rows0), html = "", x = 0; const lim = PGL.get(key) || SEL_PAGE;
  if (stf) { const top = TOPSET.get(key); if (SF.size) rows = rows.filter(r => r[1].sts.some(k => SF.has(k))); cut = rows.filter(r => top.has(keyOf(r[1]))).length; html = stBar(); }   // PTO-709: the field is over the whole list and filters all of it
  for (const [i, e] of rows.slice(0, lim)) {
    const t = visible(e) ? dispTier(e) : T_OFF;
    if (cut && x++ === cut) { html += `<hr class="cut">`; }
    // PTO-382 (Lief, chat 80): a row as a Day details row: the icon in a slot of its own before the text, the state pill, the
    // new-tab mark right of it; a click anywhere on the row steps it (the mark opens its page) and moves the calendar to the day.
    const cur = selDay === i && CUR === keyOf(e), ic = iconFor(e), l = linkOf(e), steps = e instanceof Ent ? stepsOf(e, i) : STEPS;
    // PTO-382 (Lief, chat 81): the date without its year (chat 82: no color dot); the hover text is the row's tags only (place, source, solemn).
    const tg = [e.plF || placeOf(e), e.src && e.src.tag, e.solemn ? "Solemn day" : ""].filter(Boolean).join(" \u00b7 ");
    html += `<div class="row t${t}${cur ? " cur" : ""}" data-i="${i}" data-k="${keyOf(e)}"${tg ? ` title="${esc(tg)}"` : ""}><span class="ic">${ic ? svgIcon(ic) : ""}</span><span class="dt">${monDay(i)}</span><span class="en">${esc(e.n)}</span>${solTag(e)}${srcOnly(e)}<button type="button" class="stw" title="${stTip(steps)}">${ST_WORD(t, e)}</button>${l ? extLink(l, e.n) : `<span class="ext"></span>`}</div>`;
  }
  if (stf && SF.size && !rows.length) html += `<p class="note">No days for the states selected, in the years selected.</p>`;
  else if (!rows.length) html += `<p class="note">${empty || "Nothing in the years selected."}</p>`;
  if (rows.length > lim) html += `<button type="button" class="more-btn">Show ${Math.min(SEL_PAGE, rows.length - lim)} more of ${(rows.length - lim).toLocaleString()}</button>`;
  box.innerHTML = html; el.appendChild(box);
}
function stepKey(k, at) { if (k[0] !== "e") cycDrop(null);
  if (k[0] === "e") return stepEv(BY_ID.get(+k.slice(1)), i => inYears(i + OFF), at) >= T_OFF;
  const id = k.slice(1); if (k[0] === "x") { US_HID.has(id) ? US_HID.delete(id) : US_HID.add(id); return US_HID.has(id); }
  // Off, On Calendar, Reminder, PTO Day (these three: a federal holiday on its own date only), Holiday, Off, as an event steps (PTO-190).
  // The observed alternate goes with its holiday.
  const h = BANK_BY_ID[id], grp = BANK.filter(x => x.of === h.of), st = bankState(id), fed = PKG0();
  if (st === 2 && evAtRest("b" + id)) { const i = bankDay(id); if (i !== null && inYears(i + OFF) && anchorTake(i, "e", "b" + id)) { bankSync(); return false; } }   // E5: with no PTO it reads Reminder; the next step takes its days
  if (st === 1) for (const x of grp) { S.bank[x.id] = false; US_HID.add(x.id); US_CAL.delete(x.id); }
  else if (st === 4 && !h.obs && FED11.includes(h.id.replace(/\d+$/, ""))) { US_HID.delete(id); US_CAL.add(id); }   // On Calendar: labelled, a workday, no PTO
  else if (st === T_ON) US_CAL.delete(id);   // a Reminder, as an event (PTO-633)
  else for (const x of grp) { US_HID.delete(x.id); US_CAL.delete(x.id); if (x.id === id || fed[x.id]) S.bank[x.id] = true; }
  bankSync(); return bankState(id) === 4;
}
function PKG0() { return pkgMap(PKGS[0]); }   // Federal, the set the page loads with
function bankSync() { prune(); renderSchedule(); syncPkg(); }   // Employer Holidays follows a change made in Events
const usReset = () => { const inOff = US_HID.has("in"); US_HID.clear(); if (inOff) US_HID.add("in"); US_CAL.clear();   // PTO-384: the lead-in is not US Holidays', its pill leaves it
  for (const h of BANK) S.bank[h.id] = !!INBANK[h.id]; bankSync(); };   // back to the set made in Inputs (Lief, chat 39)
const usNone = () => { US_CAL.clear(); for (const h of BANK) { S.bank[h.id] = false; US_HID.add(h.id); } bankSync(); };   // PTO-384: not the lead-in
// PTO-388 (Lief, chat 84): the settings row. Its boxes do not fold. Other Shifts and each year's holidays drop under their box, one at a
// time, fixed so the box's scrolling does not cut them: placeDrops() sets each box's --dt, --dl, --dw and --dh. Escape or a click
// outside the submenu closes the open one; a sideways scroll of the row or a resize places it again.
function placeDrops() {   // PTO-395 (Lief, chat 87): a drop hangs from its box's foot, 1px wider each side, inside one blue outline with it
  let tabPath = null;
  for (const b of $("strip").children) { const r = b.getBoundingClientRect(), t = r.bottom - 1;
  b.style.setProperty("--dt", t + "px"); b.style.setProperty("--dl", r.left - 1 + "px"); b.style.setProperty("--dw", r.width + 2 + "px"); b.style.setProperty("--dh", Math.max(160, innerHeight - t - 16) + "px");
  const o = b.querySelector(".folds3 > details[open] > summary"); if (o) { const q = o.getBoundingClientRect(), v = getComputedStyle(b), p = parseFloat(v.getPropertyValue("--tabx")) || 0, d = o.parentNode.querySelector(".drop")?.getBoundingClientRect(), foot = d && Math.abs(q.bottom + 10 - r.bottom) < 4;
    // PTO-449: the gap of the line over the drop, under its label's tab; none while the box is scrolled and the tab is not at its foot. PTO-455 (Lief, chat 94): the gap is the tab's width and the two
    // curved joins' (6px each side), measured from the drop's own left edge; --lb is from the label's foot to the line's foot, where the joins end (2px off and 4px over until v2.0.40)
    // A tab within 16px of the drop's edge (Carryover at the left, Hours at the right) is drawn flush with it: its side runs straight down into the drop's edge, with no curve (a hook there until v2.0.41)
    const dl = d ? d.left : r.left - 1, dr = d ? d.right : r.right + 1, tl = q.left - p, tr = q.right + p, fl = foot && tl - dl < 16, fr = foot && dr - tr < 16, gl = fl ? dl : tl - 6, gr = fr ? dr : tr + 6;
    b.style.setProperty("--tx", gl - dl + "px"); b.style.setProperty("--tw", foot ? gr - gl + "px" : "0px"); b.classList.toggle("tabft", !!foot); b.classList.toggle("tabfl", fl); b.classList.toggle("tabfr", fr);
    if (foot) { tabPath = { d, q, tl: fl ? dl : tl, tr: fr ? dr : tr, fl, fr }; } } }
  tabDraw(tabPath); }
// PTO-455 (Lief, chat 94): the open tab, its two joins and the line over the drop are one stroke of one SVG path, fixed over the page, so nothing has to meet at the joins.
// Until v2.0.42 they were three pieces (the label's border, the drop's top line, two quarter rings) placed from fractional positions: they met at 100% zoom and drifted apart
// by a pixel or two at other display scales. Its points are rounded to the screen's own pixels. A tab within 16px of the drop's edge is flush with it: no join on that side.
function tabDraw(t) { let g = $("tabo"); if (!g) { g = document.createElementNS("http://www.w3.org/2000/svg", "svg"); g.id = "tabo"; g.setAttribute("aria-hidden", "true"); document.body.appendChild(g); }
  if (!t) { g.style.display = "none"; return; } const k = devicePixelRatio || 1, px = v => Math.round(v * k) / k, R = 8, r = 6, { d, q } = t;
  const x0 = px(d.left), x1 = px(d.right), y0 = px(d.top + 1), xl = px(t.tl + 1), xr = px(t.tr - 1), yt = px(q.top - 6), top = yt - 2;
  const L = t.fl ? `M${xl} ${y0 + 1}` : `M${x0} ${y0}H${xl - R}A${R} ${R} 0 0 0 ${xl} ${y0 - R}`, Rt = t.fr ? `V${y0 + 1}` : `V${y0 - R}A${R} ${R} 0 0 0 ${xr + R} ${y0}H${x1}`;
  g.style.cssText = `display:block;left:${x0}px;top:${top}px;width:${x1 - x0}px;height:${y0 + 2 - top}px`; g.setAttribute("viewBox", `${x0} ${top} ${x1 - x0} ${y0 + 2 - top}`);
  g.innerHTML = `<path d="${L}V${yt + r}A${r} ${r} 0 0 1 ${xl + r} ${yt}H${xr - r}A${r} ${r} 0 0 1 ${xr} ${yt + r}${Rt}"/>`; }
{ const ST_ = $("strip"), openDrops = () => [...ST_.querySelectorAll(".oshift[open], .lfold[open]")];
  for (const sm of ST_.querySelectorAll(":scope > .panel > summary")) sm.addEventListener("click", ev => ev.preventDefault());
  ST_.addEventListener("toggle", ev => { const d = ev.target; if (!d.matches?.(".oshift, .lfold")) return; if (d.open) for (const o of openDrops()) if (o !== d) o.open = false; placeDrops(); }, true);   // a close too: the tab's outline goes
  // PTO-641 (Lief, 12/28/2026): a press anywhere but in the submenu closes it, its own box too (work in the box kept it open from PTO-391, PTO-399 until v2.1.87). What was typed is taken first; a press on another submenu's label leaves the swap to the toggle above
  document.addEventListener("pointerdown", ev => { if (ev.target.closest?.("#ricpop, #nmpop")) return; for (const o of openDrops()) { if (o.contains(ev.target) || o.closest(".panel").contains(ev.target.closest?.(".oshift > summary, .lfold > summary"))) continue; if (o.contains(document.activeElement)) document.activeElement.blur(); o.open = false; LOPEN.clear(); } });   // LOPEN at once: a redraw by the same press may come before the toggle
  document.addEventListener("keydown", ev => { if (ev.key !== "Escape") return; const o = openDrops(); if (!o.length) return; for (const d of o) { d.open = false; d.querySelector("summary").focus(); } });
  ST_.addEventListener("scroll", placeDrops, { passive: true, capture: true });   // a box's own scroll too
  addEventListener("resize", () => { placeDrops(); foldFit(); }); placeDrops(); }
// The fixed header of the Events tab: each piece sticks just under the one above it.
// The search bar is first, then the Event Catalog's title and the lists' head (tree-fix) when it is open (PTO-327).
function fixTops() { let top = 0;   // the tabs sit above the pane that scrolls: on a phone since PTO-114, everywhere since PTO-626
  for (const n of [document.querySelector('.pane > .search[data-g="events"]'), document.querySelector("#p-cats > summary"), $("tree-fix")]) { if (!n || !n.offsetHeight) continue; n.style.top = top + "px"; top += n.offsetHeight; }
  // An open category row, and the open subcategory under it, hold their place below the divider while their list scrolls, so
  // they cannot read as members of Current List (Lief, chat 38). One row per level is open, so at most three stack.
  for (const lv of [0, 1, 2]) { const n = document.querySelector(`#tree .node.open.l${lv}`); if (!n) continue; n.style.top = top + "px"; top += n.offsetHeight; } }
addEventListener("resize", fixTops); $("p-cats").addEventListener("toggle", fixTops);
// PTO-295 (Lief, chat 63): Contact & Privacy and About (PTO-326) open from the menu as windows (row 39): the close mark, Escape
// or a click outside closes them.
{ const win = id => { const w = $(id); w.querySelector(".win-x").addEventListener("click", () => w.close());
    w.addEventListener("click", ev => { if (ev.target === w) w.close(); }); w.addEventListener("close", () => $("menu-b").focus()); return w; };
  const menu = (id, w, after) => $(id).addEventListener("click", () => { $("menu").hidden = true; $("menu-b").setAttribute("aria-expanded", "false"); w.showModal(); after?.(); });
  menu("menu-exp", win("expwin"));   // PTO-296 (Lief, chat 63)
  // PTO-113 (Lief, chat 65): Save as, Open and Print open the system's own dialogs; Export opens its window
  const shut = () => { $("menu").hidden = true; $("menu-b").setAttribute("aria-expanded", "false"); };
  $("menu-save").addEventListener("click", () => { shut(); diskSave(); });
  $("menu-open").addEventListener("click", () => { shut(); $("disk-file").value = ""; $("disk-file").click(); });
  $("menu-tip").addEventListener("click", ev => { shut(); window.open(ev.currentTarget.dataset.href, "_blank", "noopener,noreferrer"); });   // PTO-045 (Lief, chat 79): Ko-fi in a new tab; nothing is sent from the page
  for (const id of ["menu-blog", "menu-faq", "menu-about", "menu-priv"]) $(id).addEventListener("click", ev => { const u = ev.currentTarget.dataset.href; if (window.self === window.top) location.href = u; else { shut(); window.open(u, "_blank", "noopener,noreferrer"); } });   /* PTO-561 (Lief, chat 107): leaving in the same tab, the menu stays open until the page goes, so the calendar under it does not flash its outline */
  addEventListener("pageshow", e => { if (e.persisted && !$("menu").hidden) shut(); });   // and is shut when Back shows this page from the browser's cache   // PTO-507 (Lief, chat 101): the Blog in the same tab (the plans are in localStorage after every change, Back returns); inside a frame (the artifact) it cannot, so a new tab
  // PTO-543 (Lief, chats 106 and 109): Print opens its entries under it, in the list (row 42, .msub): HR Request, Detailed Plan, the calendar at four spans
  $("menu-print").addEventListener("click", () => { const sub = $("menu-print-s"), on = sub.hidden; sub.hidden = !on; $("menu-print").setAttribute("aria-expanded", String(on)); if (on) sub.querySelector("button").focus(); });
  for (const b of $("menu-print-s").querySelectorAll("button")) b.addEventListener("click", () => { shut(); const s = b.dataset.span; if (s) { PRN.span = +s; openReq("cal"); } else openReq(b.dataset.k); });
  { const w = $("openwin"); w.querySelector(".win-x").addEventListener("click", () => w.close());   // PTO-604: Open's question and messages (in the Compare window until v2.1.44)
    w.addEventListener("click", ev => { if (ev.target === w) w.close(); }); w.addEventListener("close", () => $("menu-b").focus()); }
  menu("menu-rall", win("rallwin"), () => { scnKeep(); const l = SCN.list.map((L, k) => L.data ? scnName(k) : "").filter(Boolean), st = stayNote();
    $("rall-what").textContent = CMP ? "Reset all settings for all calendars to their defaults. This clears PTO days, holidays, events, reminders, Blackout dates, names and the dates shown." : `Everything${!BASIC && calNow() ? ` in ${calNow()}` : ""} goes back to its default: PTO days, settings, holidays, events, reminders, Blackout dates${!BASIC && SCN.list[SCN.cur].name ? ", its name" : ""} and the dates shown.`;
    $("rall-in").textContent = [CMP && l.length ? `In use now: ${l.join(", ")}.` : (CMP ? l.length : SCN.list[SCN.cur].data || SCN.list[SCN.cur].name) ? "" : "Nothing has been changed yet.", st && st + "."].filter(Boolean).join(" "); $("rall-in").parentNode.hidden = !$("rall-in").textContent; });
  $("rall-no").addEventListener("click", () => $("rallwin").close()); $("rall-ok").addEventListener("click", () => { $("rallwin").close(); CMP ? scnResetAll() : planReset(); });
}
function renderTree() {
  for (const k of [...TOPSET.keys()]) if (!OPEN.has(k)) TOPSET.delete(k);   // a closed list regroups when it opens again
  const el = $("tree"), fx = $("tree-top"); el.innerHTML = ""; fx.innerHTML = "";
  // An open row and everything under it sit in one .sec box: the row sticks only while that box is on screen.
  const add = (par, key, row) => { if (!OPEN.has(key)) { par.appendChild(row); return null; } const sec = document.createElement("div"); sec.className = "sec"; row.classList.add("open"); sec.appendChild(row); par.appendChild(sec); return sec; };
  const leafRows = (par, level, p, label, color, key = p) => { const evs = EV_OF.get(p) || [];
    const sec = add(par, key, catRow(level, key, label, color, evs.some(e => e.tier < T_OFF), () => { resetEvs(evs); treeDone(); }, allOf(evs), { evs }));
    if (sec) evList(sec, level, key, rowsOf(e => e instanceof Ent && e.ps.includes(p)), null, META.placeLists.includes(p)); };
  const shown = selRows();
  // PTO-180 (Lief, chat 39): this row stands in for the panel header -- title, pill (always shown) and the count, spaced evenly; no dot.
  const selRow = catRow(0, "sel", `${shown.length.toLocaleString()} ${shown.length === 1 ? "Event" : "Events"}`, "--ink", shown.length > 0, () => { EVS.clear(); LEAF.clear(); KEEP.clear(); usReset(); treeDone(); },
    { on: true, noAll: true, run: () => { KEEP.clear(); for (const e of BY_ID.values()) if (e.tier < T_OFF) setEv(e, T_OFF); usNone(); } }, { evs: [...BY_ID.values()], bank: true, always: true });   // no All: it would put every event on
  selRow.classList.add("sel-row"); selRow.querySelector(".sw")?.remove(); selRow.querySelector(".st").title = "The events shown on the calendar in the years selected. " + selRow.querySelector(".st").title; fx.appendChild(selRow);   // the title is the count, "70 Events", a pill the size of the 2027 pill above it (Lief, chat 41)
  if (OPEN.has("sel")) evList(el, 0, "sel", KEEP.size ? rowsOf(e => visible(e) || KEEP.has(keyOf(e))) : shown, "Nothing is on the calendar in the years selected. Open a category below and click a day to add it.");
  { const hr = document.createElement("div"); hr.className = "tree-rule"; fx.appendChild(hr); }   // Current List is a summary of the rows below, not one of them
  const us = rowsOf(usRow);
  let sec = add(el, "us-hol", catRow(0, "us-hol", US_HOL, TOPC.bank, us.some(r => visible(r[1])), () => { usReset(); treeDone(); },
    { on: false, noAll: true, run: usNone }, { evs: [], bank: true, def: "the US Holidays back to the set made in Company Holidays" }));   // no All: it would change Employer Holidays (PTO-178)
  if (sec) evList(sec, 0, "us-hol", us);
  sec = add(el, "popular", catRow(0, "popular", "Popular Calendar Days", "--c-common", POP.some(e => e.tier < T_OFF), () => { resetEvs(POP); treeDone(); }, allOf(POP), { evs: POP }));
  if (sec) evList(sec, 0, "popular", rowsOf(e => e instanceof Ent && e.t0 < T_OFF));
  for (const t of TOP) {
    const node = TREE[t.id]; if (!node) continue;
    const lv = LEAVES_OF(t.id);
    if (lv.length === 1) { leafRows(el, 0, lv[0], t.name, t.c, t.id); continue; }   // one list: the row opens straight onto its days
    const evs = evsOf(lv);
    const top = add(el, t.id, catRow(0, t.id, t.name, t.c, evs.some(e => e.tier < T_OFF), () => { resetEvs(evs); treeDone(); }, allOf(evs), { evs }));
    if (!top) continue;
    for (const p of [...node.leaves].sort(byLeaf)) leafRows(top, 1, p, leafName(p), null);
    for (const s of Object.keys(node.subs).sort((a, b) => a.localeCompare(b))) {
      const key = t.id + "/" + s, sl = node.subs[s], se = evsOf(sl);
      const sub = add(top, key, catRow(1, key, s, null, se.some(e => e.tier < T_OFF), () => { resetEvs(se); treeDone(); }, allOf(se), { evs: se }));
      if (sub) for (const p of [...sl].sort(byLeaf)) leafRows(sub, 2, p, leafName(p), null);
    }
  }
  fixTops();
}
// The first click on a day in any list marks it, brings it into view on the calendar and shows Day details; a click on the
// marked row steps it (Lief, chat 38).
$("tree").addEventListener("click", ev => {
  const box = ev.target.closest(".sel-list"); if (!box) return;
  if (ev.target.closest(".more-btn")) { PGL.set(box.dataset.key, (PGL.get(box.dataset.key) || SEL_PAGE) + SEL_PAGE); renderTree(); return; }
  const sp = ev.target.closest(".stp"); if (sp) { SF.delete(+sp.dataset.st); PGL.delete(box.dataset.key); renderTree(); return; }
  // PTO-382 (Lief, chat 80; was PTO-181's first click to show the day): a click on a row steps it and brings the calendar to its day;
  // Day details is not opened and the pane does not move. The new-tab mark opens its page and does not step.
  const b = ev.target.closest(".row[data-k]"); if (!b || ev.target.closest("a")) return;
  const i = +b.dataset.i, k = b.dataset.k, off = stepKey(k, i); if (box.dataset.key === "sel") off ? KEEP.add(k) : KEEP.delete(k);
  treeDone(); see(CELLS.get(i), { block: "center", behavior: "smooth" });
});

// PTO-185: the filter field. The list is redrawn when a state is taken, so the field is found again and keeps the focus.
$("tree").addEventListener("input", ev => { if (ev.target.id === "stf-in") stFill(ev.target, ev); });
$("tree").addEventListener("keydown", ev => { if (ev.target.id !== "stf-in" || ev.key !== "Enter") return; const f = stFind(ev.target.value); if (!f) return;
  SF.add(f.k); PGL.delete(ev.target.closest(".sel-list").dataset.key); renderTree(); $("stf-in")?.focus(); });

// ---------- personal dates (saved with the plan). One per month/day; yearly by default, or one chosen year. ----------
const PERS = []; let persSeq = 0;
// The stored modes (PTO-061): "off" the first year only, "rec" every year, <y> that later year only. Since PTO-204 the pill
// toggles Recurring on and off; off is the year shown (oneMode below).
const MODES = ["off", "rec", ...YEARS.slice(1)];
// PTO-204 (Lief, chat 58): the pill no longer asks for a year. Off, the reminder is in the year that was shown when it was made
// or last switched off; on, it is in every year. The stored modes are unchanged, so a saved plan reads as before.
const oneMode = y => y === YEAR ? "off" : y, modeYear = m => m === "off" ? YEAR : m;
const modeAria = m => m === "rec" ? "Recurring, every year" : `Recurring off, this reminder is in ${modeYear(m)} only`;
const persShown = p => p.mode === "rec" || YF.sug.has(modeYear(p.mode));
const occur = p => (p.mode === "rec" ? YEARS : p.mode === "off" ? [YEAR] : [p.mode]).map(y => dayIndex(y, p.m - 1, Math.min(p.d, new Date(y, p.m, 0).getDate())));
function place(p) { p.ev = occur(p).map(i => { const e = { n: p.name, path: "personal", top: "personal", p: 1, src: { tag: "" }, pers: p.id };
  const day = at(i); let k = 0; while (k < day.length && day[k].bank) k++; day.splice(k, 0, e); return [i, e]; }); }
function unplace(p) { for (const [i, e] of p.ev) { const day = at(i); day.splice(day.indexOf(e), 1); } p.ev = []; }
// Typing: digits become mm/dd as you go ("312" → 03/12, "1/5" → 01/05); backspace removes the slash too.
// mm/dd/yy as it is typed: digits only, the slashes put in for the typist. The caret stays where the typist put
// it (it used to jump to the end on every keystroke, so an edit in the middle landed on the year), and in a full
// field a digit typed in the middle replaces the one after the caret instead of being refused (Lief, chat 30).
function maskMDY(raw, deleting) { let d = raw.replace(/\D/g, ""); if (d.length >= 8) d = d.slice(0, 4) + d.slice(6, 8); d = d.slice(0, 6); const n = d.length;
  return d.slice(0, 2) + (n > 2 || (!deleting && n === 2) ? "/" : "") + d.slice(2, 4) + (n > 4 || (!deleting && n === 4) ? "/" : "") + d.slice(4); }
function maskOn(el) {
  el.addEventListener("beforeinput", ev => {
    if (ev.inputType !== "insertText" || !/^\d$/.test(ev.data || "") || el.selectionStart !== el.selectionEnd) return;
    if (el.value.replace(/\D/g, "").length < 6) return;
    let p = el.selectionStart; if (el.value[p] === "/") p++;
    if (p >= el.value.length) ev.preventDefault(); else el.setSelectionRange(p, p + 1);   // overwrite the next digit
  });
  el.addEventListener("input", ev => {
    const del = (ev.inputType || "").startsWith("delete"), at = el.selectionStart ?? el.value.length, before = el.value.slice(0, at).replace(/\D/g, "").length;
    const v = maskMDY(el.value, del); if (v !== el.value) el.value = v;
    let p = 0, seen = 0; while (p < v.length && seen < before) { if (/\d/.test(v[p])) seen++; p++; }
    if (!del && v[p] === "/") p++;   // step over the slash just passed
    try { el.setSelectionRange(p, p); } catch (e) {}
  });
}
// PTO-091: a reminder can become a PTO day. The control acts on every occurrence the reminder
// resolves to (the pill already says which years those are), skipping any that is not a workday --
// a weekend, a regular day off, a Federal holiday or a past day. If none is workable it is disabled
// rather than silently doing nothing. Clicking an active control removes those days again.
const persDays = p => p.ev.map(([i]) => i);
const persWork = p => persDays(p).filter(isWork);
const persOn = p => { const w = persWork(p); return w.length > 0 && w.every(i => PTO.has(i)); };   // D2: PTO on its workday is its own day
// PTO-097: Clear has something to do when either pill is off its resting state.
// A reminder's PTO days, and any bridge taken from its own card, live and die with the anchor
// (Lief, chat 10). Cards are keyed per OCCURRENCE -- "p:<id>:<day>" -- so a recurring reminder has
// one card per year; this drops what every one of them holds.
function persLet(p, i) { if (PTO.has(i)) unput(i); }   // E8: a reminder that leaves a day releases its own PTO day; the rest of the break stays (D6)
// E8: a reminder removed, by its x in Personal Reminders or on its PTO Maxxer card (A8, PTO-210).
function persDrop(p) { for (const [i] of p.ev) persLet(p, i); unplace(p); PERS.splice(PERS.indexOf(p), 1); ptoChanged(); filtersChanged(); }
function persPtoBtn(p) {
  const occ = persDays(p), w = persWork(p), on = persOn(p);
  let tip;
  if (!w.length) tip = occ.every(i => !inRange(i) || isPast(i)) ? "Outside the dates shown, or already past"
    : occ.some(wrkAt) ? "Blackout has you working that day, with no PTO"
    : "Not a workday: a weekend, a regular day off or a Federal holiday";
  else { tip = (on ? "Remove " : "Create ") + plural(w.length, "PTO day") + ": " + w.map(dy).join(", ")
    + (w.length < occ.length ? " (its other dates aren't workdays)" : "");
    const yrs = [...new Set(w.map(pyOf))].filter(y => { const b = balance()[y], nw = on ? [] : w.filter(i => pyOf(i) === y && !PTO.has(i)); return !!b && netWith(b, sumOf(nw, addCost), byDay(b, y, nw, addCost)) < 0; });
    if (yrs.length) tip += `. Over your ${yrs.map(pyName).join(" and ")} balance`; }
  return `<button type="button" class="ptoadd${on ? " on" : ""}" data-id="${p.id}"${w.length ? "" : " disabled"} aria-pressed="${on}" title="${esc(tip)}" aria-label="${esc(tip)}">PTO</button>`;
}
// PTO-633: the Reminders of Events are in the list too, one row each, read as a reminder is: { id, m, d, name, e, ev: its dates in the years shown }. They repeat by themselves, so they have no Recurring
const PERS_EV = 40;
function persEvs() { const by = new Map(); for (const y of YF.sug) for (const r of evRems(Math.max(dayIndex(y, 0, 1), floorI(), MINI), Math.min(dayIndex(y, 11, 31), EN ?? MAXI, MAXI))) { const id = r.e.bank ? "b" + r.e.bank.replace(/\d+$/, "") : "e" + r.e.id; if (!by.has(id)) { const t = dateOf(r.a); by.set(id, { id, m: t.getMonth() + 1, d: t.getDate(), name: r.n, e: r.e, ev: [] }); }
    for (const i of range(r.a, r.b)) by.get(id).ev.push([i, at(i).find(e => e.bank ? r.e.bank && holShort(BANK_BY_ID[BANK_BY_ID[e.bank].of].name) === r.n : e.id === r.e.id) || r.e]); } return [...by.values()]; }
function persEvClick(b, p) { const w = persWork(p), hid = e => e.bank ? "b" + e.bank : e.id;
  if (b.classList.contains("x")) { for (const [, e] of p.ev) if (e.bank) US_CAL.add(e.bank); return evRemOff(p.e); }
  if (b.classList.contains("ptoadd")) { if (!w.length) return; const on = persOn(p); for (const [i, e] of p.ev) if (w.includes(i)) on ? persLet(p, i) : anchorTake(i, "e", hid(e)); selDay = w[0]; TREE_DIRTY = true; ptoChanged(); scnKeep(); $("pers-list").querySelector(`.ptoadd[data-id="${p.id}"]`)?.focus(); return see(CELLS.get(w[0]), { block: "center", behavior: "smooth" }); }
  selDay = p.ev[0][0]; refreshYear(); renderDetail(); showDetail(); see(CELLS.get(selDay), { block: "center", behavior: "smooth" }); }
const ricDraw = id => id ? svgIcon(id) : "<s></s>", ricName = id => REMSET.find(r => r.id === id)?.label || "none";
// PTO-216: the chooser, one small window for the field and the list. Choosing the icon the name gives anyway stores nothing, so a later name is matched again. Escape or a press outside is No Icon (Lief, 01/01/2027), and that is kept whatever the name; a scroll or a new window size only closes it
const RIC = { o: null, out: null, ic: undefined };   // o: the open chooser, { key, at, name, now, late, save, back }; out: the key of the one this press closes, whose own button then does not open it again; ic: the icon chosen in the field, before the reminder is added
function ricField() { const id = RIC.ic ?? remMatch($("pers-name").value), b = $("pers-ic"); b.innerHTML = ricDraw(id); b.title = "Choose an icon"; b.setAttribute("aria-label", `Icon: ${ricName(id)}. Change`); }
function ricOpen(o) { if (RIC.out === o.key) return; const w = $("ricpop"), r = o.at.getBoundingClientRect(); RIC.o = o; $("ric-h").textContent = o.name ? `Icon for ${o.name}` : "Icon for the Reminder";
  w.querySelector(".rics").innerHTML = [...REMSET].sort((a, b) => a.at - b.at).map(x => `<button type="button" data-ic="${x.id}" title="${x.label}" aria-label="${x.label}">${svgIcon(x.id)}</button>`).join("");
  for (const b of w.querySelectorAll("[data-ic]")) b.setAttribute("aria-pressed", b.dataset.ic === o.now); w.hidden = false;
  w.style.left = Math.max(8, Math.min(r.left, innerWidth - w.offsetWidth - 8)) + "px"; w.style.top = Math.max(8, r.bottom + 6 + w.offsetHeight > innerHeight - 8 ? r.top - w.offsetHeight - 6 : r.bottom + 6) + "px"; (w.querySelector('[aria-pressed="true"]') || w.querySelector("button")).focus({ preventScroll: true }); }
function ricShut(key) { const o = RIC.o; if (!o) return; RIC.o = null; $("ricpop").hidden = true; if (key) o.back(); }
$("ricpop").addEventListener("click", ev => { const b = ev.target.closest("[data-ic]"), o = RIC.o; if (!b || !o) return; const id = b.dataset.ic; o.save(id === remMatch(o.name) ? undefined : id); ricShut(true); });
$("ricpop").addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); RIC.o.save(""); return ricShut(true); } const l = [...ev.currentTarget.querySelectorAll("button")], k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 6, ArrowUp: -6, Tab: ev.shiftKey ? -1 : 1 }[ev.key]; if (!k) return;
  ev.preventDefault(); const i = l.indexOf(document.activeElement), j = i + k; l[ev.key === "Tab" ? (j + l.length) % l.length : Math.max(0, Math.min(l.length - 1, j))].focus(); });
document.addEventListener("pointerdown", ev => { const o = RIC.o; if (!o || $("ricpop").contains(ev.target)) return; ricShut(); RIC.out = o.key; const end = e => { removeEventListener("pointerup", end, true); removeEventListener("pointercancel", end, true); if (e.type === "pointerup") o.late ? setTimeout(() => o.save("")) : o.save(""); setTimeout(() => { RIC.out = null; }); };
  addEventListener("pointerup", end, true); addEventListener("pointercancel", end, true); }, true);   // late: the list is drawn again after the click that the same press makes, which may be on a button of the list; a press that turns into a scroll changes nothing
 addEventListener("wheel", ev => { if (!$("ricpop").contains(ev.target)) ricShut(); }, { passive: true }); addEventListener("resize", () => ricShut());
$("pers-ic").addEventListener("click", ev => { const nm = $("pers-name").value.trim(); ricOpen({ key: "new", at: ev.currentTarget, name: nm, now: RIC.ic ?? remMatch(nm), save: v => { RIC.ic = v; ricField(); }, back: () => $($("pers-date").value ? "pers-name" : "pers-date").focus() }); });
function renderPersonal() { foldSay($("ref-l"), `Remind<span class="lw">ers</span>`, PERS.length > 0 || [...EVS.values()].includes(T_REM));
  const l = [...PERS.filter(persShown), ...persEvs()].sort((a, b) => a.m - b.m || a.d - b.d); let n = 0; const more = l.filter(p => p.e).length - PERS_EV;
  $("pers-list").innerHTML = l.filter(p => !p.e || ++n <= PERS_EV).map(p => {   // PTO-497 (Lief, chat 99): no Clear pill (PTO-097, chat 19, until v2.0.61)
    return `<li><div class="pl1">${p.e ? `<span class="ric">${ricDraw(iconFor(p.ev[0][1]))}</span>` : `<button type="button" class="ric" data-id="${p.id}" aria-haspopup="dialog" title="Choose an icon" aria-label="Icon of ${esc(p.name)}: ${ricName(remIcon(p))}. Change">${ricDraw(remIcon(p))}</button>`}<button type="button" class="pd" data-id="${p.id}" title="Show on the calendar">${MSH[p.m - 1]} ${p.d}</button><span class="pnw"><button type="button" class="pn" data-id="${p.id}" title="${esc(p.name)}">${esc(p.name)}</button>${p.e ? "" : `<button type="button" class="ren" data-id="${p.id}" title="${PENT}" aria-label="Change the name or date of ${esc(p.name)}">${PENCIL}</button>`}</span><button type="button" class="x" data-id="${p.id}" aria-label="Remove ${esc(p.name)}" title="Remove">×</button></div>`
      + (p.e && !persWork(p).length ? "" : `<div class="pl2">${persPtoBtn(p)}${p.e ? "" : `<button type="button" class="rep${p.mode === "rec" ? " yr" : ""}" data-id="${p.id}" aria-label="${esc(modeAria(p.mode))}. Change" title="Click to change">Recurring</button>`}</div>`) + `</li>`; }).join("") + (more > 0 ? `<li class="note">${more.toLocaleString()} more in Events</li>` : "");

}
const persErr = (msg, el) => { $("pers-err").textContent = msg; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };
// PTO-194 (Lief, chat 41 and 102): the label completes Birthday or Anniversary as it is typed: a typed B fills in Birthday, the
// part not typed selected, so the next letter replaces it and Backspace takes it away. Only on a typed letter, never on a deletion.
{ const nm = $("pers-name"), W = nm.dataset.words.split("|");
  const fill = () => { const v = nm.value, c = nm.selectionStart; if (!v || c !== v.length || nm.selectionEnd !== c) return;
    const w = W.find(w => w.length > v.length && w.toLowerCase().startsWith(v.toLowerCase())); if (!w) return;
    nm.value = w; nm.setSelectionRange(v.length, w.length); };
  nm.addEventListener("input", ev => { if (ev.inputType === "insertText" && !ev.isComposing) fill(); });
  nm.addEventListener("compositionend", () => setTimeout(() => { fill(); ricField(); }, 0)); nm.addEventListener("input", ricField); ricField(); }
mdOn($("pers-date")); $("pers-date").addEventListener("input", ev => { ev.target.removeAttribute("aria-invalid"); $("pers-err").textContent = ""; });
// A month and day typed for a reminder, no year (PTO-635, Lief, 12/28/2026): { m, d, y }, y its next date shown (mm/dd/yy since PTO-473), or { err }. own: the reminder being moved; one in a single year keeps that year where it can
function persCheck(txt, own) { const v = useParse(txt); if (!v) return { err: `${txt} isn't a date. Try one like 03/12.` };
  const was = own && own.mode !== "rec" ? modeYear(own.mode) : null, y = was !== null && YS.has(was) && !isPast(dayIndex(was, v.m - 1, v.d)) ? was : persY(v.m, v.d);
  if (PERS.some(p => p !== own && p.m === v.m && p.d === v.d && (p.mode === "rec" || own?.mode === "rec" || p.mode === oneMode(y)))) return { err: `${mmdd(v.m, v.d)} is already in your list.` };
  const i = dayIndex(y, v.m - 1, v.d); if (i < floorI()) return { err: `${txt} has gone by in the dates shown.` }; if (isPast(i)) return { err: `${txt} is after the last day of your range.` };
  return { ...v, y }; }
// PTO-733 (Lief, 01/02/2027): a reminder moved to another date. As when Recurring changes its days: the day left gives its PTO back (E8), and the new one takes PTO where the old one had it
function persMove(p, { m, d, y }) { const was = persDays(p), on = persOn(p); unplace(p); p.m = m; p.d = d; if (p.mode !== "rec") p.mode = oneMode(y); place(p); PERS.sort((a, b) => a.m - b.m || a.d - b.d);
  const now = persDays(p); for (const i of was) if (!now.includes(i)) persLet(p, i); for (const i of on ? persWork(p) : now.filter(i => PTO.has(i))) anchorTake(i, "r", p.id);
  if (was.includes(selDay)) selDay = now[0]; filtersChanged(); scnKeep(); see(CELLS.get(dayIndex(y, m - 1, d)), { block: "center", behavior: "smooth" }); }
$("pers-form").addEventListener("submit", ev => {
  ev.preventDefault(); const d = $("pers-date"), nm = $("pers-name"); if (!d.value) return persErr("Type a date first, like 03/12.", d);
  const v = persCheck(d.value); if (v.err) return persErr(v.err, d); const y = v.y;
  const typed = nm.value.trim();
  const p = { id: ++persSeq, m: v.m, d: v.d, name: typed || $("pers-form").dataset.default, named: !!typed, mode: oneMode(y), ev: [], ic: RIC.ic };
  place(p); PERS.push(p); for (const [i] of p.ev) if (PTO.has(i)) anchorTake(i, "r", p.id);   /* D2: a day already PTO is the reminder's now */ PERS.sort((a, b) => a.m - b.m || a.d - b.d);
  d.removeAttribute("aria-invalid"); $("pers-err").textContent = ""; d.value = ""; nm.value = ""; RIC.ic = undefined; ricField();
  renderPersonal(); filtersChanged(); d.focus();          // not selDay: the day keeps its pink ring and gains no blue outline
  see(CELLS.get(p.ev[0][0]), { block: "center", behavior: "smooth" });   // centre it, as clicking a break does
});
$("pers-list").addEventListener("click", ev => {
  const b = ev.target.closest("button[data-id]"); if (!b) return; { const q = /^[eb]/.test(b.dataset.id) && persEvs().find(x => x.id === b.dataset.id); if (q) return persEvClick(b, q); }
  const p = PERS.find(x => x.id === +b.dataset.id); if (!p) return;
  // Lief, chat 10: a PTO day created from a reminder should not outlive the reminder.
  if (b.classList.contains("x")) { persDrop(p); return; }
  if (b.classList.contains("ren")) return nameFor(nmPers(p, p.ev[0][0]), b.previousElementSibling, () => $("pers-list").querySelector(`.ren[data-id="${p.id}"]`)?.focus({ preventScroll: true }));
  if (b.classList.contains("ric")) return ricOpen({ key: p.id, late: true, at: b, name: p.named ? p.name : "", now: remIcon(p), save: v => { p.ic = v; renderPersonal(); filtersChanged(); scnKeep(); }, back: () => $("pers-list").querySelector(`.ric[data-id="${p.id}"]`)?.focus() });
  if (b.classList.contains("ptoadd")) { const w = persWork(p); if (!w.length) return;
    const on = persOn(p);
    // A bridge picked from this reminder's own PTO Maxxer group exists because of the anchor day, so
    // switching the anchor off takes it with it. Leaving those days behind read as a stray request
    // (Lief, chat 10); cascading matches what deleting the reminder already does, and needs no prompt.
    w.forEach(i => on ? persLet(p, i) : anchorTake(i, "r", p.id));
    selDay = w[0];                                          // the highlighted day moves to the reminder
    ptoChanged(); $("pers-list").querySelector(`.ptoadd[data-id="${p.id}"]`)?.focus();
    see(CELLS.get(w[0]), { block: "center", behavior: "smooth" }); return; }
  if (b.classList.contains("rep")) { const was = p.ev.map(([i]) => i), wasOn = persOn(p);
    unplace(p); p.mode = p.mode === "rec" ? oneMode(persY(p.m, p.d)) : "rec"; place(p);
    const now = new Set(p.ev.map(([i]) => i));
    was.forEach(i => { if (!now.has(i)) persLet(p, i); });   // a dropped occurrence takes its PTO day with it
    if (wasOn) persWork(p).forEach(i => anchorTake(i, "r", p.id));         // and a gained one arrives already requested
    ptoChanged(); filtersChanged();
    $("pers-list").querySelector(`.rep[data-id="${p.id}"]`)?.focus(); return; }
  selDay = p.ev[0][0]; refreshYear(); renderDetail(); showDetail(); see(CELLS.get(selDay), { block: "center", behavior: "smooth" });
});

// ---------- calendar (built once, refreshed in place) ----------
let selDay = null, candDays = new Set();
// PTO-619 (Lief, chat 117): the break a card's title was clicked for, its first and last day, outlined on the calendar, the Year view and the Timeline. A press on a day,
// any change to the plan, Escape or the same title again takes the outline off
// The day to bring to the middle: on the calendar the one nearest the middle of the outline as drawn (a break can end in one month and start in another), else the break's middle day
const hlMid = (a, b) => { const m = (a + b) >> 1, R = TLON || YRON ? [] : range(a, b).map(i => [i, (CELLS.get(i) || GHOST.get(i))?.getBoundingClientRect()]).filter(([, r]) => r && r.height); if (!R.length) return m;
  const y = (Math.min(...R.map(([, r]) => r.top)) + Math.max(...R.map(([, r]) => r.bottom))) / 2, off = ([, r]) => Math.abs((r.top + r.bottom) / 2 - y); return R.reduce((p, q) => off(q) < off(p) - 1 ? q : p)[0]; };
let HLB = null; const hlOff = () => { if (HLB) { HLB = null; refreshYear(); tlCand(); yrSync(); } };
function hlTo(a, b, i) { const same = HLB && HLB[0] === a && HLB[1] === b; HLB = same ? null : [a, b]; if (!same) selDay = i; refreshYear(); renderDetail(); renderSum(); tlCand(); yrSync(); if (!same) { if (TLON && scnMany()) tlTo(hlMid(a, b)); else calTo(hlMid(a, b)); } }
document.addEventListener("keydown", ev => { if (ev.key === "Escape") hlOff(); });
// PTO-212, PTO-213 (Lief, chat 102): the selection (Ctrl+click, Cmd+click on a Mac, Select Days on a phone), the day a Shift+click runs from, and Day Status
const MACK = /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent), SELD = new Set(), DS = { i: null, days: [] }; let LASTI = null, SELA = null, BR = null, GRP = new Set(), SELMODE = false;
const CELLS = new Map();
const GHOST = new Map();   // PTO-204: the last day of the year before and the first of the year after, drawn greyed at the ends of a year; view only
function buildYear() {
  const el = $("year"), ctxNum = i => { const d = dateOf(i); return `<span class="n">${d.getDate()} <span class="mon">${MSH[d.getMonth()].toUpperCase()}</span></span>`; };
  MONTHS.forEach((M, x) => {
    if (M.m === 0 && x > 0) { const yb = document.createElement("div"); yb.className = "yrule"; yb.dataset.yb = M.y; yb.setAttribute("role", "separator"); yb.setAttribute("aria-label", String(M.y)); yb.innerHTML = `<span>${M.y}</span>`; el.appendChild(yb); }   // PTO-125: the year break, while both years show
    const box = document.createElement("section"); box.className = "month"; box.id = "m" + x; box.dataset.y = M.y;
    box.innerHTML = `<h3><span class="mt">${MNAMES[M.m]} <span class="my">${M.y}</span></span><span class="mm" id="mm${x}"></span></h3><div class="dow">${DAYNAMES.map(d => `<div data-d="${d.slice(0, 3)}">${d[0]}</div>`).join("")}</div>`;   // PTO-312: Month spells the day (data-d)
    const g = document.createElement("div"); g.className = "grid";
    const lead = dowOf(M.start);
    for (let k = 0; k < lead; k++) {
      const i = M.start - lead + k;
      if (x === 0 && i === META.leadIn.i) { g.appendChild(cell(i, ctxNum(i))); continue; }   // lead-in only before the first year
      if (M.m === 0 && x > 0 && k === lead - 1) { g.appendChild(cell(i, ctxNum(i), true)); continue; }   // PTO-204: Dec 31 of the year before, greyed
      const e = document.createElement("div"); e.className = "empty-day"; g.appendChild(e);
    }
    for (let d = 1; d <= M.len; d++) g.appendChild(cell(M.start + d - 1, `<span class="n">${d}</span>`));
    const nx = M.start + M.len;   // PTO-204 (Lief, chat 58): only Jan 1 of the year after, greyed, and only in the last week's row
    if (M.m === 11 && dowOf(nx) !== 0) g.appendChild(x === MONTHS.length - 1 ? cell(nx, ctxNum(nx)) : cell(nx, ctxNum(nx), true));
    box.appendChild(g); el.appendChild(box);
  });
}
function cell(i, num, ghost) {
  const btn = document.createElement("button"); btn.type = "button"; btn.dataset.i = i; btn.tabIndex = -1;   // PTO-023 (A7): one day at a time takes the Tab stop (rove)
  btn.innerHTML = `<span class="top">${num}<span class="pbag">${svgIcon("moneybag")}</span><span class="ics"></span><span class="dots"></span></span><span class="lbl"></span><span class="badge"></span><span class="pchip"></span>`;
  btn._ics = btn.querySelector(".ics"); btn._dots = btn.querySelector(".dots"); if (ghost) { btn._ghost = true; GHOST.set(i, btn); } else CELLS.set(i, btn); return btn;
}
// PTO-347 (Lief, chat 76): every change still walks all the cells, but a cell's class and its four parts (names, icons, dots, the
// streak figure, the payday chip) are written only when their text differs from what was last written there (btn._c, _l, _i, _d, _b,
// _p), so the browser lays out the cells that changed and not the year. Nothing else writes to a cell.
// PTO-691 (Lief, 12/31/2026): a name on a day keeps whole words. Only a word wider than the day is broken, at a syllable and with its hyphen: soft hyphens go in before a consonant (or a pair said
// as one) and its vowel, three letters or more from both ends. LFIT: the width the names were last fitted to, 0 where a name has changed
const LONGW = /[A-Za-z]{8}/, SYL = /([a-z]{3})(?<![bcdfgkpt](?=[rl]))(?=(?:[bcdfgkpt][rl]|[cpstw]h|st|[bcdfghjklmnpqrstvwxz])[aeiouy][a-z])/gi; let LFIT = 0, LCTX = null;
const syl = w => w.replace(SYL, (m, a, at) => w.length - at - 3 < 3 ? m : m + "\u00ad");
function lblFit() { const L = [...$("year").querySelectorAll(".ln.lw")], c = L.find(e => e.clientWidth); if (!c || c.clientWidth === LFIT) return; const w = LFIT = c.clientWidth, st = getComputedStyle(c), ls = parseFloat(st.letterSpacing) || 0;
  LCTX ??= document.createElement("canvas").getContext("2d"); LCTX.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
  for (const e of L) { const t = e.textContent.replaceAll("\u00ad", ""), v = t.replace(/\S+/g, x => LCTX.measureText(x).width + ls * x.length > w ? syl(x) : x); if (v !== e.textContent) e.textContent = v; } }
new ResizeObserver(lblFit).observe($("year")); document.fonts?.ready.then(() => { LFIT = 0; lblFit(); });
const freeBrk = (a, b) => CAL_MP ? !range(a, b).some(k => CAL_MP.some(D => "pe".includes(D.cls.get(k) ?? "w"))) : !range(a, b).some(k => PTO.has(k) || PRE.has(k));   // PTO-626: a holiday weekend or a run of days off that uses no PTO
function refreshYear() { if (QUIET) return;
  const streakFirst = new Map(), inStreak = new Set(), free = new Set();
  for (let i = MINI; i <= MAXI; ) {
    if (isOff(i)) { const [a, b] = streakAround(i), len = b - a + 1;
      if (len >= 3) { const fr = freeBrk(a, b); for (let k = a; k <= b; k++) { inStreak.add(k); if (fr) free.add(k); } streakFirst.set(a, len); }
      i = b + 1; } else i++;
  }
  const pay1 = v => S.hrs.on ? bal(Math.abs(v)) : String(Math.round(Math.abs(v) * 10) / 10);   // PTO-050: a payday's balance: quarter hours, or tenths of a day: the band is narrow
  const AC = accrual(), BU = balance(), UB = new Map(pyLive().filter(y => BU[y].day !== null && BU[y].exp > 0).map(y => [BU[y].day, BU[y]]));   // PTO-095: paydays, and when accrued the PTO days ahead of accrual; PTO-038: the last day to use the carryover
  const FL = floorI();
  // PTO-592 (Lief, chats 113, 114): several plans on the calendar. MP: each plan's days (tlPlans), and where its own break line would run (offDays); no green line then
  // PTO-607: with the shared breaks shown (SHON) they are drawn as one Cal's breaks are, and a day's marks say whose day off it is where not every Cal has it
  const MP = CAL_MP = calMany() ? tlPlans(Math.min(...YS), Math.max(...YS)) : null, SH = MP && SHON, LN = MP && !SH && MP.map(offDays);
  if (MP) { inStreak.clear(); streakFirst.clear(); free.clear(); } if (SH) for (const x of shRuns(MP)) for (let k = x.a; k <= x.b; k++) { inStreak.add(k); if (!x.pto) free.add(k); }
  document.body.classList.toggle("shd", !!SH); document.body.classList.toggle("mk3", !!SH && MP.length > 2);
  for (const [i, btn] of [...CELLS, ...GHOST]) {
    const bk = holAt(i), cls = i >= FL && !(EN !== null && i > EN) ? ["day"] : ["day", "bef"], pd = AC.pay.get(i), pv = pd ? pd.v : undefined, ah = AC.ahead.has(i), ub = UB.get(i);
    if (pd) cls.push("pay"); if (ub) cls.push("useby"); if (ub && ub.lost) cls.push("lose"); if (ah) cls.push("ahead");
    { const v = ub ? `${pay1(ub.lost)} ${i < TODAY_I ? "expired" : "expire"}` : !pd ? "" : pv < 0 ? `${pay1(pv)} short` : `${pay1(pv)} left`; if (btn._p !== v) { btn._p = v; const c = btn.children[3], [n, w] = v.split(" "); c.replaceChildren(); if (v) { const m = document.createElement("i"), f = document.createElement("i"), u = document.createElement("i"); f.textContent = n; m.className = "pm"; m.textContent = w === "short" ? "-" : ""; u.className = "pw"; u.textContent = " " + w; c.append(m, f, u); }
        c.className = "pchip" + ((ub ? ub.lost > 0 : pd && pv < 0) ? " r" : "") + (v ? " l" + Math.min(12, Math.max(8, v.length)) : ""); } }   // PTO-050: the word goes where the band is too narrow for it (l8 to l12: the characters), and a shortfall then has a minus
    // PTO-423 (Lief, chat 88): a hover on a day reads what is used and what remains as of that day, in the unit on screen
    const as = AC.at.get(i), left = as && (as.v < 0 ? `${balAmt(-as.v)} short` : `${balAmt(as.v)} remaining`);
    const asNote = !as || btn._ghost ? "" : `${ah ? "\nPTO ahead of accrual" : ""}${pd ? "\nPayday" + (as.add ? `: ${balAmt(as.add)} added` : "") : ""}\n${balAmt(as.used)} used, ${left}`;
    const acNote = (ah ? "\nPTO ahead of accrual" : "") + (pd ? `\nPayday: ${pv < 0 ? `${pay1(pv)} short` : `${pay1(pv)} left`} (${bal(pd.got)} ${AC.acc ? "accrued" : "available"}, ${bal(pd.used)} used)` : "");
    const ubNote = ub ? `\nLast day to use your carryover: ${ub.lost ? `${balAmt(ub.lost)} of ${bal(ub.exp)} not used` : "all used"}` : "";   // PTO-038
    const pt = PART.get(i), ptNote = !pt ? "" : PTO.has(i) ? `\nPTO: ${hrTxt(pt.h)} and ${hrTxt(lenOf(i) - pt.h)} of fill` : `\n${nd(pt.h)} of ${hrTxt(lenOf(i))} PTO`;   // PTO-050
    { const v = pt && !PTO.has(i) ? `${nd(pt.h)}h` : ""; if (btn._h !== v) { btn._h = v; if (v) btn.dataset.h = v; else delete btn.dataset.h; } }
    if (bk) cls.push("legal"); else if (dayOff(i)) cls.push("off"); if (!bk && MAND.has(i)) cls.push("leave"); const wk = wrkAt(i); if (wk) cls.push("wrk");
    if (PTO.has(i)) { cls.push("pto"); if (!MP && !ah && as && as.v < -1e-6) cls.push("ov"); } else if (pt) cls.push("part");   // PTO-629: past the balance on that day, as on the Year view and the Timeline
    if (PRE.has(i)) cls.push("pre"); if (inStreak.has(i)) cls.push("str"); if (inStreak.has(i) && free.has(i)) cls.push("free");
    if (remDay(i)) cls.push("pers");
    if (MP) { for (const c of ["pto", "part", "pre", "ahead", "useby", "lose", "legal", "off", "leave"]) { const k = cls.indexOf(c); if (k >= 0) cls.splice(k, 1); }   // PTO-592: what belongs to one plan
      if (MP.every(D => D.cls.get(i) === "p")) cls.push("pto"); else if (MP.every(D => D.cls.get(i) === "e")) cls.push("pre");   // PTO in every plan is filled as on one calendar
      if (!cls.includes("pto") && !cls.includes("pre")) { const K = MP.map(D => D.cls.get(i) ?? "w"); if (K.every(k => k !== "w")) cls.push(K.includes("h") ? "legal" : K.every(k => k === "l") ? "leave" : "off"); }   // PTO-607: off where every Cal shown is off, and a holiday where it is one in any of them; until v2.2.43 the days off were those of the Cal last worked on
      if (MP.some(D => D.AC.ahead.has(i))) cls.push("ahead"); const lost = MP.some(D => D.ubs.some(q => q.i === i)); if (ub || lost) cls.push("useby"); if (lost) cls.push("lose"); if (LN) { const t = LN.findIndex(l => l.has(i)); if (t >= 0) cls.push("pln", "ln" + (MP.length - t)); } }
    { const v = SH ? shMarks(MP, i) : ""; if (v) cls.push("mkd"); if ((btn._m || "") !== v) { btn._m = v; let e = btn.querySelector(".mks"); if (!e) { e = document.createElement("span"); e.className = "mks"; btn.append(e); } e.innerHTML = v; } }
    if (candDays.has(i)) cls.push("cand"); if (selDay === i && !SELD.size && GRP.size < 2 && !(HLB && i >= HLB[0] && i <= HLB[1])) cls.push("sel");   // PTO-619: one amber mark at a time: the outlined break stands for its day
     if (i === TODAY_I) cls.push("today");   // PTO-332 (Lief, chat 77): option A
    if (!YS.has(yearOf(i))) cls.push("ctx", "yx"); if (inSel(i)) cls.push("msel");   // PTO-212: in the selection   // PTO-502 (Lief, chat 102): a lead-in or lead-out day of a year not shown is greyed again (lost at v1.0.d)
    { const v = cls.join(" "); if (btn._c !== v) { btn._c = v; btn.className = v; } }
    if (i === TODAY_I && !btn._t) { btn._t = 1; btn.setAttribute("aria-current", "date"); }   // PTO-332: today, also by name
    const ev = at(i).filter(visible), tops = [...new Set(ev.filter(e => !iconFor(e) && !e.bank && e.sd === undefined).map(e => e.top))];  // the cell fill already shows a holiday
    { const v = ev.slice(0, 3).map(e => `<span class="ln${LONGW.test(e.n) ? " lw" : ""}">${esc(e.n)}</span>`).join("") + (ev.length > 3 ? `<span class="more">+${ev.length - 3} more</span>` : ""); if (btn._l !== v) { btn._l = v; btn.children[1].innerHTML = v; LFIT = 0; } }
    { const v = [...new Set(ev.map(e => iconFor(e) && icoOf(e)).filter(Boolean))].slice(0, 2).join(""); if (btn._i !== v) { btn._i = v; btn._ics.innerHTML = v; } }
    { const v = tops.slice(0, 5).map(t => `<i style="--c:var(${TOPC[t]})"></i>`).join(""); if (btn._d !== v) { btn._d = v; btn._dots.innerHTML = v; } }
    { const v = streakFirst.has(i) ? streakFirst.get(i) + "d" : ""; if (btn._b !== v) { btn._b = v; btn.children[2].textContent = v; } }
    const state = PTO.has(i) ? "PTO" : pt ? "part-day PTO" : PRE.has(i) ? "pre-approved PTO" : bk ? "Holiday" : MAND.has(i) ? "Blackout, off work" : dayOff(i) ? "day off" : wk ? "Blackout, at work" : "workday";
    btn.setAttribute("aria-label", `${dy(i)}, ${state}${ev.length ? `, ${ev.length} on calendar` : ""}${(ptNote + ubNote + acNote).replace(/\n/g, ", ")}`);
    btn.setAttribute("aria-pressed", PTO.has(i));
    if (MP) btn.removeAttribute("title"); else btn.title = `${dy(i)}${wk ? "\nBlackout: At Work" : ""}${ptNote}${ubNote}${as && !btn._ghost ? asNote : acNote}${ev.length ? "\n" + ev.slice(0, 6).map(e => "• " + e.n).join("\n") : ""}`;   // the rest is behind "N other events …" (PTO-670)
  }
  MONTHS.forEach((M, x) => { let n = 0; for (let d = 0; d < M.len; d++) n += dayFrac(M.start + d); const mm = $("mm" + x); if (mm) mm.textContent = n ? `${nd(n)} PTO` : ""; });
  $("lg-useby").hidden = ![...UB.values()].some(b => b.lost > 0); $("lg-ov").hidden = !document.querySelector("#year .day.ov"); $("lg-pre").hidden = !PRE.size; $("lg-wrk").hidden = ![...WRK.keys()].some(wrkAt); $("lg-part").hidden = !PART.size && !S.hrs.on;
  calLines(inStreak, LN && MP, LN); lblFit(); paintCmp(MP); if (!TLON) paintMany(MP); rowDay(); selRows();
}
// The days a plan has off in a run of three or more, where its break line runs on its own: its breaks, a holiday's long weekend, and any other such run
function offDays(D) { const o = new Set(), add = (a, b) => { for (let k = a; k <= b; k++) o.add(k); }; let a = null; for (const x of [...D.brk, ...D.free]) add(x.a, x.b);
  for (const [i, c] of [...D.cls, [null, "w"]]) if (c !== "w") a ??= i; else if (a !== null) { const z = i === null ? Math.max(...D.cls.keys()) : i - 1; if (z - a > 1) add(a, z); a = null; } return o; }
// PTO-592 (Lief, chat 114): the lines under the days: the green break line with one plan on, a line a plan with several. Each is one piece from the first to the last of its days in a week's row, laid over
// the month's grid (its cells and the gaps between them), so nothing cuts it from day to day. --k: the days it spans; --x: the plan's place from the bottom
function calLines(green, MP, LN) { const FL = floorI(), day = i => CELLS.has(i) || GHOST.has(i), bef = i => i < FL || (EN !== null && i > EN), sets = [[green, "brkl", ""],  ...(MP || []).map((D, x) => [LN[x], "planl", `--lc:var(--pl${D.k});--x:${MP.length - 1 - x};`])];
  MONTHS.forEach((M, x) => { const g = $("m" + x).querySelector(".grid"), w0 = M.start - dowOf(M.start), end = M.start + M.len; let v = "";
    const from = M.m === 0 && dowOf(M.start) ? M.start - 1 : M.start, to = M.m === 11 && dowOf(end) ? end : end - 1;   // the greyed day at a year's end stands in the row too
    // PTO-626 (Lief, 12/27/2026): a break is one solid shape (the green line until v2.1.55; a printed page keeps the line). Its ends are square where it runs on into another week or month (cl, cr); its last
    // plain day in the month carries its length (data-n, at --lx from the piece's right end), a day with no name on it first; a break that uses no PTO is drawn light (free)
    const lab = new Map(), solid = (a, i) => { let [x, y] = [a, i]; while (green.has(x - 1)) x--; while (green.has(y + 1)) y++; if (!lab.has(x)) { let b = null; for (let k = Math.max(x, from); k <= Math.min(y, to); k++) { const e = CELLS.get(k); if (e && !e.matches(".pto, .legal, .pre, .leave, .part, .ctx, .bef, .mkd") && (b === null || !e._l || CELLS.get(b)._l)) b = k; } lab.set(x, b); }
      const b = lab.get(x), at = b !== null && b >= a && b <= i; return [`${x < a ? " cl" : ""}${y > i ? " cr" : ""}${freeBrk(x, y) ? " free" : ""}`, at ? ` data-n="${plural(y - x + 1, "day")}"` : "", at ? `--lx:${((i - b) / (i - a + 1)).toFixed(4)};` : ""]; };
    for (const [on, c, st] of sets) for (let i = from; i <= to; i++) { if (!on.has(i) || !day(i)) continue; const a = i; while (i < to && dowOf(i) !== 6 && on.has(i + 1) && day(i + 1) && bef(i + 1) === bef(a)) i++;
      const k = i - a + 1, d = dowOf(a) + 1, [q, n, lx] = c === "brkl" ? solid(a, i) : ["", "", ""]; v += `<i class="${c}${q}${bef(a) ? " bef" : ""}"${n} style="${st}${lx}--k:${k};grid-area:${Math.floor((a - w0) / 7) + 1}/${d}/span 1/span ${k}"></i>`; }
    // PTO-619 (Lief, chat 117): the outline of the break a title was clicked for, one line round all its days in the month: each day draws the edges no other day of the break is beyond
    const hb = i => HLB && i >= HLB[0] && i <= HLB[1] && i >= from && i <= to && day(i);
    if (HLB) for (let i = Math.max(from, HLB[0]); i <= Math.min(to, HLB[1]); i++) { if (!hb(i)) continue; const d = dowOf(i), up = hb(i - 7), dn = hb(i + 7), lf = d > 0 && hb(i - 1), rt = d < 6 && hb(i + 1);
      v += `<i class="hlb${up ? "" : " t"}${dn ? "" : " b"}${lf ? "" : " l"}${rt ? "" : " r"}" style="grid-area:${Math.floor((i - w0) / 7) + 1}/${d + 1}/span 1/span 1"></i>`; }
    if (g._ln !== v) { g._ln = v; let e = g.querySelector(":scope > .clines"); if (!e) { e = document.createElement("div"); e.className = "clines"; e.setAttribute("aria-hidden", "true"); g.append(e); } e.innerHTML = v; } }); calFit(); }
// ---------- PTO-607 (Lief, 12/27 and 12/31/2026): shared breaks, in Compare ----------
// With several Cals on, a day is shared when every Cal shown is off, whatever its reason (its schedule, a holiday, a shutdown, PTO). Three shared days or more in a row are a shared break.
// "A separate action will be initiated to find and show shared breaks": nothing of it shows until Find Shared Breaks, in the left pane, is pressed (SHON); with one Cal alone it is off again
let SHON = false, SHDS = null;   // SHDS: the Cals as last drawn, each as tlData gives it
const shOff = (MP, i) => MP.every(D => (D.cls.get(i) ?? "w") !== "w");
function shRuns(MP) { const o = [], y0 = Math.min(...MP.map(D => D.y0)), y1 = Math.max(...MP.map(D => D.y1));
  for (let i = y0; i < y1; i++) { if (!shOff(MP, i)) continue; const a = i; while (i + 1 < y1 && shOff(MP, i + 1)) i++; if (i - a > 1) o.push({ a, b: i, n: i - a + 1, pto: range(a, i).some(k => MP.some(D => "pe".includes(D.cls.get(k)))) }); }
  return o; }
// A day's marks, in the Cals' order: a tag where a Cal spends PTO; a short outline where a Cal is off and another works
function shMarks(MP, i) { const all = shOff(MP, i), K = MP.map(D => D.cls.get(i) ?? "w"); if (K.every(k => k === "p")) return "";
  return MP.map((D, x) => K[x] === "p" ? `<i class="p" style="--lc:var(--pl${D.k})">PTO</i>` : !all && K[x] !== "w" ? `<i style="--lc:var(--pl${D.k})"></i>` : "").join(""); }
// Breaks within reach: a stretch of up to five days that joins or lengthens shared days off, each Cal paying PTO only for the days it works. The worth: the days it adds for the PTO it takes, over all the Cals. One a month, the best first
const SH_MAX = 5, SH_LIST = 6;
function shOffers(MP) { const y0 = Math.max(floorI(), ...MP.map(D => D.y0)), y1 = Math.min(...MP.map(D => D.y1)), off = i => i >= y0 && i < y1 && shOff(MP, i), can = i => i >= y0 && i < y1 && !isPast(i) && YF.sug.has(yearOf(i)), C = [];
  for (let a = y0; a < y1; a++) { if (off(a) || !can(a)) continue;
    for (let b = a; b < a + SH_MAX && can(b); b++) { if (off(b) || !(off(a - 1) || off(b + 1))) continue; let l = a, r = b; while (off(l - 1)) l--; while (off(r + 1)) r++; if (r - l < 2) continue;
      const cost = MP.map(D => range(a, b).filter(i => D.cls.get(i) === "w")), sum = cost.reduce((n, c) => n + c.length, 0), was = Math.max(0, ...shSplit(MP, l, r)), short = MP.map((D, x) => { const q = D.yrs.get(yearOf(a)); return q ? Math.max(0, cost[x].length - Math.max(0, q.rem / (D.hrs ? dayLen() : 1))) : 0; });
      const hol = range(l, r).some(i => MP.some(D => D.cls.get(i) === "h")); C.push({ a: l, b: r, n: r - l + 1, cost, sum, short, over: short.some(v => v > 0), w: (r - l + 1 - was) / sum + (hol ? .25 : 0) }); } }
  C.sort((p, q) => p.over - q.over || q.w - p.w || q.n - p.n || p.a - q.a); const got = [], mo = new Set();
  for (const c of C) { if (got.length >= SH_LIST) break; const m = moKey(c.a); if (mo.has(m) || got.some(g => c.a <= g.b + 1 && c.b >= g.a - 1)) continue; mo.add(m); got.push(c); }
  return got.sort((p, q) => p.a - q.a); }
const shSplit = (MP, a, b) => { const o = []; let n = 0; for (let i = a; i <= b; i++) if (shOff(MP, i)) n++; else { o.push(n); n = 0; } o.push(n); return o; };
const shName = (MP, x) => { const h = [...new Set(range(x.a, x.b).map(i => bankAt(i)).filter(Boolean).map(b => holShort(BANK_BY_ID[b.of].name)))]; return (h.length && h.length < 3 ? h.join(" + ") : monthSpan(x)); };
// The left pane while several Cals are on, in the Planner's place: the shared breaks. Ds null: one Cal, so none of it
function paintMany(Ds) { const h = $("shr"); SHDS = Ds; pcalTidy(); if (!Ds) { if (!h.hidden) { h.hidden = true; h.replaceChildren(); } return; }
  const f = h.contains(document.activeElement) ? document.activeElement.dataset.fk : null, top = h.scrollTop, b = document.createElement("button"); b.type = "button"; b.className = "shb"; b.dataset.fk = "sh"; b.textContent = SHON ? "Hide Shared Breaks" : "Find Shared Breaks"; b.setAttribute("aria-pressed", SHON); b.title = SHON ? "Show each Cal\u2019s own breaks again" : "Show the days off these Cals have in common, and the breaks within reach";
  b.addEventListener("click", () => { cFirst(false); SHON = !SHON; HLB = null; if (!SHON) $("shr").scrollTop = 0; if (TLON) { tlCand(); paintMany(SHDS); } else refreshYear(); });
  document.body.classList.toggle("mcl", !SHON && !CFIRST); const L = SHON ? null : CFIRST ? [Object.assign(document.createElement("p"), { className: "note", textContent: "See the days off these Cals share." })] : pcList(Ds), kept = Ds.filter(D => amKept(D.k)).map(D => D.name), say = document.createElement("p"); say.className = "note"; say.textContent = `Auto Maxxer does not change ${andList(kept)}.`; h.replaceChildren(b, ...(kept.length ? [say] : []), ...(SHON ? shCards(Ds) : CFIRST ? L : [pcKey(Ds.filter(D => !PCOFF.has(D.k))), ...L])); if (L) ttlFit(); h.hidden = false; h.scrollTop = top; if (f) (h.querySelector(`[data-fk="${f}"]`) || h.querySelector('[data-fk="sh"]')).focus({ preventScroll: true }); autoMany(); }
// PTO-718 (Lief, 01/01/2027): with several Cals on the Planner lists the cards of each, in date order, a square in the Cal's color before the name. Each Cal's state is put in place unseen, as tlPlans does, its own
// list drawn (renderSugs) and copied. A press on a copy's button is done on the card it was copied from, with its Cal on the page (pcDo), so a card does what it does with one Cal on; the pencil opens beside the copy, and the name is kept in its Cal (pcName)
const PCC = new Map(), pcOwn = () => YEARS.filter(y => !$("p-sug" + y).hidden).flatMap(y => [...$("sugs" + y).querySelectorAll(":scope > :is(.bk, .partrow)")]), pcSig = e => [e.className, e.dataset.a, e.dataset.b, e.textContent].join();
function pcRead(k) { renderSugs(); let a = 0; const nm = scnName(k); return { n: { ...PF.n }, em: [...$("pflt").querySelectorAll("em")].map(e => +e.textContent || 0), l: pcOwn().map((o, x) => { a = +(o.dataset.a ?? o.dataset.i ?? a); if (o.hidden) return null; const e = o.cloneNode(true), B = e.querySelectorAll("button"), w = e.querySelector(".bkw"), u = document.createElement("u");
  B.forEach((b, j) => { b.dataset.j = j; b.dataset.fk = `p${k}.${a}.${j}`; }); e._nm = o._nm; e.dataset.k = k; e.dataset.x = x; e._sig = pcSig(o); if (e.matches(".partrow")) e.inert = true;
  u.className = "cq"; u.dataset.l = "ABCD"[k]; u.style.background = `var(--pl${k})`; u.title = nm; (w || e).prepend(u); e.setAttribute("aria-label", `${nm}: ${e.getAttribute("aria-label") || ""}`); return { a, k, e, y: +o.parentNode.id.slice(4) }; }).filter(Boolean) }; }
function pcList(Ds) { const key = k => [scnName(k), ...YF.sug, floorI(), EN, TLON, JSON.stringify(PF.on), JSON.stringify(k === SCN.cur ? snapshot() : SCN.list[k].data)].join("|"), miss = Ds.map(D => D.k).filter(k => PCC.get(k)?.key !== key(k));
  if (miss.length) { const d = snapshot(), on = { ...PF.on }, { had, view, lines, rems } = PF, keep = () => { Object.assign(PF.on, on); Object.assign(PF, { had: null, view: "", rems: rems || new Set() }); }, far = miss.filter(k => k !== SCN.cur);
    try { for (const k of far) { tlSettle(SCN.list[k].data); keep(); PCC.set(k, { key: key(k), ...pcRead(k) }); } } finally { if (far.length) tlSettle(d); }
    keep(); PCC.set(SCN.cur, { key: key(SCN.cur), ...pcRead(SCN.cur) }); Object.assign(PF, { had, view, lines, rems }); }
  const C = Ds.filter(D => !PCOFF.has(D.k)).map(D => PCC.get(D.k)), l = C.flatMap(c => c.l).sort((p, q) => p.a - q.a || p.k - q.k), ys = [...new Set(l.map(x => x.y))].sort(), out = [];
  PF.n = Object.fromEntries(PFK.map(([k]) => [k, C.reduce((n, c) => n + c.n[k], 0)])); [...$("pflt").querySelectorAll("em")].forEach((e, j) => { e.textContent = C.reduce((n, c) => n + c.em[j], 0); }); pfTab();
  for (const y of ys) { if (ys.length > 1) { const h = document.createElement("h3"); h.textContent = y; out.push(h); } out.push(...l.filter(x => x.y === y).map(x => x.e)); }
  if (!out.length) { const p = document.createElement("p"); p.className = "note"; p.textContent = !C.length ? "All cards are hidden. Press the calendar icon beside Planner to choose Cals." : C.some(c => Object.values(c.n).some(Boolean)) ? "Everything in this list is hidden. Press Planner above to choose what shows." : "No breaks or holidays in these Cals."; out.push(p); } return out; }
// PTO-718: the calendar icon at the right of the Planner tab. Which of the Cals that are on have their cards listed; nothing else follows it. PCOFF: the ones left out, until they are turned off
const PCOFF = new Set();
function pcalTidy() { for (const k of PCOFF) if (!SCN.on.has(k)) PCOFF.delete(k); if (!SHDS || SHON) pcalShut(); $("pcal-b").classList.toggle("cut", PCOFF.size > 0); }
function pcalDraw() { const w = $("pcal"), at = w.contains(document.activeElement) ? document.activeElement.dataset.k : null, h = document.createElement("h3"); h.id = "pcal-h"; h.textContent = "List Cards From";
  w.replaceChildren(h, ...SHDS.map(D => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = D.k; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", !PCOFF.has(D.k)); b.innerHTML = '<u></u><b></b><em></em><i class="swt"></i>';
    b.querySelector("u").style.background = `var(--pl${D.k})`; b.querySelector("u").dataset.l = "ABCD"[D.k]; b.querySelector("b").textContent = scnName(D.k); b.querySelector("em").textContent = PCC.get(D.k).l.length; return b; })); if (at !== null) w.querySelector(`[data-k="${at}"]`)?.focus(); }
function pcalShut(back) { const w = $("pcal"), b = $("pcal-b"); if (w.hidden) return; w.hidden = true; b.setAttribute("aria-expanded", "false"); if (back) b.focus(); }
{ const w = $("pcal"), b = $("pcal-b"), out = ev => { if (!w.contains(ev.target) && !b.contains(ev.target)) pcalShut(); };
  b.addEventListener("click", () => { if (!w.hidden) return pcalShut(); if (!SHDS || SHON) return; pcalDraw(); w.hidden = false; b.setAttribute("aria-expanded", "true"); const r = b.getBoundingClientRect(), t = b.previousElementSibling.getBoundingClientRect(); w.style.left = Math.max(8, Math.min(t.left, innerWidth - w.offsetWidth - 8)) + "px"; w.style.top = r.bottom + 5 + "px"; if (b.matches(":focus-visible")) w.querySelector("button").focus(); });
  w.addEventListener("click", ev => { const q = ev.target.closest("button"); if (!q) return; const k = +q.dataset.k; if (!PCOFF.delete(k)) PCOFF.add(k); paintMany(SHDS); pcalDraw(); });
  w.addEventListener("keydown", ev => { const d = { ArrowDown: 1, ArrowUp: -1 }[ev.key], l = [...w.querySelectorAll("button")]; if (ev.key === "Tab") { ev.preventDefault(); return pcalShut(true); } if (!d) return; ev.preventDefault(); l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); });
  document.addEventListener("pointerdown", out, true); document.addEventListener("focusin", out); addEventListener("resize", () => pcalShut());
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !w.hidden) { ev.preventDefault(); ev.stopPropagation(); pcalShut(true); } }, true); }
function pcAs(c, fn) { const sig = c._sig; eachCal([+c.dataset.k], () => { renderSugs(); const o = pcOwn()[+c.dataset.x]; if (o && pcSig(o) === sig) fn(o); }); }
const pcDo = (c, b) => pcAs(c, o => o.querySelectorAll("button")[+b.dataset.j].click());
function pcName(c, b) { nameFor({ ...c._nm, kind: `${c._nm.kind} in ${scnName(+c.dataset.k)}`, save: v => pcAs(c, o => o._nm.save(v)) }, c.querySelector(".ttl"), () => $("shr").querySelector(`[data-fk="${b.dataset.fk}"]`)?.focus({ preventScroll: true })); }
// On a phone the row of Cals is in another pane, so the list says itself which color is which: a line over the cards, and the Cal's letter in each square
function pcKey(Ds) { const p = document.createElement("p"); p.className = "pckey"; for (const D of Ds) { const s = document.createElement("span"), u = document.createElement("u"); u.className = "cq"; u.dataset.l = "ABCD"[D.k]; u.style.background = `var(--pl${D.k})`; s.append(u, scnName(D.k)); p.append(s); } return p; }
$("shr").addEventListener("click", ev => { const c = ev.target.closest(".bk[data-k]"), b = ev.target.closest("button"); if (!c) return; if (b?.matches(".pen")) return pcName(c, b); if (b && !b.matches(".ttl")) return pcDo(c, b); if (getSelection().isCollapsed) hlTo(+c.dataset.a, +c.dataset.b, +c.dataset.a); });
function shCards(MP) { const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt !== undefined) e.textContent = txt; return e; }, mine = x => YF.sug.has(yearOf(x.a)) || YF.sug.has(yearOf(x.b)), R = shRuns(MP).filter(mine), O = shOffers(MP);
  // A card as the Planner's (PTO-626): its band says whose PTO the break takes; then a row a Cal: its name, its own strip of the days, its PTO days
  const card = (x, offer) => { const D = range(x.a, x.b), days = MP.map((q, k) => offer ? x.cost[k] : D.filter(i => q.cls.get(i) === "p")), pay = MP.filter((q, k) => days[k].length), nm = shName(MP, x), give = !offer && days.some(l => l.some(i => !isPast(i)));
    const c = el("div", "bk" + (offer ? " of" : pay.length ? " auto" : " fr free")), w = el("div", "bkw"), t = cardTo(nm), who = el("div", "shw"); c.setAttribute("role", "group"); c.setAttribute("aria-label", nm); t.dataset.fk = "c" + x.a;
    c.addEventListener("click", ev => { if (!ev.target.closest("button:not(.ttl)") && getSelection().isCollapsed) hlTo(x.a, x.b, x.a); });
    w.append(t, el("span", "", plural(x.n, "Day")));
    if (offer || give) { const b = el("button", offer ? "bkg" : "bkr", offer ? x.over ? "Take Anyway" : "Take" : "\u00d7"); b.type = "button"; b.dataset.fk = "t" + x.a; b.title = offer ? x.over ? `Use these PTO days, past the balance of ${MP.filter((q, k) => x.short[k] > 0).map(q => q.name).join(" and ")}` : "Use these PTO days in every Cal shown" : "Give back the PTO days of this break in every Cal shown"; b.setAttribute("aria-label", `${offer ? b.textContent : "Give back"}: ${nm}, ${rng(x.a, x.b, monDay)}`); b.addEventListener("click", () => shTake(MP, days, offer)); w.append(b); }
    
    const same = !pay.length && D.every(i => MP.every(q => q.cls.get(i) === MP[0].cls.get(i)));   // the same days off in every Cal, none by PTO: one row says it
    (same ? MP.slice(0, 1) : MP).forEach((q, k) => { const n = days[k].length, r = el("div", "shc"), d = el("span", "bkd" + (D.length > 8 ? " m" : "")), no = offer && x.short[k] > 0; r.style.setProperty("--lc", `var(--pl${q.k})`); d.style.setProperty("--c", D.length); d.setAttribute("aria-hidden", "true");
      for (const i of D) { const v = q.cls.get(i) ?? "w", e = el("span", v === "p" ? "p" : v === "e" ? "a" : v === "h" ? "h" : v === "w" ? "o" : "", D.length <= 12 || i === x.a || i === x.b || v !== (q.cls.get(i - 1) ?? "w") ? String(dateOf(i).getDate()) : ""); e.title = `${same ? "Every Cal shown" : q.name}, ${monDay(i)}: ${v === "p" ? "PTO" : v === "e" ? "pre-approved PTO" : v === "h" ? "holiday" : v === "w" ? "a workday, would take PTO" : "day off"}`; if (i === x.a || dateOf(i).getDate() === 1) { e.classList.add("hm"); e.append(el("span", "mo", MSH[dateOf(i).getMonth()])); } d.append(e); }
      const m = el("span", "shn", n ? `${offer ? "+" : ""}${n} PTO` : offer && D.some(i => q.cls.get(i) === "p") ? "Already Off" : "No PTO"); if (no) m.append(el("em", "", `${plural(x.short[k], "day")} short`)); const l = el("span", same ? "shl all" : "shl", same ? MP.length === 2 ? "Both Cals" : `All ${MP.length} Cals` : q.name); l.title = MP.map(z => same ? z.name : "").filter(Boolean).join(", ") || q.name; r.append(l, d, m); who.append(r); });
    c.append(w, who); return c; };
  const none = t => el("p", "note", t), sum = R.reduce((n, x) => n + x.n, 0), withP = R.filter(x => x.pto).length;
  return [el("h3", "", "Shared Breaks"), none(R.length ? `${plural(R.length, "break")}, ${withP ? withP === R.length ? "all" : withP : "none"} with PTO; ${plural(sum, "day")} off` : "These Cals share no break of three days or more yet."), ...R.map(x => card(x, false)),
    el("h3", "", "Within Reach"), none(O.length ? "The dashed days, taken as PTO, make or lengthen a shared break" : "No more days would join a shared break."), ...O.map(x => card(x, true))]; }
// Take or give back the days in each Cal: each is put on the page, changed and kept, as a click on its track in the Timeline does (tlPick), and the page returns to the one it was on
function shTake(MP, days, take) { eachCal(MP.filter((D, x) => days[x].some(i => !isPast(i))).map(D => D.k), k => { for (const i of days[MP.findIndex(D => D.k === k)]) { if (isPast(i)) continue; if (take) { if (isWork(i) && !PTO.has(i)) put(i, claimOf(i) || { k: "h" }); } else if (PTO.has(i)) { const p = PART.get(i); if (p) p.keep = false; letGo(i); } } ptoChanged(); }); }
// The lines' size, from the day's: 7px with 5px between, in Month up to 11px and 7px as the day grows; thinner where they would reach the date. Then the names that clear a day's highest line
function calFit() { if (!CAL_MP) return; const c = [...CELLS.values()].find(b => b.offsetHeight > 0 && !b.classList.contains("gone")); if (!c) return;
  const y = $("year"), N = CAL_MP.length, H = c.offsetHeight, t = c.querySelector(".top"), room = H - 3 - t.offsetTop - t.offsetHeight, lb = room < 45 ? 2 : 3, cl = (lo, v, hi) => Math.max(lo, Math.min(v, hi)); let w = 7, g = 5;
  if (moOn()) { w = cl(7, (H - 50) * .17, 11); g = cl(5, (H - 50) * .11, 7); } const f = Math.min(1, (room - lb) / (N * w + (N - 1) * g)); w *= f; g *= f;
  for (const [k, v] of [["--ln", w], ["--lg", g], ["--lb", lb]]) y.style.setProperty(k, v.toFixed(2) + "px");
  for (let h = 1; h <= 4; h++) y.dataset["f" + h] = cl(0, Math.floor((room - lb - h * w - (h - 1) * g - 3) / 14.2), 2); }
new ResizeObserver(calFit).observe($("year"));
// The plans shown, a chip each (on or off; the last one on stays), and each plan's figures for the first year shown: its name shows it alone
function paintCmp(MP) { const h = $("cmph"); if (!MP) { if (!h.hidden) { h.hidden = true; h.innerHTML = ""; h._v = ""; } return; }
  const figs = MP.map(D => { const q = [...D.yrs.values()][0] || { pto: 0, off: 0, n: 0, rem: 0 }, nm = esc(D.name), u = D.hrs ? "PTO hours" : "PTO days";
    return `<div class="fig" style="--lc:var(--pl${D.k})"><button type="button" class="fn" data-solo="${D.k}" title="Show ${nm} alone, to change it">${nm}</button><span class="sh${q.rem < 0 ? " ov" : ""}">${D.show(Math.abs(q.rem))} ${q.rem < 0 ? "short" : "remaining"}</span>`
      + `<div class="mx"><span><em>${D.show(q.pto)}</em> ${u}</span><span><em>${q.off}</em> ${q.off === 1 ? "day off" : "days off"}</span><span><em>${q.n}</em> ${q.n === 1 ? "break" : "breaks"}</span><span><em>${boost(q.off, q.pto) || "0%"}</em> boost</span></div></div>`; }).join("");
  const v = `<div class="figs" style="--n:${MP.length}">${figs}</div>`; if (h._v !== v) { h._v = v; h.innerHTML = v; } h.hidden = false; }
$("cmph").addEventListener("click", ev => { const s = ev.target.closest("[data-solo]"); if (s) scnShow(+s.dataset.solo); });
// The hover on a day while several plans are on: the day, then a line a plan (what it has used and has left that day), a plan short in red
function calTip(i) { const MP = CAL_MP; if (!MP) return null; const ev = at(i).filter(visible), allP = MP.every(D => D.cls.get(i) === "p"), some = MP.filter(D => D.cls.get(i) === "p");
  const head = [dy(i), allP ? `PTO in all ${MP.length} Cals` : some.length ? `PTO in ${some.map(D => D.name).join(", ")}` : "", MP.some(D => D.AC.pay.has(i)) ? "Payday" : "", CELLS.get(i)?.classList.contains("useby") ? "Last day to use your carryover" : "", ...ev.slice(0, 6).map(e => "• " + e.n)].filter(Boolean);
  const rows = MP.map(D => { const a = D.AC.at.get(i), q = D.ubs.find(x => x.i === i); if (!a) return null; return { t: `${D.name}: ${balAmt(a.used)} used, ${a.v < 0 ? balAmt(-a.v) + " short" : balAmt(a.v) + " remaining"}${D.AC.ahead.has(i) ? ", ahead of accrual" : ""}${q ? `; ${q.s}` : ""}`, sh: a.v < 0 }; }).filter(Boolean);
  return { head, rows }; }

$("year").addEventListener("click", ev => {
  const b = ev.target.closest(".day"); if (!b) return; if (HR_HELD) { HR_HELD = false; return; }   // PTO-050: the click that ends a long press
  const i = +b.dataset.i, gh = !!b._ghost || !YS.has(yearOf(i));   // PTO-204: a greyed day of another year is view only
  if (ev.altKey) return;   // PTO-212 (Lief, chat 102): Alt (Option) does nothing
  if (calMany()) return dayPick(i, gh);   // PTO-592
  if (SELMODE || (MACK ? ev.metaKey : ev.ctrlKey)) return gh ? undefined : ctrlPick(i, ev.shiftKey);   // PTO-212, PTO-213: Ctrl (Cmd on a Mac), or a tap in Select Days, selects
  if (!gh && ev.shiftKey && LASTI !== null) return shiftPick(i);
  if (SELD.size) { SELD.clear(); tlCand(); }   // a plain click leaves the selection
  dayPick(i, gh); if (!gh) LASTI = i;
});
$("year").addEventListener("mousedown", ev => { if (ev.shiftKey || ev.ctrlKey || ev.metaKey) ev.preventDefault(); });   // no text is selected across the days
function dayPick(i, gh) { selDay = i; HLB = null; SELA = gh ? null : i; BR = null; GRP = new Set(); tlCand();   // a day pressed, on the calendar or on the Timeline (PTO-438)
  if (calMany()) { refreshYear(); renderDetail(); return; }   // PTO-592: with several plans on the calendar a day is only selected; a plan's name shows it alone, to change it
  if (isWork(i) && !gh) { if (PTO.has(i)) unclick(i); else { put(i, claimOf(i) || { k: "h" }); const p = PART.get(i); if (p) p.keep = true; } }   // PTO-050: a click fills a part day, the next clears the day. K1 to K6. D2: a click on the workday of a reminder or an On Planner event takes that day as its own
  if (!gh && (isWork(i) || PTO.has(i))) ptoChanged();
  else { refreshYear(); renderDetail(); renderSum(); }   // the tab stays where it is (Lief, chat 58)
}

// ---------- PTO-434 (Lief, chat 94): Basic and Advanced ----------
// The page opens in Basic; the choice is kept in this browser (MODE_KEY). Basic is a view: every setting keeps applying, and settings made in Advanced that it hides are named
// by a quiet notice beside the toggle (advUsed). Basic shows the window's first year alone: the years Calendar View had are put back on leaving it (BAS). Auto Maxxer's strategies
// move into a box of their own in the settings row (#p-amx, #amx-b) and back; their day count is not shown, all days unless Advanced set another. The left pane, the Timeline and Year are Advanced.
// PTO-653 (Lief, 12/31/2026): Compare is Advanced with everything that takes more than one Cal: the Cal buttons, several Cals at once, Reset All Calendars, Auto Maxxer for
// several (PTO-605) and the shared breaks (PTO-607). PTO-727 (Lief, 01/01/2027): Basic and Advanced keep the one Cal that is on, whichever it is, and its name stands in yellow under Compare; while
// several are on neither can be chosen (modeHeld). So several Cals on are always in Compare. MODE_KEY keeps { m, kept }; MODE_OLD, the mode alone until Compare
const MODE_KEY = "pto-planner.mode.v2", MODE_OLD = "pto-planner.mode.v1"; let BASIC = false, CMP = false; const BAS = { ys: null, yf: null };
const ADV = [["week2", "Shifts"], ["rot", "Shifts"], ["carry", "Carryover"], ["useBy", "Carryover"], ["pin", "Accruals"], ["hrs", "Hours"], ["part", "Hours"], ["hunit", "Hours"], ["start", "Custom Range"], ["pro", "Prorate PTO"], ["hand", "Carryover"], ["renew", "PTO renewal date"],
  ["mand", "Blackout"], ["pre", "Pre-approved PTO"], ["pers", "Reminders"], ["cal.st", "State holidays"], ["cal.sd", "State holidays"], ["cal.leaf", "Events"], ["cal.ev", "Events"], ["cal.uh", "Events"], ["auto.n", "Auto Maxxer's day count"], ["auto.w", "Auto Maxxer's timeframe"], ["away", "Released cards"]];
function advUsed() { if (!SCN_DEFAULT) return []; const d = JSON.parse(SCN_DEFAULT), n = snapshot(), at = (o, k) => k.split(".").reduce((v, q) => v == null ? v : v[q], o), out = [];
  for (const [k, w] of ADV) if (JSON.stringify(at(n, k) ?? null) !== JSON.stringify(at(d, k) ?? null) && !out.includes(w)) out.push(w); return out; }
const moreCals = () => SCN.list.map((L, k) => k !== SCN.cur && (L.data || L.name) ? scnName(k) : "").filter(Boolean), andList = l => l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}` : l[0] || "";
const stayNote = () => { const l = CMP || BASIC ? [] : moreCals(); return l.length ? `${andList(l)}, in Compare, ${l.length > 1 ? "stay as they are" : "stays as it is"}` : ""; };   // a Reset outside Compare is the shown Cal's
const calNow = () => !CMP && !SHV && (SCN.cur || moreCals().length) ? scnName(SCN.cur) : "", calNamed = () => CMP || !SHV && SCN.cur > 0;   // the Cal shown outside Compare, once there is more than one to tell apart; calNamed: pages, files and the Timeline say which Cal they are of
const modeHeld = () => CMP && SCN.on.size > 1;
const CALGOES = "PTO days, settings, holidays, events, reminders, Blackout dates, its name and the dates shown";   // what planReset clears
function paintMore() { for (const e of document.querySelectorAll("#menu-rall, #rallwin-h, #rall-ok, .rallnm")) e.textContent = rallSay(); { const m = $("menu-rall"); m.title = `Put ${CMP ? "all four Cals back to their defaults" : !BASIC && calNow() ? `${calNow()} back to its default` : "everything back to its default"}; a window asks first`; } const c = $("calcdef"), now = calNow(), held = modeHeld(), q = $("cmp-n"); if (!c.dataset.arm) c.textContent = calcSay(); c.title = held ? "Works with one Cal. Turn off the others first" : BASIC ? "Puts every setting back to its default, and clears your PTO days" : `Puts all of ${scnName(SCN.cur)} back to its defaults, its plan too. Other Cals stay`; if (held) c.setAttribute("aria-disabled", "true"); else c.removeAttribute("aria-disabled");
  for (const e of document.querySelectorAll(".calcnm")) e.textContent = calcSay();
  q.hidden = !now; q.textContent = now; $("mtog").classList.toggle("more", !!now); $("md-c").title = now ? `Working on ${now}. Compare has all four Cals` : "Everything in Advanced, with up to four Cals side by side";
  for (const [id, t] of [["md-b", "Only what most plans need, on one screen"], ["md-a", "Every setting, the Timeline, and events"]]) { const b = $(id); if (held) b.setAttribute("aria-disabled", "true"); else b.removeAttribute("aria-disabled"); b.title = held ? `${b.dataset.w} works with one Cal. Turn off the others first` : t; } 
  if (cmpSay.on && !cmpSay.on()) cmpSay(""); }
$("calcdef").addEventListener("click", ev => { if (!modeHeld()) return; ev.preventDefault(); ev.stopImmediatePropagation(); cmpSay(`${calcSay()} works with one Cal. Turn off the others first.`, modeHeld); }, true);   // before its own listener: a press says why
function cmpSay(t, on = null) { const e = $("cmp-say"); clearTimeout(cmpSay.t); cmpSay.on = on; e.textContent = t; e.hidden = !t; if (t) cmpSay.t = setTimeout(() => cmpSay(""), 6000); }   // why a control waits, said on a press for as long as on() holds (PTO-727): Basic and Advanced while several Cals are on, PTO Boost's reset too. The menu's works on the Cal showing, whichever it is (PTO-742, Lief, 01/02/2027; Cal A alone until v2.2.61)
function paintMode() { paintMore(); $("md-b").setAttribute("aria-pressed", BASIC); $("md-a").setAttribute("aria-pressed", !BASIC && !CMP); $("md-c").setAttribute("aria-pressed", CMP); const u = BASIC ? advUsed() : [], e = $("adv-n");
  e.hidden = !u.length; e.title = u.length ? `Set in Advanced and still applied here: ${u.join(", ")}.` : ""; $("mtog").classList.toggle("used", u.length > 0); }   // PTO-585: the Advanced half yellow, Settings In Use under it
// PTO-728 (Lief, 01/01/2027; a trial): the first time in Compare the four Cals have the yellow guide and the Planner lists no cards, until a second Cal is on and Find Shared Breaks is pressed.
// It ends there, or when Compare is left. CSEEN: it is over, kept with the mode; a browser that has used Compare, or has plans in several Cals, has seen it
let CFIRST = false, CSEEN = false;
function cFirst(on) { if (on === CFIRST) return; CFIRST = on; if (!on) CSEEN = true; document.body.classList.toggle("cfirst", on); pfShut(); if (SHDS) paintMany(SHDS); modeKeep(); }
const modeKeep = () => { try { localStorage.setItem(MODE_KEY, JSON.stringify({ m: CMP ? "cmp" : BASIC ? "basic" : "adv", kept: [...AMOFF], seen: CSEEN })); } catch (e) {} };
function setMode(m, keep = true) { const B = document.body.classList, basic = m === "basic", cmp = m === "cmp";
  if (CMP && !cmp) { amFlush(); if (SCN.arm) scnArm(false); scnShow(SCN.cur); CMP = false; B.remove("cmp"); cFirst(false); }
  if (basic !== BASIC) { const home = atHome(); BASIC = basic;
    if (basic) { if (TLON) setView(false); if (YRON) { setYr(false); YR.want = true; } // PTO-312 (Lief, chat 103): Basic opens on Month; on 2 or 3 where they fit (PTO-547, PTO-660: moSpan)
      if (ST === null) { BAS.ys = [...YS]; BAS.yf = Object.fromEntries(Object.entries(YF).map(([k, v]) => [k, [...v]])); const y0 = Y0(); if (!(YS.size === 1 && YS.has(y0) && Object.values(YF).every(v => v.size === 1 && v.has(y0)))) { viewYears([y0]); viewChanged(); } } }
    else { if (BAS.ys && ST === null) { viewYears(BAS.ys); for (const k in BAS.yf) { YF[k].clear(); BAS.yf[k].forEach(y => YF[k].add(y)); } viewChanged(); } BAS.ys = BAS.yf = null; if (YR.want) setYr(true); }
    B.toggle("basic", basic); MO.fit = basic; if (basic) moSpan();   // PTO-547 (Lief, chat 106), PTO-660: Basic opens on the months that fit
    paintPanes(); paintVtog(); if (NARROW.matches) goPane("cal", true); if (home) requestAnimationFrame(calTop); requestAnimationFrame(sdots); }
  if (cmp && !CMP) { CMP = true; B.add("cmp"); }
  rowPlace(); renderAuto(); paintMode(); tlSync(); if (keep) modeKeep(); }
// The mode as the page opens. Plans kept before Compare was built (no MODE_KEY yet) open in it where the page showed another Cal or several, or where Advanced had plans in the other Cals, so all of them are in reach at once
function modeInit() { const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, isK = k => Number.isInteger(k) && !!SCN.list[k], l = v => Array.isArray(v) ? v.filter(isK) : []; let o = null; try { o = JSON.parse(read(MODE_KEY)); } catch (e) {}
  const many = SCN.on.size > 1 || SCN.cur !== 0, old = read(MODE_OLD) === "adv" ? "adv" : "basic"; if (!o || !["basic", "adv", "cmp"].includes(o.m)) o = null;
  if (o) for (const k of l(o.kept)) AMOFF.add(k);
  CSEEN = many || moreCals().length > 0 || (!!o && (!!o.seen || (o.m === "cmp" && !("seen" in o))));
  setMode(SCN.on.size > 1 ? "cmp" : o ? o.m : many || (old === "adv" && moreCals().length) ? "cmp" : old, false); if (CMP && !CSEEN) cFirst(true); }   // several on are Compare's, whatever mode another tab kept
// PTO-434 (Lief, chat 94): the dots under the settings row while it scrolls sideways: one a box shown, the box whose left edge is nearest the row's own filled; a press brings its box in
function sdots() { const st = $("strip"), e = $("sdots"), bx = [...st.children].filter(b => b.offsetParent !== null), on = st.scrollWidth > st.clientWidth + 2; e.hidden = !on; if (!on) return;
  const pad = parseFloat(getComputedStyle(st).paddingLeft) || 0, k = bx.reduce((m, b, j) => Math.abs(b.offsetLeft - pad - st.scrollLeft) < Math.abs(bx[m].offsetLeft - pad - st.scrollLeft) ? j : m, 0), at = st.scrollLeft + st.clientWidth >= st.scrollWidth - 2 ? bx.length - 1 : k;
  if (e.childElementCount !== bx.length) e.innerHTML = bx.map(b => `<button type="button" aria-label="${esc(b.querySelector("h2")?.textContent.trim() || "Box")}"></button>`).join("");
  [...e.children].forEach((d, j) => { d.setAttribute("aria-current", j === at); d.onclick = () => st.scrollTo({ left: bx[j].offsetLeft - pad, behavior: "smooth" }); }); }
$("strip").addEventListener("scroll", () => requestAnimationFrame(sdots), { passive: true }); addEventListener("resize", () => requestAnimationFrame(sdots));
for (const [id, m] of [["md-b", "basic"], ["md-a", "adv"], ["md-c", "cmp"]]) $(id).addEventListener("click", ev => { const w = ev.currentTarget.dataset.w; if (m !== "cmp" && modeHeld()) return cmpSay(`${w} works with one Cal. Turn off the others first.`, modeHeld); setMode(m); if (CMP && !CSEEN) cFirst(true); });

// ---------- PTO-050 (Lief, chat 88): part days ----------
// In Hours, a right click on a workday from today on (the menu key, or a press and hold on a phone) opens the hours of that day: a count
// in quarter hours, the whole day, or none. Nothing changes until one is pressed. A whole PTO day cut to hours is released as a click would.
let HR_HELD = false, HR_I = null;
const hrAble = b => b && S.hrs.on && !b._ghost && YS.has(yearOf(+b.dataset.i)) && isWork(+b.dataset.i);
function hrPopShut(back) { const w = $("hrpop"); if (w.hidden) return; w.hidden = true; const c = CELLS.get(HR_I); HR_I = null; if (back && c) c.focus({ preventScroll: true }); }
function hrPopAt() { const w = $("hrpop"), c = CELLS.get(HR_I); if (w.hidden || !c) return; const r = c.getBoundingClientRect(), W = w.offsetWidth, H = w.offsetHeight;
  w.style.left = Math.max(8, Math.min(r.left, innerWidth - W - 8)) + "px"; w.style.top = Math.max(8, r.bottom + 6 + H > innerHeight - 8 ? r.top - H - 6 : r.bottom + 6) + "px"; }
const hrVal = () => { const n = Number($("hr-n").value); return n > 0 ? Math.min(lenOf(HR_I), Math.max(.25, qh(n))) : null; };
function hrPaint() { const v = hrVal(); $("hr-use").textContent = v === null ? "Use hours" : `Use ${hrTxt(v)}`; $("hr-use").disabled = v === null; }
function hrPopOpen(i, touch) { const L = lenOf(i), p = PART.get(i), w = $("hrpop"); HR_I = i;
  $("hr-day").textContent = dy(i); $("hr-of").textContent = `of ${hrTxt(L)}`; $("hr-n").value = numShow(p ? p.h : PTO.has(i) ? L : Math.max(.25, qh(L / 2)));
  $("hr-none").hidden = !p && !PTO.has(i); w.hidden = false; hrPaint(); hrPopAt(); if (touch) $("hr-use").focus({ preventScroll: true }); else { $("hr-n").focus({ preventScroll: true }); $("hr-n").select(); } }
function hrTake(h) { const i = HR_I; if (i === null || !isWork(i)) return hrPopShut();
  if (h >= lenOf(i)) { PART.delete(i); if (!PTO.has(i)) put(i, claimOf(i) || { k: "h" }); } else { unclick(i); if (h > 0) PART.set(i, { h, keep: false }); }
  selDay = i; hrPopShut(true); ptoChanged(); scnKeep(); }
// PTO-212, PTO-213 (Lief, chat 102): a right click, or a press and hold on a phone, opens Day Status; in Hours its Hours entry opens this window
$("year").addEventListener("contextmenu", ev => { const b = ev.target.closest(".day"); if (!b || calMany() || b._ghost || !pickable(+b.dataset.i)) return; ev.preventDefault(); if (DS.i !== +b.dataset.i || $("dsmenu").hidden) dsOpen(+b.dataset.i, b.getBoundingClientRect(), HR_HELD); });
{ let tm = 0, at = null; const off = () => { clearTimeout(tm); tm = 0; };
  $("year").addEventListener("pointerdown", ev => { HR_HELD = false; off(); if (ev.pointerType === "mouse") return; const b = ev.target.closest(".day"); if (!b || b._ghost || !pickable(+b.dataset.i)) return; at = [ev.clientX, ev.clientY];
    tm = setTimeout(() => { tm = 0; HR_HELD = true; if (DS.i !== +b.dataset.i || $("dsmenu").hidden) dsOpen(+b.dataset.i, b.getBoundingClientRect(), true); }, 500); });
  $("year").addEventListener("pointermove", ev => { if (tm && Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) > 10) off(); });
  for (const e of ["pointerup", "pointercancel"]) addEventListener(e, off);
  addEventListener("scroll", () => { off(); hrPopAt(); }, true); addEventListener("resize", hrPopAt); }
document.addEventListener("pointerdown", ev => { if (!$("hrpop").contains(ev.target)) hrPopShut(); }, true);
$("hrpop").addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); hrPopShut(true); } else if (ev.key === "Enter" && ev.target === $("hr-n")) { ev.preventDefault(); const v = hrVal(); if (v !== null) hrTake(v); } });
$("hrpop").addEventListener("focusout", ev => { if (!HR_HELD && ev.relatedTarget && !$("hrpop").contains(ev.relatedTarget)) hrPopShut(); });
$("hr-n").addEventListener("input", hrPaint);
for (const [id, d] of [["hr-dn", -.25], ["hr-up", .25]]) $(id).addEventListener("click", () => { const v = hrVal() ?? 0; $("hr-n").value = numShow(Math.min(lenOf(HR_I), Math.max(.25, v + d))); hrPaint(); });
$("hr-use").addEventListener("click", () => { const v = hrVal(); if (v !== null) hrTake(v); }); $("hr-all").addEventListener("click", () => hrTake(lenOf(HR_I))); $("hr-none").addEventListener("click", () => hrTake(0));

// ---------- PTO-212, PTO-213 (Lief, chat 102): Shift and Ctrl clicks, the selection, and Day Status ----------
// Shift+click: every workday from the day last clicked to this one takes the state the clicked day takes (K1 to K6; D2 takes a reminder's or an
// On Planner event's day as its own); days off are crossed and keep theirs; PTO stops before a Blackout day, the days picked do not (PTO-669). The cards follow the usual rules.
// Ctrl+click (Cmd+click on a Mac, where Ctrl+click is the right click) puts a day in the selection or takes it out, under the same limits, and
// changes nothing; with Shift it adds the run. Alt does nothing. A right click, or a press and hold on a phone, on a day of the calendar or the
// Timeline opens Day Status: for the selection when the day is in it, else for that day. On a phone Select Days makes a tap select.
const pickable = i => !SHV && inRange(i) && i >= floorI() && !isPast(i) && YS.has(yearOf(i)), blkAt = i => MAND.has(i) || PRE.has(i) || wrkAt(i);
function runOf(a, b, all) { const out = [], st = a <= b ? 1 : -1; for (let i = a; ; i += st) { if (!pickable(i) || (!all && blkAt(i))) break; out.push(i); if (i === b) break; } return out; }
// all: Blackout days too, for picking. PTO-669 (Lief, 12/30/2026: "three adjoining blackout dates ... unable to select all three with a shift click"): from a Blackout day Shift+click only picks, and that day stays the start
function shiftPick(i) { if (!pickable(i)) return; const all = runOf(LASTI, i, true);
  if (blkAt(LASTI)) { SELD.clear(); selDay = i; HLB = SELA = BR = null; GRP = new Set(all); selDraw(); renderDetail(); return; }
  const run = runOf(LASTI, i), work = run.filter(isWork);
  const take = isWork(i) ? !PTO.has(i) : work.some(k => !PTO.has(k));
  for (const k of work) if (take && !PTO.has(k)) { put(k, claimOf(k) || { k: "h" }); const p = PART.get(k); if (p) p.keep = true; } else if (!take && PTO.has(k)) unclick(k);
  SELD.clear(); selDay = i; LASTI = i; SELA = PTO.has(i) ? i : null; BR = null; GRP = new Set(all); ptoChanged(); }
// PTO-654 (Lief, 12/30/2026): the day clicked just before (SELA, outlined) is the selection's first, as in a file list; while a selection is on, its days alone are outlined
// PTO-669 (Lief, 12/30/2026): GRP holds the days the last Shift+click or Ctrl+clicks set, or a Day Status entry set together. Two or more are outlined as a selection, and a right click on one of them is for all
const inSel = i => SELD.has(i) || (GRP.size > 1 && GRP.has(i)), selAll = () => [...(SELD.size ? SELD : GRP.size > 1 ? GRP : [])].filter(pickable).sort((a, b) => a - b);
const selDraw = () => { refreshYear(); tlCand(); yrSync(); };
function selFlip(i, run) { if (!pickable(i)) return;
  if (!run && !SELD.size && SELA !== null && SELA !== i && pickable(SELA) && !blkAt(SELA)) SELD.add(SELA); SELA = null; if (GRP.size > 1) for (const k of GRP) SELD.add(k); GRP = new Set();
  if (run && LASTI !== null) for (const k of runOf(LASTI, i, true)) SELD.add(k); else if (SELD.has(i)) SELD.delete(i); else SELD.add(i);
  LASTI = i; selDraw(); }
// PTO-656 (Lief, 12/30/2026): Ctrl+click gives a day the state of the current day, the one last clicked or set from Day Status (SELA): PTO as a plain click does, else its reminder, Blackout (Off Work or
// At Work) or holiday. An open day, or none (the page just opened, Escape), selects. BR holds that state while Ctrl+clicks follow, as long as its first day (a) has it; did: how to take back a day it set
function ctrlPick(i, run) { if (!pickable(i)) return;
  if (SELMODE || SELD.size) return selFlip(i, run);
  if (BR && dsOf(BR.a) !== BR.k) BR = null;
  if (!BR && SELA !== null && pickable(SELA) && dsOf(SELA) !== "clr") BR = { a: SELA, k: dsOf(SELA), w: !!wrkAt(SELA), did: new Map() };
  const b = BR; if (!b) return selFlip(i, run);
  const g = GRP.has(SELA) ? new Set(GRP) : new Set([SELA]), from = LASTI, got = k => b.k === "pto" ? PTO.has(k) || PART.has(k) : brHas(b.k, k);
  if (b.k === "pto") { if (run && LASTI !== null) shiftPick(i); else dayPick(i, false); }
  else { const days = []; if (run && LASTI !== null) for (let k = LASTI, st = i < LASTI ? -1 : 1; ; k += st) { if (!pickable(k) || (k !== LASTI && blkAt(k) && b.k !== "blk")) break; days.push(k); if (k === i) break; } else days.push(i);
    selDay = i; HLB = null; if (!run && b.did.has(i) && brHas(b.k, i)) brUndo(b, i); else brSet(b, days.filter(k => !brHas(b.k, k))); }
  if (run && from !== null) for (const k of range(Math.min(from, i), Math.max(from, i))) { if (got(k)) g.add(k); } else if (got(i)) g.add(i); else g.delete(i);
  GRP = g; BR = b; LASTI = i; SELA = i; selDraw(); }
const brHas = (k, i) => k === "rem" ? remAny(i) : k === "blk" ? !!blkAt(i) : !!holAt(i);
function brSet(b, days) { const can = days.filter(i => b.k !== "hol" || isWork(i) || (bankOn(i) && !blkAt(i))); if (!can.length) return ptoChanged();
  for (const i of can) { const h = bankOn(i); b.did.set(i, { h: HOLD.get(i), p: PART.get(i), t: at(i).filter(e => e instanceof Ent && e.tier < T_OFF).map(e => [e, e.tier]), c: !!h && US_CAL.has(h.id), x: !!h && US_HID.has(h.id) }); }
  dsApply(b.k, can, b.w); }
function brUndo(b, i) { const u = b.did.get(i), h = bankOn(i); b.did.delete(i);
  if (b.k === "rem") { const p = persAt(i); if (p) persDrop(p); for (const [e, t] of u.t) if (e.tier !== t) setEv(e, t); } if (b.k === "blk") blkCut(i);
  if (b.k === "hol" && !CO.delete(i) && h) S.bank[h.id] = INBANK[h.id] = false;
  if (h && (b.k === "hol" || b.k === "rem")) { if (u.c) US_CAL.add(h.id); if (u.x) US_HID.add(h.id); cycDrop(null); syncPkg(); }
  offBuild(); mandBuild(); if (isWork(i)) { if (u.h) put(i, u.h); if (u.p) PART.set(i, u.p); }
  schedChanged(); renderTree(); scnKeep(); }
const blkCut = i => { S.mand.list = S.mand.list.flatMap(r => { if (!mandOk(r) || i < mandIdx(r.a) || i > mandIdx(r.b)) return [r]; const o = [];
  if (i > mandIdx(r.a)) o.push({ ...r, b: isoOf(i - 1) }); if (i < mandIdx(r.b)) o.push({ ...r, a: isoOf(i + 1) }); return o; }); };
const persAt = i => PERS.find(p => p.ev.some(([k]) => k === i));
const dsOf = i => PTO.has(i) || PART.has(i) ? "pto" : blkAt(i) ? "blk" : holAt(i) ? "hol" : remAny(i) ? "rem" : "clr";
// PTO-633 (Lief, 12/30/2026): Reminder in Day Status and the Reminder step of Events are one thing. remEvs: the events (and US holidays the company doesn't give) that are Reminders on the day. remCand: what the entry
// makes one: a US holiday or an event of the day that is On Calendar, so that the reminder has its name; with none it is a date of the user's own. On Calendar itself is set in Events alone (Lief, 12/30/2026)
const isRem = e => !!e.pers || (e.tier === T_REM && !e.edge && visible(e)), remEvs = i => at(i).filter(e => !e.pers && isRem(e)), remAny = i => at(i).some(isRem), remDay = i => at(i).some(e => e.pers || (!PTO.has(i) && isRem(e)));
const remCand = i => at(i).find(e => e.bank ? bankState(e.bank) === T_ON : e instanceof Ent && e.tier === T_ON && !NO_MAJOR.has(topOf(e.home)));
// PTO-681 (Lief, 12/30/2026: Clear "should remove any items that were promoted from the events section"): what Clear takes back of the day's events: each that stands
// above where it loads. It goes back there (clrTo); one that loads as a Reminder goes to On Calendar, so that the day is clear, and the Reset in Day Details or the plan's brings it back. A state's own day (STD) is a holiday and stays
const clrTo = e => Math.max(T_ON, e.t0);
const clrEvs = i => at(i).filter(e => e.bank ? bankState(e.bank) === T_REM : e instanceof Ent && e.tier < clrTo(e) && STD.get(i) !== e.id);
const clrHol = i => holAt(i) && !(OFFEV.has(i) && !bankAt(i) && clrEvs(i).some(e => e.id === OFFEV.get(i).id));   // a holiday that Clear for several days leaves: any but an event set to Holiday
const bankOn = i => BANK.find(h => h.i === i);   // the US holiday dated i, on or not
function dsOpen(i, r, touch) { const m = $("dsmenu"), days = inSel(i) ? selAll() : [i]; DS.i = i; dsArm(false); DS.days = days; hrPopShut();
  const st = new Set(days.map(dsOf)), can = { pto: days.some(isWork), hol: days.some(k => !blkAt(k) && (isWork(k) || bankOn(k))), rem: true, blk: true, clr: days.length < 2 || !!clrSays(days) };
  const why = { pto: days.some(wrkAt) ? "Blackout allows no PTO here" : "No workday here to take", hol: "No workday here to make a holiday", clr: "Nothing to clear here. Holidays stay" };
  for (const b of m.querySelectorAll("[data-s]")) { const k = b.dataset.s;
    if (k in can) { b.setAttribute("aria-checked", st.size === 1 && st.has(k)); if (can[k]) { b.removeAttribute("aria-disabled"); b.title = ""; } else { b.setAttribute("aria-disabled", "true"); b.title = why[k]; } } }
  const hrs = days.length === 1 && !YRON && hrAble(CELLS.get(i)); $("ds-hrs").hidden = !hrs; $("ds-sel").hidden = !touch; $("ds-sel").textContent = SELMODE ? "Done Selecting" : "Select Days"; $("ds-sep").hidden = !hrs && !touch;
  m.hidden = false; dsPlace(r);   // the room for Clear's note is kept from the start, so that Confirm comes where Clear was pressed
  (m.querySelector('[aria-checked="true"]') || m.querySelector("[data-s]:not([aria-disabled])"))?.focus({ preventScroll: true }); }
function dsPlace(r) { const m = $("dsmenu"), W = m.offsetWidth, H = m.offsetHeight, n = $("ds-note"); n.textContent = DS.days.length > 1 ? clrSays(DS.days) : ""; n.hidden = !n.textContent; const F = m.offsetHeight; n.hidden = true; n.textContent = "";
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - W - 8)) + "px"; m.style.top = Math.max(8, r.bottom + 6 + F > innerHeight - 8 ? Math.min(r.top - H - 6, innerHeight - 8 - F) : r.bottom + 6) + "px"; }
// PTO-669: Clear for several days asks first, as the Resets do (Confirm), and says under it what goes. Holidays stay, of any kind but an event set to Holiday (PTO-681); for one day Clear takes a holiday too, without asking
function dsArm(on) { const b = $("dsmenu").querySelector('[data-s="clr"]'), n = $("ds-note"); if (on) b.dataset.arm = 1; else delete b.dataset.arm; b.textContent = on ? "Confirm" : "Clear"; n.textContent = on ? clrSays(DS.days) : ""; n.hidden = !on; if (on) { b.setAttribute("aria-label", "Confirm clearing"); } else b.removeAttribute("aria-label"); }
function clrSays(days) { const has = new Set(days), out = i => !has.has(i), c = (n, a, b = a + "s") => n ? [`${n} ${n === 1 ? a : b}`] : [], and = l => l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}` : l[0];
  const rem = [...new Set(days.map(persAt).filter(Boolean))], blk = days.filter(blkAt), evs = [...new Map(days.flatMap(clrEvs).map(e => [e.bank ? "b" + e.bank : e.id, e])).values()], n = t => evs.filter(e => (e.bank ? T_REM : e.tier) === t).length;
  const l = [...c(days.filter(i => PTO.has(i) || PART.has(i)).length, "PTO day"), ...c(rem.length + n(T_REM), "reminder"), ...c(blk.length, "blackout date"), ...c(n(T_OFFICIAL), "event set to Holiday", "events set to Holiday"), ...c(n(T_ON), "event you added", "events you added")]; if (!l.length) return "";
  const far = [...rem.filter(p => p.ev.some(([k]) => out(k) && !isPast(k))).map(p => p.named ? p.name : "Reminder"), ...evs.filter(e => e instanceof Ent && liveDays(e.id).some(d => out(d) && YS.has(yearOf(d)))).map(e => evName(e.n))];
  return `Clears ${and(l)}.${far.length ? ` ${and(far.length > 3 ? [...far.slice(0, 2), `${far.length - 2} more`] : far)} ${far.length > 1 ? "go from all their dates" : "goes from all its dates"}.` : ""}${days.some(clrHol) ? n(T_OFFICIAL) ? " Other holidays stay." : " Holidays stay." : ""}`; }
function dsShut(back) { const m = $("dsmenu"); if (m.hidden) return; m.hidden = true; const c = CELLS.get(DS.i); DS.i = null; if (back && c) c.focus({ preventScroll: true }); }
// One status for every day given. Each day takes only what it can: PTO a workday, a Company Holiday a workday or a US holiday's date, Blackout
// runs of the days given (days off inside them included), a reminder any day. Clear takes off what Day Status can put on.
function dsApply(k, days, work) { days = days.filter(pickable); let pers = false, tree = false;
  const drop = i => { if (PTO.has(i)) unclick(i); PART.delete(i); };
  if (k === "pto") for (const i of days) { if (isWork(i) && !PTO.has(i)) { put(i, claimOf(i) || { k: "h" }); const p = PART.get(i); if (p) p.keep = true; } }
  if (k === "rem") for (const i of days) { drop(i); if (remAny(i)) continue; const e = remCand(i); if (e) { if (e.bank) { US_CAL.delete(e.bank); cycDrop(null); } else setEv(e, T_REM); tree = true; } else { const d = dateOf(i), p = { id: ++persSeq, m: d.getMonth() + 1, d: d.getDate(), name: $("pers-form").dataset.default, named: false, mode: oneMode(yearOf(i)), ev: [] };
    place(p); PERS.push(p); PERS.sort((a, b) => a.m - b.m || a.d - b.d); pers = true; } }
  if (k === "hol") { for (const i of days) { if (blkAt(i)) continue; const h = bankOn(i); if (h) { if (!S.bank[h.id]) { S.bank[h.id] = INBANK[h.id] = true; US_HID.delete(h.id); US_CAL.delete(h.id); tree = true; } } else if (isWork(i)) CO.add(i); }
    if (tree) { cycDrop(null); syncPkg(); } offBuild(); }
  if (k === "blk") { const ds = days.filter(i => !blkAt(i)); let r = null; const runs = []; for (const i of ds) { if (r && i === r.b + 1) r.b = i; else runs.push(r = { a: i, b: i }); }
    for (const x of runs) { const q = work !== undefined && S.mand.list.find(r => mandOk(r) && r.name === "Blackout" && !r.t && !!r.w === work && (mandIdx(r.b) === x.a - 1 || mandIdx(r.a) === x.b + 1));   // PTO-656: a day beside a plain Blackout row joins it
      if (q) { if (mandIdx(q.b) < x.a) q.b = isoOf(x.b); else q.a = isoOf(x.a); continue; }
      if (S.mand.list.length >= MAND_MAX) break; S.mand.list.push({ name: "Blackout", a: isoOf(x.a), b: isoOf(x.b), ...(work ? { w: true } : {}) }); } }
  const all = k === "clr" && days.length > 1;   // the holidays stay
  if (k === "clr") for (const i of days) { drop(i); const p = persAt(i); if (p) { persDrop(p); pers = true; }
    if (!all && CO.delete(i)) offBuild(); const h = bankOn(i); if (!all && h && S.bank[h.id]) { S.bank[h.id] = INBANK[h.id] = false; cycDrop(null); syncPkg(); tree = true; }
    if (h && bankState(h.id) === T_REM) { US_CAL.add(h.id); cycDrop(null); tree = true; }
    if (!all && STD.delete(i)) { offBuild(); tree = true; }
    for (const x of clrEvs(i)) if (!x.bank) { for (const [d, h] of HOLD) if (h.k === "e" && h.id === x.id) HOLD.set(d, { k: "h", a: h.a }); setEv(x, clrTo(x)); offBuild(); tree = true; }   // PTO-681: on every date of it; PTO on its other dates stays, the user's own
    PRE.delete(i); blkCut(i); }
  SELD.clear(); SELMODE = false; SELA = null;
  if (tree) { offBuild(); evSync(); } schedChanged(); if (pers) { renderPersonal(); filtersChanged(); } if (tree) renderTree(); scnKeep(); }
$("dsmenu").addEventListener("click", ev => { const b = ev.target.closest("[data-s]"); if (!b || b.getAttribute("aria-disabled") === "true") return; const k = b.dataset.s, i = DS.i, days = DS.days;
  if (k === "hrs") { dsShut(false); return hrPopOpen(i, HR_HELD); }
  if (k === "sel") { SELMODE = !SELMODE; if (SELMODE) { for (const d of days) SELD.add(d); GRP = new Set(); } else SELD.clear(); dsShut(false); return selDraw(); }
  if (k === "clr" && days.length > 1 && !b.dataset.arm) return dsArm(true);
  dsShut(true); selDay = i; HLB = null; GRP = new Set(days.length > 1 && k !== "clr" ? days : []); dsApply(k, days); SELA = i; LASTI = i; BR = null; });
$("dsmenu").addEventListener("keydown", ev => { const l = [...$("dsmenu").querySelectorAll("[data-s]")].filter(b => !b.hidden), x = l.indexOf(document.activeElement);
  if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); dsShut(true); }
  else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); l[(x + (ev.key === "ArrowDown" ? 1 : l.length - 1)) % l.length].focus(); } });
document.addEventListener("pointerdown", ev => { if (!$("dsmenu").contains(ev.target)) dsShut(false); }, true);
addEventListener("scroll", ev => { if (!$("dsmenu").contains(ev.target)) dsShut(false); }, true);
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && $("dsmenu").hidden && (SELD.size || SELMODE || SELA !== null || GRP.size)) { SELD.clear(); SELMODE = false; SELA = BR = null; GRP = new Set(); selDraw(); } });   // Escape leaves the selection
// ---------- PTO-658 (Lief, 12/30/2026): renaming a break, a reminder or a Blackout date, by the pencil ----------
// One small window for every name (nameEdit), which knows nothing of what it names. The pencil opens it at the name; no right click does (PTO-668, Lief, 12/30/2026: "Remove it everywhere"). Rule K12.
// at: an element or a DOMRect; value: the name of its own, or ""; placeholder: the name it has without one, which stands in the field, selected, until there is one; save(name): "" puts that one back; back(): where the focus goes after a key
const NMED = { o: null, at: null, key: false };   // key: the last click came from the keyboard
function nameEdit(o) { nameShut(true); const w = $("nmpop"), n = $("nm-in"); NMED.o = o; NMED.at = o.at instanceof Element ? o.at.getBoundingClientRect() : o.at;
  $("nm-h").textContent = o.title; n.value = o.value || o.placeholder || ""; n.placeholder = o.placeholder || ""; n.maxLength = o.max || 60; w.hidden = false;
  $("nm-date").hidden = !o.date; $("nm-date").value = o.date?.value || ""; nmErr(""); if (o.date) n.setAttribute("aria-label", "Name"); else n.removeAttribute("aria-label");   // PTO-733: a reminder's window has its date too
  const r = NMED.at, W = w.offsetWidth, H = w.offsetHeight; w.style.left = Math.max(8, Math.min(r.left, innerWidth - W - 8)) + "px"; w.style.top = Math.max(8, r.bottom + 6 + H > innerHeight - 8 ? r.top - H - 6 : r.bottom + 6) + "px";
  const f = o.date ? $("nm-date") : n; f.focus({ preventScroll: true }); f.select(); }   // PTO-733 (Lief, 01/02/2027): a reminder's window starts on its date
const nmErr = msg => { const e = $("nm-err"), d = $("nm-date"); e.textContent = msg; e.hidden = !msg; if (msg) { d.setAttribute("aria-invalid", "true"); d.focus({ preventScroll: true }); d.select(); } else d.removeAttribute("aria-invalid"); };
function nameShut(keep, key) { const o = NMED.o; if (!o) return; const dt = keep && o.date ? $("nm-date").value.trim() : "", mv = dt && dt !== o.date.value ? o.date.check(dt) : null;   // a date that can't be: Enter says why, a press elsewhere leaves the old one; emptied, the old one stays
  if (mv?.err && key) return nmErr(mv.err); NMED.o = null; if (mv && !mv.err) o.date.save(mv); let v = $("nm-in").value.trim(); if (v === o.placeholder) v = ""; if ($("nmpop").contains(document.activeElement)) document.activeElement.blur(); $("nmpop").hidden = true;
  if (keep && v !== (o.value || "")) o.save(v); if (key) o.back?.();
  const b = document.activeElement; if (key && !NMED.key && b?.matches(".ren, .pen, .ttl")) { b.classList.add("byp"); for (const e of ["keydown", "blur"]) b.addEventListener(e, () => b.classList.remove("byp"), { once: true }); } }   // PTO-733: opened with the mouse, the pencil keeps no outline; by the keyboard it shows where the focus is
document.addEventListener("click", ev => { NMED.key = !ev.detail; }, true);
mdOn($("nm-date")); $("nm-date").addEventListener("input", () => nmErr(""));
$("nmpop").addEventListener("keydown", ev => { if (ev.isComposing) return; if (ev.key === "Tab" && NMED.o?.date && ev.target === $(ev.shiftKey ? "nm-in" : "nm-date")) { ev.preventDefault(); ev.stopPropagation(); const f = $(ev.shiftKey ? "nm-date" : "nm-in"); f.focus({ preventScroll: true }); return f.select(); }
  if (ev.key === "Enter" || ev.key === "Tab" || ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); nameShut(ev.key !== "Escape", true); } });
$("nmpop").addEventListener("focusout", ev => { if (!$("nmpop").contains(ev.relatedTarget) && document.hasFocus()) nameShut(true); });
document.addEventListener("pointerdown", ev => { if (!$("nmpop").contains(ev.target)) nameShut(true); }, true);
addEventListener("wheel", ev => { if (!$("nmpop").contains(ev.target)) nameShut(true); }, { passive: true }); addEventListener("resize", () => { if (!NARROW.matches) nameShut(true); });   // a phone's keyboard changes the window's height
// What can be renamed: { key, kind, when, value, placeholder, max, save }. A new kind of named day joins here, and gets a pencil
const nmWhen = (a, b) => a === b ? monDay(a) : rng(a, b, monDay);
const nmBreak = l => { const x = l[0], z = l[l.length - 1], rec = l.map(s => BRKNAME.get(s.a)).find(q => q?.user); return { key: "k" + x.a, kind: "Break", when: nmWhen(x.a, z.b), value: rec ? rec.name : "", placeholder: cardTitle(x).t, max: 60,
  save: v => { for (const s of l) { const q = BRKNAME.get(s.a); if (q) { q.user = !!v; q.name = v || runTitle(s); } } ptoChanged(); scnKeep(); } }; };
const nmPers = (p, i) => ({ key: "p" + p.id, kind: "Reminder", when: monDay(i), value: p.named ? p.name : "", placeholder: $("pers-form").dataset.default, max: 60,
  save: v => { p.name = v || $("pers-form").dataset.default; p.named = !!v; for (const [, e] of p.ev) e.n = p.name; filtersChanged(); scnKeep(); },
  date: { value: mmdd(p.m, p.d), check: t => persCheck(t, p), save: v => persMove(p, v) } });
const PENT = "Change Name or Date";   // a reminder's pencil
const nmBlk = r => ({ key: "b" + r.a + r.b, kind: "Blackout", when: nmWhen(mandIdx(r.a), mandIdx(r.b)), value: ["Break", "Blackout"].includes(r.name) ? "" : r.name, placeholder: "Blackout", max: 24,
  save: v => { r.name = v || "Blackout"; schedChanged(); scnKeep(); } });
const nameFor = (x, at, back) => nameEdit({ at, title: x.date ? `Edit ${x.kind}` : `Rename ${x.kind}, ${x.when}`, date: x.date, value: x.value, placeholder: x.placeholder, max: x.max, save: x.save, back });
// A card's pencil, in the space after the title, so that nothing moves: there while the card is pointed at or in focus, always on a touch screen.
const PENCIL = '<svg class="i" aria-hidden="true"><use href="#i-pencil"/></svg>';
function namePen(card, w, x, name) { const b = document.createElement("button"), go = () => nameFor(x, w.querySelector(".ttl"), () => { const c = [...document.querySelectorAll(".sugs .bk")].find(c => c.dataset.a === card.dataset.a); (c?.querySelector(".pen") || c?.querySelector(".ttl"))?.focus({ preventScroll: true }); });
  b.type = "button"; b.className = "pen"; b.title = x.date ? PENT : "Rename"; b.setAttribute("aria-label", x.date ? `Change the name or date of ${name}` : `Rename ${name}`); b.innerHTML = PENCIL; b.addEventListener("click", ev => { ev.stopPropagation(); go(); });
  w.querySelector(".ttl").after(b); card._nm = x; }
// PTO-239 (Lief, chat 71: option 4; chat 102): a press and hold on a name that is cut off in Day details or the Event Catalog shows it whole above it,
// until the next press or a scroll; the click that ends the hold does not step the event. PTO-177's one-line cut stands.
{ const pop = $("namepop"); let tm = 0, at = null, held = false; const off = () => { clearTimeout(tm); tm = 0; }, shut = () => { pop.hidden = true; };
  document.addEventListener("pointerdown", ev => { off(); held = false; if (!pop.contains(ev.target)) shut(); const n = ev.target.closest?.(".evs li .en, .sel-list.in-tree .en"); if (!n || n.scrollWidth <= n.clientWidth + 1) return; at = [ev.clientX, ev.clientY];
    tm = setTimeout(() => { tm = 0; held = true; pop.textContent = n.querySelector(".nm")?.textContent || n.firstChild?.textContent || n.textContent; pop.hidden = false; const r = n.getBoundingClientRect(), W = pop.offsetWidth, H = pop.offsetHeight;
      pop.style.left = Math.max(8, Math.min(r.left, innerWidth - W - 8)) + "px"; pop.style.top = (r.top - H - 6 < 8 ? r.bottom + 6 : r.top - H - 6) + "px"; }, 500); }, true);
  document.addEventListener("pointermove", ev => { if (tm && Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) > 10) off(); }, true);
  for (const e of ["pointerup", "pointercancel"]) document.addEventListener(e, off, true);
  document.addEventListener("click", ev => { if (held) { held = false; ev.preventDefault(); ev.stopPropagation(); } }, true);
  document.addEventListener("contextmenu", ev => { if (!pop.hidden && ev.target.closest?.(".evs li .en, .sel-list.in-tree .en")) ev.preventDefault(); }, true);
  addEventListener("scroll", shut, true); }
$("year").addEventListener("keydown", ev => { if ((ev.key === "ContextMenu" || (ev.shiftKey && ev.key === "F10")) && ev.target.closest?.(".day")) { const b = ev.target.closest(".day"); if (!b._ghost && pickable(+b.dataset.i)) { ev.preventDefault(); dsOpen(+b.dataset.i, b.getBoundingClientRect(), false); } } });
// A part day's row in PTO Maxxer: its date and hours. Filled by a click, a card or Auto Maxxer it reads both parts, with Keep (the fill is
// the user's: an undo or a release leaves the whole day) and Clear (the fill goes, the hours stay). Not filled, Clear takes the hours away.
function partRow(i, y) { const p = PART.get(i), full = PTO.has(i), r = document.createElement("div"), d = document.createElement("button"), tx = document.createElement("span"); r.className = "partrow" + (full ? " full" : "") + ((balance()[pyOf(i)]?.left ?? 0) < 0 ? " over" : ""); r.dataset.i = i;
  d.type = "button"; d.className = "pd"; d.textContent = dh(i, y); d.title = "Show on the calendar"; d.addEventListener("click", () => calTo(i));
  tx.className = "ph1"; tx.textContent = full ? `${nd(p.h)} h + ${nd(lenOf(i) - p.h)} h fill` : `${hrTxt(p.h)} PTO`; r.append(d, tx);
  const btn = (t, tip, go, on) => { const b = document.createElement("button"); b.type = "button"; b.className = "sdef"; b.textContent = t; b.title = tip; b.setAttribute("aria-label", `${t}, ${dy(i)}: ${tip}`); if (on !== undefined) b.setAttribute("aria-pressed", on); b.addEventListener("click", () => { go(); ptoChanged(); scnKeep(); }); r.append(b); };
  if (full) { btn("Keep", p.keep ? "The fill is yours. Click to let it go with its break" : "Make the fill yours: it stays when its break or Auto Maxxer's plan is taken back", () => { p.keep = !p.keep; }, !!p.keep);
    btn("Clear", `Take the fill back; your ${hrTxt(p.h)} stay`, () => { const h = { ...p, keep: false }; unclick(i); PART.set(i, h); }); }
  else btn("Clear", `Take these ${hrTxt(p.h)} off the plan`, () => PART.delete(i));
  return r; }

// ---------- detail ----------
// PTO-004: what this day IS, and nothing about the plan — the PTO and break pills restated the break list.
const SKY = new Set(["sky/Seasons and Sky"]);   // the astronomical leaves, for the order of Day details
// PTO-376 (Lief, chat 80; ux-invariants 4): the order and the two groups are taken when a day opens, so a stepped row keeps its
// place; they are taken again the next time a day opens.
let DDO = null;
const ddKey = e => keyOf(e) || "n" + e.n;
// PTO-143 (Lief, chat 29): the days in categories not shown on the calendar are listed in full, no click, with
// the astronomical and religious ones first and Fun & novelty last; the other categories keep their order.
const evRank = e => SKY.has(e.path) ? 0 : e.top === "relig" ? 1 : e.top === "celeb" ? 99 : 2 + TOP.findIndex(t => t.id === e.top);
function dayEvs(i) { const all = at(i).filter(e => !e.bank || bankShown(e.bank));   // what a day holds: on the calendar, and not (PTO-670: the hover text lists the same)
  return { all, vis: all.filter(visible), hid: all.filter(e => !visible(e)).map((e, x) => [evRank(e), x, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(r => r[2]) }; }
function renderDetail() {
  const el = $("detail");
  ddPaint(); rowDay();
  if (selDay === null) { DDO = null; el.innerHTML = ""; $("detail-date").textContent = ""; ddDefPaint(); return; }   // no stale day once nothing is selected
  const i = selDay;
  $("detail-date").textContent = dy(i);   // PTO-305 (Lief, chat 66): the date on the title line, right justified; the status pills are gone
  let { all, vis, hid } = dayEvs(i); ddDefPaint();
  if (!DDO || DDO.i !== i) DDO = { i, vis: new Set(vis.map(ddKey)), ord: new Map(vis.concat(hid).map((e, x) => [ddKey(e), x])) };
  else { const o = e => DDO.ord.has(ddKey(e)) ? DDO.ord.get(ddKey(e)) : 1e9, by = (a, b) => o(a) - o(b);
    vis = all.filter(e => DDO.vis.has(ddKey(e))).sort(by); hid = all.filter(e => !DDO.vis.has(ddKey(e))).sort(by); }
  // One link per item: the name itself (links.tsv). Opens in a new tab.
  const stw = e => ST_WORD(visible(e) ? dispTier(e) : T_OFF, e);
  const tip = e => [e.plF || placeOf(e), e.al ? "Also listed as: " + e.al.join("; ") : ""].filter(Boolean).join(". ");   // PTO-382: the state or region tag left the row for its hover text
  const li = (e, x) => { const l = linkOf(e), can = e instanceof Ent, mk = CUR !== null && CURD === i && keyOf(e) === CUR;   // PTO-181: the row marked in an Events list
    return `<li class="t${visible(e) ? dispTier(e) : e.tier ?? T_ON}${can ? " step" : ""}${mk ? " cur" : ""}"${can ? ` data-ev="${e.id}"` : ""}${tip(e) ? ` title="${esc(tip(e))}"` : ""}><span class="sw" style="--c:var(${TOPC[e.top]})"></span><span class="ic">${icoOf(e)}</span><span class="en"><span class="nm">${esc(e.n)}</span>${srcOnly(e)}${solTag(e)}</span>${e.pers ? "<span></span>" : can ? `<button type="button" class="stw" title="${stTip(stepsOf(e))}">${stw(e)}</button>` : `<span class="stw">${stw(e)}</span>`}${l ? extLink(l, e.n) : e.pers ? `<button type="button" class="ext ren" title="${PENT}" aria-label="Change the name or date of ${esc(e.n)}">${PENCIL}</button>` : `<span class="ext"></span>`}</li>`; };   // PTO-381: the mark in a column of its own, right of the pill
  el.innerHTML = `${vis.length || hid.length ? "" : `<p class="pnote">No events on this day.</p>`}${vis.length ? `<ul class="evs">${vis.map(li).join("")}</ul>` : ""}
    ${hid.length ? `${vis.length ? `<hr class="more-cut">` : ""}<h4 class="more-h">Not on Calendar</h4><ul class="evs">${hid.map(li).join("")}</ul>` : ""}`;
  // PTO-174 (Lief, chat 37), PTO-190: a click steps one event: Off, On calendar, Major, Official, Off.
  // PTO-381 (Lief, chat 80; was PTO-261 option 1): a click anywhere on the row steps it, the pill included; the new-tab mark after
  // the name is the one place that opens the outside page, and it does not step.
  el.querySelectorAll("li.step").forEach(r => r.addEventListener("click", ev => { if (ev.target.closest("a, .ren")) return;
    stepEv(BY_ID.get(+r.dataset.ev), i => i === selDay); treeDone(); }));
  // PTO-668: a reminder of the user's own is named here too, whatever the Planner's filter hides or a break covers
  el.querySelectorAll(".ren").forEach((b, x) => b.addEventListener("click", () => nameFor(nmPers(persAt(i), i), b.closest("li"), () => $("detail").querySelectorAll(".ren")[x]?.focus({ preventScroll: true }))));
}

// ---------- suggestions: ONE engine (PTO-104), an ADDITIVE TWO-SIDED LADDER (PTO-117) ----------
// History: 0.2 searched inside one run of workdays and gated on a ratio; chat 12 (PTO-107) replaced
// that with a set of NAMED MOVES per anchor, which grew to as many as ten cards a group. Lief, chat
// 17: the extra cards "became cognitive load". The ladder below gives ONE card per anchor and puts
// every other break behind four steps on each side of it (three until PTO-286). The named moves, the 16-day ceiling of
// PTO-110 and the bridge limit are gone; the no-stranding rule of PTO-116 stays.
let SUGS = [];
// >>> ENGINE
// PTO-117: THE ADDITIVE TWO-SIDED LADDER. It replaces the named-move generator (PTO-107, PTO-110,
// PTO-115, PTO-119 and the card set of PTO-116). One anchor gives one ladder:
//   core  the anchor's block of days off -- weekly days off, checked holidays, and for a reminder
//         taken as PTO the day itself (A.keep, a day off since PTO-118) -- grown by no-stranding.
//   L, R  up to four rungs a side (three until PTO-286). A rung buys the whole run of workdays beyond that edge and
//         moves the edge to the far end of the next block of days off: the next run only (PTO-285;
//         PTO-012's further run for a single workday is gone).
// NO STRANDING (PTO-116) applies to the core and to every rung: an edge never rests beside a LONE
// workday; it takes that day and the block beyond it, and repeats.
// PTO-012 (Lief, chat 23): a workday the schedule itself leaves alone is not stranded -- it is that
// schedule's ordinary shift -- so an edge may rest beside it. Without this, a schedule made of single
// workdays (Mon/Wed/Fri, a 24/48) walked every card to the ends of the year.
// The break at (l, r) runs from L[l].lo to R[r].hi and costs core + L[l] + R[r]. Level 0 is the
// core's own edge. The sides combine, and adding on one side never removes days on the other.
const LADDER_STEPS = 4;   // PTO-286 (Lief, chat 62): four chevrons a side; three until v0.8.r
function ladderFor(A) {
  // PTO-193 (Lief, chat 41): a workday another card holds as its own PTO day (a promoted event's day, A.held) is a day off to
  // this card. A rung stops at it, as at a holiday, and never buys it; so giving this card back leaves that day alone.
  const held = i => !!A.held && i !== A.keep && A.held.has(i);
  const isW = i => isWork(i) && !held(i), rOff = i => regOff(i) || held(i);
  const rFwd = i => { let b = i; while (isW(b + 1)) b++; return b; }, rBack = i => { let a = i; while (isW(a - 1)) a--; return a; };
  const lone = (i, step) => isW(i) && !isW(i + step) && !wrkAt(i + step) && !loneBySched(i);   // PTO-646: a workday beside one worked in Blackout is not alone
  const offBack = i => { while (i - 1 >= MINI && rOff(i - 1)) i--; return i; };
  const offFwd = i => { while (i + 1 <= MAXI && rOff(i + 1)) i++; return i; };
  // PTO-012: a wall is a day that is neither a workday nor a day off a break can hold -- a day of a
  // long mandated break. No step crosses one; a break may end on a workday that stands against one.
  const wall = i => inRange(i) && !isPast(i) && !isW(i) && !rOff(i);
  // Grow one edge past every lone workday beside it. `days` collects the PTO days this takes.
  const settle = (e, step, days) => { while (lone(e + step, step)) { e += step; days.push(e); e = step < 0 ? offBack(e) : offFwd(e); } return e; };
  const days = A.keep != null ? [A.keep] : [];
  let lo = offBack(A.block ? A.block[0] : A.keep), hi = offFwd(A.block ? A.block[1] : A.keep);
  const lo0 = lo, hi0 = hi;
  for (;;) { const a = settle(lo, -1, days), b = settle(hi, 1, days); if (a === lo && b === hi) break; lo = a; hi = b; }
  const core = { lo, hi, days: days.sort((x, y) => x - y) };
  const side = step => {
    const out = []; let e = step < 0 ? lo : hi, cum = [];
    for (let n = 0; n < LADDER_STEPS; n++) {
      if (!isW(e + step)) break;                       // the year's edge, or the past
      const run = step < 0 ? range(rBack(e - 1), e - 1) : range(e + 1, rFwd(e + 1));
      cum = cum.concat(run); e = step < 0 ? offBack(run[0]) : offFwd(run[run.length - 1]);
      // PTO-285 (Lief, chat 62): every rung buys just the next run. PTO-012's two-workday minimum for the
      // second and third rungs (chat 23) is gone, on every schedule.
      if (step > 0 && !rOff(e) && !wall(e + 1)) break;  // every break ends on a day off (chat 11), or against a wall
      e = settle(e, step, cum);
      if (step > 0 && !rOff(e) && !wall(e + 1)) break;
      out.push({ edge: e, days: cum.slice().sort((x, y) => x - y) });
    }
    return out;
  };
  const L = side(-1), R = side(1);
  // AT REST the card shows the first PAID step, never a 0-PTO holiday block (Lief, chat 17). A core
  // that already costs PTO is that step. A free core rests one rung out on the cheaper side; a tie
  // goes forward.
  let rest = null;
  if (core.days.length) rest = [0, 0];
  else if (L[0] && R[0]) rest = L[0].days.length < R[0].days.length ? [1, 0] : [0, 1];
  else if (R[0]) rest = [0, 1];
  else if (L[0]) rest = [1, 0];
  // PTO-195 (M4): A.bare asks for the centre as it is, with nothing bought. The lone workdays the core would have taken are
  // then the first rung of their side, and every rung takes them, so no rung strands one. The rungs are otherwise as above.
  if (A.bare) { const cd = core.days, add = r => ({ edge: r.edge, days: r.days.concat(cd).sort((x, y) => x - y) }), L2 = L.map(add), R2 = R.map(add);
    if (cd.some(k => k < lo0)) L2.unshift({ edge: lo, days: cd.slice() });
    if (cd.some(k => k > hi0)) R2.unshift({ edge: hi, days: cd.slice() });
    return { core: { lo: lo0, hi: hi0, days: [] }, L: L2.slice(0, LADDER_STEPS), R: R2.slice(0, LADDER_STEPS), rest: null, keep: null, ev: false }; }
  return { core, L, R, rest, keep: A.keep, ev: !!A.ev };   // ev: an event's own PTO day is the break; the card shows it taken and its centre gives it back
}
// The break a ladder gives at left level l and right level r.
function breakAt(lad, l, r) {   /* exported breakAt */   // the engine test calls it
  const a = l ? lad.L[l - 1] : null, b = r ? lad.R[r - 1] : null;
  const days = lad.core.days.concat(a ? a.days : [], b ? b.days : []).sort((x, y) => x - y);
  const start = a ? a.edge : lad.core.lo, end = b ? b.edge : lad.core.hi;
  return { l, r, days, key: days.join(","), start, end, total: end - start + 1, keep: lad.keep };
}
// <<< ENGINE
// PTO-195, the Maxxer Day model (docs/pto-rules.md, sections 2 to 4): ONE CARD PER ANCHOR, and the cards of one break are
// MIRRORS (Lief, chat 45, v0.7.49). A break is a run of days off a card can hold (cOff). Its anchors are the holidays, Official
// days, short leave and pre-approved runs, reminders and On Planner events on a regular day off, and the Maxxer Days (every PTO
// day that is not a chevron day) in it. Each anchor keeps its own card (a block of days off is one anchor, and so is a run of
// Hand days); every card of a break reads the same name, figures, chevrons and centre. The centre runs from the first day off of
// the break's first anchor to the last day off of its last (C1); the chevrons count outward from there (C3) and END at the first
// stop: the next holiday, Official day, leave or pre-approved run, or PTO day of another break (C4). None is offered past it.
// A card AT REST (D4) has no PTO: a reminder or an On Planner event on a workday with no PTO. There is no Hand card at rest.
// Nothing is remembered: the cards are worked out afresh from the calendar after every change.
const remAt = i => { for (const e of at(i)) if (e.pers) return e.pers; return null; };
const claimOf = i => { const r = remAt(i); if (r !== null) return { k: "r", id: r };
  for (const e of at(i)) { const id = e.bank ? "b" + e.bank : e instanceof Ent ? e.id : null; if (id !== null && majLive(id) && visible(e)) return { k: "e", id }; }
  return null; };
const cOff = i => regOff(i) || PTO.has(i);
const offBlock = d => { let lo = d, hi = d; while (lo - 1 >= MINI && regOff(lo - 1)) lo--; while (hi + 1 <= MAXI && regOff(hi + 1)) hi++; return [lo, hi]; };
// The days off that anchor a card (D3). Maxxer Days are added by the caller.
function anchorDays() { const s = new Set();
  for (const h of [...BANK.filter(x => S.bank[x.id]), ...[...OFFEV.keys()].map(i => ({ i }))]) if (h.i >= MINI && h.i <= MAXI && !MANDLONG.has(h.i) && regOff(h.i)) s.add(h.i);
  for (const r of [...S.mand.list.filter(mandOff).map(r => ({ a: mandIdx(r.a), b: mandIdx(r.b) })), ...preRuns().map(r => ({ a: r.a, b: r.b }))]) {
    if (r.b - r.a + 1 > META.defaults.mandLong || r.a < MINI || r.b > MAXI || isPast(r.b) || !regOff(r.a)) continue; s.add(r.a); }
  for (const p of PERS) for (const [i] of p.ev) if (inRange(i) && !isPast(i) && !MANDLONG.has(i) && regOff(i)) s.add(i);
  return s; }   // PTO-633 (Lief, 12/29/2026): an important date on a day off is no anchor: it has no card, so no arrow stops at it. It names the break it is in (runNames)
// How far a side is lit (C5): the first chevron whose days cover what the card holds beyond the centre on that side.
const litLevel = (rungs, days) => { if (!days.length) return 0; for (let n = 0; n < rungs.length; n++) if (days.every(k => rungs[n].days.includes(k))) return n + 1; return rungs.length; };
const cardYear = G => Math.min(Math.max(yearOf(G.day), YEARS[0]), YEARS[YEARS.length - 1]);
// C4 (Lief, chat 45): the ladder as the card shows it. A side ends with the chevron that reaches the first stop; no chevron
// buys a day at or beyond a stop. Auto-plan keeps the whole ladder (BRKS): a chevron's reach is no matter of its (Lief, chat 45).
function stopLad(lad, c, anc, held) {
  const stop = (i, st) => { for (i += st; i >= MINI && i <= MAXI; i += st) { if (isPast(i)) return null; if (anc.has(i) || held.has(i)) return i; if (!isWork(i) && !regOff(i)) return null; } return null; };
  const sL = stop(c.lo, -1), sR = stop(c.hi, 1), keep = k => (sL === null || k > sL) && (sR === null || k < sR);
  const side = (rungs, s, from, st) => { const need = [], o = []; if (s !== null) for (let k = from + st; k !== s; k += st) if (isWork(k)) need.push(k);
    if (s !== null && !need.length) return o;
    for (const r of rungs) { const d = r.days.filter(k => keep(k) && (st < 0 ? k < c.lo : k > c.hi));   // v0.7.55 (Lief, chat 45): a chevron takes days on its own side only, a single workday beside the centre included
      if (!d.length || (o.length && d.length === o[o.length - 1].days.length)) continue;
      o.push({ edge: r.edge, days: d }); if (s !== null && need.every(k => d.includes(k))) break; }
    return o; };
  return { core: lad.core, L: side(lad.L, sL, c.lo, -1), R: side(lad.R, sR, c.hi, 1), rest: null, keep: null, ev: false, stop: [sL, sR] };
}
// PTO-623 (Lief, chat 117): "the arrows would need to shift to the outer breaks". Where the middle card of a longer break gave its days back, an outer card holds only the near part of the chevron
// that now crosses the gap. The part it holds is a chevron of its own then, lit, and the rest, across the card at rest, is the next one, on offer
function gapStep(rungs, held) { const n = litLevel(rungs, held); if (!n) return; const r = rungs[n - 1], left = r.days.filter(k => !held.includes(k)); if (!left.some(awayOf)) return;
  const near = r.days.filter(k => held.includes(k)); rungs.splice(n - 1, 0, { edge: near[near.length - 1], days: near }); rungs.length = Math.min(rungs.length, 4); }
// The anchors of one break, each a card (chat 45): a block of days off that holds an anchor day; a reminder's PTO day; an On
// Planner event's PTO day; a run of Hand days with nothing but plain days off between them. PTO-209 (Lief, chat 47): cards never
// merge. A card holds its own Maxxer Days (u.own) and its chevron days (u.L, u.R): a chevron day belongs to the card on the side
// it was bought from (D6). u.rel is what the card's centre releases (A3): its chevron days and its own Maxxer Days (u.max: a
// reminder's, an event's or a Hand card; v0.7.58, Lief, chat 47). A holiday card has no day of its own to release.
// chevCard(i, s, anc): the day of the card that chevron day i reaches on side s, walking over plain days off and its own side's
// chevron days; null when another card's chevron day, a workday or the edge comes first.
function chevCard(i, s, anc) { const st = s === "R" ? -1 : 1;
  for (let k = i + st; k >= MINI && k <= MAXI; k += st) {
    if (PTO.has(k)) { const h = HOLD.get(k); if (h.k !== "c") return k; if (h.s !== s) return null; continue; }
    if (!regOff(k)) return null;
    const [x, y] = offBlock(k); for (let j = x; j <= y; j++) if (anc.has(j)) return j;
    k = st < 0 ? x : y; }
  return null; }
function unitsOf(c, anc) {
  const us = [], owner = new Map(); let hand = null;
  for (const d of c.ds) {
    if (owner.has(d)) continue;
    if (anc.has(d)) { const [lo, hi] = offBlock(d), u = { key: "k:" + lo, f: lo, l: hi, day: d, own: [] }; for (let k = lo; k <= hi; k++) owner.set(k, u); us.push(u); continue; }
    const h = HOLD.get(d);
    if (h.k === "h") { let near = !!hand; if (hand) for (let k = hand.l + 1; k < d; k++) if (!regOff(k) || owner.has(k)) { near = false; break; }
      if (near) { hand.own.push(d); hand.l = d; owner.set(d, hand); continue; }
      us.push(hand = { key: "h:" + d, f: d, l: d, day: d, own: [d], max: true }); owner.set(d, hand); continue; }
    const u = { key: h.k === "r" ? "p:" + h.id + ":" + d : "e:" + d, f: d, l: d, day: d, own: [d], max: true }; owner.set(d, u); us.push(u);
  }
  for (const u of us) { u.L = []; u.R = []; }
  for (let d = c.a; d <= c.b; d++) { const h = HOLD.get(d); if (!h || h.k !== "c") continue;
    const t = h.s ? chevCard(d, h.s, anc) : null, u = t === null ? null : owner.get(t); if (u) u[h.s].push(d); }
  for (const u of us) u.rel = [...u.L, ...u.R, ...(u.max ? u.own : [])].sort((x, y) => x - y);
  return us;
}
let BRKS = [];   // one entry per break with its whole ladder: what Auto-plan builds on (U2), as in v0.7.48
let ANCBLK = new Set();   // every day of a block of days off that anchors a card: such a day is counted by that card only (C6, v0.7.58)
function computeSugs() {
  const out = [], anc = anchorDays(), days = new Set(anc); ANCBLK = new Set(); for (const d of anc) { const [x, y] = offBlock(d); for (let k = x; k <= y; k++) ANCBLK.add(k); } for (const [i, h] of HOLD) if (h.k !== "c") days.add(i);
  const brk = new Map(); BRKS = [];
  for (const d of [...days].sort((x, y) => x - y)) { const [a, b] = runAround(d, cOff), [lo, hi] = offBlock(d), c = brk.get(a) || { a, b, lo, hi, day: d, ds: [] };
    c.lo = Math.min(c.lo, lo); c.hi = Math.max(c.hi, hi); c.ds.push(d); brk.set(a, c); }
  const all = [...PTO];
  for (const c of brk.values()) {
    const p = all.filter(k => k >= c.a && k <= c.b).sort((x, y) => x - y), held = new Set(all.filter(k => k < c.a || k > c.b));
    const ladA = ladderFor({ block: [c.lo, c.hi], keep: null, held, bare: true });
    if (!p.length && !ladA.L.length && !ladA.R.length && !(!isPast(c.hi) && (wrkAt(c.lo - 1) || wrkAt(c.hi + 1)))) continue;   // nothing to show: the past, or the edge of the calendar. PTO-646: a holiday shut in by days worked in Blackout keeps its card, with no arrows
    BRKS.push({ key: "k:" + c.lo, day: c.day, lo: c.lo, hi: c.hi, lad: ladA, lv: [litLevel(ladA.L, p.filter(k => k < c.lo)), litLevel(ladA.R, p.filter(k => k > c.hi))] });
    const us = unitsOf(c, anc);
    for (const u of us) {   // PTO-209: each card has its own ladder, from its own anchor to its first stop; every other card's PTO day is a stop (C4)
      const mine = [...u.own, ...u.L, ...u.R].sort((x, y) => x - y), ms = new Set(mine), oth = new Set(all.filter(k => !ms.has(k))), cc = { lo: u.f, hi: u.l };
      const lad = stopLad(ladderFor({ block: [u.f, u.l], keep: null, held: oth, bare: true }), cc, anc, oth); gapStep(lad.L, u.L); gapStep(lad.R, u.R);
      out.push({ sides: { L: true, R: true }, key: u.key, at: u.f, to: u.l, lo: u.f, hi: u.l, a: c.a, b: c.b, n: us.length, day: u.day, p: mine, own: u.own, rel: u.rel, max: !!u.max, L: u.L, R: u.R, lv: [litLevel(lad.L, u.L), litLevel(lad.R, u.R)], lad, rest: false }); }
  }
  // D4: the cards at rest. One per reminder day and per On Planner event day with no PTO.
  const rest = new Map(), free = i => inRange(i) && !isPast(i) && !MANDLONG.has(i) && isWork(i) && !PTO.has(i);
  for (const p of PERS) for (const [i] of p.ev) if (free(i)) rest.set(i, "p:" + p.id + ":" + i);
  for (let i = MINI; i <= MAXI; i++) if (free(i) && !rest.has(i)) { const c = claimOf(i); if (c && c.k === "e") rest.set(i, "e:" + i); }
  const units = [...rest].map(([i, key]) => ({ key, own: [i] })); for (const g of AWAY) units.push({ key: "h:" + g.d[0], own: g.d.slice(), away: g });   // PTO-623
  for (const u of units) { const lo = offBlock(u.own[0])[0], hi = offBlock(u.own[u.own.length - 1])[1], c = { lo, hi }, held = new Set(all), lad = stopLad(ladderFor({ block: [lo, hi], keep: null, held, bare: true }), c, anc, held);
    out.push({ sides: { L: true, R: true }, key: u.key, at: lo, to: hi, lo, hi, a: lad.core.lo, b: lad.core.hi, n: 1, day: u.own[0], p: [], own: u.own, rel: [], L: [], R: [], lv: [0, 0], lad, rest: true, away: u.away }); }
  SUGS = out.sort((x, y) => x.at - y.at || x.rest - y.rest || x.day - y.day);
}
// D8 (PTO-209): a card is named for its own anchor, by the rule that names a break. A card at rest adds its date. The break's
// title is on its band (D10), in PTO Request Details and in the calendar files.
function cardName(G) {
  if (G.rest) return newTitle({ a: G.lo, b: G.hi, p: G.own }).name + " · " + dh(G.own[0], cardYear(G));
  return runTitle({ a: G.at, b: G.to, p: [] }); }
// THE DAYS SETTLED. Run first after any change (ptoChanged). It makes PTO and HOLD agree, lets go the day of an event that is
// no longer On Planner (E4), names each Maxxer Day by what its day carries (D2),
// turns a chevron day cut off from every anchor into a Hand day (D6), and builds the cards.
function holdSync() {
  partPrune(); awayPrune();
  for (const i of [...HOLD.keys()]) if (!PTO.has(i)) HOLD.delete(i);
  evSync();
  for (const i of PTO) { const h = HOLD.get(i), c = claimOf(i);
    if (c) { if (!h || h.k !== c.k || h.id !== c.id) HOLD.set(i, { k: c.k, id: c.id, a: !!(h && h.a) }); }
    else if (!h || h.k === "e" || h.k === "r") HOLD.set(i, { k: "h", a: !!(h && h.a) }); }
  // D6 (PTO-209): a chevron day stays with the card on the side it was bought from while that card's days reach it; else it is a
  // Hand day. A day with no side kept (an older plan, N9) goes to the card before it, else to the card after it.
  { const anc = anchorDays(), none = [...HOLD].filter(x => x[1].k === "c" && !x[1].s).map(x => x[0]).sort((x, y) => x - y), back = [];
    for (const i of none) { if (chevCard(i, "R", anc) !== null) HOLD.set(i, { k: "c", a: !!HOLD.get(i).a, s: "R" }); else back.push(i); }   // in date order, so a run of them reaches back to its card
    for (const i of back.reverse()) HOLD.set(i, chevCard(i, "L", anc) !== null ? { k: "c", a: !!HOLD.get(i).a, s: "L" } : { k: "h", a: !!HOLD.get(i).a }); }
  for (let turn = 0; turn < 20; turn++) { const anc = anchorDays(), ch = [];
    for (const [i, h] of HOLD) if (h.k === "c" && chevCard(i, h.s, anc) === null) ch.push(i);
    if (!ch.length) break; for (const i of ch) HOLD.set(i, { k: "h", a: !!HOLD.get(i).a }); }
  computeSugs();
  const segs = segments(); syncTitles(segs); for (const G of SUGS) G.label = cardName(G);
}
// ---------- PTO-620, PTO-626 (Lief, 12/27/2026): what the Planner lists ----------
// Every break of the plan, every holiday, and the user's own days: his reminders, the days he gave back in a card (AWAY, GIVEN). A break that is there only for a Reminder
// from Events, or only for Blackout (Lief, 12/28/2026: "it was not shown in the Planner (I don't think it should)"), is not listed: the calendar and Events show those (a switch turned them on until v2.1.67; filter pills from v2.1.50 to v2.1.55). EVERY: only the page tests set it, to read every card.
let EVERY = false; const GIVEN = new Set(), PEEK = new Set(); let PEEKHL = null;   // PEEK (PTO-726): the days of the reminder whose card a click on its line opened, until a click elsewhere; PEEKHL: the outline that click drew. GIVEN: the days given back in a card that carry an event or a reminder: those have a card at rest of their own (D4) and no place in AWAY
// PTO-663 (Lief, 12/30/2026): a reminder with no PTO has no card: it is a line (pfLines), as Blackout is
const cardMine = G => { if (G.p.length || G.away || G.own.some(i => GIVEN.has(i) || PEEK.has(i))) return true; if (G.key[0] !== "k") return false;
  const D = range(G.at, G.to); return D.some(holAt); };   // a holiday the user has turned off is an On Planner event like any other
let sugFocus = null, sugQuiet = null;
const sugPast = G => Math.max(G.b ?? G.to, G.to) < floorI() || (EN !== null && Math.min(G.a ?? G.at, G.at) > EN);
// PTO-626 (Lief, 12/27/2026), D10: one card a break, in date order. The card is the break as the calendar draws it: a strip of its days, the chevrons at its two ends. A break that holds
// several of the cards the rules count by (SUGS: a holiday's, a reminder's, the days taken by hand) is one card all the same; the chevrons are those of its first and its last. A day given
// back stays in the strip as an outline, so a day at rest that touches a break is part of that break's card.
const CARDS = new Map();   // the key of a SUGS card -> what is drawn for it: { el: the break's card, m: its steps }
function renderSugs() { PF.drawn = PF.on.rem;
  // PTO-272: each year's cards in its own panel, PTO Maxxer - <year>; the panel's title carries the year and its starting date
  const B = balance(), live = liveYears(), listed = {}, act = document.activeElement?.closest?.(".bk") ? document.activeElement : null, actD = act?.dataset.i, top = $("sugscroll").scrollTop; CARDS.clear();
  for (const y of YEARS) { $("sugs" + y).innerHTML = ""; $("p-sug" + y).hidden = !YF.sug.has(y) || !live.includes(y); $("h-sug" + y).textContent = `${y}${yearFrom(y)}`; }
  const shown = y => YF.sug.has(y) && live.includes(y), clampY = y => Math.min(Math.max(y, YEARS[0]), YEARS[YEARS.length - 1]), segs = segments();
  // The breaks: the cards of one break together, and a day at rest with the break it touches
  const by = new Map(); for (const G of SUGS) { if (sugPast(G)) continue; const k = G.rest ? "r" + G.key : G.a; if (!by.has(k)) by.set(k, { a: G.a, b: G.b, G: [] }); const x = by.get(k); x.G.push(G);
    if (G.rest) { x.a = G.own[0]; x.b = G.own[G.own.length - 1]; while (x.a > MINI && isOff(x.a - 1)) x.a--; while (x.b < MAXI && isOff(x.b + 1)) x.b++; } }
  const list = []; for (const x of [...by.values()].sort((p, q) => p.a - q.a || p.b - q.b)) { if (!EVERY && !x.G.some(cardMine)) continue;
    const z = list[list.length - 1]; if (z && x.a <= z.b + 1 && (z.G.some(G => G.rest) || x.G.some(G => G.rest))) { z.b = Math.max(z.b, x.b); z.G.push(...x.G.filter(G => !z.G.includes(G))); } else list.push(x); }
  // PTO-050 (Lief, chat 88): "it does join a break chronologically". A part day that touches a break stands as a row under that break's card (the earlier break when it touches two); any other stands between the cards by its date
  const parts = [...PART.keys()].filter(i => !isPast(i)).sort((p, q) => p - q), gone = new Set(), open = i => PART.has(i) && !PTO.has(i), meets = (i, st) => { let k = i + st; while (open(k)) k += st; return isOff(k) ? k : null; };
  for (const i of parts) { const b = PTO.has(i) ? i : meets(i, -1), f = PTO.has(i) ? null : meets(i, 1), P = (b === null ? null : list.filter(x => x.a <= b && x.b >= b).pop()) || (f === null ? null : list.find(x => x.a <= f && x.b >= f));
    if (P) { (P.part ||= []).push(i); gone.add(i); } }
  const rowsTo = (y, lim) => { for (const i of parts) if (!gone.has(i) && i < lim && clampY(yearOf(i)) === y) { gone.add(i); listed[y] = 1; $("sugs" + y).append(partRow(i, y)); } };
  for (const x of list) { x.G.sort((p, q) => (p.p[0] ?? p.own[0] ?? p.at) - (q.p[0] ?? q.own[0] ?? q.at) || p.at - q.at);
    // PTO-211 (Lief, chat 68): a break is listed once, under the year of its first day, or of its last while the first is not shown
    const ya = clampY(yearOf(x.a)), yz = clampY(yearOf(x.b)), y = x.G.length < 2 ? cardYear(x.G[0]) : shown(ya) ? ya : shown(yz) ? yz : cardYear(x.G[0]); if (!YF.sug.has(y)) continue;   // PTO-106: only the years shown; a card not listed keeps what it holds
    rowsTo(y, x.a); listed[y] = 1; $("sugs" + y).append(breakCard(x, segs, B, y)); }
  for (const y of YEARS) { if (shown(y)) rowsTo(y, Infinity); if (!listed[y]) $("sugs" + y).innerHTML = `<p class="note">No breaks or holidays in ${y}.</p>`; }
  pfPaint(); $("sugscroll").scrollTop = top; ttlFit();
  if (sugFocus) { const [g, side, n] = sugFocus; sugFocus = null; const p = [...document.querySelectorAll(".sugs .pip")].find(p => p.dataset.g === g && p.dataset.side === side && p.dataset.n === n);
    if (p && !p.disabled) { if (sugQuiet) sugQuiet[3] = p; p.focus({ preventScroll: true }); } else { sugQuiet = null; CARDS.get(g)?.el.querySelector(".ttl").focus({ preventScroll: true }); } }   // v0.7.52: the chevron clicked is gone after the redraw (C7), so nothing is left to keep quiet
  else if (actD) document.querySelector(`.sugs button[data-i="${actD}"]`)?.focus({ preventScroll: true });   // the day pressed keeps the focus
}
// PTO-633: the Reminders that come from Events, from day lo to day hi: { n, a, b, e } a run of days under one name (a festival of several days is one), e one entry of it
function evRems(lo, hi) { const run = new Map(), out = []; for (let i = lo; i <= hi; i++) for (const e of remEvs(i)) { const n = e.bank ? holShort(BANK_BY_ID[BANK_BY_ID[e.bank].of].name) : evName(e.n), r = run.get(n); if (r && r.b === i - 1) r.b = i; else { const q = { n, a: i, b: i, e }; run.set(n, q); out.push(q); } } return out; }
const evRemOff = e => { if (e.bank) { US_CAL.add(e.bank); cycDrop(null); } else setEv(e, clrTo(e)); treeDone(); };   // no Reminder any more: back as Clear puts it, on every date
// ---------- PTO-647 (Lief, 12/30/2026): the Planner's filters, a menu on the selected Planner tab. Rule A14 ----------
// They change what this list shows and nothing else. A card has one kind, its band's; it is hidden, not left out, so the rules read every card. A Reminder with no PTO and Blackout have no card:
// a line each (.bk.slim). Nothing is stored.
const PFK = [["free", "Holidays"], ["own", "Added by You"], ["auto", "Added by Auto Maxxer"], ["rem", "Reminders"], ["blk", "Blackout"]];   // PTO-679: Lief's order, 12/30/2026
const PF = { on: { free: true, own: true, auto: true, rem: true, blk: true }, had: null, lines: null, rems: null, drawn: true, view: "" };
const pfKind = c => ["auto", "rem", "free", "blk"].find(k => c.classList.contains(k)) || "own";
// The lines: { k, n: its name, a, b }, for the years the list shows, clipped to the days shown
function pfLines() { const out = [], cards = [...document.querySelectorAll(".sugs .bk:not(.slim, [hidden])")].map(c => [+c.dataset.a, +c.dataset.b]), lo = Math.max(MINI, floorI()), hi = Math.min(MAXI, EN ?? MAXI), live = liveYears();
  const add = (k, n, a, b, r, e) => { a = Math.max(a, lo); b = Math.min(b, hi); if (a > b || !YF.sug.has(yearOf(a)) || !live.includes(yearOf(a))) return; const free = range(a, b).filter(i => !(k === "rem" && (PTO.has(i) || GIVEN.has(i) || PEEK.has(i))) && !cards.some(([x, y]) => i >= x && i <= y)); if (!free.length) return;
    if (k === "blk") return void out.push({ k, n, a, b, r }); let q = null; for (const i of free) if (q && q.b === i - 1) q.b = i; else out.push(q = { k, n, a: i, b: i, e }); };   // a day that a card holds is not on a line too: the card has the reminder's name
  for (const r of evRems(lo, hi)) add("rem", r.n, r.a, r.b, null, r.e);
  // PTO-674 (Lief, 12/30/2026: they "join together"; the reading is the coordinator's): dates of one kind side by side, under one name or none, are one line. Their rows in Blackout and Reminders stay apart
  let z = null; const end = (k, n) => { if (z) add(k, n(z), z.a, z.b, z.r); z = null; };
  { const nm = z => nmBlk(z.r[0]).value || "Break", l = S.mand.list.filter(mandOk).sort((p, q) => mandIdx(p.a) - mandIdx(q.a)); for (const w of [false, true]) { for (const r of l) { if (!!r.w !== w) continue; const a = mandIdx(r.a), b = mandIdx(r.b); if (z && a <= z.b + 1 && nmBlk(z.r[0]).value === nmBlk(r).value) { z.b = Math.max(z.b, b); z.r.push(r); } else { end("blk", nm); z = { a, b, r: [r] }; } } end("blk", nm); } }
  { const nm = z => z.v || "Break"; for (let i = lo; i <= hi; i++) { const p = persAt(i), v = p?.named ? p.name : ""; if (z && p && z.v === v) z.b = i; else { end("rem", nm); if (p) z = { a: i, b: i, v }; } } end("rem", nm); }
  return out.sort((p, q) => p.a - q.a || p.b - q.b); }
const offBy = (i, st, off = isOff) => { let n = 0; for (let k = i + st; k >= MINI && k <= MAXI && off(k); k += st) n++; return n; };   // the days off that go on from day i: a line counts the whole stretch, as a card and the calendar do
function pfLine(x) { const c = document.createElement("div"), w = document.createElement("div"), t = cardTo(x.n), when = x.a !== x.b && dateOf(x.a).getMonth() === dateOf(x.b).getMonth() ? `${monDay(x.a)}\u2013${dateOf(x.b).getDate()}` : rng(x.a, x.b, monDay).replace(" \u2013 ", "\u2013"), word = { blk: "Blackout", rem: "Reminder" }[x.k], D = range(x.a, x.b), pre = D.filter(i => PRE.has(i)).length,
    // PTO-715 (Lief, 12/31/2026): a Blackout line counts Blackout's own days off. Off Work: its dates and the days off that touch them, a long one too (isOff leaves out more than a week, a wall for breaks, so it had no count). At Work: none of its dates is a day off taken, so it says At Work (it gave the weekends and holidays between)
    blk = x.k === "blk", wk = blk && !!x.r[0].w, off = blk ? i => dayOff(i) || PRE.has(i) : isOff,
    run = wk ? [] : D.filter(off), days = wk ? "At Work" : plural(run.length ? range(run[0], run[run.length - 1]).filter(off).length + offBy(run[0], -1, off) + offBy(run[run.length - 1], 1, off) : 0, "Day"), n0 = !wk && !run.length, cost = pre ? `${pre} Pre-approved` : "No PTO", nm = x.n;   // PTO-662 (Lief, 12/30/2026): the figures of any card, its date first, for a line has no strip (not on a Blackout line with a name, whose dates are in its hover: PTO-216, Lief, 01/01/2027; one without keeps them: PTO-743, Lief, 01/02/2027); with no name of the user's, "just the word 'Break'"
  c.className = "bk slim " + x.k + (blk && !wk ? " ow" : ""); c.dataset.a = x.a; c.dataset.b = x.b; c.setAttribute("role", "group"); c.setAttribute("aria-label", [nm, when, n0 ? "" : days, cost, word].filter(Boolean).join(", ")); w.className = "bkw"; t.title = `${nm}, ${DAYNAMES[dateOf(x.a).getDay()].slice(0, 3)}, ${when}`;
  { const s = document.createElement("span"); s.textContent = nm; t.replaceChildren(s); } for (const [k, v] of [...(blk && nmBlk(x.r[0]).value ? [] : [["bkn", when]]), ["bkn", n0 ? "" : days], ["bkc", cost], ["bks", word]]) { const s = document.createElement("span"); s.className = k; s.textContent = v; w.append(s); } w.prepend(t); c.append(w);
  const all = (l, f) => l.length < 2 ? f(l[0]) : { ...f(l[0]), when: nmWhen(x.a, x.b), save: v => { for (const r of l) f(r).save(v); } }, ps = x.k === "rem" && !x.e ? [...new Set(D.map(persAt))] : [];   // one line, one name: the pencil names every date on it
  const rec = x.k === "blk" ? all(x.r, nmBlk) : ps.length ? all(ps, p => nmPers(p, x.a)) : null; if (rec) namePen(c, w, rec, nm);
  { const b = document.createElement("button"); b.type = "button"; b.className = "bkr"; b.textContent = "\u00d7"; b.title = x.k === "blk" ? `Remove Blackout, ${when}` : x.e ? `Remove the reminder ${nm}${x.e instanceof Ent && liveDays(x.e.id).some(i => i < x.a || i > x.b) ? ", on all its dates" : ""}` : ps.length > 1 ? `Remove these ${ps.length} reminders` : `Remove the reminder ${ps[0].name}`; b.setAttribute("aria-label", b.title);   // PTO-661: as a reminder's card has; the days the line names go together
    b.addEventListener("click", ev => { ev.stopPropagation(); const q = () => [...document.querySelectorAll(".sugs .bk:not([hidden])")], at = q().indexOf(c); if (x.k === "blk") {   // PTO-677: the dates on the line and no other: a row that goes on before or after what the list shows keeps the rest
        S.mand.list = S.mand.list.flatMap(r => { if (!x.r.includes(r)) return [r]; const o = []; if (mandIdx(r.a) < x.a) o.push({ ...r, b: isoOf(Math.min(mandIdx(r.b), x.a - 1)) }); if (mandIdx(r.b) > x.b) o.push({ ...r, a: isoOf(Math.max(mandIdx(r.a), x.b + 1)) }); return o; }); preErr(""); schedChanged(); }
      else if (x.e) evRemOff(x.e); else for (const p of ps) persDrop(p); scnKeep(); const l = q(); l[Math.min(at, l.length - 1)]?.querySelector(".ttl").focus({ preventScroll: true }); }); w.append(b); }
  const free = x.k === "rem" && !scnMany() ? D.filter(i => isWork(i) && !PTO.has(i) && !blkAt(i) && pickable(i)) : [];   // PTO-673 (Lief, 12/30/2026): a click on a line whose day is a free workday "should promote it to a planner card"; every reminder since PTO-633
  if (free.length) { c.title = "Click to open its card"; t.title += `. ${c.title}`; }
  c.addEventListener("click", ev => { if (!getSelection().isCollapsed) return; if (free.length) peekTo(free, !ev.detail); else hlTo(x.a, x.b, x.a); }); return c; }
// PTO-726 (Lief, 01/01/2027; PTO-673 took the PTO at once): a click on a reminder's line opens its card with the day not taken, and moves the calendar to it. The day in the card, or on the calendar, takes the PTO.
// A click anywhere else, or Escape, puts the line back. On a phone the calendar moves in its own pane, and the card stays in view
function peekTo(free, key) { PEEK.clear(); for (const i of free) PEEK.add(i); selDay = free[0]; candDays = new Set(); renderSugs();
  const c = [...document.querySelectorAll(".sugs .bk:not(.slim)")].find(q => +q.dataset.a <= free[0] && +q.dataset.b >= free[0]); PEEKHL = HLB = c ? [+c.dataset.a, +c.dataset.b] : null;
  refreshYear(); renderDetail(); renderSum(); tlCand(); yrSync(); if (NARROW.matches) see(CELLS.get(free[0]) || GHOST.get(free[0]), { block: "center" }); else calTo(free[0]);
  if (c) { see(c, { block: "nearest" }); if (key) c.querySelector(".ttl").focus({ preventScroll: true }); } }
function peekShut() { if (!PEEK.size) return; PEEK.clear(); if (HLB && HLB === PEEKHL) hlOff(); PEEKHL = null; renderSugs(); }
addEventListener("click", ev => { if (!PEEK.size) return; const now = [...PEEK], c = ev.target.closest?.(".bk:not(.slim), .namepop"); if (c && (!c.dataset.a || now.some(i => i >= +c.dataset.a && i <= +c.dataset.b))) return;
  setTimeout(() => { if (PEEK.size === now.length && now.every(i => PEEK.has(i))) peekShut(); }); }, true);   // after the click has done its own work, for the list is drawn again
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && PEEK.size && !ev.defaultPrevented) { const d = [...PEEK][0], back = document.activeElement?.closest?.(".bk"); peekShut(); if (back) document.querySelector(`.sugs .slim[data-a="${d}"] .ttl`)?.focus({ preventScroll: true }); } });
// PTO-666 (Lief, 12/30/2026): the switch's hover text is the names of its dates, as many as a hover text holds (95 letters)
const remList = l => { l = [...new Set(l.map(r => r.n))]; let t = "", k = 0; for (; k < l.length; k++) { const u = t ? `${t}, ${l[k]}` : l[k]; if (u.length > (k === l.length - 1 ? 95 : 84)) break; t = u; } return k < l.length ? `${t || l[k++].slice(0, 80)}, +${l.length - k} more` : t; };
function pfPaint() { document.querySelectorAll(".sugs :is(.slim, .pfnote)").forEach(e => e.remove());
  const cards = [...document.querySelectorAll(".sugs > .bk, .sugs > .partrow")], n = Object.fromEntries(PFK.map(([k]) => [k, 0])), view = [SCN.cur, ...YF.sug, floorI(), EN].join(), now = new Set(), keys = c => c.dataset.a === undefined ? ["part" + c.textContent] : range(+c.dataset.a, +c.dataset.b).flatMap(i => [PTO.has(i) && "p" + i, holAt(i) && "h" + i].filter(Boolean));
  for (const c of cards) { const k = pfKind(c); n[k]++; for (const q of keys(c)) { now.add(q); if (PF.had && PF.view === view && !PF.had.has(q)) PF.on[k] = true; } }   // what the user has just added is never hidden
  const same = PF.had && PF.view === view; PF.had = now; PF.view = view;
  const lo = Math.max(MINI, floorI()), hi = Math.min(MAXI, EN ?? MAXI), rems = new Set(range(lo, hi).filter(remAny)); if (same && [...rems].some(i => !PF.rems.has(i))) PF.on.rem = true; PF.rems = rems;   // a new reminder: in a line, or in the name of a card
  if (PF.on.rem !== PF.drawn) return renderSugs();   // the names of the cards were made with the other setting
  for (const c of cards) c.hidden = !PF.on[pfKind(c)];
  const lines = pfLines(), lk = new Set(lines.flatMap(x => range(x.a, x.b).map(i => x.k + i))); if (same) for (const x of lines) if (x.k !== "rem" && range(x.a, x.b).some(i => !PF.lines.has(x.k + i))) PF.on[x.k] = true;
  PF.lines = lk;
  const more = new Map();   // PTO-633: a whole group of Events set to Reminder can be thousands of lines: a year lists the first PERS_EV of them and says how many more there are
  for (const x of lines) { n[x.k]++; if (!PF.on[x.k]) continue; const box = $("sugs" + yearOf(x.a)); if (!box) continue; if (x.e) { const m = (more.get(box) || 0) + 1; more.set(box, m); if (m > PERS_EV) continue; } box.querySelector(":scope > .note")?.remove(); box.insertBefore(pfLine(x), [...box.children].find(c => +c.dataset.a > x.a) || null); }
  for (const [box, m] of more) if (m > PERS_EV) { const p = document.createElement("p"); p.className = "note pfnote"; p.textContent = `${(m - PERS_EV).toLocaleString()} more reminders from Events are on the calendar.`; box.append(p); }
  for (const box of document.querySelectorAll(".sugs")) if (box.children.length && [...box.children].every(c => c.hidden)) { const p = document.createElement("p"); p.className = "note pfnote"; p.textContent = "Everything in this list is hidden. Press Planner above to choose what shows."; box.append(p); }
  const cardOn = i => cards.find(c => +c.dataset.a <= i && +c.dataset.b >= i), all = [...evRems(lo, hi), ...range(lo, hi).filter(i => persAt(i) && persAt(i - 1) !== persAt(i)).map(i => ({ n: persAt(i).named ? persAt(i).name : "Reminder", a: i }))].filter(r => YF.sug.has(yearOf(r.a)) && liveYears().includes(yearOf(r.a))).sort((p, q) => p.a - q.a), inC = all.filter(r => { const c = cardOn(r.a); return c && pfKind(c) !== "rem" && PF.on[pfKind(c)]; });
  PF.n = n; for (const b of $("pflt").querySelectorAll("button")) { const k = b.dataset.k; b.setAttribute("aria-checked", PF.on[k]); b.querySelector("em").textContent = k === "rem" ? n.rem + inC.length : n[k]; if (k === "rem") b.title = remList(all); }   // Reminders counts those that only add a name to a card too (PTO-666)
  pfTab(); }
function pfTab() { const b = $("ltabs").querySelector('[data-t="max"]'), on = $("lpane").dataset.tab === "max", n = PF.n || {}, all = PFK.reduce((t, [k]) => t + (n[k] || 0), 0), seen = PFK.reduce((t, [k]) => t + (PF.on[k] ? n[k] || 0 : 0), 0), cut = PFK.some(([k]) => !PF.on[k] && n[k]);
  $("pf-n").textContent = cut ? ` ${seen} of ${all}` : ""; b.title = on ? "Choose what this list shows" : "Show the Planner"; if (on) b.setAttribute("aria-haspopup", "true"); else b.removeAttribute("aria-haspopup"); }
function pfShut(back) { const w = $("pflt"); if (w.hidden) return; w.hidden = true; const b = $("ltabs").querySelector('[data-t="max"]'); b.setAttribute("aria-expanded", "false"); if (back) b.focus(); }
function pfTog() { if (CFIRST || (SHDS && SHON)) return; const w = $("pflt"), b = $("ltabs").querySelector('[data-t="max"]'); if (!w.hidden) return pfShut(); w.hidden = false; b.setAttribute("aria-expanded", "true"); const r = b.getBoundingClientRect(); w.style.left = Math.max(8, Math.min(r.left, innerWidth - w.offsetWidth - 8)) + "px"; w.style.top = r.bottom + 5 + "px"; if (b.matches(":focus-visible")) w.querySelector("button").focus(); }
{ const w = $("pflt"); w.innerHTML = `<h3 id="pf-h">Show in This List</h3>` + PFK.map(([k, l]) => `<button type="button" role="switch" data-k="${k}" class="${k}"><u></u><b>${l}</b><em></em><i class="swt"></i></button>`).join("");
  w.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; PF.on[b.dataset.k] = !PF.on[b.dataset.k]; if (SHDS) { paintMany(SHDS); for (const q of w.querySelectorAll("button")) q.setAttribute("aria-checked", PF.on[q.dataset.k]); return; } if (b.dataset.k === "rem") return renderSugs(); pfPaint(); ttlFit(); });   // Reminders: the names in the cards change too
  w.addEventListener("keydown", ev => { const d = { ArrowDown: 1, ArrowUp: -1 }[ev.key], l = [...w.querySelectorAll("button")]; if (ev.key === "Tab" && document.activeElement === l[ev.shiftKey ? 0 : l.length - 1]) { pfShut(true); if (ev.shiftKey) ev.preventDefault(); return; } if (!d) return; ev.preventDefault(); l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); });
  document.addEventListener("pointerdown", ev => { if (!w.contains(ev.target) && !ev.target.closest?.('#ltabs [data-t="max"]')) pfShut(); }, true);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !w.hidden) { ev.preventDefault(); ev.stopPropagation(); pfShut(true); } }, true);
  document.addEventListener("focusin", ev => { if (!w.contains(ev.target) && !ev.target.closest('#ltabs [data-t="max"]')) pfShut(); }); addEventListener("resize", () => pfShut()); }
// A day in a card pressed (A3, A4; Lief, 12/27/2026: "clicking one of the days does not remove the card"): a PTO day is given back and stays as an outline, an outlined day is taken. The hours of a part day stay.
function cardDay(i, G) { selDay = i; HLB = null; candDays = new Set();
  if (PTO.has(i)) { const a = autoTag(i), c = claimOf(i), p = PART.get(i); if (p) p.keep = false; letGo(i); if (c) { if (!PEEK.has(i)) GIVEN.add(i); } else if (!p) AWAY.push({ d: [i], a }); }
  else { GIVEN.delete(i); put(i, claimOf(i) || takeBack(G)); }
  ptoChanged(); scnKeep(); if (!NARROW.matches) calTo(i); }
// PTO-726 (Lief, 01/02/2027): the Reminders of a day by name, as the hover texts of its card say them
const remName = i => andList([...new Set(at(i).filter(isRem).map(e => { const p = e.pers && PERS.find(q => q.id === e.pers); return e.pers ? p?.named ? p.name : "Reminder" : e.bank ? holShort(BANK_BY_ID[BANK_BY_ID[e.bank].of].name) : evName(e.n); }))]);
// The card of one break. x: { a, b: its first and last day drawn, G: its cards in date order, part: its part days }
function breakCard(x, segs, B, y) {
  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt !== undefined) e.textContent = txt; return e; };
  const D = range(x.a, x.b), rmd = D.filter(remAny), hols = andList(runNames({ a: x.a, b: x.b }, true).hol), own = new Map(); for (const G of x.G) if (G.rest) for (const i of G.own) own.set(i, G);
  const S1 = segs.filter(s => s.b >= x.a && s.a <= x.b), act = x.G.filter(G => !G.rest), runs = [...new Map(act.map(G => [G.a, [G.a, G.b]])).values()], p = D.filter(i => PTO.has(i)), nA = p.filter(autoTag).length, un = (x.part || []).filter(i => !PTO.has(i));
  const away = new Set([...own.keys()].filter(i => own.get(i).away)), typed = S1.map(s => BRKNAME.get(s.a)).find(q => q?.user)?.name || "", nm = typed ? { t: typed, more: 0, full: typed } : cardTitle({ a: x.a, b: x.b, own: away }), name = nm.full;
  const AT = p.length ? accrual().at : null, past = i => PTO.has(i) && (AT?.get(i)?.v ?? 0) < -1e-6, days = runs.length === 1 ? plural(runs[0][1] - runs[0][0] + 1, "Day") : runs.length ? `${runs.map(([a, b]) => b - a + 1).join(" + ")} Days` : act.length ? "0 Days" : "", one = runs.length === 1 ? runs[0] : [x.a, x.b];
  const card = el("div", "bk" + (p.length ? "" : act.length ? " fr" : " rest") + (nA ? " auto" : "")); card.setAttribute("role", "group"); if (rmd.length) card.classList.add("hasrem");   // its x is pink
  card.addEventListener("click", ev => { if (!ev.target.closest("button:not(.ttl), input, select, label, a") && getSelection().isCollapsed) hlTo(x.a, x.b, x.G[0].day); });
  const hrs = un.reduce((n, i) => n + PART.get(i).h, 0), pre = D.filter(i => PRE.has(i)).length;   // PTO-421: hours not filled are listed and paid for, and are no day off
  const cost = p.length ? plural(p.length, "PTO Day") + (hrs ? ` + ${hrTxt(hrs).replace("hour", "Hour")}` : "") : pre ? `${pre} Pre-approved` : away.size ? "" : "No PTO", hol = !p.length && act.length && D.some(holAt), src = p.length || !act.length || hol || x.G.some(cardMine) ? "" : "Reminder";   // hol: there without a choice of the user's
  const when = rng(...one, monDay), hn = cardTo(nm.t), n1 = el("span", "bkn", days), tc = el("span", "bkc", cost);
  if (nm.more) hn.append(el("i", "", `+${nm.more}`)); { const sp = el("span", "", nm.t); if (nm.short) sp.dataset.short = nm.short; hn.firstChild.replaceWith(sp); }
  hn.title = `${name}, ${when}${p.length && pre ? `, ${pre} pre-approved` : ""}`; hn.setAttribute("aria-label", `${nm.t}, ${when}`);   // the dates have no row of their own since PTO-633: a screen reader has them here and on the card
  if (p.length) n1.title = `${boost(runs.reduce((n, [a, b]) => n + b - a + 1, 0), p.length + un.reduce((n, i) => n + dayFrac(i), 0))} boost`;
  // The band: who put the card there and why: a holiday, a reminder, Auto Maxxer, or the user. A reminder's card, typed or from Events (PTO-633), stays the reminder's with PTO on its day or by the arrows, and is the user's once a day is taken by hand
  const pers = D.some(i => at(i).some(e => e.pers)), evr = !pers && D.some(i => remEvs(i).length), kOf = i => HOLD.get(i)?.k, ofR = i => kOf(i) === "r" || kOf(i) === "e", remP = (pers || evr) && p.every(i => ofR(i) || kOf(i) === "c") && (p.some(ofR) || !D.some(holAt)), [bw, bt] = nA ? [nA === p.length ? "Added by Auto Maxxer" : `${nA} of ${p.length} PTO Days by Auto Maxxer`, `Auto Maxxer placed ${nA === p.length ? "every PTO day" : `${nA} of the ${p.length} PTO days`} of this break: the days with a bolt`]
    : p.length ? remP ? ["Your Reminder", `Here for your reminder, with ${plural(p.length, "PTO day")}`] : ["Added by You", "You placed the PTO days of this break"] : hol ? ["Company Holiday", "A holiday you are off for already. The arrows add PTO to it"]
    : pers || evr || src ? ["Your Reminder", "Here for your reminder. The arrows add PTO to it"] : act.length ? ["Added by You", "Here for a day you picked"] : ["Not Taken", "Days you gave back. Click one to use PTO on it again"];
  const w0 = el("div", "bkw"), wb = el("span", "bks" + (nA ? " aut" : "")); wb.title = `${bw}. ${bt}`; wb.append(el("span", "l", bw), el("span", "s", nA ? nA === p.length ? "Auto" : `${nA} of ${p.length}` : { "Company Holiday": "Holiday", "Your Reminder": "Reminder", "Added by You": "By You" }[bw] || bw));   // l: where the pane has room; s: where it has not
  w0.append(hn, n1, tc, wb);
  { const i = D.find(persAt), one = i !== undefined && D.every(k => !persAt(k) || persAt(k) === persAt(i)), x1 = bw === "Your Reminder" && one && !typed ? nmPers(persAt(i), i) : S1.length ? nmBreak(S1) : null; if (x1) namePen(card, w0, x1, name); }   // PTO-658: a reminder's card names the reminder, any other with PTO its break; a holiday keeps its name
  card.setAttribute("aria-label", `${name}, ${when}, ${[days, cost, bw].filter(Boolean).join(", ")}`); const kd = { "Company Holiday": "free", "Your Reminder": "rem", "Added by You": "own" }[bw]; if (kd) card.classList.add(kd);
  { const give = p.filter(i => !isPast(i)), rest = [...own.values()], x1 = !p.length && rest.length ? rest.map(cardX).find(Boolean) : null;
    // PTO-726: in a holiday's break whose only PTO is a Reminder's, or whose Reminder is not taken, the x parts the two: the PTO comes back, the Reminder its line. With other PTO in the break it gives all of it back, as on any card
    const det = hols && !rest.some(G => G.away) ? (give.length ? give.length === p.length && give.every(remAny) : rest.length && rest.every(G => G.own.some(remAny))) && andList([...new Set((give.length ? give : [...own.keys()].filter(remAny)).map(remName))]) : "";
    if (give.length || x1) { const r = el("button", "bkr", "\u00d7"); r.type = "button"; r.title = det ? `Detach ${det} from ${hols}` : give.length ? "Take this break out of your plan" : x1.what; r.setAttribute("aria-label", `${r.title}: ${name}`);
      r.addEventListener("click", () => { if (!give.length && !det && !rest.some(G => G.away)) return x1.go(); for (const i of give) { const q = PART.get(i); if (q) q.keep = false; letGo(i); } AWAY = AWAY.filter(g => !rest.some(G => G.away === g)); for (const i of D) { GIVEN.delete(i); PEEK.delete(i); } candDays = new Set(); const at = [...document.querySelectorAll(".sugs .bk:not([hidden])")].indexOf(card); ptoChanged(); scnKeep(); const l = document.querySelectorAll(".sugs .bk:not([hidden])"); l[Math.min(at, l.length - 1)]?.querySelector(".ttl").focus({ preventScroll: true }); }); w0.append(r); } }
  // The strip. Up to nine days in one row with their numbers; up to twelve, smaller; more, in rows
  const w = el("div", "bkb"), d = el("div", "bkd" + (D.length > 9 ? " m" : "")); d.style.setProperty("--c", D.length > 12 ? Math.ceil(D.length / Math.ceil(D.length / 12)) : D.length);
  const cols = +d.style.getPropertyValue("--c"); if (cols > 10) d.classList.add("x");   // x: the narrowest days, whose month is set a little smaller
  for (const i of D) { const G = own.get(i), P = PTO.has(i), can = (P || !!G) && !isPast(i), au = P && autoTag(i), c = el(can ? "button" : "span", P ? "p" + (au ? " au" : "") + (past(i) ? " v" : "") : G ? G.away ? "o" : "o rm" : PRE.has(i) ? "a" : holAt(i) ? "h" : MAND.has(i) ? "b" : "", String(dateOf(i).getDate()));
    c.title = `${monDay(i)}: ${P ? `PTO${past(i) ? ", past your balance" : ""}${au ? ", placed by Auto Maxxer" : ""}${can ? ". Click to give it back" : ""}` : G ? "not taken. Click to use PTO" : PRE.has(i) ? "pre-approved PTO" : holAt(i) ? "holiday" : MAND.has(i) ? "Blackout" : "day off"}`;
    { const n = can && remAny(i) ? remName(i) : "", to = hols || (D.some(k => k !== i && PTO.has(k)) ? "this Break" : "");   // PTO-726: his words; a Reminder on its own has nothing to be added to
      if (n) c.title = (P ? to ? `Click to Remove ${n} from ${to}` : `Click to Remove PTO from ${n}` : to ? `Click to Add ${n} to ${to}` : `Click to Use PTO on ${n}`) + (past(i) ? "\nPTO past your balance" : "") + (au ? "\nPlaced by Auto Maxxer" : ""); }
    if (can) { c.type = "button"; c.dataset.i = i; c.setAttribute("aria-label", c.title.startsWith("Click") ? `${monDay(i)}: ${c.title}` : c.title); c.setAttribute("aria-pressed", P); c.addEventListener("click", () => cardDay(i, G)); }
    // PTO-633, PTO-652 (Lief, 12/29 and 12/30/2026): the month is in the strip, on a tab over its first day and over the first day of each month after
    if (i === D[0] || dateOf(i).getDate() === 1) { const m = MNAMES[dateOf(i).getMonth()], e = el("i", "mo", m.slice(0, 3)); e.setAttribute("aria-hidden", "true"); c.prepend(e); c.classList.add("hm"); }
    if (G && !G.away && can && cols < 6) { const u = el("i", "up", "Use PTO"); u.setAttribute("aria-hidden", "true"); c.append(u); }   // PTO-726 (Lief, 01/01/2027: option C): a reminder's own day, still a workday; the words where a day is wide enough for them
    d.append(c); }
  // A step pointed at says what the break becomes
  const say = w => { if (!w) { tc.textContent = cost; n1.textContent = days; card.classList.remove("pv"); return; }
    const add = new Set(w.add), out = new Set(w.gone), off = k => add.has(k) || (isOff(k) && !out.has(k)), at0 = w.add.length ? w.add[0] : (w.side === "L" ? act[0] : act[act.length - 1])?.at ?? x.a, [a, b] = runAround(at0, off), n = range(a, b).filter(k => add.has(k) || (PTO.has(k) && !out.has(k))).length;
    tc.textContent = n ? plural(n, "PTO Day") : "No PTO"; n1.textContent = plural(b - a + 1, "Day"); card.classList.add("pv"); };
  card.dataset.a = x.a; card.dataset.b = x.b;
  const M = x.G.map(G => cardSteps(G, B, say)); x.G.forEach((G, k) => CARDS.set(G.key, { el: card, m: M[k] }));
  w.append(M[0].L, d, M[M.length - 1].R); card.append(w0, w);
  for (const i of x.part || []) card.append(partRow(i, y));
  return card; }
// PTO-619 (Lief, chat 117), A10: a card's title, and a box's, is a button that brings its break to the middle of the calendar and outlines it. It changes nothing else.
// The press is the card's (Lief, 12/27/2026): anywhere on it but its other controls does the same; text just selected by dragging is no press
function cardTo(text) { const b = document.createElement("button"); b.type = "button"; b.className = "ttl"; b.textContent = text; b.title = "Show this break on the calendar"; return b; }
// A8 (PTO-210, Lief, chat 67): Remove on the card of a reminder's or an event's day with no PTO removes that card. A reminder's is the
// reminder's x in Personal Reminders (E8: it is removed, its PTO days released); an event's steps it down to On Calendar (E4, K4:
// its cards go and its PTO days are released; E6, every instance). A day given back in a card is taken off the list (PTO-623).
function cardX(G) { const kind = G.key[0];
  if (G.away) return { what: "Remove this card", go() {} };
  if (kind === "p") { const p = PERS.find(x => x.id === +G.key.split(":")[1]); return p ? { what: `Remove the reminder ${p.name}`, go: () => persDrop(p) } : null; }
  const c = kind === "e" ? claimOf(G.day) : null; if (!c || c.k !== "e") return null;
  return { what: "Remove this card", go: () => { GIVEN.delete(G.day); PEEK.delete(G.day); ptoChanged(); scnKeep(); } }; }   // PTO-336 (Lief, chat 79): one name per state
// THE STEPS OF A CARD (PTO-117, PTO-195). Four chevrons a side (three until PTO-286). Rules in docs/pto-rules.md, section 4:
//   A1  a chevron that is not lit takes every chevron up to it on its side; on a card at rest, the card's own days too.
//   A2  the outermost lit chevron steps its side down one.
// Hovering or focusing a chevron previews it in the card and on the calendar and spends nothing. Nothing is blocked
// (PTO-058): a step the year's balance cannot cover is dimmed and says why, and can still be taken.
// The boost (PTO-410, PTO-614, Lief, chat 116; the days off per PTO day, "4×", until v2.1.48, PTO-015): how far the days off that PTO adds go past the PTO days
// used, in percent. A break's PTO adds its length less the longest run already off inside it: a Friday beside a weekend and a Thursday holiday adds 2 for 1, 100%.
// Never below 0: hours paid for that take no whole day add no day off.
const addDays = (a, b, has = k => PTO.has(k)) => { let m = 0, r = 0; for (let k = a; k <= b; k++) { r = has(k) || !(regOff(k) || PRE.has(k)) ? 0 : r + 1; if (r > m) m = r; } return b - a + 1 - m; };
const boost = (off, pto) => pto ? Math.round(off * 100 / pto) + "%" : "";   // PTO-614 (Lief, 12/28/2026): the days off in a row, over the PTO days used
const takeBack = G => ({ k: "h", a: !!(G.away && G.away.a && S.auto.k) });   // PTO-623: a day Auto Maxxer had placed is its own again while its strategy is on
function cardSteps(G, B, tell) {
  const of = G.key, lad = G.lad, on = !G.rest, has = G.p.length > 0, lv = G.lv, held = { L: G.L, R: G.R };
  const lvl = side => side === "L" ? lv[0] : lv[1], rung = (side, n) => n ? lad[side][n - 1].days : [];
  // What a side at level n means: the days to add (on a card at rest, the centre's own days too) and the days to release.
  // down: a step down (A2) only releases; it never takes a day (v0.7.49: a rung can name a lone workday the card does not hold).
  const want = (side, n, down) => { const w = new Set(rung(side, n)); return { add: down ? [] : [...(G.rest ? G.own : []), ...w].filter(k => !PTO.has(k)).sort((x, y) => x - y), gone: held[side].filter(k => !w.has(k)) }; };
  // C6 (v0.7.58, Lief, chat 47): a card reads only the days it holds, so the cards of a band add up to the band. Its days run
  // from its first own day to its last. Plain days off beyond its last day are its own, up to the next card; plain days off
  // before its first day are its own only when no card stands before them (they are that card's). Another card's PTO day or
  // block of days off is never counted.
  const isK = of[0] === "k";
  const fig = (add, gone) => { const X = new Set(gone), M = new Set([...add, ...G.p.filter(k => !X.has(k))]), other = k => (PTO.has(k) && !M.has(k)) || (ANCBLK.has(k) && !(isK && k >= G.at && k <= G.to));
    let a = G.at, z = G.to; for (const k of M) { if (k < a) a = k; if (k > z) z = k; }
    { let k = a - 1; while (k >= MINI && regOff(k) && !other(k)) k--; if (!(k >= MINI && other(k))) a = k + 1; }
    while (z + 1 <= MAXI && regOff(z + 1) && !other(z + 1)) z++;
    return { a, z, total: z - a + 1, n: M.size, add: addDays(a, z, k => M.has(k)) }; };
  const now = fig(G.rest ? G.own : [], []);
  // What the year's balance makes of a step: only the days it would add, crediting the days it hands back.
  const cost = w => { const sy = pyOf(w.add.length ? w.add[0] : G.day), left = B[sy]?.left ?? 0;
    const need = sumOf(w.add, addCost); const back = w.gone.filter(k => pyOf(k) === sy), b = B[sy];
    return { need, left, sy, over: !b ? need > 1e-6 : netWith(b, need - sumOf(back, goneCost), byDay(b, sy, w.add, addCost) - byDay(b, sy, back, goneCost)) < -1e-6 }; };   // PTO-050: a part day costs its fill
  const cy = cardYear(G), when = (a, z) => rng(a, z, i => dh(i, cy));   // PTO-232: the card sits under its year heading
  // PTO-708 (Lief, 12/31/2026: "the hover text displays the wrong information"): an arrow's words give the whole break as the click leaves it, the figures the card then shows
  const whole = w => { const A = new Set(w.add), X = new Set(w.gone), off = k => A.has(k) || (isOff(k) && !X.has(k)), [a, z] = runAround(w.add.length ? w.add[0] : G.at, off); return { a, z, total: z - a + 1, n: range(a, z).filter(k => A.has(k) || (PTO.has(k) && !X.has(k))).length }; };
  const say = f => `${when(f.a, f.z)}, ${plural(f.total, "day")} off, ${plural(f.n, "PTO day")}`;
  const left = f => `${when(f.a, f.z)}: ${plural(f.total, "day")} off, ${f.n ? plural(f.n, "PTO day") : "no PTO"}`;
  const pips = [];
  const group = side => { const g = document.createElement("span"); g.className = "pips";
    for (const n of side === "L" ? [4, 3, 2, 1] : [1, 2, 3, 4]) {
      const p = document.createElement("button"); p.type = "button"; p.className = "pip";
      p.dataset.g = of; p.dataset.side = side; p.dataset.n = n;
      if (n > lad[side].length || !G.sides[side]) { p.classList.add("none"); p.disabled = true; p.setAttribute("aria-hidden", "true"); }
      else pips.push({ p, side, n });
      g.appendChild(p); }
    return g; };
  const aim = (side, n) => on && n === lvl(side) ? n - 1 : n;   // A2
  function paint(pv) {
    for (const { p, side, n } of pips) {
      const x = want(side, n), cx = cost(x), fx = whole(x), lit = on && n <= lvl(side), t = want(side, aim(side, n), aim(side, n) !== n);
      p.className = "pip" + (lit ? " lit back" : "") + (pv && pv.side === side && n <= pv.n && n > lvl(side) ? " pv" : "") + (cx.over ? " dim" : "");
      p.setAttribute("aria-pressed", lit);
      p.setAttribute("aria-label", `${plural(n, "step")} ${side === "L" ? "before" : "after"}: ${lit ? `give back ${plural(t.gone.length, "PTO day")}, leaves ${left(whole(t))}` : say(fx)}`);   // PTO-702: a lit arrow gives days back, and says so
      p.title = lit ? `Give back ${plural(t.gone.length, "PTO day")}. Leaves ${left(whole(t))}` : "Take " + say(fx) + (cx.over ? `. More than the ${plural(nd(Math.max(0, cx.left)), "PTO day")} left in ${cx.sy}` : "");
    }
  }
  const cand = days => { candDays = new Set(days || []); refreshYear(); tlCand(); };
  const gL = group("L"), gR = group("R");             // built before the wiring below, which walks pips
  for (const { p, side, n } of pips) {
    const quiet = () => sugQuiet && sugQuiet[0] === of && sugQuiet[1] === side && sugQuiet[2] === n;
    const pv = { side, n }, enter = () => { if (quiet()) return; paint(pv); tell({ ...want(side, aim(side, n), aim(side, n) !== n), side }); cand(want(side, n).add); };
    const leave = () => { if (!p.isConnected) return; if (sugQuiet && sugQuiet[3] === p) sugQuiet = null; paint(); tell(null); cand(null); };   // a chevron removed by a redraw says nothing
    p.addEventListener("mouseenter", enter); p.addEventListener("focus", () => { if (p.matches(":focus-visible")) enter(); });   // keyboard focus previews; a click's focus does not
    p.addEventListener("mouseleave", leave); p.addEventListener("blur", leave);
    p.addEventListener("click", () => {
      const w = want(side, aim(side, n), aim(side, n) !== n);
      w.gone.forEach(letGo);
      for (const k of w.add) put(k, claimOf(k) || (G.rest && G.own.includes(k) ? takeBack(G) : awayOf(k) ? { k: "h" } : { k: "c", s: side }));   // D2: a day that carries a reminder or an On Planner event is that Maxxer Day
      // The card is about to be redrawn. sugQuiet keeps the chevron just tapped showing the result, not a preview, until
      // the pointer leaves it; [3] is the live element, handed on by the redraw.
      candDays = new Set(); sugFocus = [of, side, String(n)]; sugQuiet = [of, side, n, null]; ptoChanged();
      if (!has && w.add.length) see(CELLS.get(w.add[0]), { block: "center", behavior: "smooth" });   // a fresh take centres the week it starts in
    }); }
  paint();
  return { L: gL, R: gR, now, lv, pips };
}

// PTO-323 (Lief, chat 68): a day pressed in a card comes to the middle of the calendar; a day just past the year shown is its greyed cell.
// PTO-114: on a phone the Calendar pane comes into view too.
const calTo = i => { if (NARROW.matches) goPane("cal"); see(CELLS.get(i) || GHOST.get(i), { block: "center", behavior: "smooth" }); };
// ---------- Auto-plan (PTO-022) and its strategies (PTO-021) ----------
// Auto-plan fills the plan the way a person would: it takes card positions, and where the cards run out, long weekends
// beside a block of days off. The ENGINE block is unchanged. Rules U1 to U7 in docs/pto-rules.md (PTO-195):
//   - A run first removes every Auto-tagged day, then plans. It never moves or removes any other day; Undo puts the page back.
//   - It BUILDS ON Maxxer Days, Hand days included (M9): the chevrons of every card that is not at rest, from where it stands.
//     A card at rest is not used.
//   - EVERY DAY IS USED (v0.6.x), unless Days to Use/Year says fewer. So the strategy's band is a preference, not a
//     filter: days go to breaks of the strategy's length first, and to other breaks only when none of that length fits.
//   - A LONG WEEKEND (PTO-196, Lief, chat 41) is the most contiguous days off that up to two PTO days can make beside a block
//     of days off, on either side or one each side. It names no weekday, so it holds on every schedule.
//   - On Accrued nothing is placed ahead of accrual, and that rule wins over using every day; the result line says so.
//   - Breaks are spread out by default (v0.6.x; a pill until then): two picks closer than auto_gap_days lose score.
//     It is a preference between plans that use the same days and never costs a PTO day.
// >>> AUTOPLAN
// The choice itself, with no page in it (tools/tests/autoplan.js runs it alone). cands: { a, b, v, y0, c0, y1, c1 } --
// first and last day off, score, the year of the first PTO day and the days it costs there, and the same for a second
// year when the PTO days cross into one (else y1 = y0, c1 = 0). budget: year -> days. o.gap, o.gapW: two picks whose
// days off stand closer than gap days lose up to gapW of score. o.ok(c, before): may c be taken when `before` days
// are already picked in its first year (the accrual rule); absent, always. o.run(c, y, before) (PTO-463): what year y has used once c is taken, where that is
// not before + c's days there: carried days not used by their date count as used from then on. Two picks keep two workdays between them,
// so they stay two breaks and strand nothing. The gap preference is not capped (v0.6.w capped it at half a pick; a
// capped penalty is cheapest inside a cluster, and made clusters). autoPlan adds a large sum per PTO day to v, so a
// plan that uses more days always wins and the preference only chooses among plans that use the same days. Dynamic programme in date order: the state is the last pick and the
// days used in the year its PTO ends in. Returns the picks in date order.
function autoSolve(cands, budget, o) {
  const C = cands.slice().sort((p, q) => p.a - q.a || p.b - q.b), T = C.map(() => new Map());
  const sq = (w, d) => w && d < o.gap ? w * (1 - d / o.gap) ** 2 : 0;   // squared since v0.7.61: a break goes to the widest gap, not to the first one
  // o.wk(c), o.wkW (v0.7.61, time balance): two picks that both pass o.wk and stand closer than o.wkGap days (else gap) lose wkW, whatever
  // is picked between them. The state then also carries the last such pick while it is still within gap days.
  const wk = o.wk && o.wkW ? o.wk : null;
  let best = null;
  C.forEach((c, i) => {
    const mine = wk && wk(c);
    const put = (before, score, from, lw) => {
      const u0 = o.run ? o.run(c, c.y0, before) : before + c.c0, u1 = !c.c1 ? 0 : o.run ? o.run(c, c.y1, 0) : c.c1;
      if (u0 > (budget[c.y0] || 0) + 1e-6 || u1 > (budget[c.y1] || 0) + 1e-6) return;
      if (o.ok && !o.ok(c, before)) return;
      const u = c.c1 ? u1 : u0, key = u + "|" + lw, had = T[i].get(key);
      if (!had || score > had.s + 1e-6) T[i].set(key, { s: score, from, u, lw });
    };
    put(0, c.v, null, mine ? i : -1);
    for (let j = 0; j < i; j++) { const p = C[j]; if (c.a < p.b + 3) continue;
      const lastY = p.c1 ? p.y1 : p.y0;
      for (const [key, st] of T[j]) { let lw = st.lw, w = 0;
        if (lw >= 0) { const d = c.a - C[lw].b - 1; if (d >= (o.wkGap || o.gap)) lw = -1; else if (mine) w = o.wkW; }   // flat since v0.7.63 (Lief, chat 48): inside the window the holiday order chooses, not the distance
        put(c.y0 === lastY ? st.u : 0, st.s + c.v - sq(o.gapW, c.a - p.b - 1) - w, [j, key], mine ? i : lw); } }
    for (const [key, st] of T[i]) if (!best || st.s > best.s + 1e-6) best = { s: st.s, i, key };
  });
  const out = []; for (let at = best && [best.i, best.key]; at; at = T[at[0]].get(at[1]).from) out.unshift(C[at[0]]);
  return out;
}
// <<< AUTOPLAN
const AUTO_SH = { long: [3, 3, 3, 3], week: [10, 10], bal: [10, 3, 3], two: [17, 4], ext: [26] };   // PTO-682
const AUTO_K = [["long", "Weekends"], ["week", "Weeks"], ["bal", "Balanced"], ["two", "2 Weeks"], ["ext", "Extended"]];   // the strategies, shortest breaks first and Balanced in the center (PTO-410, Lief, 12/28/2026); Weekends: PTO-290 (Lief, chat 63)
// U1: every Auto-tagged day goes: a long weekend, and a chevron Auto-plan took. What the user took stays.
function autoDrop() { for (const i of [...HOLD.keys()]) if (autoTag(i)) letGo(i); }
// I8: Undo ("Remove Auto-plan's days") puts back the days as they stood before the last run, while nothing has changed
// since, and removes every day that is still Auto-tagged: the page is as it was before Auto-plan placed anything.
let AUTOSEEN = { sig: null, l: [] };   // PTO-410: the versions shown since the settings last changed, each its days
const AUTO_ALL = [0, 12], AUTO_MIN = 3, autoIn = w => m => (m - w[0] + 12) % 12 < w[1];   // the timeframe: its first month and how many; it can run over the year's end
let AUTOT = 0, AUTOUNDO = null, AUTOCANDS = [];   /* exported AUTOCANDS */   // the page test reads the offers
const holdSig = () => JSON.stringify([holdRows(), [...PART].map(([i, p]) => [i, p.h, p.keep])]);
// PTO-748 (Lief, 01/02/2027: "A visual warning should be implemented to alert the user to this condition"): what Auto Maxxer's plan leaves out because of its timeframe, a sentence each, for the Cal showing; none with no plan
// or all year. The carried days that will expire are read from the balance, so they are right for a plan opened again and go as soon as the user takes them. AUTOSHORT: the days that did not fit, by the plan they were counted for
const AUTOSHORT = new Map(), fitSig = () => JSON.stringify([holdSig(), S.auto.k, S.auto.w, S.auto.n]);
function autoWarn() { const A = S.auto, out = []; if (!A.k || A.w[1] === 12) return out;
  const B = balance(), mIn = autoIn(A.w), live = pyOn(), short = AUTOSHORT.get(fitSig()) || {}, tf = BASIC ? "the Timeframe set in Advanced" : "your Timeframe", th = BASIC ? " there" : "";
  for (const y of live) { const b = B[y], at = live.length > 1 ? `In ${pyName(y)}, ` : "", n = A.n[y];
    if (b.day !== null && !b.end && b.day >= TODAY_I && b.lost > 0) { let inn = 0, free = 0, off = 0;   // workdays by the date: in the timeframe, those of them still free, and the free ones outside it
      for (let i = Math.max(0, pyA(y)); i <= b.day; i++) if (isWork(i) && !isPast(i)) { const w = mIn(dateOf(i).getMonth()); if (w) inn++; if (!PTO.has(i)) w ? free++ : off++; }
      if (off && !(free && n !== null && aunHeld(y)[0] >= n)) { const one = bal(b.lost) === "1"; out.push(`${at}${loseAmt(b)} ${monDay(b.day)}, ${inn ? `and ${tf} has too few days before then` : `before ${tf} starts`}. Start it earlier${th} to use ${one ? "it" : "them"}.`); } }
    if (short[y]) out.push(`${at}${balAmt(short[y])} of PTO ${bal(short[y]) === "1" ? "doesn\u2019t" : "don\u2019t"} fit in ${tf}. Widen it${th} to place ${bal(short[y]) === "1" ? "it" : "them"}.`); }
  return out; }
// The line under the settings row that says it, in every mode and on a phone; the Timeframe's bar takes the same yellow edge. Closed with its x, it stays away until it has something else to say
function warnShow(l) { const e = $("au-warn"), t = l.join("\n"); if (t !== warnShow.t) { warnShow.t = t; warnShow.shut = false; $("au-warnt").replaceChildren(...l.map(x => { const p = document.createElement("p"); p.textContent = x; return p; })); } e.hidden = !t || !!warnShow.shut; $("au-w").classList.toggle("wn", !!t); }
function holdLoad(rows) { PTO.clear(); HOLD.clear();
  for (const r of rows) if (isWork(r[0])) put(r[0], { k: r[1], id: r[2] ?? undefined, a: !!r[3], s: r[4] ?? undefined }); }
function autoUndo() { clearTimeout(AUTOT); const mine = [...HOLD.keys()].filter(autoTag).sort((a, b) => a - b).join(); if (mine && !AUTOSEEN.l.length) AUTOSEEN.l.push(mine);   // a plan that came with the page counts as shown
  if (AUTOUNDO && AUTOUNDO.sig === holdSig()) holdLoad(AUTOUNDO.rows); autoDrop();
  AUTOUNDO = null; S.auto.k = null; ptoChanged(); scnKeep(); }   // PTO-278: Reset says nothing and leaves no pill picked; since PTO-284 the picked pill, clicked again, is Reset
// On Accrued: what each day has in hand and has used before Auto-plan adds anything, and for each day the least
// room any later hand-placed day of its year has. A pick must leave every day it takes, and every such later day, at zero or above.
// F (PTO-463): year -> the carried days a plan is to use by their date. They stay in the room after the date, and what the plan takes counts as F at least from the day after;
// the rest of the ones unused today are out of it.
function autoRoom(F) {
  if (S.pin.mode !== "accrued") return null;
  const room = new Map(), after = new Map(), aftBy = new Map(), BL = balance();   // aftBy: the least room of the later hand-placed days on or before the date
  for (const y of pyLive()) {
    const R = payRun(y), n = R.s, g = grantOf(y), c = carryOf(y);
    const a = y === proY() ? proI() : pyA(y), b = pyB(y); let k = 0, u = 0;
    for (let i = a; i < b; i++) { if (R.cum.has(i)) k = R.cum.get(i); u += dayCost(i);
      room.set(i, c + (n ? hq(g * k / n) : 0) - u - (BL[y].day !== null && i > BL[y].day ? RN(BL[y].lost - (F[y] || 0)) : 0)); }   // PTO-038; PTO-748: the carried days beyond F go unused, so they pay for nothing later
    let m = Infinity, m1 = Infinity; for (let i = b - 1; i >= a; i--) { after.set(i, m); aftBy.set(i, m1); if (!PTO.has(i) && !PART.has(i)) continue;
      const by = F[y] && i <= BL[y].day; if (RB(room.get(i) - (F[y] && !by ? F[y] : 0)) >= 0) by ? m1 = Math.min(m1, room.get(i)) : m = Math.min(m, room.get(i)); }
  }
  return (c, before) => { const seen = {};
    for (const d of c.days) { const y = pyOf(d), n0 = seen[y] ?? (y === c.y0 ? before : 0), n = seen[y] = (F[y] && d > BL[y].day ? Math.max(n0, F[y]) : n0) + addCost(d);
      if (RB(room.get(d) - n) < 0) return false; }
    for (const y in seen) { const last = c.days.filter(d => pyOf(d) === +y).pop(); if (RB(aftBy.get(last) - seen[y]) < 0 || RB(after.get(last) - (F[y] ? Math.max(seen[y], F[y]) : seen[y])) < 0) return false; }
    return true; };
}
// What decides a plan, in this order (PTO-201, Lief, chat 48), and the sums keep the order: the PTO days it uses (AUTO_USE each);
// the breaks of the strategy's shape (AUTO_SHAPE a break, not a PTO day: a costly break earns no more than a cheap one); the days
// off it adds (AUTO_OFF each: a break's length, less the longest run already off inside it; PTO-410, Lief, chats 110 and 116, v2.1.49), less AUTO_WK for each
// PTO day of a break as long as a week, so a plain week for 5 days never goes before a holiday week for 4;
// the longer break (AUTO_LEN a day off) and the even spread (AUTO_GAP at most, a pair that stands closer than the plan's breaks would, spaced evenly in the timeframe) against
// the holiday order of settings.tsv (AUTO_HOL times the holiday's place from the end, a break, and twice that for a break of the
// strategy's shape, so a week goes to Christmas or Thanksgiving before a long weekend does); these three weigh against each other
// (PTO-410, 12/27/2026; until v2.1.54 one after the other, the spread last); a break built on an Event or Reminder day (AUTO_ON). No PTO day is placed
// outside the timeframe (PTO-748, Lief, 01/02/2027; until v2.2.62 those that did not fit went to the nearest months, and carried days to wherever they had not expired). AUTO_MUST holds a break chosen in a first pass.
// The strategies' breaks are bands of days off (settings.tsv; Lief, 12/28/2026): Weekends, Weeks, 2 Weeks, Extended. Weekends: its band. Weeks: its band, and what is left goes to long
// weekends. 2 Weeks: two whole Monday-to-Friday weeks, then any other break of its band, then weeks, then long weekends. Extended: three whole weeks, or the longest of its band where the
// days make none, then as 2 Weeks.
// Balanced: weeks with about half the days, then long weekends. (v0.7.61: the weeks are time-balanced.)
// PTO-463: the carried days Auto Maxxer is to use by their date: those still unused, no more than the workdays left in the timeframe to take them on (PTO-748). None with 12/31 (they are in the days that keep), once the date has gone by, or while the year is over its balance.
const autoSeek = (y, left, unused) => { const b = balance()[y]; if (b.day === null || b.end || left < 0 || !(unused > 0)) return 0; const inW = autoIn(S.auto.w); let n = 0; for (let i = Math.max(0, pyA(y)); i <= b.day && n < unused; i++) if (isWork(i) && inW(dateOf(i).getMonth()) && !isPast(i) && (!PTO.has(i) || autoTag(i))) n += addCost(i); return RN(Math.min(unused, n)); };
const AUTO_USE = 1e8, AUTO_SHAPE = 1e6, AUTO_OFF = 1e3, AUTO_HOL = 30, AUTO_ON = 0.5, AUTO_GAP = 500, AUTO_BAL = 3000, AUTO_COST = 1e5, AUTO_MUST = 1e11, AUTO_WK = 3e3, AUTO_LEN = 100,
  AUTO_LOSS = 2, AUTO_VARY = [250, 500, 900, 1600], AUTO_KEEP = 400;
function autoPlan(next) { clearTimeout(AUTOT);
  const was = { rows: holdRows() };
  autoDrop(); preBuild(); holdSync();
  const A = S.auto, M = META.auto, B = balance(), live = pyOn(), YRS = pys(), wlo = M.bands.week[0], budget = {};
  // PTO-463 (Lief, chat 95): the days a year has are its carried days still to use by their date (seek) and the days that keep (keep). Days to Use is set for each year (PTO-290)
  const seek = {}, keep = {};
  for (const y of YRS) { const on = live.includes(y), n = A.n[y] ?? Infinity, u = on ? autoSeek(y, B[y].left, B[y].exp - B[y].by) : 0;
    budget[y] = on ? Math.max(0, Math.min(B[y].left + u, n)) : 0; keep[y] = on ? Math.max(0, Math.min(B[y].left, n)) : 0; seek[y] = Math.min(u, budget[y]); }
  const away = new Set(AWAY.flatMap(g => g.d)), segs = segments(), fixed = segs.filter(x => x.p.some(k => !isAnchor(k)));
  // PTO-410 (Lief, 12/27/2026): the timeframe. room: its days still to come, which the breaks share evenly. wide: every break on offer; cands: those with all their PTO days in it
  const mIn = autoIn(A.w), inW = i => mIn(dateOf(i).getMonth()); let room = 0;
  for (let i = 0; i < NDAYS; i++) if (live.includes(pyOf(i)) && !isPast(i) && inW(i)) room++;
  const wide = [], seen = new Set(), holRank = {}; M.hol.forEach((grp, r) => grp.forEach(id => { holRank[id] = M.hol.length - r; }));
  // One break on offer: the PTO days it adds, and the card whose step it is (none for a long weekend). Its first and last day
  // off are those of the whole break it makes, whoever holds the other PTO days in it.
  const offer = (days, g, key, glo) => {
    days = [...new Set(days)];   // a day both a back and a forward step reach is one PTO day (v0.7.60)
    const id = days.join(","); if (!days.length || seen.has(id) || days.some(k => away.has(k))) return;   // PTO-623: never on the days of a card at rest (U3)
    const add = new Set(days), off = k => add.has(k) || isOff(k); let start = days[0], end = days[days.length - 1];
    while (start - 1 >= MINI && off(start - 1)) start--; while (end + 1 <= MAXI && off(end + 1)) end++;
    const total = end - start + 1;
    let on = false; for (let k = start; k <= end; k++) { if (!PTO.has(k)) continue; if (g ? isMax(k) : isAnchor(k)) on = true; else if (!g) return; }   // U2: a break holding a Maxxer Day is preferred. U5: a long weekend joins no break that holds a Hand or chevron day
    if (S.renew && !(inShown(days[0]) && inShown(days[days.length - 1]))) return;   // PTO-460: a PTO year can run past the years shown
    const y0 = pyOf(days[0]), y1 = pyOf(days[days.length - 1]), c0 = days.filter(k => pyOf(k) === y0).length;
    if (!budget[y0] || (y1 !== y0 && !budget[y1])) return;
    seen.add(id);
    let hol = 0, run = 0, was = 0; const near = []; for (let k = start; k <= end; k++) { run = isOff(k) ? run + 1 : 0; if (run > was) was = run; }
    const gain = total - was;
    for (let k = start; k <= end; k++) { const h = bankAt(k); if (h) hol = Math.max(hol, holRank[String(h.of ?? h.id).replace(/\d+$/, "")] || 0); }
    for (const x of fixed) { if (x.a <= end && x.b >= start) continue; const d = x.b < start ? start - x.b - 1 : x.a - end - 1; near.push(Math.max(0, d)); }
    wide.push({ a: start, b: end, v: 0, y0, c0, y1, c1: days.length - c0, days, g, key, total, lo: glo, gain, hol, on, near });   // glo: the card's first day (the chevron side, U4)
  };
  // U2 (M9): the chevrons of every card that is not at rest, from where the card stands outward. Hand days are Maxxer Days:
  // Auto-plan builds on them. U3: a card at rest is not used.
  // U11 (v0.7.62, Lief, chat 48): the offers are each card's own chevrons, as the pane shows them (SUGS), and the whole-break ladder
  // (BRKS) for a break that runs through more than one card. A card's own offer comes first, so a day set both make is the card's.
  for (const G of [...SUGS.filter(G => !G.rest), ...BRKS]) { if (!YF.sug.has(cardYear(G))) continue; const lad = G.lad;
    for (let l = G.lv[0]; l <= lad.L.length; l++) for (let r = G.lv[1]; r <= lad.R.length; r++) offer([...(l ? lad.L[l - 1].days : []), ...(r ? lad.R[r - 1].days : [])].filter(k => !PTO.has(k)).sort((x, y) => x - y), G.key, G.key + ":" + l + ":" + r, G.lo); }
  // U5, the long weekend (PTO-196): for each block of days off -- with any Event, Reminder or pre-approved day that already
  // stands against it -- the most contiguous days off that up to two PTO days can make: one or two before, one or two after,
  // or one each side. Fewer PTO days wins a tie, then the earlier date. Nothing is offered that strands a workday (C9). Where
  // the winner costs two days the best one-day long weekend is offered as well, so an odd day left over can still be used (A6).
  const freeW = w => isWork(w) && !PTO.has(w);
  const lw = (i, b) => { const out = [];
    for (const [nb, na] of [[0, 1], [1, 0], [1, 1], [0, 2], [2, 0]]) {
      const days = [...range(i - nb, i - 1), ...range(b + 1, b + na)]; if (!days.every(freeW) || days.some(k => away.has(k))) continue;
      const add = new Set(days), off = k => add.has(k) || isOff(k); let s = days[0], e = days[days.length - 1];
      while (s - 1 >= MINI && off(s - 1)) s--; while (e + 1 <= MAXI && off(e + 1)) e++;
      if ([[s - 1, -1], [e + 1, 1]].some(([w, st]) => freeW(w) && !freeW(w + st) && !wrkAt(w + st) && !loneBySched(w))) continue;   // one workday left alone
      out.push({ days, n: days.length, total: e - s + 1, s }); }
    return out.sort((p, q) => q.total - p.total || p.n - q.n || p.s - q.s || p.days[0] - q.days[0]); };
  for (let i = 0; i < NDAYS; i++) {
    if (!isOff(i) || isPast(i)) continue;
    let b = i; while (b + 1 < NDAYS && isOff(b + 1)) b++;
    if (!(i > 0 && isOff(i - 1))) { const opts = lw(i, b);
      if (opts.length) { offer(opts[0].days, null, null); if (opts[0].n > 1) { const one = opts.find(o => o.n === 1); if (one) offer(one.days, null, null); } } }
    i = b;
  }
  let cands = wide.filter(c => c.days.every(inW)); AUTOCANDS = cands;
  const inBand = (c, k) => { const [lo, hi] = M.bands[k]; return c.total >= lo && (!hi || c.total <= hi); }, isLong = c => inBand(c, "long"), isWeek = c => inBand(c, "week");
  // One pass. `shape`: the shape that is counted. `must`: what earlier passes chose. `wk`: the breaks that are time-balanced among
  // themselves (U10). `use`: every day is used (AUTO_USE a day); without it the pass counts its shape first and then spends the
  // fewest PTO days (AUTO_USE a break of the shape, AUTO_COST a day), which is how 2 Weeks and Extended buy theirs (U7).
  let ok = null, F = seek;   // F: what the plan in hand is to use of the carried days by their date
  for (const c of wide) for (const [y, k] of [[c.y0, "b0"], [c.y1, "b1"]]) c[k] = B[y].day === null ? 0 : c.days.filter(d => pyOf(d) === y && d <= B[y].day).length;   // its days on or before the date, in each year
  const run = (c, y, before) => { const f = F[y] || 0, n = y === c.y0 ? c.c0 : c.c1, by = y === c.y0 ? c.b0 : c.b1; return !f || n === by || before + by >= f ? before + n : RN(f + n - by); };
  // even: the days between two breaks when the plan's breaks stand evenly in the timeframe. reuse: what a PTO day loses for each version already shown that holds it
  let even = M.gap, weekGap = M.gap, reuse = 0;
  const used = new Map(), sq = d => d < even ? (1 - d / even) ** 2 : 0;
  const solve = (list, bud, shape, must, wk, use = true, all = true) => { must = must || [];
    for (const c of list) c.v = (use ? AUTO_USE * c.days.length + (shape(c) ? AUTO_SHAPE : 0) : (shape(c) ? AUTO_USE : 0) - AUTO_COST * c.days.length) + AUTO_OFF * c.gain - (c.total >= wlo ? AUTO_WK * c.days.length : 0) + AUTO_HOL * c.hol * (shape(c) ? 2 : 1) + (reuse ? AUTO_KEEP : AUTO_LEN) * c.total + (c.on ? AUTO_ON : 0)
      - AUTO_GAP * c.near.reduce((t, d) => t + sq(d), 0) - (reuse ? reuse * (use ? 1 : AUTO_COST / AUTO_OFF) * c.days.reduce((t, k) => t + (used.get(k) || 0), 0) : 0) + (must.includes(c) ? AUTO_MUST : 0);
    return autoSolve(list, bud, { gap: even, gapW: AUTO_GAP, ok, run: all ? run : null, wk: wk || null, wkW: AUTO_BAL, wkGap: weekGap }); };
  const choose = budget => { let picks;
  if (A.k === "long") picks = solve(cands, budget, isLong);
  else if (A.k === "week") picks = solve(cands, budget, isWeek, null, isWeek);
  else if (A.k === "ext" || A.k === "two") {   // U7: the longest breaks first
    const full = c => { let n = 0; for (let k = c.a; k + 4 <= c.b; k++) if (dateOf(k).getDay() === 1) n++; return n; };   // the whole Monday-to-Friday weeks inside the break
    const long = c => c.total >= wlo, isTwo = c => inBand(c, "two"), isExt = c => inBand(c, "ext"); let must = [];
    const buy = l => { const on = new Set(l); if (on.size) must = solve(cands.filter(c => on.has(c) || must.includes(c)), budget, c => on.has(c), must, long, false); };   // as many of them as the days allow, for the fewest days
    if (A.k === "ext") { buy(cands.filter(c => isExt(c) && full(c) >= M.extWeeks));
      // a year whose days make no break of three weeks: the longest one of Extended's band, so that it is not the plan of 2 Weeks (PTO-410, 12/28/2026)
      // (a later version takes any of the band: the longest ones are too few to give one not shown yet)
      if (reuse) buy(cands.filter(c => isExt(c) && !must.some(m => m.y0 === c.y0 || m.y1 === c.y0)));
      else for (const t of [...new Set(cands.filter(isExt).map(c => c.total))].sort((x, y) => y - x)) buy(cands.filter(c => c.total === t && !must.some(m => m.y0 === c.y0 || m.y1 === c.y0))); }
    buy(cands.filter(c => isTwo(c) && full(c) >= M.twoWeeks)); buy(cands.filter(isTwo)); buy(cands.filter(isWeek));   // two whole weeks before a shorter break of the band
    picks = solve(cands, budget, isLong, must);
  } else {   // Balanced: weeks with about half the days of each year, then long weekends with the rest
    const half = {}; for (const y of YRS) { const n = Math.floor(budget[y] + 1e-6); half[y] = Math.min(n, Math.round(n / 2 / M.balWeek) * M.balWeek); }
    picks = solve(cands, budget, isLong, solve(cands.filter(isWeek), half, isWeek, null, isWeek, true, false));   // half is the weeks' own share: the carried days are the whole plan's
  }
  return picks; };
  // PTO-050 (Lief, chat 88): breaks are ranked and counted in whole days, as before. A part day costs only its fill (and a 9/80's short day its
  // own hours), so a plan can leave a day or more of the balance: the choice is then made again with those days added, while it fits.
  const count = (ps, y) => ps.flatMap(c => c.days).filter(k => pyOf(k) === y).length;
  const plan = (budget, need) => { F = need; ok = autoRoom(F);
    const whole = Object.fromEntries(YRS.map(y => [y, Math.floor(budget[y] + 1e-6)])), part = y => F[y] ? budget[y] - Math.floor(budget[y] + 1e-6) : 0, pick = w => choose(Object.fromEntries(YRS.map(y => [y, w[y] + part(y)])));
    const spent = (ps, y) => { const ks = ps.flatMap(c => c.days).filter(k => pyOf(k) === y), by = F[y] ? ks.filter(k => k <= B[y].day) : []; return RN(Math.max(sumOf(by, addCost), F[y] && by.length < ks.length ? F[y] : 0) + sumOf(ks.filter(k => !by.includes(k)), addCost)); };
    let picks = pick(whole);
    for (let turn = 0; turn < 4; turn++) { const more = YRS.map(y => Math.floor(budget[y] - spent(picks, y) + 1e-6)), full = YRS.map(y => count(picks, y) >= whole[y]);
      if (!more.some((n, x) => n > 0 && full[x])) break;   // days nothing could use are not days a fill saved
      const next = { ...whole }; YRS.forEach((y, x) => { if (full[x]) next[y] += more[x]; }); const ps = pick(next);
      if (YRS.some(y => spent(ps, y) > budget[y] + 1e-6)) break; picks = ps; Object.assign(whole, next); }
    return picks; };
  const whole1 = () => { let picks = plan(budget, seek);
    // Where Days to Use is less than the year has and the carried days cannot all be placed by their date, days that keep make up the count
    if (YRS.some(y => seek[y] && A.n[y] !== null && count(picks, y) < Math.floor(budget[y] + 1e-6))) { const ps = plan(keep, {}), n = l => YRS.reduce((t, y) => t + count(l, y), 0); if (n(ps) > n(picks)) picks = ps; }
    return picks; };
  // How far apart the breaks can stand follows from how many there are, so a plan is made, its breaks are counted and it is made again
  const settle = r => { reuse = r; if (r) { even = AUTOSEEN.top.even; weekGap = AUTOSEEN.top.weekGap; return whole1(); }   // a version stands as far apart as the first
    even = weekGap = M.gap; let ps = whole1(), n = -1;
    for (let t = 0; t < 2; t++) { const own = fixed.filter(x => x.p.some(inW)).length, m = ps.length + own; if (m === n || !m) break;
      n = m; even = Math.max(1, room / m); weekGap = M.gap * Math.min(1, A.w[1] / 12); ps = whole1(); }
    return ps; };
  const idOf = ps => ps.flatMap(c => c.days).sort((x, y) => x - y).join(), gainOf = ps => ps.reduce((t, c) => t + c.gain, 0), sizeOf = ps => ps.reduce((t, c) => t + c.days.length, 0), offOf = ps => ps.reduce((t, c) => t + c.total, 0);
  // The versions (Lief, 12/27/2026): the first is the best plan. The same shape pressed again, with nothing else changed, gives one not shown yet: the days already shown
  // lose score, and of the plans that add at most AUTO_LOSS fewer days off than the best, the one that shares least with those shown is taken. With none left it starts over.
  const sig = JSON.stringify([A.k, A.w, budget, cands.map(c => c.days)]); if (!next || (AUTOSEEN.sig && AUTOSEEN.sig !== sig)) AUTOSEEN = { sig, l: [] }; AUTOSEEN.sig = sig;
  const best = () => { const ps = settle(0); AUTOSEEN.top = { id: idOf(ps), gain: gainOf(ps), off: offOf(ps), n: sizeOf(ps), even, weekGap }; return ps; };
  let picks = AUTOSEEN.top ? null : best(); const l = AUTOSEEN.l, top = AUTOSEEN.top;
  if (l.includes(top.id)) { const last = new Set(l[l.length - 1].split(",").map(Number)); let hit = null;
    l.forEach(x => x.split(",").forEach(k => used.set(+k, (used.get(+k) || 0) + 1)));
    for (const r of AUTO_VARY) { const ps = settle(r); if (l.includes(idOf(ps)) || sizeOf(ps) < top.n || gainOf(ps) < top.gain - AUTO_LOSS) continue;
      const ks = ps.flatMap(c => c.days), same = (ks.filter(k => last.has(k)).length + ks.reduce((t, k) => t + (used.get(k) || 0), 0) / l.length) / ks.length + 4 * Math.max(0, 1 - offOf(ps) / top.off);
      if (!hit || same < hit.same) hit = { ps, same }; if (same < 0.25) break; }
    picks = hit ? hit.ps : null; if (!hit) AUTOSEEN.l = []; }
  picks = picks || best();
  if (picks.length) AUTOSEEN.l.push(idOf(picks));
  // PTO-748: the days the timeframe has no room for: what the same choice places without it, less what it placed. Asked only where days are left over
  const short = {}; if (wide.length > cands.length && YRS.some(y => count(picks, y) < Math.floor(budget[y] + 1e-6))) { const sum = (ps, y) => sumOf(ps.flatMap(c => c.days).filter(k => pyOf(k) === y), addCost), own = new Map(YRS.map(y => [y, sum(picks, y)]));
    cands = wide; const ps = plan(budget, seek); for (const y of YRS) { const n = RN(sum(ps, y) - own.get(y)); if (n > 0) short[y] = n; } }
  // U4: a chevron Auto-plan takes is chevron days with the Auto tag; a long weekend is Hand days with the Auto tag, and so has a card.
  for (const c of picks) c.days.forEach(k => put(k, c.g ? { k: "c", a: true, s: k < c.lo ? "L" : "R" } : { k: "h", a: true }));
  AUTOSHORT.clear(); AUTOSHORT.set(fitSig(), short);
  selDay = null; candDays = new Set(); ptoChanged();
  AUTOUNDO = { rows: was.rows, sig: holdSig() };
  if (picks.length && next && AUTOSEEN.l.length === 1) see(CELLS.get(picks[0].days[0]), { block: "center", behavior: "smooth" });
}
// ---------- PTO-605 (Lief, 12/31/2026): Auto Maxxer for several Cals, in Compare ----------
// "Auto-Maxxer should always place according to the current ruleset": each Cal is planned as if it were alone, by its own schedule, holidays and PTO; the shared breaks play no part. What is pressed or moved in
// Auto Maxxer's box is done in each Cal shown, one after the other (Lief, 01/01/2027: it follows the Cals that are on; a switch a Cal until v2.2.46). AMOFF: a friend's plan, opened from a link and kept as a Cal (PTO-036), which is left as it came while several Cals are on. AMSEEN: the versions each Cal has shown, as AUTOSEEN; AMP: a slider's setting
// not yet planned with, since a plan for each Cal is made a moment after the last step
const AMOFF = new Set(), AMSEEN = new Map(); let QUIET = false, AMP = { w: null, n: {} }, AMT = 0;
function eachCal(ks, fn) { if (!ks.length) return; const at = SCN.cur, m = document.querySelector(".main"), y = m.scrollTop, go = k => { if (k !== SCN.cur) scnGo(k, true); }; scnKeep(); QUIET = true;   // QUIET: the calendar is drawn once, at the end
  try { for (const k of ks) { go(k); fn(k); scnKeep(); } } finally { go(at); scnKeep(); QUIET = false; selDay = null; if (TLON) tlSync(); else { refreshYear(); m.scrollTop = y; } } }
const amEach = fn => eachCal([...SCN.on].sort().filter(k => !amKept(k)), k => { AUTOSEEN = AMSEEN.get(k) || { sig: null, l: [] }; fn(k); AMSEEN.set(k, AUTOSEEN); });
const aunName = (y, hr) => { const u = hr ? "Hours" : "Days"; return pyOn().length > 1 ? `${u} in ${pyName(y)}` : `${u} to Use`; };   // PTO-741 (Lief, 01/02/2027): the bar says Hours while PTO is counted in hours
const amRead = () => ({ hr: S.hrs.on, s: S.auto.s, w: [...S.auto.w], n: { ...S.auto.n }, has: autoHas(), plain: autoPlain(), warn: autoWarn(), mx: Object.fromEntries(pyOn().map(y => [y, aunMax(y)])) });   // what autoMany and amBox say of a Cal
const amLive = () => { autoMany(); clearTimeout(AMT); AMT = setTimeout(amFlush, 300); };
function amFlush() { if (!AMT) return; clearTimeout(AMT); AMT = 0; const p = AMP; AMP = { w: null, n: {} }; if (!scnMany()) return;
  amEach(() => { if (p.w) S.auto.w = [...p.w]; for (const y of pyOn()) if (y in p.n) S.auto.n[y] = p.n[y] === null || p.n[y] >= aunMax(y) ? null : p.n[y]; if (S.auto.k) autoPlan(false); }); }
// Auto Maxxer's box while several Cals are on: a setting they share shows as it is, one they do not reads Varies
const amKept = k => AMOFF.has(k) && !!SCN.list[k].data;
function autoMany() { if (!SHDS) { $("amx-b").inert = false; return; } warnShow(SHDS.filter(D => !amKept(D.k)).flatMap(D => D.am.warn.map(t => `${D.name}: ${t}`))); const L = SHDS.filter(D => !amKept(D.k)).map(D => D.am), same = f => L.length > 0 && L.every(a => String(f(a)) === String(f(L[0]))), w = AMP.w || (same(a => a.w) ? L[0].w : null);
  $("amx-b").inert = !L.length; frameShow(w || AUTO_ALL); if (!w && L.length) $("au-wv").textContent = "Varies"; let can = false;
  for (const y of PYS) { const C = L.filter(a => y in a.mx), row = $("au-nl" + y); row.hidden = !C.length; if (!C.length) continue;
    const ri = $("au-n" + y), mx = Math.max(...C.map(a => a.mx[y])), of = a => Math.min(a.n[y] ?? Infinity, a.mx[y]), set = y in AMP.n, v = set ? AMP.n[y] ?? mx : Math.max(...C.map(of)), one = set || C.every(a => of(a) === Math.min(v, a.mx[y])); if (v) can = true;
    ri.max = mx; ri.disabled = !mx; ri.value = v; ri.parentNode.style.setProperty("--fr", mx ? v / mx : 0); ri.parentNode.classList.toggle("nil", !v); row.classList.toggle("off", !mx);
    const hr = S.hrs.on && C.every(a => a.hr), u = hr ? "hours" : "days", n = hr ? bal(v) : v;   // in days where the Cals do not agree
    const t = !mx ? "None Left" : !one ? "Varies" : !v ? "None" : v === mx ? hr ? "All Hours" : "All Days" : `Up to ${n} Each`; $("au-nh" + y).textContent = aunName(y, hr); $("au-nt" + y).textContent = t; ri.setAttribute("aria-label", `PTO ${u} for Auto Maxxer to use in ${pyName(y)}`); ri.title = `PTO ${u} Auto Maxxer may use in each Cal. ${!one ? "Now each Cal has its own number" : v === mx ? `Now all the ${u} each has left` : `Now up to ${n} in each`}`; ri.setAttribute("aria-valuetext", t); }
  autoFit(); for (const b of $("au-strat").children) { b.setAttribute("aria-pressed", same(a => a.s) && L[0].s === b.dataset.k); b.disabled = !L.some(a => a.has) && !can; b.title = b.getAttribute("aria-label") + (b.disabled ? "" : " - Plans each Cal shown. Click again to respawn"); }
  const r = $("aureset"); r.disabled = L.every(a => a.plain); r.title = r.disabled ? "Auto Maxxer is at its defaults" : "Remove the PTO days Auto Maxxer placed in these Cals, and put its settings back. Yours stay"; }
$("au-warnx").addEventListener("click", () => { warnShow.shut = true; $("au-warn").hidden = true; });
let AUTOAT = null;   // the shape pointed at
function autoName() { const nm = $("au-nm"), b = $("au-strat").querySelector(`[data-k="${AUTOAT || S.auto.s}"]`), sub = document.createElement("span"), no = b.disabled; nm.classList.toggle("none", no); if (no) { nm.textContent = `No PTO ${S.hrs.on ? "hours" : "days"} to place`; return; }
  sub.textContent = `(${b.dataset.d})`; nm.replaceChildren(AUTO_K.find(x => x[0] === b.dataset.k)[1] + " ", sub); }
function buildAuto() {
  const st = $("au-strat"), n = $("au-ns");
  // PTO-682 (Lief, 12/30/2026): each strategy drawn as the breaks it makes, shortest first. Basic: the joined bar of Company Holidays, the name of the shape pointed at or picked under it.
  // Advanced: the thermometers' bar, clear in an outline (PTO-719; green until v2.2.46); a shape is pressed, there is nothing to drag. AUTO_SH: the blocks of a shape, in px
  for (const [k, label] of AUTO_K) { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k;
    const [lo, hi] = META.auto.bands[k] || [];   // the bands of days off, settings.tsv (PTO-410, Lief, 12/28/2026)
    b.dataset.d = k === "bal" ? "Mixed length breaks" : k === "ext" ? `${lo}+ days` : `${lo}\u2013${hi} days`; b.setAttribute("aria-label", `${label} (${b.dataset.d})`);   // the days off of its breaks, after its name (Lief, 12/30/2026)
    b.innerHTML = `<span>${AUTO_SH[k].map(w => `<i style="width:${w}px"></i>`).join("")}<b>${label}</b></span>`; st.appendChild(b); }
  // Days the user gave back stay out (PTO-623); the one whose plan is on gives another version (PTO-683)
  st.addEventListener("click", ev => { const k = ev.target.closest("button")?.dataset.k; if (!k) return; const go = () => { if (autoHas() && S.auto.k === k) autoUndo(); autoGo(k); }; if (!scnMany()) return go(); amFlush(); amEach(go); });
  // Basic's line: the shape under the pointer, or the one the keyboard is on
  st.addEventListener("pointerover", ev => { if (ev.pointerType !== "touch") { AUTOAT = ev.target.closest("button")?.dataset.k || null; autoName(); } }); st.addEventListener("pointerleave", () => { AUTOAT = null; autoName(); });
  st.addEventListener("focusin", ev => { if (ev.target.matches(":focus-visible")) { AUTOAT = ev.target.dataset.k; autoName(); } }); st.addEventListener("focusout", () => { AUTOAT = null; autoName(); });
  buildFrame(); new ResizeObserver(autoFit).observe($("au-th")); document.fonts?.ready.then(autoFit);
  // PTO-291 (Lief, chat 63): a slider a year from 0 to All (every day Auto-plan could use that year), whole days, one length whatever the count
  for (const y of PYS) { const row = document.createElement("div"); row.className = "thr"; row.id = "au-nl" + y;
    row.innerHTML = `<span class="thl" id="au-nh${y}"></span><span class="thv" id="au-nt${y}"></span><div class="aunt"><input type="range" id="au-n${y}" min="0" step="1"><i class="auh"></i></div>`; n.appendChild(row);
    const ri = $("au-n" + y); ri.addEventListener("input", () => { if (scnMany()) { AMP.n[y] = +ri.value >= +ri.max ? null : +ri.value; return amLive(); } S.auto.n[y] = +ri.value >= +ri.max ? null : +ri.value; autoLive(); }); }
}
// PTO-410: a thermometer moved while a plan is on makes the plan again, a moment after the last step; with no plan the Timeframe and the days wait for one
function autoLive() { renderAuto(); scnKeep(); clearTimeout(AUTOT); if (S.auto.k) AUTOT = setTimeout(() => { if (S.auto.k) { autoPlan(false); scnKeep(); } }, 40); }
const autoGo = k => { S.auto.s = S.auto.k = k; autoPlan(true); scnKeep(); }, autoHas = () => [...HOLD.keys()].some(autoTag);
// PTO-410 (Lief, chat 119 and 12/27/2026): the timeframe, one slider over the year, January to December. Its ends resize it (AUTO_MIN months at least), its middle
// moves it, and past either edge it goes on at the other, so winter is one piece. S.auto.w: its first month and how many; all twelve is the whole year.
const mon3 = m => MNAMES[m].slice(0, 3), frameSay = w => w[1] === 12 ? "All Year" : `${mon3(w[0])} \u2013 ${mon3((w[0] + w[1] - 1) % 12)}`;
function frameSet(m, n) { n = Math.max(AUTO_MIN, Math.min(12, n)); m = n === 12 ? 0 : ((m % 12) + 12) % 12; const w = frameNow(); if (m === w[0] && n === w[1]) return; if (scnMany()) { AMP.w = [m, n]; return amLive(); } S.auto.w = [m, n]; autoLive(); }
const frameNow = () => !scnMany() ? S.auto.w : AMP.w || ($("au-wv").textContent === "Varies" ? AUTO_ALL : SHDS?.find(D => !amKept(D.k))?.am.w || AUTO_ALL);   // the timeframe on screen
function buildFrame() { const bar = $("au-w"), ends = [$("au-wa"), $("au-wb")]; let d = null;
  const at = ev => { const q = bar.getBoundingClientRect(); return (ev.clientX - q.left - 11) / (q.width - 22) * 12; };
  bar.addEventListener("pointerdown", ev => { if (ev.button) return; ev.preventDefault(); let [m, n] = frameNow(); const x = at(ev), L = m, R = m + n > 12 ? m + n - 12 : m + n, dl = Math.abs(x - L), dr = Math.abs(x - R), px = 12 / (bar.clientWidth - 22);
    let k = Math.min(dl, dr) <= 11 * px ? (dl < dr ? 0 : 1) : 2;
    if (k === 2 && n < 12 && ((Math.floor(x) - m) % 12 + 12) % 12 >= n) { frameSet(Math.round(x - n / 2), n); [m, n] = frameNow(); }   // a press outside it brings it there
    d = { k, x, m, n }; bar.setPointerCapture(ev.pointerId); ends[k === 1 ? 1 : 0].focus({ preventScroll: true }); bar.classList.add("byp"); });
  bar.addEventListener("pointermove", ev => { if (!d) return; const q = Math.round(at(ev) - d.x);
    if (d.k === 2) { if (d.n < 12) frameSet(d.m + q, d.n); } else if (d.k === 1) frameSet(d.m, d.n + q); else { const n = Math.max(AUTO_MIN, Math.min(12, d.n - q)); frameSet(d.m + d.n - n, n); } });
  bar.addEventListener("focusout", () => bar.classList.remove("byp"));   // .byp: taken by the pointer, so no focus ring until a key is pressed
  for (const t of ["pointerup", "pointercancel"]) bar.addEventListener(t, () => { d = null; });
  // Keys: the arrows move the end in hand, with Shift the whole timeframe; Home is the whole year again
  ends.forEach((e, k) => e.addEventListener("keydown", ev => { bar.classList.remove("byp"); const q = /^Arrow(Right|Up)$/.test(ev.key) ? 1 : /^Arrow(Left|Down)$/.test(ev.key) ? -1 : 0, [m, n] = frameNow(); if (ev.key === "Home") { ev.preventDefault(); return frameSet(0, 12); } if (!q) return; ev.preventDefault();
    if (ev.shiftKey) { if (n < 12) frameSet(m + q, n); } else if (k) frameSet(m, n + q); else if (n - q >= AUTO_MIN && n - q <= 12) frameSet(m + q, n - q); }));
}
function frameShow(w = S.auto.w) { const [m, n] = w, e = m + n, wrap = e > 12, R = wrap ? e - 12 : e, pos = f => `calc(11px + (100% - 22px) * ${f / 12})`, bar = $("au-w"), F = $("au-wf").children;
  $("au-wv").textContent = frameSay(w); $("au-wa").style.left = pos(m); $("au-wb").style.left = pos(R);
  F[0].style.left = m ? pos(m) : 0; F[0].style.right = wrap || e === 12 ? 0 : pos(12 - e); F[1].hidden = !wrap; F[1].style.left = 0; F[1].style.right = pos(12 - R);
  bar.title = n === 12 ? "Drag either handle to favor part of the year" : "Drag a handle to resize it, or the middle to move it";
  [["au-wa", "First month", m], ["au-wb", "Last month", (e - 1) % 12]].forEach(([id, w, v]) => { const x = $(id); x.setAttribute("aria-label", `Timeframe: ${w.toLowerCase()}`); x.setAttribute("aria-valuenow", v + 1); x.setAttribute("aria-valuetext", MNAMES[v]); }); }
// All, for the slider: the days left in the year with Auto-plan's own days given back, as Auto-plan counts them when it runs
// What the plan of a PTO year holds: the days Auto Maxxer placed, and the user's own
const aunHeld = y => { const d = ptoDays().filter(i => pyOf(i) === y); return [sumOf(d.filter(autoTag), dayCost), sumOf(d.filter(i => !autoTag(i)), dayCost)]; };
const aunMax = y => { const b = balance()[y], mine = [...HOLD.keys()].filter(i => autoTag(i) && pyOf(i) === y), by = byDay(b, y, mine, goneCost), left = netWith(b, -sumOf(mine, goneCost), -by); return Math.max(0, Math.floor(left + autoSeek(y, left, b.exp - b.by + by) + 1e-6)); };
// The words of a thermometer stand clear of its handles: the name in the first gap between them that holds it, the setting in the last, 18px from the bar's ends and,
// where that is too tight, 9px. With no room for both the setting stands alone
function autoFit() { for (const r of document.querySelectorAll("#au-th .thr:not([hidden])")) { const W = r.clientWidth, l = r.querySelector(".thl"), v = r.querySelector(".thv"); if (!W) continue;
    const h = [...r.querySelectorAll(".ywh, .auh")].map(x => x.offsetLeft + 9).sort((p, q) => p - q), E = [0, ...h, W], lw = l.offsetWidth, vw = v.offsetWidth, last = E.length - 2; let at = null;
    const gaps = (end, by) => E.slice(1).map((b, i) => [i ? E[i] + by : end, i === last ? W - end : b - by]).map(([a, b]) => [Math.max(a, end), Math.min(b, W - end)]);
    for (const G of [gaps(18, 13), gaps(9, 11)]) for (let i = 0; i <= last && !at; i++) for (let j = last; j >= i && !at; j--) { const a = G[i][0], z = G[j][1] - vw; if (a + lw <= G[i][1] && z >= G[j][0] && (i < j || a + lw + 6 <= z)) at = [a, z]; }
    for (const G of [gaps(18, 13), gaps(8, 11)]) for (let j = last; j >= 0 && !at; j--) if (G[j][1] - vw >= G[j][0]) at = [null, G[j][1] - vw];
    const both = at && at[0] !== null; l.style.visibility = both ? "" : "hidden"; l.style.left = (both ? at[0] : 18) + "px"; v.style.left = (at ? at[1] : W - 18 - vw) + "px"; } }
function renderAuto() { if (SHDS && scnMany()) return autoMany();
  const has = autoHas(), A = S.auto, st = $("au-strat");
  frameShow();
  const live = pyOn(); let can = false;
  for (const y of PYS) { const on = live.includes(y); $("au-nl" + y).hidden = !on; if (!on) continue;
    const ri = $("au-n" + y), mx = aunMax(y), n = A.n[y], [au, own] = aunHeld(y), v = n === null ? mx : Math.min(n, mx); ri.max = mx; ri.disabled = mx === 0; ri.value = v; if (v) can = true;
    ri.parentNode.style.setProperty("--fr", mx ? v / mx : 0); ri.parentNode.classList.toggle("nil", !v); $("au-nl" + y).classList.toggle("off", ri.disabled);
    const u = S.hrs.on ? "hours" : "days"; $("au-nh" + y).textContent = aunName(y, S.hrs.on); $("au-nt" + y).textContent = !mx ? "None Left" : !v ? "None" : v === mx ? own && au && au >= mx ? `${bal(au)} Auto, ${bal(own)} Yours` : `All ${bal(mx)}` : `${bal(v)} of ${bal(mx)}`;
    ri.title = `PTO ${u} Auto Maxxer may use. ${n === null ? `Now all the ${u} left in ${pyName(y)}${own ? `, past the ${bal(own)} you placed yourself` : ""}` : `Now ${bal(v)} of ${balAmt(mx)} in ${pyName(y)}`}`; ri.setAttribute("aria-label", `PTO ${u} for Auto Maxxer to use in ${pyName(y)}`); ri.setAttribute("aria-valuetext", v === mx ? "All" : balAmt(v)); }
  autoFit(); if (!QUIET) warnShow(autoWarn());
  // The strategy set is lit, a plan or none; it opens on Balanced (Lief, 12/30/2026). The hover: Basic's one sentence stands under the line (it is the title of both), Advanced's is each shape's
  st.className = "pkgs";
  for (const b of st.children) { b.setAttribute("aria-pressed", b.dataset.k === A.s); b.disabled = !has && !can; if (BASIC) b.removeAttribute("title"); else b.title = b.getAttribute("aria-label") + (b.disabled ? "" : " - Click again to respawn"); }
  autoName();
  const b = $("aureset"); b.disabled = autoPlain(); b.title = b.disabled ? "Auto Maxxer is at its defaults" : "Remove the PTO days Auto Maxxer placed, and put its settings back. Yours stay";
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
// PTO-004, PTO-067: a break is named after the Employer Holidays and the Reminders with PTO it holds, with a month fallback. Renaming is offered, never forced.
// A break's title is settled the first time the break is seen and then frozen, so adding a personal
// reminder later never rewrites a title already on screen. A break that grows or shrinks keeps its
// title (matched by any shared PTO day); a break that is removed loses it, and a fresh one re-derives.
const BRKNAME = new Map();                                  // first day off -> { name, days }
// An occasion keeps its own name. Only the few that are conventionally said without the trailing
// word lose it, so we get "Thanksgiving break" but "Mother's Day break" and "Memorial Day break".
// The list is build/source/short_names.tsv.
const occName = n => META.short[n] || n;                   // short_names.tsv (was DROP_TAIL in this file until PTO-155)
const holShort = n => /Martin Luther King/.test(n) ? "MLK" : occName(n.replace(/^Birthday of /, ""));
// PTO-139 (Lief, chat 36), replacing PTO-067's set: a break is named for the days it holds that are on the calendar and
// are tier 1 or 2 (Official, Major; chat 37), in date order, each once; within a day by tier. An Employer Holiday that
// is a day off always counts; a federal holiday that is only labeled counts while the US Holidays row shows it. An event names a
// break only while it is shown on the calendar (the chat 29 anomaly).
const evName = n => occName(n.replace(/\s*\(.*\)\s*$/, "").replace(/\s+begins$/, ""));   // "Hanukkah begins (first candle at sundown 12/24)" -> "Hanukkah"
// "weekend" and "week" are both retired: days off vary by schedule, so every span is a break.
// One or two names are shown; three or more give way to the month, or both months when the break crosses one (Lief, chat 37).
const monthSpan = x => { const a = MNAMES[dateOf(x.a).getMonth()], b = MNAMES[dateOf(x.b).getMonth()]; return a === b ? a : `${a}-${b}`; };
// D8 (Lief, chat 45, v0.7.51): the name of a run, on its cards, its box, PTO Request Details and the calendar files. Its names are its holidays first (an Employer
// Holiday or an event at Official), then its Maxxer cards that have a name (a reminder, an On Planner event), each in date order
// and once; a run of Hand days is a name too, its month (v0.7.54). One name: that name. Two: both ("New Year's + Birthday",
// "New Year's + January"). Three or more: the month.
// A run that merges or splits is named again.
// PTO-629: a Blackout break that has a name of its own keeps it, as written: alone, or after one other name ("Presidents' Day + Spring Break"); no month beside it.
const blkName = i => { const n = (MAND.get(i) || "").trim(); return !n || n === "Blackout" || n === "Leave" || n === LEAVE ? "" : n; };
// PTO-633 (Lief, 12/30/2026): a Reminder, default, picked in Events or typed, names the break its day is in. With Reminders off in the Planner's filter a card has the name only where PTO is used on the day (or was, on a day given back that the card still shows)
function runNames(x, card) {
  const held = k => !card || PF.on.rem || PTO.has(k) || PART.has(k) || GIVEN.has(k) || PEEK.has(k) || !!x.own?.has(k) || !!x.p?.includes(k);
  const hol = [], oth = [], blk = [], mon = [], mine = new Set(), add = (l, n) => { if (!hol.includes(n) && !oth.includes(n)) l.push(n); }; let hand = null;
  for (let k = x.a; k <= x.b; k++) { const b = blkName(k), h = bankAt(k); if (h) add(hol, holShort(BANK_BY_ID[h.of].name)); if (b && !blk.includes(b)) blk.push(b);
    for (const e of at(k)) { if (e.pers) { const p = PERS.find(q => q.id === e.pers); if (p?.named && held(k)) { add(oth, p.name); mine.add(p.name); } }   // PTO-662: one with no name gives none, and the break goes by its month as any the user makes
      else if (visible(e) && (e.tier === 1 || e.edge === "out" || (e.tier === T_REM && !e.edge && held(k)))) { const n = e.bank ? holShort(BANK_BY_ID[BANK_BY_ID[e.bank].of].name) : evName(e.n); add(e.tier === 1 ? hol : oth, n); if (e instanceof Ent && EVS.has(e.id)) mine.add(n); } }
    const hd = HOLD.get(k); if ((hd && hd.k === "h") || x.own?.has(k)) {   // own: the days given back that a Planner card still shows, so its name stays
       let near = hand !== null; if (near) for (let j = hand + 1; j < k; j++) if (!regOff(j)) { near = false; break; }   // v0.7.54: a run of Hand days is a name too, the month of its first day
      if (!near) { const m = MNAMES[dateOf(k).getMonth()]; add(oth, m); mon.push(m); } hand = k; } }
  return { hol, oth, blk, mon, mine }; }
function runTitle(x) { const { hol, oth, blk, mon } = runNames(x);
  if (blk.length) { const o = [...hol, ...oth.filter(n => !mon.includes(n))]; return (o.length + blk.length > 2 ? blk : [...o, ...blk]).slice(0, 2).join(" + "); }
  const names = [...hol, ...oth].filter((n, k, l) => !l.some(o => n === o + " Eve"));   // an eve gives way to its day
  return (names.length > 2 ? monthSpan(x) : names.length ? names.join(" + ") : MNAMES[dateOf(x.a).getMonth()]) + " Break"; }
// PTO-633 (Lief, 12/29/2026): the name on a Planner card, in one line with its figures. The names of the days it holds, holidays first, then the reminders the user chose, then the default ones; no month beside a
// name, and an eve gives way to its day. Two names lose their "Day" ("Presidents + Valentines"); past two, the count of the others. Only a break with no name is its month, and says Break.
// Returns { t: what shows, more: how many more names, full: every name }
function cardTitle(x) { const { hol, oth, blk, mon, mine } = runNames(x, true), o = oth.filter(n => !mon.includes(n)), all = [...hol, ...o.filter(n => mine.has(n)), ...o.filter(n => !mine.has(n)), ...blk], l = all.filter(n => !all.some(o => n === o + " Eve")), eve = l.length < all.length;   // PTO-664 (Lief, 12/30/2026): the eve shows: "Christmas + Eve", or in the count of the others
  if (!l.length) { const t = (mon.length > 1 ? monthSpan(x) : mon[0] || MNAMES[dateOf(x.a).getMonth()]) + " Break"; return { t, more: 0, full: t }; }
  const own = new Set([...PERS.map(p => p.name), ...blk]), cut = n => own.has(n) ? n : n.replace(/(?:['\u2019]s|(s)['\u2019])? Day$/, (m, q) => q || /^['\u2019]s/.test(m) ? "s" : "");
  const n = all.length; return { t: l.length > 1 ? l.slice(0, 2).map(cut).join(" + ") : eve ? `${l[0]} + Eve` : l[0], more: Math.max(0, l.length > 1 ? n - 2 : 0), full: all.join(", "), short: n > 1 ? `${l[0]} +${n - 1}` : "" }; }
// Two names that do not fit the card give way to the first and the count of the others: a name is not cut in the middle where that helps
function ttlFit() { const R = document.createRange(), cut = [...document.querySelectorAll(":is(.sugs, .shr) .ttl > span[data-short]")].filter(e => { R.selectNodeContents(e); return e.clientWidth && R.getBoundingClientRect().width > e.getBoundingClientRect().width + .05; }); for (const e of cut) { e.textContent = e.dataset.short; e.nextSibling?.remove(); delete e.dataset.short; } }   // PTO-688 (Lief, 12/30/2026): what still does not fit is cut with an ellipsis, on the one row; the hover text has the whole name
{ let w = 0; new ResizeObserver(([e]) => { const v = Math.round(e.contentRect.width); if (v === w) return; w = v; if (v) requestAnimationFrame(ttlFit); }).observe($("sugscroll")); }   // drawn while the list was hidden, or the window changed: fitted when the list has its width
const newTitle = x => ({ name: runTitle(x), pers: false });
function syncTitles(bl) {
  const keep = new Map(), used = new Set(), own = [...BRKNAME.values()].filter(r => r.user).map(r => [r.name, r.days]);
  for (const x of bl) {
    let rec = BRKNAME.get(x.a);
    if (rec && used.has(rec)) rec = null;
    // a break that grew or shrank is the same break: match it by any shared PTO day
    if (!rec) for (const [k, r] of BRKNAME) { if (used.has(r) || k === x.a) continue; if (r.days.some(d => x.p.includes(d))) { rec = r; break; } }
    if (!rec) { rec = newTitle(x); const o = own.find(([, l]) => l.some(d => x.p.includes(d))); if (o) { rec.name = o[0]; rec.user = true; } }   // PTO-658: a break split in two keeps the user's name on both parts
    else if (!rec.user) { rec.name = runTitle(x); rec.pers = false; }   // v0.7.50: every run is renamed as it merges or splits; only a name the user typed stays
    used.add(rec); rec.days = x.p.slice(); keep.set(x.a, rec);
  }
  BRKNAME.clear(); for (const [k, v] of keep) BRKNAME.set(k, v);
}
const brkTitle = x => BRKNAME.get(x.a)?.name ?? runTitle(x);
// The names of breaks that no longer stand go; a break that keeps a past PTO day keeps its name (PTO-241).
const brkPrune = () => { const st = new Set(segments().map(x => x.a)); for (const k of [...BRKNAME.keys()]) if (!st.has(k)) BRKNAME.delete(k); };
// PTO-204: the summary and both texts cover the year shown. A break is in it when it holds a PTO day of that year.
const inShown = i => YF.sug.has(yearOf(i));
const shownBreaks = () => segments().filter(x => x.p.some(inShown));
// PTO-614 (Lief, 12/28/2026): a total counts the dates shown alone, in Days Off as in PTO Used: with one year shown nothing from January 1 of the next year on, and nothing outside a Custom Range
const offIn = (l, ok) => l.reduce((s, x) => { for (let i = x.a; i <= x.b; i++) if (ok(i)) s++; return s; }, 0), offOf = l => offIn(l, i => inShown(i) && !outR(i));   // the days off of some breaks
const ptoOf = days => nd(days.filter(inShown).reduce((n, i) => n + dayFrac(i), 0));
function renderSum() {
  const sum = $("sumline"), pd = $("sumpd");   // PTO-320 (Lief, chat 68): the same summary in PTO Days
  syncTitles(segments()); const bl = shownBreaks();
  const B2 = balance(), over = pyOn().filter(y => B2[y].left < 0), AH = accrual().ahead, nAhead = [...AH].filter(inShown).length, nPto = ptoOf(ptoDays());
  const warn = [...over.map(y => `${plural(nd(-B2[y].left), "PTO day")} over your ${pyName(y)} balance`), ...(nAhead ? [`${plural(nAhead, "PTO day")} ${nAhead === 1 ? "is" : "are"} ahead of accrual`] : [])];
  const rest = bl.length ? `<span class="n">${boost(offOf(bl), nPto)}</span>`
    : `<span class="sub">Pick workdays on the Calendar or use Auto Maxxer. Totals shown here.</span>`;   // PTO-335 (Lief, chat 77); his words, chat 94
  sum.innerHTML = rest + (bl.length ? warn.map(x => `<span class="sub warn">${x}</span>`).join("") : ""); pd.innerHTML = rest;   // PTO-417 (Lief, chat 88): in PTO Boost the warning is a tip (the line was cut off); the Print window, which scrolls, keeps its line
  pd.disabled = !bl.length; if (warn.length && bl.length) { pd.dataset.tip = warn.join(". ") + "."; pd.removeAttribute("title"); } else { delete pd.dataset.tip; pd.title = bl.length ? "See the breaks behind it" : ""; }
  if (bl.length) pd.setAttribute("aria-label", `PTO Boost ${boost(offOf(bl), nPto)}: see the breaks behind it`); else pd.removeAttribute("aria-label");
  sum.classList.toggle("over", over.length > 0 || nAhead > 0); pd.classList.toggle("over", sum.classList.contains("over"));
  if (!$("sumpop").hidden) { if (bl.length) sumPopFill(bl, warn); else sumPopShut(); }
  $("req-print-me").disabled = !bl.length;   // PTO-587: no Copy here
}
// PTO-614 (Lief, 12/27/2026: "2 x 9 day weeks - 133% boost, 17 x 4 day long weekends - 100% boost"): a press on the value shows the breaks behind it, the box's own figures first (PTO-678), then a row a length, the longest first
const SUMBRK = { rows: [], yr: false, at: null, t: 0 };   // PTO-640: the breaks of each row, whether their dates name the year, the row whose breaks are listed
function sumPopFill(bl = shownBreaks(), warn = $("sumpd").dataset.tip ? [$("sumpd").dataset.tip.replace(/\.$/, "")] : []) {
  const by = new Map(); for (const x of bl) { const n = offOf([x]); if (!by.has(n)) by.set(n, []); by.get(n).push(x); }
  SUMBRK.at = null; $("sumbrk").hidden = true;
  const part = l => ptoOf(ptoDays().filter(i => l.some(x => i >= x.a && i <= x.b))), rows = [...by].sort((p, q) => q[0] - p[0]), nPart = nd(ptoOf(ptoDays()) - ptoOf(ptoDays().filter(i => PTO.has(i))));   // a part day is PTO that is in no break
  const tr = (name, v, k) => `<tr${k ? ` class="${k}"` : ""}><th scope="row">${name}</th>${v.map(x => `<td>${x}</td>`).join("")}</tr>`, row = (name, l, pto, k) => tr(name, [pto, offOf(l), boost(offOf(l), pto)], k), btn = t => `<button type="button" aria-describedby="sumbrk">${t}</button>`, tot = rows.length > 1 || nPart;   // the boost is the two figures before it, divided (Lief, 12/28/2026)
  $("sumpop-t").innerHTML = `<thead><tr><th scope="col">Breaks</th><th scope="col">PTO <br>Used</th><th scope="col">Days <br>Off</th><th scope="col">Boost</th></tr></thead><tbody>${tot ? row(btn(plural(bl.length, "Break")), bl, ptoOf(ptoDays()), "tot") : ""}${rows.map(([n, l]) => row(btn(`${l.length} \u00d7 ${n}-day`), l, part(l))).join("")}${nPart ? row("Part Days", [], nPart) : ""}</tbody>`;
  SUMBRK.rows = [...(tot ? [[...bl].sort((p, q) => p.a - q.a)] : []), ...rows.map(q => q[1])];   // PTO-678 (Lief, 12/30/2026): the total lists every break, by date
  SUMBRK.yr = new Set(bl.flatMap(x => [yearOf(x.a), yearOf(x.b)])).size > 1;
  $("sumpop-w").textContent = warn.length ? warn.join(". ") + "." : ""; $("sumpop-w").hidden = !warn.length; sumPopAt(); }
function sumPopShut() { sumBrk(null); $("sumpop").hidden = true; $("sumpd").setAttribute("aria-expanded", "false"); }
function sumPopAt() { const w = $("sumpop"); if (w.hidden) return; const r = $("sumpd").getBoundingClientRect(), box = $("p-calc").getBoundingClientRect(); w.style.minWidth = Math.min(box.width, innerWidth - 16) + "px"; const W = w.offsetWidth, H = w.offsetHeight;   // as wide as its box, or as its figures need
  w.style.left = Math.max(8, Math.min(box.right - W, innerWidth - W - 8)) + "px"; w.style.top = Math.max(8, r.bottom + 6 + H > innerHeight - 8 ? r.top - H - 6 : r.bottom + 6) + "px"; sumBrkAt(); }
// PTO-640 (Lief, 12/28/2026): a row of the table under the pointer, in focus or tapped lists its breaks in a second, small window: the name and dates alone
const brkDates = (x, yr) => !yr ? rng(x.a, x.b, monDay) : yearOf(x.a) === yearOf(x.b) ? `${rng(x.a, x.b, monDay)}, ${yearOf(x.b)}` : rng(x.a, x.b, i => `${monDay(i)}, ${yearOf(i)}`);
function sumBrk(tr) { clearTimeout(SUMBRK.t); if (tr === SUMBRK.at) return; SUMBRK.at?.classList.remove("on"); SUMBRK.at = tr; const w = $("sumbrk"), l = tr && SUMBRK.rows[tr.sectionRowIndex]; w.hidden = !l; if (!l) return;
  tr.classList.add("on"); w.innerHTML = `<table><tbody>${l.map(x => `<tr><td>${esc(brkTitle(x))}</td><td>${brkDates(x, SUMBRK.yr)}</td></tr>`).join("")}</tbody></table>`; w.scrollTop = 0; sumBrkAt(); }
function sumBrkAt() { const w = $("sumbrk"); if (w.hidden || !SUMBRK.at) return; w.style.width = ""; const p = $("sumpop").getBoundingClientRect(), r = SUMBRK.at.getBoundingClientRect(), G = 6, fits = p.left - G - w.offsetWidth >= 8 || p.right + G + w.offsetWidth <= innerWidth - 8; if (!fits) w.style.width = p.width + "px";   // under the table: its width, and touching it
  const W = w.offsetWidth, H = w.offsetHeight, beside = p.left - G - W >= 8 ? p.left - G - W : p.right + G + W <= innerWidth - 8 ? p.right + G : null;
  // beside the table where there is room, level with its row; else under the table, over it, or under the row or over it: never on the row
  const top = beside !== null ? Math.min(r.top - 5, innerHeight - H - 8) : [p.bottom, p.top - H, r.bottom + 2, r.top - H - 2].find(y => y >= 8 && y + H <= innerHeight - 8) ?? r.bottom + 2;
  w.style.left = (beside ?? Math.max(8, p.right - W)) + "px"; w.style.top = Math.max(8, top) + "px"; }
{ const P = $("sumpop"), W = $("sumbrk"), D = $("sumpd"), rowOf = t => { const r = t.closest?.("#sumpop-t tbody tr"); return r?.querySelector("button") ? r : null; }, later = ev => { if (ev.pointerType !== "mouse") return; clearTimeout(SUMBRK.t); SUMBRK.t = setTimeout(() => sumBrk(null), 200); };   // time to cross into the list, which scrolls when it is long
  P.addEventListener("pointerover", ev => { if (ev.pointerType !== "mouse") return; const r = rowOf(ev.target); if (r) sumBrk(r); else later(ev); });
  P.addEventListener("pointerleave", later); W.addEventListener("pointerenter", () => clearTimeout(SUMBRK.t)); W.addEventListener("pointerleave", later);
  P.addEventListener("click", ev => { const r = rowOf(ev.target); if (ev.pointerType === "touch" || ev.pointerType === "pen") sumBrk(r === SUMBRK.at ? null : r); });
  P.addEventListener("focusin", ev => { if (ev.target.matches("button:focus-visible")) sumBrk(rowOf(ev.target)); });
  // the table stands last in the page: Tab goes from the value into its rows, and from the last row to what follows the value
  D.addEventListener("keydown", ev => { if (ev.key === "Tab" && !ev.shiftKey && !P.hidden) { ev.preventDefault(); P.querySelector("button").focus(); } });
  P.addEventListener("keydown", ev => { if (ev.key !== "Tab") return; const b = [...P.querySelectorAll("button")], i = b.indexOf(ev.target); if (ev.shiftKey ? i === 0 : i === b.length - 1) { sumBrk(null); D.focus(); if (ev.shiftKey) ev.preventDefault(); } });
  for (const e of [D, P]) e.addEventListener("focusout", ev => { const t = ev.relatedTarget; if (t && t !== D && !P.contains(t) && !W.contains(t)) sumPopShut(); }); }
$("sumpd").addEventListener("click", ev => { if (ev.detail) $("sumpd").blur(); const w = $("sumpop"); if (!w.hidden) return sumPopShut(); w.hidden = false; $("sumpd").setAttribute("aria-expanded", "true"); sumPopFill(); });
document.addEventListener("pointerdown", ev => { if (!["sumpop", "sumbrk", "sumpd"].some(i => $(i).contains(ev.target))) sumPopShut(); }, true);
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !$("sumpop").hidden) { ev.preventDefault(); ev.stopPropagation(); if ($("sumpop").contains(document.activeElement)) $("sumpd").focus(); sumPopShut(); } }, true);
addEventListener("scroll", sumPopAt, true); addEventListener("resize", sumPopAt);
const DFULL = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
// PTO-050: the hours after a date: every day's in Hours; in Days a part day's only, with its share of the day
const dayNote = i => PART.has(i) && !PTO.has(i) ? `: ${hrTxt(PART.get(i).h)}${S.hrs.on ? "" : ` (${nd(dayFrac(i))} day)`}` : S.hrs.on ? `: ${hrTxt(lenOf(i))}` : "";
function requestLines() {
  // PTO-008: one flat chronological list, each day with its weekday, then a single balance sentence.
  // PTO-241 (Lief, chat 57): days already past are taken, not requested; the request lists today and later only.
  const days = ptoDays().filter(i => !isPast(i) && inShown(i)); if (!days.length) return [];
  const H = S.hrs.on, B = balance(), reqIn = y => sumOf(days.filter(i => pyOf(i) === y), dayCost), yrs = pys().filter(y => reqIn(y));
  const lines = [H ? "I am requesting the following PTO:" : "I am requesting the following PTO days:", ""];
  for (const i of days) lines.push(fullDay(i) + dayNote(i));   // PTO-232 (Lief, chat 67): the long form, as PTO Request Details reads   // no bullet mark: Lief, chat 30
  lines.push("");
  // PTO-095: on an accrued balance the sentence states the year's accrual and makes no claim about days on hand.
  // PTO-020 step 3: a start year that begins part way says from when, and on an accrued balance gives the two figures
  // that year runs on (the balance on the start date and the days still to come). Pre-existing days are not listed
  // (PTO-132), but a year that holds some says so in a sentence of its own, since Available is already net of them.
  const one = yrs.length === 1, acc = S.pin.mode === "accrued";
  for (const q of yrs) { const y = pyName(q), part = proPart(q), n = H ? `${hrTxt(reqIn(q) * dayLen())} of PTO` : plural(nd(reqIn(q)), "PTO day");
    if (acc && part) lines.push(`${one ? "" : `In ${y}, from`}${one ? "From" : ""} ${proLong()}${one ? "" : ","} I have ${balAmt(RB(carryOf(q)))} of PTO and accrue ${bal(RB(grantOf(q)))} more${one ? " in " + y : ""}, and this request is for ${n}.`);
    else if (acc) lines.push(one ? `I accrue ${balAmt(RB(balIn(q, "grant")))} of PTO in ${y}, and this request is for ${n}.` : `In ${y} I accrue ${balAmt(RB(balIn(q, "grant")))} of PTO, and this request is for ${n}.`);
    else lines.push(`${one ? (part ? `From ${proLong()} I` : "I") : `For ${y}${part ? `, from ${proLong()},` : ""} I`} should have ${balAmt(B[q].avail)} of PTO available, and this request is for ${n}.`);
    if (B[q].pre) lines.push(`This is in addition to ${H ? `${balAmt(B[q].pre)} of pre-approved PTO` : plural(B[q].pre, "pre-approved PTO day")} in ${y}.`); }
  lines.push("", "Thank you,");
  return lines;
}
const toast = m => { ($("shwin").open ? shareSay : $("reqwin").open ? reqMsg : toast0)(m); };
const toast0 = m => { $("toast").textContent = m; clearTimeout(toast.t); toast.t = setTimeout(() => $("toast").textContent = "", 4000); };
// PTO-137: the second text, for the person planning. Each break with its title, full dates, what it costs and
// buys, the holidays, reminders and mandated days inside it, and every PTO day on its own line; then one balance
// line per year. Plain ASCII ("->", "40% boost") so it survives a paste anywhere and the PDF fallback's built-in font.
const fullDay = i => { const d = dateOf(i); return `${DFULL[d.getDay()]}, ${MNAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };
// PTO-692: what the request names beside its breaks, once for the text (planLines) and the PDF (docItems): pre-approved PTO, Blackout dates off and part days
// that touch no break. l: its line of text; edge: its card's edge in the PDF.
function aloneRuns(bl) { const out = x => !bl.some(q => x.a <= q.b && x.b >= q.a);
  return [...preRuns().filter(out).map(r => ({ a: r.a, b: r.b, t: preName(r), l: `${plural(r.days.length, "day")}, pre-approved: not part of this request`, edge: "pre" })),
    ...S.mand.list.filter(mandOff).map(r => ({ a: mandIdx(r.a), b: mandIdx(r.b), t: r.name })).filter(out).map(r => ({ ...r, l: `${plural(r.b - r.a + 1, "day")} off, blackout dates: no PTO used`, edge: "leave" })),
    ...[...PART.keys()].filter(i => !PTO.has(i)).map(i => ({ a: i, b: i, t: "Part-day PTO", l: `${hrTxt(PART.get(i).h)} of PTO`, edge: "pto" }))].filter(r => inShown(r.a)); }
function planLines() {
  const bl = shownBreaks(); if (!bl.length) return [];
  const B = balance(), AH = accrual().ahead, acc = S.pin.mode === "accrued", off = offOf(bl), nP = nd(ptoDays().filter(inShown).reduce((n, i) => n + dayFrac(i), 0));
  const lines = ["My PTO plan", "", `${plural(nP, "PTO day")} used: ${plural(off, "day")} off in ${plural(bl.length, "break")} (${boost(off, nP)} boost)`];
  for (const q of pyOn().filter(usedIn)) { const y = pyName(q);
    const over = B[q].left < 0 ? `${plural(nd(-B[q].left), "PTO day")} over your ${y} balance` : "", part = proPart(q);
    const head = `${y} PTO${part ? ", from " + proLong() : ""}`, pre = B[q].pre ? `, ${nd(B[q].pre)} pre-approved` : "";
    lines.push(acc ? `${head}: ${part ? `${nd(RB(carryOf(q)))} on hand, ${nd(RB(grantOf(q)))} still to accrue` : `${nd(RB(balIn(q, "grant")))} accrued over the year`}, ${nd(B[q].used)} used in this plan${pre}${over ? ", " + over : ""}`
      : `${head}: ${nd(B[q].avail)} available${B[q].pre ? ` (after ${plural(nd(B[q].pre), "pre-approved PTO day")})` : ""}, ${nd(B[q].used)} used in this plan, ${over || nd(B[q].rem) + " remaining"}`);
    if (B[q].exp) lines.push(`Carryover: ${useSays(q, B[q])}`);   // PTO-038
  }
  lines.push("");
  // PTO-020 step 3, PTO-149: pre-approved PTO and leave/shutdown that touch no break are listed in date order among
  // the breaks; one inside a break is already named there.
  const alone = aloneRuns(bl).sort((p, q) => p.a - q.a);
  const preOut = r => lines.push(r.t, r.a === r.b ? fullDay(r.a) : `${fullDay(r.a)} to ${fullDay(r.b)}`, r.l, "");
  for (const x of bl) {
    while (alone.length && alone[0].a < x.a) preOut(alone.shift());
    const n = x.b - x.a + 1;
    lines.push(brkTitle(x), x.a === x.b ? fullDay(x.a) : `${fullDay(x.a)} to ${fullDay(x.b)}`, `${plural(x.p.length, "PTO day")} -> ${plural(n, "day")} off (${boost((x.b - x.a + 1), x.p.length)} boost)`);
    for (let k = x.a; k <= x.b; k++) { const h = bankAt(k); if (h) lines.push(`${bankLabel(h)}: ${fullDay(k)}`); if (OFFEV.has(k)) lines.push(`${OFFEV.get(k).n}: ${fullDay(k)}`); }
    for (let k = x.a; k <= x.b; k++) for (const e of at(k)) if (isRem(e)) lines.push(`${e.n}: ${fullDay(k)}`);
    for (let k = x.a; k <= x.b; k++) { if (!MAND.has(k)) continue; let j = k; while (j < x.b && MAND.has(j + 1) && MAND.get(j + 1) === MAND.get(k)) j++;
      lines.push(`${MAND.get(k)}: ${k === j ? fullDay(k) : `${fullDay(k)} to ${fullDay(j)}`}`); k = j; }
    for (let k = x.a; k <= x.b; k++) if (PRE.has(k)) lines.push(`${preName(preRuns().find(r => r.days.includes(k)))}: ${fullDay(k)}`);
    const nA = x.p.filter(k => AH.has(k)).length;
    if (nA) lines.push(`${plural(nA, "PTO day")} ${nA === 1 ? "is" : "are"} ahead of accrual`);
    lines.push("");
  }
  alone.forEach(preOut);
  // one list of every PTO day at the foot, in the HR request's own form (Lief, chat 30)
  lines.push("PTO days:", "");
  for (const i of ptoDays().filter(inShown)) lines.push(fullDay(i) + dayNote(i));
  return lines;
}
// PTO-138: the request window, the Print window since PTO-113 (Lief, chat 66): the HR request, PTO Request Details (My Plan until v0.8.50; the summary box over the
// text); the PTO Requests cards went at v0.8.49 (Lief, chat 67). Each text has its own Copy and Print. Print opens the print dialog with only that text on the
// page; where the viewer swallows window.print() (the Claude artifact frame does: no beforeprint fires), it saves a PDF instead.
const SECT = { hr: { lines: () => requestLines(), head: "HR REQUEST", file: "pto-request" },
  me: { lines: () => planLines().slice(2), head: "EVENT PLAN", file: "pto-plan" },   // PTO-150: prints as pages (docPages); the text is Copy's   // PTO-047 (Lief, chat 83): PTO Request Details until v2.0.a
  cal: { file: "pto-calendar" } };
const reqMsg = m => { const e = $("req-msg"); e.textContent = m; clearTimeout(reqMsg.t); reqMsg.t = setTimeout(() => e.textContent = "", 5000); };
function fillReq() { const r = requestLines();
  $("req-hr").textContent = r.length ? r.join("\n") : "No PTO days from today on in the year shown.";
  $("req-me").textContent = planLines().slice(3).join("\n");
  for (const id of ["req-copy-hr", "req-print-hr"]) $(id).disabled = !r.length; }
// PTO-047 (Lief, chat 83): Print opens HR Request, Event Plan or Calendar, each alone in the window.
function openReq(at = "hr") { fillReq(); renderSum(); $("req-msg").textContent = ""; $("reqwin").dataset.show = at; if (at === "cal") fillCal(); if (at === "me") fillDoc();
  REQ_FROM = document.activeElement && document.activeElement.closest("#menu") ? $("menu-b") : document.activeElement;   // PTO-023 (A3): focus goes back here on close
  const w = $("reqwin"); if (w.showModal) w.showModal(); else w.setAttribute("open", "");
}
$("calc-hr").addEventListener("click", () => openReq("hr")); $("calc-me").addEventListener("click", () => openReq("me"));   // PTO-400 (Lief, chat 87)
// ---------- PTO-048 (Lief, chats 90 and 91): the Timeline, in the calendar's pane ----------
// It draws what the plan already holds and changes nothing: segments(), bankAt, at(), balance() and accrual(). One plan is one track (tlData, tlTrack), so
// Compare (PTO-040) can stack the tracks of several plans on the same days. The view runs from three months across the window to the whole year.
const TL = { y: null, ys: "", a: 0, b: 0, P: 0, view: "3", r: null, mx: null, go: null, q: 0, stay: false };   // ys the years the calendar showed at the last draw; go a day to bring into view after the next one; stay: the next one keeps the days in their place whatever changed; y the year; a, b the first and last day drawn; P pixels a day; r the day the line stands on; mx the mouse over the year
const TLF = { b: "700 13px ", d: "400 12px " }, tlCv = document.createElement("canvas").getContext("2d"), tlW = (f, x) => { tlCv.font = f + getComputedStyle(document.body).fontFamily; return Math.ceil(tlCv.measureText(x).width); };
// What a day is, by name: a holiday, an event at Official or On Planner, a reminder, Blackout Dates, a part day. Nothing is written under the line (Lief, chat 92): the
// day's own cell is marked, and the plan's line of figures names the day the reading line stands on. m: a mark in the upper half of the cell, for a date that is no day off.
function tlMarks(y0, y1) {
  const M = new Map(), add = (i, cls, n, ic) => { if (i < y0 || i >= y1) return; const o = M.get(i) || { l: [], m: "" }; if (!o.l.some(x => x.n === n)) o.l.push({ cls, n, ic }); M.set(i, o); return o; }, name = id => holShort(BANK_BY_ID[BANK_BY_ID[id].of].name);
  for (let i = y0; i < y1; i++) { const h = bankAt(i); if (h) add(i, "hol", name(h.id) + (h.obs ? ", observed" : ""), bankIconOf(h.id));
    for (const e of at(i)) { if (!visible(e)) continue;
      if (e.pers) { const p = PERS.find(q => q.id === e.pers); add(i, "pers", p && p.named ? p.name : "Reminder", iconFor(e)).m = "pers"; }
      else if (e.edge !== "in" && isRem(e)) add(i, "pers", e.bank ? name(e.bank) : evName(e.n), iconFor(e)).m = "pers";
      else if (e.tier === 1 && !(e.bank && h && BANK_BY_ID[e.bank].of === h.of)) { const off = OFFEV.has(i) && OFFEV.get(i).n === e.n, o = add(i, "hol", e.bank ? name(e.bank) : evName(e.n), iconFor(e));
        if (!off && !holAt(i) && !o.m && !(e.bank && [-3, -2, -1, 1, 2, 3].some(k => { const b = bankAt(i + k); return b && b.of === BANK_BY_ID[e.bank].of; }))) o.m = "ev"; } }   // a holiday given on another day is marked there
    if (PART.has(i) && !PTO.has(i)) add(i, "part", `Part-day PTO, ${hrTxt(PART.get(i).h)}`, null); }
  const run = (a, b, cls, n) => { for (let i = Math.max(a, y0); i <= b && i < y1; i++) add(i, cls, n, null); };
  for (const r of preRuns()) run(r.a, r.b, "pre", preName(r)); for (const r of S.mand.list.filter(mandOff)) run(mandIdx(r.a), mandIdx(r.b), "leave", r.name);
  for (const [i, n] of WRK) if (wrkAt(i)) add(i, "leave", n, null);
  return M; }
function tlData(y, z = y, fl = showI()) {   // what one plan shows from year y to year z (PTO-460, Lief, chat 95: the whole range, from today or the starting date; a year alone until v2.0.50)
  const y1 = dayIndex(z + 1, 0, 1), y0 = Math.min(y1 - 1, Math.max(dayIndex(y, 0, 1), fl)), AC = accrual(); syncTitles(segments());
  // the exact days the plan is past what it has: the balance on that day, accruals and an expired carryover counted, is below zero
  const over = i => (PTO.has(i) || PART.has(i)) && (AC.at.get(i)?.v ?? 0) < -1e-6, names = x => { const o = []; for (let i = x.a; i <= x.b; i++) { const h = bankAt(i), n = h ? holShort(BANK_BY_ID[h.of].name) : OFFEV.has(i) ? evName(OFFEV.get(i).n) : ""; if (n && !o.includes(n)) o.push(n); } return o; };
  const brk = segments().filter(x => x.b >= y0 && x.p.some(i => yearOf(i) >= y && yearOf(i) <= z)).map(x => { const hs = names(x), b0 = brkTitle(x), mine = !!BRKNAME.get(x.a)?.user, t = mine || S.mand.list.some(r => !r.w && r.name && b0.endsWith(r.name)) ? b0 : b0.replace(/ Break$/, "");   // a break titled by its month for want of room (D8) reads its holidays here (Lief, chat 90)
    const ti = hs.length && !mine && t === monthSpan(x) ? hs.join(" + ") : t, mon = !mine && ti.split(" + ").some(p => p.split("-").every(q => MNAMES.includes(q)));   // a title that holds a month says Break (PTO-445, Lief, chat 93)
    return { ...x, n: x.b - x.a + 1, c: x.p.reduce((n, i) => n + dayCost(i), 0), od: x.p.filter(over), over: x.p.some(over), hs, title: mon ? ti + " Break" : ti }; });
  const free = []; for (let i = y0; i < y1; i++) if (holAt(i) && !brk.some(x => i >= x.a && i <= x.b)) { const [a, b] = streakAround(i); if (b - a > 1 && !free.some(x => x.a === a)) free.push({ a, b, n: b - a + 1 }); }   // a holiday's own long weekend, with no PTO in it
  const cls = new Map(), wk = new Set(), fr = new Map(), pm = new Map(), cum = new Map(), ov = new Set(), hm = S.hrs.on ? dayLen() : 1, BL = balance(); let n = 0;
  for (let i = y0; i < y1; i++) { cls.set(i, PTO.has(i) ? "p" : PRE.has(i) ? "e" : holAt(i) ? "h" : MAND.has(i) ? "l" : dayOff(i) ? "o" : "w"); if (wrkAt(i)) wk.add(i); if (PTO.has(i)) fr.set(i, 1); else if (PART.has(i)) fr.set(i, PART.get(i).h / lenOf(i));
    if (over(i)) ov.add(i); if (brk.some(x => i >= x.a && i <= x.b)) n++; cum.set(i, n); { const k = moKey(i); pm.set(k, (pm.get(k) || 0) + dayFrac(i)); } }   // cum: days off in breaks so far
  // the figures of each year: the pane shows those of the year the reading line stands in
  // (PTO-460: the PTO year, where PTO renews on another day than 01/01)
  const yrs = new Map(); for (const k of S.renew ? pyLive().filter(k => pyA(k) < y1 && pyB(k) > y0) : YEARS.filter(k => k >= y && k <= z)) { const ub = BL[k], ut = loseSays(ub), bs = brk.filter(x => x.p.some(i => pyOf(i) === k)); yrs.set(k, { y: k, nm: pyName(k), a: pyA(k), rem: ub.rem, used: RN(ub.used + ub.pre), tot: RN(ub.rem + ub.used + ub.pre), n: bs.length, off: offIn(bs, i => pyOf(i) === k && !outR(i)), free: free.filter(x => pyOf(x.a) === k).length, pto: nd(ptoDays().filter(i => pyOf(i) === k).reduce((n, i) => n + dayFrac(i), 0)),
    ub: ut && ub.day >= y0 && ub.day < y1 ? { i: ub.day, t: ut, s: loseAmt(ub), tip: `${useSays(k, ub)}. PTO on or before that day uses the carryover first.` } : null }); }
  return { y, z, y0, y1, brk, free, over: i => ov.has(i), yrs, cls, wk, fr, pm, cum, hrs: S.hrs.on, show: v => numShow(v * hm), ubs: [...yrs.values()].map(q => q.ub).filter(Boolean),
    part: [...PART.keys()].filter(i => !PTO.has(i) && i >= y0 && i < y1).map(i => [i, hrTxt(PART.get(i).h)]), marks: tlMarks(y0, y1), sel: i => brk.some(x => i >= x.a && i <= x.b), AC }; }
const moKey = i => { const d = dateOf(i); return d.getFullYear() * 12 + d.getMonth(); };
// PTO-040 (Lief, chat 92): the plans the Timeline shows, each as tlData gives it: the one the page works on, with the others that are on beside it. Another plan's state is put in
// place unseen, read, and the page's own put back, all before anything else runs; what was read is kept until that plan or the year changes.
const TLC = new Map(), tlSettle = d => { try { scnApply(d); } catch (e) { scnApply(null); } prune(); preBuild(); holdSync(); };
function tlPlans(y, z = y) { const fl = showI(), own = () => ({ ...tlData(y, z, fl), k: SCN.cur, name: scnName(SCN.cur) }); if (!scnMany()) return [own()]; const all = () => ({ ...own(), am: amRead() });
  const key = k => `${y}-${z}-${fl}-${EN}-` + JSON.stringify(SCN.list[k].data), miss = [...SCN.on].filter(k => k !== SCN.cur && TLC.get(k)?.key !== key(k)), mine = all();
  if (miss.length) { const d = snapshot(); try { for (const k of miss) { tlSettle(SCN.list[k].data); TLC.set(k, { key: key(k), D: all() }); } } finally { tlSettle(d); } }
  return [...SCN.on].sort().map(k => k === SCN.cur ? mine : { ...TLC.get(k).D, k, name: scnName(k) }); }
// Labels stand at the right of their stems (at the left where the window ends), on at most `max` rows; no label covers another or a stem. Every label gets a
// place first, as narrow as `lo` if it must, then widens into the room that is left; one with none joins the next label's hover. it: { x, w } in date order, w the
// width it wants. Several widths are tried and the one that places the most, then shows the most, is kept.
function tlPlace(it, W, max, lo) { let win = null;
  const run = (cap, flipTop) => { const done = [], lost = [];
    for (const q of it.slice().reverse()) { const want = Math.max(lo, Math.min(q.w, cap)); let best = null;
      const free = L => !done.some(d => d.row < L && q.x > d.l - 2 && q.x < d.e + 2);   // its stem would run through a label nearer the line
      for (let L = 0; L < max; L++) { if (!free(L)) continue; const w = Math.min(want, tlRoom(q, L, done, W)); if (w >= lo && (!best || w > best.w + 10)) best = { row: L, l: q.x, e: q.x + w, w, r: false }; if (best && best.w >= want) break; }
      if ((!best || best.w < want) && q.x + q.w > W - 4) for (let k = 0; k < max; k++) { const L = flipTop ? max - 1 - k : k; if (!free(L) || done.some(d => (d.row === L && d.l < q.x + 2) || (d.row > L && d.x < q.x + 2))) continue; const w = Math.min(want, q.x - 4); if (w >= lo && (!best || w > best.w + 10)) { best = { row: L, l: q.x - w, e: q.x, w, r: true }; break; } }
      if (best) done.push({ ...q, ...best }); else lost.push([q, done[done.length - 1]]); }
    for (const q of done) if (q.w < q.full && !q.r) { const rest = done.filter(d => d !== q);   // one cut short moves to a row where it has more room
      for (let L = 0; L < max; L++) { if (L === q.row || rest.some(d => d.row < L && q.x > d.l - 2 && q.x < d.e + 2)) continue; const w = Math.min(q.full, tlRoom(q, L, rest, W)); if (w > Math.max(q.w, Math.min(q.full, tlRoom(q, q.row, rest, W))) + 10) { q.row = L; q.w = w; q.e = q.l + w; } } }
    for (const q of done) if (q.w < q.full) { if (!q.r) { q.w = Math.min(q.full, Math.max(q.w, tlRoom(q, q.row, done, W))); q.e = q.l + q.w; }
      else { const lt = Math.max(4, ...done.filter(d => d !== q && (d.row === q.row ? d.x < q.x : d.row > q.row && d.x < q.x)).map(d => (d.row === q.row ? Math.max(d.e, d.x) : d.x) + 8)); q.w = Math.min(q.full, Math.max(q.w, q.x - lt)); q.l = q.x - q.w; } }
    const score = done.length * 1000 + done.reduce((n, q) => n + 40 * Math.sqrt(q.w / q.full) - (q.w < q.full - 1 ? 10 : 0) - (q.w < q.full * .48 ? 40 : 0) - q.row, 0); if (!win || score > win.score) win = { score, done, lost }; };
  it = it.map(q => ({ ...q, full: q.w })); for (const cap of [9999, 180, 140, 110, 85, 60, lo]) for (const top of [false, true]) run(cap, top);
  for (const [q, near] of win.lost) if (near) { near.f.more = (near.f.more || 0) + 1 + (q.f.more || 0); near.f.tip = `${q.f.tip}\n${near.f.tip}`; }
  return { list: win.done.reverse(), rows: Math.max(0, ...win.done.map(q => q.row + 1)) }; }
const tlRoom = (q, L, done, W) => Math.min(W - 4, ...done.filter(d => d.x !== q.x && (d.row === L ? d.e > q.x : d.row > L && d.x > q.x)).map(d => (d.row === L ? Math.min(d.l, d.x) : d.x) - 8)) - q.x;   // the room right of a stem on row L
// A break over the line is a bar for each of its days, on the day's own cell. A bar's height is the hours off that day: a whole day the full height, a part day
// its share. PTO days are solid, the days off around them light, the days past the balance yellow (Lief, chat 90).
// PTO-461 (Lief, chat 95): green and yellow are PTO alone; the bar over a day off takes its cell's color (gray, a holiday in a break blue), so days off after the balance is used up do not read as covered
function tlBars(D, a, b, X, gap, base, H, free) { let o = ""; for (let i = a; i <= b; i++) { const f = D.fr.get(i), pt = f !== undefined, h = pt && f < 1 ? Math.max(4, H * f) : H, w = TL.P - 2 * gap;
  o += `<rect class="tlbar ${pt ? D.over(i) ? "v" : "p" : free ? "f" : { h: "h", e: "e", l: "l" }[D.cls.get(i)] || "o"}${w < 5 ? " thin" : ""}" x="${X(i) + gap}" y="${base - h}" width="${w}" height="${h}" rx="${Math.min(3, w / 3)}"/>`; } return o; }
const TL_PB = 4, TL_MO = 34, TL_ROW = 27, TL_LAB = 22, TL_LINE = 18, TL_NUM = 44;   // a break's label: one line, TL_LAB high in a row of TL_ROW, never narrower than TL_NUM (Lief, chat 92)
const tlSpan = (a, b) => a === b ? monDay(a) : dateOf(a).getMonth() === dateOf(b).getMonth() ? `${monDay(a)}–${dateOf(b).getDate()}` : `${monDay(a)} – ${monDay(b)}`;
const tlUps = (D, X) => D.brk.map(x => { const sub = tlSpan(x.a, x.b); return { f: { tip: (x.hs.length ? `\nHolidays: ${x.hs.join(", ")}` : "") + (x.od.length ? `\nPast your balance: ${x.od.map(monDay).join(", ")}` : "") }, b: x, sub, x: (X(Math.max(x.a, TL.a)) + X(Math.min(x.b, TL.b) + 1)) / 2, w: 27 + tlW(TLF.b, x.title) + tlW(TLF.d, sub) }; });
function tlTrack(D, W, X, top, hill, rowsUp, foot) {   // one plan's line and its breaks over it; returns the parts and the height it takes
  const P = TL.P, base = top + rowsUp * TL_ROW + 8 + hill, gap = P > 6 ? 1.5 : P > 2.5 ? .6 : .2;
  let cells = ""; for (let i = TL.a; i <= TL.b; i++) { const c = D.cls.get(i), q = (c === "p" && D.over(i) ? " v" : "") + (isPast(i) ? " past" : ""), w = P - 2 * gap, r = P > 6 ? 2 : 1;
    cells += `<rect class="tlday ${c}${D.wk.has(i) ? " k" : ""}${c === "h" && !D.sel(i) ? " un" : ""}${q}" x="${X(i) + gap}" y="${base + 4.5}" width="${w}" height="${TL_LINE - 1}" rx="${r}"/>`;
    { const m = D.marks.get(i)?.m; if (m) cells += `<rect class="tlday m ${m}${D.sel(i) ? "" : " un"}${q}" x="${X(i) + gap}" y="${base + 4.5}" width="${w}" height="${TL_LINE / 2 - 1}" rx="${r}"/>`; }   // a holiday in a break is blue, one outside every break orange (Lief, chat 92)
    if (c === "w" && D.fr.has(i)) cells += `<rect class="tlday p${q}" x="${X(i) + gap}" y="${base + 4 + TL_LINE / 2}" width="${w}" height="${TL_LINE / 2 - .5}" rx="${r}"/>`;
    if (TL.dn && w >= 11) cells += `<text class="tldw ${D.fr.has(i) && c === "w" ? "w" : c}${q}" x="${X(i) + P / 2}" y="${base + 4.5 + (TL_LINE - 1) / 2}">${w >= 24 ? DSH[dowOf(i)] : DSH[dowOf(i)][0]}</text>`; }   // PTO-537 (Lief, chat 106): the day's short name, at Month or closer
  const hills = [...D.free, ...D.brk].map(x => `<g class="tlhill${isPast(x.b) ? " past" : ""}">${tlBars(D, Math.max(x.a, TL.a), Math.min(x.b, TL.b), X, gap, base, hill, !x.p)}</g>`).join("") + D.part.map(([i]) => `<g class="tlhill">${tlBars(D, i, i, X, gap, base, hill, false)}</g>`).join("");   // PTO-542 (Lief, chat 106): no hover text on the bars; the line's tags and the pane's head say it
  const up = tlPlace(tlUps(D, X), W, rowsUp, TL_NUM).list.map(q => { const x = q.b, y = base - hill - 8 - TL_ROW * q.row - TL_LAB;
    return `<li class="tlfl tlb${x.over ? " over" : ""}${isPast(x.b) ? " past" : ""}${q.r ? " rt" : ""}${q.w < q.full - 1 ? " nd" : ""}" style="left:${q.l}px;top:${y}px;width:${q.w}px;--st:${base - hill - y - TL_LAB}px"><div class="bx" title="${esc(`${x.title}: ${plural(x.n, "day")} off, ${q.sub}, ${plural(x.p.length, "PTO day")}, ${boost(x.n, x.p.length)} boost${q.f.tip}`)}"><span class="t">${esc(x.title)}</span><span class="w">${esc(q.sub)}</span></div></li>`; }).join("");
  return { svg: hills + cells, up, base, h: base + 4 + TL_LINE + foot }; }
const tlMin = () => $("tl-view").clientWidth / Math.min(366, TL.b - TL.a + 1), tl3 = () => $("tl-view").clientWidth / 92, tlMo = () => $("tl-view").clientWidth / 31, tlMax = () => $("tl-view").clientWidth / 7;   // PTO-527 (Lief, chat 104): a week the closest (a month until v2.1.h); the whole year; a quarter, the Quarter pill (3 Months, two on a phone, until v2.0.57; PTO-485); one month, the closest (PTO-484, Lief, chat 97; three months until v2.0.56)
const tlSt = (n, w, c = "") => `<span class="st ${c}"><span class="n">${n}</span><span class="l">${w}</span></span>`;
// The Plan subheader (PTO-440, Lief, chat 93; his order at v2.0.40, 'Total' gone at v2.0.41): PTO Available (Available, plus Carryover while it is on, as PTO Balance's row shows them), PTO Used and PTO Remaining for
// the year, so Total less Used is Remaining, as in PTO Balance; Remaining is shaded yellow below 0; then Breaks. The days off, the boost and the long weekends are in its hover. While several plans are on
// the name is a button: that plan alone.
const tlLeft = (D, i) => D.AC.at.get(i)?.v ?? 0;
// PTO-459 (Lief, chat 94): each figure says its unit, Days or Hours ('PTO' until v2.0.45), so the reader knows which is on screen
const tlU = (D, v) => (D.hrs ? "Hour" : "Day") + (v === "1" ? "" : "s");
const tlYr = (D, i) => { const l = [...D.yrs.values()]; return l.findLast(q => q.a <= i) || l[0]; };   // the year whose figures a day reads
const tlFig = (D, i = D.y0) => { const q = tlYr(D, i), a = D.show(q.tot), b = D.show(q.used), c = D.show(q.rem), n = q.n; return (D.yrs.size > 1 ? `<span class="st yy"><span class="n">${q.nm}</span></span>` : "") + tlSt(a, `${tlU(D, a)} Available`) + tlSt(b, `${tlU(D, b)} Used`) + tlSt(c, `${tlU(D, c)} Remaining`, q.rem < 0 ? "ov" : "") + tlSt(n, n === 1 ? "Break" : "Breaks"); };
const tlTip = (D, i) => { const q = tlYr(D, i); return `${q.nm}: ${plural(q.off, "day")} off in breaks${q.pto ? `, ${boost(q.off, q.pto)} boost` : ""}; ${plural(q.free, "long weekend")} with no PTO`; };
const tlFy = i => TL.Ds.map(D => tlYr(D, i).y).join();
const tlBand = (D, j, many, vw) => { const tip = tlTip(D, TL.r);
  return `<div class="tlp"${j ? "" : ' id="tl-p"'} style="width:${vw}px;top:0">` + (many ? `<button type="button" class="nm" title="Show ${esc(D.name)} alone, to change it">${esc(D.name)}</button>` : calNamed() ? `<span class="nm">${esc(D.name)}</span>` : "") + `<div class="tls"${j ? "" : ' id="tl-sum"'} title="${esc(tip)}">`
    + tlFig(D, TL.r) + `</div></div>`; };
// beside the selector line, at its foot over the day's kind (PTO-601, Lief, chat 115; at its top from PTO-454 until v2.1.44): the length of the break the day is in, and the PTO left that day (PTO-440)
// PTO-538 (Lief, chat 106): a second line names what the day is for that plan, and a reminder on it
const tlKind = (D, i) => { const c = D.cls.get(i); return ({ p: "PTO", e: "Pre-approved PTO", h: "Holiday", l: "Blackout, Off Work", o: "Day Off" }[c] || (D.wk.has(i) ? "Blackout, At Work" : D.fr.has(i) ? "Part-day PTO" : "Work Day")) + (D.marks.get(i)?.l.some(x => x.cls === "pers") ? " · Reminder" : ""); };
const tlTag = (D, i) => { const x = D.brk.find(x => i >= x.a && i <= x.b), l = tlLeft(D, i), n = D.show(l); return (x ? `<b>${x.n}</b> Day Break · ` : "") + `<b>${n}</b> PTO ${D.hrs ? "Hour" : "Day"}${+n === 1 ? "" : "s"} Left`; };
// the figures of several plans stand in columns: each part takes the width of its widest
function tlEven(c) { const all = q => [...c.querySelectorAll(".tlp")].map(p => p.querySelector(q)).filter(Boolean), even = es => { const w = Math.max(0, ...es.map(e => e.getBoundingClientRect().width)); for (const e of es) e.style.minWidth = Math.ceil(w) + "px"; };
  if (c.parentNode.clientWidth <= 640) return; even(all(".nm")); for (let n = 1; n <= 4; n++) { even(all(`.st:nth-child(${n}) .n`)); even(all(`.st:nth-child(${n})`)); } even(all(".tls")); }
function tlDraw(still) {
  const v = $("tl-view"), Ds = TL.Ds = tlPlans(TL.y, TL.z), D = TL.D = Ds.find(x => x.k === SCN.cur), many = Ds.length > 1, { y, y0, y1 } = D; TL.y0 = y0; TL.y1 = y1; TL.a = y0; TL.b = y1 - 1; if (TL.r === null || TL.r < y0 || TL.r >= y1) TL.r = y0; TL.fy = tlFy(TL.r);   // the range alone, edge to edge: a break that runs over its end is cut there, its label keeps its dates (Lief, chat 92)
  const lo = tlMin(), hi = Math.max(lo, tlMax()); TL.P = TL.view === "y" ? lo : TL.view === "w" ? hi : TL.view === "m" ? Math.min(hi, Math.max(lo, tlMo())) : TL.view === "3" ? Math.min(hi, Math.max(lo, tl3())) : Math.min(hi, Math.max(lo, TL.P)); const P = TL.P, X = TL.X = i => (i - TL.a) * P, W = X(TL.b + 1); TL.dn = P >= Math.min(hi, Math.max(lo, tlMo())) / 1.02;   // PTO-537: day names and week lines at Month or closer
  const vw = TL.vw = v.clientWidth, c = $("tl-c"), bands = Ds.map((d, j) => tlBand(d, j, many, vw));
  $("tl-in").disabled = P > hi - .01; $("tl-out").disabled = P < lo + .01;
  { const sx = v.scrollLeft, sy = v.scrollTop; c.innerHTML = bands.join(""); if (many) tlEven(c); TL.ph = Math.max(...[...c.children].map(e => e.offsetHeight)); v.scrollLeft = sx; v.scrollTop = sy; }
  // every track keeps the most label rows it may use (three, or two where plans share the window or it is short), so the window and the track hold still. Plans share it and scroll where they do not fit
  const room = v.clientHeight - TL_PB, need = (top, k, foot) => TL_MO + Ds.length * (TL.ph + top + k * TL_ROW + 8 + 22 + 4 + TL_LINE + foot),   // PTO-599: several plans take one label row each where two rows would need the scroll bar and one does not
    one = many && room >= 240 && need(2, 2, 15) > room && need(2, 1, 6) <= room,
    most = room < 240 || one ? 1 : many || room < 330 ? 2 : 3, top = TL.ph + (many || room < 240 ? 2 : 10), foot = one ? 6 : many ? 15 : 20, rows = Ds.map(() => most);   // PTO-531 (Lief, chat 104): the most label rows a track may use, kept whatever the flags need, so a new flag never moves the track (the year's and the zoom's need until v2.1.g)
  const phone = matchMedia("(max-width: 699px)").matches, hill = Math.max(many || phone ? 22 : 40, Math.min(180, Math.floor((room - TL_MO - rows.reduce((n, k) => n + top + k * TL_ROW + 8 + 4 + TL_LINE + foot, 0)) / Ds.length)));
  const trs = Ds.map((d, j) => tlTrack(d, W, X, top, hill, rows[j], foot)), H = Math.max(TL_MO + trs.reduce((n, t) => n + t.h, 0), room), cw = Math.max(P, 4);
  // PTO-038 (Lief, chat 92): carryover not used by its date: a red line down to the day; the pane's head says it while the reading line is on it (tlRead)
  const us = (d, t) => d.ubs.map(u => { const x = X(u.i) + P / 2; return `<g class="tlubl"><rect x="${x - 2}" y="${TL.ph}" width="4" height="${t.base + 4 - TL.ph}"/><rect x="${x - cw / 2}" y="${t.base + 2.5}" width="${cw}" height="${TL_LINE + 3}" rx="2"/></g>`; }).join("");
  let mo = "", mh = ""; for (const M of MONTHS) { const mm = M.m, a = Math.max(M.start, TL.a), b = M.start + M.len; if (M.y < y || M.y > D.z || b <= TL.a) continue; const mw = Math.min(28, b - a) * P, yy = D.z > y && (mm === 0 || a === TL.a) ? ` ${M.y}` : "", N = mw > 94 + (yy ? 30 : 0) ? MNAMES[mm] + yy : mw > 42 + (yy ? 30 : 0) ? MSH[mm] + yy : mw > 30 ? MSH[mm] : mw > 12 ? MSH[mm][0] : "", w = `style="left:${X(a)}px;width:${(b - a) * P}px"`;
    mo += `<div class="tlmo" ${w}></div>`; mh += `<b class="tlmn${mw < 94 ? " s" : ""}" ${w}>${N}</b>`; }   // PTO-536 (Lief, chat 106): no month's totals (under the plan's figures until v2.1.i, in the month row at v2.1.l)
  if (TL.dn) for (let i = TL.a + 1; i <= TL.b; i++) if (dowOf(i) === 0 && dateOf(i).getDate() !== 1) mo += `<div class="tlmo wk" style="left:${X(i)}px"></div>`;   // PTO-537: a line where each week begins (Sunday, the calendar's first column)
  const g = (id, p, q) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity="${p}"/><stop offset="1" stop-opacity="${q}"/></linearGradient>`;
  c.style.width = W + "px"; c.style.height = H + "px"; c.classList.toggle("still", !!still);
  c.innerHTML = `<div aria-hidden="true">${mo}</div><svg class="tldf" width="0" height="0" aria-hidden="true"><defs>${g("tl-gp", 1, .72)}${g("tl-go", .95, .6)}${g("tl-gf", .52, .33)}${g("tl-gh", .55, .3)}${g("tl-ge", .6, .3)}${g("tl-gl", .6, .3)}</defs></svg>`
    + Ds.map((d, j) => `<section data-k="${d.k}" aria-label="${esc(d.name)}" style="height:${trs[j].h}px">${bands[j]}<svg width="${W}" height="${trs[j].h}" aria-hidden="true">${trs[j].svg}${us(d, trs[j])}<g class="tlcand" data-y="${trs[j].base + 4}"></g><g class="tlsel" data-y="${trs[j].base + 4}"></g></svg><i class="tldot" style="top:${trs[j].base + 4 + TL_LINE / 2 - 5}px"></i><div class="tltag" style="top:${trs[j].base - 25}px"></div><div class="tltag tlk" style="top:${trs[j].base - 11}px"></div><ol aria-label="Breaks">${trs[j].up}</ol><ul class="sro" aria-label="Holidays, events and reminders">${[...d.marks].sort((p, q) => p[0] - q[0]).map(([i, o]) => `<li>${monDay(i)}: ${esc(o.l.map(x => x.n).join(", "))}</li>`).join("")}</ul></section>`).join("") + `<div class="tlmh" aria-hidden="true" style="height:${TL_MO}px">${mh}</div><div class="tlnow" id="tl-now"></div>`;   // PTO-478 (Lief, chat 97): the months' names at the pane's foot
  paintMany(many ? Ds : null); tlMoC(); if (many) tlEven(c); TL.tg = [...c.querySelectorAll(".tltag:not(.tlk)")]; TL.tk = [...c.querySelectorAll(".tlk")]; c.style.setProperty("--hp", `${P / 2}px`); tlCand();
  { const tall = v.clientHeight - TL_PB < H - 1; v.classList.toggle("tall", tall); v.classList.toggle("pan", W > v.clientWidth + 1); if (tall && phone && !many) v.scrollTop = v.scrollHeight; }   // PTO-557 (Lief, chat 106): on a phone the Timeline does not move up and down; too tall, it shows its foot (the days and months). With several Cals it moves (PTO-720, Lief, 01/01/2027), or the first ones were out of reach
  const its = c.querySelectorAll(".tlb, .tlhill"); TL.io?.disconnect(); if (still) { for (const e of its) e.classList.add("in"); return; }
  TL.io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add("in"); TL.io.unobserve(e.target); } }, { root: v, rootMargin: "200% -24px 200% 400px" }); for (const e of its) TL.io.observe(e);
}
// PTO-553 (Lief, chat 106): a month's name stands in the middle of the part of its month in view (at its left until v2.1.n)
function tlMoC() { const v = $("tl-view"), a = v.scrollLeft, z = a + v.clientWidth; for (const e of $("tl-c").querySelectorAll(".tlmn")) { const l = e.offsetLeft, r = l + e.offsetWidth, pl = Math.max(0, Math.min(r, a) - l) + "px", pr = Math.max(0, r - Math.max(l, z)) + "px"; if (e.style.paddingLeft !== pl) e.style.paddingLeft = pl; if (e.style.paddingRight !== pr) e.style.paddingRight = pr; } }
// PTO-437 (Lief, chat 95): the days a PTO Maxxer card offers under the pointer (candDays) are outlined on the plan's line as they are on the calendar; days side by side share one outline, 5px wide at least
function tlCand() { if (!TLON || !TL.X) return; for (const [q, set] of [[".tlcand", candDays], [".tlsel", new Set([...selAll(), ...(HLB ? range(...HLB) : [])])]]) {   // PTO-212: the selection drawn as the candidates are
  for (const g of document.querySelectorAll(`#tl-c section${q === ".tlsel" && HLB && scnMany() ? "" : `[data-k="${SCN.cur}"]`} ${q}`)) { const y = +g.dataset.y, l = [...set].filter(i => i >= TL.a && i <= TL.b).sort((a, b) => a - b), R = [];
  for (const i of l) R.length && R[R.length - 1][1] === i - 1 ? R[R.length - 1][1] = i : R.push([i, i]);
  g.innerHTML = R.map(([a, b]) => { const w = Math.max(5, (b - a + 1) * TL.P), x = (TL.X(a) + TL.X(b + 1) - w) / 2; return `<rect x="${x}" y="${y - 3}" width="${w}" height="${TL_LINE + 6}" rx="3"/>`; }).join(""); } } }
// The line stands on one day and the plan's figures give that day's totals. It follows the mouse; the arrow keys move it; on a swipe it crosses the window with the year.
// the day's names, once for every plan (Lief, chat 92): blue where a plan has the day in a break, orange where none has; what only some plans hold of their own (a reminder, Blackout Dates) says whose it is.
// more: what the view marks besides (the calendar's own events, in their category's color)
function dayNames(Ds, i, more) { const N = new Map(), many = Ds.length > 1; for (const D of Ds) for (const x of D.marks.get(i)?.l || []) { const o = N.get(x.n) || { x, un: true, who: [] }; o.who.push(D.name); if (D.sel(i)) o.un = false; N.set(x.n, o); }
  const l = [...N.values()].map(o => ({ ...o, n: o.x.n + (o.x.cls !== "hol" && o.who.length < Ds.length ? ` (${o.who.join(", ")})` : "") })); for (const x of more) if (!N.has(x.n)) l.push({ x, n: x.n });
  // PTO-428 (Lief, chat 94): a holiday's name is a button to its PTO Maxxer card, while one plan is on and the card is listed
  const card = o => o.x.cls === "hol" && !many ? SUGS.find(G => !G.rest && G.at <= i && G.to >= i && !sugPast(G)) : null;
  const v = l.map(o => { const G = card(o), c = `class="dn ${o.x.cls}${o.un ? " un" : ""}"${o.x.c ? ` style="--tc:var(${o.x.c})"` : ""}`, b = `<span class="m">${o.x.ic ? svgIcon(o.x.ic) : ""}</span><span class="t">${esc(o.n)}</span>`;
    return G ? `<button type="button" ${c} data-g="${esc(G.key)}" title="${esc(`${o.n}: its PTO Maxxer card, in the Planner tab`)}">${b}</button>` : `<span ${c}>${b}</span>`; }).join(""), e = $("tl-names"); if (e._v !== v) { e._v = v; e.innerHTML = v; e.title = l.map(o => o.n).join(", "); } }
const dayTitle = (i, yr) => { const d = dateOf(i); return `${DAYNAMES[d.getDay()]}, ${MSH[d.getMonth()]} ${d.getDate()}${yr ? ", " + d.getFullYear() : ""}`; };
const dayHead = (i, yr) => { const e = $("tl-date"), t = i === null ? "" : dayTitle(i) + (yr ? `<em>, ${dateOf(i).getFullYear()}</em>` : ""); if (e._t !== t) { e._t = t; e.innerHTML = t; } };   // the year apart: a narrow row leaves it out (PTO-626)
// PTO-597 (Lief, chat 114): the Cal row, Advanced on a wide screen: Calendar or Timeline, the four Cals with Copy to, the day and its events, the zoom, in one box over the calendar's pane, which scrolls
// under it. rowPlace() moves the pieces into it, and back to their old places in Basic and on a phone, where the Cals stand over the months or in the Timeline's head (PTO-604). The day: on the Timeline the one under the line, on the calendar the one under the pointer or
// the focus, else the one selected
let ROWON = null;
function rowPlace() { const on = WIDE.matches && !document.body.classList.contains("basic"), g = $("pr-pl"), at = $(on ? "pr-w" : TLON ? "tl-pl" : "cal-pl"); if (g.parentNode !== at) at.append(g); if (on === ROWON) return; ROWON = on; const day = [$("tl-date"), $("tl-names"), $("tl-exp")];
  if (on) { $("pr-v").append($("vtog")); $("pr-d").append(...day); $("pr-z").append($("calz"), $("tlz")); $("pr-d").prepend($("pr-s")); } else { g.append($("pr-s")); $("views").append($("vtog")); $("tl-pl").after(...day, $("tlz")); $("czw").append($("calz")); }
  document.body.classList.toggle("optrow", on); rowDay(); }
function rowPlans() { const e = $("pr-pl"), many = SCN.on.size > 1; if (!e.querySelector(".calw")) e.insertAdjacentHTML("afterbegin", SCN.list.map((L, k) => `<span class="calw" style="--lc:var(--pl${k})"><button type="button" data-k="${k}"><s></s>${svgIcon("pencil")}<span></span></button></span>`).join(""));
  e.querySelectorAll("[data-k]").forEach((b, k) => { const L = SCN.list[k], n = scnName(k), on = SCN.on.has(k), tgt = SCN.arm && k !== SCN.cur, q = L.sum && sumShown(L.sum);
    const t = tgt ? `Copy ${scnName(SCN.cur)} into ${n}${L.data ? ", replacing what it holds" : ""}` : !on ? `Turn ${n} on too` : many ? `Turn ${n} off` : `${n}, showing now. Click to rename`;
    if (b._n !== n) { b._n = n; b.lastChild.innerHTML = esc(n).replace(/^Cal (?=.$)/, "<em>Cal </em>"); b.setAttribute("aria-label", n); const own = n !== SCN_NAMES[k]; b.parentNode.classList.toggle("nmd", own && n.length > 5); if (own) b.lastChild.dataset.l = "ABCD"[k]; else delete b.lastChild.dataset.l; } b.setAttribute("aria-pressed", on); b.classList.toggle("one", on && !many && !SCN.arm); b.classList.toggle("tgt", tgt); b.title = `${t}. ${!L.data ? "Empty" : q ? `${plural(q.pto, "PTO day")} used, ${plural(q.off, "day")} off` : "Saved"}`; }); }
let ROWI = null;   // the calendar's day under the pointer or the focus
function rowDay() { if (!ROWON || TLON || !CAL_OK) return; const i = ROWI ?? selDay; $("tl-exp").textContent = ""; dayHead(i, shownYears().length > 1); if (i === null) return dayNames([], 0, []);
  const Ds = CAL_MP || [{ marks: tlMarks(i, i + 1), name: scnName(SCN.cur) }]; dayNames(Ds.map(D => ({ marks: D.marks, name: D.name, sel: () => true })), i, at(i).filter(e => visible(e) && !e.pers && e.tier > T_REM).map(e => ({ cls: "ev", n: e.n, ic: iconFor(e), c: TOPC[e.top] }))); }
for (const [id, q] of [["year", ".day"], ["yr-c", ".yd"]]) { const e = $(id), on = ev => { const b = ev.target.closest(q), i = b && !b.classList.contains("gone") ? +b.dataset.i : null; if (i !== ROWI) { ROWI = i; rowDay(); } }, off = () => { if (ROWI !== null) { ROWI = null; rowDay(); } };
  e.addEventListener("pointerover", on); e.addEventListener("pointerleave", off); e.addEventListener("focusin", ev => { if (ev.target.matches(":focus-visible")) on(ev); }); e.addEventListener("focusout", off); }
function tlRead() { const v = $("tl-view"), mx = v.scrollWidth - v.clientWidth, N = TL.y1 - TL.y0, cl = i => Math.min(TL.y1 - 1, Math.max(TL.y0, i));
  if (TL.mx !== null) TL.r = cl(TL.a + Math.floor((v.scrollLeft + TL.mx) / TL.P)); else if (TL.swipe && mx > 1) TL.r = cl(TL.y0 + Math.floor(v.scrollLeft / mx * N)); const i = TL.r;
  $("tl-c").style.setProperty("--tx", `${TL.X(i) + TL.P / 2}px`); const many = TL.Ds.length > 1;
  if (tlFy(i) !== TL.fy) { TL.fy = tlFy(i); document.querySelectorAll("#tl-c .tlp").forEach((e, j) => { const q = e.querySelector(".tls"); q.innerHTML = tlFig(TL.Ds[j], i); q.title = tlTip(TL.Ds[j], i); }); if (many) tlEven($("tl-c")); }   // PTO-460: the figures of the year the line is in
  dayHead(i, TL.Ds[0].z > TL.Ds[0].y);   // one for every plan, in the pane's head (Lief, chat 92)
  { const us = TL.Ds.flatMap(D => D.ubs.filter(u => Math.abs(u.i - i) * TL.P <= 3).map(u => [D, u])), e = $("tl-exp"), t = us.map(([D, u]) => (many ? D.name + ": " : "") + (NARROW.matches ? u.s : u.t)).join("; "); if (e.textContent !== t) { e.textContent = t; e.title = us.map(([D, u]) => (many ? D.name + ": " : "") + u.tip).join("\n"); } }   // the line is 4px wide: over any of it counts
  // the day's names, once for every plan (Lief, chat 92): blue where a plan has the day in a break, orange where none has; what only some plans hold of their own (a reminder, Blackout Dates) says whose it is
  dayNames(TL.Ds, i, []);
  const x = TL.X(i) + TL.P / 2 - v.scrollLeft; TL.tg.forEach((e, j) => { const D = TL.Ds[j]; e.innerHTML = tlTag(D, i); e.classList.toggle("ov", tlLeft(D, i) < 0); e.classList.toggle("lf", x + Math.max(7, TL.P / 2 + 4) + 5 + tlW("500 11px ", e.textContent) > TL.vw); });
  TL.tk.forEach((e, j) => { e.textContent = tlKind(TL.Ds[j], i); e.classList.toggle("lf", x + Math.max(7, TL.P / 2 + 4) + 5 + tlW("400 11px ", e.textContent) > TL.vw); });   }   // PTO-538, PTO-601 (Lief, chats 106, 115): the day's kind, its own tag by the line, level with the foot of the bars, the PTO days left over it; at the line's left where the window ends
// PTO-438 (Lief, chat 92): a press on the day the reading line stands on is a press on that day of the calendar: PTO, or no longer PTO. A year the calendar does not show is put on
// it first, so that PTO Balance and PTO Maxxer show what was taken; with a starting date the other years stay view only, as they are there.
// With several plans on, it is the plan whose track was pressed that takes the day: the page works on that plan from then on.
function tlPick(k = SCN.cur) { const i = TL.r; if (i === null || i < TL.y0 || i >= TL.y1) return; if (k !== SCN.cur) { scnKeep(); scnGo(k); } dayPick(i, !YS.has(yearOf(i))); }
// PTO-428 (Lief, chat 94): the PTO Maxxer card of a holiday named in the Timeline's head: the left pane opens on Planner, the card's year is shown, and the card is
// brought into view with the focus outline for a moment; its title takes the keyboard focus. The Timeline stays as it is (on a phone the Planner pane slides in).
function tlCard(g) { if (document.body.classList.contains("lc")) { document.body.classList.remove("lc"); paintPanes(); } goPane("max");
  const c = CARDS.get(g)?.el; if (!c) return;
  for (const f of [$("p-max"), c.closest("details")]) if (f && f.tagName === "DETAILS") f.open = true;
  cardSeek(g); c.querySelector(".ttl").focus({ preventScroll: true }); }
function cardSeek(g) { const c = CARDS.get(g)?.el; if (!c) return; if (c.hidden) { PF.on[pfKind(c)] = true; pfPaint(); } c.scrollIntoView({ block: "center", behavior: "smooth" }); c.classList.remove("seek"); void c.offsetWidth; c.classList.add("seek"); clearTimeout(c.seekT); c.seekT = setTimeout(() => c.classList.remove("seek"), 1800); }
const tlTo = i => { const v = $("tl-view"); v.scrollLeft = TL.X(i) + TL.P / 2 - v.clientWidth / 2; };
// Zoom: k times closer (or a view, "3" or "y"), the day at px (from the view's left edge) keeping its place; dy: that day, where it is not the one now at px (TL.hold)
function tlZoom(k, px, dy) { const v = $("tl-view"), at = px ?? (TL.r !== null && TL.X(TL.r) >= v.scrollLeft && TL.X(TL.r) <= v.scrollLeft + v.clientWidth ? TL.X(TL.r) - v.scrollLeft : v.clientWidth / 2), day = dy ?? (v.scrollLeft + at) / TL.P, was = TL.P;
  if (typeof k === "string") TL.view = k; else { TL.view = ""; TL.P *= k; const lo = tlMin(), hi = Math.max(lo, tlMax()); if (TL.P <= lo * 1.02) TL.view = "y"; else if (TL.P >= hi / 1.02) TL.view = "w"; else if (Math.abs(TL.P / tlMo() - 1) < .02) TL.view = "m"; else if (Math.abs(TL.P / tl3() - 1) < .02) TL.view = "3"; }
  if (typeof k !== "string" && ((TL.view === "y" && was <= tlMin() + .001) || (TL.view === "w" && was >= tlMax() - .001))) { TL.P = was; return; }
  tlDraw(true); v.scrollLeft = day * TL.P - at; tlRead(); }
// PTO-527 (Lief, chat 104): - and + step Year, Months (a quarter), Month, Week; from between two steps, to the next one that way
function tlStep(dir) { const lo = tlMin(), hi = Math.max(lo, tlMax()), at = v => Math.min(hi, Math.max(lo, v)), L = [["y", lo], ["3", at(tl3())], ["m", at(tlMo())], ["w", hi]], P = TL.P;
  const s = dir > 0 ? L.find(([, q]) => q > P * 1.01) : [...L].reverse().find(([, q]) => q < P / 1.01); if (s) tlZoom(s[0]); }
function tlShow() { TL.r = null; tlDraw(); const v = $("tl-view"); TL.mx = null; TL.swipe = false; { const f = floorI(); TL.r = f >= TL.y0 && f < TL.y1 ? f : TL.y0; } v.scrollLeft = 0; if (TL.r > TL.y0) tlTo(TL.r); tlRead(); }   // PTO-460 (Lief, chat 96): the line opens on the Future date, that day in the middle; on today without one (PTO-731)
// Draw again where it stands: the plan, the zoom's limits or the pane's width have changed
function tlAgain() { const v = $("tl-view"), day = TL.a + (v.scrollLeft + TL.vw / 2) / TL.P; tlDraw(true); v.scrollLeft = (day - TL.a) * TL.P - TL.vw / 2; tlRead(); }
// The pane follows the plan: every change draws it once, in the next frame. The year changes with the years the calendar shows; a day asked for (TL.go: a
// card's centre, a step, Day details) is brought to the middle, as on the calendar.
// PTO-456 (Lief, chat 94): the Timeline has no year pills. PTO-460 (Lief, chat 95): it runs over the whole Range, from today or the starting date.
const tlYears = () => { const l = liveYears(), k = YEARS.filter(y => YS.has(y) && l.includes(y)); return k.length ? k : [l[0]]; }, tlYear = () => tlYears()[0];
function tlSync() { if (!TLON || TL.q) return; TL.q = requestAnimationFrame(() => { TL.q = 0; if (!TLON) return; const l = tlYears(), k = l.join() + "/" + showI() + "/" + ST + "/" + EN, g = TL.go; TL.go = null; const fresh = TL.y === null || k !== TL.ys; TL.ys = k; TL.y = l[0]; TL.z = l[l.length - 1];
  if (fresh && !TL.stay) tlShow(); else tlAgain(); TL.stay = false;
  if (g !== null && g >= TL.y0 && g < TL.y1) { TL.mx = null; TL.swipe = false; TL.r = g; const v = $("tl-view"); v.scrollTo({ left: TL.X(g) + TL.P / 2 - v.clientWidth / 2, behavior: "smooth" }); tlRead(); } }); }
// PTO-048 (Lief, chat 91): the header's toggle. The Timeline takes the calendar's pane (on a phone the Calendar tab, which reads Timeline); the page opens on the calendar.
function setView(tl) { const m = document.querySelector(".main"); if (tl && YRON) yrOff(); if (tl !== TLON) { if (tl) TL.top = YR.top ?? m.scrollTop; YR.top = null; TLON = tl; hrPopShut(); scnMulti(); $("key-b").getAttribute("aria-expanded") === "true" && $("key-b").click();
    document.body.classList.toggle("tlon", tl); $("tlsec").hidden = !tl; paintVtog(); if (!tl) refreshYear(); }   // PTO-592: the plans on may have changed there
  rowPlace(); goPane0(); if (tl) tlSync(); else m.scrollTop = TL.top || 0; }
const paintVtog = () => { const set = (b, on, off) => { b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; b.disabled = !!off; };
  set($("vw-cal"), !TLON); set($("vw-tl"), TLON); czPaint();   // PTO-470: the span is the calendar's; the Timeline has its own zoom
  $("ltabs").querySelector('[data-t="cal"]').textContent = TLON ? "Timeline" : "Calendar"; moPaint(); };
$("vtog").addEventListener("keydown", ev => { const d = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 }[ev.key], b = ev.target.closest("button"); if (!d || !b) return; ev.preventDefault(); const k = ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 1, l = [...b.parentElement.children], o = l[(l.indexOf(b) + k + l.length) % l.length]; o.click(); o.focus(); });   // the next or the one before, round the set (PTO-312: three in the span)
// PTO-341 (Lief, chat 94): Year, the whole year on one screen in the calendar's place: twelve small months in the calendar's marks, from tlData (one plan, the one the page works on).
// A day's click is the calendar's (dayPick); a month's name opens the calendar there; the arrow keys move a day, Enter or Space takes it. YR.top keeps the calendar's place.
function yrOff() { YRON = false; document.body.classList.remove("yron"); $("yrsec").hidden = true; scnMulti(); }
function setYr(on) { const m = document.querySelector(".main"); if (SCN.on.size > 1) on = false; YR.want = on; if (on === YRON) { if (on) yrSync(); return; }
  if (on) { if (TLON) setView(false); YR.top = m.scrollTop; YRON = true; scnMulti(); hrPopShut(); $("key-b").getAttribute("aria-expanded") === "true" && $("key-b").click(); document.body.classList.add("yron"); $("yrsec").hidden = false; YR.y = null; paintVtog(); goPane0(); yrSync(); }
  else { yrOff(); paintVtog(); goPane0(); m.scrollTop = YR.top || 0; YR.top = null; } }
function yrSync() { if (!YRON || YR.q) return; YR.q = requestAnimationFrame(() => { YR.q = 0; if (YRON) yrDraw(); }); }
function yrDraw() { const ly = tlYears(); if (!ly.includes(YR.y)) YR.y = tlYear(); const y = YR.y, D = tlData(y), v = $("yr-v"), c = $("yr-c");
  $("yr-yp").innerHTML = ly.length > 1 ? ly.map(k => `<button type="button" data-y="${k}" aria-pressed="${k === y}">${k}</button>`).join("") : "";
  $("yr-nm").textContent = scnName(SCN.cur);
  $("yr-sum").innerHTML = tlFig(D);
  // the months fill the pane: 4 columns, 3 or 2 as it narrows; the cells as high as lets the twelve fit, 18px at least (then the pane scrolls), 40px at most
  const w = v.clientWidth - 28, cols = w >= 760 ? 4 : w >= 470 ? 3 : 2, ms = [...Array(12).keys()].filter(m => dayIndex(y, m + 1, 1) > D.y0), rows = Math.ceil(ms.length / cols), h = v.clientHeight - 58,   /* 56px under the months for the floaters (PTO-341) */ ch = Math.max(18, Math.min(40, Math.floor((h - rows * (23 + 16) - (rows - 1) * 12) / (rows * 6)) - 2));
  c.style.setProperty("--yc", cols); c.style.setProperty("--ych", ch + "px");
  const what = i => { const k = D.cls.get(i), l = [k === "p" ? (D.over(i) ? "PTO, past your balance" : "PTO") : k === "e" ? "Pre-approved PTO" : k === "l" ? "Blackout, Off Work" : k === "o" ? "Day off" : D.wk.has(i) ? "Blackout, At Work" : k === "w" && D.fr.has(i) ? "Part-day PTO" : ""];
    for (const x of D.marks.get(i)?.l || []) if (!l.includes(x.n)) l.push(x.n); const b = D.brk.find(x => i >= x.a && i <= x.b); if (b) l.push(b.title); return l.filter(Boolean).join(" · "); }, says = i => (D.marks.get(i)?.l || []).filter(x => x.cls === "hol" || x.cls === "pers").length;
  let o = ""; for (const mm of ms) { const a = dayIndex(y, mm, 1), b = dayIndex(y, mm + 1, 1); let g = DAYNAMES.map(d => `<b>${d[0]}</b>`).join("") + "<span></span>".repeat(D.y0 > a + 6 - dowOf(a) && D.y0 < b ? 0 : dowOf(a));
    for (let i = D.y0 > a + 6 - dowOf(a) && D.y0 < b ? D.y0 - dowOf(D.y0) : a; i < b; i++) { if (i < D.y0) { g += "<span></span>"; continue; } const k = D.cls.get(i), cl = { p: "pto", e: "pre", h: "legal", l: "leave", o: "off", w: D.wk.has(i) ? "wrk" : D.fr.has(i) ? "part" : "" }[k], m = D.marks.get(i)?.m, t = what(i), d = dateOf(i);
      g += `<i class="yd ${cl}${(k === "p" || D.fr.has(i)) && D.over(i) ? " ov" : ""}${D.sel(i) ? " str" : ""}${m ? " mk " + m : ""}${isPast(i) ? " past" : ""}${i === TODAY_I ? " today" : ""}${i === YR.f ? " kf" : ""}${HLB && i >= HLB[0] && i <= HLB[1] ? " hl" : ""}${inSel(i) || (i === selDay && !SELD.size && GRP.size < 2 && !HLB) ? " msel" : ""}" data-i="${i}" data-n="${says(i)}" title="${esc(`${DAYNAMES[d.getDay()]}, ${monDay(i)}${t ? ": " + t : ""}`)}">${d.getDate()}</i>`; }
    o += `<section class="yrm" aria-label="${MNAMES[mm]} ${y}"><button type="button" class="yrmt" data-m="${mm}" title="Show ${MNAMES[mm]} on the calendar">${MNAMES[mm]}</button><div class="yrg">${g}</div></section>`; }
  c.innerHTML = o; }
const yrPick = i => { if (SELD.size) SELD.clear(); dayPick(i, !YS.has(yearOf(i))); if (pickable(i)) LASTI = i; yrSync(); };
// PTO-654: Ctrl, Shift and the right click act on Year's days as on the calendar's (every click there took PTO, or gave it back, until v2.2.g)
function yrClick(i, ev) { if (ev.altKey) return; if (SELMODE || (MACK ? ev.metaKey : ev.ctrlKey)) return ctrlPick(i, ev.shiftKey); if (ev.shiftKey && LASTI !== null) return shiftPick(i); yrPick(i); }
$("yr-c").addEventListener("mousedown", ev => { if (ev.shiftKey || ev.ctrlKey || ev.metaKey) ev.preventDefault(); });
$("yr-c").addEventListener("contextmenu", ev => { const b = ev.target.closest(".yd"); if (!b || !pickable(+b.dataset.i)) return; ev.preventDefault(); dsOpen(+b.dataset.i, b.getBoundingClientRect(), ev.pointerType === "touch"); });
// PTO-312 (Lief, chat 104): the calendar's zoom, - and + at the pane's upper right: Month, Months, Year (Month and Months in Basic); + is closer, - wider, each off at its end
// PTO-540 (Lief, chat 105): Month, 2 months, 3 months and Year (12), in Basic and Advanced, as the pane's width permits: three 418px months from 1,282px
// (.year's columns); 2 is always offered and shows one month across where two do not fit (Months on a phone, as before)
const czW = () => { const m = document.querySelector(".main"); return m.clientWidth - 12; };
const czSteps = () => ["1", "2", ...(czW() >= 1282 ? ["3"] : []), ...(SCN.on.size > 1 ? [] : ["y"])], czAt = () => { const s = czSteps(), sp = (TLON ? YR.want : YRON) ? "y" : MO.on ? "1" : MO.n === 3 && s.includes("3") ? "3" : "2", k = s.indexOf(sp); return k < 0 ? s.length - 1 : k; };
function czPaint() { const k = czAt(); $("cz-in").disabled = k <= 0; $("cz-out").disabled = k >= czSteps().length - 1; $("cz-out").title = SCN.on.size > 1 ? "More months at once. 12 months shows one Cal at a time" : "More months at once: Month, 2 months, 3 months, 12 months"; }
$("cz-in").addEventListener("click", () => { const k = czAt(); if (k > 0) setSpan(czSteps()[k - 1]); }); $("cz-out").addEventListener("click", () => { const k = czAt(), s = czSteps(); if (k < s.length - 1) setSpan(s[k + 1]); });
$("yr-yp").addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b || +b.dataset.y === YR.y) return; YR.y = +b.dataset.y; YR.f = null; yrDraw(); $("yr-yp").querySelector('[aria-pressed="true"]').focus(); });
$("yr-c").addEventListener("click", ev => { const d = ev.target.closest(".yd"); if (d) return yrClick(+d.dataset.i, ev); const t = ev.target.closest(".yrmt"); if (!t) return;
  const y = YR.y, i = Math.max(showI(), dayIndex(y, +t.dataset.m, 1)); setYr(false); selDay = i; requestAnimationFrame(() => see(CELLS.get(i)?.closest(".month"), { block: "start" })); });
$("yr-v").addEventListener("keydown", ev => { const st = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key], a = Math.max(floorI(), dayIndex(YR.y, 0, 1)), z = dayIndex(YR.y + 1, 0, 1) - 1;
  if (st) { ev.preventDefault(); YR.f = Math.min(z, Math.max(a, (YR.f ?? (TODAY_I >= a && TODAY_I <= z ? TODAY_I : a) - st) + st)); yrDraw(); $("yr-c").querySelector(".kf")?.scrollIntoView({ block: "nearest" }); }
  else if ((ev.key === "Enter" || ev.key === " ") && YR.f !== null) { ev.preventDefault(); yrPick(YR.f); } });
$("yr-v").addEventListener("blur", () => { if (YR.f !== null) { YR.f = null; $("yr-c").querySelector(".kf")?.classList.remove("kf"); } });
new ResizeObserver(() => { if (YRON) yrSync(); }).observe($("yr-v"));
const goPane0 = () => { if (NARROW.matches) goPane("cal"); };
// PTO-312 (Lief, chat 103): Month, the months in one column as a printed wall calendar, each as wide as lets a whole month fit the pane's height, its days 4:3;
// they scroll as Months does (body.mon1). Basic opens on it; the calendar's zoom (#calz) reaches it.
// PTO-660 (Lief, 12/30/2026): Basic opens on as many whole months as fit side by side in the pane, 3, 2 or 1, never 12 (two at most from PTO-547). MO.fit: it goes on following the pane's
// width, since a page can open narrow and be widened, until the zoom is used; the mode picked again fits again
function moSpan() { const mw = parseFloat(getComputedStyle($("year")).getPropertyValue("--mw")) || 418, n = Math.max(1, Math.min(3, Math.floor((czW() + 12) / (mw + 12)))), was = MO.on ? 1 : MO.n; MO.on = n === 1; if (n > 1) MO.n = n; return n !== was; }
// the month at the top of the pane stays there through a new fit; it is noted while the pane scrolls, since the new width has moved the months by the time it is known here
function moRefit() { const m = document.querySelector(".main"), k = m.scrollTop > 40 ? MO.top : null; if (!moSpan()) return; moPaint(); if (m.scrollTop <= 40) m.scrollTop = 0; else if (k?.isConnected) m.scrollTop += k.getBoundingClientRect().top - m.getBoundingClientRect().top - 8; }
document.querySelector(".main").addEventListener("scroll", ev => { const m = ev.target; if (!MO.fit || YRON || TLON || m.clientWidth !== MO.w) return; const t = m.getBoundingClientRect().top + 60; MO.top = [...$("year").querySelectorAll(".month")].find(e => e.getBoundingClientRect().bottom > t) || null; }, { passive: true });
function setSpan(v) { MO.fit = false; MO.on = v === "1"; if (v === "2" || v === "3") MO.n = +v; if (v === "y") return setYr(true); if (YRON) setYr(false); else { YR.want = false; paintVtog(); } }
function moPaint() { document.body.classList.toggle("mon1", moOn()); document.body.classList.toggle("mo2", !MO.on && MO.n === 2); if (moOn()) moFit(); }
// six weeks of 4:3 days, the month's title and the weekdays fit the pane: the month's width from the pane's height, the pane's width at most
function moFit() { capFit(); const m = document.querySelector(".main"), cs = getComputedStyle(m), h = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 104 - (NARROW.matches ? 0 : 38);   /* 38: the room around the month, not on a phone (chat 104) */
  $("year").style.setProperty("--mow", Math.max(320, Math.floor(h / 6 * 4 / 3 * 7 + 24 + 20)) + "px"); $("czw").style.setProperty("--mow", $("year").style.getPropertyValue("--mow")); }
new ResizeObserver(() => { if (MO.fit && !YRON && !TLON && czW() > 0) moRefit(); if (moOn()) moFit(); czPaint(); MO.w = document.querySelector(".main").clientWidth; }).observe(document.querySelector(".main"));
// PTO-539 (Lief, chat 105): a theme's caption under the month is cut, with an ellipsis, past about 25% more than the width of the heading "December 2027" (130%, so his
// example, Merian's "Convolvulus and Metamorphosis" at 125.2%, shows whole); themes.tsv's captions are short enough not to be cut
function capFit() { const t = document.querySelector("#year .month .mt"); if (!t) return; const c = t.cloneNode(false); c.innerHTML = `${MNAMES[11]} <span class="my">2027</span>`;
  c.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap"; t.parentNode.appendChild(c); const w = c.getBoundingClientRect().width; c.remove();
  if (w) $("year").style.setProperty("--capw", Math.round(w * 1.3) + "px"); }
$("vw-cal").addEventListener("click", () => { if (YR.want && SCN.on.size === 1) setYr(true); else setView(false); });   // Calendar comes back on the span last picked
$("vw-tl").addEventListener("click", () => setView(true));
// PTO-565 (Lief, chat 107): the zoom - + stand over the top-right month's title; that month (.zc) keeps its count clear of them
function czMark() { let b = null; for (const m of $("year").querySelectorAll(".month")) { const r = m.getBoundingClientRect(); if (!r.width) continue;
    if (!b || r.top < b.r.top - 2 || (Math.abs(r.top - b.r.top) <= 2 && r.right > b.r.right)) b = { m, r }; }
  for (const m of $("year").querySelectorAll(".month.zc")) if (!b || m !== b.m) m.classList.remove("zc"); if (b) b.m.classList.add("zc"); }
if (typeof ResizeObserver === "function") new ResizeObserver(() => czMark()).observe($("year"));
new MutationObserver(() => requestAnimationFrame(czMark)).observe($("year"), { childList: true, attributes: true, attributeFilter: ["hidden"], subtree: true });
{ const v = $("tl-view"), onBar = e => { const q = v.getBoundingClientRect(); return e.clientY > q.top + v.clientTop + v.clientHeight - TL_PB || e.clientX >= q.left + v.clientLeft + v.clientWidth; }, px = e => e.clientX - v.getBoundingClientRect().left; let pend = null, drag = null, pin = null;
  $("tl-names").addEventListener("click", ev => { const b = ev.target.closest("button[data-g]"); if (b) tlCard(b.dataset.g); });
  $("tl-in").addEventListener("click", () => tlStep(1)); $("tl-out").addEventListener("click", () => tlStep(-1));   // PTO-527 (Lief, chat 104): - and + only (Month, Quarter and Year pills until v2.1.g)
  v.addEventListener("scroll", () => { tlRead(); tlMoC(); }, { passive: true });
  // the wheel (and a trackpad's pinch) zooms at the pointer; sideways, or with Shift, it moves along the year
  // PTO-446 (Lief, chat 93): through a zoom the line keeps its date, though the year, which ends at the window's edges, may slide that day from under the mouse. TL.hold: the day, and where the mouse stood;
  // a scroll back in brings the day back under the mouse. The line follows the mouse again once it moves.
  v.addEventListener("wheel", ev => { if (ev.shiftKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) { TL.hold = null; if (ev.shiftKey && !ev.deltaX) { ev.preventDefault(); v.scrollLeft += ev.deltaY; } return; }
    ev.preventDefault(); pend = { k: (pend?.k || 1) * Math.exp(-ev.deltaY * (ev.deltaMode ? 32 : 1) * (ev.ctrlKey ? .01 : .0018)), x: px(ev) }; if (!TL.hold && !onBar(ev)) { TL.hold = { d: (v.scrollLeft + pend.x) / TL.P, x: ev.clientX, y: ev.clientY }; TL.r = Math.min(TL.y1 - 1, Math.max(TL.y0, TL.a + Math.floor(TL.hold.d))); } TL.mx = null; TL.swipe = false; if (!pend.q) { pend.q = 1; requestAnimationFrame(() => { const p = pend; pend = null; if (p && TLON) tlZoom(p.k, p.x, TL.hold ? Math.floor(TL.hold.d) + .5 : undefined); }); } }, { passive: false });   // PTO-552 (Lief, chat 106): the zoom holds the middle of the line's day under the pointer, where the line stands (the point under it until v2.1.n)
  // a mouse drags the year along, sideways only (PTO-599, Lief, chat 114); the line follows the mouse
  v.addEventListener("pointerdown", ev => { if (ev.pointerType !== "mouse" || ev.button || !v.classList.contains("pan") || onBar(ev)) return; drag = { x: ev.clientX, s: v.scrollLeft, y: ev.clientY }; v.setPointerCapture(ev.pointerId); });
  v.addEventListener("pointermove", ev => { if (ev.pointerType !== "mouse") return; if (tipKeep(ev)) return; if (TL.hold && Math.hypot(ev.clientX - TL.hold.x, ev.clientY - TL.hold.y) <= 3) return; TL.hold = null; TL.swipe = false; const bar = !drag && onBar(ev); v.classList.toggle("onbar", bar); if (bar) { TL.mx = null; return; } TL.mx = px(ev); if (drag && (drag.on || Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 4)) { drag.on = true; v.classList.add("grab"); v.scrollLeft = drag.s - (ev.clientX - drag.x); } tlRead(); });
  let slid = false; const up = () => { slid = !!(drag && drag.on); drag = null; v.classList.remove("grab"); }; v.addEventListener("pointerup", up); v.addEventListener("pointercancel", up); v.addEventListener("pointerleave", () => { TL.mx = null; TL.hold = null; v.classList.remove("onbar"); });
  // two fingers zoom; one swipes (the browser's own scroll); a tap puts the line on a day
  const gap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), mid = e => (e.touches[0].clientX + e.touches[1].clientX) / 2 - v.getBoundingClientRect().left;
  v.addEventListener("touchstart", ev => { TL.mx = null; TL.swipe = true; if (ev.touches.length === 2) { ev.preventDefault(); pin = { d: gap(ev) }; } }, { passive: false });
  v.addEventListener("touchmove", ev => { if (!pin || ev.touches.length !== 2) return; ev.preventDefault(); const d = gap(ev), x = mid(ev); if (Math.abs(d / pin.d - 1) < .015) return; const k = d / pin.d; pin.d = d; tlZoom(k, x); }, { passive: false });
  v.addEventListener("touchend", ev => { if (ev.touches.length < 2) pin = null; }); v.addEventListener("gesturestart", ev => ev.preventDefault());
  // a click takes the day under the line; a tap puts the line on a day, and a tap on the line takes that day. Not after a drag, nor on the months, a plan's line of figures or the bars.
  v.addEventListener("click", ev => { const was = slid, nm = ev.target.closest?.("button.nm"), el = nm || document.elementFromPoint(ev.clientX, ev.clientY), se = el?.closest("section[data-k]"); slid = false; if (was || !el) return;
    if (el.closest("button.nm")) return scnShow(+se.dataset.k); if (onBar(ev) || !se || el.closest(".tlp")) { if (se || onBar(ev) || TL.Ds.length > 1 || el.closest(".tlmh")) return; }
    if (ev.pointerType === "touch") { TL.swipe = false; const x = v.scrollLeft + px(ev); TL.r = Math.min(TL.y1 - 1, Math.max(TL.y0, TL.a + Math.floor(x / TL.P))); tlRead(); }   // PTO-557 (Lief, chat 106): a tap takes the day tapped (a first tap only moved the line there until v2.1.p)
    if (ev.altKey) return;   // PTO-212 (Lief, chat 102): Alt does nothing; Shift and Ctrl (Cmd on a Mac) act on the Timeline's day as on the calendar's
    const mk = MACK ? ev.metaKey : ev.ctrlKey, k = se ? +se.dataset.k : SCN.cur;
    if (TL.r !== null && pickable(TL.r) && (mk || (ev.shiftKey && LASTI !== null))) { if (k !== SCN.cur) { scnKeep(); scnGo(k); } return mk ? ctrlPick(TL.r, ev.shiftKey) : shiftPick(TL.r); }
    if (SELD.size) SELD.clear(); tlPick(se ? +se.dataset.k : undefined); if (TL.r !== null && pickable(TL.r)) LASTI = TL.r; });
  v.addEventListener("mousedown", ev => { if (ev.shiftKey || ev.ctrlKey || ev.metaKey) ev.preventDefault(); });
  // PTO-212 (Lief, chat 102): a right click (a press and hold on a phone) on a day of the Timeline opens Day Status there, the line put on that day
  v.addEventListener("contextmenu", ev => { if (onBar(ev)) return; const i = Math.min(TL.y1 - 1, Math.max(TL.y0, TL.a + Math.floor((v.scrollLeft + px(ev)) / TL.P))); if (!pickable(i)) return;
    ev.preventDefault(); const k = +(ev.target.closest?.("section[data-k]")?.dataset.k ?? SCN.cur); if (k !== SCN.cur) { scnKeep(); scnGo(k); } TL.r = i; tlRead(); dsOpen(i, { left: ev.clientX, right: ev.clientX, top: ev.clientY, bottom: ev.clientY }, ev.pointerType === "touch" || TL.swipe); });
  v.addEventListener("keydown", ev => { const k = ev.key; if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if (k === "+" || k === "=") { ev.preventDefault(); return tlStep(1); } if (k === "-") { ev.preventDefault(); return tlStep(-1); } if (k === "Enter" || k === " ") { if (ev.target !== v) return; ev.preventDefault(); return TL.Ds.length > 1 ? undefined : tlPick(); }
    const st = { ArrowRight: 1, ArrowLeft: -1, PageDown: 30, PageUp: -30, Home: -999, End: 999 }[k]; if (!st) return; ev.preventDefault(); TL.mx = null; TL.swipe = false; TL.r = Math.min(TL.y1 - 1, Math.max(TL.y0, TL.r + st)); const x = TL.X(TL.r); if (x < v.scrollLeft + 24 || x > v.scrollLeft + v.clientWidth - 24) tlTo(TL.r); tlRead(); });
  let was = ""; new ResizeObserver(() => { const k = v.clientWidth + "x" + v.clientHeight; if (k === was) return; was = k; if (TLON && TL.y !== null && v.clientWidth) tlSync(); }).observe(v); }   // the window, the left pane's edge, its handle
$("title-a").addEventListener("click", ev => { ev.preventDefault(); location.reload(); });   // PTO-401 (Lief, chat 87): reload where the page is served
$("about-ver").textContent = BUILD;   // PTO-369 (Lief, chat 79): the version; PTO-561 (chat 107): beside About in the menu, as the theme beside Theme (in the About pane until v2.1.q)   // PTO-320: opens on PTO Request Details
let REQ_FROM = null;
// PTO-543 (Lief, chat 110): the sheet for the browser's print: the calendar to the paper's edges (landscape at 2 and 3 Months), the texts inside half an inch
const prnPage = k => { let e = $("prn-page"); if (!e) { e = document.createElement("style"); e.id = "prn-page"; document.head.appendChild(e); } const land = k === "cal" && prnLand(PRN.span);
  e.textContent = k === "me" ? "@page { size: letter portrait; margin: 0; } body.printreq { --prn-h: 10.95in; }" : k === "cal" ? `@page { size: letter ${land ? "landscape" : "portrait"}; margin: 0; } body.printreq { --prn-h: ${land ? "8.45in" : "10.95in"}; }` : "@page { size: letter; margin: 0.5in; }"; };
const printOff = () => { document.body.classList.remove("printreq"); delete document.body.dataset.ps; $("prn-page")?.remove(); };
$("reqwin").addEventListener("close", () => { printOff(); const f = REQ_FROM; REQ_FROM = null; if (f && f.isConnected && f.offsetParent !== null) f.focus(); else $("menu-b").focus(); });
const closeReq = () => { const w = $("reqwin"); if (w.close) w.close(); else w.removeAttribute("open"); };
$("reqwin-x").addEventListener("click", closeReq);
$("reqwin").addEventListener("click", ev => { if (ev.target === $("reqwin")) closeReq(); });   // a click on the backdrop
for (const k of Object.keys(SECT)) {
  for (const id of [`req-copy-${k}`, `req-print-${k}`, `req-save-${k}`, `req-share-${k}`]) $(id)?.addEventListener("click", ev => { if (ev.detail) ev.currentTarget.blur(); }, true);   // a pointer click leaves no focus ring behind
  if (k === "hr") $(`req-copy-${k}`).addEventListener("click", () => {   // PTO-587 (Lief, chat 111): Copy on the HR Request only
    const txt = SECT[k].lines().join("\n"), name = "The HR request";
    const fallback = () => { const r = document.createRange(); r.selectNodeContents($(`req-${k}`)); const g = getSelection(); g.removeAllRanges(); g.addRange(r); reqMsg(`${name} is selected. Press Ctrl+C (or Cmd+C) to copy.`); };
    try { navigator.clipboard.writeText(txt).then(() => reqMsg(`${name} is copied.`), fallback); } catch (e) { fallback(); }
  });
  $(`req-print-${k}`).addEventListener("click", async () => {
    // PTO-329 (Lief, chat 76): the print-only class leaves on afterprint, so a browser whose print() returns at once (iOS Safari)
    // still prints the one text; it left 400 ms after the call until v0.8.72. Where no dialog opens (the Claude viewer) the PDF is built.
    const b = $(`req-print-${k}`); let fired = false; const mark = () => { fired = true; };
    window.addEventListener("beforeprint", mark, { once: true }); window.addEventListener("afterprint", printOff, { once: true });
    document.body.classList.add("printreq"); document.body.dataset.ps = k; prnPage(k);
    try { window.print(); } catch (e) {}
    await new Promise(r => setTimeout(r, 400));
    window.removeEventListener("beforeprint", mark);
    if (fired) return;
    window.removeEventListener("afterprint", printOff); printOff();
    b.disabled = true; b.textContent = k === "me" ? GENSAY : "Preparing…"; await painted(); await printPdf(k); b.disabled = false; b.textContent = "Print";
  });
}
// backing out: Escape, or a click anywhere else
document.addEventListener("keydown", ev => { if (ev.key === "Escape") disarmMand(); });
let dl = null;
// The Claude viewer needs its downloads capability; on the open web a Blob + <a download> does the same job.
(async () => { try { dl = await window.claude?.use?.("downloads"); } catch (e) { dl = null; } renderSum(); })();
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
  catch (e) { toast("Download isn't available here. Use Copy."); }
}
// Print: the viewer blocks the print dialog, so build a PDF the viewer can save and print.
// PTO-329: jsPDF's built-in Helvetica holds Latin-1 only, so a letter outside it is written as its base letter (Jāņi reads Jani)
// or left out, and never as other characters.
const latin1 = t => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...")
  .replace(/[^\x00-\xff]/g, c => c.normalize("NFKD").replace(/[^\x20-\x7e]/g, "")).replace(/(\S) {2,}(?=\S)/g, "$1 ");
let jspdf = null;
function loadPdfLib() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return jspdf || (jspdf = new Promise((ok, no) => { const s = document.createElement("script"), src = document.getElementById("lib-jspdf").dataset.src;
    const done = () => { if (window.jspdf) ok(window.jspdf); else { jspdf = null; no(); } };
    if (src) { s.src = src; s.onload = done; s.onerror = () => { jspdf = null; no(); }; document.head.appendChild(s); return; }   // PTO-330: on ptomaxxer.com a file of the same host
    s.textContent = document.getElementById("lib-jspdf").textContent; document.head.appendChild(s); done(); }));   // PTO-032: the library is in the page
}
async function printPdf(k) {
  try {
    if (k === "cal") {   // PTO-047: one picture a page; PTO-543: the pages of PRN.span (calPdf), each the whole sheet
      const d = await calPdf(); if (!d) { reqMsg(noBreaks()); return; }
      await offer(`${SECT[k].file}-${shownYears().join("-")}${PRN.span === 12 ? "" : "-" + PRN.span + "mo"}.pdf`, d, "The print dialog isn't available here, so a PDF was saved. Open it to print.");
      return; }
    if (k === "me") { const d = await docPdf(); if (!d) return;   // PTO-150: the Detailed Plan's pages
      await offer(`${SECT[k].file}-${shownYears().join("-")}.pdf`, d, "The print dialog isn't available here, so a PDF was saved. Open it to print."); return; }
    const { jsPDF } = await loadPdfLib(), doc = new jsPDF({ unit: "pt", format: "letter" }); let y = 48;
    doc.setFontSize(11);
    for (const l of [SECT[k].head, "", ...SECT[k].lines()]) {
      if (y > 756) { doc.addPage(); y = 48; }
      doc.setFont("helvetica", l === SECT[k].head ? "bold" : "normal");
      for (const w of l ? doc.splitTextToSize(latin1(l), 540) : [""]) { if (y > 756) { doc.addPage(); y = 48; } if (w) doc.text(w, 36, y); y += w ? 16 : 10; }   // PTO-245: a long line wraps inside the margins; PTO-543 (chat 110): half an inch (an inch until v2.1.27)
    }
    await offer(`${SECT[k].file}-${[...YF.sug].sort().join("-")}.pdf`, doc.output("arraybuffer"), "The print dialog isn't available here, so a PDF was saved. Open it to print.");
  } catch (e) { reqMsg("Couldn't print here. Use Copy."); }
}
// PTO-113 (Lief, chat 66): Export writes the breaks shown as all-day events, in the three formats calendars import most:
// iCalendar (.ics: Apple, Outlook, Google and most others) and the CSV columns Google Calendar reads (PTO-345, chat 73: the Outlook
// CSV dropped; only classic Outlook imported it, and every Outlook takes the .ics). The CSV is plain ASCII, as the request texts are.
const ymd = i => { const d = dateOf(i); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`; };
const mdy = i => { const d = dateOf(i); return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`; };
const ascii = t => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u00b7/g, "-").replace(/\u2026/g, "...").normalize("NFKD").replace(/[^\x20-\x7e\n]/g, "");
function calEvents() { return [...PART.keys()].filter(i => !PTO.has(i) && inShown(i)).map(i => { const h = hrTxt(PART.get(i).h); return { t: `PTO, ${h}`, a: i, b: i, d: `${h} of PTO`, c: `${h} of PTO`, part: true }; }).concat(shownBreaks().map(x => { const n = x.b - x.a + 1;
  const s = `${plural(x.p.length, "PTO day")} -> ${plural(n, "day")} off (${boost((x.b - x.a + 1), x.p.length)} boost)`, ds = x.p.slice().sort((p, q) => p - q).map(fullDay);
  return { t: brkTitle(x), a: x.a, b: x.b, d: [s, "PTO days:", ...ds].join("\n"), c: ascii(`${s}. PTO days: ${ds.join("; ")}`) }; })).sort((p, q) => p.a - q.a); }   // c: one line for the CSVs
function calFile(kind) { const f = calMake(kind); if (!f) { toast(`No breaks in ${[...YF.sug].sort().join(" and ")} to export.`); return; } offer(f.name, f.data, f.done, f.type); }
function calMake(kind) {   // the file, or null where no break is shown; Share takes it too (PTO-036)
  const ev = calEvents(), yrs = [...YF.sug].sort().join("-"); if (!ev.length) return null;
  // PTO-489: a cell that starts with =, +, -, @, a tab or a return is read by Excel and Sheets as a formula; a ' first keeps it text
  const csv = rows => rows.map(r => r.map(v => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v)).map(v => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v).join(",")).join("\r\n") + "\r\n";
  let name, data, type = "text/csv";
  if (kind === "ics") {
    const esc = t => t.replace(/\r/g, "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const enc = new TextEncoder(), fold = l => { const o = []; let cur = "", n = 0;   // PTO-337: 75 octets a line (RFC 5545), counted in UTF-8 and never inside a character; 74 characters until v0.8.72
      for (const ch of l) { const b = enc.encode(ch).length; if (n + b > 75) { o.push(cur); cur = " "; n = 1; } cur += ch; n += b; }
      o.push(cur); return o.join("\r\n"); };
    const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PTO Maxxer//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    for (const e of ev) L.push("BEGIN:VEVENT", `UID:${ymd(e.a)}-${ymd(e.b)}@pto-maxxer`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${ymd(e.a)}`, `DTEND;VALUE=DATE:${ymd(e.b + 1)}`,
      `SUMMARY:${esc(e.t)}`, `DESCRIPTION:${esc(e.d)}`, e.part ? "TRANSP:TRANSPARENT" : "TRANSP:OPAQUE", `X-MICROSOFT-CDO-BUSYSTATUS:${e.part ? "FREE" : "OOF"}`, "END:VEVENT");   // PTO-050: a part day is an entry of its own and does not block the whole day
    L.push("END:VCALENDAR"); name = `PTO Maxxer breaks ${yrs}.ics`; data = L.map(fold).join("\r\n") + "\r\n"; type = "text/calendar";
  } else {   // Google: an all-day event's End Date is its last day
    name = `PTO Maxxer breaks ${yrs} Google.csv`;
    data = csv([["Subject", "Start Date", "Start Time", "End Date", "End Time", "All Day Event", "Description", "Private"],
      ...ev.map(e => [ascii(e.t), mdy(e.a), "", mdy(e.b), "", "True", e.c, "True"])]);
  }
  return { name, type, data: new TextEncoder().encode(data).buffer, done: `Saved ${name}: ${[plural(ev.filter(e => !e.part).length, "break"), ev.some(e => e.part) ? plural(ev.filter(e => e.part).length, "part day") : ""].filter(Boolean).join(" and ")}.` };
}
for (const [id, k] of [["cal-ics", "ics"], ["cal-gcsv", "gcsv"]]) $(id).addEventListener("click", () => calFile(k));
// PTO-047 (Lief, chat 83): the plan as a picture, Print > Calendar. The breaks the summary covers (YF.sug, invariant 18), twelve
// months a year, 3 across and 4 down, in the calendar's marks (PTO ink fill, holiday blue, hatched day off, the green break stripe),
// the figures and the breaks under them. Drawn light, a page to print. One picture a year in the window and on paper; Save and Share
// take every year shown in one. Drawn in the browser; it leaves only as the file saved or the share the user picks.
// PTO-543 (Lief, chats 106 and 109): Print is a submenu; the calendar prints at Month, 2 Months, 3 Months or 12 Months (PRN.span), a page each, the
// months of a page in one column at the page's width; with a theme shown, its picture behind the days, drawn in the theme's colors as on screen.
// A page of fewer than 12 months carries its own breaks and no year figures (invariant 18). PTO-583 (Lief, chat 111): no Artwork toggle; the print is the page's look when printed (Default dark prints dark).
const PRN = { span: 12 }, SPAN_LBL = { 1: "Month", 2: "2 Months", 3: "3 Months", 12: "12 Months" }, prnLand = n => n === 2 || n === 3;   // PTO-543 (chat 110): 2 and 3 Months print landscape
const ARTIMG = {};
function artImage(port = false) { const f = ART.t && (port ? ART.t.pimg : ART.t.img); if (!artOn() || !f) return Promise.resolve(null); const src = THEME_DIR + f;   // the faded picture the pane shows, loaded once
  if (ARTIMG[src]) return ARTIMG[src];   // PTO-579 (Lief, chat 112): and the portrait picture, for a page taller than wide
  return ARTIMG[src] = new Promise(ok => { const im = new Image(); im.onerror = () => ok(null);
    im.onload = () => { try { const t = document.createElement("canvas").getContext("2d"); t.drawImage(im, 0, 0, 1, 1); t.getImageData(0, 0, 1, 1); ok(im); } catch (e) { ok(null); } };   // a picture the browser will not let the page read back is left out
    im.src = src; }); }
// PTO-692: the plan picture (planCanvas) and the PDF (docPages) read the page's tokens and make the hatching of a day off the same way, once
const tokensOf = names => { const cs = getComputedStyle(document.body); return Object.fromEntries(names.map(n => [n, cs.getPropertyValue(n).trim()])); };
function hatchOf(g, fill, line) { const t = document.createElement("canvas"); t.width = t.height = 7; const h = t.getContext("2d"); h.fillStyle = fill; h.fillRect(0, 0, 7, 7); h.strokeStyle = line; h.lineWidth = 2;
  for (const q of [-7, 0, 7]) { h.beginPath(); h.moveTo(q, 0); h.lineTo(q + 7, 7); h.stroke(); } return g.createPattern(t, "repeat"); }
function planCanvas(ys, o = {}) {
  const span = o.span || 12, m0 = span === 12 ? 0 : o.m0 || 0, ms = Array.from({ length: span }, (_, k) => m0 + k), yr0 = ys[0];
  const pa = dayIndex(yr0, m0, 1), pb = dayIndex(yr0, m0 + span - 1, new Date(yr0, m0 + span, 0).getDate());   // a page of fewer than 12 months: its first and last day
  const yrBl = shownBreaks().filter(x => ys.includes(dateOf(x.a).getFullYear())); if (!yrBl.length) return null;
  const bl = span === 12 ? yrBl : shownBreaks().filter(x => x.b >= pa && x.a <= pb), img = o.img || null;
  const tok = tokensOf(["--f-display", "--f-body", "--f-data", "--surface", "--paper", "--ink", "--muted", "--line", "--off", "--off-hatch", "--pto", "--pto-ink", "--c-legal", "--legal-ink", "--pre", "--leave", "--streak", "--a-day", "--a-hol", "--a-pto", "--a-off", "--a-hatch"]);   // PTO-543, PTO-583: the page's own tokens, in its mode (light tokens where no picture showed, through v2.1.29)
  const v = n => tok[n], FD = v("--f-display") || "sans-serif", FB = v("--f-body") || "sans-serif", FM = v("--f-data") || "monospace";
  // PTO-543 (Lief, chat 110): every page fills its sheet: Month and 12 Months portrait, 2 and 3 Months landscape with the months side by side; no title or address on the page
  const big = span < 12, land = prnLand(span), W = land ? 1600 : 1200, P = 28, G = 40, CW = { 1: 156, 2: 104, 3: 68, 12: 48 }[span], MT = big ? 34 : 28, MD = big ? 26 : 22, MW = CW * 7, X0 = (W - (big ? span * MW + (span - 1) * G : 3 * MW + 2 * G)) / 2;
  const brk = new Map(); for (const x of bl) for (let k = x.a; k <= x.b; k++) brk.set(k, x);
  const inYs = i => ys.includes(dateOf(i).getFullYear()), onPg = i => big ? i >= pa && i <= pb : inYs(i);
  const nPto = nd(ptoDays().filter(i => inShown(i) && inYs(i)).reduce((n, i) => n + dayFrac(i), 0)), offDays = offIn(shownBreaks(), i => inShown(i) && !outR(i) && inYs(i));   // the page's own dates, as its PTO
  const md = i => { const d = dateOf(i); return `${MNAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}`; };
  const rows = Math.ceil(bl.length / 2), listH = bl.length ? 12 + 40 + rows * 46 : 0;
  const asp = land ? 11 / 8.5 : 8.5 / 11, CH = big ? Math.max({ 1: 170, 2: 96, 3: 84 }[span], Math.min(Math.round(1.3 * CW), Math.floor((W / asp - (P + 106) - 24 - listH - P - MT - MD) / 6))) : 36, MH = MT + MD + 6 * CH;   // below 12 the days grow down the sheet, to 1.3 times their width
  const H = big ? P + 40 + 30 + 28 + 8 + MH + 24 + listH + P : P + 40 + 34 + 30 + 28 + ys.length * (8 + 34 + 4 * MH + 3 * G) + listH + P;
  // the sheet's shape (Letter): the page is widened or lengthened to it, the drawing centered on it, the paper and the picture to its edges
  const WC = Math.max(W, Math.ceil(H * asp)), HC = Math.max(H, Math.ceil(W / asp)), ox = (WC - W) / 2, oy = (HC - H) / 2;
  const S2 = 2, c = document.createElement("canvas"); c.width = WC * S2; c.height = HC * S2;
  const g = c.getContext("2d"); g.scale(S2, S2); g.textBaseline = "alphabetic";
  const nc = (() => { const q = document.createElement("canvas").getContext("2d"); return col => { q.fillStyle = "#000"; try { q.fillStyle = col; } catch (e) {} return q.fillStyle; }; })();
  const rgb = col => { col = nc(col); if (col[0] === "#") return [1, 3, 5].map(k => parseInt(col.slice(k, k + 2), 16)); return (col.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); };
  const mix = (a, b, p) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((q, k) => Math.round(q * p + B[k] * (1 - p))).join(",")})`; };   // .day.pre and .day.leave's color-mix
  const pct = (n, d) => { const m = /([\d.]+)%/.exec(v(n) || ""); return m ? m[1] / 100 : d; };
  const A = img ? { day: pct("--a-day", .12), hol: pct("--a-hol", .8), pto: pct("--a-pto", .84), off: pct("--a-off", .55), hatch: pct("--a-hatch", .75), mk: .84 } : null;   // the screen's body.art mixes
  const fade = (col, a) => A ? `rgba(${rgb(col).join(",")},${a})` : col;
  const hatch = hatchOf(g, fade(v("--off"), A?.off), fade(v("--off-hatch"), A?.hatch));
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const txt = (t, x, y, font, col, al = "left") => { g.font = font; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y); };
  function swatch(k, sx, sy, w, h, cell = false) {
    const fl = col => cell ? fade(col, k === "work" || k === "wrk" ? A?.day : k === "pto" ? A?.pto : k === "legal" ? A?.hol : A?.mk) : col;
    if (k === "str") { g.fillStyle = v("--surface"); rr(sx, sy, w, h, 4); g.fill(); g.strokeStyle = v("--line"); g.lineWidth = 1; g.stroke(); g.fillStyle = v("--streak"); rr(sx, sy + h - 4, w, 4, [0, 0, 4, 4]); g.fill(); return; }
    g.fillStyle = k === "off" ? hatch : fl({ pto: v("--pto"), part: mix(v("--pto"), v("--surface"), .16), legal: v("--c-legal"), pre: mix(v("--pre"), v("--surface"), .38), leave: mix(v("--leave"), v("--surface"), .3), work: v("--surface"), wrk: v("--surface") }[k]); rr(sx, sy, w, h, 4); g.fill();
    g.strokeStyle = { pto: v("--pto"), part: v("--pto"), legal: v("--c-legal"), off: v("--off-hatch"), pre: v("--pre"), leave: v("--leave"), wrk: v("--leave"), work: v("--line") }[k]; if (k === "wrk") g.setLineDash([4, 3]);
    g.lineWidth = k === "pre" || k === "leave" || k === "wrk" || k === "part" ? 2 : 1; rr(sx + .5, sy + .5, w - 1, h - 1, 4); g.stroke(); g.setLineDash([]);
  }
  g.fillStyle = img ? v("--paper") || v("--surface") : v("--surface"); g.fillRect(0, 0, WC, HC);
  const port = img && o.pimg && HC > WC, pic = port ? o.pimg : img;   // PTO-579: a page taller than wide takes the portrait picture, when the theme has one
  if (img) { const pos = ((port ? ART.t?.pposition : ART.t?.position) || "center").split(/\s+/), at = (t, d) => t === "left" || t === "top" ? 0 : t === "right" || t === "bottom" ? 1 : /%$/.test(t || "") ? parseFloat(t) / 100 : d;   // cover, at the theme's position
    const s = Math.max(WC / pic.naturalWidth, HC / pic.naturalHeight), dw = pic.naturalWidth * s, dh = pic.naturalHeight * s;
    g.drawImage(pic, (WC - dw) * at(pos[0], .5), (HC - dh) * at(pos[1], .5), dw, dh); }
  g.translate(ox, oy);
  const band = (y0, y1) => { if (!img) return; if (y0 <= 0) y0 = -oy; if (y1 >= H) y1 = HC - oy; g.fillStyle = fade(v("--paper") || v("--surface"), .82); g.fillRect(-ox, y0, WC, y1 - y0); };   // the heading and the breaks on the theme's paper, to be read over the picture, edge to edge
  const pgName = big ? (span === 1 ? `${MNAMES[m0]} ${yr0}` : `${MNAMES[m0]} – ${MNAMES[m0 + span - 1]} ${yr0}`) : `${ys.join(" and ")} PTO Calendar`;
  const lg = [["pto", "PTO"], ["legal", "Holiday"], ["off", "Day Off"]];
  if ([...PART.keys()].some(i => !PTO.has(i) && inShown(i) && onPg(i))) lg.splice(1, 0, ["part", "Part-Day PTO"]);
  if ([...PRE].some(i => inShown(i) && onPg(i))) lg.push(["pre", "Pre-approved PTO"]); if ([...MAND.keys()].some(i => inShown(i) && onPg(i))) lg.push(["leave", "Blackout, Off Work"]); if ([...WRK.keys()].some(i => wrkAt(i) && inShown(i) && onPg(i))) lg.push(["wrk", "Blackout, At Work"]); lg.push(["str", "Break"]);
  band(0, P + 40 + (big ? 0 : 34) + 30 + 14);
  let y = P + 30;
  txt(pgName, P, y, `700 30px ${FD}`, v("--ink")); if (calNamed()) txt(scnName(SCN.cur), W - P, y, `600 18px ${FB}`, v("--muted"), "right");   // PTO-543 (chat 110): the page's months and the plan's name; PTO Maxxer and ptomaxxer.com left the page
  y += 40;
  if (!big) { const stats = [[nPto, nPto === 1 ? "PTO day used" : "PTO days used"], [offDays, offDays === 1 ? "day off" : "days off"], [bl.length, bl.length === 1 ? "break" : "breaks"], [boost(offDays, nPto), "boost"]];
    let x = P; for (const [n, l] of stats) { txt(String(n), x, y, `700 24px ${FB}`, v("--ink")); x += g.measureText(String(n)).width + 8; txt(l, x, y, `500 15px ${FB}`, v("--muted")); x += g.measureText(l).width + 28; }
    y += 30; }
  let x = P; for (const [k, l] of lg) { swatch(k, x, y - 13, 18, 16); txt(l, x + 26, y, `500 13px ${FB}`, v("--muted")); x += 26 + g.measureText(l).width + 24; }
  y += 28;
  const fN = big ? { 1: 20, 2: 16, 3: 14 }[span] : 12, fH = { 1: 13, 2: 11 }[span];   // the day's figure; a holiday's name in the cell at Month and 2 Months
  const month = (yr, m, mx, my) => {
    txt(MNAMES[m], mx + 1, my + (big ? 24 : 19), `700 ${big ? 22 : 17}px ${FD}`, v("--ink"));
    DAYNAMES.forEach((d, k) => txt(big ? d.slice(0, 3) : d[0], mx + k * CW + CW / 2, my + MT + MD - 6, `600 12px ${FM}`, v("--muted"), "center"));
    const first = dayIndex(yr, m, 1), n = new Date(yr, m + 1, 0).getDate(), lead = dowOf(first);
    for (let d = 0; d < n; d++) {
      const i = first + d, col = (lead + d) % 7, row = Math.floor((lead + d) / 7), cx = mx + col * CW, cy = my + MT + MD + row * CH, w = CW - 4, h = CH - 4;
      const k = PTO.has(i) ? "pto" : PART.has(i) ? "part" : PRE.has(i) ? "pre" : holAt(i) ? "legal" : MAND.has(i) ? "leave" : dayOff(i) ? "off" : wrkAt(i) ? "wrk" : "work";
      swatch(k, cx, cy, w, h, true);
      const ink = k === "pto" ? v("--pto-ink") : k === "legal" ? v("--legal-ink") : k === "off" ? v("--muted") : v("--ink");
      txt(String(d + 1), cx + (big ? 8 : 5), cy + fN + (big ? 6 : 2), `${k === "pto" || k === "legal" ? 700 : 500} ${fN}px ${FM}`, ink); if (k === "part") txt(`${nd(PART.get(i).h)}h`, cx + w - 4, cy + (big ? fN + 6 : 26), `600 ${big ? 12 : 10}px ${FM}`, ink, "right");
      const hol = fH && holAt(i); if (hol) { g.font = `600 ${fH}px ${FB}`; let t = occName(hol.name || hol.n || ""); while (t.length > 2 && g.measureText(t).width > w - 14) t = t.slice(0, -2) + "…"; txt(t, cx + 8, cy + h - 12, `600 ${fH}px ${FB}`, ink); }
      if (brk.has(i)) { const on = brk.get(i) === brk.get(i + 1) && col < 6 && d + 1 < n, sh = big ? 6 : 5; g.fillStyle = v("--streak"); rr(cx, cy + h - sh, on ? CW : w, sh, on ? [0, 0, 0, 4] : [0, 0, 4, 4]); g.fill(); }
    } };
  if (big) { y += 8; ms.forEach((m, k) => month(yr0, m, X0 + k * (MW + G), y)); y += MH + 24; }   // side by side
  else for (const yr of ys) {
    y += 8; g.fillStyle = v("--line"); g.fillRect(P, y, W - 2 * P, 1); txt(String(yr), W / 2, y + 26, `600 15px ${FM}`, v("--ink"), "center"); y += 34;
    for (let m = 0; m < 12; m++) month(yr, m, X0 + (m % 3) * (MW + G), y + Math.floor(m / 3) * (MH + G));
    y += 4 * MH + 3 * G;
  }
  band(y, H);
  if (bl.length) { y += 12; txt("Breaks", P, y + 18, `700 18px ${FD}`, v("--ink")); y += 40; }
  const LW = (W - 2 * P - G) / 2;
  bl.forEach((xb, k) => { const lx = P + (k >= rows ? LW + G : 0), ly = y + (k % rows) * 46, nOff = xb.b - xb.a + 1;   // down the left column, then the right
    g.fillStyle = v("--streak"); g.fillRect(lx, ly + 2, 4, 36);
    g.font = `700 15px ${FB}`; let t = brkTitle(xb); while (t.length > 4 && g.measureText(t).width > LW - 16) t = t.slice(0, -2) + "…";
    txt(t, lx + 14, ly + 17, `700 15px ${FB}`, v("--ink"));
    txt(`${md(xb.a)} – ${md(xb.b)} · ${plural(xb.p.length, "PTO day")} · ${plural(nOff, "day")} off`, lx + 14, ly + 36, `500 13px ${FB}`, v("--muted")); });
  return c;
}
const shownYears = () => YEARS.filter(y => YF.sug.has(y));
// PTO-543: the pages PRN asks for: a year with breaks prints all its months, PRN.span to a page
const printPages = () => shownYears().filter(yr => shownBreaks().some(x => dateOf(x.a).getFullYear() === yr))
  .flatMap(yr => PRN.span === 12 ? [{ ys: [yr] }] : Array.from({ length: 12 / PRN.span }, (_, k) => ({ ys: [yr], span: PRN.span, m0: k * PRN.span })));
async function planImage(ys = shownYears(), o = {}) { try { await document.fonts.ready; } catch (e) {}
  const c = planCanvas(ys, { ...o, img: await artImage(), pimg: await artImage(true) }); return c ? new Promise(ok => c.toBlob(b => ok(b), "image/png")) : null; }
const calStem = () => `PTO Maxxer ${calNamed() ? scnName(SCN.cur) + " " : ""}${shownYears().join("-")}${PRN.span === 12 ? "" : " " + SPAN_LBL[PRN.span]}`.replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/ {2,}/g, " ");
const imgName = () => calStem() + ".png";
const noBreaks = () => `No breaks in ${shownYears().join(" and ")} to show.`;
// PTO-543: every page of the span, one to a sheet of Letter, to its edges (the Print button's PDF, and Save and Share below 12 months)
async function calPdf() { const land = prnLand(PRN.span), PW = land ? 792 : 612, PH = land ? 612 : 792, { jsPDF } = await loadPdfLib(), doc = new jsPDF({ unit: "pt", format: "letter", orientation: land ? "landscape" : "portrait" }); try { await document.fonts.ready; } catch (e) {}
  const img = await artImage(), pimg = await artImage(true), cs = printPages().map(p => planCanvas(p.ys, { ...p, img, pimg })).filter(Boolean); if (!cs.length) return null;
  cs.forEach((c, n) => { if (n) doc.addPage("letter", land ? "landscape" : "portrait"); const f = Math.min(PW / c.width, PH / c.height), w = c.width * f, h = c.height * f; doc.addImage(img ? c.toDataURL("image/jpeg", .82) : c, img ? "JPEG" : "PNG", (PW - w) / 2, (PH - h) / 2, w, h, undefined, "FAST"); });   // PTO-543 (chat 110): the whole sheet, no margin   // a page with the picture as JPEG, without it a deflated PNG (24.6 MB the year page uncompressed until v2.1.x)
  return doc.output("arraybuffer"); }
// The window's pictures, one a page; redrawn each time the window opens on Calendar.
async function fillCal() { const box = $("req-cal"), tk = fillCal.n = (fillCal.n || 0) + 1;   // a newer opening wins over one still drawing
  for (const im of box.querySelectorAll("img")) URL.revokeObjectURL(im.src); box.textContent = "";
  $("req-cal-h").textContent = `Calendar: ${SPAN_LBL[PRN.span]}`;
  $("req-save-cal").title = PRN.span === 12 ? "Save the picture as a PNG file" : "Save the pages as a PDF file";
  try { await document.fonts.ready; } catch (e) {} if (tk !== fillCal.n) return;
  const pg = printPages(), any = pg.length > 0;
  for (const id of ["req-save-cal", "req-share-cal", "req-print-cal"]) $(id).disabled = !any;
  if (!any) { const q = document.createElement("pre"); q.textContent = noBreaks(); box.append(q); return; }
  for (const p of pg) { const b = await planImage(p.ys, p); if (tk !== fillCal.n) return; if (!b) continue; const im = new Image(); im.src = URL.createObjectURL(b);
    im.alt = `${calNamed() ? `Calendar of ${scnName(SCN.cur)}` : "Calendar"}, ${p.span ? (p.span === 1 ? MNAMES[p.m0] : `${MNAMES[p.m0]} to ${MNAMES[p.m0 + p.span - 1]}`) + " " : ""}${p.ys[0]}: its PTO days, holidays and breaks`; box.append(im); } }
// Save and Share: the picture at 12 months; below it, the pages as one PDF
const calFileOf = async () => { if (PRN.span === 12) { const b = await planImage(); return b && { name: imgName(), data: await b.arrayBuffer(), type: "image/png" }; }
  const d = await calPdf(); return d && { name: calStem() + ".pdf", data: d, type: "application/pdf" }; };
$("req-save-cal").addEventListener("click", async () => { const f = await calFileOf(); if (!f) { reqMsg(noBreaks()); return; }
  offer(f.name, f.data, `Saved ${f.name}.`, f.type); });
// PTO-047 (Lief, 12/27/2026): Share on phones and tablets alone, where it opens the device's own share menu; a computer has Save (a link to share
// waits for PTO-036). The file takes seconds to draw, and a browser may then refuse the share as no longer asked for: the file is kept and the next tap sends it.
{ let ok = false, kept = null; try { ok = matchMedia("(hover: none) and (pointer: coarse)").matches && !!(navigator.canShare && navigator.canShare({ files: [new File([""], "t.png", { type: "image/png" })] })); } catch (e) {}
  const b = $("req-share-cal"); b.hidden = !ok;
  b.addEventListener("click", async () => { let file = kept; kept = null; const again = !!file;
    if (!file) { b.disabled = true; reqMsg("Preparing your calendar\u2026"); let f = null; try { f = await calFileOf(); } finally { b.disabled = false; } if (!f) { reqMsg(noBreaks()); return; } file = new File([f.data], f.name, { type: f.type }); }
    try { if (!navigator.canShare({ files: [file] })) throw { name: "TypeError" }; await navigator.share({ files: [file], title: "My PTO plan" }); reqMsg(""); }
    catch (e) { if (e && e.name === "AbortError") reqMsg(""); else if (e && e.name === "NotAllowedError" && !again) { kept = file; reqMsg("Ready. Tap Share again."); } else reqMsg("Sharing isn't available here. Use Save."); } });
  new MutationObserver(() => kept = null).observe($("req-cal"), { childList: true }); }   // the window redrawn: another plan or span
// PTO-150 (Lief, chat 111, mockup C2): the Detailed Plan prints as pages of Letter: "<year> PTO Plan" on every page of a year, a year starting a new page;
// under the title on a year's first page its figures (PTO days used, days off, breaks, per PTO day; spread across the width) and the year's ribbon of breaks;
// then the breaks down a timeline, a month's label once, each break a card with its dates, what it holds, its figures and its weeks drawn as the calendar draws them.
// A break is under the year of its first day (D10). Drawn light, on paper, whatever the page's theme. Copy keeps the text (planLines).
const DOC = { W: 816, H: 1056, S: 2.5 };
function docItems() {
  const bl = shownBreaks(); if (!bl.length) return [];
  const AH = accrual().ahead, sdow = i => DAYNAMES[dowOf(i)].slice(0, 3), sd = i => { const d = dateOf(i); return `${sdow(i)} ${MNAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}`; };
  const alone = aloneRuns(bl).map(r => ({ ...r, fig: r.l, an: [], p: [] }));
  const items = bl.map(x => { const an = [], n = x.b - x.a + 1;
    for (let k = x.a; k <= x.b; k++) { const h = bankAt(k); if (h) an.push({ k: "legal", t: `${bankLabel(h)} · ${sd(k)}` }); if (OFFEV.has(k)) an.push({ k: "legal", t: `${OFFEV.get(k).n} · ${sd(k)}` });
      for (const e of at(k)) if (isRem(e)) an.push({ k: "pers", t: `${e.n} · ${sd(k)}` }); }
    for (let k = x.a; k <= x.b; k++) { if (!MAND.has(k)) continue; let j = k; while (j < x.b && MAND.has(j + 1) && MAND.get(j + 1) === MAND.get(k)) j++; an.push({ k: "leave", t: `${MAND.get(k)} · ${k === j ? sd(k) : sd(k) + " – " + sd(j)}` }); k = j; }
    for (let k = x.a; k <= x.b; k++) if (PRE.has(k)) an.push({ k: "pre", t: `${preName(preRuns().find(r => r.days.includes(k)))} · ${sd(k)}` });
    const nA = x.p.filter(k => AH.has(k)).length; if (nA) an.push({ k: "ovr", t: `${plural(nA, "PTO day")} ${nA === 1 ? "is" : "are"} ahead of accrual` });
    return { a: x.a, b: x.b, t: brkTitle(x), an, p: x.p, n, edge: "streak", fig: [[String(x.p.length), x.p.length === 1 ? " PTO day → " : " PTO days → "], [String(n), n === 1 ? " day off · " : " days off · "], [boost((x.b - x.a + 1), x.p.length), " boost"]] }; });
  return items.concat(alone).sort((p, q) => p.a - q.a);
}
function docPages() {
  const items = docItems(); if (!items.length) return [];
  const { W, H, S: SC } = DOC, NAMES = ["--f-display", "--f-body", "--f-data", "--ink", "--muted", "--line", "--off", "--off-hatch", "--pto", "--pto-ink", "--c-legal", "--legal-ink", "--c-personal", "--pre", "--leave", "--streak", "--ovr"]; let tok;
  { const root = document.documentElement, was = root.dataset.theme; root.dataset.theme = "light"; const b = document.body, keep = b.getAttribute("style"); b.removeAttribute("style");   // the light tokens, then the theme back before a frame is drawn
    tok = tokensOf(NAMES);
    if (keep !== null) b.setAttribute("style", keep); if (was === undefined) delete root.dataset.theme; else root.dataset.theme = was; }
  const v = n => tok[n], FD = v("--f-display") || "sans-serif", FB = v("--f-body") || "sans-serif", FM = v("--f-data") || "monospace";
  const PX = 53, X1 = W - PX, IX = PX + 64, CALW = 7 * 22 + 6 * 3, KEYT = H - 37 - 9 - 13, LIM = KEYT - 12;
  const byYear = new Map(); for (const it of items) { const y = dateOf(it.a).getFullYear(); if (!byYear.has(y)) byYear.set(y, []); byYear.get(y).push(it); }
  const meas = document.createElement("canvas").getContext("2d"), tw = (t, f) => { meas.font = f; return meas.measureText(t).width; };
  const fit = (t, f, w) => { if (tw(t, f) <= w) return t; while (t.length > 2 && tw(t + "…", f) > w) t = t.slice(0, -1); return t + "…"; };
  const DOW2 = ["M", "T", "W", "T", "F", "S", "S"], mon0 = i => i - ((dowOf(i) + 6) % 7);   // the mockup's weeks start on Monday
  const weeks = it => Math.round((mon0(it.b) + 7 - mon0(it.a)) / 7), cardH = it => Math.max(10 + 18 + 18 + it.an.length * 15.75 + 19 + 11, 10 + 12 + weeks(it) * 23 + 11);
  const pages = [];   // { y, first, cards: [{ it, mo }] }
  // PTO-593 (Lief, chat 113): a month of the year that no entry touches takes a row of its own: its label, the green point on the line, a divider across the cards' width
  const GAPH = 24, rows = (y, list) => { const out = [], lo = ST === null ? -Infinity : ST, hi = EN === null ? Infinity : EN;
    for (let m = 0; m < 12; m++) { const a = dayIndex(y, m, 1), b = dayIndex(y, m + 1, 1) - 1; if (b < lo || a > hi) continue;
      const here = list.filter(it => dateOf(it.a).getMonth() === m);   // a break is under the month of its first day; one that runs into a month touches it too
      if (!here.length && !items.some(it => it.a <= b && it.b >= a)) out.push({ gap: m }); else out.push(...here); }
    return out; };
  for (const [y, list] of byYear) { let pg = { y, first: true, cards: [] }, top = 48 + 34 + 14 + 2 + 74 + 16 + 42 + 4 + 18; pages.push(pg); let lastM = -1;
    for (const it of rows(y, list)) { const gap = it.gap !== undefined, h = gap ? GAPH : cardH(it), m = gap ? it.gap : dateOf(it.a).getMonth();
      if (top + h > LIM && pg.cards.length) { pg = { y, first: false, cards: [] }; pages.push(pg); top = 48 + 34 + 14 + 2 + 18; lastM = -1; }
      pg.cards.push({ it, mo: m !== lastM ? MNAMES[m].slice(0, 3).toUpperCase() : "", h, top, gap }); lastM = m; top += h + 9; } }
  return pages.map((pg, pn) => {
    const c = document.createElement("canvas"); c.width = W * SC; c.height = H * SC; const g = c.getContext("2d"); g.scale(SC, SC); g.textBaseline = "alphabetic";
    const txt = (t, x, y, f, col, al = "left") => { g.font = f; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y); return g.measureText(t).width; };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const hatch = hatchOf(g, v("--off"), v("--off-hatch"));
    const cell = (k, x, y, w, h) => { g.fillStyle = k === "off" ? hatch : k === "pto" ? v("--pto") : k === "legal" ? v("--c-legal") : k === "pre" ? v("--pre") : k === "leave" ? v("--leave") : "#fff"; rr(x, y, w, h, 3); g.fill();
      if (k === "work" || k === "e") { g.strokeStyle = k === "e" ? "#EDF0F4" : v("--line"); g.lineWidth = 1; rr(x + .5, y + .5, w - 1, h - 1, 3); g.stroke(); } };
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    txt(`${pg.y} PTO Plan`, PX, 48 + 27, `700 34px ${FD}`, v("--ink")); g.fillStyle = v("--ink"); g.fillRect(PX, 48 + 34 + 14, X1 - PX, 2);
    let y = 48 + 34 + 14 + 2;
    if (pg.first) { const yi = byYear.get(pg.y).filter(it => it.edge === "streak"), nP = nd(yi.reduce((s, it) => s + it.p.filter(inShown).reduce((n, i) => n + dayFrac(i), 0), 0)), nO = offOf(yi);
      const figs = [[String(nP), nP === 1 ? "PTO day used" : "PTO days used"], [String(nO), nO === 1 ? "day off" : "days off"], [String(yi.length), yi.length === 1 ? "break" : "breaks"], [boost(nO, nP), "boost"]];
      const ws = figs.map(([n, l]) => Math.max(tw(n, `700 30px ${FB}`), tw(l, `500 11px ${FB}`))), gap = (X1 - PX - ws.reduce((a, b) => a + b, 0)) / 3;
      let x = PX; figs.forEach(([n, l], k) => { const al = k === 3 ? "right" : "left", xx = k === 3 ? X1 : x; txt(n, xx, y + 14 + 25, `700 30px ${FB}`, v("--ink"), al); txt(l, xx, y + 14 + 30 + 13, `500 11px ${FB}`, v("--muted"), al); x += ws[k] + gap; });
      y += 74; g.fillStyle = v("--line"); g.fillRect(PX, y, X1 - PX, 1); y += 16;
      const y0 = dayIndex(pg.y, 0, 1), y1 = dayIndex(pg.y, 11, 31), N = y1 - y0 + 1, px = i => PX + (X1 - PX) * Math.max(0, Math.min(N, i - y0)) / N;
      g.fillRect(PX, y + 18, X1 - PX, 1);
      for (let m = 0; m < 12; m++) { const a = dayIndex(pg.y, m, 1); g.fillStyle = v("--line"); g.fillRect(px(a), y + 14, 1, 9); g.font = `500 9px ${FM}`; g.fillStyle = v("--muted"); g.textAlign = "center"; g.fillText(MNAMES[m].slice(0, 3).toUpperCase(), px(dayIndex(pg.y, m, 15)), y + 37); }
      for (const it of yi) { g.fillStyle = v("--streak"); rr(px(it.a), y + 12, Math.max(4, px(Math.min(it.b, y1) + 1) - px(it.a)), 13, 3); g.fill();
        for (const i of it.p) if (i >= y0 && i <= y1) { g.fillStyle = v("--pto"); g.fillRect(px(i) + 1, y + 4, 3, 6); } }
      y += 42 + 4; }
    y += 18;
    const sx = PX + 40; g.fillStyle = v("--line"); g.fillRect(sx, y + 6, 2, pg.cards.reduce((s, q) => s + q.h + 9, -9) - 12);
    for (const { it, mo, h, gap } of pg.cards) {
      if (gap) { const my = y + h / 2; g.fillStyle = v("--line"); g.fillRect(IX, Math.round(my), X1 - IX, 1);
        g.beginPath(); g.arc(sx + 1, my, 5, 0, 2 * Math.PI); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = v("--streak"); g.stroke();
        txt(mo, IX - 40, my + 3, `600 9.5px ${FM}`, v("--muted"), "right"); y += h + 9; continue; }
      const x0 = IX, w = X1 - IX, edge = v("--" + it.edge) || v("--streak");
      g.fillStyle = "#fff"; rr(x0, y, w, h, 6); g.fill(); g.strokeStyle = v("--line"); g.lineWidth = 1; rr(x0 + .5, y + .5, w - 1, h - 1, 6); g.stroke();
      g.fillStyle = edge; rr(x0, y, 4, h, [6, 0, 0, 6]); g.fill();
      g.beginPath(); g.arc(sx + 1, y + 21, 5, 0, 2 * Math.PI); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = edge; g.stroke();
      if (mo) txt(mo, IX - 40, y + 24, `600 9.5px ${FM}`, v("--muted"), "right");
      const tx = x0 + 18, tW = w - 18 - 14 - CALW - 14, yr = dateOf(it.b).getFullYear() !== dateOf(it.a).getFullYear() ? `, ${dateOf(it.b).getFullYear()}` : "";
      const lday = i => { const d = dateOf(i); return `${DFULL[d.getDay()]}, ${MNAMES[d.getMonth()]} ${d.getDate()}`; };
      let ty = y + 10 + 14; txt(fit(it.t, `700 14px ${FD}`, tW), tx, ty, `700 14px ${FD}`, v("--ink"));
      ty += 17; txt(fit(it.a === it.b ? lday(it.a) : `${lday(it.a)} – ${lday(it.b)}${yr}`, `400 10.5px ${FM}`, tW), tx, ty, `400 10.5px ${FM}`, v("--muted"));
      ty += 5;
      for (const a of it.an) { ty += 15.75; g.beginPath(); g.arc(tx + 3.5, ty - 4, 3.5, 0, 2 * Math.PI); g.fillStyle = v({ legal: "--c-legal", pers: "--c-personal", leave: "--leave", pre: "--pre", ovr: "--ovr" }[a.k]); g.fill();
        txt(fit(a.t, `400 10.5px ${FB}`, tW - 13), tx + 13, ty, `400 10.5px ${FB}`, v("--ink")); }
      ty += 19;
      if (typeof it.fig === "string") txt(fit(it.fig, `400 10.5px ${FB}`, tW), tx, ty, `400 10.5px ${FB}`, v("--muted"));
      else { let fx = tx; for (const [b, l] of it.fig) { fx += txt(b, fx, ty, `600 12px ${FB}`, v("--ink")); fx += txt(l, fx, ty, `400 10.5px ${FB}`, v("--muted")); } }
      const cx = X1 - 14 - CALW, cy = y + 10; DOW2.forEach((d, k) => txt(d, cx + k * 25 + 11, cy + 8, `500 7.5px ${FM}`, v("--muted"), "center"));
      const s0 = mon0(it.a), nW = weeks(it);
      for (let k = 0; k < nW * 7; k++) { const i = s0 + k, inb = i >= it.a && i <= it.b, col = k % 7, row = Math.floor(k / 7), x = cx + col * 25, yy = cy + 12 + row * 23;
        const kd = !inb ? "e" : PTO.has(i) ? "pto" : PRE.has(i) ? "pre" : holAt(i) ? "legal" : MAND.has(i) ? "leave" : dayOff(i) ? "off" : "work";
        cell(kd, x, yy, 22, 20);
        if (inb && remDay(i)) { g.strokeStyle = v("--c-personal"); g.lineWidth = 2; rr(x + 1, yy + 1, 20, 18, 3); g.stroke(); }
        if (inb) { txt(String(dateOf(i).getDate()), x + 3, yy + 9, `${kd === "pto" || kd === "legal" ? 700 : 500} 8px ${FM}`, kd === "pto" ? v("--pto-ink") : kd === "legal" ? v("--legal-ink") : v("--ink"));
          if (it.edge === "streak") { g.fillStyle = v("--streak"); g.fillRect(x, yy + 20, i === it.b || col === 6 ? 22 : 25, 3); } } }
      y += h + 9; }
    g.fillStyle = v("--line"); g.fillRect(PX, KEYT - 9, X1 - PX, 1);
    let kx = PX; const ky = KEYT + 7;
    for (const [k, l] of [["pto", "PTO"], ["legal", "Holiday"], ["off", "Day Off"], ["rem", "Reminder"], ["brk", "Break"]]) {
      if (k === "brk") { g.fillStyle = v("--streak"); g.fillRect(kx, ky - 4, 16, 3); kx += 21; }
      else if (k === "rem") { g.strokeStyle = v("--c-personal"); g.lineWidth = 2; rr(kx + 1, ky - 9, 8, 8, 2); g.stroke(); kx += 15; }
      else { cell(k, kx, ky - 10, 10, 10); kx += 15; }
      kx += txt(l, kx, ky, `500 9.5px ${FB}`, v("--muted")) + 16; }
    txt(`${calNamed() ? scnName(SCN.cur) + " ·" : "Page"} ${pn + 1} of ${pages.length}`, X1, ky, `500 9.5px ${FM}`, v("--muted"), "right");
    return c; });
}
// The window's pages of the Detailed Plan, as the calendar's; Print and the PDF use the same pages
// PTO-744 (Lief, 01/02/2027): drawing them holds the page for seconds, so the window opens first and says so. painted: once what was just put on the page is on the screen (a hidden tab draws nothing, so no longer than 200ms)
const painted = () => new Promise(ok => { const t = setTimeout(ok, 200); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); }, 20)); }), GENSAY = "Generating Plan\u2026";
async function fillDoc() { const box = $("req-me-img"), tk = fillDoc.n = (fillDoc.n || 0) + 1, b = $("req-print-me"), say = (t, busy) => { const e = $("req-me-say"); e.textContent = t; e.hidden = !t; e.classList.toggle("busy", busy); b.disabled = !!t; };
  for (const im of box.querySelectorAll("img")) URL.revokeObjectURL(im.src); box.textContent = "";
  say(GENSAY, true); await painted(); try { await document.fonts.ready; } catch (e) {} if (tk !== fillDoc.n || !$("reqwin").open) return;
  let cs; try { cs = docPages(); } catch (e) { return say("The plan couldn\u2019t be made here. Close this and try again.", false); }
  for (const [k, c] of cs.entries()) { const b = await new Promise(ok => c.toBlob(ok, "image/png")); if (tk !== fillDoc.n) return; if (!b) continue;
    const im = new Image(); im.src = URL.createObjectURL(b); im.alt = `Detailed Plan, page ${k + 1} of ${cs.length}`; box.append(im); }
  say("", false); }
async function docPdf(draw = docPages) { const { jsPDF } = await loadPdfLib(), doc = new jsPDF({ unit: "pt", format: "letter" }); try { await document.fonts.ready; } catch (e) {}
  const cs = draw(); if (!cs.length) return null;
  cs.forEach((c, n) => { if (n) doc.addPage(); doc.addImage(c, "PNG", 0, 0, 612, 792, undefined, "FAST"); });   // the whole sheet
  return doc.output("arraybuffer"); }
// ---------- search ----------
// PTO-709 (Lief, 12/31/2026: "search for Louisiana and have it show all the events tied to that state, excluding the national events"): a state's name finds a national event only where State and Local lists it; a tag that names a city is found by its state too
const plKey = e => !(e instanceof Ent) ? placeOf(e) : e.plS && !e.ps.some(p => META.placeLists.includes(p)) ? "" : [e.plF || e.plS || placeOf(e), ...e.sts.map(k => PLACES[k][1])].join(" ");
const ALL = []; BYDAY.forEach((day, k) => day.forEach(e => ALL.push({ i: k - OFF, e, k: unacc((e.n + " " + (e.al || []).join(" ") + " " + plKey(e)).toLowerCase()) })));
function allSync() { const on = new Map(); BYDAY.forEach((day, k) => { for (const e of day) on.set(e, k - OFF); }); for (const x of ALL) x.i = on.get(x.e) ?? x.i; ALL.sort((a, b) => a.i - b.i); }   // after a holiday's Observed day or a celestial event moved
// PTO-378 (Lief, chat 80): where the results hold a national event and state observances of the same name (or of a name
// search_groups.tsv puts under it), the national dates
// come first and the state ones follow, indented, all at the place of the first of them; the rest keep the date order.
function grp(hits) {
  // search_groups.tsv: other names under a national one
  const nm = h => h.e instanceof Ent ? (META.groups[h.e.n] || h.e.n).toLowerCase() : null, nat = new Set(hits.filter(h => nm(h) && !h.e.pl).map(nm));
  const st = new Set(hits.filter(h => nm(h) && h.e.pl && nat.has(nm(h))).map(nm)), out = [], done = new Set();
  for (const h of hits) { const n = nm(h);
    if (!st.has(n)) { out.push(h); continue; }
    if (done.has(n)) continue; done.add(n);
    for (const g of hits) if (nm(g) === n && !g.e.pl) out.push(g);
    for (const g of hits) if (nm(g) === n && g.e.pl) out.push({ ...g, sub: true }); }
  return out; }
$("q").addEventListener("input", () => {
  const v = unacc($("q").value.trim().toLowerCase()), r = $("results");
  if (v.length < 2) { r.hidden = true; return; }
  const pool = PERS.flatMap(p => p.ev.map(([i, e]) => ({ i, e, k: unacc(p.name.toLowerCase()) }))).concat(ALL);
  // PTO-183: results follow the Events year pills, and name the year on every row when more than one is on
  const all = grp(pool.filter(x => x.k.includes(v) && inYears(x.i + OFF) && !(x.e.bank && !bankShown(x.e.bank)))), more = all.length - 60, hits = all.slice(0, 60), yr = true; HITS = hits; r.classList.toggle("yr", yr);   // PTO-232: a year on every row
  r.innerHTML = hits.length ? hits.map((h, x) => `<button type="button"${h.sub ? ` class="sub"` : ""} data-i="${h.i}" data-x="${x}"><span class="dt">${dy(h.i)}</span><span class="sw" style="--c:var(${TOPC[h.e.top]})"></span><span>${esc(h.e.n)}${srcTag(h.e)}</span></button>`).join("") + (more > 0 ? `<div class="empty">First 60 of ${all.length.toLocaleString("en-US")}. Type more to narrow.</div>` : "")
    : `<div class="empty">No days match “${esc(v)}”.</div>`;
  r.hidden = false;
});
let HITS = [];
// PTO-183 (Lief, chat 40): a result opens the event's own category and subcategory, marks its row there and in Day details.
function openTo(i, e) {
  const k = keyOf(e); if (!k || k === "xin") return;   // a personal reminder, and the lead-in (PTO-384), have no list
  let leaf, test;
  if (k[0] !== "e") { leaf = "us-hol"; test = usRow; OPEN.clear(); OPEN.add(leaf); }
  else { const p = e.ps.includes(e.path) ? e.path : e.ps[0], t = p.split("/")[0], node = TREE[t]; if (!node) return;
    OPEN.clear(); OPEN.add(t);
    if (LEAVES_OF(t).length > 1) { const s = Object.keys(node.subs).find(s => node.subs[s].includes(p)); if (s) OPEN.add(t + "/" + s); OPEN.add(p); }
    leaf = LEAVES_OF(t).length > 1 ? p : t; test = x => x instanceof Ent && x.ps.includes(p); }
  PGL.clear(); KEEP.clear();
  TOPSET.delete(leaf); const at = topFirst(leaf, rowsOf(test))[0].findIndex(r => r[0] === i && r[1] === e); if (at >= SEL_PAGE) PGL.set(leaf, (Math.floor(at / SEL_PAGE) + 1) * SEL_PAGE);
  CUR = k; CURD = i; LASTROW = leaf;
}
$("results").addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; selDay = +b.dataset.i; $("results").hidden = true;
  const h = HITS[+b.dataset.x]; if (h) openTo(h.i, h.e);
  refreshYear(); renderDetail(); renderTree(); showDetail(); see(CELLS.get(selDay), { block: "center", behavior: "smooth" });
  see($("tree").querySelector("button.cur"), { block: "center" }); see($("detail").querySelector("li.cur"), { block: "nearest" }); });
document.addEventListener("click", ev => { if (!ev.target.closest(".search")) $("results").hidden = true; });
$("q").addEventListener("keydown", ev => { if (ev.key === "Escape") $("results").hidden = true; });

// ---------- PTO-135: the collapsible left pane; the large-format calendar ----------
// The boundary line carries a chevron handle. body.lc says the left pane is collapsed, in memory only. The large format
// (body.xp) is on while it is collapsed, from 901px. The month at the top of the calendar stays at the top across the change.
// The right pane, its handle and its drawer are gone since v0.8.g (PTO-267).
const WIDE = matchMedia("(min-width: 901px)");
function paintPanes() {
  const B = document.body.classList, lc = B.contains("lc");
  const was = B.contains("xp"), now = (lc || B.contains("basic")) && WIDE.matches;   // PTO-434: Basic has no left pane
  let keep = null;
  if (was !== now) { const sc = document.querySelector(".main");
    const edge = sc ? sc.getBoundingClientRect().top : 0;   // PTO-272: no toolbar since v0.8.j
    if (sc && getComputedStyle(sc).overflowY === "auto" && sc.scrollTop > 4) keep = MONTHS.map((_, k) => $("m" + k)).find(m => m && m.getBoundingClientRect().bottom > edge + 20) || null; }
  B.toggle("xp", now); rowPlace();
  const b = $("ph-left");
  b.setAttribute("aria-expanded", !lc); b.setAttribute("aria-label", (lc ? "Expand" : "Collapse") + " the left pane");
  b.title = (lc ? "Show" : "Hide") + " the left pane"; b.classList.toggle("flip", !lc);
  gNow();
  if (keep) see(keep, { block: "start" });
}
{ const b = $("ph-left");
  b.addEventListener("click", () => { document.body.classList.toggle("lc"); paintPanes(); });
  for (const e of ["pointerdown", "dblclick", "keydown"]) b.addEventListener(e, ev => ev.stopPropagation());   // the handle sits in the resize gutter
}
WIDE.addEventListener("change", paintPanes); { let was = WIDE.matches; addEventListener("resize", () => { if (was !== WIDE.matches) { was = WIDE.matches; paintPanes(); } }); }   // as fit(), over the tabs: "change" alone can be missed

// ---------- adjustable column widths (gutters; in memory only, double-click resets) ----------
const ROOT = document.documentElement, LIM = { "--lw": [378, 520] }, MIN_CENTER = 420;   // PTO-286: 324 until v0.8.r
const widthOf = () => document.querySelector(".left").getBoundingClientRect().width;
function setWidth(v, px) {
  const hi = LIM[v][1], lo = LIM[v][0], room = window.innerWidth - MIN_CENTER - 80;
  ROOT.style.setProperty(v, Math.round(Math.max(lo, Math.min(hi, room, px))) + "px"); gNow();
}
// PTO-023 (A4): the separator states the left column's width, 0 while the pane is collapsed
function gNow() { const g = document.getElementById("g-left"), l = document.querySelector(".left"); if (!g || !l) return;
  g.setAttribute("aria-valuenow", document.body.classList.contains("lc") ? 0 : Math.round(l.getBoundingClientRect().width)); }
for (const [id, v, dir] of [["g-left", "--lw", 1]]) {
  const g = $(id);
  const shut = () => document.body.classList.contains("lc");   // PTO-135: a collapsed pane has no width to drag
  g.addEventListener("pointerdown", ev => {
    if (shut()) return;
    ev.preventDefault(); g.setPointerCapture(ev.pointerId); g.classList.add("drag");
    const x0 = ev.clientX, w0 = widthOf();
    const mv = e => setWidth(v, w0 + dir * (e.clientX - x0));
    const up = () => { g.classList.remove("drag"); g.removeEventListener("pointermove", mv); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up); };
    g.addEventListener("pointermove", mv); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  });
  g.addEventListener("keydown", ev => { const k = { ArrowLeft: -16, ArrowRight: 16 }[ev.key]; if (k && !shut()) { ev.preventDefault(); setWidth(v, widthOf() + dir * k); } });
  g.addEventListener("dblclick", () => { ROOT.style.removeProperty(v); gNow(); });
}
gNow();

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
$("theme").addEventListener("click", () => { ROOT.dataset.theme = isDark() ? "light" : "dark"; paintTheme(); paintArt(); renderDetail(); });
// Bug (Lief, chat 107): light or dark taken from storage (the plans, the Blog or FAQ's choice, an opened file, another tab) set the mode and
// left a theme's colors on: a light theme's paper with dark mode's white ink. Every such change goes through modeTo, which redraws the theme too.
function modeTo(t) { if (t !== "dark" && t !== "light") return; ROOT.dataset.theme = t; paintTheme(); paintArt(); }
// Back from the Blog or FAQ the browser may show this page from its cache, without loading it: the mode chosen there is read again
addEventListener("pageshow", ev => { if (!ev.persisted) return; let t = null; try { const o = JSON.parse(localStorage.getItem("pto-planner.plans.v2") || "null"); t = (o && o.theme) || localStorage.getItem("pto-planner.light-dark.v1"); } catch (e) {} if (t && t !== ROOT.dataset.theme) modeTo(t); });
// PTO-312 (Lief, chat 103): themes ((META.themes || []), themes.tsv), chosen in the Theme pane of the menu and kept in this browser (ART_KEY). Its colors are set on the
// body, so every panel, control and card takes them; its picture (faded in the file) is --art. PTO-532 (Lief, chat 105): a theme is data only. It shows when its mode is the
// page's (a light theme in light, a dark one in dark); in the other mode the choice is kept and nothing shows. A column left empty keeps the page's value: the colors, the
// paper's fiber ("none", or four numbers, the color and opacity of the noise) and how much of each day lets the picture through (a_day ... a_tlp, CSS percentages).
// The picture and the print are files in THEME_DIR (assemble.py: themes/ beside the artifact's page, /themes/ on ptomaxxer.com), loaded only when the theme is chosen
// (the print only when Artwork opens). PTO-692 (Lief, 12/31/2026): the tile's thumbnail is a file there too, which the browser asks for when the Theme pane first shows.
const THEME_DIR = "themes/";
const PALS = META.colors || [], palVars = p => Object.entries(p).filter(([k]) => !["id", "name", "mode"].includes(k)).map(([k, v]) => `--${k.replace(/_/g, "-")}:${v}`).join(";");
document.head.append(Object.assign(document.createElement("style"), { textContent: PALS.map(p => { const q = `[data-pal="${p.id}"]`, v = palVars(p); return p.mode === "light" ? `:root${q}{${v}}` : `:root${q}[data-theme="dark"]{${v}}@media (prefers-color-scheme:dark){:root${q}:not([data-theme="light"]){${v}}}`; }).join("") }));
const ART_KEY = "pto-planner.theme-art.v1", ART = { id: null, t: null, pal: null }, ART_TOK = ["paper", "panel", "bg", "surface", "line", "field", "muted", "off", "off_hatch", "pick", "ink"],
  ART_MIX = ["a_day", "a_hol", "a_pto", "a_off", "a_hatch", "a_tlp", "a_panel"];
const artOn = () => !!ART.t && (ART.t.mode === "dark") === isDark();
const fiberOf = v => v === "none" ? "none" : (([r, g, b, a]) => `url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22300%22%20height%3D%22300%22%3E%3Cfilter%20id%3D%22f%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%22.9%20.04%22%20numOctaves%3D%222%22%20seed%3D%223%22/%3E%3CfeColorMatrix%20values%3D%220%200%200%200%20${r}%20%200%200%200%200%20${g}%20%200%200%200%200%20${b}%20%200%200%200%20${a}%200%22/%3E%3C/filter%3E%3Crect%20width%3D%22300%22%20height%3D%22300%22%20filter%3D%22url%28%23f%29%22/%3E%3C/svg%3E")`)(v.split(/\s+/));
function paintArt() { const on = artOn(), B = document.body, t = ART.t || {}; B.classList.toggle("art", on); if (!on) artShut();
  for (const k of [...ART_TOK, ...ART_MIX]) { const v = "--" + k.replace("_", "-"); if (on && t[k]) B.style.setProperty(v, t[k]); else B.style.removeProperty(v); }
  if (on && t.fiber) B.style.setProperty("--fiber", fiberOf(t.fiber)); else B.style.removeProperty("--fiber");
  if (on) { B.style.setProperty("--art", `url("${THEME_DIR}${t.img}")`); B.style.setProperty("--artpos", t.position); } else { B.style.removeProperty("--art"); B.style.removeProperty("--artpos"); }
  if (on && t.pimg) { B.style.setProperty("--artp", `url("${THEME_DIR}${t.pimg}")`); B.style.setProperty("--artpp", t.pposition || "center"); } else { B.style.removeProperty("--artp"); B.style.removeProperty("--artpp"); }
  artTall();
  if (!on || $("artv-i").dataset.id !== t.id) { $("artv-i").removeAttribute("src"); delete $("artv-i").dataset.id; }   // PTO-581 (Lief, chat 112): no earlier theme's print left to show first
  $("theme-v").textContent = ART.t ? ART.t.name : "Default";
  $("theme-dk").hidden = !ART.t || on; if (ART.t) $("theme-dk").textContent = `${ART.t.name} shows in ${ART.t.mode} mode. Your choice is kept for when you switch back.`;
  if (ART.pal) ROOT.dataset.pal = ART.pal; else delete ROOT.dataset.pal;
  if (ART.pal) $("theme-v").textContent = PALS.find(p => p.id === ART.pal).name;
  for (const b of $("theme-g").querySelectorAll("button")) b.setAttribute("aria-checked", b.dataset.id ? b.dataset.id === ART.id && (!b.dataset.m || (b.dataset.m === "dark") === isDark()) : !ART.id && (b.dataset.m === "dark") === isDark());
  if (on) B.style.setProperty("--artcap", JSON.stringify(ART.t.caption)); else B.style.removeProperty("--artcap"); }
// PTO-579 (Lief, chat 112): the portrait picture while the window is taller than wide (body.artp; PTO-584: the picture is behind the whole page), the landscape picture otherwise
function artTall() { document.body.classList.toggle("artp", !!(artOn() && ART.t.pimg && innerHeight > innerWidth)); }
addEventListener("resize", artTall);
// PTO-312 (Lief, chat 103): a theme brings its mode: a light theme turns the page light (a dark theme, when there is one, the reverse)
// PTO-626 (Lief, 12/27/2026): a color theme (colors.tsv) is colors alone: a light and a dark row of the page's own tokens, so it holds in both modes. One theme is on at a time, a picture's or a color's
function setArt(id, keep = true) { ART.t = (META.themes || []).find(t => t.id === id) || null; ART.pal = !ART.t && PALS.some(p => p.id === id) ? id : null; ART.id = ART.t || ART.pal ? id : null;
  if (ART.t && (ART.t.mode === "dark") !== isDark()) { ROOT.dataset.theme = ART.t.mode; paintTheme(); }
  paintArt(); if (keep) try { localStorage.setItem(ART_KEY, ART.id || ""); } catch (e) {} }
// PTO-528 (Lief, chat 104): Image: the theme's print at full strength; shut by a click, Esc, the close button, or the theme going
// PTO-637 (Lief, 12/28/2026): over the whole window. The print is sized to cover it, opens at the theme's position, and scrolls to the rest; the fade starts when the print has loaded
function artFit() { const im = $("artv-i"), s = $("artv-s"), W = s.clientWidth, H = s.clientHeight; if (!im.naturalWidth || !ART.t) return;
  const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = Math.ceil(im.naturalWidth * k), h = Math.ceil(im.naturalHeight * k);
  im.style.width = w + "px"; im.style.height = h + "px";
  const [x, y] = ((H > W && ART.t.pposition) || ART.t.position || "center").split(" ").map(v => v === "center" ? .5 : parseFloat(v) / 100); s.scrollLeft = (w - W) * x; s.scrollTop = (h - H) * (y ?? .5); }
function artOpen() { if (!artOn() || !ART.t.full) return; const v = $("artv"), im = $("artv-i"), b = $("art-b"), id = ART.t.id, n = artOpen.n = (artOpen.n || 0) + 1;
  if (im.dataset.id !== id) { im.src = THEME_DIR + ART.t.full; im.dataset.id = id; }
  $("artv-t").textContent = ART.t.title || ART.t.caption; $("artv-c").textContent = `${ART.t.credit}. ${ART.t.license}.`; b.setAttribute("aria-busy", "true");
  im.decode().catch(() => {}).then(() => { if (n !== artOpen.n) return; b.removeAttribute("aria-busy");
    if (!artOn() || ART.t.id !== id) return; if (!im.naturalWidth) { delete im.dataset.id; return; }   // it did not load: the next click asks again
    v.hidden = false; artFit(); void v.offsetWidth; v.classList.add("on"); b.setAttribute("aria-expanded", "true"); $("artv-x").focus({ preventScroll: true }); }); }
function artShut() { const v = $("artv"); artOpen.n = (artOpen.n || 0) + 1; $("art-b").removeAttribute("aria-busy"); if (v.hidden || !v.classList.contains("on")) return; v.classList.remove("on"); $("art-b").setAttribute("aria-expanded", "false");
  if (v.contains(document.activeElement) || document.activeElement === document.body) $("art-b").focus({ preventScroll: true });
  v.hidden = true; }
$("art-b").addEventListener("click", artOpen); $("artv").addEventListener("click", artShut);
document.addEventListener("keydown", ev => { if (!$("artv").classList.contains("on")) return;
  if (ev.key === "Escape") { ev.preventDefault(); artShut(); } else if (ev.key === "Tab") { ev.preventDefault(); $("artv-x").focus(); }
  else if (/^Arrow/.test(ev.key)) { ev.preventDefault(); const d = { Left: [-80, 0], Right: [80, 0], Up: [0, -80], Down: [0, 80] }[ev.key.slice(5)]; $("artv-s").scrollBy(...d); } });
$("artv-s").addEventListener("wheel", ev => { const s = $("artv-s"); if (s.scrollHeight <= s.clientHeight && s.scrollWidth > s.clientWidth && ev.deltaY) { ev.preventDefault(); s.scrollLeft += ev.deltaY; } }, { passive: false });   // a print wider than the window: the wheel moves it sideways
addEventListener("resize", () => { if ($("artv").classList.contains("on")) artFit(); });
// PTO-312 (Lief, chat 104): a tile is the name alone, no second line. PTO-535 (Lief, chat 105): the themes under Light and Dark. PTO-541 (chat 105): each opens
// with its Default (no theme, that mode), offered always; choosing it clears the theme and sets the mode
const thTile = t => `<button type="button" role="radio" data-id="${esc(t.id)}" aria-checked="false"><i style="background-image:url('${THEME_DIR}${esc(t.thumb)}')"></i>${esc(t.name)}</button>`;
// a color theme's tile: its own calendar in small, a break with a holiday and a PTO day in it
const palTile = p => `<button type="button" role="radio" data-id="${esc(p.id)}" data-m="${p.mode}" aria-checked="false"><i class="thc" style="${palVars(p)}"><b></b><b class="h"></b><b></b><b></b><b class="p"></b></i>${esc(p.name)}</button>`;
$("theme-g").innerHTML = ["light", "dark"].map(m => `<div class="divlab thm" role="presentation"><span>${m === "light" ? "Light" : "Dark"}</span></div>`
  + `<button type="button" role="radio" data-id="" data-m="${m}" aria-checked="false"><i class="thc th0${m === "dark" ? " dk" : ""}"><b></b><b class="h"></b><b></b><b></b><b class="p"></b></i>Default</button>`
  + PALS.filter(p => p.mode === m).map(palTile).join("") + (META.themes || []).filter(t => t.mode === m).map(thTile).join("")).join("");
// PTO-532 (Lief, chat 105): where the pictures come from, said in the pane
$("theme-src").textContent = `A theme\u2019s picture loads from ${location.host || "this page\u2019s folder"} only when you choose it, and the previews when this pane opens. Nothing is sent.`;
$("theme-g").addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; setArt(b.dataset.id || null);
  if (b.dataset.m && (b.dataset.m === "dark") !== isDark()) $("theme").click(); });
{ let a = null; try { a = localStorage.getItem(ART_KEY); } catch (e) {} setArt(a, false); }
// PTO-312: About credits each theme's picture (themes.tsv: credit, source, license). PTO-535 (Lief, chat 105): in a fold of its own, Theme Licenses, closed at first
// PTO-266: the header menu. Opens below its button; closes on a second click, Escape, a click outside or a live entry.
// The greyed entries (aria-disabled) do nothing until v0.9. Dark Mode left the menu at chat 66 (PTO-113): the toggle beside it carries it.
{ const B = $("menu-b"), M = $("menu"), items = () => [...M.querySelectorAll('[role="menuitem"]')].filter(b => b.offsetParent !== null);
  // PTO-047 (Lief, chat 83): Print opens its three entries under it, in the list; a keyboard lands on the first

  // PTO-374 (Lief, chat 79): Contact & Privacy and About open under their entry; one at a time; the entry keeps the focus and closes it
  const PANES = ["menu-help", "menu-theme", "menu-plan"];   /* PTO-561 (Lief, chat 107): Privacy and About are pages (panes until v2.1.q) */   // PTO-312: Theme   // PTO-628: Planned Features
  const pane = (id, on) => { const b = $(id), p = $(id + "-p"); p.hidden = !on; b.setAttribute("aria-expanded", on); };
  const panesShut = () => PANES.forEach(id => pane(id, false));
  const shut = focus => { if (M.hidden) return; M.hidden = true; B.setAttribute("aria-expanded", "false"); panesShut(); if (focus) B.focus(); };
  $("theme-g").addEventListener("click", ev => { if (ev.target.closest("button[data-id], button[data-m]")) shut(true); });   // PTO-560 (Lief, chat 106): a theme picked closes the Theme pane and the menu
  const open = (first = true) => { if (first) { panesShut(); $("menu-print-s").hidden = true; $("menu-print").setAttribute("aria-expanded", "false"); /* PTO-543: the Print submenu shut */ } M.hidden = false; B.setAttribute("aria-expanded", "true"); if (first) items()[0].focus(); };
  const show = id => { const on = $(id + "-p").hidden; panesShut(); if (on) pane(id, true); $(id).focus(); };
  PANES.forEach(id => $(id).addEventListener("click", () => show(id)));
  // PTO-299 (Lief, 12/28/2026): Help's last line: the Legend with Other Marks open, on the calendar; the FAQ as its entry opens it
  $("help-key").addEventListener("click", () => { shut(false); if (YRON) yrOff(); if (TLON) setView(false); if (NARROW.matches) goPane("cal"); $("lmk").open = true; if ($("keypop").hidden) $("key-b").click(); $("key-b").focus(); });
  $("help-faq").addEventListener("click", () => $("menu-faq").click());
  // PTO-561 (Lief, chat 107): /privacy and /contact are the site's own pages; the menu no longer opens at Privacy or About from the address (PTO-025, until v2.1.q)
  B.addEventListener("click", () => M.hidden ? open() : shut(false));
  M.addEventListener("keydown", ev => { const l = items(), i = l.indexOf(document.activeElement);
    if (ev.key === "Escape") { ev.preventDefault(); shut(true); }
    else if (ev.key === "Tab" && !ev.shiftKey && PANES.includes(document.activeElement.id) && !$(document.activeElement.id + "-p").hidden) {   // PTO-023 (chat 83): the panes sit outside the list; Tab from an open entry goes into its pane, as when it followed the entry
      const f = $(document.activeElement.id + "-p").querySelector("a[href], button, summary, [tabindex]:not([tabindex='-1'])"); if (f) { ev.preventDefault(); f.focus(); } }
    else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); l[(i + (ev.key === "ArrowDown" ? 1 : l.length - 1)) % l.length].focus(); }
    });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !M.hidden && !$("artv").classList.contains("on") && !document.querySelector("dialog[open]")) { ev.preventDefault(); shut(true); } });   // PTO-548 (Lief, chat 106): Escape closes the menu and its Theme pane wherever the focus is
  M.addEventListener("focusout", ev => { if (ev.relatedTarget && !$("mnav").contains(ev.relatedTarget)) shut(false); });
  document.addEventListener("pointerdown", ev => { if (!$("mnav").contains(ev.target)) shut(false); });
}
// PTO-299 (Lief, 12/28/2026): Help's search, under the ? beside the menu. It opens as the field alone. What is typed lists the page's own names for things (rollover finds
// Carryover); one shows its answer, and Take Me There closes Help, opens the control and outlines it. The questions and the topics are Help's in the menu. Nothing typed leaves the page.
// HELPS: name; the other words it is found by; answer ({c} click or tap, {r} right-click or press and hold); where: the element to outline, after opening what holds it; adv: not in Basic; cmp: in Compare only
{ const fold = (id, sel) => { const d = $(id); if (!d.open) d.querySelector("summary").click(); return d.querySelector(sel || ".drop"); }, menuTo = id => { if ($("menu").hidden) $("menu-b").click(); return $(id); };
  const yearTo = re => { if ($("rng").hidden) $("rng-b").click(); return re ? [...$("rng-l").children].find(e => re.test(e.textContent)) : $("rng-l"); };
  const calTo = () => { if (YRON) yrOff(); if (TLON) setView(false); if (NARROW.matches) goPane("cal"); };
  const HELPS = [
    { n: "PTO Balance", x: "available used remaining vacation days budget allotment allowance how many left total sick", a: "Available is the PTO you have for the year. Used and Remaining follow your plan.", go: () => $("p-days") },
    { n: "Carryover", x: "rollover roll over carry last year unused leftover expire expires deadline lose use by", a: "Enter the days from last year and their Use by date. PTO up to that date uses them first, and a red clock marks any that would expire.", adv: 1, go: () => fold("cof") },
    { n: "Accruals", x: "accrue accrued earn earned payday paycheck paid semi-monthly biweekly bi-weekly weekly monthly rate", a: "Pick how often you are paid and your first payday. Days planned before you have earned them are flagged.", adv: 1, go: () => fold("accf") },
    { n: "Hours", x: "half partial part hourly afternoon morning appointment", a: "Counts PTO in hours. With it on, {r} a workday and choose Hours to take part of the day.", adv: 1, go: () => fold("hrf") },
    { n: "PTO Year", x: "fiscal start financial renew renews anniversary july october prorate prorated new job hire", a: "For PTO that renews on a day other than January 1, or a year you join partway. It appears in PTO Balance once Custom Range is on in Year.", adv: 1, go: () => $("pro-row").hidden ? yearTo(/Custom Range/) : fold("pro-row") },
    { n: "Your Schedule", x: "work workdays week weekend weekends days off part-time part time four-day", a: "{C} the days you don\u2019t work.", go: () => $("p-sched") },
    { n: "Shifts", x: "9/80 2-2-3 4/4 24/48 48/96 rotation rotating pattern compressed every other friday nurse fire firefighter ems panama pitman swap", a: "Pick the pattern you work. On a 9/80 or 2-2-3, the arrows beside Reset swap the two weeks. On the others, {c} your first day on.", adv: 1, go: () => fold("oshift") },
    { n: "Blackout", x: "shutdown closure closed plant manufacturing school break teacher teaching spring leave furlough maternity mandatory busy season working", a: "Dates your employer sets. Off Work, such as a plant shutdown, counts as time off and costs no PTO. At Work, such as a busy season, allows no PTO, and yours still accrues.", adv: 1, go: () => fold("bof") },
    { n: "Reminders", x: "reminder birthday anniversary personal date wedding event", a: "Type the month and day of a birthday or another date of yours. {C} PTO on it to take the day off. The pencil beside its name changes the name or the date.", adv: 1, go: () => fold("ref") },
    { n: "Company Holidays", x: "holiday federal bank core paid employer floating day off list observed", a: "Pick the set closest to your employer\u2019s, then open the year\u2019s list to turn single days on or off. To add another day, {r} it on the calendar and choose Company Holiday.", go: () => $("p-legal") },
    { n: "State / Province", x: "states regional local texas california", a: "Type your state to add its holidays. Clear it to take them out.", adv: 1, go: () => $("stbox") },
    { n: "Auto Maxxer", x: "automatic autoplan auto-plan plan planner suggest optimize best make vacation trip bolt lightning generate", a: "{C} the shape of the breaks you like, and your PTO days are placed for you. {C} it again for another plan.", go: () => $("p-amx") },
    { n: "Strategy", x: "balanced weekends long weekend extended weeks two one strategies style", a: "How long Auto Maxxer makes your breaks, from long weekends to extended breaks. Each shape shows the breaks it makes.", go: () => $("au-sk") },
    { n: "Timeframe", x: "months season summer winter only certain between period", a: "Drag its two ends to keep Auto Maxxer to certain months. It holds three months or more, and no PTO goes outside it.", adv: 1, go: () => $("au-w").closest(".thr") },
    { n: "Days to Use", x: "hold back save reserve keep emergency limit fewer sick hours", a: "Drag it to the number of days Auto Maxxer may place. The rest stay in Remaining. With Hours on it reads Hours to Use.", adv: 1, go: () => $("au-ns") },
    { n: "Another Plan", x: "regenerate generate different new version shuffle again redo retry", a: "{C} the same shape again in Auto Maxxer. The days you picked yourself stay.", go: () => $("au-sk") },
    { n: "PTO Boost", x: "percent percentage ratio score total days off efficiency", a: "How far your PTO goes: 10 PTO days in breaks of 32 days off are a 320% boost. {C} the figure to see the breaks behind it.", go: () => $("p-calc") },
    { n: "HR Request", x: "send email boss manager submit approval request", a: "Your days as text to copy or print. PTO Maxxer doesn\u2019t send it.", go: () => $("calc-hr") },
    { n: "Detailed Plan", x: "breaks list summary print pdf events", a: "Each break with its dates, its PTO days and its events, to copy or print.", go: () => $("calc-me") },
    { n: "Reset Cal Settings", x: "reset plan all start over clear delete erase undo remove", get a() { return BASIC ? "In PTO Boost: puts everything back to its default. There is no undo, so save first if you may want it back." : "In PTO Boost: puts the Cal on screen back to its defaults. The other Cals stay. It works while one Cal is on. There is no undo, so save first if you may want the plan back."; }, go: () => $("calcdef") },
    { n: "Year", x: "custom range dates next multi-year two three years start end", a: "The dates shown: this year, next year, up to three years, or a Custom Range you type.", adv: 1, go: () => yearTo() },
    { n: "Country", x: "canada united states international region", a: "Only the United States is available now.", go: () => $("ctbox") },
    { n: "Basic, Advanced and Compare", x: "mode simple features settings more hidden", a: "Basic keeps the plan\u2019s core on one screen. Advanced adds Carryover, Accruals, Hours, Shifts, Blackout, Reminders, the Timeline and Events. Compare adds up to four Cals side by side.", go: () => $("mtog") },
    { n: "Planner Cards", x: "arrow arrows chevron extend break longer shorter remove filter filters show hide list", a: "Each card is one break. An arrow adds the next workdays to that end; {c} a PTO day to give it back. {C} the Planner tab again to choose which cards show.", adv: 1, go: () => { goPane("max"); return document.querySelector("#sugscroll .bk"); } },
    { n: "Rename", x: "name title change edit break reminder blackout label call", a: "Use the pencil beside the name, on its card in the Planner. Day Details has one too for a reminder of your own. Clear the name to get the first one back.", adv: 1, go: () => { goPane("max"); return document.querySelector("#sugscroll .bk:has(.pen)") || document.querySelector("#sugscroll .bk"); } },
    { n: "Events", x: "find search day observance festival diwali moon sports", a: "Find any day by name, and put it on your calendar.", adv: 1, go: () => { goPane("events"); return $("q").closest(".search"); } },
    { n: "Dates from Events", x: "reminder important date religious religion faith holiday jewish christian islamic hindu canada mexico country group", a: "{C} an event to step it: Off, On Calendar, Reminder, PTO Day, Holiday. The button beside a group's name does all its dates. A Reminder is in the Planner too, and uses no PTO.", adv: 1, go: () => { goPane("events"); $("p-cats").open = true; if (!OPEN.has("relig")) $("cat-relig").click(); return $("cat-relig").closest(".node"); } },
    { n: "Calendar", x: "month day pick add use pto manual hand edit change vacation company holiday approved booked", a: "{C} a workday to use PTO on it, and again to give it back. {R} a day for more, such as a reminder or a company holiday.", go: () => { calTo(); return document.querySelector("#year .month") || $("year"); } },
    { n: "Timeline", x: "line year glance overview view", a: "The year on one line: your breaks, the holidays and your totals.", adv: 1, go: () => { if (!TLON) setView(true); if (NARROW.matches) goPane("cal"); return $("vtog").getClientRects().length ? $("vtog") : $("tlsec"); } },
    { n: "Cal A to Cal D", x: "cals scenario scenarios compare family spouse partner wife husband friend share rename together several", a: "Four plans, to compare or to give one to each person. {C} a Cal\u2019s name again to rename it, and turn on several to see them together.", cmp: 1, go: () => { calTo(); return $("pr-pl"); } },
    { n: "Copy to", x: "compare duplicate what if two plans", a: "Puts this plan in another Cal, where you can change it and compare the two.", cmp: 1, go: () => { calTo(); return $("scn-copy"); } },
    { n: "Shared Breaks", x: "together common overlap family friends same time off find match", a: "With several Cals on, Find Shared Breaks shows the days off they have in common, and the breaks a few more PTO days would make.", cmp: 1, go: () => { goPane("max"); return SHDS ? document.querySelector(".shb") : $("pr-pl"); } },
    { n: "Calendar Legend", x: "key colors icons symbols marks mean meaning clock bolt green gray", a: "Names every color, icon and mark.", go: () => { calTo(); $("lmk").open = true; if ($("keypop").hidden) $("key-b").click(); return $("keypop"); } },
    { n: "Save", x: "backup file transfer move device computer phone keep", a: "Keeps your plans in a file. Open brings them back, here or on another device.", go: () => menuTo("menu-save") },
    { n: "Open", x: "restore load import file device", a: "Brings back plans you saved to a file. They replace the plans here.", go: () => menuTo("menu-open") },
    { n: "Print", x: "pdf paper", a: "Prints the detailed plan, or the calendar with 1, 2, 3 or 12 months a page.", go: () => { menuTo(); if ($("menu-print-s").hidden) $("menu-print").click(); return $("menu-print"); } },
    { n: "Share", x: "send link url friend family text message email post social picture pdf copy", a: "Sends the website, a link that opens your plan, or your plan as a PDF, a picture, a calendar file or a request to HR.", go: () => $("share-b") },
    { n: "Export", x: "google outlook apple ical ics sync calendar file download iphone", a: "Makes a file of your breaks that Google Calendar, Outlook and Apple Calendar can open.", go: () => menuTo("menu-exp") },
    { n: "Reset All", x: "start over clear delete erase everything settings plans", a: "Puts everything back to its default. A window asks first and says what goes and what stays. There is no undo.", go: () => menuTo("menu-rall") },
    { n: "Themes", x: "theme colors background picture look art", a: "Colors for the whole page, or a faded picture behind it.", go: () => { menuTo(); if ($("menu-theme-p").hidden) $("menu-theme").click(); return $("menu-theme-p"); } },
    { n: "Light and Dark", x: "mode night color brightness", a: "Switches the page between light and dark.", go: () => $("theme") },
    { n: "Privacy", x: "private data secure security account tracking cookies", a: "What you enter stays in this browser unless you share it.", go: () => menuTo("menu-priv") },
  ];
  const B = $("hs-b"), F = $("hs"), I = $("hs-q"), L = $("hs-l"), A = $("hs-a"), X = $("hs-x");
  const say = t => { const m = { C: ["Click", "Tap"], c: ["click", "tap"], R: ["Right-click", "Press and hold"], r: ["right-click", "press and hold"] }; return esc(t.replace(/\{([CcRr])\}/g, (q, k) => m[k][matchMedia("(pointer: coarse)").matches ? 1 : 0])); };
  // The index: the words of the name, the other words, the answer. A typed word finds one it begins or, from five letters, one a slip away
  const STOP = new Set("how do does i my me a an the to is are can of in on for with and or it what where when you your need want would like add".split(" "));
  const words = t => t.toLowerCase().replace(/[\u2019']/g, "").match(/[a-z0-9]+(?:[/-][a-z0-9]+)*/g) || [];
  for (const h of HELPS) h.w = [[words(h.n), 6], [words(h.x), 4], [words(h.a.replace(/\{.\}/g, "")), 1]];
  const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const s = a.slice(i), t = b.slice(i); return s.slice(1) === t.slice(1) || s.slice(1) === t || s === t.slice(1) || (s[0] === t[1] && s[1] === t[0] && s.slice(2) === t.slice(2)); };
  const find = v => { const all = words(v), some = all.filter(x => !STOP.has(x)), q = some.length ? some : all.slice(-1); if (!q.length) return [];
    const one = (h, x) => Math.max(0, ...h.w.flatMap(([l, n]) => l.map(y => y === x ? n * 1.5 : y.startsWith(x) ? n : x.length > 4 && near(x, y) ? n * 0.6 : 0)));
    const r = HELPS.map(h => { const s = q.map(x => one(h, x)); return { h, n: s.filter(Boolean).length, s: s.reduce((a, b) => a + b, 0) + (h.n.toLowerCase().startsWith(v.trim().toLowerCase()) ? 6 : 0) }; }).filter(o => o.n), most = Math.max(...r.map(o => o.n)), l = r.filter(o => o.n === most), top = Math.max(...l.map(o => o.s));
    return l.filter(o => o.s >= top * 0.3).sort((a, b) => b.s - a.s).slice(0, 7).map(o => o.h); };
  let hits = [], sel = 0, lit = null, at = null, back = false;
  const room = () => { const v = window.visualViewport; F.style.maxHeight = (v ? v.height + v.offsetTop : innerHeight) - B.getBoundingClientRect().bottom - 16 + "px"; };   // above a phone's keyboard
  const dark = () => { if (!lit) return; lit.classList.remove("hslit"); if (lit.dataset.hst) { lit.removeAttribute("tabindex"); delete lit.dataset.hst; } lit = null; };
  const shut = focus => { if (F.hidden) return; F.hidden = true; B.setAttribute("aria-expanded", "false"); if (focus) B.focus(); };
  const label = h => h.n === "Copy to" ? "Copy to\u2026" : h.n === "Reset All" ? rallSay() : h.n === "Reset Cal Settings" ? calcSay() : h.n;   // as the page reads now
  const mark = () => { L.querySelectorAll(".hsr").forEach((b, i) => { b.setAttribute("aria-selected", i === sel); if (i === sel) b.scrollIntoView({ block: "nearest" }); }); if (hits.length) I.setAttribute("aria-activedescendant", "hs-o" + sel); else I.removeAttribute("aria-activedescendant"); };
  const list = () => { const v = I.value.trim(); A.hidden = true; X.hidden = !I.value; hits = v ? find(v) : []; sel = 0; L.hidden = !v; I.setAttribute("aria-expanded", hits.length > 0);
    L.innerHTML = hits.length ? hits.map((h, i) => `<button type="button" class="hsr" role="option" id="hs-o${i}" tabindex="-1" data-i="${i}">${esc(label(h))}</button>`).join("") : `<p class="hsn">Nothing in Help for \u201c${esc(v)}\u201d.</p>`;
    $("hs-s").textContent = !v ? "" : hits.length ? `${hits.length} result${hits.length === 1 ? "" : "s"}` : "No results"; mark(); };
  const answer = h => { L.hidden = true; A.hidden = false; I.setAttribute("aria-expanded", "false"); I.removeAttribute("aria-activedescendant"); A.innerHTML = `<h3>${esc(label(h))}</h3><p>${say(h.a)}</p>${(h.adv && BASIC) || (h.cmp && !CMP) ? `<p class="hsm">This is in ${h.cmp ? "Compare" : "Advanced"}, so the page switches to it.</p>` : ""}<button type="button" class="hsg" data-go="${esc(h.n)}">Take Me There</button>`; A.querySelector(".hsg").focus(); };
  const open = () => { dark(); back = false; if (!$("menu").hidden) $("menu-b").click(); F.hidden = false; B.setAttribute("aria-expanded", "true"); I.value = ""; list(); room(); I.focus(); };
  // The control, opened, in view and outlined. The keyboard goes to it, and Escape comes back to the ?; the outline ends at the next press
  const take = n => { const h = HELPS.find(o => o.n === n); shut(false); dark(); if (h.cmp && !CMP) $("md-c").click(); else if (h.adv && BASIC) $("md-a").click();
    setTimeout(() => { const e = h.go(); if (!e) return; const box = e.closest(".strip > .panel"); if (box) $("strip").scrollLeft += box.getBoundingClientRect().left - $("strip").getBoundingClientRect().left - 1; else if (!e.closest("#mnav, #rng, #keypop, .mast")) e.scrollIntoView({ block: "nearest" });
      lit = at = e; back = true; e.classList.add("hslit"); if (!e.matches("button, input, [tabindex]")) { e.tabIndex = -1; e.dataset.hst = "1"; } e.focus({ preventScroll: true }); }, 60); };
  B.addEventListener("click", () => F.hidden ? open() : shut(true)); I.addEventListener("input", list); X.addEventListener("click", () => { I.value = ""; list(); I.focus(); });
  F.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); if (A.hidden) shut(true); else { list(); I.focus(); } }
    else if (ev.target === I && !L.hidden && hits.length && /^(ArrowDown|ArrowUp|Enter)$/.test(ev.key)) { ev.preventDefault(); if (ev.key === "Enter") answer(hits[sel]); else { sel = (sel + (ev.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; mark(); } } });
  F.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.i) answer(hits[+b.dataset.i]); else if (b.dataset.go) take(b.dataset.go); });
  F.addEventListener("focusout", ev => { if (ev.relatedTarget && !F.contains(ev.relatedTarget) && ev.relatedTarget !== B) shut(false); });
  $("menu-help-p").addEventListener("click", ev => { const b = ev.target.closest("[data-go]"); if (b) { $("menu-b").click(); take(b.dataset.go); } });
  document.addEventListener("pointerdown", ev => { if (!F.contains(ev.target) && !B.contains(ev.target)) shut(false); if (back && !at.contains(ev.target)) back = false; dark(); }, true);
  addEventListener("keydown", ev => { if (ev.key === "Escape" && back) { back = false; dark(); setTimeout(() => B.focus()); } }, true);   // after whatever Escape closes
  addEventListener("resize", () => { if (!F.hidden) room(); }); window.visualViewport?.addEventListener("resize", () => { if (!F.hidden) room(); });
}
// PTO-324: the Key button opens and closes the Calendar Legend; Escape, or a click or tap outside it, closes it.
{ const B = $("key-b"), K = $("keypop");
  const fit = () => { if (!K.hidden) K.style.maxHeight = Math.max(160, document.querySelector(".main").clientHeight - 74) + "px"; };   // PTO-299: with Other Marks open it scrolls rather than run over the tabs of a phone
  const set = on => { K.hidden = !on; B.setAttribute("aria-expanded", on); fit(); }; addEventListener("resize", fit);
  B.addEventListener("click", () => set(K.hidden));
  B.addEventListener("keydown", ev => { if (ev.key === "Escape" && !K.hidden) { ev.preventDefault(); set(false); } });
  document.addEventListener("pointerdown", ev => { if (!K.hidden && !$("keyfab").contains(ev.target)) set(false); });
}
MQ.addEventListener?.("change", () => { if (!ROOT.dataset.theme) { paintTheme(); paintArt(); } });   // still following the device
paintTheme();

// ---------- PTO-020: Starting Date panel ----------
// Full Year ("New Year" until v0.6.k) is the page as it always was. Specific Date holds a date; Today stamps the current one. The date is
// kept with the plan, so a plan opened a week later still starts where it did (Lief, chat 30). The tables begin
// on January 1 of the first year, so an earlier date, today included, becomes that day.
const startIdx = v => { const i = mandIdx(v); return i !== null && inRange(i) ? i : null; };
const isoOf = i => { const d = dateOf(i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function startSync() { ST = S.start.d ? startIdx(S.start.d) : null; if (ST === null) S.start.d = S.start.e = null; EN = S.start.e ? startIdx(S.start.e) : null; if (EN === null || EN < ST) { EN = null; S.start.e = null; } }
function startSet(iso, y, e = null) {
  S.start.d = iso; S.start.e = e; startSync();
  viewYears(ST !== null ? rngFrom() : y != null ? [].concat(y) : [...YS]); if (ST === null) rngKeep(); selDay = openDay(); PGL.clear(); KEEP.clear();
  prune(); renderStart(); renderSchedule(); renderTree(); baseChanged(); if (ST !== null) startShow(); else calTop();
}
const rngFrom = () => { const a = startYear(), b = EN !== null ? yearOf(EN) : Math.max(a, ...YS); return YEARS.filter(y => y >= a && y <= b); };   // PTO-460: from a date on, the last year shown stays
// Lief, chat 30: a new starting date removes the PTO picked before it, so when
// there is something to lose the change waits for a Confirm click; a click anywhere else drops it.
let startPend = null;
function startAsk(iso, y, e = null, keep) {
  const i = iso ? startIdx(iso) : null, z = e ? startIdx(e) : null, out = k => i !== null && (k < i || (z !== null && k > z)), n = ptoDays().filter(out).length, m = [...PRE].filter(out).length, shut = () => keep || rngShut(true);
  if (iso === S.start.d && e === S.start.e) { startUnask(); return shut(); }
  if (!n && !m) { startPend = null; startSet(iso, y, e); return shut(); }
  const gone = [n ? plural(n, "PTO day") : "", m ? plural(m, "pre-approved day") : ""].filter(Boolean).join(" and ");
  startPend = { iso, y, e, t: Date.now() };
  $("st-askt").textContent = `This range removes ${gone} outside it.`;
  renderStart();
}
function startUnask() { if (!startPend) return; startPend = null; pkOpen(); renderStart(); }
$("st-ok").addEventListener("click", ev => { ev.stopPropagation(); const p = startPend; startPend = null; if (p) { startSet(p.iso, p.y, p.e); rngShut(true); } });
document.addEventListener("click", ev => { if (startPend && Date.now() - startPend.t > 400 && !ev.target.closest("#st-ask")) startUnask(); });   // not the click that left the date field
// PTO-340 (Lief, chat 95): Prorate PTO, and the day PTO renews, under the ranges. The menu stays open: the line under the box says what it comes to
function renderPro() { const c = $("pro-c"), y = proY(), r = $("rn-in"), f = $("pro-row"), off = ST === null; $("pro-w").hidden = isAcc(); c.setAttribute("aria-checked", !!S.pro); if (f.hidden !== off) { f.hidden = off; if (off) f.open = false; foldFit(); }
  $("pro-s").textContent = S.pro && y !== null ? `${balAmt(grantOf(y))} of ${bal(balIn(y, "grant"))} in ${pyName(y)}` : "A part-year share of Available";
  c.dataset.tip = "For a year you join partway: you get that part of a full year\u2019s PTO." + (y === null ? "" : ` Now ${balAmt(grantOf(y))} of ${bal(balIn(y, "grant"))}, from ${idxShow(proI())}.`);
  if (document.activeElement !== r) { r.value = useShow(renewAt()); r.removeAttribute("aria-invalid"); r.title = ""; } }
$("pro-c").addEventListener("click", () => { S.pro = S.pro ? null : isoOf(Math.max(0, TODAY_I)); ptoChanged(); });   // PTO-622 (Lief, 12/27/2026): a switch in PTO Year, a submenu of PTO Balance; a pill in a row of the box from v2.1.51
{ const i = $("rn-in"); mdOn(i);
  i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); i.blur(); } }); i.addEventListener("focus", () => i.select()); i.addEventListener("mouseup", e => e.preventDefault());
  i.addEventListener("change", () => { const u = useParse(i.value.replace(/\/$/, "")); if (u === undefined) { i.setAttribute("aria-invalid", "true"); i.title = "Enter a month and day as mm/dd"; return; } S.renew = u && !(u.m === 1 && u.d === 1) ? u : null; i.removeAttribute("aria-invalid"); ptoChanged(); });
  i.addEventListener("blur", () => { if (!i.hasAttribute("aria-invalid")) renderPro(); }); }
function renderStart() { paintYearPills(); $("st-ask").hidden = !startPend; if (!startPend && $("rng").hidden) pkOpen(); pkSync(); }
// The calendar opens on the starting date, brought to the middle of the view (its month to the top until v2.0.52); the Timeline takes it to its line (see)
function startShow() { if (ST !== null) see(CELLS.get(ST), { block: "center" }); }
// PTO-460 (Lief, chat 96): the range picker, shown while Custom Range is the choice. Choosing it sets today to the end of next year; the first day is the field in hand until another is picked or
// typed, or Tab; then the last. PK: on, shown; m the first month drawn, n how many; a and b the days; w the field in hand; h the day under the pointer; f the keyboard's day.
const PK = { on: false, m: 0, a: null, b: null, w: "a", h: null, f: null, n: 2 }, pkMin = () => Math.max(0, TODAY_I), pkMo = i => { const d = dateOf(i); return d.getFullYear() * 12 + d.getMonth(); };
const pkTo = m => { PK.m = Math.max(pkMo(pkMin()), Math.min(YLAST * 12 + 12 - PK.n, m)); };
function pkOpen() { PK.a = ST; PK.b = ST === null ? null : EN ?? dayIndex(Math.max(...YS) + 1, 0, 1) - 1; PK.h = null; PK.on = ST !== null; PK.w = "a"; PK.f = Math.max(pkMin(), PK.a ?? 0); pkTo(pkMo(PK.f)); }
function pkBuild() { let o = ""; const lo = pkMin();
  for (let k = 0; k < PK.n; k++) { const y = Math.floor((PK.m + k) / 12), m = (PK.m + k) % 12, a = dayIndex(y, m, 1), z = dayIndex(y, m + 1, 1);
    o += `<section aria-label="${MNAMES[m]} ${y}"><h4>${MNAMES[m]} ${y}</h4><div class="pkg">${DAYNAMES.map(d => `<b>${d[0]}</b>`).join("")}${"<span></span>".repeat(dowOf(a))}`;
    for (let i = a; i < z; i++) o += `<button type="button" data-i="${i}"${i < lo ? " disabled" : ""} tabindex="-1" aria-label="${DAYNAMES[dowOf(i)]}, ${MSH[m]} ${i - a + 1}, ${y}">${i - a + 1}</button>`; o += "</div></section>"; }
  $("pk-m").innerHTML = o; const lm = pkMo(lo), hm = YLAST * 12 + 12 - PK.n; for (const b of $("pk-nav").querySelectorAll("button")) b.disabled = +b.dataset.d < 0 ? PK.m <= lm : PK.m >= hm; pkPaint(); }
function pkPaint() { let f = null, a = PK.w === "a" && PK.h !== null ? PK.h : PK.a, e = PK.w === "b" && PK.h !== null && PK.h >= PK.a ? PK.h : PK.b; if (e !== null && e < a) e = null;
  for (const b of $("pk-m").querySelectorAll("button")) { const i = +b.dataset.i; b.className = (i === a ? "ea " : "") + (i === e ? "eb " : "") + (e !== null && i >= a && i <= e && e > a ? "in " : "") + (i === TODAY_I ? "td" : ""); b.setAttribute("aria-pressed", i === PK.a || i === PK.b); b.tabIndex = -1; if (i === PK.f) f = b; }
  (f || $("pk-m").querySelector("button:not(:disabled)")).tabIndex = 0; $("st-in").classList.toggle("act", PK.w === "a"); $("en-in").classList.toggle("act", PK.w === "b");
  $("pk-t").textContent = (PK.b === null ? `From ${idxShow(PK.a)}` : `${plural(PK.b - PK.a + 1, "day")}`) + (PK.w === "a" ? ". Pick the first day" : ". Pick the last day"); }
// the field in hand; it takes the focus where a mouse is used (on a phone the keyboard would cover the days)
function pkAim(w) { PK.w = w; const i = $(w === "a" ? "st-in" : "en-in"); if (matchMedia("(pointer: fine)").matches) i.focus({ preventScroll: true }); pkPaint(); }
function pkSync() { const act = document.activeElement; for (const [id, v] of [["st-in", PK.a], ["en-in", PK.b]]) { const i = $(id); if (act === i && i.value) continue; i.value = v === null ? "" : idxShow(v); i.removeAttribute("aria-invalid"); i.title = ""; } if (!$("rng").hidden) pkPlace(); }
function pkTake(keep) { startAsk(isoOf(PK.a), null, isoOf(PK.b), keep); }
function pkDay(i) { PK.h = null; PK.f = i;
  if (PK.w === "a" || i < PK.a) { PK.a = i; if (PK.b !== null && PK.b < i) PK.b = null; $("st-in").value = idxShow(i); $("en-in").value = PK.b === null ? "" : idxShow(PK.b); pkAim("b"); if (PK.b !== null) pkTake(true); }
  else { PK.b = i; $("en-in").value = idxShow(i); pkPaint(); pkTake(); } }
// where the menu stands: the list under its button, at the side of it that holds still as its dates change (the right from 1200px), and there it stays; the picker opens beside it, at the right or, where the window ends, the left; under it on a phone
function pkPlace() { const M = $("rng"), n = innerWidth < 800 ? 1 : 2, c = M.classList; if (n !== PK.n) { PK.n = n; pkTo(PK.m); } c.toggle("one", n === 1); c.remove("pk", "lf"); M.style.left = "0"; const q = M.getBoundingClientRect(); let x = Math.min(innerWidth >= 1200 ? $("rbox").offsetWidth - q.width : 0, innerWidth - 16 - q.right);
  if (PK.on) { c.add("pk"); pkBuild(); const w = M.offsetWidth - q.width; if (n === 2 && q.left + x + q.width + w > innerWidth - 16) { if (q.left + x - w >= 16) { c.add("lf"); x -= w; } else x = innerWidth - 16 - q.right - w; } } M.style.left = Math.max(16 - q.left, x) + "px"; }
{ const G = $("pk-m"), day = ev => ev.target.closest("button[data-i]:not(:disabled)");
  G.addEventListener("click", ev => { const b = day(ev); if (b) pkDay(+b.dataset.i); });
  G.addEventListener("pointerover", ev => { const b = day(ev), h = b ? +b.dataset.i : null; if (h !== PK.h) { PK.h = h; pkPaint(); } }); G.addEventListener("pointerleave", () => { if (PK.h !== null) { PK.h = null; pkPaint(); } });
  G.addEventListener("keydown", ev => { const b = day(ev); if (!b) return; const i = +b.dataset.i, d = dateOf(i), st = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, PageUp: -new Date(d.getFullYear(), d.getMonth(), 0).getDate(), PageDown: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() }[ev.key]; if (!st) return;
    ev.preventDefault(); PK.f = Math.max(pkMin(), Math.min(NDAYS - 1, i + st)); PK.h = PK.f; const m = pkMo(PK.f); if (m < PK.m) pkTo(m); else if (m >= PK.m + PK.n) pkTo(m - PK.n + 1); pkBuild(); G.querySelector('[tabindex="0"]').focus(); });
  // PTO-638 (Lief, 12/28/2026): the wheel over the picker moves its months, one a notch (a trackpad's small steps are added up); the page behind stays, at the first and the last month too
  let roll = 0; G.closest(".rpk").addEventListener("wheel", ev => { if (ev.ctrlKey || ev.shiftKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return; ev.preventDefault();
    const by = ev.deltaY * (ev.deltaMode ? 40 : 1); roll = roll * by < 0 ? by : roll + by; if (Math.abs(roll) < 80) return; const was = PK.m; pkTo(PK.m + Math.sign(roll)); roll = 0; if (PK.m === was) return;
    const foc = G.contains(document.activeElement); PK.h = null; pkBuild(); if (foc) G.querySelector('[tabindex="0"]').focus({ preventScroll: true }); }, { passive: false });
  $("pk-nav").addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; pkTo(PK.m + +b.dataset.d); pkBuild(); });
  const A = $("st-in"), B = $("en-in"), bad = (i, m) => { i.setAttribute("aria-invalid", "true"); i.title = m; $("pk-t").textContent = m; return null; };
  const rd = i => { const iso = mandParse(i.value.trim()), k = iso ? startIdx(iso) : null; return k === null || k < TODAY_I ? bad(i, `Enter a date from ${idxShow(pkMin())} to ${idxShow(NDAYS - 1)}`) : k; };
  A.addEventListener("change", () => { if (!A.value.trim()) return pkSync(); const k = rd(A); if (k === null) return; A.removeAttribute("aria-invalid"); PK.a = PK.f = k; if (PK.b !== null && PK.b < k) { PK.b = null; B.value = ""; } pkTo(pkMo(k)); pkBuild(); if (PK.b !== null) pkTake(true); });
  B.addEventListener("change", () => { if (!B.value.trim()) return; if (PK.a === null) return void bad(A, "Enter the first day too"); const k = rd(B); if (k === null) return; if (k < PK.a) return void bad(B, "The last day is before the first"); B.removeAttribute("aria-invalid"); PK.b = k; pkTake(); });
  A.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); B.focus(); } });   // leaving the field takes what is in it
  B.addEventListener("keydown", e => { if (e.key !== "Enter") return; e.preventDefault(); if (!B.value.trim() && PK.a !== null) B.value = idxShow(dayIndex(yearOf(PK.a) + 1, 0, 1) - 1); B.dispatchEvent(new Event("change")); });   // empty: to the end of that year
  for (const i of [A, B]) { maskOn(i); i.addEventListener("focus", () => { i.select(); PK.w = i === A ? "a" : "b"; pkPaint(); }); i.addEventListener("mouseup", e => e.preventDefault()); }
  addEventListener("resize", () => { if (!$("rng").hidden) pkPlace(); }); }

// ---------- PTO-132: pre-approved PTO ----------
// A day or a range, in every mode. Only workdays are kept; nothing before the starting date is taken, but a day already past
// on the real calendar is, because it did use the balance. A day that was picked as PTO becomes pre-approved. The list shows
// runs: days joined across the days off between them.
const PRE_T = "Pre-approved PTO", preName = r => PRENAME.get(r.a) || PRE_T;
const preErr = (m, note) => { $("pre-err").textContent = m; $("pre-err").classList.toggle("note", !!note); };
function preRuns() {
  const out = [];
  for (const k of [...PRE].sort((a, b) => a - b)) { const r = out[out.length - 1];
    let joined = !!r; if (r) for (let j = r.b + 1; j < k; j++) if (!dayOff(j)) { joined = false; break; }
    if (joined) { r.b = k; r.days.push(k); } else out.push({ a: k, b: k, days: [k] }); }
  return out;
}
// The workdays a range (two yyyy-mm-dd) would add as pre-approved, or why it adds none and which field says so. own: the days
// of the run being re-dated, which do not count as already entered.
const before = () => ST !== null && ST >= TODAY_I ? `Nothing before your starting date, ${idxShow(ST)}.` : `Nothing before today, ${idxShow(TODAY_I)}.`;   // PTO-460 (Lief, chat 95): no date before the first one shown
function preDays(a, b, own) {
  if (!a) return { err: `Enter the first day as ${blkFmt()}.`, f: "a" };
  if (!b) return { err: `Enter the last day as ${blkFmt()}, or leave it empty for a single day.`, f: "b" };
  const ia = startIdx(a), ib = startIdx(b);
  if (ia === null || ib === null) return { err: `The calendar runs ${idxShow(0)} to ${idxShow(NDAYS - 1)}.`, f: ia === null ? "a" : "b" };
  if (ib < ia) return { err: "The last day is before the first.", f: "b" };
  if (ia < floorI()) return { err: before(), f: "a" };
  if (EN !== null && ib > EN) return { err: `Nothing after the last day of your range, ${idxShow(EN)}.`, f: ia > EN ? "a" : "b" };
  if (ib - ia > 184) return { err: "A range can cover six months at most.", f: "b" };
  const days = []; for (let k = ia; k <= ib; k++) if (!dayOff(k) && !WRK.has(k) && (!PRE.has(k) || (own && own.has(k)))) days.push(k);
  if (!days.length) return { err: ia === ib && PRE.has(ia) ? "That day is already entered." : range(ia, ib).some(wrkAt) ? "Blackout has you working then, with no PTO." : "No workdays there: non-workdays, holidays, or days already entered.", f: "a" };
  return { days };
}
// PTO-737 (Lief, 01/02/2027): a year is asked for only while more than one is shown; a date typed without one is in the year shown, or with several in the current one. A last day is in its first day's year, or
// the next where it would stand before it by then and the dates stay within six months (12/28 to 01/02). One year shown, a saved date of another year still says its year.
const blkFmt = () => YS.size > 1 ? "mm/dd/yy" : "mm/dd", blkShow = iso => iso && YS.size < 2 && +iso.slice(0, 4) === homeY() ? iso.slice(5).replace("-", "/") : mandShow(iso);
function blkParse(v, from, roll) { const r = /^(\d{1,2}\/\d{1,2})\/?$/.exec(v); if (!r) return mandParse(v); const y = from ? +from.slice(0, 4) : YS.size > 1 ? Math.max(YEAR, yearOf(TODAY_I)) : homeY(), iso = mandParse(`${r[1]}/${y}`);
  if (roll && from && iso && mandIdx(iso) < mandIdx(from)) { const n = mandParse(`${r[1]}/${y + 1}`); if (n && mandIdx(n) - mandIdx(from) <= 184) return n; } return iso; }
function renderPre() { const bo = S.mand.list.length > 0 || PRE.size > 0; foldSay($("bof-l"), "Blackout", bo); renderMand();
  const el = $("mand-list"), runs = preRuns(); el.innerHTML = "";
  for (const k of [...PRENAME.keys()]) if (!runs.some(r => r.a === k)) PRENAME.delete(k);   // a title goes with its run
  // PTO-408 (Lief, chat 87): a Teacher or Manufacturer row is listed only in the year shown (its first day's); it stays in the plan
  const shown = r => !r.t || (mandIdx(r.a) === null ? true : (YS.has(yearOf(mandIdx(r.a))) && (mandIdx(r.b) ?? Infinity) >= floorI()));   // PTO-460: one gone by is not listed
  const rows = [...runs.map(r => ({ pto: true, r, a: r.a, name: preName(r) })), ...S.mand.list.filter(shown).map(r => ({ pto: false, r, a: mandIdx(r.a), name: r.name }))]
    .sort((x, y) => (x.a ?? Infinity) - (y.a ?? Infinity));   // by first day; a row with no first day last
  const field = (cls, label, val, ph) => { const i = noFill(document.createElement("input")); i.type = "text"; i.className = cls; i.setAttribute("aria-label", label); i.value = val;
    if (cls === "mname") { i.maxLength = 24; i.placeholder = ph; } else { const md = YS.size < 2 && val.length < 6; i.maxLength = md ? 5 : 10; i.placeholder = md ? "mm/dd" : "mm/dd/yy"; i.inputMode = "numeric"; md ? mdOn(i) : maskOn(i); }   // the slashes go in as you type (Lief, chat 30)
    return i; };
  // PTO-646 (Lief, 12/30/2026: "Add the Working/Not Working button in between the date input fields and add button. Make it a toggle with Not Working as default. A new label is needed"): one button that
  // reads Off Work or At Work, and a press steps it to the other. A line saved with PTO on before v2.2.e keeps its days in PRE and on the balance: its button says how many (n), and a press gives them back.
  const kind = (w, what, set, n) => { const b = document.createElement("button"), at = n ? `${n} PTO` : w ? "At Work" : "Off Work"; b.type = "button"; b.className = "mkind" + (n ? " pre" : w ? " wrk" : ""); b.textContent = at;
    b.title = n ? `${plural(n, "PTO day")} on your balance, from an earlier version. Click to give them back` : w ? "You work on these dates, with no PTO allowed. Click for Off Work" : "You are off, at no cost in PTO. Click for At Work";
    b.setAttribute("aria-label", `${what}: ${at}. Change to ${n || w ? "Off Work" : "At Work"}`); b.addEventListener("click", ev => { sxKey = !ev.detail; set(!n && !w); }); return b; };
  const wName = (n, w) => w && n === "Break" ? "Blackout" : !w && n === "Blackout" ? "Break" : n;   // a row with no name of its own
  const bad = (inp, m) => { inp.setAttribute("aria-invalid", "true"); preErr(m); };
  for (const x of rows) {
    const r = x.r, row = document.createElement("div"); row.className = "mrow" + (x.pto ? " pre" : r.w ? " wrk" : ""); let K; const at = "bo-k" + x.a;
    const nm = field("mname", "Name of the break", x.name, "Break"), A = field("mdate", `${x.name}: first day, ${blkFmt()}`, blkShow(x.pto ? isoOf(r.a) : r.a)), B = field("mdate", `${x.name}: last day, ${blkFmt()}`, blkShow(x.pto ? isoOf(r.b) : r.b));
    const del = document.createElement("button"); del.type = "button"; del.className = "mdel"; del.textContent = "\u00d7"; del.title = "Remove this break"; del.setAttribute("aria-label", `Remove ${x.name}`);
    for (const i of [nm, A, B]) i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); i.blur(); } });
    if (x.pto) {
      nm.addEventListener("change", () => { const v = nm.value.trim(); if (v && v !== PRE_T) PRENAME.set(r.a, v.slice(0, 40)); else PRENAME.delete(r.a); ptoChanged(); });
      // A new first or last day: the run's days go and the workdays of the new range come. A range that adds none is outlined and not applied.
      const redate = () => { const va = A.value.trim(), vb = B.value.trim(), a = blkParse(va), res = preDays(a, vb ? blkParse(vb, a) : a, new Set(r.days));
        if (res.err) return bad(res.f === "b" ? B : A, res.err);
        const name = PRENAME.get(r.a); PRENAME.delete(r.a); r.days.forEach(k => PRE.delete(k)); res.days.forEach(k => { PRE.add(k); unput(k); }); if (name) PRENAME.set(res.days[0], name);
        preErr(""); ptoChanged(); };
      A.addEventListener("change", redate); B.addEventListener("change", redate);
      const toMand = w => { if (S.mand.list.length >= MAND_MAX) return preErr(`${MAND_MAX} lines at most.`);
        const name = wName((PRENAME.get(r.a) || "Break").slice(0, 24), w); PRENAME.delete(r.a); r.days.forEach(k => PRE.delete(k));
        S.mand.list.push({ name, a: isoOf(r.a), b: isoOf(r.b), ...(w ? { w } : {}) }); preErr(`${plural(r.days.length, "PTO day")} back on your balance.`, true); sxFocus = at; schedChanged(); };   // the balance never changes without a word
      del.addEventListener("click", ev => { r.days.forEach(k => PRE.delete(k)); preErr(""); sxFocus = "bo-new"; sxKey = !ev.detail; ptoChanged(); });
      K = kind(false, x.name, toMand, r.days.length);
    } else {
      nm.addEventListener("change", () => { r.name = nm.value.trim() || wName("Break", r.w); schedChanged(); });
      for (const [key, inp] of [["a", A], ["b", B]]) inp.addEventListener("change", () => {   // not a date, or a first day after the last: outlined, left as typed and not applied
        const o = key === "a" ? "b" : "a", ia = A.value.trim() ? blkParse(A.value.trim()) : "", ib = B.value.trim() ? blkParse(B.value.trim(), ia, key === "b") : "", iso = key === "a" ? ia : ib, oiso = key === "a" ? ib : ia, held = oiso === null ? r[o] : oiso, other = mandIdx(held), me = iso ? mandIdx(iso) : null;   // PTO-462: the other day as it stands in its field, so a break moved later, first day first, is taken once both are typed
        if (iso === null) return bad(inp, `Enter a date as ${blkFmt()}.`); if (me !== null && other !== null && (key === "a" ? me > other : me < other)) return bad(inp, "The first day must be on or before the last day.");
        r[key] = iso; r[o] = held; preErr(""); schedChanged(); });
      del.addEventListener("click", ev => { S.mand.list.splice(S.mand.list.indexOf(r), 1); preErr(""); sxFocus = "bo-new"; sxKey = !ev.detail; schedChanged(); });
      K = kind(!!r.w, x.name, w => { if (w) r.w = true; else delete r.w; r.name = wName(r.name, w); preErr(""); sxFocus = at; schedChanged(); });
    }
    K.id = at; row.append(nm, del, A, B, K); el.appendChild(row);
  }
  // Add Blackout, or the new entry it opened. What is typed is kept in SXD across redraws; nothing is added until Enter or Add.
  if (!SXD.open) { const b = document.createElement("button"); b.type = "button"; b.id = "bo-new"; b.className = "mnew"; b.textContent = "+ Add Blackout"; b.setAttribute("aria-label", "Add Blackout"); b.title = "Opens a new entry: a name, its dates, and Off Work or At Work";
    b.addEventListener("click", () => { if (S.mand.list.length >= MAND_MAX) return preErr(`${MAND_MAX} lines at most.`); preErr(""); SXD.open = true; if (!SXD.name && mandOn("leave")) { SXD.lv = true; SXD.name = LEAVE; } sxFocus = SXD.lv ? "bo-a" : "bo-name"; renderPre(); });
    el.appendChild(b); }
  else { const row = document.createElement("div"); row.className = "mrow new"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "New Blackout");
    const nm = field("mname", "Name of a new break", SXD.name, "Name (optional)"), A = field("mdate", `First day of a new break, ${blkFmt()}`, SXD.a), B = field("mdate", `Last day of a new break, ${blkFmt()}, or empty for one day`, SXD.b);
    const go = document.createElement("button"), x = document.createElement("button"); go.type = x.type = "button"; go.className = "mgo"; go.textContent = "Add"; go.setAttribute("aria-label", "Add this break");   // a button as well as Enter: a phone's number pad has no Enter (PTO-646)
    x.className = "mdel"; x.textContent = "\u00d7"; x.title = "Close without adding"; x.setAttribute("aria-label", "Close without adding");
    const ready = () => { go.disabled = !SXD.a.trim(); go.title = go.disabled ? "Type a first day. One day needs no last day" : "Or press Enter"; }; ready();
    nm.id = "bo-name"; A.id = "bo-a"; B.id = "bo-b"; go.id = "bo-go"; x.id = "bo-x";
    const shut = key => { Object.assign(SXD, SXNONE); preErr(""); sxFocus = "bo-new"; sxKey = key; renderPre(); };
    const add = key => { const va = A.value.trim(), vb = B.value.trim(), name = nm.value.trim(); if (!va && !vb) return;
      const a = blkParse(va), b = vb ? blkParse(vb, a, true) : a, fail = (m, f) => bad(f === "b" ? B : A, m);
      for (const i of [A, B]) i.removeAttribute("aria-invalid");
      if (!a) return fail(`Enter the first day as ${blkFmt()}.`, "a"); if (!b) return fail(`Enter the last day as ${blkFmt()}, or leave it empty for a single day.`, "b");
      if (mandIdx(b) < mandIdx(a)) return fail("The last day is before the first.", "b"); if (mandIdx(a) < floorI()) return fail(before(), "a");
      if (S.mand.list.length >= MAND_MAX) return fail(`${MAND_MAX} lines at most.`, "a");
      S.mand.list.push({ name: name || wName("Break", SXD.w), a, b, ...(SXD.lv ? { t: "leave" } : {}), ...(SXD.w ? { w: true } : {}) }); const first = mandIdx(a);
      Object.assign(SXD, SXNONE); sxFocus = "bo-new"; sxKey = key; preErr("");
      schedChanged();
      if (CELLS.get(first)) see(CELLS.get(first), { block: "center", behavior: "smooth" }); };
    for (const [k, i] of [["name", nm], ["a", A], ["b", B]]) { i.addEventListener("input", () => { SXD[k] = i.value; ready(); if ($("pre-err").textContent) { preErr(""); for (const j of [A, B]) j.removeAttribute("aria-invalid"); } });
      i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); add(true); } }); }
    row.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); shut(true); } });   // the entry first, then the fold
    go.addEventListener("click", ev => add(!ev.detail)); x.addEventListener("click", ev => shut(!ev.detail));
    const K = kind(SXD.w, "A new break", w => { SXD.w = w; sxFocus = "bo-kind"; renderPre(); }); K.id = "bo-kind";
    row.append(nm, x, A, B, K, go); el.appendChild(row); }
  if (sxFocus) { const f = $(sxFocus), key = sxKey; sxFocus = ""; sxKey = true; if (f && f.offsetParent !== null) { if (!key) { f.classList.add("byp"); for (const e of ["keydown", "blur"]) f.addEventListener(e, () => f.classList.remove("byp"), { once: true }); }
    f.focus({ preventScroll: true }); (f.closest(".mrow") || f).scrollIntoView({ block: "nearest" }); } }
}

// ---------- wiring ----------
function ptoChanged() { HLB = null; preBuild(); holdSync(); if (TREE_DIRTY) { TREE_DIRTY = false; renderTree(); } renderAuto(); refreshYear(); renderDetail(); renderSugs(); renderPre(); renderSum(); renderMeter(); renderPersonal(); renderInputs(); tlSync(); yrSync(); if (BASIC) paintMode(); }
function baseChanged() { ptoChanged(); }   // the cards are built inside ptoChanged (holdSync): personal anchors depend on the PTO set
function filtersChanged() { ptoChanged(); renderTree(); }   // what is shown decides the anchors, so the holders are settled again; renderSum: a break is named from what is shown (PTO-139)

// ---------- scenarios (PTO-009) ----------
// Four scenarios, on screen Cal A to Cal D. Each is a whole plan: PTO days per year, the weekly
// schedule, the holiday rows, the PTO days, break names, reminders and the picks in PTO Maxxer.
// There is no save step and no restore step. What is on screen IS the current scenario and is
// written to this browser's localStorage after every change; switching tabs writes the one being
// left and draws the other, so nothing is ever loaded on top of unsaved work. Two actions overwrite
// another scenario: "Copy to", which takes two deliberate clicks, and Open (the menu), which replaces them
// all and asks for a Confirm when any holds data (PTO-328).
// Column widths, open panels and the calendar categories are form, not substance, and are not part
// of a scenario. The theme is kept once, for the page.
// PTO-254, PTO-460 (Lief, chat 95): every day is kept by its calendar date, so plans and plans files read alike whatever years the page holds. In here a day stays a number counted from
// 01/01 of the page's first year: scnOut writes dates, scnIn reads them, and reads what v2.0.51 and before kept (v 1: day numbers under a key that carried the years).
const SCN_KEY = "pto-planner.plans.v2", SCN_OLD = "pto-planner.scenarios.v1.", MODE_ONLY = "pto-planner.light-dark.v1";   // MODE_ONLY: written by the Blog and FAQ (build/static) only where no plans are kept; the plans hold the choice otherwise (theme)
const SCN_NAMES = ["Cal A", "Cal B", "Cal C", "Cal D"], SCN_WAS = [["Plan 1", "Option A"], ["Plan 2", "Option B"], ["Plan 3", "Option C"], ["Plan 4", "Option D"]];   // Cal, short for Calendar (Lief, chat 115). SCN_WAS: the default names of old (Plan 1 to 4 until v2.1.43, Option A to D at v2.1.44)   // PTO-431 (Lief, chat 91): four, the most common family
const SCN = { cur: 0, on: new Set([0]), arm: false, last: "", list: SCN_NAMES.map(() => ({ name: null, data: null, sum: null })) }; CAL_OK = true;
let SCN_DEFAULT = "";
const scnName = k => SCN.list[k].name || SCN_NAMES[k];
const mandRow = r => ({ name: r.name, a: r.a, b: r.b, ...(r.t ? { t: r.t } : {}), ...(r.w ? { w: true } : {}) });
const hKeys = () => PYS.flatMap(y => ["grant", "carry"].filter(k => S.bal[y][k + "H"]).map(k => k + y));   // PTO-050: the figures typed in hours
function snapshot() {
  return { years: YEARS.slice(), weekOff: S.weekOff.map(Boolean), week2: S.week2 ? S.week2.map(Boolean) : null,
    rot: S.rot ? { k: S.rot.k, start: S.rot.start } : null,
    mand: { k: S.mand.k, list: S.mand.list.map(mandRow), ...(Object.keys(S.mand.kept).length ? { kept: Object.fromEntries(Object.entries(S.mand.kept).map(([k, l]) => [k, l.map(mandRow)])) } : {}) },
    bank: Object.fromEntries(BANK.map(h => [h.id, !!S.bank[h.id]])), hol: S.pk || "",   // hol: the package last on; a plan without it was kept before the holidays followed the schedule (PTO-706)
    grant: Object.fromEntries(pyKept().map(y => [y, S.bal[y].grant])), carry: Object.fromEntries(pyKept().map(y => [y, S.bal[y].carry])),
    pin: { mode: S.pin.mode, cad: S.pin.cad, pay: S.pin.pay },
    start: { d: S.start.d, ...(S.start.e ? { e: S.start.e } : {}) }, ...(PYK.pro ? { pro: PYK.pro } : {}), ...(S.hand.v !== null ? { hand: { ...S.hand } } : {}), ...(PYK.renew ? { renew: { ...PYK.renew } } : {}),   // PTO-460
    pre: [...PRE].sort((a, b) => a - b), prename: [...PRENAME],
    cal: { leaf: [...LEAF], ev: [...EVS], uh: [...US_HID], uc: [...US_CAL], ib: BANK.filter(h => INBANK[h.id]).map(h => h.id), st: S.st, sd: [...STD], ...(STWH.size ? { sw: [...STWH].sort((a, b) => a - b) } : {}), ...(CO.size ? { co: [...CO].sort((a, b) => a - b) } : {}) },
    pto: [...PTO].sort((a, b) => a - b),
    pers: PERS.map(p => ({ id: p.id, m: p.m, d: p.d, name: p.name, named: !!p.named, mode: p.mode, ...(p.ic === undefined ? {} : { ic: p.ic }) })),
    brk: [...BRKNAME].map(([k, r]) => [k, { name: r.name, days: (r.days || []).slice(), user: !!r.user, pers: !!r.pers }]),
    hold: holdRows(),   // PTO-195: each PTO day and its kind
    ...(AWAY.length ? { away: AWAY.flatMap((g, n) => g.d.map(i => [i, n, g.a ? 1 : 0])) } : {}),   // PTO-623
    ...(S.hrs.on || S.hrs.len !== null || S.hrs.short !== null ? { hrs: { ...S.hrs } } : {}), ...(PART.size ? { part: [...PART].sort((a, b) => a[0] - b[0]).map(([i, p]) => [i, p.h, p.keep ? 1 : 0]) } : {}),   // PTO-050
    ...(hKeys().length ? { hunit: hKeys() } : {}), ...(S.useBy ? { useBy: { m: S.useBy.m, d: S.useBy.d } } : {}),
    auto: { k: S.auto.k, s: S.auto.s, w: S.auto.w, n: Object.fromEntries(YEARS.concat(S.auto.n[YEAR - 1] === null ? [] : [YEAR - 1]).map(y => [y, S.auto.n[y]])) } };
}
const pyKept = () => PYS.filter(y => y >= YEAR || S.bal[y].grant !== null || S.bal[y].carry !== null);
// One plan with each of its days passed through f. A reminder in one year alone keeps that year ("off" is the page's first).
function scnDays(d, f, first) {
  if (!d || typeof d !== "object") return d;
  const o = { ...d }, one = l => Array.isArray(l) ? l.map(f) : l, row = l => Array.isArray(l) ? l.map(r => Array.isArray(r) ? [f(r[0]), ...r.slice(1)] : r) : l;
  for (const k of ["pre", "pto", "autod"]) if (o[k]) o[k] = one(o[k]); for (const k of ["prename", "part", "hold", "away"]) if (o[k]) o[k] = row(o[k]);
  if (o.rot && typeof o.rot === "object") o.rot = { ...o.rot, start: f(o.rot.start) };
  if (o.cal && typeof o.cal === "object") { o.cal = { ...o.cal }; for (const k of ["sd", "mp", "im"]) if (o.cal[k]) o.cal[k] = row(o.cal[k]); for (const k of ["co", "sw"]) if (o.cal[k]) o.cal[k] = one(o.cal[k]); }
  if (Array.isArray(o.brk)) o.brk = row(o.brk).map(r => Array.isArray(r) && r[1] && typeof r[1] === "object" ? [r[0], { ...r[1], days: one(r[1].days) }] : r);
  if (Array.isArray(o.pers)) o.pers = o.pers.map(r => r && r.mode === "off" && first ? { ...r, mode: first } : r);
  return o;
}
const scnOut = d => scnDays(d, i => Number.isInteger(i) ? isoOf(i) : i, YEAR);
// What is stored, or in a file, as this page counts it; null when it is not a set of plans. Its years may differ from the page's: what lies in the years still here comes over, the days
// of a year that has gone are dropped where the plan is drawn (scnApply), and a new year is empty.
function scnIn(o) {
  if (!o || (o.v !== 1 && o.v !== 2) || !Array.isArray(o.list) || !Array.isArray(o.years) || !o.years.length || !o.years.every(Number.isInteger)) return null;
  const y0 = o.years[0], off = dayIndex(y0, 0, 1), f = o.v === 1 ? i => Number.isInteger(i) ? i + off : i : v => { const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return r ? dayIndex(+r[1], r[2] - 1, +r[3]) : null; };
  const wk = i => Math.floor((i + WEEK0) / 7), flip = (wk(off) % 2 + 2) % 2 === 1;   // the two weeks of a 9/80 are told apart by counting from the first year's first week
  return { ...o, list: o.list.map(L => { if (!L || typeof L !== "object" || !L.data || typeof L.data !== "object") return L; const d = scnDays(L.data, f, o.v === 1 ? y0 : 0);
    if (Array.isArray(d.pers)) d.pers = d.pers.filter(r => r && (!Number.isInteger(r.mode) || YEARS.includes(r.mode))).map(r => r.mode === YEAR ? { ...r, mode: "off" } : r);
    if (flip && Array.isArray(d.week2)) [d.weekOff, d.week2] = [d.week2, d.weekOff];
    if (y0 < YEAR) {   // a year that follows the one before it keeps its figure once that year has gone; a payday run keeps its days
      const g = d.grant && typeof d.grant === "object" ? { ...d.grant } : {}, l = Object.keys(g).map(Number).filter(y => y <= YEAR && g[y] !== null).sort((a, b) => a - b).pop();
      if (l !== undefined && l < YEAR) { g[YEAR] = g[l]; if (Array.isArray(d.hunit) && d.hunit.includes("grant" + l)) d.hunit = [...d.hunit, "grant" + YEAR]; } d.grant = g;
      if (d.pin && /^\d{4}-\d\d-\d\d$/.test(d.pin.pay || "")) { const [y, m, k] = d.pin.pay.split("-").map(Number), i = dayIndex(y, m - 1, k); if (i < 0) d.pin = { ...d.pin, pay: isoOf(i + Math.ceil(-i / 14) * 14) }; } }
    return { ...L, data: d }; }) };
}
// Draw a stored scenario, or the defaults when it holds nothing. Everything read from storage is
// checked on the way in: a damaged entry costs that entry, never the page.
// PTO-489: a name read from a plans file is held to its field's length (a reminder 60; a break has no field and takes the same) and
// loses control characters, which the page's own fields cannot enter
const fileName = (v, n) => String(v ?? "").slice(0, 4 * n).replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, n);
function scnApply(d) {   // the state alone, nothing drawn: tlPlans reads the other plans through it
  const def = JSON.parse(SCN_DEFAULT), arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === "object" ? v : {};
  d = obj(d || def);
  const wk = Array.isArray(d.weekOff) ? d.weekOff : def.weekOff, bank = obj(d.bank), grant = obj(d.grant);
  for (const p of PERS) unplace(p); PERS.length = 0;       // reminders live inside the day lists, so they leave first
  S.weekOff = DAYNAMES.map((_, k) => !!wk[k]);
  S.week2 = Array.isArray(d.week2) && d.week2.length === 7 ? d.week2.map(Boolean) : null;
  S.rot = d.rot && Object.hasOwn(ROT, d.rot.k) && Number.isInteger(d.rot.start) ? { k: d.rot.k, start: d.rot.start } : null;
  const md = obj(d.mand), day = v => typeof v === "string" && mandIdx(v) !== null ? v : "";
  // PTO-338: a row with neither day is dropped (the blank row of v1.0.a and before); in a file of that time a Teacher or Manufacturer list was all the pill's
  const pills = ["teacher", "manu"], mrows = arr(md.list).filter(r => r && typeof r === "object"), old = pills.includes(md.k) && !mrows.some(r => pills.includes(r.t)) ? md.k : null;
  const mread = (l, tag) => l.slice(0, MAND_MAX).map(r => { const t = tag(r); return { name: String(r.name || "Break").slice(0, 24), a: day(r.a), b: day(r.b), ...(t ? { t } : {}), ...(r.w === true ? { w: true } : {}) }; }).filter(r => r.a || r.b);
  S.mand = { k: null, list: mread(mrows, r => MSETS.includes(r.t) ? r.t : old), kept: {} }; SXD.lv = false; if (sxBlank()) Object.assign(SXD, SXNONE);
  for (const k of MSETS) { const l = mread(arr(obj(md.kept)[k]).filter(r => r && typeof r === "object"), () => k); if (l.length && !S.mand.list.some(r => r.t === k)) S.mand.kept[k] = l; }   // PTO-411
  mandNorm();
  mandBuild();
  for (const h of BANK) S.bank[h.id] = h.id in bank ? !!bank[h.id] : def.bank[h.id];
  // PTO-692 (Lief, 12/31/2026): the readers of plans older than v0.8.71, the first version on ptomaxxer.com, are gone: a plan with no pin (PTO-095), with `major`, with no `hold`
  // (pto, cal.mp, autod, pick), a hold row of kind "a", and one Days to Use figure for every year. No version since has written them.
  const carry = obj(d.carry), pn = obj(d.pin), num = v => typeof v === "number" && v >= 0 && v <= 8784 ? v : null;
  S.bal[YEAR - 1] = { grant: num(grant[YEAR - 1]), carry: num(carry[YEAR - 1]) };
  for (const y of YEARS) S.bal[y] = { grant: num(grant[y]), carry: num(carry[y]) };
  S.pin = { mode: pn.mode === "accrued" ? "accrued" : "granted", cad: PAYCAD.includes(pn.cad) ? pn.cad : "semi",
    pay: typeof pn.pay === "string" && mandIdx(pn.pay) !== null ? pn.pay : null };
  const sd = obj(d.start); S.start = { d: typeof sd.d === "string" && startIdx(sd.d) !== null ? sd.d : null, e: typeof sd.e === "string" ? sd.e : null }; startSync();
  S.pro = typeof d.pro === "string" && startIdx(d.pro) !== null ? d.pro : null; { const h = obj(d.hand), v = num(h.v); S.hand = { v, H: v !== null && !!h.H }; }
  { const r = obj(d.renew), u = Number.isInteger(r.m) && Number.isInteger(r.d) ? useParse(`${r.m}/${r.d}`) : null; S.renew = u && !(u.m === 1 && u.d === 1) ? u : null; }
  { const h = obj(d.hrs), ok = v => typeof v === "number" && v >= 1 && v <= 24 ? v : null; S.hrs = { on: !!h.on, len: ok(h.len), short: ok(h.short) };   // PTO-050
    for (const k of arr(d.hunit)) { const m = /^(grant|carry)(\d{4})$/.exec(k); if (m && S.bal[m[2]] && S.bal[m[2]][m[1]] !== null) S.bal[m[2]][m[1] + "H"] = true; } }
  startOld(sd, num, arr(d.hunit));
  { const u = obj(d.useBy); S.useBy = Number.isInteger(u.m) && Number.isInteger(u.d) ? useParse(`${u.m}/${u.d}`) || null : null; if (S.useBy && useIsDef(S.useBy)) S.useBy = null; }   // PTO-038
  if (d.co === false) { for (const y of YEARS) { S.bal[y].carry = null; delete S.bal[y].carryH; } }   // a plan kept with Carryover switched off, before v2.0.37: it reads as it did
  // PTO-633: a plan of v2.2.z or before. Important (2) is a Reminder, and a state that is the default now is not kept; an Important day of the user's own (cal.im) is a reminder (a Company Holiday, where it was set to Holiday)
  LEAF.clear(); EVS.clear(); const okT = v => v === T_REM || v === T_ON || v === T_OFF, cal = { ...obj(d.cal) }, setT = (id, v) => { v === BY_ID.get(id).t0 ? EVS.delete(id) : EVS.set(id, v); }, imD = new Set();
  if (Array.isArray(cal.im)) { let n = arr(d.pers).reduce((m, r) => Math.max(m, +r?.id || 0), 0); const co = [...arr(cal.co)], pers = [...arr(d.pers)];
    for (const r of cal.im) if (Array.isArray(r) && Number.isInteger(r[0]) && inRange(r[0])) { const t = dateOf(r[0]), y = yearOf(r[0]); imD.add(r[0]); if (r[2] === T_OFFICIAL) co.push(r[0]); else pers.push({ id: ++n, m: t.getMonth() + 1, d: t.getDate(), name: typeof r[1] === "string" ? r[1].slice(0, 60) : "", named: !!r[1], mode: oneMode(y) }); }
    cal.co = co; d = { ...d, pers }; }
  for (const r of arr(cal.leaf)) if (Array.isArray(r) && leafCI(r[0]) && okT(r[1])) LEAF.set(leafCI(r[0]), r[1]);
  for (const r of arr(cal.ev)) if (Array.isArray(r) && BY_ID.has(r[0]) && (okT(r[1]) || r[1] === T_OFFICIAL) && (r[1] >= T_REM || !NO_MAJOR.has(topOf(BY_ID.get(r[0]).home)))) setT(r[0], r[1] === T_REM && NO_MAJOR.has(topOf(BY_ID.get(r[0]).home)) ? T_ON : r[1]);
  US_HID.clear(); for (const k of arr(cal.uh)) if (k === "in" || BANK_BY_ID[k]) US_HID.add(k);
  US_CAL.clear(); for (const k of arr(cal.uc)) if (BANK_BY_ID[k] && !US_HID.has(k)) US_CAL.add(k);
  CYC.clear(); for (const h of BANK) INBANK[h.id] = Array.isArray(cal.ib) ? cal.ib.includes(h.id) : !!S.bank[h.id];   // a plan kept before PTO-178: the set as saved
  if (LEAF.size) { const was = [...BY_ID.values()].map(e => [e, e.tier]); LEAF.clear(); for (const [e, t] of was) t === e.t0 ? EVS.delete(e.id) : EVS.set(e.id, t); }   // PTO-177: a subcategory no longer holds a state
  S.st = typeof cal.st === "string" && ST_BY[cal.st] ? cal.st : ""; STD.clear();   // PTO-185: the state, and its days that are ticked
  skyPlace();
  S.pk = PKG_MATCH.includes(d.hol) ? d.hol : ""; { const was = typeof d.hol !== "string" ? pkgNear(pkgWas, S.bank) : null; if (was) S.pk = was.pk.k || ""; bankPlace(); if (was) bankFollow(was, S.bank, INBANK); }   // PTO-706: a plan kept by v2.2.35 or before
  if (S.st) for (const r of arr(cal.sd)) if (Array.isArray(r)) { const q = stFree().find(d => d.i === r[0]); if (q) STD.set(r[0], q.e.id); }
  STWH.clear(); if (S.st) for (const i of arr(cal.sw)) if (stDays().some(d => d.i === i)) STWH.add(i);   // PTO-729
  CO.clear(); for (const i of arr(cal.co)) if (Number.isInteger(i) && inRange(i)) CO.add(i);   // PTO-212
  stRead();
  offBuild(true);   // PTO-190: the days the Official events make days off
  PRE.clear(); for (const i of arr(d.pre)) if (Number.isInteger(i) && inRange(i)) PRE.add(i);
  PRENAME.clear(); for (const e of arr(d.prename)) if (Array.isArray(e) && Number.isInteger(e[0]) && typeof e[1] === "string") PRENAME.set(e[0], e[1].slice(0, 40));
  // PTO-195: the PTO days and their kinds, from `hold`. holdSync then settles whatever no longer fits.
  PTO.clear(); HOLD.clear();
  { const okE = id => BY_ID.has(id) || (typeof id === "string" && !!BANK_BY_ID[id.slice(1)]), okD = i => Number.isInteger(i) && inRange(i) && !PRE.has(i);
    for (const r of arr(d.hold)) { if (!Array.isArray(r) || !okD(r[0])) continue; const k = r[1], a = !!r[3]; if (k === "e" && imD.has(r[0])) { put(r[0], { k: "h", a }); continue; }   // PTO-633: holdSync gives it to its reminder
        if (k === "h") put(r[0], { k: "h", a }); else if (k === "c") put(r[0], { k: "c", a, s: r[4] === "L" || r[4] === "R" ? r[4] : undefined });   // no side kept (a plan of v0.7.48 to v0.7.56): holdSync gives it one (N9)
        else if ((k === "e" && okE(r[2])) || (k === "r" && Number.isInteger(r[2]))) put(r[0], { k, id: r[2], a }); } }
  { const m = new Map(); for (const r of arr(d.away)) if (Array.isArray(r) && Number.isInteger(r[0]) && inRange(r[0])) { if (!m.has(r[1])) m.set(r[1], { d: [], a: !!r[2] }); m.get(r[1]).d.push(r[0]); } AWAY = [...m.values()]; for (const g of AWAY) g.d.sort((x, y) => x - y); }   // PTO-623
  PART.clear(); for (const r of arr(d.part)) if (Array.isArray(r) && Number.isInteger(r[0]) && inRange(r[0]) && typeof r[1] === "number" && r[1] > 0 && r[1] < 24) PART.set(r[0], { h: r[1], keep: !!r[2] });
  { const a = obj(d.auto); const okN = v => Number.isInteger(v) && v >= 0 && v <= 366 ? v : null;   // PTO-290: one figure for each year
    clearTimeout(AUTOT); AUTOSEEN = { sig: null, l: [] };
    const kOk = k => AUTO_K.some(x => x[0] === k) ? k : null, w = a.w;
    S.auto = { k: kOk(a.k), s: kOk(a.s) || kOk(a.k) || "bal", w: Array.isArray(w) && Number.isInteger(w[0]) && w[0] >= 0 && w[0] < 12 && Number.isInteger(w[1]) && w[1] >= AUTO_MIN && w[1] < 12 ? [w[0], w[1]] : [...AUTO_ALL], n: Object.fromEntries(PYS.map(y => [y, okN(obj(a.n)[y])])) }; }
  for (const r of arr(d.pers)) {
    if (!r || !useParse(mmdd(r.m, r.d)) || PERS.some(p => p.m === r.m && p.d === r.d)) continue;
    const p = { id: +r.id || ++persSeq, m: r.m, d: r.d, name: (r.named && fileName(r.name, 60)) || $("pers-form").dataset.default, named: !!r.named,
      mode: MODES.includes(r.mode) ? r.mode : MODES[0], ev: [], ic: r.ic === "" || REMSET.some(x => x.id === r.ic) ? r.ic : undefined };
    persSeq = Math.max(persSeq, p.id); place(p); PERS.push(p);
  }
  PERS.sort((a, b) => a.m - b.m || a.d - b.d);
  BRKNAME.clear(); for (const e of arr(d.brk)) if (Array.isArray(e) && e[1] && typeof e[1].name === "string")
    BRKNAME.set(e[0], { name: fileName(e[1].name, 60) || "Break", days: arr(e[1].days).slice(), user: !!e[1].user, pers: !!e[1].pers });
}
// A plan of v2.0.51 or before with a starting date and a figure typed for it: what was in the balance that day (bal) and what was still to come that year (per). It keeps its totals: granted, as
// the year's Carryover and Available; accrued, as Prorate PTO with what is in hand. The next year keeps the figure it showed.
function startOld(sd, num, hu) {
  const b = num(sd.bal), q = num(sd.per); if (ST === null || (b === null && q === null)) return;
  const y = startYear(), un = k => hu.includes(k) ? dayLen() : 1, g = balIn(y, "grant"), end = dayIndex(y + 1, 0, 1), all = end - dayIndex(y, 0, 1), r2 = v => Math.round(v * 100) / 100, nx = S.bal[y + 1];
  if (nx && nx.grant === null) nx.grant = q === null ? r2(g) : Math.min(366, R0(q / un("per") * all / (end - ST)));
  if (!isAcc()) { S.bal[y] = { grant: q === null ? 0 : r2(q / un("per")), carry: b === null ? balIn(y, "carry") + g : r2(b / un("bal")) }; return; }
  // accrued: Available and Carryover are set so that the date and the year's end read as they did (Prorate PTO with what is in hand until v2.0.54)
  const P = payDays(y), past = P.length ? P.filter(p => p <= ST).length / P.length : 0, had = b === null ? balIn(y, "carry") + g * past : b / un("bal"), to = q === null ? g * (1 - past) : q / un("per"), gr = past < 1 ? to / (1 - past) : 0;
  S.bal[y] = had - gr * past >= 0 ? { grant: r2(gr), carry: r2(had - gr * past) } : { grant: r2(had + to), carry: null };
}
function applyScenario(d, stay) {   // stay: the view keeps its place (a start date is brought into view otherwise)
  GIVEN.clear(); PEEK.clear(); scnApply(d); AUTOUNDO = null; SELA = BR = null; GRP = new Set();
  candDays = new Set();
  viewYears(ST !== null ? rngFrom() : [...YS]); selDay = openDay(); PGL.clear(); KEEP.clear(); prune(); renderStart(); renderSchedule(); ptoChanged(); filtersChanged(); if (!stay) requestAnimationFrame(startShow);
}
const scnSerial = () => JSON.stringify({ v: 2, years: YEARS, cur: SCN.cur, on: [...SCN.on].sort(), theme: ROOT.dataset.theme || null, list: SCN.list.map(L => ({ ...L, data: scnOut(L.data) })) });
const scnAt = o => { SCN.cur = Number.isInteger(o.cur) && SCN.list[o.cur] ? o.cur : 0; SCN.on = new Set([SCN.cur, ...(Array.isArray(o.on) ? o.on.filter(k => Number.isInteger(k) && SCN.list[k]) : [])]); };   // which plan is worked on, and which are on
// PTO-240: another tab of the page may have changed the other plans since this one last read them, so the stored
// list is read first and only the plan on screen (with the theme and which plan shows) is written over it.
const scnStored = () => { let o = null; try { o = JSON.parse(localStorage.getItem(SCN_KEY)); } catch (e) { o = null; } return scnIn(o); };
function scnTake(L, s) {
  if (!s || typeof s !== "object") return;
  L.name = typeof s.name === "string" && s.name.trim() && !SCN_WAS[SCN.list.indexOf(L)].includes(s.name.trim()) ? s.name.trim().slice(0, 16) : null;   // PTO-597: a default name of old, kept as typed, takes the new default
  L.data = s.data && typeof s.data === "object" ? s.data : null;
  L.sum = L.data && s.sum && Number.isFinite(s.sum.pto) && Number.isInteger(s.sum.off) ? { pto: s.sum.pto, off: s.sum.off, y: s.sum.y && typeof s.sum.y === "object" ? s.sum.y : null, b: Array.isArray(s.sum.b) ? s.sum.b : null, c: Array.isArray(s.sum.c) ? s.sum.c : null } : null;
}
// A tab writes only when its own part changed (the plan on screen, its name, which plan shows, the theme), so a tab that
// only redrew another tab's change never writes it back.
const scnMine = () => JSON.stringify([SCN.cur, [...SCN.on].sort(), SCN.list[SCN.cur], ROOT.dataset.theme || null]);
function scnWrite(nk) { if (SHV) return;   // nk: a plan renamed here, which need not be the one on screen: its name is this tab's
  if (nk === undefined && scnMine() === SCN.last) return;
  const o = scnStored(), nm = nk === undefined ? null : SCN.list[nk].name; if (o) SCN.list.forEach((L, k) => { if (k !== SCN.cur) scnTake(L, o.list[k]); }); if (nk !== undefined) SCN.list[nk].name = nm;
  SCN.last = scnMine();
  try { localStorage.setItem(SCN_KEY, scnSerial()); } catch (e) {}
}
// Fold what is on screen into the current scenario, then write. A scenario identical to the
// defaults is stored as nothing at all, which is what "Empty" on its tab means.
function scnKeep() { if (SHV) return;
  const L = SCN.list[SCN.cur], d = snapshot(), empty = JSON.stringify(d) === SCN_DEFAULT;
  L.data = empty ? null : d;
  L.sum = empty ? null : planSum();
  scnWrite(); scnMulti();
}
// One line, once, where the calendar's years are not those the plans were last kept with; a press or the next opening ends it
const yrSpan = l => l.length > 1 ? `${l[0]} to ${l[l.length - 1]}` : String(l[0]);
function movedSay(was) { const gone = was.filter(y => !YEARS.includes(y)), nw = YEARS.filter(y => !was.includes(y)); if (!gone.length && !nw.length) return;
  $("moved-t").textContent = `The calendar now runs ${yrSpan(YEARS)}. Your plans came with it` + (gone.length ? `; what was in ${yrSpan(gone)} is no longer shown.` : "."); $("moved").hidden = false; }
$("moved-x").addEventListener("click", () => { $("moved").hidden = true; });
function scnLoad() {
  let o = scnStored();
  if (!o) try { const k = Object.keys(localStorage).filter(k => k.startsWith(SCN_OLD)).sort().pop(); o = k ? scnIn(JSON.parse(localStorage.getItem(k))) : null; } catch (e) { o = null; }   // the last window's, kept as it is
  if (!o) { let t = null; try { t = localStorage.getItem(MODE_ONLY); } catch (e) {} if (t === "dark" || t === "light") { modeTo(t); } return; }   // PTO-549 (Lief, chat 106): light or dark chosen on the Blog or FAQ before any plan was kept
  if (o.list.some(L => L && L.data)) movedSay(o.years);
  SCN.list.forEach((L, k) => { scnTake(L, o.list[k]); if (L.data && L.data.hrs && L.data.hrs.on) L.data.hrs.on = false; });   // Lief, chat 90: the page opens in Days; figures typed in hours stay as typed (H2)
  scnAt(o);
  if (o.theme === "dark" || o.theme === "light") { modeTo(o.theme); }
}
// PTO-204 (Lief, chat 59): a plan tab counts the years shown. The sum keeps each year's PTO days and days off (a break's
// days counted in their own years); a plan saved before v0.8.d has only its totals, which show until it is next saved.
function planSum() {
  const y = {}; YEARS.forEach(k => y[k] = [0, 0]);
  ptoDays().forEach(i => { const v = y[yearOf(i)]; if (v) v[0] = RN(v[0] + dayFrac(i)); });
  for (const x of segments()) for (let i = x.a; i <= x.b; i++) if (y[yearOf(i)]) y[yearOf(i)][1]++;
  const b = segments().map(x => [x.b - x.a + 1, ...new Set(x.p.map(yearOf))]);   // PTO-334 U1: each break, whole, with the years of its PTO days
  const c = segments().map(x => { const o = {}; for (let i = x.a; i <= x.b; i++) if (!outR(i)) o[yearOf(i)] = (o[yearOf(i)] || 0) + 1; return [[...new Set(x.p.map(yearOf))], o]; });   // PTO-614: each break, the years of its PTO and its days off in each year
  return { pto: nd(ptoDays().reduce((n, i) => n + dayFrac(i), 0)), off: segments().reduce((s, x) => s + (x.b - x.a + 1), 0), y, b, c };
}
// PTO-334 (Lief, chat 77; review U1): the tab's days off are the summary's: a break counts when it holds a PTO day of a year shown, by its days in the
// years shown (PTO-614; whole until v2.1.79). A plan saved before that has no c and keeps its older figure until it is next saved.
const sumShown = S => { if (!S.y) return S; let pto = 0, off = 0; for (const k of YF.sug) { const v = S.y[k]; if (Array.isArray(v)) { pto += +v[0] || 0; off += v[1] | 0; } }
  if (S.c) off = S.c.reduce((t, x) => { if (Array.isArray(x) && Array.isArray(x[0]) && x[0].some(k => YF.sug.has(k))) for (const k of YF.sug) t += x[1]?.[k] | 0; return t; }, 0);
  else if (S.b) off = S.b.reduce((t, x) => t + (Array.isArray(x) && x.slice(1).some(k => YF.sug.has(k)) ? x[0] | 0 : 0), 0);
  return { pto: nd(pto), off }; };
// PTO-433 (Lief, chats 91 and 92): the plans are a multi-select. SCN.on holds those that are on, never none; SCN.cur is the one of them the page works on: the calendar shows it.
// While several are on the Timeline stacks them (tlDraw), and what belongs to one plan is off: the settings row and the left pane (scnMulti).
function scnShow(k) {   // one plan alone
  if (k === SCN.cur && SCN.on.size === 1) return; amFlush();
  scnKeep(); SCN.on = new Set([k]); if (k !== SCN.cur) scnGo(k); scnKeep(); tlSync(); if (!TLON) refreshYear();
}
function scnGo(k, stay = TLON) { SCN.cur = k; TL.stay = TLON; try { applyScenario(SCN.list[k].data, stay); } catch (e) { applyScenario(null, stay); } }   // PTO-610 (Lief, chat 115): on the Timeline the days hold their place when the page takes another Cal, whatever its range
function scnFlip(k) {   // a plan on or off; the last one on stays
  amFlush(); scnKeep(); if (!SCN.on.has(k)) SCN.on.add(k); else if (SCN.on.size > 1) { SCN.on.delete(k); if (k === SCN.cur) scnGo(Math.min(...SCN.on)); }
  scnKeep(); tlSync(); if (!TLON) refreshYear();
}
const scnMany = () => SCN.on.size > 1 && (TLON || !YRON);   // PTO-592 (Lief, chat 113): the calendar shows several plans too; Year shows the one the page works on

function scnMulti() {
  if (YRON && SCN.on.size > 1) setYr(false);   // PTO-597 (Lief, chat 114): 12 months is for one option; several take the months as they were
  const m = scnMany(), was = document.body.classList.contains("multi"), t = `${["", "", "Two", "Three", "Four"][SCN.on.size] || ""} Cals are on. ${NARROW.matches ? "On the Calendar tab, select" : "Select"} a Cal\u2019s name ${TLON ? "in the Timeline" : "in the figures above the months"} to change its ${NARROW.matches ? "other " : ""}settings.`;
  document.body.classList.toggle("multi", m); for (const e of [...[...$("strip").children].filter(e => SHV || e.id !== "p-amx"), ...$("lpane").querySelectorAll(":scope > .skip, :scope > .pane[data-p='max'] > :not(#p-max), #p-max > :not(#views, #shr)")]) e.inert = m || !!SHV;   // PTO-470: the views stay live, the way out of the Timeline. PTO-483 (Lief, chat 97): so does the Events tab; a step there is the plan the page works on. PTO-605: and Auto Maxxer
  $("multi-p").hidden = !m; $("multi-p").textContent = m ? t : ""; if (m) { $("strip").title = t; $("p-amx").title = ""; } else for (const id of ["strip", "p-amx"]) $(id).removeAttribute("title");   // PTO-597 (Lief, chat 114): said on a hover. p-amx: none of its own, so that the row's is not shown over it
  if (!m) { SHON = false; AMSEEN.clear(); if (SHDS) { paintMany(null); autoMany(); } } else { pfShut(); if (!was) { const r = $("strip"), b = $("p-amx"); if (b.offsetLeft + b.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollLeft = b.offsetLeft + b.offsetWidth - r.clientWidth + 16; } }
  { const c = $("scn-copy"), two = SCN.on.size > 1; c.disabled = two; c.title = two ? "Copy works with one Cal on" : `Copy ${scnName(SCN.cur)} into another Cal`; }
  if (was && !m) ptoChanged();   // the cards are drawn again on the plan the page works on
  if (calMany() !== CAL_ON) { CAL_ON = calMany(); document.body.classList.toggle("cmany", CAL_ON); if (!TLON) refreshYear(); }   // PTO-592: the Timeline redraws the calendar on the way back (setView)
  rowPlans(); czPaint(); paintMore();
}
// PTO-604 (Lief, chat 115): Copy to stands after the last Cal. Pressed it reads Cancel and the other Cals are where the copy may go; the row says which of them hold a plan, since a copy replaces it
function scnArm(on) {
  SCN.arm = on; const c = $("scn-copy"), held = SCN.list.map((L, k) => k !== SCN.cur && L.data ? scnName(k) : "").filter(Boolean);
  if (on) { c.dataset.arm = 1; c.setAttribute("aria-label", "Cancel the copy"); } else { delete c.dataset.arm; c.removeAttribute("aria-label"); }
  document.body.classList.toggle("arming", on); $("pr-s").textContent = on ? `Press the Cal to copy ${scnName(SCN.cur)} into${held.length ? `. In use: ${held.join(", ")}` : ""}` : "";
  scnMulti();
}
function scnCopyTo(k) {
  scnKeep(); const A = SCN.list[SCN.cur], data = A.data ? JSON.parse(JSON.stringify(A.data)) : null;
  scnArm(false); SCN.cur = k; SCN.on = new Set([k]); AMOFF.delete(k);   // PTO-240: plan k becomes the plan on screen before it is written, so the write keeps the copy
  try { applyScenario(data); } catch (e) { applyScenario(null); }
  scnKeep();   // PTO-308 (Lief, chat 66): no message; the plan on screen says it
}
// Renaming (PTO-600, Lief, chat 115: in the row): a press on the only Cal on, which wears the pencil; type, then Enter or click away to keep, Escape to cancel, clear it to get the
// default name back. The field stands over the chip, so nothing moves while it is typed in.
function scnRename(k) {
  const b = $("pr-pl").querySelector(`[data-k="${k}"]`), inp = document.createElement("input");
  noFill(inp); inp.type = "text"; inp.className = "sname"; inp.value = scnName(k); inp.maxLength = 16;
  inp.setAttribute("aria-label", "Name this Cal"); b.after(inp); inp.focus(); inp.select();
  let settled = false;
  const done = keep => {
    if (settled) return; settled = true;
    if (keep) SCN.list[k].name = inp.value.trim() || null; tlSync();
    inp.remove(); if (keep) scnWrite(k); scnKeep();
  };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); done(true); b.focus(); } else if (e.key === "Escape") { e.preventDefault(); done(false); b.focus(); } });
  inp.addEventListener("blur", () => done(true));
}
$("pr-pl").addEventListener("click", ev => {
  const b = ev.target.closest("[data-k]"); if (!b) return; const k = +b.dataset.k;
  if (SCN.arm) { if (k !== SCN.cur) scnCopyTo(k); else scnArm(false); return; }
  if (SCN.on.size === 1 && k === SCN.cur) scnRename(k); else scnFlip(k);
});
$("scn-copy").addEventListener("click", () => scnArm(!SCN.arm));
// PTO-393 (Lief, chat 84), PTO-617 (Lief, chat 117), PTO-727: Reset Cal A settings (Reset Plan, Reset All until v2.2.59) on PTO Boost's title line puts every value in the tool back as the page opens: the plan
// showing takes the defaults. PTO-630 (Lief, 12/28/2026): the Year box goes back to its first choice too, a Custom Range with it, in Basic and in Advanced (kept from v2.1.46
// to v2.1.74, PTO-608). The other plans and the theme stay. A second press confirms, as PTO Days' Reset; only one of the Resets is armed at a time.
$("calcdef").addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); const c = ev.currentTarget;
  if (!c.dataset.arm) { disarmSugClr(); c.style.minWidth = c.offsetWidth + "px"; c.dataset.arm = 1; c.textContent = "Confirm"; c.setAttribute("aria-label", BASIC ? `Confirm putting everything back to its default: ${CALGOES.replace(", its name", "")}` : `Confirm putting ${scnName(SCN.cur)} back to its defaults: ${CALGOES}`); c.t = setTimeout(disarmSugClr, 6000); return; }
  disarmSugClr(); planReset(); });
function planReset() { AMOFF.delete(SCN.cur); SCN.list[SCN.cur].data = null; SCN.list[SCN.cur].name = null; scnClear(); scnKeep(); }
// The plan on screen as the page opens, on its first year; the view keeps its place where the dates shown do not change. BAS: the years Advanced had are not brought back
function scnClear() { const y = Y0(), same = ST === null && YS.size === 1 && YS.has(y); YS.clear(); YS.add(y); if (BAS.ys) { BAS.ys = [y]; for (const k in BAS.yf) BAS.yf[k] = [y]; }
  TL.stay = TLON && same; for (const k in PF.on) PF.on[k] = true; applyScenario(null, true); rngKeep(); if (!same) calTop(); }
// PTO-613 (Lief, chat 115): Reset All Calendars (the menu, after its window; Reset All Plans until v2.2.59): the four plans as the page opens, names too, the first one on alone, and the Year box with them, as with PTO Boost's reset (PTO-630). The theme stays
function scnResetAll() { clearTimeout(scnT); if (SCN.arm) scnArm(false); SCN.list.forEach(L => { L.name = L.data = L.sum = null; }); SCN.cur = 0; SCN.on = new Set([0]); AMOFF.clear(); scnClear();
  scnMulti(); SCN.last = scnMine(); try { localStorage.setItem(SCN_KEY, scnSerial()); } catch (e) {} }   // not scnWrite: it would take the other plans back from storage
document.addEventListener("click", ev => { if (SCN.arm && !ev.target.closest("#pr-pl")) scnArm(false); });
document.addEventListener("keydown", ev => { if (ev.key === "Escape") { if (SCN.arm) scnArm(false); } });
// PTO-113 (Lief, chat 65): Save as (the menu) writes the plans, which of them are on and the theme (what this browser keeps) to
// a file: the system Save dialog (showSaveFilePicker) where the browser has it and the page is not inside another site's frame;
// in the Claude viewer, its downloads capability (the viewer confirms, then saves); elsewhere the browser's ordinary download.
// Open (the menu) opens the system file chooser; a plans file that shares a year with the page replaces the plans, and the Open
// window opens with a line saying what was opened, or why the file was refused. Nothing is sent anywhere.
const diskDefault = () => { const t = new Date(), pad = n => String(n).padStart(2, "0"); return `PTO Maxxer plans ${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}.json`; };
const topLevel = () => { try { return window.self === window.top; } catch (e) { return false; } };
async function diskSave() {
  scnArm(false); scnKeep();
  if (window.showSaveFilePicker && topLevel()) {
    try { const h = await window.showSaveFilePicker({ suggestedName: diskDefault(), types: [{ description: "PTO Maxxer plans", accept: { "application/json": [".json"] } }] });
      const w = await h.createWritable(); await w.write(scnSerial()); await w.close(); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  const data = new TextEncoder().encode(scnSerial()).buffer;
  if (dl) { try { await dl.save({ filename: diskDefault(), data }); return; } catch (e) { if (e && e.code === "declined") return; } }
  try { blobSave(diskDefault(), data, "application/json"); } catch (e) {}
}
const openSay = m => { const w = $("openwin"); $("open-say").textContent = m; if (!w.open) w.showModal(); };
$("disk-file").addEventListener("change", async () => {
  const f = $("disk-file").files[0]; if (!f) return;
  let o = null; try { o = JSON.parse(await f.text()); } catch (e) { o = null; }
  openUnask();
  const yrs = o && Array.isArray(o.years) ? o.years : []; o = scnIn(o);
  if (!o) return openSay(`${f.name} is not a PTO Maxxer plans file; nothing was opened.`);   // PTO-328: years that is not a list was an uncaught error
  if (!yrs.some(y => YEARS.includes(y))) return openSay(`${f.name} holds plans for ${yrSpan(yrs)}; this page plans ${yrSpan(YEARS)}. Nothing was opened.`);   // PTO-254: a file that shares a year is taken
  scnKeep(); const held = SCN.list.map((L, k) => L.data ? scnName(k) : "").filter(Boolean);
  if (!held.length) return openTake(o, f.name);
  openPend = { o, name: f.name, t: Date.now() };
  $("open-askt").textContent = `Opening ${f.name} replaces ${held.length === SCN.list.length ? "all four Cals" : held.join(" and ")}.`;
  $("open-ask").hidden = false; openSay("");
});
// PTO-328 (Lief, chat 76): a plans file is taken at once only when no plan here holds data. Otherwise the Open window asks, as
// Start On does: Confirm takes the file; a click anywhere else shuts the window, and shutting it drops the file.
let openPend = null;
function openUnask() { openPend = null; $("open-ask").hidden = true; }
function openTake(o, name) {
  clearTimeout(scnT); SCN.list.forEach((L, k) => { L.name = null; L.data = null; L.sum = null; scnTake(L, o.list[k]); });
  scnAt(o); AMOFF.clear(); if (moreCals().length) CSEEN = true;
  if (o.theme === "dark" || o.theme === "light") { modeTo(o.theme); }
  try { applyScenario(SCN.list[SCN.cur].data); } catch (e) { applyScenario(null); }
  SCN.last = scnMine(); try { localStorage.setItem(SCN_KEY, scnSerial()); } catch (e) {}   // not scnWrite: it would take the other plans back from storage
  { const gone = o.years.filter(y => !YEARS.includes(y)); if (SCN.on.size > 1) setMode("cmp"); else { scnMulti(); modeKeep(); } const l = CMP ? [] : moreCals(); openSay(`Opened ${name}.` + (l.length ? ` ${andList(l)} ${l.length > 1 ? "are" : "is"} in Compare.` : "") + (gone.length ? ` What was in ${yrSpan(gone)} is not on this calendar.` : "")); }
}
$("open-ok").addEventListener("click", ev => { ev.stopPropagation(); const p = openPend; openUnask(); if (p) openTake(p.o, p.name); });
document.addEventListener("click", ev => { if (openPend && Date.now() - openPend.t > 400 && !ev.target.closest("#open-ask")) $("openwin").close(); });
$("openwin").addEventListener("close", openUnask);
// Every change to a scenario starts with something the user did, so rather than hook each of the
// thirty-odd places state changes, anything the user does schedules a keep. The listeners sit in the
// capture phase, so a handler that stops propagation cannot hide a change from them.
let scnT = 0;
const scnSoon = () => { clearTimeout(scnT); scnT = setTimeout(scnKeep, 150); };
for (const t of ["click", "input", "change", "keydown", "focusout"]) document.addEventListener(t, scnSoon, true);
window.addEventListener("pagehide", scnKeep);
// PTO-240: a change written by another tab of the page. The other plans are taken as stored; the plan on screen is
// drawn again when the other tab changed it; the theme follows.
window.addEventListener("storage", ev => {
  if (ev.key !== SCN_KEY || ev.newValue == null) return;
  const o = scnStored(); if (!o) return;
  const L = SCN.list[SCN.cur], was = JSON.stringify(L.data);
  SCN.list.forEach((M, k) => scnTake(M, o.list[k]));
  if (SHV) { shareBar(); return; }   // PTO-036: the other tab's plans are taken, and the shared plan stays on screen
  if (JSON.stringify(L.data) !== was) { clearTimeout(scnT); try { applyScenario(L.data); } catch (e) { applyScenario(null); }
    const d = snapshot(), empty = JSON.stringify(d) === SCN_DEFAULT;   // what is drawn, folded without a write
    L.data = empty ? null : d; L.sum = empty ? null : planSum(); }
  if (scnMany()) tlSync();
  if ((o.theme === "dark" || o.theme === "light") && o.theme !== ROOT.dataset.theme) { modeTo(o.theme); }
  SCN.last = scnMine(); scnMulti();
});
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") scnKeep(); });
function scnInit() {
  SCN_DEFAULT = JSON.stringify(snapshot());               // taken before anything stored is drawn
  scnLoad();
  if (SCN.list[SCN.cur].data) { try { applyScenario(SCN.list[SCN.cur].data); } catch (e) { applyScenario(null); } }
  SCN.last = scnMine(); scnMulti();
}

// ---------- Share (PTO-036; Lief, 12/31/2026) ----------
// One button, one window: what to share, what the other person will see, then Copy, Save or the device's own share menu. No server: a plan travels in the link, after the #, a part that a
// browser sends to no website. Names the user typed stay out unless the box is ticked. The format of the link, v 1, must be read for as long as links live: a change takes a new number.
const SHARE_AT = "https://ptomaxxer.com/", SHARE_MAX = 16000, SHARE_TXT = 100000, SHARE_KEYS = ["week2", "rot", "mand", "hol", "carry", "pin", "start", "pro", "hand", "renew", "pre", "prename", "pers", "away", "hrs", "part", "hunit", "useBy", "auto"];
const shareName = k => SCN.list[k].name || "", sharePlan = k => k === SCN.cur ? snapshot() : SCN.list[k].data || JSON.parse(SCN_DEFAULT), blkNamed = n => !!n && n !== "Blackout" && n !== "Break";
// The names a plan holds that are not the page's own: the Cal's, the breaks', the reminders', Blackout's and pre-approved PTO's
function shareNames(k) { const d = sharePlan(k); return [...new Set([shareName(k), ...d.brk.filter(r => r[1].user).map(r => r[1].name), ...d.pers.filter(p => p.named).map(p => p.name), ...d.mand.list.map(r => r.name).filter(blkNamed), ...d.prename.map(r => r[1])].filter(Boolean))]; }
// A plan as it is shared: without what is not on screen (the other Blackout lists), and without the names unless they are wanted
function shareOf(k, names) { const d = JSON.parse(JSON.stringify(sharePlan(k))); delete d.mand.kept; if (names) return d;
  d.brk = []; d.prename = []; d.pers = d.pers.map(p => ({ id: p.id, m: p.m, d: p.d, name: "", named: false, mode: p.mode })); d.mand.list = d.mand.list.map(r => ({ a: r.a, b: r.b, name: "Blackout", ...(r.w ? { w: true } : {}) })); return d; }
// Runs draw with the plan as it is shared in place of the one on screen, at once and with nothing drawn on the page, as tlPlans reads the other plans; the page's own plan is then put back
function shareAs(k, names, draw) { if (k === SCN.cur && names) return draw();
  const d = snapshot(), cur = SCN.cur, L = SCN.list[k], n = L.name, want = shareOf(k, names); try { SCN.cur = k; if (!names) L.name = null; tlSettle(want); return draw(); } finally { L.name = n; SCN.cur = cur; tlSettle(d); renderPersonal(); renderSchedule(); ptoChanged(); } }
const shareZip = async (bytes, S, max = Infinity) => { const rd = new Blob([bytes]).stream().pipeThrough(S).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > max) { rd.cancel().catch(() => {}); throw new Error("too long"); } out.push(value); } return new Uint8Array(await new Blob(out).arrayBuffer()); };
// The link: what differs from a new plan, with the schedule, the holidays and the days a year always in it, so that a later change of the defaults moves no plan already sent. A day is the days since
// the one before it of its kind, counted from 01/01 of the page's first year; PTO days come from `hold` alone.
async function shareLink(k, names) { const d = shareOf(k, names), def = JSON.parse(SCN_DEFAULT), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), on = BANK.filter(h => d.bank[h.id]).map(h => h.id), G = new Map();
  for (const r of d.hold) { const q = JSON.stringify(r.slice(1)), g = G.get(q) || { l: [], at: 0 }; g.l.push(r[0] - g.at); g.at = r[0]; G.set(q, g); }
  const o = { v: 1, y: [YEAR, YEARS.length], w: d.weekOff.map(Number).join(""), b: on, g: Object.entries(d.grant).filter(r => r[1] !== null), h: [...G].map(([q, g]) => [JSON.parse(q), g.l]) };
  for (const q of SHARE_KEYS) if (d[q] !== undefined && !same(d[q], def[q])) o[q] = d[q];
  const c = Object.fromEntries(Object.entries(d.cal).filter(([q, v]) => q === "ib" ? !same(v, on) : !same(v, def.cal[q]))); if (Object.keys(c).length) o.cal = c;
  const u = d.brk.filter(r => r[1].user).map(r => [r[0], r[1].name]); if (u.length) o.brk = u; if (names && shareName(k)) o.n = shareName(k);
  return SHARE_AT + "#p=" + btoa(String.fromCharCode(...await shareZip(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream("deflate-raw")))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
// A link is anyone's text. It is read as data: its length is held, before and after it is unpacked; only the fields named here are taken; and scnIn and scnApply then check every value, as they do a
// plans file's. Anything else is an error, and the page stays as it was.
async function shareRead(t) { if (t.length > SHARE_MAX || !/^[\w-]+$/.test(t)) throw new Error("not a plan");
  const o = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await shareZip(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), new DecompressionStream("deflate-raw"), SHARE_TXT)));
  const int = Number.isInteger, day = i => int(i) && Math.abs(i) < 4000, y = o && o.y; if (!o || o.v !== 1 || !Array.isArray(y) || !int(y[0]) || y[0] < 2020 || y[0] > 2100 || !int(y[1]) || y[1] < 1 || y[1] > 5) throw new Error("not a plan");
  const arr = Array.isArray, years = Array.from({ length: y[1] }, (_, k) => y[0] + k), d = {}; if (!years.some(k => YEARS.includes(k))) return { old: true, years };
  for (const q of SHARE_KEYS) if (Object.hasOwn(o, q)) d[q] = o[q];
  if (!/^[01]{7}$/.test(o.w) || !arr(o.b) || !arr(o.g) || !arr(o.h)) throw new Error("not a plan");
  d.weekOff = [...o.w].map(c => c === "1"); d.bank = Object.fromEntries(BANK.map(h => [h.id, o.b.includes(h.id)])); d.grant = Object.fromEntries(o.g.filter(r => arr(r) && int(+r[0]) && typeof r[1] === "number").map(r => [+r[0], r[1]]));
  d.cal = { ...JSON.parse(SCN_DEFAULT).cal }; delete d.cal.ib; if (o.cal && typeof o.cal === "object") for (const q of ["leaf", "ev", "uh", "uc", "ib", "st", "sd", "sw", "co"]) if (Object.hasOwn(o.cal, q)) d.cal[q] = o.cal[q];
  d.brk = (arr(o.brk) ? o.brk : []).filter(r => arr(r) && day(r[0]) && typeof r[1] === "string").map(([i, name]) => [i, { name, days: [], user: true }]);
  d.hold = o.h.flatMap(g => { let i = 0; return arr(g) && arr(g[0]) && arr(g[1]) ? g[1].map(x => [i += day(x) ? x : 9999, ...g[0]]).filter(r => day(r[0])) : []; });
  return { d: scnIn({ v: 1, years, list: [{ data: d }] }).list[0].data, n: fileName(typeof o.n === "string" ? o.n : "", 16) }; }

// The window. SHW: the item chosen, the Cal, whether the names go, the link as last made, and a file that waits for a second press
const SHW = { it: "web", k: 0, names: false, url: "", n: 0, kept: null }, shareSay = (m, stay) => { const e = $("sh-msg"); e.textContent = m; clearTimeout(shareSay.t); if (!stay) shareSay.t = setTimeout(() => e.textContent = "", 6000); };
const SHARES = {
  web: { see: () => ["The address of the website. Your plan stays in this browser."], copy: "Copy Link", title: "PTO Maxxer" },
  link: { see: () => ["Your PTO days, PTO Balance, schedule, holidays and events, and the dates of your reminders and Blackout.", "Anyone who has the link can open it."], names: true, copy: "Copy Link", title: "My PTO plan" },
  doc: { see: () => ["Your breaks, with dates, PTO days, holidays, and events."], names: true, brk: true, save: "Save PDF", title: "My PTO plan",
    make: (k, names) => docPdf(() => shareAs(k, names, docPages)).then(d => d && { name: `PTO Maxxer Detailed Plan ${shareYrs()}.pdf`, data: d, type: "application/pdf" }) },
  pic: { see: () => [`Your calendar for ${shownYears().join(" and ")}, with your totals, PTO days, holidays and breaks.`], names: true, brk: true, save: "Save Picture", title: "My PTO plan",
    make: async (k, names) => { try { await document.fonts.ready; } catch (e) {} const o = { img: await artImage(), pimg: await artImage(true) }, c = shareAs(k, names, () => planCanvas(shownYears(), o)), b = c && await new Promise(ok => c.toBlob(ok, "image/png")); return b && { name: `PTO Maxxer ${shareYrs()}.png`, data: await b.arrayBuffer(), type: "image/png" }; } },
  ics: { see: () => ["Your breaks, each with its PTO days, to add to a calendar."], names: true, brk: true, save: "Save File", title: "My PTO plan", make: async (k, names) => shareAs(k, names, () => calMake("ics")) },
  hr: { see: () => ["Your PTO days from today on, and your PTO Balance. This is the text:"], brk: true, copy: "Copy Text", title: "PTO request" } };
const shareYrs = () => shownYears().join("-"), shareText = () => shareAs(SHW.k, true, requestLines).join("\n"), shareCan = x => { try { return !!navigator.share && (!x || !navigator.canShare || navigator.canShare(x)); } catch (e) { return false; } };
// The typed names that the item chosen would show: a picture and a calendar file name breaks, and no reminder on its own
function shareSeen() { const all = shareNames(SHW.k), pic = SHW.it === "pic"; if (!pic && SHW.it !== "ics" || !all.length) return all;
  const t = shareAs(SHW.k, true, () => calEvents().map(e => pic ? e.t : e.t + e.d).join("\n")) + (pic ? "\n" + shareName(SHW.k) : ""); return all.filter(n => t.includes(n)); }
function sharePaint() { const X = SHARES[SHW.it], nm = X.names ? shareSeen() : [], hr = SHW.it === "hr", txt = hr ? shareText() : "", none = hr ? !txt : X.brk && !shareAs(SHW.k, true, () => shownBreaks().length), P = $("sh-see"), tk = ++SHW.n; SHW.kept = null; SHW.url = SHW.it === "web" ? SHARE_AT : "";
  P.replaceChildren(...(none ? [hr ? "No PTO days from today on in the year shown." : `No PTO days picked in ${shownYears().join(" and ")} yet. Pick some first.`] : X.see()).map(t => { const p = document.createElement("p"); p.textContent = t; return p; }));
  const ks = CMP ? SCN.list.map((L, k) => k).filter(k => SCN.list[k].data || k === SCN.cur) : []; $("sh-ck").hidden = ks.length < 2 || SHW.it === "web";
  for (const b of $("sh-cal").children) b.setAttribute("aria-pressed", +b.dataset.k === SHW.k);
  if (!$("sh-cal").childElementCount) $("sh-cal").replaceChildren(...ks.map(k => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.textContent = b.title = b.dataset.w = scnName(k); b.setAttribute("aria-pressed", k === SHW.k); b.addEventListener("click", () => { SHW.k = k; $("sh-msg").textContent = ""; sharePaint(); }); return b; }));
  $("sh-hr").hidden = !hr || none; $("sh-hr").textContent = txt; $("sh-url").hidden = !X.copy || hr; $("sh-url").textContent = SHW.url.replace(/\/$/, "");
  $("sh-nm").hidden = !nm.length || none; $("sh-nmt").textContent = (SHW.names ? "Shown: " : "Left out: ") + nm.slice(0, 4).join(", ") + (nm.length > 4 ? ` and ${nm.length - 4} more` : "") + "."; $("sh-nmc").checked = SHW.names;
  const a = $("sh-do"), b = $("sh-go"), type = { doc: ["a.pdf", "application/pdf"], pic: ["a.png", "image/png"], ics: ["a.ics", "text/calendar"] }[SHW.it]; a.textContent = X.copy || X.save; b.hidden = !shareCan(type && { files: [new File(["x"], type[0], { type: type[1] })] }); a.classList.toggle("pri", b.hidden); a.disabled = b.disabled = none || SHW.it === "link";
  if (SHW.it === "link") shareLink(SHW.k, SHW.names).then(u => { if (tk !== SHW.n) return; SHW.url = u; $("sh-url").textContent = u; a.disabled = b.disabled = false; }, () => { if (tk === SHW.n) $("sh-url").textContent = "This browser can\u2019t make the link. Share the Detailed Plan instead."; }); }
function shareOpenWin() { if (SHV) return; scnKeep(); Object.assign(SHW, { it: "web", k: SCN.cur, names: false }); for (const r of document.querySelectorAll('#shwin [name="sh"]')) r.checked = r.value === "web"; $("sh-msg").textContent = ""; $("sh-cal").replaceChildren(); sharePaint(); $("shwin").showModal(); }
async function shareFile(b) { const X = SHARES[SHW.it], tk = SHW.n; if (SHW.kept) return SHW.kept; $("sh-do").disabled = $("sh-go").disabled = true; shareSay(SHW.it === "doc" ? GENSAY : "Preparing\u2026", true); let f = null;
  try { await painted(); f = await X.make(SHW.k, SHW.names); } catch (e) {} if (tk !== SHW.n) return null; $("sh-do").disabled = $("sh-go").disabled = false; if (!f) shareSay("That couldn\u2019t be made here. Please try again."); else { shareSay(""); SHW.kept = f; } return f; }
{ const W = $("shwin"), B = $("share-b"); if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || "")) B.querySelector("use").setAttribute("href", "#i-share-a");   // the device's own sign, whatever its browser: Apple's box and arrow, the three joined dots elsewhere (Lief, 12/31/2026)
  B.addEventListener("click", shareOpenWin); W.querySelector(".win-x").addEventListener("click", () => W.close()); W.addEventListener("click", ev => { if (ev.target === W) W.close(); }); W.addEventListener("close", () => { SHW.n++; SHW.kept = null; B.focus(); });
  W.addEventListener("change", ev => { if (ev.target.name === "sh") SHW.it = ev.target.value; else if (ev.target.id === "sh-nmc") SHW.names = ev.target.checked; else return; $("sh-msg").textContent = ""; sharePaint(); });
  $("sh-do").addEventListener("click", async () => { const X = SHARES[SHW.it]; if (X.save) { const f = await shareFile(); if (f) offer(f.name, f.data, `Saved ${f.name}.`, f.type); return; }
    const hr = SHW.it === "hr", t = hr ? $("sh-hr").textContent : SHW.url, by = () => { const r = document.createRange(), g = getSelection(); r.selectNodeContents($(hr ? "sh-hr" : "sh-url")); g.removeAllRanges(); g.addRange(r); shareSay("Selected. Press Ctrl+C (or Cmd+C) to copy."); };
    try { navigator.clipboard.writeText(t).then(() => shareSay(hr ? "Text copied." : "Link copied."), by); } catch (e) { by(); } });
  $("sh-go").addEventListener("click", async () => { const X = SHARES[SHW.it], had = !!SHW.kept; let x = { title: X.title };
    if (X.make) { const f = await shareFile(); if (!f) return; x.files = [new File([f.data], f.name, { type: f.type })]; } else if (SHW.it === "hr") x.text = $("sh-hr").textContent; else x.url = SHW.url;
    try { await navigator.share(x); shareSay(""); } catch (e) { if (e && e.name === "AbortError") shareSay(""); else if (X.make && !had && e && e.name === "NotAllowedError") shareSay("Ready. Press Share again."); else shareSay(`Sharing isn\u2019t available here. Use ${$("sh-do").textContent}.`); } }); }   // a file takes a moment to draw, and a browser may then no longer take the press as asked for (PTO-047)

// Opening a link. The plan is shown, not kept: SHV holds it, and what the page had is put back by shareLeave. Nothing of the visitor's own is written until a button of the bar is pressed.
const shareHash = () => { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }, shareDays = d => [...new Set([...d.hold.map(r => r[0]), ...d.pre].map(yearOf))].filter(y => YEARS.includes(y)).sort();
function shareShow(r) { const back = SHV ? SHV.back : { on: [...SCN.on], ys: [...YS], yf: Object.fromEntries(Object.entries(YF).map(([k, v]) => [k, [...v]])), m: CMP ? "cmp" : BASIC ? "basic" : "adv" }; if (!SHV) { clearTimeout(scnT); scnKeep(); }
  for (const w of document.querySelectorAll("dialog[open]")) w.close();
  SHV = { ...r, back }; SCN.on = new Set([SCN.cur]);
  try { applyScenario(r.d); SHV.d = snapshot(); const ys = shareDays(SHV.d); if (BASIC && ys.some(y => y !== Y0())) setMode("adv", false); if (ST === null) { viewYears(ys.length ? YEARS.filter(y => y >= ys[0] && y <= ys[ys.length - 1]) : [Y0()]); viewChanged(); } }   // as the page took it: that is what is kept. Basic shows one year alone
  catch (e) { shareLeave(); throw e; }
  document.body.classList.add("viewing"); scnMulti(); shareBar(); }
function shareLeave(d) { const { back } = SHV; SHV = null; document.body.classList.remove("viewing"); shareHash(); SCN.on = new Set(back.on);
  if (d) SCN.list[SCN.cur].data = d; else { if (BASIC !== (back.m === "basic")) setMode(back.m, false); viewYears(back.ys); for (const k in back.yf) { YF[k].clear(); back.yf[k].forEach(y => YF[k].add(y)); } }
  try { applyScenario(SCN.list[SCN.cur].data); } catch (e) { applyScenario(null); } scnMulti(); shareBar(); if (d) scnKeep(); }
function shareTo(k) { const { d, n } = SHV, L = SCN.list[k]; shareLeave(); L.data = d; L.name = n || "Shared Plan"; L.sum = null; const own = SCN.cur === k ? [0, 1, 2, 3].find(j => j !== k && SCN.list[j].data) ?? 0 : SCN.cur;
  scnGo(k); scnKeep(); AMOFF.add(k);   // Auto Maxxer leaves someone else's plan as it came while several Cals are on
  SCN.on = new Set([own, k]); scnGo(own); if (CMP) modeKeep(); else { setMode("cmp"); if (!CSEEN) cFirst(true); } scnKeep(); scnWrite(k); tlSync(); if (!TLON) refreshYear(); }
function shareBar(say, full) { const e = $("shbar"), put = (b, s, l) => { $("shb-t").textContent = b; $("shb-s").textContent = s; $("shb-b").replaceChildren(...l.map(([t, f, pri]) => { const q = document.createElement("button"); q.type = "button"; q.className = "btn" + (pri ? " pri" : ""); q.textContent = t; q.addEventListener("click", ev => { ev.stopPropagation(); f(); }); return q; })); e.hidden = false; };
  for (const id of ["menu-save", "menu-open", "menu-rall", "share-b"]) $(id).disabled = !!SHV; for (const b of $("pr-pl").parentElement.querySelectorAll("button")) b.inert = !!SHV; for (const q of ["md-b", "md-a", "md-c"]) $(q).disabled = !!SHV && (CMP || q === "md-c");   // Compare shows the Cals, so the bar is the way there and back
  if (say) return put(say[0], say[1], [["OK", () => { e.hidden = true; }]]); if (!SHV) { e.hidden = true; return; }
  const mine = SCN.list.some(L => L.data), free = SCN.list.findIndex(L => !L.data);
  if (full) return put("All four Cals are in use.", "The shared plan takes the place of the one you choose.", [...SCN.list.map((L, k) => [`Replace ${scnName(k)}`, () => shareTo(k)]), ["Cancel", () => shareBar()]]);
  if (mine) put("You\u2019re viewing a shared plan.", "Your own plan hasn\u2019t changed. You can put this one beside it.", [["Back to Your Plan", () => shareLeave()], ["Compare with Yours", () => free < 0 ? shareBar(null, true) : shareTo(free), true]]);
  else put("You\u2019re viewing a shared plan.", "Keep it to make changes, or start with an empty calendar.", [["Start Your Own", () => shareLeave()], ["Keep This Plan", () => shareLeave(SHV.d), true]]); }
async function shareOpen() { const m = /^#p=(.*)$/s.exec(location.hash), tk = shareOpen.n = (shareOpen.n || 0) + 1; if (!m) return; let r = null; try { r = await shareRead(m[1]); } catch (e) {} if (tk !== shareOpen.n) return;
  const bad = why => { if (SHV) shareLeave(); shareHash(); shareBar(why); };
  if (r && r.old) return bad(["That plan\u2019s dates have passed.", `It is for ${yrSpan(r.years)}, which this calendar no longer shows.`]);
  try { if (!r) throw 0; shareShow(r); } catch (e) { bad(["That link didn\u2019t open.", "It is incomplete or damaged. Ask for it again. Nothing here has changed."]); } }
addEventListener("hashchange", shareOpen);
for (const t of ["click", "dblclick", "contextmenu"]) addEventListener(t, ev => { if (SHV && ev.target.closest?.("#year .day, .yd, #tl-view")) { ev.stopPropagation(); ev.preventDefault(); } }, true);   // a day of a shared plan is read, not changed

// a click on a shift takes it, a click on the one that is on goes back to the weekly days (Lief, chat 93; a Weekly pill until v2.0.36)
for (const k of ["980", ...Object.keys(ROT)]) $("sp-" + k).addEventListener("click", () => pickSched($("sp-" + k).getAttribute("aria-pressed") === "true" ? "week" : k));
for (const k of MSETS) $("mp-" + k).addEventListener("click", ev => mandClick(k, ev));
document.addEventListener("click", disarmMand);
// PTO-639 (Lief, 12/28/2026): Your Schedule's Reset clears its submenus too: Shifts, Blackout (its pre-approved PTO, and rows begun but not added) and Reminders, each with the PTO on its day (E8)
askReset("sdef", "Your Schedule, with its Shifts, Blackout and Reminders", () => { for (const p of [...PERS]) { for (const [i] of p.ev) persLet(p, i); unplace(p); } PERS.length = 0;
  $("pers-date").value = $("pers-name").value = $("pers-err").textContent = ""; $("pers-date").removeAttribute("aria-invalid");
  S.mand = { k: null, list: [], kept: {} }; Object.assign(SXD, SXNONE); PRE.clear(); PRENAME.clear(); preErr(""); schedDefault(); filtersChanged(); scnKeep(); });
// PTO-288 (Lief, chat 63): PTO Days Reset, the Your Schedule Reset's look and behavior: Days and Carryover (and a starting date's two figures) back to
// "not entered", Accrual Mode Off, the pay cycle and first payday as the page opens. The starting date itself is Calendar View's.
// PTO-306 (Lief, chat 66): PTO Days and PTO Accruals have no Reset (PTO-288 drew one; PTO-303 split it in two).
$("swapwk").addEventListener("click", () => { if (S.week2) { [S.weekOff, S.week2] = [S.week2, S.weekOff]; schedChanged(); } });
prune(); buildYear(); viewYears(rngLoad()); buildPkg(); buildInputs(); buildAuto(); renderStart(); renderSchedule(); renderPersonal(); renderTree(); rowPlace(); selDay = openDay(); rove(CELLS.get(selDay ?? homeDay())); ptoChanged();
scnInit();
modeInit(); requestAnimationFrame(sdots);   // PTO-434 (Lief, chat 94): Basic on a first visit, then the mode last picked here
shareOpen();   // PTO-036: a link that carries a plan
// PTO-721 (Lief, 01/01/2027): on a first visit the outline of the control to use next glows: Available, then the days of Your Schedule, the holiday set, Auto Maxxer's shapes, and PTO Boost, where it stays until that is pressed.
// Since 01/02/2027 it guides (Lief: staying until a click elsewhere "does not then act as a guide", and a click outside "immediately cancels the entire guide"): once a control has been used and left alone for GLOWT, the glow moves to
// the next one. Used means that a setting of the plan changed (snapshot()): a click that changes none, such as opening 2027 Holidays, Shifts, Help or a day's text, neither moves nor ends it (Lief, the same day). Using a later box takes it
// there, and counts the earlier ones as done; going back to an earlier one leaves it ahead. Nothing outside the boxes moves or ends it, the calendar included, but for another mode, Advanced or Compare, which ends it. Auto Maxxer waits for
// a plan, from wherever it comes, since without one PTO Boost has nothing to press; PTO Boost pressed ends it from there on. Nothing is stored: a first visit is one with no plans kept and no shared plan in the address. It never moves the
// focus or scrolls the page; where the settings row scrolls sideways (a phone), the row slides to the next box as the glow goes there, unless the user has moved the row or is in another box.
const GLOWT = 1500;   // 2000 in v2.2.60 and v2.2.61 (Lief, 01/02/2027: "Change the delay to 1.5 seconds")
{ const G = [["days", "p-days"], ["week", "p-sched"], ["hpkg", "p-legal"], ["strat", "p-amx"], ["boost", "p-calc"]], END = G.length, LAST = END - 1, st = $("strip"), SB = $("sumpd");
  const USE = "button, a, label, select, input, .drop, .clist, .ths, .cell.entry, .folds3 > details, #legal details, #week, #week2, #hpkg, #au-strat";   // a box's controls; its title and bare ground are outside them
  let at = END, tm = 0, used = false, hand = false;
  const slide = () => { if (!G[at] || hand || st.scrollWidth <= st.clientWidth + 2) return; const r = $(G[at][1]).getBoundingClientRect(), s = st.getBoundingClientRect(); if (r.left >= s.left - 2 && r.right <= s.right + 2) return;
    st.scrollTo({ left: st.scrollLeft + r.left - s.left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const to = n => { clearTimeout(tm); used = false; at = n; if (G[n]) ROOT.dataset.glow = G[n][0]; else delete ROOT.dataset.glow; if (n === LAST - 1 && !SB.disabled) arm(); }, link = u => /#p=/.test(u), arm = () => { used = true; clearTimeout(tm); tm = setTimeout(next, GLOWT); };
  const box = e => e.closest(USE) ? G.findIndex(g => $(g[1]).contains(e)) : -1;
  const busy = () => !!$(G[at][1]).querySelector(".folds3 > details[open], #legal details[open]");   // still at it: a submenu of the box is open
  const next = () => { if (at >= LAST) return; if (busy()) return arm(); if (at === LAST - 1 && SB.disabled) return; const go = box(document.activeElement); to(at + 1); if (go < 0 || go >= at - 1) slide(); };
  const use = k => { if (k < at) { if (used) next(); return; } if (k === LAST && SB.disabled) return; hand = false; if (k > at) to(k); if (at < LAST) arm(); };
  const plan = () => JSON.stringify(snapshot()), mode = () => BASIC ? "b" : CMP ? "c" : "a";
  const press = e => { const k = box(e), pb = !!e.closest("#sumpd"), p0 = plan(), m0 = mode();   // read before the page acts on it, and again after
    setTimeout(() => { if (!G[at]) return; if (mode() !== m0 || (pb && at >= LAST - 1)) return to(END); if (pb || k < 0) return; if (plan() !== p0) use(k); else if (used && k === at) arm(); }); };
  let was = true; try { was = Object.keys(localStorage).some(k => k === SCN_KEY || k.startsWith(SCN_OLD)); } catch (e) { was = false; }
  if (!was && !link(location.hash)) { to(0);
    for (const t of ["click", "input", "change"]) addEventListener(t, ev => { const e = ev.target; if (!G[at] || !ev.isTrusted || !e.closest) return; if (e.closest("#sdots")) { hand = true; return; } press(e); }, true);   // a dot moves the row, as a finger does
    for (const t of ["touchmove", "wheel"]) st.addEventListener(t, () => { hand = true; }, { passive: true });
    new MutationObserver(() => { if (at === LAST - 1 && !SB.disabled) arm(); else if (at === LAST && SB.disabled) to(LAST - 1); }).observe(SB, { attributes: true, attributeFilter: ["disabled"] });   // the plan is there, or is gone again
    addEventListener("hashchange", ev => { if (link(ev.newURL)) to(END); });   // the address as it was asked for: shareOpen may have cleared it by now
  } }
if (ST === null && moToday() !== moFirst()) requestAnimationFrame(calTop);   // PTO-731
if (NARROW.matches) goPane("cal", true);   // PTO-348 (Lief, chat 76): a phone opens on the Calendar pane (on PTO Maxxer until v1.0.b, PTO-114); from 901px the page opens on PTO Maxxer as before
// PTO-642 (Lief, 12/28 and 12/29/2026): every hover text of the page is drawn here, in #hovtip, so that one rule places it. The browser draws a title at the pointer, on
// whatever is there, and takes no direction; so a title is held back while the pointer is on its element and put back after.
// The rule: it touches what is pointed at (TIPGAP away), never lies over it, and is never further than TIPFAR from the pointer. Of the places that do so it takes the one that
// covers the least of the other controls, those of its own box (TIPBOX) counted three times, under before over before beside. The pointer passes through it to what it covers, and it goes at once.
// PTO-396 (Lief, chat 87): a box's title says what to do there, after 250ms (400 for the rest); a press, a key (Escape too), a scroll or leaving hides it.
const TIPCTL = "button, input, select, textarea, a[href], summary, [role=switch], [role=slider], label.st, .pkgs label, .yd", TIPGAP = 6, TIPFAR = 90, TIPBOX = ".menu, .mpane, .rmenu, .win, [role=dialog], .sumpop, .hrpop, .strip > .panel, .bk, .panel, .optbar, .ltabs, .mast";
function tipPlace(el, w, h, at) {   // where a tip of w by h stands for el, the pointer at `at`: [x, y]
  const G = TIPGAP, M = 8, W = innerWidth, H = innerHeight, R = q => q.getBoundingClientRect(), r = R(el), cl = (v, a, b) => Math.max(a, Math.min(v, b)), p = at && at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom ? at : { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };   // the keyboard has no pointer: the middle
  const far = el.matches("[role=menuitem]") ? 130 : TIPFAR;   // a menu's row has its text beside the menu, so the next row stays in sight
  const xs = [r.left, p.x - w / 2, r.right - w].map(x => cl(x, p.x - w + 12, p.x - 12)).map(x => cl(x, M, W - w - M)), ys = [r.top, p.y - h / 2, r.bottom - h].map(y => cl(y, p.y - h + 8, p.y - 8)).map(y => cl(y, M, H - h - M)), out = [];   // along the element, but always beside the pointer
  if (r.bottom - p.y <= TIPFAR && r.bottom + G + h <= H - M) for (const x of xs) out.push([x, r.bottom + G, 0]);
  if (p.y - r.top <= TIPFAR && r.top - G - h >= M) for (const x of xs) out.push([x, r.top - G - h, 1]);
  if (r.right - p.x <= far && r.right + G + w <= W - M) for (const y of ys) out.push([r.right + G, y, 2]);
  if (p.x - r.left <= far && r.left - G - w >= M) for (const y of ys) out.push([r.left - G - w, y, 2]);
  if (!out.length) return [cl(p.x + 4, M, W - w - M), p.y + 20 + h <= H - M ? p.y + 20 : Math.max(M, p.y - 12 - h)];   // something larger than TIPFAR every way: by the pointer
  const seen = new Map(), shown = (q, c) => { if (!seen.has(c)) { const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); seen.set(c, !!t && (c === t || c.contains(t) || t.contains(c))); } return seen.get(c); };   // not under a menu or scrolled out of its pane
  const ctl = [...document.querySelectorAll(TIPCTL)].filter(c => c !== el && !c.contains(el)).map(c => [R(c), c]).filter(([q]) => q.width && q.right > r.left - w - G && q.left < r.right + w + G && q.bottom > r.top - h - G && q.top < r.bottom + h + G);
  const bx = el.closest(TIPBOX), au = el.closest("#au-strat");   // over the strategy's thermometer rather than on the bars under it, so its box's title counts for nothing, and its other shapes stay in sight (PTO-682)
  let best = null, bc = Infinity; for (const [x, y, side] of out) { let c = [0, 800, 3000][side] + 12 * Math.max(0, r.left - x - (side === 2 ? w : 0)) + 40 * Math.hypot(Math.max(0, x - p.x, p.x - x - w), Math.max(0, y - p.y, p.y - y - h)); for (const [q, e] of ctl) { if (au && e.matches("summary")) continue; const o = Math.max(0, Math.min(x + w, q.right) - Math.max(x, q.left)) * Math.max(0, Math.min(y + h, q.bottom) - Math.max(y, q.top)); if (o > 0 && shown(q, e)) c += au && au.contains(e) ? 9 * o : bx?.contains(e) ? 3 * o : o; } if (c < bc) { bc = c; best = [x, y]; } }
  return best; }
// PTO-670 (Lief, 12/30/2026: "a ...more line that can be clicked to expand"): a day's text, on the calendar, on the 12 months and at the Timeline's line, ends in "N other events …", N the day's events it does not name ("N events …" where it names none; PTO-735).
// A press on it opens the rest of Day details in place, to read only. The line alone catches the pointer: a click on the rest of the text still reaches the day under it. So that the line can be reached, the
// text stays while the pointer moves over it, and goes TIPREST after it stands still there. Open, it goes on Escape, the x, a press elsewhere (a touch there does nothing else) and TIPAWAY after the pointer has left it.
const TIPREST = 300, TIPAWAY = 400, TIPTAP = 600; let tipKeep = () => false;   // tipKeep(ev): the Timeline's line stays on its day while the pointer goes to the text
{ const tip = document.createElement("div"); tip.id = "hovtip"; tip.setAttribute("role", "tooltip"); tip.hidden = true; document.body.appendChild(tip);
  let tm = 0, cur = null, held = null, still = false, at, by = "mouse", key = false;   // cur: the element under the pointer that has a hover; held: its title, while it is kept from the browser; still: pressed, so nothing more until the pointer leaves it; by: mouse, key or touch
  let day = null, open = false, rest = 0, away = 0, from = null, up = false, was = false, eat = false, tap = 0, pr = null;   // pr: where the mouse was pressed, so that a page drawn again under a still mouse shows nothing; day: { i, n } while the text has its line; from: where the pointer last was on the day; up: the text stands above its day; was: the pointer has been in the open text; eat: a touch that only closed it
  const TLV = $("tl-view"), hide = () => { clearTimeout(tm); clearTimeout(rest); clearTimeout(away); clearTimeout(tap); tm = rest = away = tap = 0; tip.hidden = true; if (open) { open = false; tip.className = ""; tip.setAttribute("role", "tooltip"); tip.removeAttribute("aria-label"); tip.removeAttribute("tabindex"); } day = null; };
  const watch = new MutationObserver(() => { if (open) { if (cur?.getAttribute("title")) hold(); return; } if (cur && cur.getAttribute("title")) { hold(); if (!tip.hidden) draw(cur); } else if (cur && held !== null && !cur.hasAttribute("title")) { held = null; hide(); } });   // the page writes a new title, or takes it away, under the pointer
  const hold = () => { held = cur.getAttribute("title"); if (held) cur.setAttribute("title", ""); else held = null; };
  const drop = () => { hide(); watch.disconnect(); if (cur && held !== null && cur.getAttribute("title") === "") cur.setAttribute("title", held); cur = held = null; still = false; };
  const many = el => CAL_MP && el.matches("#year .day") && !el._ghost;
  const dayIn = el => { const tl = el === TLV, i = tl ? TL.r : el.matches("#year .day, .yd") ? +el.dataset.i : null; if (i === null) return null; const { all, vis } = dayEvs(i);
    return { i, all: all.length, n: Math.max(0, all.length - (tl ? new Set(TL.Ds.flatMap(D => (D.marks.get(i)?.l || []).filter(x => x.cls === "hol" || x.cls === "pers").map(x => x.n))).size : el.dataset.n ? +el.dataset.n : Math.min(6, vis.length))) }; };
  const sayRow = r => { const s = document.createElement("span"); s.textContent = "\n" + r.t; if (r.sh) s.className = "sh"; return s; };   // PTO-592 (Lief, chat 113): a plan short reads red
  const draw = el => { const t = many(el) ? calTip(+el.dataset.i) : null, own = el.dataset.tip, d = own ? null : dayIn(el); tip.className = t ? "cal" : ""; if (!t && !own && !held && !d?.n) return hide();
    if (t) tip.replaceChildren(t.head.join("\n"), ...t.rows.map(sayRow));
    else if (own) tip.replaceChildren(...own.split("_").map((x, k) => { if (!(k % 2)) return x; const u = document.createElement("u"); u.textContent = x; return u; }));   // PTO-396 (Lief, chat 87): _word_ is underlined
    else tip.textContent = (held || "").trim();
    day = d?.n ? d : null; if (day) { const b = document.createElement("button"); b.type = "button"; b.className = "tmore"; b.tabIndex = -1; const n = plural(d.n, d.n < d.all ? "other event" : "event"); b.textContent = `${n} …${by === "key" ? " (M)" : ""}`; b.setAttribute("aria-label", `${n} on ${dy(d.i)}. Show them`); if (tip.childNodes.length && tip.textContent) tip.append("\n"); tip.append(b); }
    tip.style.left = tip.style.top = "0px"; tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; let x, y;
    if (el === TLV) { const r = TLV.getBoundingClientRect(), m = by !== "key" && at && at.y >= r.top && at.y <= r.bottom, X = r.left + TL.X(TL.r) + TL.P / 2 - TLV.scrollLeft, Y = m ? at.y : r.top + r.height / 2; from = m ? { ...at } : { x: X, y: Y };   // beside the line, a little under the pointer
      x = X + 12 + w <= innerWidth - 8 ? X + 12 : X - 12 - w; y = Math.min(Y + 14, innerHeight - h - 8); }
    else { from = at && { ...at }; [x, y] = tipPlace(el, w, h, at); }
    up = el !== TLV && y < el.getBoundingClientRect().top; tip.style.left = x + "px"; tip.style.top = y + "px"; };
  const arm = wait => { const el = cur; clearTimeout(tm); tm = setTimeout(() => { tm = 0; if (cur === el && !still && el.isConnected) draw(el); }, wait); };
  const take = (el, wait, b = "mouse") => { if (el === cur) return; drop(); if (!el) return; by = b; cur = el; still = b === "mouse" && !!pr; hold(); watch.observe(el, { attributes: true, attributeFilter: ["title"] }); arm(wait); };
  const of = t => { const e = t?.closest?.("[title], [data-tip], #year .day"); if (!e || !(e.dataset.tip || e.getAttribute("title") || e === cur || many(e))) return TLON && t?.closest?.("#tl-view section[data-k]") && !t.closest(".tlp, button") ? TLV : null; return e.ariaHasPopup && e.ariaExpanded === "true" ? null : e; };
  const inside = (q, pad) => { if (!q) return false; const r = tip.getBoundingClientRect(); return q.x >= r.left - pad && q.x <= r.right + pad && q.y >= r.top - pad && q.y <= r.bottom + pad; };
  const toward = q => { if (!from) return false; const r = tip.getBoundingClientRect(), P = TIPGAP + 4, dx = q.x - from.x, dy = q.y - from.y; let a = 1, b = Infinity;   // on the way from the day to the text: straight on from there, the text is met
    for (const [d, f, lo, hi] of [[dx, from.x, r.left - P, r.right + P], [dy, from.y, r.top - P, r.bottom + P]]) { if (Math.abs(d) < .01) { if (f < lo || f > hi) return false; continue; } const u = (lo - f) / d, v = (hi - f) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } return a <= b; };
  const near = q => !tip.hidden && !!day && by === "mouse" && (inside(q, TIPGAP + 4) || toward(q)), under = () => { const e = at && document.elementFromPoint(at.x, at.y); return e && !tip.contains(e) ? of(e) : null; };
  const go = wait => { drop(); const u = under(); if (u === TLV) { TL.mx = at.x - TLV.getBoundingClientRect().left; tlRead(); } take(u, wait); };   // on to what the pointer stands on, the Timeline's line too
  const kindOf = () => { if (cur === TLV && TL.Ds.length > 1) return TL.Ds.map(D => ({ t: D.name + ": " + tlKind(D, day.i) })); const t = many(cur) ? calTip(day.i) : null; if (t) return [...t.head.slice(1).filter(x => !x.startsWith("• ")).map(x => ({ t: x })), ...t.rows];
    const D = tlData(yearOf(day.i)), b = D.brk.find(x => day.i >= x.a && day.i <= x.b), c = CELLS.get(day.i), note = ((cur === c ? held : c?.getAttribute("title")) || "").split("\n").slice(1).filter(x => x && !x.startsWith("• ") && !x.startsWith("Blackout"));   // the same facts from every view: the kind of day, its break, the balance on it
    return [tlKind(D, day.i), b && `Break: ${b.title}`, ...note].filter(Boolean).map(x => ({ t: x })); };
  // the rest, in place: the day, what the plan says of it, its events as Day details lists them, with the outside page of each
  const more = focus => { if (!day) return; clearTimeout(tm); clearTimeout(rest); const { i } = day, { vis, hid } = dayEvs(i), r = tip.getBoundingClientRect(), k = kindOf(), touch = by === "touch"; open = true; was = by === "mouse" && inside(at, 2);
    const li = e => { const ic = iconFor(e), l = linkOf(e); return `<li class="t${visible(e) ? dispTier(e) : 4}"><span class="sw" style="--c:var(${TOPC[e.top]})"></span><span class="ic">${ic ? svgIcon(ic) : ""}</span><span class="en">${esc(e.n)}</span>${l ? extLink(l, e.n).replace(/ title="[^"]*"/, "") : `<span class="ext"></span>`}</li>`; };
    tip.className = "open" + (touch ? " tch" : ""); tip.setAttribute("role", "dialog"); tip.setAttribute("aria-label", `Events on ${dy(i)}`); tip.tabIndex = -1;
    tip.innerHTML = `<div class="th"><b>${esc(dayTitle(i, true))}</b><button type="button" class="tx" aria-label="Close">×</button></div>${k.length ? `<p class="tk">${k.map(x => `<span${x.sh ? ` class="sh"` : ""}>${esc(x.t)}</span>`).join("")}</p>` : ""}${vis.length ? `<ul class="evs">${vis.map(li).join("")}</ul>` : ""}${hid.length ? `<h4 class="more-h">Not on Calendar</h4><ul class="evs">${hid.map(li).join("")}</ul>` : ""}`;
    const w = tip.offsetWidth, h = tip.offsetHeight, cl = (v, z) => Math.max(8, Math.min(v, z - 8)); tip.style.left = cl(r.left, innerWidth - w) + "px"; tip.style.top = cl(up ? r.bottom - h : r.top, innerHeight - h) + "px"; tip.scrollTop = 0; if (focus) tip.focus({ preventScroll: true }); };
  const shut = back => { const e = cur, i = day?.i, inn = tip.contains(document.activeElement); drop(); if (back && inn) (e === TLV ? TLV : e.matches(".yd") ? $("yr-v") : CELLS.get(i) || e).focus({ preventScroll: true }); still = true; };
  tip.addEventListener("mousedown", ev => { if (ev.target.closest("button")) ev.preventDefault(); });
  tip.addEventListener("click", ev => { ev.stopPropagation(); if (ev.target.closest(".tmore")) more(false); else if (ev.target.closest(".tx")) shut(true); });
  tip.addEventListener("focusout", ev => { if (open && ev.relatedTarget && !tip.contains(ev.relatedTarget)) drop(); });
  tipKeep = ev => TLON && cur === TLV && !tip.hidden && (open || near({ x: ev.clientX, y: ev.clientY }));
  addEventListener("pointerover", ev => { if (ev.pointerType === "touch" || open || tip.contains(ev.target) || near({ x: ev.clientX, y: ev.clientY })) return; const e = of(ev.target); if (!e && by === "key" && cur) return; take(e, e?.dataset.tip ? 250 : 400); }, true);
  addEventListener("pointermove", ev => { at = { x: ev.clientX, y: ev.clientY }; if (ev.pointerType === "touch") return; if (pr && Math.hypot(at.x - pr.x, at.y - pr.y) > 3) pr = null;
    if (open) { const on = inside(at, 2); if (on) { was = true; clearTimeout(away); away = 0; } else if (was && !away) away = setTimeout(go, TIPAWAY, 400); return; }
    clearTimeout(rest); rest = 0; if (tip.contains(ev.target)) return;
    if (cur && cur !== TLV && by === "mouse" && cur.contains(ev.target)) from = { ...at };
    if (near(at)) { if (cur === TLV || !cur.contains(ev.target)) rest = setTimeout(go, TIPREST, 400 - TIPREST); return; }
    if (cur === TLV && by !== "key") { if (still === true) still = TL.r; else if (still !== false && still !== TL.r) still = false; if (still === false) { hide(); arm(400); } return; }   // the line has moved: the text is the next day's
    if (cur && !tm && !still && tip.hidden) arm(400); }, { capture: true, passive: true });
  document.documentElement.addEventListener("pointerleave", ev => { if (!open && ev.pointerType !== "touch") drop(); });   // a finger lifted leaves the page before its click comes
  addEventListener("pointerdown", ev => { key = false; eat = false; if (tip.contains(ev.target)) return; if (open && ev.pointerType === "touch") { eat = true; ev.stopPropagation(); return drop(); } pr = ev.pointerType === "touch" ? null : { x: ev.clientX, y: ev.clientY }; hide(); still = true; }, true);
  addEventListener("click", ev => { if (eat) { eat = false; ev.preventDefault(); ev.stopPropagation(); return; }
    if (ev.pointerType !== "touch") return; const c = ev.target.closest?.("#year .day, .yd"), tl = !c && TLON && of(ev.target) === TLV; if (!c && !tl) return; clearTimeout(tap); at = { x: ev.clientX, y: ev.clientY };   // a phone has no hover: a day's text comes once a tap is not followed by another
    tap = setTimeout(() => { if (SELMODE || !$("dsmenu").hidden || !$("hrpop").hidden) return; const e = tl ? TLV : c.isConnected ? c : $("yr-c").querySelector(`.yd[data-i="${c.dataset.i}"]`); if (!e || !e.getClientRects().length) return; drop(); take(e, 0, "touch"); }, TIPTAP); }, true);
  addEventListener("keydown", ev => { key = true; if (open) { if (ev.key === "Escape" || (ev.key.toLowerCase() === "m" && !ev.ctrlKey && !ev.metaKey && !ev.altKey)) { ev.preventDefault(); ev.stopPropagation(); return shut(true); } if (tip.contains(document.activeElement) || /^(Control|Shift|Alt|Meta)$/.test(ev.key)) return; }
    const t = ev.target, e = ev.key.toLowerCase() === "m" && !ev.ctrlKey && !ev.metaKey && !ev.altKey && (t.closest?.("#year .day") || (t === TLV ? TLV : t === $("yr-v") ? $("yr-c").querySelector(".yd.kf") : null));
    hide(); still = true; if (!e) return; ev.preventDefault(); drop(); take(e, 0, "key"); clearTimeout(tm); tm = 0; day = dayIn(e); if (!day.n && !dayEvs(day.i).all.length) { day = null; return; } draw(e); day ||= dayIn(e); if (tip.hidden) { tip.hidden = false; [tip.style.left, tip.style.top] = [e.getBoundingClientRect().left + "px", e.getBoundingClientRect().bottom + "px"]; } more(true); }, true);   // M: the day's events
  document.addEventListener("focusin", ev => { if (key && ev.target.matches?.("#year .day")) { drop(); take(ev.target, 400, "key"); } });
  document.addEventListener("focusout", ev => { if (by === "key" && !open && cur) drop(); });
  addEventListener("keydown", ev => { if (open || !/^(Arrow|Page|Home|End)/.test(ev.key)) return; const e = ev.target === TLV ? TLV : ev.target === $("yr-v") ? $("yr-c").querySelector(".yd.kf") : null; if (e) { drop(); take(e, 400, "key"); } });
  addEventListener("scroll", ev => { if (tip.contains(ev.target)) return; hide(); if (cur && !still) arm(400); }, true);   // and it is back when the scroll ends with the pointer on it
  $("sumpd").addEventListener("focus", () => { if ($("sumpd").matches(":focus-visible") && $("sumpd").dataset.tip) { still = false; draw($("sumpd")); } }); $("sumpd").addEventListener("blur", hide); }   // PTO-417: the keyboard shows the warning too
