// PTO-629: the screens a page change is judged on. Used by ui.js (the rules a machine can hold) and by node tools/tests/look.js (the pictures a reviewer
// who did not build the change looks at). A new control, window or state of the page is added here in the commit that builds it.
// Each state: [name, where, run]. where: "b" Basic, "a" Advanced, "*" both, "c" Compare (PTO-653). run is a function run in the page (T is page-lib's), or a list of steps:
// a function runs in the page, a string is clicked, { hover }, { right }, { type: [selector, text] }, { wait } act as a user.
"use strict";
const go = k => new Function(`T.auto(${JSON.stringify(k)})`);
const open = id => new Function(`const d = document.getElementById(${JSON.stringify(id)}); if (!d.open) d.querySelector("summary").click();`);
const years = n => new Function(`rngPick(YEARS.slice(0, ${n}))`);
const two = [go("bal"), () => { scnShow(1); T.weekOff(["Sat", "Sun", "Fri"]); S.bal[2027].grant = 14; T.auto("bal", 14); }, () => scnFlip(0), () => { selDay = null; refreshYear(); }], shared = () => document.querySelector(".shb").click();
const four = [go("bal"), () => scnShow(1), go("long"), () => { scnShow(2); T.weekOff(["Sat", "Sun", "Fri"]); T.auto("two", 6); }, () => scnShow(3), go("ext"), () => { scnFlip(0); scnFlip(1); scnFlip(2); SCN.list[1].name = "Family Reunion"; rowPlans(); refreshYear(); }];
module.exports = [
  ["empty", "*", []],
  ["planned", "*", [go("bal")]],
  // PTO-721: a first visit's glow, a box at a time; "empty" shows it on Available
  ["glow-typed", "b", [() => document.querySelector('.mgrp:not(.gone) [id^="mcg"] input').focus()]],
  ["glow-week", "*", ['.mgrp:not(.gone) [id^="mcg"] .up', { wait: 2200 }]],
  ["glow-hpkg", "*", ["#week button >> nth=0", { wait: 2200 }]],
  ["glow-strat", "*", ["#hpkg label >> nth=1", { wait: 2200 }]],
  ["glow-boost", "*", ['#au-strat [data-k="week"]', { wait: 2200 }]],
  ["auto-first", "*", [() => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],   // PTO-645: Auto Maxxer's box before and after a plan
  ["auto-planned", "*", [go("bal"), () => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],
  ["auto-reset", "*", [go("bal"), "#aureset", () => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],   // PTO-683
  ...[["auto-carry", 16, [6, 6]], ["auto-short", 30, [6, 3]]].map(([n, g, w]) => [n, "*", [new Function(`T.weekOff(["Sat", "Sun", "Tue"]); S.bal[2027] = { grant: ${g}, carry: 3 }; S.useBy = { m: 3, d: 31 }; S.auto.w = [${w}]; ptoChanged(); document.getElementById("p-amx").scrollIntoView({ inline: "start" });`), '#au-strat [data-k="bal"]']]),   // PTO-748: what the Timeframe leaves out
  ["cals-carry", "c", [...two, () => { SCN.list[1].name = "Family Reunion"; for (const k of [0, 1]) { scnShow(k); S.bal[2027].carry = 3; S.useBy = { m: 3, d: 31 }; S.auto.w = [6, 6]; ptoChanged(); scnKeep(); } scnFlip(0); }, '#au-strat [data-k="bal"]', { wait: 400 }]],
  ["auto-none", "*", [() => { S.bal[YEAR].grant = 0; ptoChanged(); document.getElementById("p-amx").scrollIntoView({ inline: "start" }); }]],   // PTO-682: no days to place
  ["strategy-long", "*", [go("long"), () => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],   // PTO-682: the break shapes
  ["tip-shape", "*", [() => document.getElementById("p-amx").scrollIntoView({ inline: "start" }), { hover: '#au-strat [data-k="week"]' }, { wait: 450 }]],
  ["strategy-two", "*", [go("two"), () => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],   // PTO-410: the strategies past Balanced
  ["strategy-ext", "*", [go("ext"), () => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],
  ["card-pointed-auto", "a", [go("bal"), { hover: ".bk.auto .bkc >> nth=1" }]],
  ["card-pointed", "a", [go("bal"), { hover: ".bk:not(.auto) .bkc >> nth=0" }]],
  ["chevrons", "a", [go("bal"), () => { for (const k of [6, 4]) document.querySelectorAll(".bk.auto")[k].querySelector(".bkr").click(); }, { hover: ".bk:not(.auto) .pip:not(.dim):not(.none) >> nth=0" }]],
  // PTO-642: the hover texts, by the kind of box they stand beside
  ["tip-box", "*", [go("bal"), { hover: "#p-days .pht" }, { wait: 450 }]],
  ["tip-foot", "a", [go("bal"), { hover: "#osh-l" }, { wait: 450 }]],
  ["tip-card", "a", [go("bal"), { hover: ".bk.auto .p >> nth=0" }, { wait: 450 }]],
  ["tip-day", "*", [go("bal"), { hover: "#year .day.legal >> nth=2" }, { wait: 100 }, { hover: "#year .day.legal >> nth=2" }, { wait: 450 }]],
  ["tip-year", "*", [go("bal"), () => setSpan("y"), { hover: ".yd.pto >> nth=0" }, { wait: 450 }]],
  // PTO-670: a day's events opened from its hover text, by the key M, on the calendar, the 12 months and the Timeline
  ["day-more", "*", [go("bal"), () => { CELLS.get(T.day("05/12/2027")).focus(); see(CELLS.get(T.day("05/12/2027")), { block: "center" }); }, { wait: 100 }, () => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true })), { wait: 100 }]],
  ["day-more-year", "a", [go("bal"), () => setSpan("y"), { wait: 100 }, () => { YR.f = T.day("02/14/2027"); yrDraw(); const v = document.getElementById("yr-v"); v.focus({ preventScroll: true }); v.dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true })); }, { wait: 100 }]],
  ["day-more-timeline", "a", [go("bal"), () => setView(true), { wait: 200 }, () => { const v = document.getElementById("tl-view"); v.focus({ preventScroll: true }); TL.r = T.day("02/16/2027"); tlRead(); v.dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true })); }, { wait: 100 }]],
  ["tip-timeline", "a", [go("bal"), () => setView(true), { wait: 200 }, { hover: "#tl-view" }, { wait: 500 }]],
  // PTO-676: Day details' Reset, with an event of the day changed, and asking
  ["day-reset", "a", [() => { const i = T.day("05/12/2027"), e = at(i).find(e => e instanceof Ent && !NO_MAJOR.has(topOf(e.home))); T.toTier(e.id, i, 2); selDay = i; DDO = null; goPane("events", true); renderDetail(); document.getElementById("dd-def").scrollIntoView({ block: "center" }); }]],
  ["day-reset-ask", "a", [() => { const i = T.day("05/12/2027"), e = at(i).find(e => e instanceof Ent && !NO_MAJOR.has(topOf(e.home))); T.toTier(e.id, i, 2); selDay = i; DDO = null; goPane("events", true); renderDetail(); document.getElementById("dd-def").scrollIntoView({ block: "center" }); document.getElementById("dd-def").click(); }]],
  ["tip-menu", "*", ["#menu-b", { hover: "#menu-exp" }, { wait: 450 }]],
  ["tip-drop", "a", [open("accf"), { hover: "#pc-semi" }, { wait: 450 }]],
  ["one-day", "*", [() => T.click(T.day("04/15/2027"))]],
  ["over", "*", [() => { for (const d of [5, 6, 7, 8]) T.click(T.day(`04/0${d}/2027`)); S.bal[2027].grant = 3; ptoChanged(); }]],
  ["boost-open", "*", [go("bal"), "#sumpd"]],
  ["boost-breaks", "*", [go("long"), "#sumpd", () => sumBrk(document.querySelector("#sumpop-t tbody tr:not(.tot)"))]],   // PTO-640: the breaks of a row
  ["boost-breaks-all", "*", [go("bal"), "#sumpd", () => sumBrk(document.querySelector("#sumpop-t .tot"))]],   // PTO-678: the total lists every break
  ["boost-breaks-years", "a", [years(2), go("bal"), "#sumpd", () => sumBrk(document.querySelector("#sumpop-t tbody tr"))]],
  ["boost-new-year", "a", [() => { for (const x of ["12/27/2027", "12/28/2027", "12/29/2027", "12/30/2027", "01/03/2028", "01/04/2028"]) PTO.add(T.day(x)); T.click(T.day("02/12/2027")); }, "#sumpd"]],   // PTO-614: a break over New Year, one year shown
  ["boost-over", "a", [() => { for (const d of [5, 6, 7, 8]) T.click(T.day(`04/0${d}/2027`)); T.click(T.day("02/12/2027")); S.bal[2027].grant = 3; ptoChanged(); }, "#sumpd"]],
  ["auto-and-hand", "a", [go("long"), () => { const l = [...PTO].sort((a, b) => a - b).slice(0, 3); for (const i of [...l, ...l]) T.click(i); }]],
  ["cards-every-kind", "a", [go("bal"), () => { for (const k of [6, 5, 4]) document.querySelectorAll(".bk.auto")[k].querySelector(".bkr").click(); T.click(T.day("02/11/2027")); T.click(T.day("03/10/2027")); T.remind(T.day("02/03/2027"), "Birthday"); T.remind(T.day("01/23/2027"), "Anniversary"); T.remind(T.day("01/27/2027"), "Graduation"); T.click(T.day("01/27/2027")); S.mand.list = [{ name: "Plant Closed", a: "2027-04-05", b: "2027-04-07" }]; schedChanged(); }]],
  ["cards-months", "a", [() => { for (const x of ["06/21", "06/22", "06/23", "06/24", "06/25", "06/28", "06/29", "06/30", "07/01", "07/02", "08/27", "08/30", "08/31", "09/01", "09/02", "09/03", "11/01", "10/29"]) T.click(T.day(x + "/2027")); T.remind(T.day("06/23/2027"), "Reunion"); S.mand.list = [{ name: "Plant Closed", a: "2027-02-16", b: "2027-02-18" }]; schedChanged(); T.click(T.day("02/19/2027")); goPane("max"); $("sugscroll").scrollTop = 0; }]],   // PTO-633: the months in a card's strip, where one turns, two rows of days, Blackout days
  ["day-details-reminder", "a", ['#ltabs [data-t="events"]', () => { selDay = T.day("05/09/2027"); renderDetail(); }]],   // PTO-633: a default Reminder in Day Details
  ["event-planner", "a", ['#ltabs [data-t="events"]', () => { const i = T.day("05/12/2027"), e = at(i).find(e => e instanceof Ent && !NO_MAJOR.has(topOf(e.home))) || at(i)[0]; T.toTier(e.id, i, 2); selDay = i; renderDetail(); }]],   // PTO-633: an event with PTO on it reads PTO Day
  ["cards-long", "a", [() => { for (const [m, a, b] of [[1, 11, 15], [1, 19, 22], [1, 25, 29], [2, 1, 5], [2, 8, 12], [4, 26, 30], [5, 3, 7], [10, 28, 29]]) for (let k = a; k <= b; k++) T.click(T.day(`${String(m).padStart(2, "0")}/${String(k).padStart(2, "0")}/2027`)); goPane("max"); }]],   // PTO-652: long breaks across a month, PTO past the balance
  ["event-on-calendar", "a", ['#ltabs [data-t="events"]', open("p-cats"), () => { selDay = T.day("02/14/2027"); renderDetail(); document.querySelector("#cat-popular").click(); }]],   // PTO-633: On Calendar beside Reminder, in Day Details and in the list
  ["group-all", "a", ['#ltabs [data-t="events"]', open("p-cats"), () => { OPEN.add("relig"); renderTree(); [...document.querySelectorAll("#tree .st")].find(b => b.textContent === "Jewish").click(); const p = () => [...document.querySelectorAll("#tree .node")].find(r => r.querySelector(".nm")?.textContent === "Jewish").querySelector(".clr"); p().click(); goPane("events", true); document.querySelector(".pane[data-p=events]").scrollTop = 0; }]],   // PTO-633: a whole group as Reminders
  ["day-reminder", "*", [() => { const i = T.day("02/10/2027"); goPane("cal", true); dsApply("rem", [i]); const c = CELLS.get(i); c.scrollIntoView({ block: "center" }); dsOpen(i, c.getBoundingClientRect()); }]],   // PTO-633: an event of the day made a Reminder, and the menu
  ["filters", "a", [go("bal"), () => { T.remind(T.day("05/12/2027"), "Birthday"); S.mand.list = [{ name: "Plant Closed", a: "2027-04-05", b: "2027-04-07" }]; schedChanged(); goPane("max", true); pfTog(); }]],   // PTO-647: the filters, open
  ["filtered", "a", [go("bal"), () => { T.click(T.day("03/10/2027")); T.remind(T.day("05/12/2027"), "Birthday"); S.mand.list = [{ name: "Plant Closed", a: "2027-04-05", b: "2027-04-07" }, { name: "Inventory", a: "2027-08-09", b: "2027-08-10", w: true }]; schedChanged(); goPane("max", true); PF.on.free = false; renderSugs(); pfPaint(); }]],   // Holidays off, the lines of Reminders and Blackout on
  ["filtered-none", "a", [() => { goPane("max", true); for (const k in PF.on) PF.on[k] = false; pfPaint(); }]],
  ["list-end", "a", [go("bal"), () => { goPane("max"); $("sugscroll").scrollTop = 1e5; }]],
  ["years-3", "a", [years(3), go("bal")]],
  ["years-divider", "a", [years(3), () => { goPane("max", true); document.querySelector("#p-sug2028 > summary").scrollIntoView({ block: "center" }); }]],   // PTO-712: the Planner at a year's divider
  ["year-menu", "a", ["#rng-b"]],
  ["custom-range", "a", [() => { startSet("2027-07-01", null, null); }, open("pro-row")]],
  ["prorated", "a", [() => { startSet("2027-07-15", null, "2027-12-31"); document.getElementById("pro-c").click(); T.click(T.day("08/04/2027")); }]],   // PTO-622: Remaining marked as prorated
  ["prorated-years", "a", [() => { startSet("2027-07-15", null, "2028-12-31"); document.getElementById("pro-c").click(); }, open("pro-row")]],
  ["prorated-over", "a", [() => { startSet("2027-11-01", null, "2027-12-31"); S.bal[2027].grant = 6; document.getElementById("pro-c").click(); for (const d of [8, 9, 10]) T.click(T.day(`11/${String(d).padStart(2, "0")}/2027`)); }]],
  ["fiscal-accruals", "a", [() => { startSet("2027-01-01", null, "2027-12-31"); S.renew = { m: 7, d: 1 }; S.bal[2026].grant = 20; ptoChanged(); }, open("accf"), "#pc-semi"]],   // PTO-634
  ["fiscal-accruals-year", "a", [() => { startSet("2027-01-01", null, "2027-12-31"); S.renew = { m: 7, d: 1 }; document.getElementById("pc-semi").click(); }, open("pro-row")]],
  ["christmas-observed", "a", [() => document.getElementById("p-legal").scrollIntoView({ inline: "start" }), () => document.querySelector("#legal summary").click()]],   // PTO-636; the Federal schedule has it since PTO-706
  ["saturday-worker", "a", [() => { for (const k of [6, 1]) document.getElementById("wk-" + k).click(); document.getElementById("p-legal").scrollIntoView({ inline: "start" }); }, () => document.querySelector("#legal summary").click()]],   // PTO-706
  ["state-day-named", "a", [() => { stSet("US-MO"); SADD = true; for (const x of stFree()) STD.set(x.i, x.e.id); offBuild(); selDay = T.day("05/07/2027"); baseChanged(); see(CELLS.get(selDay), { block: "center" }); }, () => CARDS.get(SUGS.find(G => G.at === T.day("05/07/2027")).key).el.scrollIntoView({ block: "center" })]],   // PTO-707
  ["arrow-back", "a", [go("bal"), { hover: ".pip.back >> nth=0" }, { wait: 450 }]],   // PTO-702
  ["reminder-lines", "a", [() => { for (const [x, n] of [["05/12/2027", "Birthday"], ["05/15/2027", "Party"]]) T.remind(T.day(x), n); document.querySelectorAll(".sugs .slim")[1].scrollIntoView({ block: "center" }); }]],   // PTO-698
  ["reminder-bad-date", "a", [() => document.getElementById("p-sched").scrollIntoView({ inline: "start" }), open("ref"), { type: ["#pers-date", "02/30"] }, () => document.getElementById("pers-form").requestSubmit()]],   // PTO-635
  ["reset-armed", "*", [go("bal"), () => document.getElementById("p-calc").scrollIntoView({ inline: "start" }), "#calcdef"]],   // PTO-727
  ["range-reset", "*", [() => { startSet("2027-02-01", null, "2027-11-30"); for (let k = 0; k < 2; k++) document.getElementById("calcdef").click(); }]],   // PTO-630: the Year box back on its first choice, no Settings In Use; pressed from here, as a pointer left on it shows its hover box
  ["carryover", "a", [open("cof")]],
  ["accruals", "a", [open("accf"), "#pc-biweekly"]],
  ["hours", "a", [open("hrf"), "#hr-on", go("bal")]],
  ["over-legend", "*", [() => { for (const d of [4, 5, 6, 7]) T.click(T.day(`01/0${d}/2027`)); S.bal[2027].grant = 3; ptoChanged(); }, "#key-b"]],
  ["over-blackout-timeline", "a", [() => { S.mand.list = [{ name: "Family Trip", a: "2027-02-08", b: "2027-02-12" }, { name: "Plant Closed", a: "2027-03-01", b: "2027-03-03" }]; schedChanged(); for (const d of ["01/19", "01/20", "01/21", "03/04"]) T.click(T.day(d + "/2027")); S.bal[2027].grant = 2; ptoChanged(); }, "#vw-tl"]],
  ["blackout-named", "*", [() => { S.mand.list = [{ name: "Family Trip", a: "2027-02-08", b: "2027-02-12" }, { name: "Plant Closed", a: "2027-03-01", b: "2027-03-03" }]; schedChanged(); T.click(T.day("03/04/2027")); }]],
  ["blackout-lines", "a", [() => { S.mand.list = [{ name: "Year-End Close", a: "2027-01-11", b: "2027-01-22", w: true }, { name: "Plant Closed", a: "2027-02-22", b: "2027-02-24" }, { name: "Surgery", a: "2027-07-05", b: "2027-10-01" }]; schedChanged(); goPane("max", true); }]],   // PTO-715, PTO-716: At Work, a short Off Work and a long one, each a line
  ["shifts", "a", [() => document.getElementById("p-sched").scrollIntoView({ inline: "start" }), open("oshift"), "#sp-980"]],
  ["blackout", "a", [() => document.getElementById("p-sched").scrollIntoView({ inline: "start" }), open("bof"), "#mp-teacher"]],
  ["blackout-working", "a", [() => { S.mand.list = [{ name: "Year-End Close", a: "2027-01-11", b: "2027-01-22", w: true }, { name: "Plant Closed", a: "2027-02-08", b: "2027-02-10" }]; schedChanged(); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("bof"), "#bo-new", "#bo-kind"]],   // PTO-646: Off Work or At Work
  ["blackout-saved-pto", "a", [() => { T.pre(T.day("02/08/2027"), T.day("02/12/2027")); S.mand.list = [{ name: "Year-End Close", a: "2027-01-11", b: "2027-01-22", w: true }]; schedChanged(); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("bof")]],   // PTO-646: a line saved with PTO on before v2.2.e
  ["blackout-saved-back", "a", [() => { T.pre(T.day("02/08/2027"), T.day("02/12/2027")); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("bof"), () => document.querySelector("#mand-list .mkind").click()]],
  ["blackout-new", "a", [() => { S.mand.list = [{ name: "Surgery", a: "2027-07-05", b: "2027-10-01" }]; schedChanged(); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("bof"), "#bo-new"]],   // PTO-711: a new entry, open under a saved one
  ["blackout-add", "a", [() => document.getElementById("p-sched").scrollIntoView({ inline: "start" }), open("bof"), "#bo-new", { type: ["#bo-a", "02/08"] }]],   // PTO-646: Add once a first day is typed
  ["blackout-entry", "a", [() => document.getElementById("p-sched").scrollIntoView({ inline: "start" }), open("bof")]],
  ["blackout-working-legend", "*", [() => { S.mand.list = [{ name: "Year-End Close", a: "2027-01-11", b: "2027-01-22", w: true }, { name: "Plant Closed", a: "2027-02-08", b: "2027-02-10" }]; schedChanged(); T.remind(T.day("01/13/2027"), "Birthday"); }, go("bal"), "#key-b"]],
  ["blackout-working-timeline", "a", [() => { S.mand.list = [{ name: "Year-End Close", a: "2027-01-11", b: "2027-01-22", w: true }, { name: "Plant Closed", a: "2027-02-08", b: "2027-02-10" }]; schedChanged(); }, go("bal"), "#vw-tl", "#tl-in"]],
  ["blackout-working-year", "a", [() => { S.mand.list = [{ name: "Year-End Close", a: "2027-01-11", b: "2027-01-22", w: true }, { name: "Plant Closed", a: "2027-02-08", b: "2027-02-10" }]; schedChanged(); }, go("bal"), () => setSpan("y")]],
  ["reminders", "a", [() => { T.remind(T.day("05/12/2027"), "Birthday"); T.remind(T.day("09/21/2027"), "Anniversary"); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("ref")]],
  ["holidays", "*", [() => document.getElementById("p-legal").scrollIntoView({ inline: "start" }), () => document.querySelector("#legal summary").click()]],
  ["state-bank", "*", [() => { stSet("US-LA"); SADD = true; for (const x of stFree()) STD.set(x.i, x.e.id); offBuild(); document.getElementById("p-legal").scrollIntoView({ inline: "start" }); }, 'label[for="pk-bank"]']],   // PTO-729
  ["state-bank-preview", "a", [() => { document.getElementById("p-legal").scrollIntoView({ inline: "start" }); }, 'label[for="pk-bank"]', () => { const i = document.getElementById("usst-in"); i.focus(); i.value = "Louisiana"; i.dispatchEvent(new Event("input")); }]],
  ["state", "a", [() => { stSet("US-TX"); schedChanged(); document.getElementById("p-legal").scrollIntoView({ inline: "start" }); }, () => document.querySelector("#legal summary").click()]],
  ["events", "a", ['#ltabs [data-t="events"]']],
  ["state-local", "a", ['#ltabs [data-t="events"]', open("p-cats"), "#cat-usobs", () => [...document.querySelectorAll("#tree .node button.st")].find(b => b.textContent.trim() === "State and Local").click()]],   // PTO-709: only state and local events
  ["state-local-filter", "a", ['#ltabs [data-t="events"]', open("p-cats"), "#cat-usobs", () => [...document.querySelectorAll("#tree .node button.st")].find(b => b.textContent.trim() === "State and Local").click(), () => { rngPick(YEARS.slice(0, 2)); SF.add(ST_BY["US-MO"].k); renderTree(); }]],   // PTO-709: filtered by a state
  ["catalog", "a", ['#ltabs [data-t="events"]', open("p-cats"), () => document.querySelector("#tree .node button, #tree-top button")?.click()]],
  ["search", "a", ['#ltabs [data-t="events"]', { wait: 400 }, { type: ["#q", "moon"] }]],
  ["search-none", "a", ['#ltabs [data-t="events"]', { wait: 400 }, { type: ["#q", "zzqq"] }]],
  ["timeline", "a", [go("week"), "#vw-tl"]],
  ["timeline-near", "a", [go("week"), "#vw-tl", "#tl-in", "#tl-in"]],
  ["months-3", "*", [go("bal"), () => setSpan("3")]],
  ["year", "*", [go("bal"), () => setSpan("y")]],
  ["month", "*", [go("bal"), () => setSpan("1")]],
  // PTO-653, PTO-605, PTO-607: Compare. two: Cal B with Fridays off too, both planned; four: one on its own holidays and one with no PTO left
  ["compare", "c", [go("bal"), () => scnShow(1), go("long"), () => scnFlip(0)]],
  ["compare-one", "c", [go("bal")]],
  ["compare-held", "*", [go("bal"), () => { for (const k of [1, 2]) { SCN.list[k].data = snapshot(); SCN.list[k].sum = planSum(); } scnMulti(); }]],   // the note under Compare while other Cals hold plans
  ["compare-held-used", "b", [go("bal"), () => { T.remind(T.day("05/12/2027"), "Birthday"); SCN.list[1].data = snapshot(); scnMulti(); }]],
  ["compare-left", "*", [() => { window.LEFT = BASIC ? "basic" : "adv"; setMode("cmp"); }, ...two, () => { scnShow(1); setMode(window.LEFT); }]],   // the line that says where the other Cal went
  ["reset-all-held", "*", [go("bal"), () => { for (const k of [1, 2]) { SCN.list[k].data = snapshot(); SCN.list[k].sum = planSum(); } scnMulti(); }, "#menu-b", "#menu-rall"]],   // what a Reset leaves
  ["compare-first", "a", [() => $("md-c").click()]],   // PTO-728
  ["compare-first-pane", "a", [() => $("md-c").click(), () => goPane("max")]],
  ["compare-first-two", "a", [go("bal"), () => $("md-c").click(), () => scnFlip(1), () => goPane("max")]],
  ["cals-held", "c", [...two, () => $("md-a").click()]],   // PTO-727
  ["cal-b-advanced", "c", [go("bal"), () => scnShow(1), go("long"), "#md-a"]],
  ["cal-b-basic", "c", [go("bal"), () => { SCN.list[1].name = "Grandparents Too"; scnShow(1); }, go("long"), "#md-b"]],
  ["cal-b-reset", "c", [() => scnShow(1), go("long"), "#md-a", "#menu-b", () => $("menu-rall").click()]],
  ["reset-all-compare", "c", [...two, "#menu-b", "#menu-rall"]],
  ["cals-two", "c", two],
  ["cals-shared", "c", [...two, shared]],
  ["cals-reach", "c", [...two, shared, () => { goPane("max"); document.querySelectorAll("#shr .bk.of")[2].scrollIntoView({ block: "center" }); }]],
  ["cals-pane", "c", [...two, shared, () => goPane("max")]],
  ["cals-pane-rest", "c", [...two, () => goPane("max")]],
  ["cals-kept", "c", [...two, () => { AMOFF.add(1); SCN.list[1].name = "Shared Plan"; refreshYear(); goPane("max"); }]],   // a friend's plan, which Auto Maxxer leaves
  ["cals-cards", "c", [...two, () => goPane("max"), () => { document.querySelector("#shr .bk.auto .bkd button").click(); }, "#ltabs [data-t=\"max\"]"]],   // PTO-718
  ["cals-cards-years", "c", [years(2), ...two, () => goPane("max")]],
  ["cals-rename", "c", [...two, () => goPane("max"), "#shr .bk.auto .pen"]],
  ["cals-names", "c", [...four, () => { SCN.list[0].name = "Beach Summer 2027"; SCN.list[2].name = "Grandparents Visiting"; rowPlans(); refreshYear(); goPane("max"); }]],
  ["cals-filter", "c", [...two, () => goPane("max"), "#pcal-b"]],   // PTO-718
  ["cals-filter-cut", "c", [...four, () => goPane("max"), () => { PF.on.free = false; paintMany(SHDS); }, "#pcal-b", '#pcal [data-k="1"]', '#pcal [data-k="3"]']],
  ["cals-filter-none", "c", [...two, () => goPane("max"), () => { PCOFF.add(0).add(1); paintMany(SHDS); }]],
  ["cals-varies", "c", [...two, () => { scnShow(0); S.auto.w = [5, 6]; S.auto.n[2027] = 4; renderAuto(); scnKeep(); scnFlip(1); }]],
  ["cals-legend", "c", [...two, shared, "#key-b"]],
  ["cals-none", "c", [() => scnFlip(1), shared, () => goPane("max")]],
  ["cals-four", "c", [...four, () => goPane("max")]],
  ["cals-four-shared", "c", [...four, shared, () => goPane("cal")]],
  ["cals-four-pane", "c", [...four, shared, () => goPane("max")]],
  ["cals-month", "c", [...two, shared, () => setSpan("1")]],
  ["cals-years", "c", [years(2), ...two, shared]],
  ["cals-timeline", "c", [...two, "#vw-tl", { wait: 300 }]],
  ["cals-timeline-shared", "c", [...two, shared, () => setView(true), { wait: 300 }, () => document.querySelectorAll("#shr .ttl")[3].click(), { wait: 100 }]],
  ["cals-timeline-four", "c", [...four, () => setView(true), { wait: 300 }]],
  ["copy-to", "c", [go("bal"), "#scn-copy"]],
  ["cals-named", "c", [go("bal"), () => { SCN.list[0].name = "Beach Summer"; SCN.list[1].name = "Family Reunion"; SCN.list[2].name = "Ski"; rowPlans(); }]],   // PTO-626: names give way so that the row keeps to one line
  ["legend", "*", ["#key-b"]],
  ["day-selection", "*", [() => { T.click(T.day("02/10/2027")); for (const x of ["02/16/2027", "02/25/2027"]) selFlip(T.day(x)); }, { right: '#year .day.msel >> nth=1' }]],   // PTO-654, PTO-655: separate days, and their menu
  ["year-selection", "a", [() => setSpan("y"), () => { T.click(T.day("02/10/2027")); for (const x of ["04/15/2027", "08/25/2027"]) selFlip(T.day(x)); }, { right: '#yr-c .yd.msel >> nth=1' }]],
  ["clear-several", "*", [() => { for (const x of ["02/16/2027", "02/17/2027"]) T.click(T.day(x)); T.remind(T.day("02/10/2027"), "Birthday"); S.mand.list = [{ name: "Blackout", a: "2027-02-08", b: "2027-02-09" }]; schedChanged(); SELA = null; for (const x of ["09", "10", "15", "16", "17"]) selFlip(T.day(`02/${x}/2027`)); }, { wait: 300 }, () => CELLS.get(T.day("02/10/2027")).scrollIntoView({ block: "center" }), { wait: 200 }, () => { dsOpen(T.day("02/10/2027"), CELLS.get(T.day("02/10/2027")).getBoundingClientRect()); document.querySelector('#dsmenu [data-s="clr"]').click(); }]],   // PTO-669: Clear asks, and says what goes
  ["shift-blackout", "a", [() => { for (const x of ["16", "17", "18"]) dsApply("blk", [T.day(`02/${x}/2027`)]); LASTI = T.day("02/16/2027"); shiftPick(T.day("02/18/2027")); CELLS.get(T.day("02/16/2027")).scrollIntoView({ block: "center" }); }]],   // PTO-669: Blackout days, picked
  ["shift-run", "a", [() => { T.click(T.day("02/16/2027")); LASTI = T.day("02/16/2027"); shiftPick(T.day("02/25/2027")); CELLS.get(T.day("02/16/2027")).scrollIntoView({ block: "center" }); }]],   // PTO-669: the run is outlined, for the right click
  ["ctrl-states", "a", [() => { const go = (k, l) => { dsApply(k, [T.day(l[0])]); SELA = T.day(l[0]); BR = null; for (const x of l.slice(1)) ctrlPick(T.day(x)); }; go("rem", ["01/06/2027", "01/13/2027", "01/27/2027"]); go("blk", ["02/03/2027", "02/18/2027", "02/23/2027"]); go("hol", ["01/11/2027", "01/21/2027"]); T.click(T.day("02/09/2027")); ctrlPick(T.day("02/24/2027")); }]],   // PTO-656
  ["ctrl-states-year", "a", [() => setSpan("y"), () => { dsApply("blk", [T.day("03/03/2027")]); SELA = T.day("03/03/2027"); for (const x of ["04/15/2027", "08/25/2027"]) ctrlPick(T.day(x)); }]],
  ["day-menu", "*", [{ right: '#year .day[data-i]:not(.ctx):not(.off):not(.legal) >> nth=20' }]],
  // PTO-658: renaming, from a card, a day's menu and the Timeline, and what a new name looks like
  ["clear-promoted", "a", [() => { for (const [x, n, t] of [["01/04/2027", "National Ribbon Skirt", T_REM], ["01/06/2027", "", T_OFFICIAL]]) setEv(at(T.day(x)).find(e => e instanceof Ent && e.n.startsWith(n)), t); treeDone(); SELA = null; for (const x of ["04", "06", "18"]) selFlip(T.day(`01/${x}/2027`)); }, { wait: 200 }, () => { dsOpen(T.day("01/06/2027"), CELLS.get(T.day("01/06/2027")).getBoundingClientRect()); document.querySelector('#dsmenu [data-s="clr"]').click(); }]],   // PTO-681
  ["planner-foot", "a", [go("bal"), () => { document.getElementById("sugscroll").scrollTop = 1e6; document.querySelector(".main").scrollTop = 1e6; }, { wait: 200 }]],   // PTO-680: the end of both lists, with no scroll bar
  ["reminder-icons", "a", [() => { for (const [x, n] of [["02/10", "Mom\u2019s Birthday"], ["03/09", "Anniversary of Dad\u2019s Passing"], ["04/14", "Gotcha Day"], ["05/12", "Site Visit"], ["06/16", "Graduation"]]) T.remind(T.day(x + "/2027"), n); dsApply("rem", [T.day("02/02/2027")]); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("ref"), { type: ["#pers-name", "Dentist"] }]],   // PTO-216, PTO-521: each name's icon, one without, one from Events, and the field's
  ["reminder-date", "a", [() => { document.getElementById("p-sched").scrollIntoView({ inline: "start" }); T.remind(T.day("05/12/2027"), "Birthday"); $("ref-l").click(); document.querySelector("#pers-list .ren").click(); }]],   // PTO-733: the pencil's window, name and date
  ["reminder-date-bad", "a", [() => { document.getElementById("p-sched").scrollIntoView({ inline: "start" }); T.remind(T.day("05/12/2027"), "Birthday"); $("ref-l").click(); document.querySelector("#pers-list .ren").click(); $("nm-date").value = "02/30"; $("nm-date").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); }]],
  ["reminder-typed", "a", [() => document.getElementById("p-sched").scrollIntoView({ inline: "start" }), open("ref"), { type: ["#pers-date", "05/12"] }]],   // PTO-738: a date typed, no Enter symbol
  ["hours-to-use", "a", ["#hrf > summary", "#hr-on", { wait: 50 }, "#hrf > summary", () => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],   // PTO-741
  ["hours-to-use-years", "a", [years(2), () => $("hr-on").click(), () => document.getElementById("p-amx").scrollIntoView({ inline: "start" })]],
  ["blackout-years", "a", [years(2), () => { S.mand.list = [{ name: "Plant Closed", a: "2027-12-27", b: "2028-01-02" }]; schedChanged(); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("bof"), "#bo-new"]],   // PTO-737: a year is asked for
  ["reminder-icon-pick", "a", [() => { T.remind(T.day("05/12/2027"), "Anniversary"); document.getElementById("p-sched").scrollIntoView({ inline: "start" }); }, open("ref"), "#pers-list button.ric", { wait: 200 }]],   // PTO-216: the chooser
  ["reminders-list", "a", [() => { T.remind(T.day("05/12/2027"), "Birthday"); dsApply("rem", [T.day("12/08/2027"), T.day("02/10/2027")]); $("ref-l").click(); }]],   // PTO-633: the Reminders list, typed and from Events
  ["lines-long", "a", [() => { for (const h of BANK) S.bank[h.id] = false; S.mand.list = [{ name: "Plant Closed for the Summer", a: "2027-10-18", b: "2027-10-22" }]; schedChanged(); T.remind(T.day("10/13/2027"), "Grandmother's Ninetieth Birthday"); T.click(T.day("10/13/2027")); PF.on.free = false; PF.on.own = false; goPane("max", true); renderSugs(); document.querySelector(".sugs .slim[data-a='" + T.day("10/11/2027") + "']").scrollIntoView({ block: "center" }); }, { hover: ".sugs .slim .ttl >> nth=3" }]],   // PTO-688: names that do not fit; PTO-687: a title under the pointer; PTO-686: the icon while a kind is hidden
  ["lines", "a", [() => { T.remind(T.day("01/05/2027"), "Birthday"); dsApply("rem", [T.day("01/26/2027")]); dsApply("rem", [T.day("02/02/2027")]); S.mand.list = [{ name: "Blackout", a: "2027-02-08", b: "2027-02-10" }, { name: "Inventory Weekend", a: "2027-02-22", b: "2027-02-26", w: true }]; schedChanged(); T.click(T.day("01/05/2027")); goPane("max", true); }]],   // PTO-662, PTO-663: every kind of line, and a reminder's card
  ["line-open", "*", [() => { T.remind(T.day("05/12/2027"), "Birthday"); goPane("max", true); document.querySelector(`.sugs .slim[data-a="${T.day("05/12/2027")}"] .ttl`).click(); }]],   // PTO-726: a reminder's card opened from its line, nothing taken
  ["line-open-holiday", "a", [() => { [...document.querySelectorAll("#hpkg label")].find(e => /Bank/.test(e.textContent)).click(); goPane("max", true); document.querySelector(`.sugs .slim[data-a="${T.day("12/24/2027")}"] .ttl`).click(); }]],   // PTO-726: a reminder joined to a holiday, its day not taken
  ["line-taken-holiday", "a", [() => { [...document.querySelectorAll("#hpkg label")].find(e => /Bank/.test(e.textContent)).click(); goPane("max", true); const i = T.day("12/24/2027"); document.querySelector(`.sugs .slim[data-a="${i}"] .ttl`).click(); document.querySelector(`.sugs [data-i="${i}"]`).click(); }, { hover: ".sugs .bk.rem:not(.slim) .bkr" }, { wait: 450 }]],   // PTO-726: taken, its pink x pointed at
  ["line-open-long", "a", [() => { T.remind(T.day("05/24/2027"), "Birthday"); goPane("max", true); document.querySelector(`.sugs .slim[data-a="${T.day("05/24/2027")}"] .ttl`).click(); }]],   // PTO-726: a reminder alone that would make a long weekend
  ["lines-joined", "a", [() => { for (const x of ["01/05", "01/06"]) T.remind(T.day(x + "/2027"), "Site Visit"); dsApply("rem", [T.day("01/12/2027"), T.day("01/13/2027")]); S.mand.list = ["2027-01-26", "2027-01-27", "2027-01-28"].map(x => ({ name: "Plant Closed", a: x, b: x })); schedChanged(); goPane("max", true); }]],   // PTO-674
  ["lines-end", "a", [() => { T.remind(T.day("12/16/2027"), "Birthday"); S.mand.list = [{ name: "Holiday Shutdown", a: "2027-11-29", b: "2027-12-03" }]; schedChanged(); goPane("max", true); $("pflt").querySelector(".imp").click(); $("sugscroll").scrollTop = 1e5; }]],   // PTO-664: Christmas + Eve
  ["holiday-list", "a", [() => { LOPEN.add(2027); renderSchedule(); $("legal").scrollIntoView({ inline: "center", block: "nearest" }); }]],   // PTO-667
  ["reminder-line", "a", [() => { goPane("max", true); document.querySelector(".sugs .slim").scrollIntoView({ block: "center" }); }, { hover: ".sugs .slim.rem >> nth=1" }]],   // a Reminder of Events: its x
  ["rename-pencil", "a", [go("bal"), () => goPane("max", true), { hover: ".bk.auto .bkc >> nth=1" }]],
  ["rename-line", "a", [() => { T.remind(T.day("01/23/2027"), "Anniversary"); goPane("max", true); }, { hover: ".sugs .slim.rem .ttl" }]],   // PTO-668: the pencil clear of the name
  ["rename-day", "a", [() => { T.click(T.day("03/30/2027")); T.remind(T.day("03/30/2027"), "Birthday"); selDay = T.day("03/30/2027"); DDO = null; goPane("events", true); renderDetail(); const b = document.querySelector("#detail .ren"); b.scrollIntoView({ block: "center" }); }]],   // PTO-668: Day Details names a reminder
  ["rename-day-open", "a", [() => { T.remind(T.day("02/10/2027"), "Birthday"); selDay = T.day("02/10/2027"); DDO = null; goPane("events", true); renderDetail(); const b = document.querySelector("#detail .ren"); b.scrollIntoView({ block: "center" }); b.click(); }]],
  ["rename-blackout", "a", [() => { S.mand.list = [{ name: "Blackout", a: "2027-04-05", b: "2027-04-07" }]; schedChanged(); }, "#vw-tl", "#tl-in", () => { const i = T.day("04/06/2027"); tlTo(i); nameFor(T.names(i)[0], new DOMRect(innerWidth / 2, 500, 1, 1)); }]],
  ["rename-reminder", "a", [() => { T.remind(T.day("05/12/2027"), "Birthday"); goPane("max", true); const c = document.querySelector(`.sugs .slim[data-a="${T.day("05/12/2027")}"]`); c.scrollIntoView({ block: "center" }); c.querySelector(".pen").click(); }]],
  ["renamed", "a", [() => { T.click(T.day("03/23/2027")); T.click(T.day("03/24/2027")); T.remind(T.day("05/12/2027"), "Birthday"); S.mand.list = [{ name: "Blackout", a: "2027-04-05", b: "2027-04-07" }]; schedChanged(); PF.on.blk = true;
    for (const [d, n] of [["03/23/2027", "Ski Trip With the Cousins"], ["05/12/2027", "Mom\u2019s Birthday"], ["04/05/2027", "Plant Closed"]]) T.names(T.day(d))[0].save(n); goPane("max", true); }]],
  ["renamed-timeline", "a", [() => { T.click(T.day("02/10/2027")); T.names(T.day("02/10/2027"))[0].save("Spring Break"); }, "#vw-tl", "#tl-in", () => tlTo(T.day("02/10/2027"))]],
  ["menu", "*", ["#menu-b", "#menu-print"]],
  ["themes", "*", ["#menu-b", "#menu-theme"]],
  ["image", "*", [go("bal"), () => setArt("dancers"), "#art-b", { wait: 400 }]],   // PTO-637: a theme's print over the whole window
  ["help", "*", ["#menu-b", "#menu-help", "#menu-help-p summary >> nth=1"]],   // PTO-299
  ["help-text", "*", ["#menu-b", "#menu-help", () => document.querySelectorAll("#menu-help-p details").forEach(d => { d.removeAttribute("name"); d.open = true; })]],
  ["search", "*", ["#hs-b"]],   // PTO-299: Help's search
  ["search-hits", "*", ["#hs-b", { type: ["#hs-q", "day"] }]],
  ["search-answer", "*", ["#hs-b", { type: ["#hs-q", "rollover"] }, "#hs-o0"]],
  ["search-none", "*", ["#hs-b", { type: ["#hs-q", "zebra"] }]],
  ["search-there", "a", ["#hs-b", { type: ["#hs-q", "rollover"] }, "#hs-o0", "#hs-a .hsg", { wait: 200 }]],
  ["legend-marks", "*", [go("bal"), "#menu-b", "#menu-help", "#help-key"]],
  ["features", "*", ["#menu-b", "#menu-plan"]],
  ["hr-request", "*", [go("bal"), "#calc-hr"]],
  ["detailed-plan", "*", [go("bal"), "#calc-me", { wait: 1200 }]],
  ["detailed-plan-wait", "*", [go("bal"), () => { document.getElementById("calc-me").click(); fillDoc.n++; }]],   // PTO-744: held as it stands while the pages are drawn
  ["print-calendar", "*", [go("bal"), () => openReq("cal")]],
  ["export", "*", ["#menu-b", "#menu-exp"]],
  ["reset-all", "*", ["#menu-b", "#menu-rall"]],
  // PTO-036: Share, each thing it offers, and a plan opened from a link: with none of one's own, with one, with every Cal in use, and a link that is damaged
  ["share", "*", [go("bal"), "#share-b"]],
  ["share-none", "b", ["#share-b", '#shwin [value="doc"]']],
  ...["link", "doc", "pic", "hr"].map(k => [`share-${k}`, "*", [go("bal"), () => { T.remind(T.day("05/12/2027"), "Dana\u2019s Birthday"); T.names(T.day("05/12/2027"))[0]?.save("Trip with Dana"); const b = shownBreaks()[1]; T.names(b.p[0])[0].save("Ski Trip"); }, "#share-b", `#shwin [value="${k}"]`, { wait: 300 }]]),
  ["shared-first", "*", [go("bal"), async () => { const h = (await shareLink(SCN.cur, true)).split("#")[1]; applyScenario(null); SCN.list[SCN.cur].data = null; scnWrite(); location.hash = h; }, { wait: 500 }]],
  ["shared-mine", "*", [go("bal"), async () => { const h = (await shareLink(SCN.cur, true)).split("#")[1]; scnKeep(); location.hash = h; }, { wait: 500 }]],
  ["shared-full", "a", [go("bal"), async () => { const h = (await shareLink(SCN.cur, true)).split("#")[1]; scnKeep(); for (const L of SCN.list) L.data ||= JSON.parse(JSON.stringify(SCN.list[SCN.cur].data)); location.hash = h; }, { wait: 500 }, () => [...document.querySelectorAll("#shb-b button")].pop().click()]],
  ["share-cals", "c", [...two, () => { SCN.list[1].name = "Grandma and Pa"; }, "#share-b", '#shwin [value="link"]', { wait: 300 }, '#sh-cal [data-k="1"]', { wait: 300 }, "#sh-nmc", { wait: 200 }]],
  ["shared-compare", "c", [...two, async () => { const h = (await shareLink(SCN.cur, true)).split("#")[1]; location.hash = h; }, { wait: 500 }]],
  ["shared-beside", "b", [go("bal"), async () => { const h = (await shareLink(SCN.cur, true)).split("#")[1]; scnKeep(); location.hash = h; }, { wait: 500 }, () => [...document.querySelectorAll("#shb-b button")].pop().click(), { wait: 300 }]],
  ["shared-bad", "*", [() => { location.hash = "p=damaged"; }, { wait: 300 }]],
];
