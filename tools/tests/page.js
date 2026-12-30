// PTO-195: the page test of docs/pto-rules.md, section 8. Usage: node page.js [--full] [--step <n>] [--named] [--only <text>] [--script <script.js>]
// It drives the real page in headless Chrome (page-lib.js) and checks two things:
//   1. the cases P1 to P8 and N1 to N13, click by click. Every expected value below is copied from docs/pto-rules.md,
//      section 8, as Lief's decisions give it. None is read from the page. (P9 is engine.js and autoplan.js, run beside
//      this file by tools/tests/run.) A case that fails is a fault in the page or a rule to take back to Lief: never a
//      number to change here.
//   2. the generated sweep: schedule x holiday weekday x second thing x position, every action on it, and the invariants
//      I1 to I9 after each action.
// A commit runs the cases only (--named, seconds). The sweep is run by hand, only when Lief asks (chats 45 and 46): no flag runs the cases and
// one setup in every QUICK_STEP; --full runs all of it.
"use strict";
const { open } = require("./page-lib.js");
const args = process.argv.slice(2), FULL = args.includes("--full"), only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null, named = n => !only || only.some(k => n.includes(k));   // --only a,b: the cases whose name holds a or b
const script = args.includes("--script") ? args[args.indexOf("--script") + 1] : null, QUICK_STEP = args.includes("--step") ? +args[args.indexOf("--step") + 1] : 31, PAGES = 2;   // --step N: one setup in every N, a wider sample than a commit runs

// ---------- the cases (docs/pto-rules.md, section 8) ----------
// Each runs inside the page and returns the list of what did not hold. C is shared setup: day numbers, the event, and
// `step`, which adds the invariants after a click.
const PRE = `const F = [], d = T.day, ny = d("01/01/2027"), w = d("01/06/2027"), mlk = d("01/18/2027"), W = T.ev("World Day of War Orphans");
  const inv = tag => { for (const b of T.inv()) F.push(tag + ": " + b); }, eq = (tag, got, want) => T.eq(F, tag, got, want), is = (tag, i, want) => T.is(F, tag, i, want), band = (tag, i, want) => T.isBand(F, tag, i, want);
  const NY0 = { off: 3, when: "Jan 1 - Jan 3", pto: 0, on: true, rest: false, L: 0, R: 0 }, ONE = { off: 1, when: "Jan 6", pto: 1, boost: "100", on: true, rest: false }, ATREST = { off: 1, when: "Jan 6", pto: 1, on: false, rest: true };
  const TEN = { off: 10, when: "Jan 1 - Jan 10", pto: 5, boost: "200", on: true, L: 0, R: 1 }, B6 = { off: 6, when: "Jan 1 - Jan 6", pto: 3, boost: "200", n: 2 }, B10 = { off: 10, when: "Jan 1 - Jan 10", pto: 5, boost: "200", n: 2 };
  const NY5 = { off: 5, when: "Jan 1 - Jan 5", pto: 2, boost: "250", on: true, L: 0, R: 1 }, FOUR = { off: 4, when: "Jan 7 - Jan 10", pto: 2, boost: "200", on: true, rest: false };
  const FIVE = { off: 5, when: "Jan 6 - Jan 10", pto: 3, boost: "167", on: true, rest: false, L: 0, R: 1 };
  const kept = (tag, ids) => T.kept(F, tag, ids), nyR1 = () => T.pip(T.card(ny), "R", 1), wR1 = () => T.pip(T.card(w), "R", 1), reqTitle = () => shownBreaks().map(brkTitle).join(" / ");
  const promote = () => { T.stepAt(W.id, w); T.stepAt(W.id, w); T.stepAt(W.id, w); };`;
const CASES = {
  "P1 (PTO-193) an event promoted on Wed 01/06 (Lief's sequence 3)": () => {
    T.reset(); is("0", ny, NY0); is("0", w, null); band("0", ny, null); inv("0");
    T.stepAt(W.id, w); eq("1 Day details", T.word(W.id, w), "Calendar"); eq("1 PTO", T.pto(), ""); is("1", w, null); inv("1");
    T.stepAt(W.id, w); eq("1b Day details", T.word(W.id, w), "Important"); eq("1b PTO", T.pto(), ""); T.stepAt(W.id, w); eq("2 Day details", T.word(W.id, w), "Planner"); eq("2 PTO", T.pto(), "01/06"); eq("2 Selected", T.selected(), 1); eq("2 PTO Requests", T.requests(), "1"); is("2", w, ONE); is("2", ny, NY0); band("2", ny, null); band("2", w, null);
    eq("2 forward chevrons of the New Year's card", T.pipsN(T.card(ny), "R"), 1); eq("2 that chevron", T.pipSays(T.card(ny), "R", 1), "Take Jan 1 - Jan 5, 5 days off, 2 PTO days"); inv("2");
    let ids = T.ids(); nyR1(); eq("3 PTO", T.pto(), "01/04 01/05 01/06"); is("3", ny, NY5); eq("3 New Year's has no further forward chevron", T.pipsN(T.card(ny), "R"), 1); is("3", w, ONE); eq("3 the event's card: back chevrons", T.pipsN(T.card(w), "L"), 0); eq("3 the event's card: forward chevrons", T.pipsN(T.card(w), "R"), 2);
    band("3", ny, B6); eq("3 one band", T.band(ny).title === T.band(w).title && /^New Year's \+ /.test(T.band(ny).title), true); eq("3 PTO Requests", T.requests(), "3"); eq("3 the request has the band's title", reqTitle(), T.band(ny).title); kept("3", ids); inv("3");
    ids = T.ids(); wR1(); eq("4 PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); is("4", w, FIVE); is("4", ny, NY5); band("4", ny, B10); eq("4 PTO Requests", T.requests(), "5"); kept("4", ids); inv("4");
    ids = T.ids(); T.centre(T.card(ny)); eq("5 PTO", T.pto(), "01/06 01/07 01/08"); is("5", ny, NY0); is("5", w, FIVE); eq("5 the event's card: back chevrons", T.pipsN(T.card(w), "L"), 1); band("5", ny, null); band("5", w, null); eq("5 Day details", T.word(W.id, w), "Planner"); kept("5", ids); inv("5");
    ids = T.ids(); T.centre(T.card(w)); eq("6 PTO", T.pto(), ""); eq("6 Selected", T.selected(), 0); eq("6 PTO Requests", T.requests(), ""); is("6", ny, NY0); is("6", w, ATREST); eq("6 Day details", T.word(W.id, w), "Important"); kept("6", ids); inv("6");
    T.centre(T.card(w)); eq("7 PTO", T.pto(), "01/06"); eq("7 Day details", T.word(W.id, w), "Planner"); is("7", w, ONE); is("7", ny, NY0); inv("7");
    T.click(w); eq("8 PTO", T.pto(), ""); eq("8 Day details", T.word(W.id, w), "Important"); is("8", w, ATREST); inv("8");
    T.click(w); eq("9 PTO", T.pto(), "01/06"); eq("9 kind", T.holder(w), "e:" + W.id); is("9", w, ONE); eq("9 Day details", T.word(W.id, w), "Planner"); inv("9");
    return F; },
  "P2 (PTO-195) a day clicked on the calendar, Wed 01/06 (Lief's sequence 1)": () => {
    T.reset(); T.click(w); eq("1 PTO", T.pto(), "01/06"); eq("1 Selected", T.selected(), 1); eq("1 PTO Requests", T.requests(), "1"); is("1", w, ONE); eq("1 title", T.head(T.card(w)), "January Break"); is("1", ny, NY0); eq("1 forward chevrons of the New Year's card", T.pipsN(T.card(ny), "R"), 1); inv("1");
    let ids = T.ids(); nyR1(); eq("2 PTO", T.pto(), "01/04 01/05 01/06"); is("2", ny, NY5); is("2", w, ONE); eq("2 the Hand card: back chevrons", T.pipsN(T.card(w), "L"), 0); eq("2 titles", T.head(T.card(ny)) + " / " + T.head(T.card(w)), "New Year's Break / January Break");
    band("2", ny, { title: "New Year's + January Break", ...B6 }); band("2", w, { title: "New Year's + January Break", ...B6 }); kept("2", ids); inv("2");
    ids = T.ids(); wR1(); eq("3 PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); is("3", w, FIVE); is("3", ny, NY5); band("3", ny, B10); kept("3", ids); inv("3");
    T.centre(T.card(w)); eq("4 PTO", T.pto(), "01/04 01/05"); is("4", w, ATREST); eq("4 its card at rest", T.handRest(), 1); is("4", ny, NY5); band("4", ny, null); eq("4 PTO Requests", T.requests(), "2"); inv("4");
    T.click(w); eq("5 PTO", T.pto(), "01/04 01/05 01/06"); is("5", w, ONE); band("5", ny, B6); inv("5");
    ids = T.ids(); T.centre(T.card(ny)); eq("6 PTO", T.pto(), "01/06"); is("6", ny, NY0); is("6", w, ONE); band("6", w, null); kept("6", ids); inv("6");
    nyR1(); wR1(); eq("7 setup, PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); T.click(w); eq("7 PTO", T.pto(), "01/04 01/05 01/07 01/08"); is("7", w, null); eq("7 cards at rest for 01/06", SUGS.filter(G => G.rest && G.own.includes(w)).length, 0); is("7", ny, NY5);
    is("7", d("01/07/2027"), FOUR); eq("7 kinds", [d("01/07/2027"), d("01/08/2027")].map(T.holder), ["h", "h"]); band("7", ny, null); inv("7");
    return F; },
  "P3 (PTO-195) a reminder on Wed 01/06 (Lief's sequence 2, and his test of v0.7.48)": () => {
    T.reset(); const id = T.remind(w, "Birthday"); eq("0 PTO", T.pto(), ""); is("0", w, ATREST); eq("0 PTO box", T.remOn(id), false); eq("0 on the calendar", at(w).some(e => e.pers === id), true); inv("0");
    T.click(w); eq("1 PTO", T.pto(), "01/06"); eq("1 PTO box", T.remOn(id), true); eq("1 PTO Requests", T.requests(), "1"); is("1", w, ONE);
    eq("1 forward chevrons of the New Year's card", T.pipsN(T.card(ny), "R"), 1); eq("1 that chevron", T.pipSays(T.card(ny), "R", 1), "Take Jan 1 - Jan 5, 5 days off, 2 PTO days"); inv("1");
    let ids = T.ids(); nyR1(); eq("2 PTO", T.pto(), "01/04 01/05 01/06"); is("2", ny, NY5); is("2", w, ONE); eq("2 the Birthday card is still listed", !!T.cardEl("p:" + id + ":" + w), true); eq("2 its title", T.head("p:" + id + ":" + w), "Birthday Break"); band("2", ny, { title: "New Year's + Birthday Break", ...B6 }); kept("2", ids); inv("2");
    ids = T.ids(); wR1(); eq("3 PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); is("3", w, FIVE); band("3", ny, B10); kept("3", ids); inv("3");
    ids = T.ids(); T.centre(T.card(ny)); eq("4 PTO", T.pto(), "01/06 01/07 01/08"); eq("4 PTO box", T.remOn(id), true); is("4", ny, NY0); is("4", w, FIVE); band("4", w, null); kept("4", ids); inv("4");
    ids = T.ids(); T.centre(T.card(w)); eq("5 PTO", T.pto(), ""); eq("5 PTO box", T.remOn(id), false); eq("5 on the calendar", at(w).some(e => e.pers === id), true); is("5", ny, NY0); is("5", w, ATREST); kept("5", ids); inv("5");
    T.centre(T.card(w)); eq("6 PTO", T.pto(), "01/06"); eq("6 PTO box", T.remOn(id), true); inv("6");
    nyR1(); wR1(); eq("7 PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); is("7", w, FIVE); band("7", ny, B10); inv("7");
    T.click(w); eq("8 PTO", T.pto(), "01/04 01/05 01/07 01/08"); eq("8 PTO box", T.remOn(id), false); is("8", w, { on: false, rest: true }); is("8", ny, NY5); is("8", d("01/07/2027"), FOUR); inv("8");
    T.reset(); const id2 = T.remind(w, "Birthday"); ids = T.ids(); nyR1(); eq("M8 PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); eq("M8 PTO box", T.remOn(id2), true); eq("M8 kind", T.holder(w), "r:" + id2); is("M8", ny, NY5); is("M8", w, FIVE);
    eq("M8 the days beyond are the Birthday card's", T.card(d("01/07/2027")), T.card(w)); band("M8", ny, B10); kept("M8", ids); inv("M8");
    return F; },
  "P4 (PTO-193) the centre of each card of a boxed break": () => {
    T.reset(); promote(); nyR1(); band("setup", ny, B6);
    let ids = T.ids(); T.centre(T.card(w)); eq("the event's centre, PTO", T.pto(), "01/04 01/05"); is("the event's centre", ny, NY5); is("the event's centre", w, ATREST); band("the event's centre", ny, null); eq("the event's centre, Day details", T.word(W.id, w), "Important"); kept("the event's centre", ids); inv("the event's centre");
    T.centre(T.card(w)); eq("the event's centre again, PTO", T.pto(), "01/04 01/05 01/06"); is("the event's centre again", w, ONE); inv("the event's centre again");
    T.reset(); promote(); nyR1(); ids = T.ids(); T.centre(T.card(ny)); eq("the holiday's centre, PTO", T.pto(), "01/06"); is("the holiday's centre", ny, NY0); is("the holiday's centre", w, ONE); eq("the holiday's centre, Day details", T.word(W.id, w), "Planner"); kept("the holiday's centre", ids); inv("the holiday's centre");
    T.centre(T.card(ny)); eq("the holiday's centre with nothing bought, PTO", T.pto(), "01/06"); inv("the holiday's centre with nothing bought");
    return F; },
  "P5 (PTO-197) a card reads its own days; the band and the request read the break": () => {
    T.reset(); promote(); nyR1(); wR1(); is("", ny, NY5); is("", w, FIVE); band("", ny, B10); eq("PTO Requests", T.requests(), "5"); inv("");
    return F; },
  "P6 (PTO-198) New Year's, the event and MLK in one break": () => {
    T.reset(); promote(); nyR1(); wR1(); is("1", mlk, { off: 3, when: "Jan 16 - Jan 18", pto: 0, on: true }); eq("1 forward chevrons end at MLK Day", T.pipsN(T.card(w), "R"), 2); inv("1");
    const ids = T.ids(); T.pip(T.card(w), "R", 2); eq("2 PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08 01/11 01/12 01/13 01/14 01/15"); is("2", ny, NY5); is("2", w, { off: 10, when: "Jan 6 - Jan 15", pto: 8, R: 2 });
    is("2", mlk, { off: 3, when: "Jan 16 - Jan 18", pto: 0, on: true }); eq("2 MLK: back chevrons", T.pipsN(T.card(mlk), "L"), 0); band("2", ny, { title: "January Break", off: 18, when: "Jan 1 - Jan 18", pto: 10, boost: "180", n: 3 }); eq("2 MLK is in that band", T.band(mlk).n, 3); kept("2", ids); inv("2");
    return F; },
  "P7 (PTO-199) Auto-plan from P5: every strategy has 01/07 and 01/08 on offer and leaves the user's days": () => {
    for (const k of ["bal", "long", "week", "two", "ext"]) { T.reset(); promote(); T.pip(T.card(ny), "R", 1); const g = T.card(w); T.auto(k);
      if (!AUTOCANDS.some(c => c.g === g && c.days.map(T.md).join(",") === "01/07/2027,01/08/2027")) F.push(`${k}: 01/07 and 01/08 are not on offer as the first forward chevron of the event's card`);
      eq(k + ": the user's days", [d("01/04/2027"), d("01/05/2027"), w].map(T.holder), ["c", "c", "e:" + W.id]);
      for (const c of AUTOCANDS) if (new Set(c.days).size !== c.days.length) { F.push(`${k}: an offer lists a day twice (${c.days.map(T.md)})`); break; }
      inv(k); for (const b of T.stranded()) F.push(k + ": " + b); }
    return F; },
  "P8 (PTO-201) a reminder day: its chevrons are on offer, and its day is unchanged whatever the plan": () => {
    for (const day of ["01/06/2027", "08/11/2027", "10/20/2027"]) for (const k of ["bal", "long", "week", "two", "ext"]) { T.reset(); const i = d(day), id = T.remind(i, "Birthday"); T.remPto(id); T.auto(k);
      if (!AUTOCANDS.some(c => c.g && c.a <= i && c.b >= i)) F.push(`${k}, reminder on ${day}: no chevron of the reminder's card is on offer`);
      eq(`${k}, reminder on ${day}: its day`, T.holder(i), "r:" + id); inv(`${k} ${day}`); for (const s of T.stranded()) F.push(`${k} ${day}: ${s}`); }
    return F; },
  "P10 (PTO-201) what each strategy selects in Lief's scenario, 10 days and 15": () => {
    const set = n => { T.reset(); YF.sug = new Set([2027]); paintYearPills(); S.bal[2027].grant = n; promote(); const id = T.remind(d("05/12/2027"), "Personal"); T.remPto(id); ptoChanged(); };
    const built = () => segments().filter(x => x.p.some(autoTag)).map(x => x.p.filter(autoTag).length);
    const run = (k, n, want) => { set(n); T.auto(k); eq(`${k}, ${n} days`, T.pto(), want); inv(`${k} ${n}`); for (const b of T.stranded()) F.push(`${k} ${n}: ${b}`); };
    run("long", 10, "01/06 01/15 02/12 05/12 05/28 07/02 10/08 11/12 11/26 12/23");   // PTO-410 (12/27/2026): spacing ranks over the holiday order; five results of this case moved with it
    run("week", 10, "01/04 01/05 01/06 01/07 01/08 05/12 12/27 12/28 12/29 12/30");   // PTO-410 (chat 116): the week that holds his own day; 06/01-06/04 before
    run("bal", 10, "01/06 01/15 05/12 05/28 11/12 11/26 12/27 12/28 12/29 12/30");
    run("ext", 10, "01/06 05/12 12/20 12/21 12/22 12/23 12/27 12/28 12/29 12/30");
    run("ext", 15, "01/06 05/12 11/08 11/09 11/10 11/12 11/15 11/16 11/17 11/18 11/19 11/22 11/23 11/24 11/26");
    run("week", 15, "01/04 01/05 01/06 01/07 01/08 05/10 05/11 05/12 05/13 05/14 11/12 12/27 12/28 12/29 12/30");
    run("bal", 15, "01/04 01/05 01/06 01/07 01/08 02/12 05/12 05/28 07/02 11/12 11/26 12/27 12/28 12/29 12/30");
    run("long", 15, "01/06 01/15 02/12 03/12 04/02 04/30 05/12 05/28 07/02 08/06 09/03 10/08 11/12 11/26 12/23");
    for (const n of built()) if (n > 2) F.push(`Long weekends, 15 days: a break made with ${n} PTO days, more than two`);
    // Tuesday a day off (Lief, chat 48): the Friday after a Thursday holiday is on offer alone, as its card shows it (U11); a week is 7 days or more
    const tue = (k, n) => { T.reset(); YF.sug = new Set([2027]); paintYearPills(); T.weekOff(["Sat", "Sun", "Tue"]); S.bal[2027].grant = n; ptoChanged(); const lone = new Set(); for (let i = MINI + 1; i < MAXI; i++) if (isWork(i) && !isWork(i - 1) && !isWork(i + 1)) lone.add(i);   // alone before the run: the Wednesday between a Tuesday off and a Thursday holiday
      T.auto(k); inv(`Tuesday off, ${k} ${n}`); for (const b of T.stranded(lone)) F.push(`Tuesday off, ${k} ${n}: ${b}`); };
    tue("long", 15); for (const day of ["11/12/2027", "11/26/2027"]) { if (!AUTOCANDS.some(c => c.days.length === 1 && c.days[0] === d(day))) F.push(`Tuesday off: ${day} is not on offer by itself`); if (!autoTag(d(day))) F.push(`Tuesday off, Long weekends, 15 days: ${day} is not taken`); }
    tue("week", 15); eq("Tuesday off, Weeks, 15 days: the days off of each break", segments().map(x => x.b - x.a + 1).join(" "), "9 9 9 9 10");
    tue("bal", 15); eq("Tuesday off, Balanced, 15 days: its weeks", segments().filter(x => x.p.length > 2).map(x => T.md(x.a).slice(0, 5) + "-" + T.md(x.b).slice(0, 5)).join(" "), "06/12-06/22 11/20-11/30");   // PTO-410 (chat 116); 05/22-06/01 at PTO-285, 01/01-01/10 before
    tue("ext", 15); eq("Tuesday off, Extended, 15 days: three weeks, then a break of the 2 Weeks band", segments().map(x => `${x.b - x.a + 1}/${x.p.length}`).sort().join(" "), "12/5 23/10");   // PTO-410 (12/28/2026): the bands; 23/10 5/1 5/1 9/3 before. PTO-286 (chat 62, four chevrons); 10/3 23/11 5/1 at PTO-285, 10/3 23/10 5/1 5/1 before
    return F; },
  "FL1 (PTO-616) a box of PTO Balance that loses its focus leaves the fold labels in place, so a press on one is a click": () => {
    T.reset(); const x = PIN_IN.find(r => r.y === 2027 && r.k === "carry").inp, l = ["cof-l", "acf-l", "hrf-l"].map($); x.value = "3"; x.dispatchEvent(new Event("input")); const was = l.map(e => e.firstChild); x.dispatchEvent(new Event("blur"));
    eq("the labels stay", l.map((e, i) => e.firstChild === was[i]), [true, true, true]); eq("Carryover reads On", l[0].textContent, "Carryover On"); return F; },
  "P11 (PTO-410, PTO-614) the days a PTO day adds decide: the days after Veterans Day and Thanksgiving first, no plain week while a holiday week is open; the boost reads them": () => {
    const set = (off, n) => { T.reset(); YF.sug = new Set([2027]); paintYearPills(); T.weekOff(off); S.bal[2027].grant = n; ptoChanged(); }, WK = ["Sat", "Sun"], fig = () => [...document.querySelectorAll("#sumpd .n")].map(e => e.textContent).join(" ");
    for (const k of ["bal", "long", "week", "two", "ext"]) { set(WK, 2); T.auto(k); eq(`${k}, 2 days`, T.pto(), "11/12 11/26"); eq(`${k}, 2 days, the box`, fig(), "400%"); is(`${k}, 2 days`, d("11/26/2027"), { off: 4, pto: 1, boost: "400" }); }
    set(WK, 10); T.auto("long"); eq("Weekends, 10 days", T.pto(), "01/04 02/12 03/26 05/28 07/02 09/03 10/08 11/12 11/26 12/23"); eq("Weekends, 10 days, the box", fig(), "390%"); band("Weekends, 10 days", d("02/15/2027"), { off: 4, pto: 1, boost: "400" }); inv("Weekends, 10 days");
    for (const n of [25, 30, 35, 45]) { set(WK, n); T.auto("week"); const wk = segments().filter(x => x.b - x.a > 5).map(x => ({ x, hol: range(x.a, x.b).some(i => bankAt(i)) })), four = wk.filter(w => w.hol && w.x.p.length === 4).length;   // ten holiday weeks for 4 days in the year; New Year's costs 5, as a plain one does
      for (const w of wk) if (!w.hol && four < 10) F.push(`Weeks, ${n} days: the week ${T.md(w.x.a)} holds no holiday`); inv(`Weeks, ${n} days`); }
    set(["Sat", "Sun", "Tue"], 10); T.auto("long"); eq("Tuesday off, Weekends, 10 days", T.pto(), "01/04 02/08 03/22 05/03 06/21 08/02 09/13 10/18 11/26 12/27"); eq("Tuesday off, the box", fig(), "430%"); inv("Tuesday off, Weekends, 10 days");
    return F; },
  "AM1 (PTO-410, PTO-645) Generate places the days and reads Regenerate; Reset takes them away at once; each Regenerate, or Generate after a Reset, is a version not shown before, with every day used and at most 2 fewer days off added": async () => {
    const b = $("aureset"), c = $("auclr"), set = (k, n) => { T.reset(); YF.sug = new Set([2027]); paintYearPills(); S.bal[2027].grant = n; S.auto.s = k; ptoChanged(); }, added = () => { const has = [...PTO], ks = segments(); return ks.reduce((t, x) => { let run = 0, m = 0; for (let i = x.a; i <= x.b; i++) { run = has.includes(i) ? 0 : run + 1; m = Math.max(m, run); } return t + x.b - x.a + 1 - m; }, 0); };
    set("bal", 10); eq("at rest", [b.textContent, b.disabled, c.disabled, PTO.size], ["Generate", false, true, 0]); T.click(d("08/11/2027"));
    b.click(); eq("generated", [b.textContent, c.disabled, PTO.size, S.auto.k], ["Regenerate", false, 10, "bal"]); c.click(); eq("Reset leaves the user's day", [b.textContent, T.pto(), S.auto.s], ["Generate", "08/11", "bal"]);
    for (const k of ["long", "week", "bal", "two", "ext"]) { set(k, 10); const seen = new Set(); let top = 0; for (let v = 0; v < 5; v++) { b.click(); const p = T.pto(), a = added(); if (!v) top = a; if (seen.has(p)) F.push(`${k}: version ${v + 1} was shown before`); seen.add(p); eq(`${k}, version ${v + 1}: days`, PTO.size, 10); if (a < top - 2) F.push(`${k}, version ${v + 1}: adds ${a} days off, the first ${top}`); inv(`${k} ${v + 1}`); if (v % 2) c.click(); }
      if (autoHas()) c.click(); S.auto.n[2027] = 9; b.click(); const p9 = T.pto(); c.click(); S.auto.n[2027] = null; b.click(); eq(`${k}: a changed setting starts again at the best plan`, [p9.split(" ").length, seen.has(T.pto())], [9, true]); }
    set("long", 10); b.click(); const v1 = T.pto(); T.load(T.save()); b.click(); eq("after a reload too", T.pto() !== v1, true); set("bal", 0); eq("nothing to place", b.disabled, true);
    set("bal", 10); const sr = $("au-s"); sr.value = 0; sr.dispatchEvent(new Event("input")); await new Promise(z => setTimeout(z, 80)); eq("Strategy moved with no plan makes one", [PTO.size, S.auto.k, b.textContent], [10, "long", "Regenerate"]);
    T.reset(); setMode(true, false); try { const pl = () => [...$("au-strat").children]; eq("Basic: Balanced first (PTO-643)", pl().map(x => x.textContent), ["Balanced", "Weekends", "Weeks", "2 Weeks", "Extended"]); eq("Basic, no plan: greyed", [b.textContent, b.disabled, c.disabled], ["Regenerate", true, true]); pl()[0].click(); const q = T.pto(); eq("a pill makes the plan", [b.disabled, c.disabled, q !== ""], [false, false, true]); b.click(); eq("another version, the pill still on", [T.pto() !== q, pl()[0].getAttribute("aria-pressed")], [true, "true"]); c.click(); eq("Basic: Reset takes them away", [PTO.size, b.disabled, c.disabled, pl()[0].getAttribute("aria-pressed")], [0, true, true, "false"]); pl()[0].click(); pl()[0].click(); eq("the pill again: the days go", [PTO.size, b.disabled], [0, true]); } finally { setMode(false, false); T.reset(); } return F; },
  "AM2 (PTO-410) the timeframe: every strategy keeps to its months, over the year's end too; three months at least; kept with the plan": () => {
    const set = (k, n, w) => { T.reset(); YF.sug = new Set([2027]); paintYearPills(); S.bal[2027].grant = n; S.auto.s = k; S.auto.w = w; ptoChanged(); }, mo = () => [...new Set([...PTO].map(i => dateOf(i).getMonth()))];
    for (const w of [[5, 3], [11, 3], [3, 6]]) for (const n of [10, 15]) for (const k of ["long", "week", "bal", "two", "ext"]) { set(k, n, w); $("aureset").click(); const out = mo().filter(m => !autoIn(w)(m)); eq(`${k}, ${n} days, ${frameSay(w)}`, [PTO.size, out], [n, []]); inv(`${k} ${n} ${w}`); for (const x of T.stranded()) F.push(`${k} ${n} ${w}: ${x}`); }
    set("bal", 10, [0, 12]); eq("the whole year", $("au-wv").textContent, "All Year"); const key = (id, k, shiftKey) => $(id).dispatchEvent(new KeyboardEvent("keydown", { key: k, shiftKey, bubbles: true }));
    key("au-wa", "ArrowRight"); eq("its start", S.auto.w, [1, 11]); for (let i = 0; i < 12; i++) key("au-wb", "ArrowLeft"); eq("three months at least", [S.auto.w, $("au-wv").textContent], [[1, 3], "Feb \u2013 Apr"]); key("au-wa", "ArrowLeft", true); key("au-wa", "ArrowLeft", true); eq("over the year's end", [S.auto.w, $("au-wv").textContent], [[11, 3], "Dec \u2013 Feb"]);
    const sv = T.save(); T.load(sv); eq("saved and read", [S.auto.w, S.auto.s], [[11, 3], "bal"]); eq("Basic names it", advUsed(), ["Auto Maxxer's timeframe"]); for (const w of [[1, 2], [12, 4], "x", null]) { T.load({ ...sv, auto: { ...sv.auto, w } }); eq(`read: ${JSON.stringify(w)}`, S.auto.w, [0, 12]); }
    T.reset(); return F; },
  "AM3 (PTO-410, U7) five strategies, Balanced in the center; their bands meet; 2 Weeks makes no break past 16 days, Extended makes one where the days allow; a saved plan opens on its strategy": () => {
    T.reset(); eq("the pills of Basic", [...$("au-strat").children].map(b => b.textContent), ["Balanced", "Weekends", "Weeks", "2 Weeks", "Extended"]); eq("it opens in the center", [$("au-sv").textContent, +$("au-s").value * 2], ["Balanced", +$("au-s").max]);
    const top = (k, n) => { T.reset(); YF.sug = new Set([2027]); paintYearPills(); S.bal[2027].grant = n; ptoChanged(); T.auto(k); eq(`${k}, ${n}: days used`, PTO.size, n); inv(`${k} ${n}`); return Math.max(...segments().filter(x => x.p.some(autoTag)).map(x => x.b - x.a + 1)); };
    const B = ["long", "week", "two", "ext"].map(k => META.auto.bands[k]); eq("no length from 3 days up is left out", [B[0][0], B[3][1], B.slice(1).every((b, i) => b[0] === B[i][1] + 1)], [3, 0, true]);
    for (const n of [8, 10, 12, 15, 20]) eq(`2 Weeks, ${n} days`, top("two", n), 16);
    eq("Extended, 10, 12, 15 and 20 days", [10, 12, 15, 20].map(n => top("ext", n)), [18, 20, 23, 23]);
    const old = T.save(), was = T.pto(); T.reset(); T.load(old); eq("saved", [S.auto.s, $("au-sv").textContent, T.pto()], ["ext", "Extended", was]); return F; },
  "N1 (M7) a chevron day clicked off": () => {
    T.reset(); T.pip(T.card(ny), "R", 1); eq("chevron, PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); is("chevron", ny, TEN); inv("chevron");
    T.click(w); eq("click, PTO", T.pto(), "01/04 01/05 01/07 01/08"); is("click", ny, NY5); is("click", d("01/07/2027"), FOUR); is("click", w, null); inv("click");
    T.pip(T.card(ny), "R", 1); eq("outermost lit chevron, PTO", T.pto(), "01/07 01/08"); is("outermost lit chevron", ny, NY0); inv("outermost lit chevron");
    return F; },
  "N2 (A3, PTO-623) a Hand card's centre releases its days and the card stays, at rest; its centre takes them back; its x and the calendar remove it": () => {
    T.reset(); T.click(w); T.centre(T.card(w)); eq("centre, PTO", T.pto(), ""); is("centre", w, ATREST); eq("centre, at rest", T.handRest(), 1); inv("centre");
    T.load(T.save()); is("reload", w, ATREST); inv("reload"); T.centre(T.card(w)); eq("again, PTO", T.pto(), "01/06"); is("again", w, ONE); eq("again, at rest", T.handRest(), 0); inv("again");
    T.centre(T.card(w)); T.cardEl(T.card(w)).querySelector(".bkr").click(); is("its x", w, null); eq("its x, at rest", T.handRest(), 0);
    T.click(w); eq("calendar, PTO", T.pto(), "01/06"); is("calendar", w, ONE); inv("calendar"); T.centre(T.card(w)); T.click(w); is("calendar, on a card at rest", w, ONE); T.click(w); is("calendar off", w, null); eq("calendar off, at rest", T.handRest(), 0);
    T.click(w); T.click(d("01/07/2027")); wR1(); eq("two days and a chevron", T.pto(), "01/06 01/07 01/08"); T.centre(T.card(w)); T.centre(T.card(w)); eq("A4: its own days come back, its chevrons do not", T.pto(), "01/06 01/07"); T.centre(T.card(w)); T.clear(); eq("Reset clears it", T.handRest(), 0);
    return F; },
  "N2c (PTO-623) the middle card of three in one break: the outer cards part and point their chevrons into the gap; a chevron across it, or its centre, joins them again": () => {
    T.reset(); T.click(w); nyR1(); T.pip(T.card(mlk), "L", 2); eq("three in a box", [T.pto(), (T.band(w) || {}).n], ["01/04 01/05 01/06 01/07 01/08 01/11 01/12 01/13 01/14 01/15", 3]); inv("three");
    const L = T.read(T.card(ny)), M = T.read(T.card(mlk)), pips = () => [T.pipsN(T.card(ny), "R"), T.pipsN(T.card(w), "L"), T.pipsN(T.card(w), "R")], n0 = pips(); T.centre(T.card(w)); inv("released");
    eq("released: the outer cards keep their days, no box", [PTO.has(w), PTO.size, T.read(T.card(ny)).pto, T.read(T.card(mlk)).pto, T.band(ny), T.band(mlk)], [false, 9, L.pto, M.pto, null, null]); is("released", w, ATREST);
    eq("chevrons: before, none into the middle card; after, New Year's and MLK have one into the gap, the middle card none", [n0, pips(), T.pipSays(T.card(ny), "R", 2) !== null, T.pipSays(T.card(mlk), "L", 3) !== null], [[1, 0, 0], [2, 0, 0], true, true]);
    const S0 = T.save(); T.pip(T.card(ny), "R", 2); eq("a chevron across it: its card is active, the box is back", [PTO.has(w), T.read(T.card(w)).rest, (T.band(w) || {}).n], [true, false, 3]); inv("across");
    T.load(S0); T.centre(T.card(w)); eq("its centre", [PTO.size, (T.band(w) || {}).n], [10, 3]); inv("back"); return F; },
  "N2d (PTO-623, U3) a card Auto Maxxer placed, released: every strategy plans round its days until its x or a Reset": () => {
    const jan = d("05/28/2027"), run = k => $("au-strat").querySelector(`[data-k="${k}"]`).click(); T.reset(); T.auto("long", 10); eq("placed", autoTag(jan), true); const n = PTO.size; T.centre(T.card(jan)); is("released", jan, { rest: true });
    run("long"); eq("the strategy off: the card stays", [PTO.size, T.handRest()], [0, 1]); run("long"); eq("again: another day in its place", [PTO.size, PTO.has(jan), T.handRest()], [n, false, 1]); run("bal"); eq("another strategy", PTO.has(jan), false); inv("again");
    T.load(T.save()); eq("reload", T.handRest(), 1); const c = $("auclr"); c.click(); eq("Reset", [PTO.size, T.handRest()], [0, 0]); run("long"); eq("then the day is on offer again", PTO.has(jan), true); return F; },
  "N2b (A9, A10; PTO-618, PTO-619) a centre moves the selected day, one it releases included; a title outlines its break and changes no day": () => {
    const ttl = i => T.cardEl(T.card(i)).querySelector(".ttl"), hl = () => HLB && HLB.map(T.md);
    T.reset(); T.click(d("01/06/2027")); T.click(d("03/10/2027")); T.centre(T.card(d("01/06/2027"))); eq("a Hand card's centre", [PTO.has(d("01/06/2027")), T.md(selDay)], [false, "01/06/2027"]);
    T.centre(T.card(d("05/31/2027"))); eq("a holiday's centre", T.md(selDay), "05/31/2027");
    T.pip(T.card(d("05/31/2027")), "R", 1); const n = PTO.size; ttl(d("05/31/2027")).click(); eq("a title", [hl(), T.md(selDay), PTO.size - n, document.querySelectorAll(".hlb").length > 0], [["05/29/2027", "06/06/2027"], "05/31/2027", 0, true]);
    ttl(d("05/31/2027")).click(); eq("again", hl(), null); ttl(d("05/31/2027")).click(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); eq("Escape", hl(), null);
    ttl(d("05/31/2027")).click(); T.click(d("08/11/2027")); eq("a day pressed", hl(), null);
    const c = T.cardEl(T.card(d("05/31/2027"))), on = [["05/29/2027", "06/06/2027"]], m = PTO.size; for (const q of [".bkw", ".bkd > span", ""]) { const e = q ? c.querySelector(q) : c; e.click(); eq(`the card pressed at ${q || "its edge"}`, [hl(), PTO.size - m], [...on, 0]); e.click(); eq("again", hl(), null); }
    c.querySelector(".bkd > button").click(); eq("a day of the card is a control: it is given back, no outline", [hl(), PTO.size - m], [null, -1]); return F; },
  "FT1 (PTO-626) the Planner lists breaks, holidays and the user's own days in date order; an important date is not listed; a holiday turned off is one": () => {
    const shown = i => !!T.cardEl(T.card(i)), may = d("05/09/2027"), days = () => [...document.querySelectorAll(".sugs .bk")].map(c => SUGS.find(G => T.cardEl(G.key) === c).at);
    try { IMP = false; T.reset(); eq("a holiday, an important date", [shown(mlk), shown(may)], [true, false]);
      const xmas = d("12/25/2027"), jul = d("07/04/2027"); eq("holidays on a weekend", [shown(xmas), shown(jul)], [true, true]); for (const h of Object.keys(S.bank)) S.bank[h] = false; schedChanged(); eq("every holiday turned off: no card is left (Lief, 12/27/2026)", document.querySelectorAll(".sugs .bk").length, 0); T.reset();
      const W = T.ev("World Day of War Orphans"); T.toTier(W.id, w, 2); eq("an event put on the Planner takes its day: a break of the plan", [PTO.has(w), shown(w)], [true, true]); T.click(w); eq("its day off the plan", [PTO.has(w), shown(w)], [false, false]); T.click(w);
      T.cardEl(T.card(w)).querySelector(`button[data-i="${w}"]`).click(); eq("given back in its card: it stays", [PTO.has(w), shown(w)], [false, true]); inv("given back");
      T.reset(); T.click(d("03/10/2027")); eq("a day by hand", shown(d("03/10/2027")), true); T.auto("long", 10); eq("in date order", days(), days().slice().sort((a, b) => a - b)); eq("its header has no count (PTO-644)", $("h-amx").textContent, "Auto Maxxer");
      const j = [...document.querySelectorAll(".sugs .bk")].filter(c => c.querySelector(".aut")), dots = document.querySelectorAll(".bkd > .au").length; eq("marked in the cards, day by day", [j.length > 0, dots, dots > 8], [true, [...HOLD.keys()].filter(autoTag).length, true]); }
    finally { IMP = true; T.reset(); } return F; },
  "FT3 (PTO-614, PTO-410) a press on PTO Boost shows the breaks behind it, the longest first; Days to Use tells Auto Maxxer's days from the user's own": () => {
    T.reset(); T.auto("bal"); const b = $("sumpd"), pop = $("sumpop"), rows = () => [...pop.querySelectorAll("tbody tr, tfoot tr")].map(r => [...r.children].map(c => c.textContent)), fig = () => [...b.querySelectorAll(".n")].map(e => e.textContent);
    eq("shut", [pop.hidden, b.disabled], [true, false]); b.click(); const l = rows(), sum = k => l.slice(0, -1).reduce((n, r) => n + parseFloat(r[k]), 0); eq("open", [pop.hidden, b.getAttribute("aria-expanded")], [false, "true"]); eq("the last row is the box: the breaks' days off over the PTO days used", l[l.length - 1], [`${segments().length} Breaks`, String(PTO.size), String(offOf(segments())), fig()[0]]); eq("the PTO of the rows", sum(1), PTO.size); eq("each row's days off (Lief, 12/28/2026)", l.slice(0, -1).filter(r => { const [n, k] = r[0].match(/\d+/g); return +r[2] !== n * k; }).length, 0); eq("every row, the last too: Days Off over PTO Used, as shown", l.filter(r => r[3] !== Math.round(r[2] * 100 / r[1]) + "%"), []); eq("the days off of the rows", sum(2), +l[l.length - 1][2]);
    eq("the breaks", l.slice(0, -1).reduce((n, r) => n + parseInt(r[0], 10), 0), segments().length); b.click(); eq("again: shut", pop.hidden, true); PART.set(T.day("03/10/2027"), { h: 4, keep: false }); ptoChanged(); b.click(); eq("a part day has a row", rows().slice(-2)[0], ["Part Days", "0.5", "0", "0%"]); b.click(); T.reset(); eq("no plan: nothing to press", b.disabled, true);
    T.auto("long"); const n27 = [...PTO].filter(i => yearOf(i) === 2027).length, says = () => $("au-nt2027").textContent, d2 = [...PTO].sort((p, q) => p - q).slice(0, 3); eq("all Auto Maxxer's", says(), `All ${n27}`); for (const i of [...d2, ...d2]) T.click(i); eq("three taken by hand", says(), `${n27 - 3} Auto, 3 Yours`);
    for (const i of [...PTO].filter(autoTag)) { T.click(i); T.click(i); } eq("all by hand", says(), "None Left"); return F; },
  "CB1 (PTO-626, Lief, 12/28/2026) the band of a card: a reminder's stays the reminder's with PTO on its day, and is the user's once a day is taken by hand; Blackout alone puts no card in the Planner": () => {
    T.reset(); IMP = false; const was = S.mand.list, bands = () => [...document.querySelectorAll(".sugs .bk:not(.slim)")].map(c => [c.querySelector(".bks .l").textContent, ["rem", "own", "free"].filter(k => c.classList.contains(k)).join()].join("/")).filter(t => t !== "Company Holiday/free");
    renderSugs(); eq("holidays alone", bands(), []);
    for (const [n, a, b] of [["a day", "2027-03-10", "2027-03-10"], ["a week", "2027-03-01", "2027-03-05"], ["two weeks", "2027-03-01", "2027-03-12"], ["beside a holiday", "2027-02-16", "2027-02-17"]]) { S.mand.list = [{ name: "Blackout", a, b }]; schedChanged(); eq(`Blackout, ${n}`, bands(), []); }
    T.click(T.day("02/18/2027")); eq("PTO beside Blackout", bands(), ["Added by You/own"]); T.click(T.day("02/18/2027")); S.mand.list = was; schedChanged();
    T.remind(T.day("03/10/2027"), "Birthday"); eq("a reminder alone is a line", [bands(), document.querySelectorAll(".sugs .slim.rem").length], [[], 1]); T.click(T.day("03/10/2027")); eq("PTO on it", bands(), ["Your Reminder/rem"]);
    T.click(T.day("03/11/2027")); eq("and a day by hand", bands(), ["Added by You/own"]); IMP = true; T.reset(); return F; },
  "FT4 (PTO-614, Lief, 12/28/2026) a break over New Year: with one year shown nothing from January 1 on is in Days Off or PTO Used; with two years, all of it": () => {
    const was = [...YF.sug], b = $("sumpd"), row = ys => { YF.sug = new Set(ys); ptoChanged(); if ($("sumpop").hidden) b.click(); return [...$("sumpop-t").querySelector("tbody tr").children].map(c => c.textContent); }, off = () => { const S = sumShown(planSum()); return [S.pto, S.off]; };
    try { T.reset(); for (const x of ["12/27/2027", "12/28/2027", "12/29/2027", "12/30/2027", "01/03/2028", "01/04/2028"]) PTO.add(d(x)); eq("2027 alone", row([2027]), ["1 \u00d7 8-day", "4", "8", "200%"]); eq("the Detailed Plan", planLines()[2], "4 PTO days used: 8 days off in 1 break (200% boost)"); eq("the Cal", off(), [4, 8]);
      eq("the Timeline's year", (D => [D.pto, D.off])(tlData(2027).yrs.get(2027)), [4, 8]); eq("2028 alone", row([2028]), ["1 \u00d7 4-day", "2", "4", "200%"]); eq("both", [row([2027, 2028]), off()], [["1 \u00d7 12-day", "6", "12", "200%"], [6, 12]]); b.click();
      startSet("2027-12-27", null, "2027-12-29"); eq("a Custom Range: its own dates", row([2027]), ["1 \u00d7 3-day", "3", "3", "100%"]); b.click(); } finally { startSet(null, was); T.reset(); YF.sug = new Set(was); ptoChanged(); } return F; },
  "FT2 (A3, A4; PTO-626) a day pressed in a card: given back, it stays as an outline where it was; pressed again, it is taken; Remove takes the break out": () => {
    const c = i => T.cardEl(T.card(i)), strip = i => [...c(i).querySelectorAll(".bkd > *")].map(b => b.lastChild.textContent + (b.classList.contains("p") ? "p" : b.classList.contains("o") ? "o" : "")).join(" "), press = (at, i) => { const b = c(at).querySelector(`button[data-i="${i}"]`); b.focus(); b.click(); }, a = d("01/15/2027"), b = d("01/20/2027");
    T.reset(); for (const i of [a, d("01/19/2027"), b]) T.click(i); eq("the strip", strip(mlk), "15p 16 17 18 19p 20p"); const n = document.querySelectorAll(".sugs .bk").length, t = c(mlk).querySelector(".ttl").firstChild.textContent;
    press(mlk, a); eq("the first day", [strip(mlk), PTO.size, document.querySelectorAll(".sugs .bk").length, c(mlk).querySelector(".bkn").textContent, document.activeElement.dataset.i === String(a)], ["15o 16 17 18 19p 20p", 2, n, "5 Days", true]); inv("the first day"); eq("its name stays", c(mlk).querySelector(".ttl").firstChild.textContent, t);
    press(mlk, d("01/19/2027")); eq("a middle day: still one card", [strip(mlk), document.querySelectorAll(".sugs .bk").length, c(mlk).querySelector(".bkn").textContent], ["15o 16 17 18 19o 20p", n, "3 + 1 Days"]); inv("a middle day");
    T.load(T.save()); eq("reload", strip(mlk), "15o 16 17 18 19o 20p"); press(mlk, a); press(mlk, d("01/19/2027")); eq("taken again", [strip(mlk), T.handRest()], ["15p 16 17 18 19p 20p", 0]); inv("taken again");
    press(mlk, b); c(mlk).querySelector(".bkr").click(); eq("Remove: the holiday stays, nothing outlined", [strip(mlk), PTO.size, T.handRest()], ["16 17 18", 0, 0]); inv("Remove");
    T.pip(T.card(mlk), "R", 1); const g = [...PTO]; press(mlk, g[0]); eq("a day a chevron bought", [strip(mlk).includes("o"), PTO.has(g[0])], [true, false]); inv("a chevron's day"); T.reset(); return F; },
  "CD1 (PTO-633) a card names the holidays and the important dates the user chose; an important date has no card and stops no arrow": () => {
    const ev = (n, i) => at(i).find(e => e.n === n), nm = i => { const b = T.cardEl(T.card(i)).querySelector(".ttl"); return b.innerText.replace(/\s+/g, " ").trim(); }, jun = d("06/18/2027"), dad = d("06/20/2027"), may = d("05/03/2027"), oct = d("10/11/2027");
    T.reset(); PF.on.imp = true; renderSugs(); IMP = false; renderSugs(); try {
      eq("a default important date", [nm(jun), T.word(ev("Father's Day", dad).id, dad)], ["Juneteenth + Fathers", "Important"]); eq("the dates, for a screen reader", /Jun 18 . Jun 20/.test(T.cardEl(T.card(jun)).getAttribute("aria-label")), true);
      T.stepAt(ev("Yom Kippur", oct)?.id, oct); const n = document.querySelectorAll(".sugs .bk:not(.slim)").length, g = [...BY_ID.values()].find(e => e.tier === 3 && (DAYS_OF.get(e.id) || []).includes(d("10/10/2027"))) || at(d("10/10/2027")).find(e => e instanceof Ent && !e.solemn && e.tier === 4), sun = d("10/10/2027"); while (g.tier !== 2) T.stepAt(g.id, sun);
      eq("a date the user made Important", [T.word(g.id, sun), T.cardEl(T.card(oct)).getAttribute("aria-label").includes(impName(g.n)), document.querySelectorAll(".sugs .bk:not(.slim)").length], ["Important", true, n]);
      T.toTier(ev("Father's Day", dad).id, dad, 4); eq("taken off", nm(jun), "Juneteenth");
      T.reset(); IMP = false; T.click(may); eq("arrows past Mother's Day", T.pipsN(T.card(may), "R") > 1, true); eq("a break with no name", nm(may), "May Break"); T.auto("bal"); eq("names, no month", [d("02/15/2027"), d("12/28/2027")].map(i => /January|February|December|Break|Eve/.test(T.cardEl(T.card(i)).getAttribute("aria-label").replace(/, [A-Z][a-z]{2} \d.*/, ""))), [false, false]); inv("named"); }
    finally { IMP = true; T.reset(); } return F; },
  "PF1 (PTO-647, A14) the Planner's filters change the list alone; a card has one kind; what is added is never hidden": () => {
    const tab = document.querySelector('#ltabs [data-t="max"]'), mn = $("pflt"), sw = k => mn.querySelector("." + k).click(), seen = () => [...document.querySelectorAll(".sugs .bk")].filter(c => !c.hidden).map(pfKind), only = k => seen().filter(x => x === k).length, was = { ...PF.on };
    try { T.reset(); IMP = false; goPane("max", true); T.auto("bal"); T.remind(d("05/12/2027"), "Birthday"); T.click(d("03/10/2027")); const plan = T.pto(), all = seen().length; eq("as it loads", [only("imp"), only("blk"), tab.querySelector("#pf-n").textContent], [0, 0, ""]);
      tab.click(); eq("the tab opens it", [mn.hidden, tab.getAttribute("aria-expanded")], [false, "true"]); const n = PF.n; eq("the counts add up to the cards", n.free + n.own + n.auto + n.rem, all);
      sw("free"); eq("Holidays off", [only("free"), seen().length, T.pto() === plan], [0, all - n.free, true]); sw("imp"); eq("Important Dates on: a line each, in date order", [only("imp"), PF.n.imp > 0], [PF.n.imp, true]); { const l = [...document.querySelectorAll(".sugs .bk")].map(c => +c.dataset.a); eq("in date order", l, l.slice().sort((a, b) => a - b)); }
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); eq("Escape shuts it", mn.hidden, true); sw("own"); eq("Added by You off", only("own"), 0); T.click(d("08/18/2027")); eq("a day taken turns it on", [PF.on.own, only("own")], [true, 2]); sw("own"); T.click(d("08/18/2027")); eq("a day given back does not", PF.on.own, false); inv("filtered"); }
    finally { Object.assign(PF.on, was); IMP = true; T.reset(); } return F; },
  "N3 (K7) Reset clears every PTO day and its card": () => {
    T.reset(); T.click(w); T.centre(T.card(w)); T.click(d("02/03/2027")); T.clear(); eq("PTO", T.pto(), ""); is("", w, null); is("", d("02/03/2027"), null); inv("");
    return F; },
  "N4 (D8, D10, A3) Hand days, a band and its title (Lief's sequence of 11/28/2026)": () => {
    const D = x => d(x + "/2027"), hc = () => T.card(D("01/05")); T.reset(); T.click(D("01/05")); eq("01/05", T.head(hc()), "January Break"); T.click(D("01/07")); eq("01/07, cards", T.cards().filter(g => g[0] === "h").length, 2);
    T.click(D("01/06")); eq("01/06, one card", T.cards().filter(g => g[0] === "h").length, 1); eq("01/06, PTO Requests", T.requests(), "3");
    T.click(D("01/04")); is("01/04", D("01/05"), { off: 4, when: "Jan 4 - Jan 7", pto: 4, boost: "100", on: true }); eq("01/04, the Hand card's title", T.head(hc()), "January Break"); is("01/04", ny, NY0); band("01/04", ny, { title: "New Year's + January Break", off: 7, when: "Jan 1 - Jan 7", pto: 4, n: 2 }); inv("01/04");
    T.pip(hc(), "R", 2); eq("to MLK, PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08 01/11 01/12 01/13 01/14 01/15"); is("to MLK", D("01/05"), { off: 12, when: "Jan 4 - Jan 15", pto: 10, boost: "120", on: true }); is("to MLK", ny, NY0); is("to MLK", mlk, { off: 3, when: "Jan 16 - Jan 18", pto: 0 }); band("to MLK", ny, { title: "January Break", off: 18, when: "Jan 1 - Jan 18", pto: 10, n: 3 }); inv("to MLK");
    let ids = T.ids(); T.centre(T.card(mlk)); eq("MLK's centre, PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08 01/11 01/12 01/13 01/14 01/15"); kept("MLK's centre", ids); inv("MLK's centre");
    T.centre(hc()); eq("the Hand card's centre, PTO", T.pto(), ""); eq("the Hand card's centre, PTO Requests", T.requests(), ""); eq("the Hand card is at rest", [T.cards().filter(g => g[0] === "h").length, T.handRest()], [1, 1]); is("then New Year's", ny, NY0); band("then New Year's", ny, null); eq("then MLK", T.head(T.card(mlk)), "MLK Break"); band("then MLK", mlk, null); inv("the Hand card's centre");
    return F; },
  "N5 (E3, E5) Holiday, and its tick box in Employer Holidays": () => {
    T.reset(); promote(); T.stepAt(W.id, w); eq("Holiday, Day details", T.word(W.id, w), "Holiday"); eq("Holiday, a day off", dayOff(w), true); eq("Holiday, PTO", T.pto(), ""); eq("Holiday, PTO Requests", T.requests(), "");
    const box = document.getElementById(`bk-e${W.id}-${w}`); eq("Holiday, ticked line in Employer Holidays", !!box && box.checked, true); is("Holiday", w, { off: 1, when: "Jan 6", pto: 0, on: true, rest: false }); inv("Holiday");
    if (box) box.click(); eq("unticked, a workday", isWork(w), true); eq("unticked, PTO", T.pto(), ""); eq("unticked, Day details", T.word(W.id, w), "Important"); is("unticked", w, ATREST); inv("unticked");
    return F; },
  "N6 (E5) events that load On Planner on a workday": () => {
    T.reset(); eq("Selected", T.selected(), 0); eq("PTO", T.pto(), ""); let n = 0;
    for (const e of BY_ID.values()) { if (e.t0 !== 2) continue; for (const i of DAYS_OF.get(e.id) || []) { if (!isWork(i)) continue; n++; is(e.n, i, { on: false, rest: true, pto: 1 }); eq(e.n + ", Day details", T.word(e.id, i), "Important"); } }
    inv("");
    return F; },
  "N6b (E5, PTO-255) an On Planner event with a workday in one year and a day off in the other": () => {
    T.reset(); $("pk-bank").click(); const ev = n => [...BY_ID.values()].find(e => e.n === n && e.t0 === 2), ce = ev("Christmas Eve"), nye = ev("New Year's Eve"), a = T.day("12/24/2027"), b = T.day("12/31/2027"), h = BANK.find(x => x.i === a);
    // PTO-494: E5 counts the event's workdays in every year shown, so what Christmas Eve reads follows the window: Planner only where
    // 12/24 is a day off in each year (a weekend; under Federal also Christmas on a Saturday, observed on the 24th; ticked: 2027's)
    const wkend = y => [0, 6].includes(new Date(y, 11, 24).getDay()), says = () => "Important";   // PTO-633: with no PTO on it, on a workday or a day off
    eq("Bank, Christmas Eve", T.word(ce.id, a), says(wkend)); eq("Bank, New Year's Eve", T.word(nye.id, b), "Important"); eq("Bank, PTO", T.pto(), "");
    T.holiday(h.id, true); eq("Christmas (observed) ticked, Christmas Eve", T.word(ce.id, a), says(y => y === 2027 || wkend(y))); T.holiday(h.id, false);
    T.stepAt(ce.id, a); eq("stepped, Christmas Eve", T.word(ce.id, a), "Planner"); eq("stepped, PTO", T.pto(), "12/24");
    T.reset(); eq("Federal, Christmas Eve", T.word(ce.id, a), says(y => wkend(y) || new Date(y, 11, 25).getDay() === 6)); eq("Federal, PTO", T.pto(), "");
    inv("");
    return F; },
  "N7 (E7) a US holiday through Off, On Calendar and On Planner; the centre; the calendar": () => {
    T.reset(); const h = BANK.find(x => x.i === mlk), key = "b" + h.id, M1 = { off: 3, when: "Jan 16 - Jan 18", pto: 1, boost: "300", on: true, rest: false };
    const step = () => { if (!document.querySelector(`#tree .sel-list .row[data-k="${key}"]`)) $("cat-us-hol").click(); const b = () => document.querySelector(`#tree .sel-list .row[data-k="${key}"]`); b().click(); };
    const word = () => { const b = document.querySelector(`#tree .sel-list .row[data-k="${key}"]`); return b ? b.querySelector(".stw").textContent : null; };   // PTO-382: the row's hover text is its tags; the state is the word
    eq("start", word() || "Holiday", "Holiday"); step(); eq("Off", word(), "Off"); eq("Off, a workday", isWork(mlk), true); step(); eq("On Calendar", word(), "Calendar"); eq("On Calendar, PTO", T.pto(), "");
    step(); eq("Important", word(), "Important"); eq("Important, PTO", T.pto(), ""); step(); eq("On Planner", word(), "Planner"); eq("On Planner, PTO", T.pto(), "01/18"); is("On Planner", mlk, M1); inv("On Planner");
    T.centre(T.card(mlk)); eq("centre, PTO", T.pto(), ""); is("centre", mlk, { on: false, rest: true }); inv("centre");
    T.click(mlk); eq("calendar, PTO", T.pto(), "01/18"); is("calendar", mlk, M1); inv("calendar");
    T.click(mlk); eq("calendar again, PTO", T.pto(), ""); renderTree(); eq("calendar again", word(), "Important"); IMP = false; renderSugs(); eq("calendar again, no card is listed for 01/18", !!T.cardEl(T.card(mlk)), false); IMP = true; renderSugs(); inv("calendar again");
    return F; },
  "N8 (E8) a reminder removed releases its own day only": () => {
    T.reset(); const id = T.remind(w, "Birthday"); T.remPto(id); nyR1(); wR1(); band("setup", ny, B10);
    document.querySelector(`#pers-list .x[data-id="${id}"]`).click(); eq("PTO", T.pto(), "01/04 01/05 01/07 01/08"); is("", ny, NY5); is("", d("01/07/2027"), FOUR); eq("kinds", [d("01/04/2027"), d("01/07/2027")].map(T.holder), ["c", "h"]); is("", w, null); inv("");
    return F; },
  "N10 (C4) chevrons end at the first stop": () => {
    T.reset(); eq("defaults, forward chevrons of the New Year's card", T.pipsN(T.card(ny), "R"), 2); eq("defaults, the second", T.pipSays(T.card(ny), "R", 2), "Take Jan 1 - Jan 15, 15 days off, 10 PTO days");
    const id = T.remind(w, "Birthday"); T.remPto(id); eq("New Year's, forward", T.pipsN(T.card(ny), "R"), 1); eq("New Year's, that chevron", T.pipSays(T.card(ny), "R", 1), "Take Jan 1 - Jan 5, 5 days off, 2 PTO days");
    eq("Birthday, back", T.pipsN(T.card(w), "L"), 1); eq("Birthday, the back chevron", T.pipSays(T.card(w), "L", 1), "Take Jan 4 - Jan 6, 3 days off, 3 PTO days"); eq("Birthday, forward", T.pipsN(T.card(w), "R"), 2);
    eq("Birthday, the second forward chevron", T.pipSays(T.card(w), "R", 2), "Take Jan 6 - Jan 15, 10 days off, 8 PTO days"); inv("");
    T.pip(T.card(w), "R", 1); eq("Birthday's first forward chevron, PTO", T.pto(), "01/06 01/07 01/08"); eq("New Year's still ends at the Birthday card", T.pipsN(T.card(ny), "R"), 1); inv("after");
    return F; },
  "N11 (D8, D10) a reminder's break extended to MLK Day (Lief's test of v0.7.49)": () => {
    T.reset(); const id = T.remind(w, "Birthday"); T.remPto(id); const B = "p:" + id + ":" + w; eq("start, title", T.head(B), "Birthday Break");
    const ids = T.ids(); T.pip(B, "R", 2); eq("PTO", T.pto(), "01/06 01/07 01/08 01/11 01/12 01/13 01/14 01/15"); is("joined", w, { off: 10, when: "Jan 6 - Jan 15", pto: 8, on: true }); eq("joined, the Birthday card's title", T.head(B), "Birthday Break");
    eq("joined, the MLK card's title", T.head(T.card(mlk)), "MLK Break"); is("joined", mlk, { off: 3, when: "Jan 16 - Jan 18", pto: 0, on: true }); eq("joined, the MLK card: back chevrons", T.pipsN(T.card(mlk), "L"), 0); eq("joined, the MLK card: forward chevrons", T.pipsN(T.card(mlk), "R") > 0, true);
    eq("joined, the Birthday card: back chevrons", T.pipsN(B, "L"), 1); band("joined", w, { title: "MLK + Birthday Break", off: 13, when: "Jan 6 - Jan 18", pto: 8, n: 2 }); kept("joined", ids); inv("joined");
    T.centre(B); eq("the Birthday card's centre, PTO", T.pto(), ""); eq("then, the MLK card", T.head(T.card(mlk)), "MLK Break"); band("then", mlk, null); is("then", w, { on: false, rest: true }); eq("then, the Birthday card's title", /^Birthday Break/.test(T.head(B)), true); inv("then");
    return F; },
  "N12 (C3) a chevron takes days on its own side only (Lief's sequence of 11/28/2026)": () => {
    const D = x => d(x + "/2027"), says = (i, side) => T.pipSays(T.card(D(i)), side, 1), go = () => { T.reset(); for (const x of ["01/05", "01/06", "01/08", "01/11", "01/13", "01/14"]) T.click(D(x)); };
    go(); eq("cards", T.cards().filter(g => g[0] === "h").length, 3); band("start", D("01/05"), null);
    eq("01/05-01/06 back", says("01/05", "L"), "Take Jan 4 - Jan 6, 3 days off, 3 PTO days"); eq("01/05-01/06 forward", says("01/05", "R"), "Take Jan 5 - Jan 7, 3 days off, 3 PTO days");
    eq("01/08+01/11 back", says("01/08", "L"), "Take Jan 7 - Jan 11, 5 days off, 3 PTO days"); eq("01/08+01/11 forward", says("01/08", "R"), "Take Jan 8 - Jan 12, 5 days off, 3 PTO days");
    eq("01/13-01/14 back", says("01/13", "L"), "Take Jan 12 - Jan 14, 3 days off, 3 PTO days"); eq("01/13-01/14 forward", says("01/13", "R"), "Take Jan 13 - Jan 15, 3 days off, 3 PTO days");
    T.pip(T.card(D("01/05")), "L", 1); eq("back chevron, PTO", T.pto(), "01/04 01/05 01/06 01/08 01/11 01/13 01/14"); inv("back");
    go(); T.pip(T.card(D("01/05")), "R", 1); eq("forward chevron, PTO", T.pto(), "01/05 01/06 01/07 01/08 01/11 01/13 01/14"); band("forward", D("01/05"), { off: 7, when: "Jan 5 - Jan 11", pto: 5, n: 2 }); inv("forward");
    go(); T.pip(T.card(D("01/13")), "R", 1); eq("the last card's forward chevron, PTO", T.pto(), "01/05 01/06 01/08 01/11 01/13 01/14 01/15"); inv("last");
    return F; },
  "N13 (D6) either card can buy the days between two cards, and only the buyer releases them": () => {
    T.reset(); const id = T.remind(w, "Birthday"); T.remPto(id); T.pip(T.card(w), "L", 1); eq("chevron, PTO", T.pto(), "01/04 01/05 01/06"); is("chevron", w, { off: 3, when: "Jan 4 - Jan 6", pto: 3, boost: "100", L: 1 }); is("chevron", ny, NY0);
    eq("chevron, New Year's forward chevrons", T.pipsN(T.card(ny), "R"), 0); band("chevron", ny, B6); inv("chevron");
    T.centre(T.card(ny)); eq("New Year's centre, PTO", T.pto(), "01/04 01/05 01/06"); inv("New Year's centre");
    T.centre(T.card(w)); eq("the Birthday card's centre, PTO", T.pto(), ""); inv("the Birthday card's centre");
    return F; },
  "N9 a plan saved by an earlier version loads": () => {
    T.reset(); promote(); const old = T.save(), a = d("01/04/2027"), b = d("01/05/2027"), h = d("02/03/2027"), au = d("03/11/2027"), au2 = d("03/12/2027"), g = d("02/10/2027");
    const R = T.remind(g, "Given"), pers = T.save().pers; old.pers = pers; delete old.rest;
    old.pto = [a, b, w, h, au, au2]; old.hold = [[a, "c", "h:0", 0, null, null], [b, "c", "h:0", 0, null, null], [w, "e", W.id, 0, null, ["h", null, 0]], [h, "h", null, 0, null, null], [au, "a", null, 0, null, null], [au2, "a", null, 0, null, null]]; old.given = [[g, "r", R, null]];
    T.load(old); eq("PTO", T.pto(), "01/04 01/05 01/06 02/03 03/11 03/12"); is("New Year's", ny, NY5); is("the event", w, ONE); band("", ny, B6); eq("kinds", [a, w, h, au].map(T.holder), ["c", "e:" + W.id, "h", "h+auto"]); is("given back from a centre", g, { on: false, rest: true }); inv("");
    T.reset(); T.click(w); nyR1(); wR1(); const v56 = T.save(); v56.hold = v56.hold.map(r => r.slice(0, 4)); T.load(v56); eq("v0.7.56 plan, PTO", T.pto(), "01/04 01/05 01/06 01/07 01/08"); is("v0.7.56 plan", ny, NY5); is("v0.7.56 plan", w, FIVE); inv("v0.7.56 plan");
    return F; },
  "H1 (PTO-050) a part day: filled by a click, cleared by the next": () => {
    T.reset(); S.hrs.on = true; ptoChanged(); const i = d("03/10/2027"), L = y => [bal(balance()[y].used), bal(balance()[y].left)].join(" "); eq("start", L(2027), "0 80");
    PART.set(i, { h: 4, keep: false }); ptoChanged(); eq("4 hours", L(2027), "4 76"); eq("4 hours, PTO", T.pto(), ""); eq("4 hours, no day off", isOff(i), false); eq("4 hours, no card", T.card(i), null);
    eq("its row", document.querySelectorAll(".partrow").length, 1); eq("the request", requestLines()[2], "Wednesday, March 10, 2027: 4 hours"); eq("the calendar file", calEvents().filter(e => e.part).map(e => e.t), ["PTO, 4 hours"]);
    S.hrs.on = false; ptoChanged(); eq("in Days", [balance()[2027].used, balance()[2027].left], [0.5, 9.5]); S.hrs.on = true; ptoChanged();
    T.click(i); eq("click, PTO", T.pto(), "03/10"); eq("click", L(2027), "8 72"); inv("click"); T.click(i); eq("second click", L(2027), "0 80"); eq("second click, no part day", PART.size, 0); inv("second click");
    return F; },
  "H2 (PTO-050) a card fills a part day and gives back the fill only": () => {
    T.reset(); S.hrs.on = true; const i = d("01/19/2027"); PART.set(i, { h: 4, keep: false }); ptoChanged(); eq("touching MLK, no PTO", T.pto(), ""); is("MLK", mlk, { off: 3, when: "Jan 16 - Jan 18", pto: 0 });
    T.pip(T.card(mlk), "R", 1); eq("chevron", T.pto(), "01/19 01/20 01/21 01/22"); eq("chevron, hours", bal(balance()[2027].used), "32"); is("chevron", mlk, { off: 9, when: "Jan 16 - Jan 24", pto: 4 }); inv("chevron");
    T.centre(T.card(mlk)); eq("centre", T.pto(), ""); eq("centre, hours", bal(balance()[2027].used), "4"); inv("centre");
    T.pip(T.card(mlk), "R", 1); const b = [...document.querySelectorAll(".partrow .sdef")]; eq("Keep and Clear", b.map(x => x.textContent), ["Keep", "Clear"]); b[1].click(); eq("Clear", T.pto(), "01/20 01/21 01/22"); eq("Clear, hours", bal(balance()[2027].used), "28"); is("Clear, MLK", mlk, { off: 3, pto: 0 }); inv("Clear");
    return F; },
  "H3 (PTO-050) Auto Maxxer and part days: the undo takes the fills back but a kept one": () => {
    T.reset(); YF.sug = new Set([2027]); paintYearPills(); S.hrs.on = true; const i = d("06/01/2027"), j = d("11/12/2027"); PART.set(i, { h: 2.5, keep: false }); PART.set(j, { h: 3, keep: false }); ptoChanged();
    T.auto("week"); eq("Weeks fills both", [PTO.has(i), PTO.has(j)], [true, true]); eq("within the balance", balance()[2027].left >= 0, true); inv("Weeks");
    PART.get(i).keep = true; ptoChanged(); autoUndo(); eq("undo", T.pto(), "06/01"); eq("undo, hours", bal(balance()[2027].used), "11"); eq("the hours stay", [...PART.values()].map(p => p.h).sort(), [2.5, 3]); inv("undo");
    T.auto("long"); eq("Weekends makes no week", segments().every(x => x.p.filter(autoTag).length <= 2), true); inv("Weekends");
    return F; },
  "H5 (PTO-420, PTO-421) a part day's row: its outline, and the box of the break it touches": () => {
    T.reset(); S.hrs.on = true; const i = d("01/19/2027"), k = d("02/01/2027"), rows = () => [...document.querySelectorAll(".partrow")].map(r => [+r.dataset.i, !!r.closest(".bk"), r.classList.contains("over")].join(" ")); PART.set(i, { h: 4, keep: false }); ptoChanged();
    eq("touching MLK, no PTO", rows(), [`${i} true false`]); T.pip(T.card(mlk), "R", 1); eq("in MLK's break", rows(), [`${i} true false`]); T.click(d("01/29/2027")); PART.set(k, { h: 3, keep: false }); ptoChanged();
    eq("beside a break of one day", rows(), [`${i} true false`, `${k} true false`]); eq("the box's figures", [...document.querySelectorAll(".bk:has(.partrow)")].pop().querySelector(".bkc").textContent, "1 PTO Day + 3 Hours");
    for (const x of ["06/01", "06/02", "06/03", "06/04", "06/07"]) T.click(d(x + "/2027")); eq("over the balance", rows(), [`${i} true true`, `${k} true true`]); return F; },
  "Y1 (PTO-340, PTO-460) Prorate PTO: a year's figure typed, what is left of the year from the first day of a Custom Range, all of it after; whole days in Days; not offered and not counted with accruals; a starting date alone changes no figure": () => {
    T.reset(); const typ = (y, k, v) => { const x = PIN_IN.find(r => r.y === y && r.k === k).inp; x.value = v; x.dispatchEvent(new Event("input")); }, tick = on => { if (($("pro-c").getAttribute("aria-checked") === "true") !== on) $("pro-c").click(); }, B = y => balance()[y], box = (y, k) => PIN_IN.find(r => r.y === y && r.k === k).inp.value;
    viewYears(YEARS); typ(2027, "grant", "20"); eq("whole years", [B(2027).left, B(2028).left, $("pro-row").hidden], [20, 20, true]); startSet("2027-07-15"); eq("a starting date alone", [B(2027).left, box(2027, "grant"), $("pro-row").hidden], [20, "20", false]);
    tick(true); eq("by calendar days, to a whole day", [B(2027).left, B(2028).left, box(2027, "grant"), $("left2027").textContent, $("pro-c").dataset.tip.endsWith("Now 9 days of 20, from 07/15/27.")], [9, 20, "20", "9", true]); S.hrs.on = true; ptoChanged(); eq("in Hours, to the quarter hour", $("left2027").textContent, "74.5"); S.hrs.on = false; ptoChanged();
    typ(2027, "carry", "2"); eq("the carryover is added", [B(2027).left, $("cry2027").textContent], [11, "2"]); T.click(d("08/04/2027")); eq("a day used", [B(2027).left, $("left2027").textContent], [10, "10"]);
    typ(2027, "carry", ""); $("pc-semi").click(); eq("accrued: not offered, the year's paydays bring all of it", [B(2027).left, payRun(2027).n, $("pro-row").hidden, $("pro-w").hidden, S.pro, !!PYK.pro, $("left2027").classList.contains("prt")], [19, 24, false, true, null, true, false]); $("pc-semi").click(); eq("and back", [B(2027).left, $("pro-w").hidden, $("left2027").classList.contains("prt"), $("left2028").classList.contains("prt"), $("left2027").parentNode.title], [8, false, true, false, "Prorated: 9 days of 20, from 07/15/27"]);
    const sv = JSON.parse(JSON.stringify(snapshot())); applyScenario(sv); eq("saved and read", [S.pro, B(2027).left], [isoOf(0), 8]); tick(false); eq("off again", B(2027).left, 19); T.reset();
    eq("a plan of v2.0.51 with the two figures typed, granted", (applyScenario({ ...snapshot(), start: { d: "2027-07-01", bal: 3, per: 5 } }), [B(2027).left, B(2028).left, S.pro]), [8, 10, null]);
    const o = snapshot(); T.reset(); o.start = { d: "2027-07-01", bal: 3, per: 5 }; o.grant = { 2027: null, 2028: null }; o.carry = { 2027: null, 2028: null }; o.pin = { mode: "accrued", cad: "semi", pay: null }; applyScenario(o); eq("accrued: the total is kept", [B(2027).left, S.pro, B(2028).left], [8, null, 10]); T.reset(); return F; },
  "Y2 (PTO-340, PTO-460) PTO renews on another day than 01/01: a PTO year runs from that day, PTO draws on the year its day is in, and Auto Maxxer keeps to each": () => {
    T.reset(); const typ = (y, k, v) => { const x = PIN_IN.find(r => r.y === y && r.k === k).inp; x.value = v; x.dispatchEvent(new Event("input")); }, on = v => { $("rn-in").value = v; $("rn-in").dispatchEvent(new Event("change")); }, B = y => balance()[y], rows = () => PYS.filter(y => !$("mg" + y).classList.contains("gone")).map(pyName);
    startSet("2027-01-01", null, "2028-12-31"); eq("01/01", [$("rn-in").value, rows()], ["01/01", ["2027", "2028"]]); on("07/01"); eq("the rows", rows(), ["2026\u201327", "2027\u201328", "2028\u201329"]); eq("use by follows", [useShow(useBy()), B(2027).end], ["06/30", true]);
    for (const x of ["06/30/2027", "07/01/2027", "07/02/2027"]) T.click(d(x)); eq("each day in its PTO year", [2026, 2027, 2028].map(y => B(y).left), [9, 8, 10]); typ(2026, "grant", "4"); eq("the next years follow", [2026, 2027, 2028].map(y => B(y).left), [3, 2, 4]); typ(2027, "grant", "12"); eq("until typed", [2026, 2027, 2028].map(y => B(y).left), [3, 10, 12]);
    typ(2027, "carry", "2"); $("ub-in2027").value = "09/30"; $("ub-in2027").dispatchEvent(new Event("change")); eq("a use-by date inside the PTO year", [T.md(B(2027).day), T.md(B(2026).day ?? 0)], ["09/30/2027", "01/01/2027"]); S.useBy = null; typ(2027, "carry", "");
    $("pc-semi").click(); { const v = x => nd(accrual().at.get(d(x)).v + accrual().at.get(d(x)).used); eq("PTO-634: accrued by the PTO year, begun again on its first day, not on 01/01", [rows(), v("06/30/2027"), v("07/01/2027"), v("12/31/2027"), v("01/01/2028"), v("06/30/2028")], [["2026\u201327", "2027\u201328", "2028\u201329"], 4, 0, 6, 6, 12]); eq("the paydays of a PTO year", [2026, 2027].map(y => payRun(y).n), [24, 24]); eq("its field stays, Prorate goes; First Payday is the first of the range", [$("pro-row").hidden, $("pro-w").hidden, $("acr-first").value], [false, true, "01/15/27"]); }
    T.auto("bal"); eq("Auto Maxxer, accrued: no day ahead but the two taken by hand, 07/01 and 07/02", [[...accrual().ahead].map(T.md).join(), [2026, 2027, 2028].every(y => B(y).left >= 0)], ["07/01/2027,07/02/2027", true]); $("pc-semi").click();
    for (const k of ["bal", "long", "week", "two", "ext"]) { T.auto(k); eq("Auto Maxxer, " + k, [2026, 2027, 2028].map(y => B(y).left >= 0), [true, true, true]); } T.auto("bal"); eq("the days of two PTO years used", [B(2026).left, B(2027).left], [0, 0]);
    startSet("2027-01-01", null, "2027-12-31"); eq("one year shown: the PTO years it touches", rows(), ["2026\u201327", "2027\u201328"]); const l0 = B(2027).left, sv = JSON.parse(JSON.stringify(snapshot())); applyScenario(sv); eq("saved and read", [S.renew, S.bal[2026].grant, B(2027).left], [{ m: 7, d: 1 }, 4, l0]); on(""); eq("cleared", [S.renew, rows()], [null, ["2027"]]); T.reset(); return F; },
  "RS1 (PTO-639) the Resets of PTO Balance and Your Schedule clear every submenu of their own box, on the second press, and leave the other's": () => {
    T.reset(); const $ = id => document.getElementById(id), full = () => { const o = snapshot(); delete o.start; return JSON.stringify(o); }, two = id => { $(id).click(); $(id).click(); }, on = () => [...document.querySelectorAll("#strip .folds3 .on")].map(e => e.id).join(); startSet("2027-01-01", null, "2028-12-31"); const s0 = full(), S0 = snapshot();
    const bal = () => { S.bal[2027] = { grant: 15, carry: 4 }; S.useBy = { m: 3, d: 31 }; $("hr-on").click(); S.hrs.len = 7.5; $("rn-in").value = "07/01"; $("rn-in").dispatchEvent(new Event("change")); $("pro-c").click(); $("pc-weekly").click(); S.pin.pay = "2027-01-08"; ptoChanged(); };
    const sch = () => { $("sp-980").click(); $("mp-teacher").click(); S.mand.list.push({ name: "Trip", a: "2027-05-03", b: "2027-05-05" }); schedChanged(); for (const x of ["06/07", "06/08"]) PRE.add(d(x + "/2027")); PRENAME.set(d("06/07/2027"), "Booked"); SXD.name = "Half typed"; T.remPto(T.remind(d("03/10/2027"), "Birthday")); T.remind(d("08/11/2027"), "Anniversary"); $("pers-date").value = "02/"; };
    bal(); $("pdef").click(); eq("one press asks", [$("pdef").textContent, S.pin.mode], ["Confirm", "accrued"]); $("pdef").click(); eq("PTO Balance alone", [full() === s0, S.pro, S.renew, on()], [true, null, null, ""]);
    sch(); $("sdef").click(); eq("one press asks, Your Schedule", [$("sdef").textContent, PERS.length], ["Confirm", 2]); $("sdef").click(); eq("Your Schedule alone", [full() === s0, PERS.length, PRE.size, PRENAME.size, MAND.size, SXD.name, $("pers-date").value, T.pto(), on()], [true, 0, 0, 0, 0, "", "", "", ""]);
    sch(); T.click(d("09/15/2027")); bal(); two("sdef"); eq("Your Schedule's leaves PTO Balance and the PTO days", [S.pin.mode, S.hrs.on, carryOn(), T.pto().includes("09/15"), PERS.length], ["accrued", true, true, true, 0]); two("pdef"); eq("both", full(), s0);
    sch(); bal(); two("pdef"); eq("PTO Balance's leaves Your Schedule", [PERS.length, S.mand.list.length > 0, PRE.size, !!S.week2], [2, true, 2, true]); T.reset(); return F; },
  "RP1 (PTO-638) the wheel over the range picker moves its months and not the page behind": () => {
    T.reset(); startSet("2027-01-01", null, "2028-12-31"); const $ = id => document.getElementById(id), top = () => $("pk-m").querySelector("h4").textContent, roll = (y, o = {}) => { const e = new WheelEvent("wheel", { deltaY: y, bubbles: true, cancelable: true, ...o }); $("pk-m").querySelector("button").dispatchEvent(e); return e.defaultPrevented; };
    $("rng-b").click(); eq("open", top(), "January 2027"); eq("held at the first month", [roll(-120), top()], [true, "January 2027"]); eq("a notch down", [roll(120), top()], [true, "February 2027"]); roll(120); roll(-120); eq("and up", top(), "February 2027"); for (let k = 0; k < 4; k++) roll(20); eq("a trackpad's steps add up", top(), "March 2027"); eq("a notch in lines", [roll(3, { deltaMode: 1 }), top()], [true, "April 2027"]);
    eq("sideways and zoom are left alone", [roll(10, { deltaX: 90 }), roll(120, { ctrlKey: true }), top()], [false, false, "April 2027"]); for (let k = 0; k < 60; k++) roll(120); eq("held at the last", top(), `November ${YEARS[YEARS.length - 1]}`); eq("the range is as it was", [ST, EN], [d("01/01/2027"), d("12/31/2028")]); $("rng-b").click(); T.reset(); return F; },
  "BB1 (PTO-640) a row of PTO Boost's breaks lists its own: the name and dates alone, one row at a time; the total has none": () => {
    T.reset(); T.auto("bal"); const $ = id => document.getElementById(id), W2 = $("sumbrk"), rows = () => [...$("sumpop-t").querySelectorAll("tbody tr")], ev = (e, t, k) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: k })), list = () => [...W2.querySelectorAll("tr")].map(r => [...r.children].map(c => c.textContent).join("|"));
    $("sumpd").click(); eq("shut at first", W2.hidden, true); const all = []; for (const r of rows()) { ev(r.cells[1], "pointerover", "mouse"); eq("as many as the row says", [W2.hidden, list().length, r.classList.contains("on")], [false, parseInt(r.cells[0].textContent, 10), true]); all.push(...list()); const a = r.getBoundingClientRect(), b = W2.getBoundingClientRect(); eq("beside the row, in the window", [b.right <= a.left || b.left >= a.right || b.top >= a.bottom || b.bottom <= a.top, b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight], [true, true]); }
    eq("every break once, with its year while two are shown", all.sort(), segments().map(x => `${brkTitle(x)}|${rng(x.a, x.b, monDay)}, ${yearOf(x.b)}`.replace(/^(.*Dec \d+)( . Jan \d+, )(\d{4})$/, (m, a, b, y) => `${a}, ${y - 1}${b}${y}`)).sort()); eq("one row lit", $("sumpop-t").querySelectorAll(".on").length, 1);
    const r = rows()[0]; ev(r, "click", "touch"); eq("a tap", W2.hidden, false); ev(r, "click", "touch"); eq("again", W2.hidden, true); ev(r, "click", "touch"); ev(W2, "pointerdown", "touch"); eq("a press in the list keeps both", [W2.hidden, $("sumpop").hidden], [false, false]); ev($("year"), "pointerdown", "mouse"); eq("a press elsewhere shuts both", [W2.hidden, $("sumpop").hidden], [true, true]);
    $("sumpd").click(); ev(rows()[0], "pointerover", "mouse"); T.click(d("09/15/2027")); eq("a change of the plan closes the list", [W2.hidden, $("sumpop").hidden], [true, false]); $("sumpd").click(); T.reset(); return F; },
  "SM1 (PTO-641) a press in a submenu keeps it open; one anywhere else in its box closes it, takes what was typed and still does its own work": () => {
    T.reset(); const $ = id => document.getElementById(id), down = e => e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), open = () => [...document.querySelectorAll("#strip :is(.oshift, .lfold)[open]")].map(e => e.id || e.closest(".panel").id).join();
    for (const id of ["cof", "accf", "hrf", "oshift", "bof", "ref"]) { const o = $(id); o.open = true; down(o.querySelector(".drop")); eq(`${id}: a press in it`, open(), id); down(o.closest(".panel").querySelector(".ph")); eq(`${id}: a press on its box`, open(), ""); }
    $("cof").open = true; down($("hrf").querySelector("summary")); eq("another submenu's label swaps them by its own click", open(), "cof"); $("cof").open = false;
    $("ref").open = true; $("pers-name").focus(); $("pers-name").value = "Half typed"; down(document.querySelector("#p-sched .ph")); eq("typed words stay", [open(), $("pers-name").value], ["", "Half typed"]); $("pers-name").value = "";
    const h = document.querySelector("#legal .lfold"); h.open = true; LOPEN.add(2027); down($("hpkg")); $("pk-bank").click(); eq("a schedule picked: the list stays closed", [open(), $("pk-bank").checked], ["", true]); T.reset(); return F; },
  "Y3 (PTO-254) plans are kept by calendar date: read back alike, taken from the older kind, and from a window of other years": () => {
    T.reset(); viewYears(YEARS); viewChanged(); for (const x of ["03/03/2027", "02/02/2028"]) T.click(d(x)); scnKeep(); const o = JSON.parse(localStorage.getItem(SCN_KEY)); eq("dates in storage", [o.v, o.list[0].data.pto, o.list[0].data.hold.map(r => r[0])], [2, ["2027-03-03", "2028-02-02"], ["2027-03-03", "2028-02-02"]]);
    eq("read back", scnIn(o).list[0].data.pto, [d("03/03/2027"), d("02/02/2028")]); const g = (f = {}) => ({ weekOff: S.weekOff.map(Boolean), week2: null, pin: { mode: "granted", cad: "semi", pay: null }, bank: {}, ...f });
    const n = (y, m, k) => Math.round((new Date(y, m - 1, k) - new Date(2026, 0, 1)) / 864e5), A = [true, false, false, false, false, false, true], Z = [true, false, false, false, false, true, true];
    const old = { v: 1, years: [2026, 2027], cur: 0, on: [0], theme: "dark", list: [{ name: "Trip", data: g({ weekOff: A, week2: Z, grant: { 2026: 15, 2027: null }, carry: { 2026: 3, 2027: 1 }, pto: [n(2026, 5, 6), n(2027, 3, 3)], hold: [[n(2026, 5, 6), "h"], [n(2027, 3, 3), "h"]], pin: { mode: "accrued", cad: "biweekly", pay: "2026-01-09" }, pers: [{ id: 1, m: 5, d: 5, name: "Gone", named: true, mode: "off" }, { id: 2, m: 5, d: 6, name: "Kept", named: true, mode: "rec" }, { id: 3, m: 5, d: 7, name: "In 2027", named: true, mode: 2027 }] }), sum: null }, {}, {}, {}] };
    const nw = scnIn(old); applyScenario(nw.list[0].data); eq("the days of the year that stays", [...PTO], [d("03/03/2027")]); eq("the figure it followed", [balIn(2027, "grant"), balIn(2027, "carry"), balIn(2028, "grant")], [15, 1, 15]); eq("reminders", PERS.map(p => [p.name, p.mode]), [["Kept", "rec"], ["In 2027", "off"]]); eq("the paydays run on", payDays(2027).slice(0, 2).map(T.md), ["01/08/2027", "01/22/2027"]);
    const w26 = i => Math.floor((n(2027, 1, i) + new Date(2026, 0, 1).getDay()) / 7) % 2 ? Z : A; eq("the two weeks of a 9/80", [1, 8, 15, 22].map(i => !!patFor(weekPar(dayIndex(2027, 0, i)))[5]), [1, 8, 15, 22].map(i => w26(i)[5]));
    eq("not a set of plans", [scnIn(null), scnIn({ v: 3, years: [2027], list: [] }), scnIn({ v: 2, list: [] })], [null, null, null]);
    localStorage.clear(); localStorage.setItem(SCN_OLD + "2026-2027", JSON.stringify(old)); const th = document.documentElement.dataset.theme; SCN.list.forEach(L => { L.data = null; }); scnLoad(); eq("the last window's plans are found, and one line says so", [SCN.list[0].name, SCN.list[0].data.pto.length, $("moved").hidden, $("moved-t").textContent], ["Trip", 2, false, `The calendar now runs ${YEARS[0]} to ${YEARS[YEARS.length - 1]}. Your plans came with it; what was in 2026 is no longer shown.`]);
    $("moved-x").click(); if (th) document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme; SCN.list.forEach(L => { L.name = L.data = L.sum = null; }); T.reset(); scnKeep(); return F; },
  "S1 (PTO-418, PTO-444) a state adds its own days to the package and takes none away, a package keeps the state's days, and the x takes out what the state added": () => {
    const inp = document.getElementById("usst-in"), pick = st => { inp.blur(); inp.value = ""; inp.focus(); [...document.querySelectorAll("#st-list .copt")].find(x => x.dataset.v === st).click(); }, x = () => document.getElementById("usst-clr").click(), take = k => bankTake(pkgMap(PKGS.find(x => x.k === k))), on = () => BANK.filter(h => S.bank[h.id]).map(h => h.id).join();
    for (const st of ["US-AK", "US-CA", "US-TX", "US-OR"]) for (const k of ["fed", "bank", "ess", "all"]) { T.reset(); take(k); const was = on(); pick(st); eq(`${k}, ${st}`, [pillOf(), STD.size === stFree().length, stAll(), was.split(",").every(id => S.bank[id])], [k, true, true, true]); const sv = T.save(), o = on(); T.load(sv); eq(`${k}, ${st}, saved and read`, [on() === o, pillOf(), stAll()], [true, k, true]); x(); eq(`${k}, ${st}, the x`, [on() === was, pillOf(), STD.size], [true, k, 0]); }
    T.reset(); pick("US-CA"); const n = STD.size; for (const k of ["bank", "ess", "all"]) { take(k); eq(k, [pillOf(), STD.size, stAll()], [k, n, true]); } x(); eq("All keeps its own rows", pillOf(), "all"); T.reset(); pick("US-CA"); pick("US-AK"); const c = on(); T.reset(); pick("US-AK"); eq("another state in its place", on(), c); T.reset(); return F; },
  "S3 (PTO-447, PTO-448) Shifts says On or Off and a click on the shift that is on goes back to the weekly days; a year's Holiday List is Custom where its days are no package's, the state's days aside": () => {
    const $ = id => document.getElementById(id), say = id => $(id).textContent + ($(id).classList.contains("on") ? " *" : ""); T.reset(); const wk = JSON.stringify(S.weekOff); eq("at rest", say("osh-l"), "Shifts");
    for (const k of ["980", "223", "44", "2448", "4896"]) { $("sp-" + k).click(); eq(k, [say("osh-l"), $("sp-" + k).getAttribute("aria-pressed")], ["Shifts On *", "true"]); $("sp-" + k).click(); eq(k + " again", [say("osh-l"), JSON.stringify(S.weekOff), S.week2, S.rot], ["Shifts", wk, null, null]); } $("sp-980").click(); $("sp-44").click(); $("sp-44").click(); eq("from 9/80 to 4/4 and off", [say("osh-l"), S.week2], ["Shifts", null]);
    T.reset(); YF.legal = new Set(YEARS); renderSchedule(); const l = () => [say("hl-l2027"), say("hl-l2028")], D = ["2027 Holidays", "2028 Holidays"], C = ["2027 Holidays On *", D[1]]; eq("Federal", l(), D); for (const k of ["bank", "ess", "all"]) { bankTake(pkgMap(PKGS.find(x => x.k === k))); eq(k, l(), D); }
    T.reset(); YF.legal = new Set(YEARS); const inp = $("usst-in"); inp.blur(); inp.value = ""; inp.focus(); [...document.querySelectorAll("#st-list .copt")].find(x => x.dataset.v === "US-CA").click(); eq("California", l(), D); const b = BANK.find(h => /^pres/.test(h.id) && yearOf(h.i) === 2027); $("bk-" + b.id).click(); eq("one unticked", l(), C); $("bk-" + b.id).click(); eq("and ticked", l(), D);
    const e = T.evOn(d("04/14/2027")) || T.evOn(d("04/15/2027")); setEv(e, T_OFFICIAL); treeDone(); eq("an event made a holiday", l()[0], C[0]); T.reset(); YF.legal = new Set([YEAR]); renderSchedule(); return F; },
  "A1 (PTO-443) no PTO accrues in Blackout Dates that use none, the year still brings its whole amount, and the rate says so": () => {
    T.reset(); const $ = id => document.getElementById(id), add = (a, b) => { S.mand.list.push({ name: "Shutdown", a, b }); schedChanged(); ptoChanged(); }, got = x => nd(accrual().at.get(d(x)).v), bring = x => accrual().at.get(d(x)).add; $("pc-semi").click(); eq("without", [$("acr-each0").value, $("acr-sus2027").hidden], ["0.417", true]);
    T.pre(d("03/01/2027"), d("03/05/2027")); eq("one that uses PTO changes nothing", [$("acr-each0").value, $("acr-sus2027").hidden], ["0.417", true]); T.reset(); $("pc-semi").click(); add("2027-07-01", "2027-07-31"); eq("July", [$("acr-each0").value, $("acr-sus2027").hidden, $("acr-sus2027").textContent, bring("07/15/2027"), bring("07/30/2027"), nd(bring("08/13/2027")), got("12/31/2027")], ["0.455", false, "Blackout accrues no PTO", 0, 0, 0.45, 10]);
    const r = $("acr-each0"); r.value = "0.5"; r.dispatchEvent(new Event("change")); eq("a rate typed", [balIn(2027, "grant"), got("12/31/2027")], [11, 11]); T.reset(); $("pc-weekly").click(); add("2027-07-05", "2027-07-06"); const wk = [...accrual().pay].filter(([i]) => yearOf(i) === 2027), k = wk.findIndex(([i]) => i >= d("07/06/2027")), st = j => wk[j][1].got - wk[j - 1][1].got; eq("a week partly out brings its share", [nd(st(k) / st(k - 1) * 100), got("12/31/2027")], [60, 10]);
    T.reset(); $("pc-semi").click(); add("2027-01-01", "2028-12-31"); eq("all of it out: shared evenly", [$("acr-sus2027").hidden, got("12/31/2027")], [true, 10]); T.reset(); return F; },
  "M5 (PTO-446) the mouse wheel's zoom keeps the Timeline's line on its date until the mouse moves": async () => {   // PTO-484 (chat 97): the closest zoom is one month (3 Months until v2.0.56, when it read 3 and scrollLeft 0)
    T.reset(); const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), v = $("tl-view"); $("vw-tl").click(); await fr(); tlZoom("3"); v.scrollLeft = 0; await fr(); const q = v.getBoundingClientRect(), at = x => ({ bubbles: true, cancelable: true, clientX: q.left + x, clientY: q.top + 200 }), mv = x => v.dispatchEvent(new PointerEvent("pointermove", { ...at(x), pointerType: "mouse" })), wh = async (dy, x) => { for (let n = 0; n < 16; n++) { v.dispatchEvent(new WheelEvent("wheel", { ...at(x), deltaY: dy })); await fr(); } };
    const x = TL.X(d("01/31/2027")) + TL.P / 2; mv(x); eq("on the day", TL.r, d("01/31/2027")); await wh(100, x); mv(x + 1); eq("out to the year", [TL.view, TL.r], ["y", d("01/31/2027")]); await wh(-100, x); eq("and in past the month, the day under the mouse", [TL.P * 31 > v.clientWidth, TL.r, TL.X(TL.r) - v.scrollLeft <= x + 1.5 && x < TL.X(TL.r) + TL.P - v.scrollLeft + 1.5], [true, d("01/31/2027"), true]); await wh(100, x); mv(x + 20); eq("the mouse moves", TL.r > d("02/28/2027"), true); $("vw-cal").click(); T.reset(); return F; },
  "H6 (PTO-422) ahead of accrual is exact, and the same in Days and Hours": () => {
    T.reset(); document.querySelector("#pc-semi").click(); const g = [...accrual().at], i = g.find(([i, x]) => isWork(i) && x.v > 0.5 && x.v < 1)?.[0], k = g.find(([i, x]) => isWork(i) && x.v >= 1)?.[0]; eq("a day short of one in hand, a day with it", [i > 0, k > i], [true, true]);
    for (const h of [false, true]) { S.hrs.on = h; T.click(i); eq(`the first, hours ${h}`, accrual().ahead.has(i), true); T.click(i); T.click(k); eq(`the second, hours ${h}`, accrual().ahead.has(k), false); T.click(k); } T.reset(); return F; },
  "H7 (PTO-050) in Hours every figure is a quarter hour, and the year brings its whole amount": () => {
    T.reset(); document.querySelector("#pc-semi").click(); S.hrs.on = true; const q = x => Math.abs(x * 4 - Math.round(x * 4)) < 1e-3, y = YEARS[0];
    for (const [len, g] of [[null, null], [7.5, 100.5], [8.25, 133.1]]) { S.hrs.len = len; S.bal[y].grant = g; if (g) S.bal[y].grantH = true; const A = [...accrual().at].filter(([i]) => yearOf(i) === y), D = dayLen();
      eq(`quarters, ${len} ${g}`, A.every(([, x]) => q(x.v * D) && q(x.add * D)), true); eq(`the year, ${len} ${g}`, nd(A.reduce((n, [, x]) => n + x.add, 0) * D), nd(balIn(y, "grant") * D)); }
    S.hrs.len = null; S.bal[y].grant = null; delete S.bal[y].grantH; T.reset(); return F; },
  "S2 (PTO-426) only the United States can be taken in Country": () => {
    T.reset(); eq("off", CTRYS().filter(x => !x.sep && !x.off).map(x => x.v), ["US"]); return F; },
  "H4 (PTO-050) the unit typed stays, and a 9/80's short day": () => {
    T.reset(); S.hrs.on = true; ptoChanged(); const A = () => bal(balance()[2027].avail), typ = v => { const x = PIN_IN.find(r => r.y === 2027 && r.k === "grant").inp; x.value = v; x.dispatchEvent(new Event("input")); };
    S.hrs.len = 10; ptoChanged(); eq("10 days at 10 hours", A(), "100"); typ("80"); S.hrs.len = 8; ptoChanged(); eq("80 hours stay", A(), "80"); const sv = JSON.parse(JSON.stringify(snapshot())); applyScenario(sv); eq("saved and read", A(), "80"); S.hrs.len = 10; ptoChanged(); eq("read as hours", A(), "80");
    S.hrs.on = false; ptoChanged(); eq("in Days", A(), "8"); typ("12"); S.hrs.on = true; S.hrs.len = 7.5; ptoChanged(); eq("12 days stay", A(), "90");
    T.reset(); S.hrs.on = true; pickSched("980"); eq("9/80", [dayLen(), shortLen(), A()], [9, 8, "90"]); const f = [...Array(60).keys()].find(k => isWork(k) && isShort(k)); eq("the short day is a Friday", dowOf(f), 5); T.click(f); eq("it costs 8 hours", bal(balance()[2027].used), "8"); inv("9/80");
    return F; },
  "L1 (PTO-038) a use-by date: PTO on or before it draws on the carryover first, the rest of the carryover goes the day after": () => {
    T.reset(); const typ = (k, v) => { const x = PIN_IN.find(r => r.y === 2027 && r.k === k).inp; x.value = v; x.dispatchEvent(new Event("input")); }, by = v => { const i = document.getElementById("ub-in2027"); i.value = v; i.dispatchEvent(new Event("change")); }, b = () => balance()[2027], rem = () => document.getElementById("left2027").textContent, over = () => document.getElementById("left2027").classList.contains("over");
    typ("carry", "5"); eq("no date: all of it", [b().left, rem()], [15, "15"]); by("03/31"); eq("the date", [S.useBy.m, S.useBy.d], [3, 31]); eq("what later PTO can use, and Remaining", [b().left, b().lost, rem()], [10, 5, "15"]);
    T.click(d("02/10/2027")); T.click(d("03/31/2027")); eq("two used by the date", [b().left, b().lost, rem()], [10, 3, "13"]); const c = CELLS.get(d("03/31/2027")); eq("the day's band", c.querySelector(".pchip").textContent, "3 expire"); eq("the day before the cut", accrual().at.get(d("03/31/2027")).v, 13); eq("the day after", accrual().at.get(d("04/01/2027")).v, 10);
    for (const x of ["04/05", "04/06", "04/07", "04/08", "04/09", "04/12", "04/13", "04/14", "04/15", "04/16"]) T.click(d(x + "/2027")); eq("ten after it fit", [b().left, rem(), over()], [0, "3", false]);
    T.click(d("04/19/2027")); eq("the eleventh is over", [b().left, rem(), over()], [-1, "-1", true]); T.click(d("03/30/2027")); eq("one more before the date does not help", b().left, -1); T.click(d("04/19/2027"));
    const sv = JSON.parse(JSON.stringify(snapshot())); applyScenario(sv); eq("saved and read", [S.useBy, b().left], [{ m: 3, d: 31 }, 0]); by(""); eq("cleared: as without a date", [S.useBy, b().left, "useBy" in snapshot()], [null, 2, false]);
    by("13/40"); eq("no such date is not taken", [S.useBy, document.getElementById("ub-in2027").getAttribute("aria-invalid")], [null, "true"]);
    T.reset(); typ("carry", "5"); by("03/31"); for (const k of ["bal", "long", "week", "two", "ext"]) { T.auto(k); eq("PTO-463: Auto Maxxer uses the carried days by the date and all the rest, " + k, [b().used, b().left, b().lost, b().by >= 5, aunMax(2027)], [15, 0, 0, true, 15]); } eq("no yellow card", document.querySelectorAll(".sug.on.over").length, 0); document.getElementById("pdef").click(); document.getElementById("pdef").click(); eq("PTO Balance's Reset", S.useBy, null);
    return F; },
  "L2 (PTO-038, PTO-442) Carryover, Accruals and Hours are folds whose labels say what is on: a carryover above 0 turns the first on, a pay cycle the second, and the Off / On toggle in its fold the third; Use by is 12/31 until typed and takes nothing from the year; the balance row adds up; the page opens in Days": () => {
    T.reset(); const $ = id => document.getElementById(id), typ = v => { const x = PIN_IN.find(r => r.y === 2027 && r.k === "carry").inp; x.value = v; x.dispatchEvent(new Event("input")); }, lab = ["cof-l", "acf-l", "hrf-l"], line = () => [lab.map(k => $(k).textContent).join("|"), lab.filter(k => $(k).classList.contains("on")).length];
    for (const k of ["cof", "accf"]) { $(k).querySelector("summary").click(); eq("a label opens its fold and switches nothing", [$(k).open, line()[1]], [true, 0]); $(k).querySelector("summary").click(); eq("and closes it", $(k).open, false); }
    const row = () => { const n = k => +$(k + "2027").textContent, g = +$("mcg2027").querySelector("input").value; return [$("cryb2027").hidden ? null : n("cry"), n("used"), n("left"), g + ($("cryb2027").hidden ? 0 : n("cry")) - n("used") === n("left")]; };
    eq("at rest", [line(), $("ub-in2027").value, row()], [["Carryover|Accruals|Hours", 0], "12/31", [null, 0, 10, true]]); const s0 = JSON.stringify(snapshot()); typ("5");
    eq("a figure turns it on", [line(), row(), $("cryb2027").querySelector("input"), CELLS.get(d("12/31/2027")).querySelector(".pchip").textContent], [["Carryover On|Accruals|Hours", 1], [5, 0, 15, true], null, "5 expire"]); eq("all of it can be planned", [balance()[2027].left, aunMax(2027)], [15, 15]);
    T.click(d("02/10/2027")); eq("used", $("cu2027").textContent, "1 of 5"); typ("0"); eq("0 turns it off", [line()[0], row()], ["Carryover|Accruals|Hours", [null, 1, 9, true]]); typ("5"); const sv = T.save(); T.load(sv); eq("saved and read", [carryOn(), row()], [true, [5, 1, 14, true]]); T.load({ ...sv, co: false }); eq("a plan kept switched off reads so", [carryOn(), row()], [false, [null, 1, 9, true]]); T.load(sv);
    const by = v => { $("ub-in2027").value = v; $("ub-in2027").dispatchEvent(new Event("change")); }; by("3/31"); eq("a date", [$("ub-in2028").value, S.useBy, balance()[2027].left], ["03/31", { m: 3, d: 31 }, 10]); by("12/31"); eq("12/31 typed is the default", [S.useBy, balance()[2027].left], [null, 14]); by("3/31");
    for (const x of ["04/05", "04/06", "04/07", "04/08", "04/09", "04/12", "04/13", "04/14", "04/15", "04/16", "04/19"]) T.click(d(x + "/2027")); eq("over: the carryover that went unused is out of the row", [row(), $("cu2027").textContent], [[1, 12, -1, true], "1 of 5"]);
    $("pc-weekly").click(); eq("accruals", line(), ["Carryover On|Accruals On|Hours", 2]); $("pc-weekly").click(); eq("and off", S.pin.mode, "granted"); $("pdef").click(); $("pdef").click(); eq("PTO Balance's Reset", [line()[0], S.useBy], ["Carryover|Accruals|Hours", null]);
    T.reset(); eq("Reset is as the page opens", JSON.stringify(snapshot()), s0); const old = JSON.parse(s0); old.carry[2027] = 4; applyScenario(old); eq("a plan kept before, with a carryover, reads on", [carryOn(), row()[0]], [true, 4]);
    T.reset(); { const h = $("hrf").querySelector("summary"), st = () => [S.hrs.on, $("hrf").open, $("hrf-l").textContent, $("hrf-l").classList.contains("on"), $("hr-len").disabled]; h.click(); eq("PTO-464: the label opens Hours and switches nothing", st(), [false, true, "Hours", false, true]); $("hr-on").click(); eq("On", st(), [true, true, "Hours On", true, false]); const up = $("hrg").querySelector(".up"), dn = $("hrg").querySelector(".dn"); up.click(); up.click(); dn.click(); eq("+ and - by half an hour", [$("hr-len").value, dayLen()], ["8.5", 8.5]); dn.click(); h.click(); eq("the label closes it, still on", st(), [true, false, "Hours On", true, false]); $("hr-off").click(); eq("Off", [S.hrs.on, $("hrf-l").textContent], [false, "Hours"]); $("hr-on").click(); $("pdef").click(); $("pdef").click(); eq("a Reset", st(), [false, false, "Hours", false, true]); $("hr-on").click(); $("hrf").open = false; } typ("40"); SCN.list[0].data = JSON.parse(JSON.stringify(snapshot())); const was = localStorage.getItem(SCN_KEY); localStorage.setItem(SCN_KEY, JSON.stringify({ v: 1, years: YEARS, cur: 0, theme: null, list: SCN.list })); scnLoad(); applyScenario(SCN.list[0].data);
    eq("a plan left in Hours opens in Days, its figure kept", [S.hrs.on, bal(balIn(2027, "carry")), S.bal[2027].carryH], [false, "5", true]); if (was === null) localStorage.removeItem(SCN_KEY); else localStorage.setItem(SCN_KEY, was); T.reset(); return F; },
  "L3 (PTO-038) carryover not used by its date has a red clock in PTO Balance, its label the date, and is red on its day in the calendar and on the Timeline, whose head says it while the line is there; in none of them once it is used": async () => {
    T.reset(); const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), red = id => $(id).parentNode.classList.contains("lose"), say = i => { TL.mx = null; TL.r = i; tlRead(); return $("tl-exp").textContent; };
    const all = () => [red("cu2027"), red("cry2027") && $("cryl2027").textContent === "Use by 03/31" && !!$("cry2027").querySelector(".clk") && /^\d+ days? carried over\. The red clock means there are days that will expire: \d not used by Mar 31, 2027\./.test($("cryb2027").title), CELLS.get(d("03/31/2027")).classList.contains("lose"), !!$("tl-c").querySelector(".tlubl"), say(d("03/31/2027")), say(d("02/10/2027"))];
    $("vw-tl").click(); await fr(); eq("no carryover", all(), [false, false, false, false, "", ""]); S.bal[2027].carry = 2; S.useBy = { m: 3, d: 31 }; ptoChanged(); await fr(); eq("two", all(), [true, true, true, true, "2 carryover days expire Mar 31", ""]);
    T.click(d("03/01/2027")); await fr(); eq("one", all(), [true, true, true, true, "1 carryover day expires Mar 31", ""]);
    T.click(d("03/02/2027")); await fr(); eq("used", all(), [false, false, false, false, "", ""]); $("vw-cal").click(); T.reset(); return F; },
  "M3 (PTO-438, PTO-048) a click on the Timeline takes the day under the line as PTO and the next gives it back; the plan's line names the day; a holiday outside every break has a color of its own": async () => {
    T.reset(); for (const e of document.querySelectorAll(".strip details:has(> .drop)[open]")) e.open = false;   // a drop an earlier case left open would lie over the Timeline
    const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), v = $("tl-view"), on = x => { TL.mx = null; TL.r = d(x); tlRead(); return $("tl-names").textContent; };
    const hit = dy => { const q = v.getBoundingClientRect(); v.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: q.left + 200, clientY: q.top + dy })); }, un = () => $("tl-c").querySelectorAll(".tlday.h.un").length; $("vw-tl").click(); await fr(); const n = un();   // PTO-478 (chat 97): the months' names stand at the foot, TL_MO high; a track is pressed above them, the plan's line at the top
    on("05/28/2027"); hit(v.clientHeight - 30 - TL_MO); await fr(); eq("taken, and in PTO Maxxer", [PTO.has(d("05/28/2027")), $("used2027").textContent, $("tl-c").querySelectorAll(".tlb").length, !!document.querySelector(".bkd > .p")], [true, "1", 1, true]); eq("Memorial Day is in a break now", un(), n - 1);
    eq("names", [on("05/31/2027"), $("tl-names").querySelectorAll(".un").length, on("09/06/2027"), $("tl-names").querySelectorAll(".un").length, on("09/07/2027")], ["Memorial Day", 0, "Labor Day", 1, ""]); on("05/28/2027"); hit(15); await fr(); eq("not from a plan's line", PTO.size, 1); hit(v.clientHeight - 30 - TL_MO); await fr(); eq("given back", [PTO.size, un()], [0, n]);
    on("05/29/2027"); hit(v.clientHeight - 30 - TL_MO); await fr(); eq("a Saturday is only selected, as on the calendar", [PTO.size, selDay], [0, d("05/29/2027")]); $("vw-cal").click(); T.reset(); return F; },
  "Z1 (PTO-527) the Timeline's zoom: - and + step Week, Month, Months and Year, each off at its end; the track holds still as flags stack (PTO-531)": async () => {
    T.reset(); const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), n = () => Math.round($("tl-view").clientWidth / TL.P), off = () => ($("tl-out").disabled ? "o" : "") + ($("tl-in").disabled ? "i" : "");
    $("vw-tl").click(); await fr(); tlZoom("y"); await fr(); const o = [n(), off()];
    for (const id of ["tl-in", "tl-in", "tl-in", "tl-out"]) { $(id).click(); await fr(); o.push(n(), off()); }
    eq("Year, +, +, +, -", o, [365, "o", 92, "", 31, "", 7, "i", 31, ""]);
    tlZoom("y"); await fr(); const top = () => Math.round($("tl-c").querySelector(".tlbar").getBoundingClientRect().top), a = top(); for (const k of ["03/12/2027", "04/09/2027", "03/26/2027", "05/07/2027"]) { TL.r = d(k); tlPick(); await fr(); }
    eq("four new breaks, the track where it was", [$("tl-c").querySelectorAll(".tlb").length > 1, top()], [true, a]); tlZoom("3"); await fr(); $("tl-view").scrollLeft = 0; await fr(); $("vw-cal").click(); T.reset(); return F; },
  "TL2 (PTO-536 to 538, 542) the Timeline: no month totals; day names and week lines at Month and closer only; the day's kind in its own tag at the bars' middle; no hover text on the bars": async () => {
    T.reset(); const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), c = () => $("tl-c"), kind = () => c().querySelector(".tlk").textContent;
    for (const k of ["01/14/2027", "01/15/2027", "01/19/2027"]) T.click(d(k)); dsApply("rem", [d("01/21/2027")]); dsApply("blk", [d("01/26/2027")]); $("vw-tl").click(); await fr(); tlZoom("m"); await fr();
    const at = () => [c().querySelectorAll(".tldw").length > 0, c().querySelectorAll(".tlmo.wk").length > 0]; const m = at(), none = [c().querySelectorAll(".tlmt, .tlhill title").length, c().querySelector(".tltag:not(.tlk)").children.length > 0 && !c().querySelector(".tltag:not(.tlk) .k")];
    const k = []; for (const x of ["01/15/2027", "01/18/2027", "01/20/2027", "01/21/2027", "01/23/2027", "01/26/2027"]) { TL.mx = null; TL.r = d(x); tlRead(); k.push(kind()); }
    tlZoom("y"); await fr(); eq("names and week lines at Month, none at Year; no totals or bar titles; the kinds", [m, at(), ...none, k], [[true, true], [false, false], 0, true, ["PTO", "Holiday", "Work Day", "Work Day · Reminder", "Day Off", "Blackout, Off Work"]]);
    tlZoom("3"); await fr(); $("tl-view").scrollLeft = 0; await fr(); $("vw-cal").click(); S.mand.list = []; schedChanged(); T.reset(); return F; },
  "BO2 (PTO-646) Blackout, At Work: no PTO of any kind, accrual as usual, no day off; Off Work is what a plan without the choice reads; a line saved with PTO on keeps its PTO until its button is pressed": () => {
    T.reset(); const $ = id => document.getElementById(id), R = (a, b, w, name = "Season") => { S.mand.list.push({ name, a, b, ...(w ? { w: true } : {}) }); schedChanged(); }, off = () => segments().reduce((n, x) => n + x.b - x.a + 1, 0), inn = (a, b) => [...PTO, ...PRE].filter(i => i >= d(a) && i <= d(b)).length;
    T.click(d("03/09/2027")); R("2027-03-08", "2027-03-14", true); eq("PTO there goes", inn("03/08/2027", "03/14/2027"), 0); T.click(d("03/10/2027")); eq("a click takes none", inn("03/08/2027", "03/14/2027"), 0); eq("kinds: work, no PTO; a weekend stays off", [wrkAt(d("03/10/2027")), dayOff(d("03/10/2027")), isWork(d("03/10/2027")), dayOff(d("03/13/2027")), wrkAt(d("03/13/2027"))], [true, false, false, true, false]);
    dsApply("pto", [d("03/11/2027")]); eq("nor Day Status", inn("03/08/2027", "03/14/2027"), 0); eq("nor pre-approved", preDays("2027-03-08", "2027-03-12").err, "Blackout has you working then, with no PTO.");
    T.click(d("03/05/2027")); eq("a break stops before it", segments().map(x => [x.a, x.b]).filter(x => x[0] <= d("03/05/2027") && x[1] >= d("03/05/2027")), [[d("03/05/2027"), d("03/07/2027")]]);
    const row = () => document.querySelector("#mand-list .mrow:not(.new)"), step = () => row().querySelector(".mkind").click(); eq("the row", [row().className, [...row().querySelectorAll("button")].map(b => b.textContent)], ["mrow wrk", ["At Work", "\u00d7"]]);
    const pl = JSON.parse(JSON.stringify(snapshot())); scnApply(pl); schedChanged(); eq("kept in the plan", pl.mand.list, [{ name: "Season", a: "2027-03-08", b: "2027-03-14", w: true }]); step(); eq("to Off Work", [S.mand.list[0].w, dayOff(d("03/10/2027"))], [undefined, true]); eq("Off is kept as it always was", Object.keys(snapshot().mand.list[0]), ["name", "a", "b"]);
    S.mand.list = []; schedChanged(); T.pre(d("03/08/2027"), d("03/12/2027")); const old = JSON.parse(JSON.stringify(snapshot())), used = () => $("used2027").textContent, u5 = used(); T.reset(); scnApply(old); schedChanged(); eq("a line saved with PTO on", [PRE.size, used() === u5, row().querySelector(".mkind").textContent], [5, true, "5 PTO"]); step(); eq("it says what came back", $("pre-err").textContent, "5 PTO days back on your balance."); eq("from PTO to Off Work", [PRE.size, S.mand.list.map(r => [r.a, r.b, r.w])], [0, [["2027-03-08", "2027-03-12", undefined]]]); step(); eq("then At Work", S.mand.list[0].w, true);
    T.reset(); const v = (id, t) => { $(id).value = t; $(id).dispatchEvent(new Event("input")); }; eq("a new line starts Off Work", $("bo-kind").textContent, "Off Work"); $("bo-kind").click(); v("bo-a", "03/08/27"); eq("the dates stay when it is stepped", [$("bo-kind").click(), $("bo-kind").textContent, $("bo-a").value].slice(1), ["Off Work", "03/08/27"]); $("bo-kind").click(); $("bo-go").click(); eq("added At Work, and the next starts Off Work", [S.mand.list.map(r => [r.a, r.w]), $("bo-kind").textContent], [[["2027-03-08", true]], "Off Work"]);
    T.reset(); $("pc-semi").click(); R("2027-07-01", "2027-07-31", true); eq("accrues as usual", [$("acr-each0").value, $("acr-sus2027").hidden], ["0.417", true]);
    for (const k of ["bal", "long", "week", "two", "ext"]) { T.reset(); R("2027-06-28", "2027-07-09", true); R("2027-11-22", "2027-12-31", true); T.auto(k); eq(k + ": Auto Maxxer takes none", [inn("06/28/2027", "07/09/2027"), inn("11/22/2027", "12/31/2027"), PTO.size > 0], [0, 0, true]); }
    T.reset(); R("2027-07-07", "2027-07-09", true); eq("a day beside it is not taken for being alone", ladderFor({ block: [d("07/03/2027"), d("07/05/2027")], keep: null, bare: true }).core.days, []);
    T.reset(); R("2027-01-11", "2027-01-22", true); eq("a holiday between days worked keeps its card", SUGS.filter(G => G.at <= d("01/18/2027") && G.to >= d("01/18/2027")).map(G => [G.at, G.to, G.lad.L.length, G.lad.R.length]), [[d("01/16/2027"), d("01/18/2027"), 0, 0]]);
    T.reset(); R("2027-03-08", "2027-03-12", true); R("2027-03-10", "2027-03-10", false, "Closed"); eq("Off wins where both are", [dayOff(d("03/10/2027")), wrkAt(d("03/10/2027")), wrkAt(d("03/09/2027"))], [true, false, true]); dsApply("clr", [d("03/09/2027")]); eq("Clear cuts the row, still Working", S.mand.list.filter(r => r.w).map(r => [r.a, r.b]), [["2027-03-08", "2027-03-08"], ["2027-03-10", "2027-03-12"]]);
    T.reset(); return F; },
  "BO1 (PTO-477) Blackout: Leave, Teaching and Manufacturing are one of three; Leave's breaks are kept while another is on": () => {
    T.reset(); const $ = id => document.getElementById(id), lit = () => ["leave", "teacher", "manu"].map(k => $("mp-" + k).getAttribute("aria-pressed")[0]).join(""), lv = () => S.mand.list.filter(r => r.t === "leave").length;
    $("mp-manu").click(); const m = lit(); $("mp-leave").click(); const l = [lit(), $("bo-name").value];
    $("bo-a").value = "03/01/27"; $("bo-a").dispatchEvent(new Event("input")); $("bo-a").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })); const added = lv();
    $("mp-teacher").click(); const t = [lit(), lv()]; $("mp-leave").click(); const back = [lit(), lv()]; $("mp-leave").click(); $("mp-leave").click(); const off = [lit(), lv()];
    eq("Manufacturing, Leave, a break, Teaching, Leave back, Leave off", [m, ...l, added, ...t, ...back, ...off], ["fft", "tff", "Leave", 1, "ftf", 0, "tff", 1, "fff", 0]);
    S.mand.list = []; S.mand.kept = {}; SXD.lv = false; SXD.name = SXD.a = SXD.b = ""; schedChanged(); T.reset(); return F; },
  "B1 (PTO-434) Basic: one year, no left pane, Auto Maxxer in PTO Balance, the notice for Advanced settings, the choice kept; Advanced puts the years back": async () => {
    T.reset(); const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), seen = id => !!$(id) && getComputedStyle($(id)).display !== "none" && $(id).offsetParent !== null;
    viewYears([2027, 2028]); viewChanged(); $("md-b").click(); await fr();
    eq("Basic", [BASIC, [...YS].join(), seen("lpane"), seen("vtog"), seen("pr-pl"), seen("calz") && !$("cz-in").disabled && MO.fit && !MO.on && MO.n === (czW() >= 1282 ? 3 : 2), $("au-strat").parentNode.id, seen("adv-n"), localStorage.getItem(MODE_KEY), seen("p-amx")], [true, "2027", false, false, false, true, "amx-b", false, "basic", true]);
    { const m = document.querySelector(".main"), wait = () => new Promise(r => setTimeout(r, 80)), at = async w => { m.style.maxWidth = w; await wait(); return [YRON, MO.on ? 1 : MO.n]; }, wide = await at("");
      eq("PTO-660: Basic follows the pane's width, 1 to 3 months, never 12", [await at("700px"), await at("1000px"), await at("")], [[false, 1], [false, 2], wide]); setSpan("y"); $("md-a").click(); $("md-b").click(); eq("and fits again, not 12", [YRON, MO.on ? 1 : MO.n], wide);
      setSpan("1"); eq("a zoom chosen stays", [await at("1000px"), await at("")], [[false, 1], [false, 1]]); $("md-a").click(); YR.want = false; $("md-b").click(); await fr(); }
    $("au-strat").querySelector("button").click(); await fr(); eq("Auto Maxxer plans from PTO Balance", PTO.size > 0, true); $("au-strat").querySelector("button").click();
    S.bal[2027].carry = 3; ptoChanged(); eq("a setting made in Advanced is named", [seen("adv-n"), $("adv-n").title.includes("Carryover")], [true, true]); S.bal[2027].carry = null; ptoChanged(); eq("and goes", seen("adv-n"), false);
    for (const [n, go] of [["Reset Plan", () => { $("calcdef").click(); $("calcdef").click(); }], ["Reset All Plans", scnResetAll]]) for (const m of ["md-b", "md-a"]) {
      $("md-a").click(); startSet("2027-02-01", null, "2028-06-30"); S.useBy = { m: 3, d: 31 }; ptoChanged(); $(m).click(); await fr(); if (m === "md-b") eq("PTO-630: the mark names both", advUsed(), ["Carryover", "Custom Range"]);
      go(); await fr(); eq(`PTO-630: ${n} from ${m} clears the range and the mark`, [ST, advUsed().join(), seen("adv-n"), [...YS].join(), SCN.list[0].data, localStorage.getItem(RNG_KEY)], [null, "", false, "2027", null, "[0,0]"]); $("md-a").click(); await fr(); eq("and Advanced opens on the first year", [...YS].join(), "2027"); }
    viewYears([2027, 2028]); viewChanged(); $("md-b").click(); $("calcdef").click(); $("calcdef").click(); $("md-a").click(); await fr(); eq("PTO-630: the years Advanced had are not brought back", [[...YS].join(), Object.values(YF).every(v => [...v].join() === "2027")], ["2027", true]); viewYears([2027, 2028]); viewChanged();
    $("md-a").click(); await fr(); eq("Advanced", [BASIC, [...YS].join(), seen("lpane"), seen("calz"), $("au-strat").parentNode.id, localStorage.getItem(MODE_KEY), seen("p-amx")], [false, "2027,2028", true, true, "amx-b", "adv", true]);
    viewYears([2027]); viewChanged(); T.reset(); return F; },
  "M4 (PTO-431, PTO-433, PTO-040) four plans, any number on: the Timeline stacks them and what belongs to one plan is off; a plan's name shows it alone; a click takes the day in the plan pressed": async () => {
    T.reset(); scnKeep(); const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), v = $("tl-view"), secs = () => [...$("tl-c").querySelectorAll("section")], nums = () => secs().map(e => e.querySelector(".st:nth-child(2) .n").textContent).join(), tab = k => $("pr-pl").querySelector(`[data-k="${k}"]`);
    eq("four", [0, 1, 2, 3].map(k => tab(k).textContent).join(), "Cal A,Cal B,Cal C,Cal D"); T.click(d("05/28/2027")); scnKeep(); scnShow(1); T.click(d("02/12/2027")); T.click(d("02/16/2027")); scnKeep(); scnShow(0); const was = JSON.stringify(snapshot());
    const ln = c => [...$("m1").querySelectorAll(".grid " + c)].map(e => e.style.gridColumnStart + "+" + e.style.getPropertyValue("--k")).join(); eq("one plan: its green line across February's long weekend, no plan lines", [ln(".brkl"), ln(".planl")], ["7+1,1+2", ""]);
    tab(1).click(); tab(3).click(); eq("on", [[...SCN.on].join(), SCN.cur, $("scn-copy").disabled, $("p-days").inert, $("cmph").hidden, document.querySelectorAll("#year .planl").length > 0], ["0,1,3", 0, true, true, false, true]);
    eq("February: Cal B off 02/12 to 02/16, the others the long weekend; no green line", [ln(".planl"), document.querySelectorAll("#year .brkl").length], ["7+1,1+2,6+2,1+3,7+1,1+2", 0]);
    setView(true); await fr();   // PTO-592: the calendar shows them too, so what belongs to one plan is off there as well
    eq("stacked, the plan on screen untouched", [secs().map(e => e.dataset.k).join(), nums().startsWith("1,2,"), JSON.stringify(snapshot()) === was, $("p-days").inert, $("ltabs").inert, !$("p-max").title, !!$("views").closest("[inert]"), !!$("p-sug2027").closest("[inert]")], ["0,1,3", true, true, true, false, false, false, true]);
    TL.mx = null; TL.r = d("02/15/2027"); tlRead(); eq("the name once, blue where a plan has the day in a break", [$("tl-names").textContent, $("tl-names").querySelectorAll(".un").length], ["Presidents' Day", 0]); TL.r = d("02/17/2027"); tlRead();
    v.scrollTop = 0; { const q = secs()[1].getBoundingClientRect(); v.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: q.left + 200, clientY: q.top + TL.ph + 12 })); } await fr(); eq("taken in Cal B alone", [SCN.cur, PTO.has(d("02/17/2027")), nums().startsWith("1,3,"), [...SCN.on].join()], [1, true, true, "0,1,3"]);
    tab(3).click(); await fr(); { eq("PTO-597: the row names the Cals, those on lit", [...$("pr-pl").querySelectorAll("[data-k]")].map(b => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "+" : "")).join(), SCN.list.map((L, k) => scnName(k) + (SCN.on.has(k) ? "+" : "")).join()); eq("PTO-597: the left pane says on a hover why it is off", $("p-max").title.includes("Cals are on"), true); eq("PTO-597: no 12 months with several on", [czSteps().includes("y"), (setSpan("y"), YRON)], [false, false]); $("vw-tl").click(); await fr(); }
    eq("PTO-441: a plan off from the Timeline's head", [[...SCN.on].join(), secs().length, tab(3).getAttribute("aria-pressed")], ["0,1", 2, "false"]);
    secs()[0].querySelector("button.nm").click(); await fr(); eq("Cal A alone", [[...SCN.on].join(), SCN.cur, secs().length, $("p-days").inert, JSON.stringify(snapshot()) === was], ["0", 0, 1, false, true]);
    { const nm = () => $("pr-pl").querySelector(".sname"), key = k => nm().dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
      tab(0).click(); nm().value = "Lief"; key("Enter"); eq("PTO-600: a press on the only one on renames it in the row", [tab(0).textContent, scnName(0), !!nm()], ["Lief", "Lief", false]);
      tab(0).click(); nm().value = "x"; key("Escape"); const esc_ = scnName(0); tab(0).click(); nm().value = ""; key("Enter"); eq("Escape keeps the name, none gives the default back", [esc_, scnName(0)], ["Lief", "Cal A"]);
      $("scn-copy").click(); eq("PTO-604: Copy to waits for a Cal and says which hold a plan", [SCN.arm, $("pr-s").textContent, tab(2).classList.contains("tgt")], [true, "Press the Cal to copy Cal A into. In use: Cal B", true]);
      $("scn-copy").click(); eq("Cancel", [SCN.arm, $("pr-s").textContent, SCN.list[2].data], [false, "", null]); $("scn-copy").click(); tab(2).click(); eq("copied, and shown", [SCN.cur, [...SCN.on].join(), JSON.stringify(snapshot()) === was, SCN.arm], [2, "2", true, false]);
      eq("a default name of old takes the new one, a typed name stays", ["Plan 2", "Option B", "Option C", "Trip"].map(n => { const L = SCN.list[1], h = L.name; scnTake(L, { ...L, name: n }); const q = scnName(1); L.name = h; return q; }), ["Cal B", "Cal B", "Option C", "Trip"]); }
    { scnShow(0); const cr = () => { S.start = { d: "2027-02-01", e: null }; startSync(); viewYears(rngFrom()); renderStart(); ptoChanged(); filtersChanged(); }; cr(); scnKeep(); scnShow(1); cr(); scnKeep(); scnShow(0); scnFlip(1); TL.view = "3"; tlSync(); await fr(); v.scrollLeft = 1500; await fr(); const at = () => Math.round(TL.X(d("09/15/2027")) - v.scrollLeft), x = at();
      TL.mx = null; TL.r = d("09/15/2027"); tlPick(1); await fr(); await fr(); await fr(); eq("PTO-610: a day taken in the other Cal, with a Custom Range, leaves the days in place", [SCN.cur, PTO.has(d("09/15/2027")), at() - x, $("h-calc").textContent], [1, true, 0, "PTO Boost"]);
      scnShow(1); const c = $("calcdef"); c.click(); c.click(); eq("PTO-630: Reset Plan clears the Custom Range", [ST, PTO.size, [...YS].join()], [null, 0, "2027"]); for (const k of [1, 0]) { scnShow(k); S.start = { d: null, e: null }; startSync(); T.reset(); scnKeep(); } }
    { scnShow(1); T.click(d("02/12/2027")); scnKeep(); scnShow(2); SCN.list[2].name = "Trip"; T.click(d("03/03/2027")); scnKeep(); scnFlip(1); $("menu-rall").click(); eq("PTO-613: Reset All Plans asks, naming those in use", [$("rallwin").open, $("rall-in").textContent], [true, "In use now: Cal B, Trip."]); $("rall-no").click(); eq("Cancel changes nothing", [$("rallwin").open, SCN.list.filter(L => L.data).length], [false, 2]);
      $("menu-rall").click(); $("rall-ok").click(); scnKeep(); eq("all four cleared, on screen and in storage, on the first year", [PTO.size, SCN.list.some(L => L.data || L.name), JSON.parse(localStorage.getItem(SCN_KEY)).list.some(L => L.data || L.name), SCN.cur, [...SCN.on].join(), [...YS].join(), $("rallwin").open], [0, false, false, 0, "0", "2027", false]); }
    $("vw-cal").click(); for (const k of [3, 2, 1, 0]) { scnShow(k); T.reset(); scnKeep(); } return F; },
  "S4 (PTO-411, PTO-462, PTO-451) Teaching and Manufacturing: a switch keeps the user's dates, a clear asks only where they were changed; every text field is marked as no login or card": () => {
    T.reset(); const b = k => document.getElementById("mp-" + k), first = () => S.mand.list.filter(r => r.t).slice(0, 1).map(r => [r.t, r.a, r.b].join(" "))[0] || "", typ = (n, v) => { const i = document.querySelectorAll("#mand-list .mrow .mdate")[n]; i.value = v; i.dispatchEvent(new Event("change")); };
    eq("labels", [b("teacher").children[0].textContent, b("manu").children[0].textContent], ["Teaching", "Manufacturing"]); b("teacher").click(); eq("on", first(), "teacher 2027-03-15 2027-03-19"); b("teacher").click(); eq("unchanged: cleared at once", [first(), b("teacher").dataset.arm], ["", undefined]);
    b("teacher").click(); typ(0, "03/22/27"); eq("a first day past the last waits for it", first(), "teacher 2027-03-15 2027-03-19"); typ(1, "03/26/27"); eq("both taken", first(), "teacher 2027-03-22 2027-03-26"); b("manu").click(); eq("no Confirm to switch", [first(), S.mand.list.some(r => r.t === "teacher")], ["manu 2027-07-05 2027-07-11", false]);
    b("teacher").click(); eq("the user's dates are back", first(), "teacher 2027-03-22 2027-03-26"); b("teacher").click(); eq("changed: asks", [first() !== "", b("teacher").dataset.arm], [true, "1"]); b("teacher").click(); eq("confirmed", first(), ""); b("teacher").click(); eq("then the standard dates", first(), "teacher 2027-03-15 2027-03-19"); T.reset();
    eq("fields without the marks", [...document.querySelectorAll('input[type="text"], input[type="search"]')].filter(i => i.dataset.lpignore !== "true" || i.autocomplete !== "off" || /pin|card|rate|20\d\d/.test(i.id.replace(/^ub-in/, "").replace(/^\d{4}$/, ""))).map(i => i.id || i.className), []); return F; },
  "M2 (PTO-048) the header's toggle puts the Timeline in the calendar's place; it follows the plan; a card's centre brings its day there": async () => {
    T.reset(); const $ = id => document.getElementById(id), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), seen = id => getComputedStyle($(id)).display !== "none"; eq("opens on the calendar", [seen("year"), seen("tlsec"), $("vw-cal").getAttribute("aria-checked")], [true, false, "true"]);
    $("vw-tl").click(); await fr(); eq("the Timeline", [seen("year"), seen("tlsec"), $("vw-tl").getAttribute("aria-checked"), $("tl-p").querySelector(".nm").textContent], [false, true, "true", scnName(SCN.cur)]);
    T.click(d("05/28/2027")); await fr(); eq("it follows the plan", [$("tl-sum").querySelector(".st:nth-child(2) .n").textContent, $("tl-c").querySelectorAll(".tlb").length], ["1", 1]); see(CELLS.get(d("05/28/2027"))); await fr(); eq("a day asked for", [TL.r, TL.y, $("tl-date").textContent], [d("05/28/2027"), 2027, "Fri, May 28"]);
    { const m = $("tl-c").querySelectorAll(".tlmo"), x = m[m.length - 1], f = $("tl-c").querySelector(".tlb .bx"); eq("twelve months, edge to edge", [m.length, m[0].offsetLeft, Math.round(x.offsetLeft + x.offsetWidth - $("tl-c").offsetWidth)], [12, 0, 0]); eq("a flag: its name, then its dates", [f.offsetHeight, f.textContent], [22, "Memorial Day + May BreakMay 28–31"]); const br = x => { TL.mx = null; TL.r = d(x); tlRead(); return [$("tl-sum").textContent, $("tl-c").querySelector(".tltag").textContent]; };
      eq("the subheader and the words by the line (PTO-440)", [br("05/30/2027"), br("05/20/2027")], [["10Days Available1Day Used9Days Remaining1Break", "4 Day Break · 9 PTO Days Left"], ["10Days Available1Day Used9Days Remaining1Break", "10 PTO Days Left"]]); }
    { eq("PTO-470: the calendar's zoom is not on the Timeline", seen("czw"), false); $("vw-cal").click(); await fr(); for (let k = 0; k < 3 && !$("cz-out").disabled; k++) { $("cz-out").click(); await fr(); } eq("PTO-312: - steps out to Year, the far end", [YRON, $("cz-out").disabled, $("cz-in").disabled], [true, true, false]); const yd = k => $("yr-c").querySelector(`.yd[data-i="${d(k)}"]`); eq("PTO-341: Year, twelve months in the calendar's place", [TLON, YRON, $("yr-c").querySelectorAll(".yrm").length, $("yr-c").querySelectorAll(".yd").length, yd("05/28/2027").classList.contains("pto"), getComputedStyle($("year")).display], [false, true, 12, 365, true, "none"]);
      yd("06/01/2027").click(); await fr(); eq("a day's click is the calendar's", [PTO.has(d("06/01/2027")), yd("06/01/2027").classList.contains("pto")], [true, true]); yd("06/01/2027").click(); await fr();
      $("yr-c").querySelectorAll(".yrmt")[4].click(); await fr(); eq("a month's name opens the calendar", [YRON, $("vw-cal").getAttribute("aria-checked"), selDay, MO.on, $("cz-out").disabled], [false, "true", d("05/01/2027"), false, false]); $("vw-tl").click(); await fr(); }
    { const e = T.pipEl(T.card(mlk), "R", 1), o = () => [...$("tl-c").querySelectorAll(".tlcand rect")].map(r => [+r.getAttribute("x"), +r.getAttribute("x") + +r.getAttribute("width")].map(Math.round)); e.dispatchEvent(new MouseEvent("mouseenter")); const l = [...CELLS].filter(([, c]) => c.classList.contains("cand")).map(([k]) => k); eq("PTO-437: the chevron's days, as the calendar outlines them, outlined on the line", [l.map(T.md).join(" "), o()], ["01/19/2027 01/20/2027 01/21/2027 01/22/2027", [[Math.round(TL.X(d("01/19/2027"))), Math.round(TL.X(d("01/23/2027")))]]]); e.dispatchEvent(new MouseEvent("mouseleave")); eq("PTO-437: gone with the pointer", o(), []); }
    { TL.mx = null; TL.r = d("05/31/2027"); tlRead(); const b = $("tl-names").querySelector("button[data-g]"); b.click(); const c = document.querySelector(".bk.seek"); eq("PTO-428: a holiday's name leads to its PTO Maxxer card", [$("lpane").dataset.tab, !!c && c === T.cardEl(b.dataset.g), document.activeElement === c?.querySelector(".ttl")], ["max", true, true]); }
    viewYears([2028]); ptoChanged(); await fr(); eq("the year shown", TL.y, 2028); $("vw-cal").click(); eq("and back", [seen("year"), seen("tlsec")], [true, false]); T.reset(); return F; },
  "M1 (PTO-048) the Timeline shows the exact days past the balance, and a part day by its hours": () => {
    T.reset(); for (const x of ["04/05", "04/06", "04/07", "04/08", "04/09", "05/03", "05/04", "05/05", "05/06", "05/07", "06/08", "06/09"]) T.click(d(x + "/2027")); const D = tlData(2027), days = D.brk.flatMap(x => x.od);
    eq("twelve days on ten: the last two", days, [d("06/08/2027"), d("06/09/2027")]); eq("only that break is marked", D.brk.map(x => x.over), [false, false, true]); eq("the year's figures", [D.yrs.get(2027).pto, D.yrs.get(2027).off, D.brk.length], [12, D.brk.reduce((n, x) => n + x.n, 0), 3]);
    T.reset(); T.auto("week"); const x = tlData(2027).brk.pop(); eq("a break titled by its month reads its holidays", [brkTitle(x), x.title], ["December-January Break", "Christmas + New Year's"]); T.reset(); return F; },  // PTO-493 (chat 99): the files the page makes and reads. blobSave is where every file leaves the page (offer, diskSave), so the
  "K9 (PTO-212, PTO-213) Shift+click runs, stopping before a Blackout day; Ctrl+click selects; Day Status sets each status and Clear takes it off": () => {
    T.reset(); const c = (s, o) => CELLS.get(d(s)).dispatchEvent(new MouseEvent("click", { bubbles: true, ...o })), md = l => [...l].sort((a, b) => a - b).map(T.md).join(" "), ctl = MACK ? { metaKey: true } : { ctrlKey: true };
    c("03/01/2027"); c("03/10/2027", { shiftKey: true }); eq("a run of workdays", md(PTO), "03/01/2027 03/02/2027 03/03/2027 03/04/2027 03/05/2027 03/08/2027 03/09/2027 03/10/2027");
    c("03/05/2027", { shiftKey: true }); eq("back over PTO releases", md(PTO), "03/01/2027 03/02/2027 03/03/2027 03/04/2027");
    dsOpen(d("03/17/2027"), { left: 0, right: 0, top: 0, bottom: 0 }); dsApply("blk", [d("03/17/2027")]); c("03/15/2027"); c("03/19/2027", { shiftKey: true }); eq("the run stops before Blackout", md([...PTO].filter(i => i >= d("03/15/2027"))), "03/15/2027 03/16/2027");
    dsShut(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); c("04/06/2027", ctl); c("04/08/2027", ctl); c("04/07/2027", { ...ctl, shiftKey: true }); eq("Ctrl selects, nothing taken", [md(SELD), [...PTO].some(i => i >= d("04/01/2027"))], ["04/06/2027 04/07/2027 04/08/2027", false]);
    c("04/09/2027", { altKey: true }); eq("Alt does nothing", PTO.has(d("04/09/2027")), false);
    dsOpen(d("04/07/2027"), { left: 0, right: 0, top: 0, bottom: 0 }); eq("Day Status for the selection, no title", [DS.days.length, !!document.getElementById("ds-d")], [3, false]); dsApply("hol", DS.days); dsShut();
    eq("Company Holiday", [md(CO), dayOff(d("04/07/2027")), snapshot().cal.co.length, SELD.size], ["04/06/2027 04/07/2027 04/08/2027", true, 3, 0]);
    dsApply("rem", [d("05/05/2027")]); eq("Reminder Only", [dsOf(d("05/05/2027")), PTO.has(d("05/05/2027"))], ["rem", false]);
    for (const x of ["04/07/2027", "05/05/2027", "03/17/2027"]) dsApply("clr", [d(x)]); eq("Clear", [dsOf(d("04/07/2027")), dsOf(d("05/05/2027")), dsOf(d("03/17/2027")), CO.size], ["clr", "clr", "clr", 2]);
    CO.clear(); offBuild(); T.reset(); return F; },
  "K10 (PTO-654, PTO-656) Ctrl+click gives the current day's state, a second one takes it back; from an open day it selects, that day first; Year does the same": () => {
    T.reset(); const ctl = MACK ? { metaKey: true } : { ctrlKey: true }, c = (s, o) => CELLS.get(d(s)).dispatchEvent(new MouseEvent("click", { bubbles: true, ...o })), md = l => [...l].sort((a, b) => a - b).map(T.md).join(" "), amber = () => md([...CELLS].filter(([, b]) => b.matches(".sel, .msel")).map(x => x[0])), esc = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    const set = (k, s, s2) => { T.reset(); esc(); dsOpen(d(s), { left: 0, right: 0, top: 0, bottom: 0 }); document.querySelector(`#dsmenu [data-s="${k}"]`).click(); c(s2, ctl); return [dsOf(d(s)), dsOf(d(s2)), SELD.size]; };
    SELA = null; c("03/09/2027", ctl); eq("no day clicked yet: it selects", [md(SELD), PTO.size], ["03/09/2027", 0]); esc();
    c("03/02/2027"); c("03/09/2027", ctl); c("03/18/2027", ctl); eq("PTO follows", [md(PTO), SELD.size, amber()], ["03/02/2027 03/09/2027 03/18/2027", 0, "03/02/2027 03/09/2027 03/18/2027"]);
    c("03/18/2027", ctl); c("03/24/2027", ctl); eq("back, and on", md(PTO), "03/02/2027 03/09/2027 03/24/2027");
    c("03/02/2027"); c("03/10/2027", ctl); c("03/19/2027", ctl); eq("from an open day it selects", [md(SELD), amber(), md(PTO)], ["03/02/2027 03/10/2027 03/19/2027", "03/02/2027 03/10/2027 03/19/2027", "03/09/2027 03/24/2027"]);
    c("03/02/2027", ctl); eq("out again", [md(SELD), amber()], ["03/10/2027 03/19/2027", "03/10/2027 03/19/2027"]); esc();
    for (const k of ["rem", "blk", "hol"]) { eq(k, set(k, "03/03/2027", "03/11/2027"), [k, k, 0]); T.click(d("03/17/2027")); SELA = d("03/03/2027"); c("03/17/2027", ctl); eq(k + " over PTO", [dsOf(d("03/17/2027")), PTO.has(d("03/17/2027"))], [k, false]); c("03/17/2027", ctl); eq(k + " back gives the PTO back", dsOf(d("03/17/2027")), "pto"); }
    eq("important", set("imp", "02/10/2027", "02/09/2027"), ["imp", "imp", 0]); c("02/09/2027", ctl); c("03/03/2027", ctl); eq("back to Calendar; a day with no event takes it too (PTO-655)", [dsOf(d("02/09/2027")), dsOf(d("03/03/2027"))], ["clr", "imp"]); c("03/03/2027", ctl); eq("and back", dsOf(d("03/03/2027")), "clr");
    set("rem", "03/03/2027", "03/11/2027"); set("blk", "03/11/2027", "03/12/2027"); eq("Blackout side by side is one row", [S.mand.list.length, S.mand.list[0].b], [1, "2027-03-12"]);
    T.reset(); S.mand.list = [{ name: "Close", a: "2027-03-08", b: "2027-03-08", w: true }]; schedChanged(); c("03/08/2027"); c("03/16/2027", ctl); eq("At Work follows as At Work", [!!wrkAt(d("03/16/2027")), S.mand.list.length], [true, 2]);
    T.reset(); esc(); yrClick(d("04/06/2027"), {}); yrClick(d("04/15/2027"), ctl); eq("Year", [md(PTO), SELD.size], ["04/06/2027 04/15/2027", 0]); esc(); T.reset(); return F; },
  "K11 (PTO-655, PTO-633) Important in Day Status is Events' Important: PTO on the day stays, the break is named for it; Clear puts it back on the calendar; off where no event is shown": () => {
    T.reset(); const i = d("02/10/2027"), word = () => ST_WORD(dispTier(impEvs(i)[0]), impEvs(i)[0]), op = k => { dsOpen(k, { left: 0, right: 0, top: 0, bottom: 0 }); const b = document.querySelector('#dsmenu [data-s="imp"]'), r = [b.getAttribute("aria-checked"), b.getAttribute("aria-disabled")]; dsShut(); return r; };
    eq("on the calendar", [word(), ...op(i)], ["Calendar", "false", null]); dsApply("imp", [i]); eq("Important", [word(), PTO.has(i), ...op(i)], ["Important", false, "true", null]); dsApply("unimp", [i]); eq("pressed again", [word(), PTO.has(i)], ["Calendar", false]);
    T.click(i); dsApply("imp", [i]); eq("PTO stays (PTO-633)", [word(), PTO.has(i), ...op(i)], ["Planner", true, "true", null]); dsApply("unimp", [i]); eq("and stays when pressed again", [word(), PTO.has(i)], ["Calendar", true]); T.click(i); dsApply("imp", [i]);
    T.click(d("02/11/2027")); T.click(d("02/12/2027")); T.click(i); T.click(i); eq("it names its break", [...runNames({ a: i, b: d("02/15/2027") }).mine], ["Ash Wednesday"]);
    dsApply("clr", [i]); eq("Clear", [word(), ...op(i)], ["Calendar", "false", null]); eq("no event shown; a holiday", [op(d("03/03/2027"))[1], op(d("01/18/2027"))[1]], [null, "true"]);
    const v = d("02/15/2027"); dsApply("clr", [v]); eq("a US holiday cleared", dsOf(v), "clr"); dsApply("imp", [v]); eq("and made Important", [dsOf(v), isWork(v)], ["imp", true]); T.reset(); return F; },
  "K12 (PTO-658) Rename: a break, a reminder and a Blackout date, one window; the name is on the card, in the submenus, the Timeline, the Detailed Plan, Export and the saved plan; emptied, the first name is back": () => {
    T.reset(); IMP = false; const wed = d("02/10/2027"), thu = d("02/11/2027"), rem = d("05/12/2027"), blk = d("04/06/2027"), kinds = i => T.names(i).map(x => x.kind).join(), put1 = (i, n, key = "Enter") => { nameFor(T.names(i)[0], new DOMRect(9, 9, 1, 1)); const was = $("nm-in").value; $("nm-in").value = n; $("nm-in").dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })); return was; };
    for (const i of [wed, thu, d("02/12/2027")]) T.click(i); T.remind(rem, "Birthday"); S.mand.list = [{ name: "Blackout", a: "2027-04-05", b: "2027-04-07" }]; schedChanged();
    const all = () => [brkTitle(segments().find(x => x.a <= wed && x.b >= wed)), tlData(2027).brk[0].title, calEvents()[0].t, planLines().includes("Spring Break"), PERS[0].name, $("pers-list").querySelector(".pn").textContent, S.mand.list[0].name, $("mand-list").querySelector(".mname").value, [...document.querySelectorAll(".sugs .bk .ttl > span")].filter(e => ["Spring Break", "Mom"].includes(e.textContent)).length];
    eq("what each day offers", [wed, rem, blk, d("03/03/2027"), d("01/18/2027")].map(kinds), ["Break", "Reminder", "Blackout", "", ""]);
    eq("the field holds the name as it is", [put1(wed, "Spring Break"), put1(rem, "Mom"), put1(blk, "Plant Closed")], ["Presidents' Day", "Birthday", "Blackout"]);
    const want = ["Spring Break", "Spring Break", "Spring Break", true, "Mom", "Mom", "Plant Closed", "Plant Closed", 2]; eq("the names", all(), want);
    put1(wed, "No", "Escape"); eq("Escape keeps the old one", all(), want); { const s = JSON.parse(JSON.stringify(snapshot())); applyScenario(null); applyScenario(s); eq("saved and opened", all(), want); }
    T.click(thu); eq("a break split in two: both parts", segments().map(brkTitle), ["Spring Break", "Spring Break"]); T.click(thu);
    T.remind(wed, "Trip"); eq("a break and a reminder on one day", kinds(wed), "Break,Reminder"); for (const i of [wed, rem, blk]) put1(i, ""); eq("emptied", [brkTitle(segments()[0]) !== "Spring Break", PERS.find(p => p.ev[0][0] === rem).name, S.mand.list[0].name], [true, "Reminder", "Blackout"]);
    S.mand.list = []; T.reset(); return F; },
  "IO1 (PTO-655) any day can be Important: a date of the user's own, with a name, that Ctrl+click copies and a saved plan keeps": () => {
    T.reset(); const a = d("03/30/2027"), b = d("03/24/2027"), at1 = i => impEvs(i).map(e => e.n + " " + ST_WORD(dispTier(e), e)).join(); eq("no event shown", at1(a), ""); dsApply("imp", [a]); eq("made Important", [at1(a), T.pto()], ["Important Day Important", ""]);
    eq("it can be renamed", T.names(a).map(x => x.kind), ["Important Day"]); T.names(a)[0].save("Trip Eve"); eq("named", at1(a), "Trip Eve Important"); SELD.clear(); BR = null; SELA = LASTI = a; ctrlPick(b, false); eq("Ctrl+click", at1(b), "Trip Eve Important"); ctrlPick(b, false); eq("and again", at1(b), ""); { IMP = false; ctrlPick(b, false); const x = i => document.querySelector(".sugs .slim[data-a='" + i + "'] .bkr"); eq("each has an x", [!!x(a), !!x(b)], [true, true]); x(b).click(); eq("the x removes that day alone", [at1(a), at1(b), !!x(b)], ["Trip Eve Important", "", false]); eq("no x on a dated event", document.querySelectorAll(".sugs .slim .bkr").length, 1); IMP = true; renderSugs(); } T.click(a); eq("PTO on it", [at1(a), T.cardEl(T.card(a)).querySelector(".ttl").textContent], ["Trip Eve Planner", "Trip Eve"]);
    const s = snapshot(); applyScenario(null); eq("another plan", [at1(a), IMPD.size], ["", 0]); applyScenario(s); eq("the plan again", [at1(a), T.pto()], ["Trip Eve Planner", "03/30"]); dsApply("unimp", [a]); eq("pressed again", [at1(a), T.pto()], ["", "03/30"]); applyScenario(null); T.reset(); return F; },
  "PF3 (PTO-662 to PTO-667, A14) a reminder, Blackout and an important date are lines with a card's figures; six dates counted and shown; the observed New Year's Day is on its date's list": () => {
    const was = { ...PF.on }, hand = PF.hand, bl = S.mand.list, rows = k => [...document.querySelectorAll(".sugs .slim." + k)].filter(c => !c.hidden).map(c => [...c.querySelectorAll(".ttl > span, .bkn, .bkc, .bks")].map(e => e.textContent).join("|")), day = d("01/05/2027"), nm = i => T.cardEl(T.card(d(i))).querySelector(".ttl").textContent;
    try { T.reset(); IMP = false; Object.assign(PF.on, { free: true, own: true, auto: true, rem: true, imp: false, blk: true }); PF.had = null; renderSugs(); eq("the eve gives way", nm("12/24/2027"), "Christmas"); const im = $("pflt").querySelector(".imp"); im.click(); eq("six, by name (11 dates in the two years shown)", [im.querySelector("em").textContent, im.title.split(", ").length, nm("12/24/2027"), nm("12/31/2027")], ["11", 6, "Christmas + Eve", "New Year's + Eve"]);
      dsApply("rem", [day]); eq("a reminder with no name", rows("rem"), ["Break|Jan 5|0 Days|No PTO|Reminder"]); T.click(day); eq("PTO makes the card", [rows("rem").length, nm("01/05/2027")], [0, "January Break"]); T.click(day); eq("and off again, the line", rows("rem").length, 1);
      PF.on.rem = false; pfPaint(); T.remind(d("05/12/2027"), "Birthday"); eq("a new one turns the kind on", [PF.on.rem, rows("rem").length], [true, 2]); document.querySelector(".sugs .slim.rem .bkr").click(); eq("the x", rows("rem"), ["Birthday|May 12|0 Days|No PTO|Reminder"]);
      S.mand.list = [{ name: "Blackout", a: "2027-04-05", b: "2027-04-07" }]; schedChanged(); eq("Blackout", rows("blk"), ["Break|Apr 5\u20137|5 Days|No PTO|Blackout"]);
      const b = $("bk-ny28-o"); eq("Dec 31 is on the 2027 list", [!!b, b?.checked, isWork(d("12/31/2027"))], [true, true, false]); b.click(); eq("unticked, a workday", isWork(d("12/31/2027")), true); $("bk-ny28-o").click(); inv("lines"); }
    finally { S.mand.list = bl; schedChanged(); Object.assign(PF.on, was); PF.hand = hand; IMP = true; T.reset(); } return F; },
  "PF2 (PTO-633) Important Dates off: no card has the name of one, but for a date with PTO; making a date Important turns it on": () => {
    T.reset(); const was = { ...PF.on }, hand = PF.hand, t = s => T.cardEl(T.card(d(s))).querySelector(".ttl").textContent, sw = () => $("pflt").querySelector(".imp").click();
    try { PF.on.imp = false; renderSugs(); eq("off", t("06/18/2027"), "Juneteenth"); sw(); eq("on", t("06/18/2027"), "Juneteenth + Fathers"); eq("the menu counts the dates, those in cards too", +$("pflt").querySelector(".imp em").textContent, BYDAY.flatMap((x, k) => YF.sug.has(yearOf(k - OFF)) ? x.filter(e => e instanceof Ent && e.tier === 2) : []).length); sw(); dsApply("imp", [d("04/01/2027")]); eq("a date made Important", [PF.on.imp, [...document.querySelectorAll(".sugs .slim .ttl")].some(e => e.textContent === "April Fool's Day")], [true, true]);
      { const b = { ...S.bank }, sl = () => [...document.querySelectorAll(".sugs .slim .ttl")].map(e => e.textContent), v = BANK.find(h => /Veterans/.test(h.name) && !h.obs); for (const h of BANK) S.bank[h.id] = false; IMP = false; schedChanged(); eq("no holidays ticked: no line for one", sl().some(n => /Veterans|Labor|Memorial/.test(n)), false); dsApply("imp", [v.i]); eq("but for the one made Important", sl().filter(n => /Veterans|Labor|Memorial/.test(n)).length, 1); IMP = true; US_IMP.clear(); Object.assign(S.bank, b); schedChanged(); } }
    finally { Object.assign(PF.on, was); PF.hand = hand; T.reset(); } return F; },
  "IG1 (PTO-633) a group in Events set to Important: no PTO, no card; the pill steps Default, All, Important, None": () => {
    IMP = false; T.reset(); renderSugs(); const evs = [...BY_ID.values()].filter(e => e.home.startsWith("relig") && /Jewish/.test(e.home)), key = "relig", n = document.querySelectorAll(".sugs .bk:not(.slim)").length, pto = T.pto(), pill = () => [...document.querySelectorAll("#tree .node")].find(r => r.querySelector(".nm")?.textContent === "Jewish")?.querySelector(".clr");
    OPEN.add(key); renderTree(); [...document.querySelectorAll("#tree .st")].find(b => b.textContent === "Jewish").click(); const seen = []; for (let k = 0; k < 4; k++) { seen.push(pill().textContent); pill().click(); if (pill().textContent === "Important") eq("Important", [evs.length > 5, evs.every(e => e.tier <= T_MAJOR), T.pto(), document.querySelectorAll(".sugs .bk:not(.slim)").length], [true, true, pto, n]); }
    eq("the steps", seen, ["Default", "All", "Important", "None"]); eq("back as it loads", [pill().textContent, evs.every(e => e.tier === e.t0)], ["Default", true]); [...document.querySelectorAll("#tree .st")].find(b => b.textContent === "Jewish").click(); OPEN.clear(); renderTree(); IMP = true; T.reset(); return F; },
  "K13 (PTO-669, PTO-668) Clear on several days asks, then clears every state but the holidays; Shift+click and Ctrl+click both pick them; no Rename on the right click": () => {
    T.reset(); const ctl = MACK ? { metaKey: true } : { ctrlKey: true }, c = (s, o) => CELLS.get(d(s)).dispatchEvent(new MouseEvent("click", { bubbles: true, ...o })), z = { left: 0, right: 0, top: 0, bottom: 0 }, clr = () => document.querySelector('#dsmenu [data-s="clr"]'), say = () => document.getElementById("ds-note").textContent, md = l => l.map(T.md).join(" "), esc = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    esc(); c("03/01/2027"); c("03/04/2027", { shiftKey: true }); c("03/09/2027", ctl); eq("the days picked", md(selAll()), "03/01/2027 03/02/2027 03/03/2027 03/04/2027 03/09/2027");
    dsOpen(d("03/02/2027"), z); clr().click(); eq("it asks", [PTO.size, clr().textContent, say()], [5, "Confirm", "Clears 5 PTO days."]); clr().click(); eq("and clears", [PTO.size, selAll().length, document.getElementById("dsmenu").hidden], [0, 0, true]);
    T.remind(d("02/10/2027"), "Birthday"); PERS[0].mode = "rec"; unplace(PERS[0]); place(PERS[0]); S.mand.list = [{ name: "Close", a: "2027-02-08", b: "2027-02-09" }]; schedChanged(); dsApply("hol", [d("02/11/2027")]); dsApply("imp", [d("02/12/2027")], "Trip"); T.click(d("02/12/2027")); T.click(d("02/16/2027")); esc();
    for (const x of ["09", "10", "11", "12", "15", "16"]) c(`02/${x}/2027`, ctl); eq("a Blackout day is picked too", selAll().length, 6); dsOpen(d("02/10/2027"), z); clr().click();
    eq("what goes, in words", say(), "Clears 2 PTO days, 1 reminder, 1 blackout date and 1 important date. Birthday goes from all its dates. Holidays stay."); clr().click();
    eq("all but the holidays", ["09", "10", "11", "12", "15", "16"].map(x => dsOf(d(`02/${x}/2027`))), ["clr", "clr", "hol", "clr", "hol", "clr"]); eq("the rest of the Blackout stays", [dsOf(d("02/08/2027")), S.mand.list.length, PERS.length], ["blk", 1, 0]);
    c("02/11/2027", ctl); c("02/15/2027", ctl); dsOpen(d("02/11/2027"), z); eq("holidays alone: off", clr().getAttribute("aria-disabled"), "true"); dsShut(); esc();
    dsOpen(d("02/11/2027"), z); clr().click(); eq("one day: a holiday goes, unasked", dsOf(d("02/11/2027")), "clr");
    dsApply("rem", [d("04/06/2027")]); dsApply("blk", [d("04/08/2027")]); 
    T.click(d("04/14/2027")); dsApply("imp", [d("03/30/2027")]); for (const x of ["04/06/2027", "04/08/2027", "04/14/2027", "03/30/2027"]) { dsOpen(d(x), z); eq("no Rename, " + x, [...document.querySelectorAll("#dsmenu [data-s]")].some(b => /Rename/.test(b.textContent)), false); dsShut(); }
    { const pens = s => { selDay = d(s); renderDetail(); return [...document.querySelectorAll("#detail .ren")]; }, put = (b, v) => { b.click(); const n = document.getElementById("nm-in"); n.value = v; n.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); }; T.click(d("03/30/2027")); put(pens("03/30/2027")[0], "Trip"); put(pens("04/06/2027")[0], "Mom"); eq("Day Details names an Important day under a break, and a reminder", [impOwn(d("03/30/2027")).n, PERS[0].name, pens("04/14/2027").length], ["Trip", "Mom", 0]); }
    esc(); T.reset(); return F; },
  "R1 (PTO-194) the reminder's label completes Birthday and Anniversary as a letter is typed, not on a deletion": () => {
    const nm = document.getElementById("pers-name"), type = t => { const v = nm.value.slice(0, nm.selectionStart) + t; nm.value = v; nm.setSelectionRange(v.length, v.length); nm.dispatchEvent(new InputEvent("input", { inputType: "insertText", data: t })); }, got = () => [nm.value, nm.selectionStart, nm.selectionEnd];
    nm.value = ""; type("b"); eq("b fills Birthday, the rest selected", got(), ["Birthday", 1, 8]);
    type("o"); eq("a letter that leaves the word stops it (the B stays capital)", got(), ["Bo", 2, 2]);
    nm.value = ""; type("A"); type("n"); eq("An keeps Anniversary", got(), ["Anniversary", 2, 11]);
    nm.value = "Bi"; nm.setSelectionRange(2, 2); nm.dispatchEvent(new InputEvent("input", { inputType: "deleteContentBackward" })); eq("no fill on a deletion", got(), ["Bi", 2, 2]);
    nm.value = ""; type("Birthday"); eq("the whole word stands", got(), ["Birthday", 8, 8]); nm.value = ""; return F; },
  // cases take the file there; nothing is downloaded. No value below is a rule of docs/pto-rules.md: they are the file formats.
  "F1 (PTO-493) Save then Open reads back the same plan; a file that is not plans, or plans of other years, says why and opens nothing": async () => {
    const $ = id => document.getElementById(id), got = [], was = blobSave, pk = window.showSaveFilePicker, wait = async c => { for (let k = 0; k < 40 && !c(); k++) await new Promise(r => setTimeout(r, 25)); };
    const clean = () => { SCN.list.forEach(L => { L.name = L.data = L.sum = null; }); T.reset(); }, say = () => $("open-say").textContent;
    const feed = async (name, text) => { const t = new DataTransfer(); t.items.add(new File([text], name)); $("disk-file").files = t.files; $("disk-file").dispatchEvent(new Event("change")); await wait(() => say().includes(name)); };
    window.showSaveFilePicker = undefined; blobSave = (filename, data, type) => got.push({ filename, type, text: new TextDecoder().decode(data) });
    try { clean(); T.click(d("03/03/2027")); T.click(d("09/08/2027")); const want = [...PTO].sort((a, b) => a - b); await diskSave();
      eq("Save writes one plans file", [got.length, /\.json$/.test(got[0] && got[0].filename), got[0] && got[0].type], [1, true, "application/json"]);
      clean(); await feed("plans.json", got[0].text); eq("Open reads it back", [[...PTO].sort((a, b) => a - b), say().includes("Opened plans.json.")], [want, true]);
      clean(); await feed("notes.json", "not a plans file"); eq("a file that is not plans", [say().includes("notes.json is not a PTO Maxxer plans file; nothing was opened."), PTO.size], [true, 0]);
      await feed("old.json", JSON.stringify({ v: 2, years: [2031], cur: 0, on: [0], theme: null, list: [{ name: "A", data: null, sum: null }, null, null, null] }));
      eq("plans of other years", [/old\.json holds plans for 2031; this page plans .+\. Nothing was opened\./.test(say()), PTO.size], [true, 0]); }
    finally { blobSave = was; window.showSaveFilePicker = pk; if ($("openwin").open) $("openwin").close(); clean(); }
    return F; },
  "F2 (PTO-493, PTO-489) Export: the .ics ends each line in CRLF, folds at 75 octets and escapes a name; the Google CSV keeps a formula as text": () => {
    const got = [], was = blobSave; blobSave = (filename, data) => got.push({ filename, text: new TextDecoder().decode(data) });
    try { T.reset(); T.click(d("05/28/2027")); const x = shownBreaks()[0], name = '=SUM(1;2), a\\b "q" ' + "\u00e9".repeat(40); BRKNAME.set(x.a, { name, days: x.p.slice(), user: true, pers: false });
      calFile("ics"); calFile("gcsv"); const ics = got[0] ? got[0].text : "", csv = got[1] ? got[1].text : "", L = ics.split("\r\n"), enc = new TextEncoder();
      eq("two files", got.map(g => /\.(ics|csv)$/.exec(g.filename)[1]), ["ics", "csv"]);
      eq(".ics: CRLF, 75 octets, one event", [ics.endsWith("\r\n"), L.every(l => !/[\r\n]/.test(l)), L.every(l => enc.encode(l).length <= 75), L.filter(l => l === "BEGIN:VEVENT").length], [true, true, true, 1]);
      const sum = ics.replace(/\r\n /g, "").split("\r\n").find(l => l.startsWith("SUMMARY:"));
      eq(".ics: the name escaped", sum, "SUMMARY:" + name.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,"));
      eq("CSV: the formula is text", /^"'=SUM\(1;2\)/.test(csv.split("\r\n")[1]), true); }
    finally { blobSave = was; T.reset(); }
    return F; },
  "F3 (PTO-493, PTO-492) Print's PDF fallback: the HR request, the event plan and the plan picture each make a PDF; the planner's details read the plan": async () => {
    const got = [], was = blobSave; blobSave = (filename, data, type) => got.push({ filename, type, head: new TextDecoder().decode(new Uint8Array(data).slice(0, 5)) });
    try { T.reset(); T.click(d("05/28/2027")); eq("the planner's details", planLines().slice(0, 3), ["My PTO plan", "", "1 PTO day used: 4 days off in 1 break (400% boost)"]);
      const c = planCanvas([2027]); eq("the plan picture draws", !!c && c.width > 0 && c.height > 0, true);
      for (const k of ["hr", "me", "cal"]) { got.length = 0; await printPdf(k); eq(`${k}: a PDF`, got.map(g => [/\.pdf$/.test(g.filename), g.type, g.head]), [[true, "application/pdf", "%PDF-"]]); } }
    finally { blobSave = was; T.reset(); }
    return F; },
};
for (const k of Object.keys(CASES)) { const src = CASES[k].toString(), body = src.replace(/^(?:async )?\(\) => \{/, "").replace(/\}$/, ""); CASES[k] = new (src.startsWith("async") ? (async () => {}).constructor : Function)(PRE + body); }   // an async case waits for the page's next frame
const PINNED = {};

// ---------- the generated sweep ----------
const SCHEDS = ["Mon-Fri", "4x10", "9/80", "2-2-3"];
const BLOCKS = [["holiday on a Monday", "03/08/2027"], ["holiday on a Tuesday", "03/09/2027"], ["holiday on a Wednesday", "03/10/2027"], ["holiday on a Thursday", "03/11/2027"], ["holiday on a Friday", "03/12/2027"]];
const KINDS = [["nothing", 1], ["a Hand day", 10], ["an On Planner event", 10], ["a reminder taken", 10], ["a reminder at rest", 10], ["a Pre-approved day", 10]];
function specs() { const out = [];
  for (const s of SCHEDS) for (const [bn, day] of BLOCKS) for (const [k, n] of KINDS) for (let p = 0; p < n; p++) out.push({ sched: s, block: bn, day, kind: k, pos: p, name: `${s} | ${bn} | ${k}${n === 1 ? "" : " " + p}` });
  return out; }

// One setup, every action, every invariant. Runs inside the page; returns { n: checks made, F: what did not hold, skip }.
function runSpec(spec) {
  const F = []; let N = 0, alone0 = new Set();
  const ck = (ok, m) => { N++; if (!ok) F.push(m); }, inv = tag => { N++; for (const b of T.inv()) F.push(`${tag}: ${b}`); }, strand = tag => { N++; for (const b of T.stranded(alone0)) F.push(`${tag}: ${b}`); };
  const norm = s => s.replace(/p:\d+:/g, "p:").replace(/"r",\d+/g, '"r",0'), sig = () => norm(T.sig()), ptoSet = () => new Set(PTO), mds = a => [...a].sort((x, y) => x - y).map(T.md).join(" ");
  try {
    T.reset();
    if (spec.sched === "4x10") T.weekOff(["Fri", "Sat", "Sun"]); else if (spec.sched === "9/80") T.sched("980"); else if (spec.sched === "2-2-3") T.sched("223");
    T.noHolidays(); for (const h of BANK) US_HID.add(h.id); ptoChanged();   // Employer Holidays all unticked and the US Holidays rows off, so the block stands alone
    const h0 = T.day(spec.day); if (!isWork(h0)) return { n: N, F, skip: "the holiday falls on a day off of this schedule" };
    const used = [], e0 = T.evOn(h0, used); if (!e0) return { n: N, F, skip: "no event to make Official on " + spec.day }; used.push(e0.id);
    if (!T.toTier(e0.id, h0, 1)) return { n: N, F: [`could not step ${e0.n} to Official`] };
    const [lo, hi] = runAround(h0, regOff), A = () => T.card(h0); if (!A() || !T.cardEl(A())) return { n: N, F: [`no card for the block ${T.md(lo)}-${T.md(hi)}`] };
    const pos = []; { let i = lo - 1, n = 0; while (n < 5 && i >= 0 && !isPast(i)) { if (isWork(i)) { pos.push(i); n++; } i--; } i = hi + 1; n = 0; while (n < 5 && i < NDAYS) { if (isWork(i)) { pos.push(i); n++; } i++; } }
    inv("base");
    // the second thing
    let d = null, ev2 = null, rem = null;
    if (spec.kind !== "nothing") { d = pos[spec.pos]; if (d == null) return { n: N, F, skip: "fewer workdays than that on this side" };
      if (spec.kind === "a Hand day") T.click(d);
      else if (spec.kind === "an On Planner event") { ev2 = T.evOn(d, used); if (!ev2) return { n: N, F, skip: "no event to promote on that day" }; T.toTier(ev2.id, d, 2); ck(PTO.has(d) && T.holder(d) === "e:" + ev2.id, "E1: the promoted event's workday is not its PTO day"); }
      else if (spec.kind === "a reminder taken") { rem = T.remind(d, "R"); T.remPto(rem); ck(PTO.has(d) && T.holder(d) === "r:" + rem, "the reminder's day is not its PTO day"); }
      else if (spec.kind === "a reminder at rest") { rem = T.remind(d, "R"); ck(!PTO.has(d) && !!T.rd(d) && T.rd(d).rest, "D4: a reminder with no PTO has no card at rest"); }
      else { T.pre(d); ck(PRE.has(d), "the pre-approved day was not entered"); } }
    if (!A()) return { n: N, F: ["no card for the block after the second thing was placed"] };
    const B0 = T.save(), sig0 = sig(); inv("setup"); alone0 = T.alone();
    const pips = () => [["L", 1], ["L", 2], ["L", 3], ["R", 1], ["R", 2], ["R", 3]].filter(([s, n]) => T.pipEl(A(), s, n));
    // a. every chevron (A1); the centre (A3); each part's centre (A4); the outermost lit chevron (A2)
    for (const [s, n] of pips()) { const tag = `chevron ${s}${n}`; T.load(B0); if (!T.pipEl(A(), s, n)) continue;
      const before = ptoSet(), ids0 = T.ids(), st0 = SUGS.find(G => G.key === A()).lad.stop, far = new Set(alone0); T.pip(A(), s, n); inv(tag); T.kept(F, tag, ids0); const after = ptoSet();
      for (const x of T.alone()) if ((st0[0] !== null && x < st0[0]) || (st0[1] !== null && x > st0[1])) far.add(x);   // C4: a chevron ends at a stop, so a lone workday beyond the stop is the joined card's first chevron, not this click's
      N++; for (const b of T.stranded(far)) F.push(`${tag}: ${b}`);
      ck([...before].every(i => after.has(i)) && after.size > before.size, `${tag}: A1, the chevron released a day or bought nothing`);
      ck([...after].filter(i => !before.has(i)).every(i => !SUGS.some(G => G.rest && G.own.includes(i))), `${tag}: a day it bought is still at rest`);
      const G = SUGS.find(G => G.key === A()), inBreak = [...after].filter(i => i >= G.a && i <= G.b), hands = inBreak.filter(i => HOLD.get(i).k === "h");
      const S1 = T.save(), mir = T.mirrors(h0);
      for (const g of mir) { T.load(S1); const G1 = SUGS.find(G => G.key === g), rel = G1.rel.slice(), ids1 = T.ids(), t2 = `${tag}, centre of ${g}`; T.centre(g); inv(t2); T.kept(F, t2, ids1);   // PTO-623: a Hand card stays too
        ck(rel.every(i => !PTO.has(i)) && [...after].filter(i => !rel.includes(i)).every(i => PTO.has(i)), `${t2}: A3, it must release its own days and no other`);
        ck(T.handRest() === (g[0] === "h" ? 1 : 0), `${t2}: A3, a Hand card did not stay at rest`); }
      T.load(S1); for (const g of mir) T.centre(g); inv(tag + ", every centre"); ck(inBreak.every(i => !PTO.has(i)), `${tag}, every centre: PTO days of the break are left`); ck(!!A() && !!T.cardEl(A()), `${tag}, every centre: A6, the holiday's card is gone`);
      for (const G2 of SUGS.filter(G => G.rest && G.own.some(i => inBreak.includes(i)))) { const b4 = ptoSet(); T.centre(G2.key); const now = ptoSet(); inv(tag + ", a part's centre");
        ck(G2.own.every(i => now.has(i)) && [...now].every(i => b4.has(i) || G2.own.includes(i)), `${tag}, a part's centre: A4, it must take its own days and nothing else`); }
      T.load(B0); T.pip(A(), s, n); const lit = T.read(A())[s]; if (lit > 0 && T.pipEl(A(), s, lit)) { const b4 = ptoSet(); T.pip(A(), s, lit); const now = ptoSet(); inv(tag + ", stepped down");
        ck(now.size < b4.size && [...now].every(i => b4.has(i)), `${tag}, stepped down: A2, the outermost lit chevron must release days and take none`); } }
    // the plan the next actions start from: the furthest chevron on each side
    T.load(B0); for (const s of ["R", "L"]) { const top = pips().filter(p => p[0] === s).pop(); if (top) T.pip(A(), s, top[1]); }
    const C = T.save(), sigC = T.full(); inv("furthest chevrons");
    // b. save and reload (I9), also with a Hand card at rest
    T.load(T.save()); ck(T.full() === sigC, "I9: save and reload changed the plan");
    T.centre(A()); { const s = T.full(), c = sig(); T.load(T.save()); ck(T.full() === s && sig() === c, "I9: save and reload changed a plan with cards at rest"); }
    // c. a calendar click on every PTO day (K2 to K5), and the click back (K1)
    T.load(C); for (const i of [...PTO].sort((a, b) => a - b)) { T.load(C); const h = HOLD.get(i), tag = `click ${T.md(i)} (${T.holder(i)})`, before = ptoSet();
      T.click(i); before.delete(i); ck(mds(ptoSet()) === mds(before), `${tag}: the click changed other days; PTO is ${mds(ptoSet())}`); inv(tag);
      if (h.k === "h") ck(!SUGS.some(G => G.rest && G.own.includes(i)), `${tag}: K2, a Hand day clicked off is kept at rest`);
      if (h.k === "e") ck(BY_ID.get(h.id).tier === 2, `${tag}: K4, the event did not stay Important`);
      if (h.k === "r") ck(!T.remOn(h.id) && SUGS.some(G => G.rest && G.own.includes(i)), `${tag}: K3, the PTO box is still on, or the reminder's card did not stay at rest`);
      T.click(i); ck(PTO.has(i), `${tag}: the second click did not make the day PTO again`); inv(tag + ", clicked again"); }
    // d. Reset (K7); K8 (a PTO Requests card removed) went with the cards at v0.8.49 (PTO-113)
    T.load(C); if (PTO.size) { const pre = [...PRE].join(","); T.clear(); ck(PTO.size === 0 && T.handRest() === 0 && [...PRE].join(",") === pre, "K7: Reset left PTO days or Hand cards at rest, or changed pre-approved days"); inv("Reset"); }
    // e. Auto-plan: each strategy from the setup (I7, I8), twice, then Undo
    { T.load(B0); const sigU = sig(), base = mds(ptoSet());
      const plain = () => mds([...PTO].filter(i => !autoTag(i)));
      for (const k of ["bal", "long", "week", "two", "ext"]) { T.load(B0); T.auto(k); const tag = "Auto-plan " + k; inv(tag); strand(tag); ck(plain() === base, `${tag}: I8, a day that is not Auto-plan's changed: ${plain()} against ${base}`);
        const s1 = sig(); T.auto(k); ck(sig() === s1, `${tag}: I8, a second run gives another plan`);
        if (k === "week") { const s = T.full(); T.load(T.save()); ck(T.full() === s, `${tag}: I9, save and reload changed the plan`); }
        if (T.undo()) { ck(sig() === sigU, `${tag}, Undo: I8, the page is not as it was before Auto-plan`); inv(tag + ", Undo"); } } }
  } catch (e) { F.push("the page threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" | ") : e)); }
  return { n: N, F };
}

(async () => {
  if (only && args.includes("--named")) { const all = [...Object.keys(PINNED), ...Object.keys(CASES)], miss = only.filter(k => !k || !all.some(n => n.includes(k))); if (miss.length) throw new Error(`no case is named ${miss.join(", ") || "(empty)"}`); }
  const t0 = Date.now(), H = await open({ script }), fails = [], why = {}; let checks = 0, ran = 0, skipped = 0;
  const p0 = await H.newPage();
  for (const [name, fn] of Object.entries(PINNED)) { if (!named(name)) continue; ran++;
    const F = await p0.evaluate(`(${fn.toString()})()`); checks++; for (const f of F) fails.push(`${name}\n      ${f}`); }
  for (const [name, fn] of Object.entries(CASES)) { if (!named(name)) continue; ran++;
    const F = await p0.evaluate(`(${fn.toString()})()`); checks++; for (const f of F) fails.push(`${name}\n      ${f}`); }
  // I10 through the browser's own storage: write the plan, reload the page, read it back.
  if (!only) { ran++; checks++; await p0.evaluate(() => { T.reset(); const d = T.day, W = T.ev("World Day of War Orphans"); T.toTier(W.id, d("01/06/2027"), 2); T.pip(T.card(d("01/01/2027")), "R", 1); T.click(d("02/03/2027")); T.click(d("02/10/2027")); T.centre(T.card(d("02/10/2027"))); const id = T.remind(d("08/11/2027"), "R"); T.remPto(id); T.auto("long"); scnKeep(); window.name = T.full(); });
    const was = await p0.evaluate(() => window.name); await p0.reload(); await p0.waitForFunction(() => typeof SCN_DEFAULT !== "undefined" && SCN_DEFAULT !== ""); await p0.evaluate(`(${require("./page-lib.js").install.toString()})()`);
    const now = await p0.evaluate(() => T.full()); if (now !== was) fails.push("I9: the plan read back from the browser's storage after a reload is not the plan that was written"); await p0.evaluate(() => T.reset()); }
  // PTO-460: opened on 06/10/2027. The calendar, the Timeline and Year begin today; a plan made in the spring still counts what it used; no date before today is taken; a range picked is kept.
  if (!only) { ran++; checks++; const p = await H.newPage(null, "2027-06-10T12:00:00"); const r = await p.evaluate(async () => { const F = [], eq = (t, g, w) => T.eq(F, t, g, w), d = T.day, $ = id => document.getElementById(id), fr = () => new Promise(r => setTimeout(r, 120)), t = d("06/10/2027"), first = () => [...document.querySelectorAll(".month:not([hidden])")][0].id, pick = k => { $("rng-b").click(); $("rng-l").querySelector(`[data-k="${k}"]`).click(); };
      eq("the calendar", [first(), CELLS.get(t - 1).classList.contains("gone"), CELLS.get(t).classList.contains("gone"), $("rng-v").textContent, floorI()], ["m5", true, false, "Today – Dec 2027", t]);
      pick(1); eq("next year", [[...YS].join(), first(), $("rng-v").textContent, $("rng").hidden], ["2028", "m12", "2028", true]); pick(2); eq("both", [[...YS].join(), $("rng-v").textContent, localStorage.getItem(RNG_KEY)], ["2027,2028", "Today – Dec 2028", "[0,1]"]);
      $("vw-tl").click(); await fr(); eq("the Timeline runs from today to the end of the range", [TL.a, TL.b, document.querySelectorAll("#tl-c .tlday:not(.m)").length], [t, d("12/31/2028"), d("12/31/2028") - t + 1]); TL.mx = null; TL.r = d("03/01/2028"); tlRead(); eq("its figures are of the line's year", document.querySelector("#tl-c .yy .n").textContent, "2028"); $("vw-cal").click();
      YR.y = 2027; setYr(true); await fr(); eq("Year", [document.querySelectorAll("#yr-c .yrm").length, +document.querySelector("#yr-c .yd").dataset.i], [7, t]); setYr(false);
      const at = (v, e) => { $("rng-b").click(); if (!PK.on) $("rng-l").querySelector('[data-k="c"]').click(); for (const [id, x] of [["st-in", v], ["en-in", e]]) if (x) { $(id).value = x; $(id).dispatchEvent(new Event("change")); } }; { const c = () => $("rng-l").querySelector('[data-k="c"]').click(), v0 = $("rng-v").textContent, ys = [...YS].join(); $("rng-b").click(); c(); const mid = ST !== null; c(); eq("PTO-598: Custom Range twice, no date picked: shut, the dates as before", [mid, $("rng").hidden, ST, [...YS].join(), $("rng-v").textContent === v0], [true, true, null, ys, true]); }
      $("rng-b").click(); eq("the picker waits for Custom Range", getComputedStyle(document.querySelector(".rpk")).display, "none"); $("rng-b").click(); at("05/01/27"); eq("Custom Range: today to the end of this year; a date gone by is not a start", [ST, EN, $("st-in").getAttribute("aria-invalid")], [t, d("12/31/2027"), "true"]); $("rng-b").click(); at("09/01/27", "12/31/28"); eq("a future date keeps the last year", [ST, [...YS].join(), $("rng-v").textContent], [d("09/01/2027"), "2027,2028", "09/01/27 – 12/31/28"]);
      { const c = i => CELLS.get(i).classList, s = d("09/01/2027"); eq("chat 96: the whole year drawn, the days before the date greyed and not to be taken", [first(), c(s - 1).contains("bef"), c(0).contains("gone"), c(s).contains("bef"), $("rng-l").querySelector('[data-k="c"]').getAttribute("aria-checked") === "true"], ["m0", true, false, false, true]); T.click(t + 5); eq("a greyed day", PTO.size, 0);
        $("vw-tl").click(); await fr(); eq("the Timeline from January 1, its line on the date", [TL.a, TL.r, Math.abs(TL.X(s) + TL.P / 2 - $("tl-view").scrollLeft - $("tl-view").clientWidth / 2) < 2], [0, s, true]); $("vw-cal").click();
        $("rng-b").click(); const pk = v => { while (!$("pk-m").querySelector(`[data-i="${d(v)}"]`)) $("pk-nav").querySelector(`[data-d="${d(v) < +$("pk-m").querySelector("button").dataset.i ? -1 : 1}"]`).click(); $("pk-m").querySelector(`[data-i="${d(v)}"]`).click(); }; pk("10/04/2027"); eq("the first day picked: still open, the last in hand", [$("rng").hidden, ST, PK.w, $("pk-t").textContent], [false, d("10/04/2027"), "b", "455 days. Pick the last day"]); pk("02/25/2028");
        eq("two clicks set the range", [$("rng").hidden, ST, EN, [...YS].join(), $("rng-v").textContent, c(d("02/26/2028")).contains("bef"), c(d("02/25/2028")).contains("bef"), isWork(d("02/28/2028")), $("pro-row").hidden], [true, d("10/04/2027"), d("02/25/2028"), "2027,2028", "10/04/27 – 02/25/28", true, false, false, false]);
        T.click(d("10/06/2027")); T.click(d("02/09/2028")); eq("days in it are taken", PTO.size, 2); $("pro-c").click(); const p2 = JSON.parse(JSON.stringify(snapshot())); $("rng-b").click(); pk("11/01/2027"); eq("the first day alone drops a PTO day: it asks", $("st-askt").textContent, "This range removes 1 PTO day outside it."); pk("12/31/2027"); eq("a range that drops PTO asks", [$("st-ask").hidden, ST, $("st-askt").textContent], [false, d("10/04/2027"), "This range removes 2 PTO days outside it."]); $("st-ok").click(); eq("confirmed", [ST, EN, PTO.size, [...YS].join()], [d("11/01/2027"), d("12/31/2027"), 0, "2027"]);
        applyScenario(p2); eq("saved and read", [ST, EN, PTO.size, !!S.pro], [d("10/04/2027"), d("02/25/2028"), 2, true]); { const v0 = $("rng-v").textContent; pick("c"); eq("PTO-598: with a Custom Range on, a click on it shuts the window and keeps it", [$("rng").hidden, ST, EN, $("rng-v").textContent === v0], [true, d("10/04/2027"), d("02/25/2028"), true]); } T.click(d("10/06/2027")); T.click(d("02/09/2028")); pick(2); eq("a preset: Prorate waits for the next Custom Range", [S.pro, !!PYK.pro, $("pro-row").hidden], [null, true, true]); PYK.pro = null; at("09/01/27", "12/31/28"); } pick(0); eq("and back", [ST, [...YS].join()], [null, "2027"]);
      eq("Blackout: a day before today", [preDays("2027-06-01", "2027-06-02").err, !!preDays("2027-06-14", "2027-06-15").days], ["Nothing before today, 06/10/27.", true]);
      $("pers-date").value = "03/01"; $("pers-form").requestSubmit(); eq("a reminder gone by, this year alone", [PERS.length, $("pers-err").textContent.includes("has gone by")], [0, true]); pick(2); $("pers-date").value = "03/01"; $("pers-form").requestSubmit(); eq("with next year it takes that one", PERS[0].ev.map(e => T.md(e[0])), ["03/01/2028"]); $("pers-date").value = "02/30"; $("pers-form").requestSubmit(); eq("PTO-635: a date that is none", [PERS.length, $("pers-err").textContent], [1, "02/30 isn't a date. Try one like 03/12."]);
      return F; }); for (const f of r) fails.push(`PTO-460 mid-year: ${f}`); fails.push(...p.errors.map(e => "PTO-460 mid-year: " + e)); await p.close(); }
  // PTO-240: two tabs of the page in one browser. Each writes only the plan it shows, and follows what the other writes.
  if (!only) { ran++; checks++; const ld = async p => { await p.waitForFunction(() => typeof SCN_DEFAULT !== "undefined" && SCN_DEFAULT !== ""); await p.evaluate(`(${require("./page-lib.js").install.toString()})()`); };
    await p0.evaluate(() => { T.reset(); scnKeep(); }); const p1 = await H.newPage(p0), p2 = await H.newPage(p0); await ld(p1); await ld(p2);
    // tw: one action in a tab, then 100 ms for its write to reach the other tabs, as a person's next click would
    const tw = async (p, f) => { const r = await p.evaluate(f); await p.waitForTimeout(100); return r; }, n = p => p.evaluate(() => SCN.list.map(L => L.sum ? L.sum.pto : 0).join(","));
    await tw(p2, () => { scnShow(1); });                                     // tab 2 shows Plan B, tab 1 Plan A, both loaded before either plan changes
    await tw(p1, () => { T.click(T.day("02/03/2027")); scnKeep(); });
    await tw(p2, () => { T.click(T.day("03/03/2027")); T.click(T.day("03/10/2027")); scnKeep(); });
    await tw(p1, () => { T.click(T.day("04/07/2027")); scnKeep(); });
    const st = await tw(p1, () => JSON.parse(localStorage.getItem(SCN_KEY)).list.map(L => L && L.data ? L.data.pto.length : 0).join(","));
    if (st !== "2,2,0,0") fails.push(`PTO-240: two tabs, the stored plans hold ${st} PTO days; tab 1 placed 2 in Plan A and tab 2 placed 2 in Plan B`);
    const s2 = await n(p2); if (s2 !== "2,2,0,0") fails.push(`PTO-240: tab 2 does not follow tab 1's Plan A (${s2})`);
    await tw(p1, () => { scnShow(1); }); const b1 = await tw(p1, () => PTO.size); if (b1 !== 2) fails.push(`PTO-240: tab 1 opens Plan B with ${b1} PTO days; tab 2 placed 2`);
    await tw(p2, () => { T.click(T.day("05/05/2027")); scnKeep(); });
    const b2 = await tw(p1, () => PTO.size); if (b2 !== 3) fails.push(`PTO-240: both tabs on Plan B, tab 1 shows ${b2} PTO days after tab 2 placed a third`);
    for (const p of [p1, p2]) for (const e of p.errors) if (!/Failed to load resource/.test(e)) fails.push("PTO-240 page error: " + e);
    await p1.close(); await p2.close(); await p0.evaluate(() => { T.reset(); scnKeep(); }); }
  // PTO-241 (Lief, chat 57): today inside the window. A past PTO day stays: a click, the break's x and Reset leave it; the HR
  // request lists today and later only; a card whose break is wholly past is not listed.
  if (!only) { ran++; checks++; const ld = async p => { await p.waitForFunction(() => typeof SCN_DEFAULT !== "undefined" && SCN_DEFAULT !== ""); await p.evaluate(`(${require("./page-lib.js").install.toString()})()`); };
    const ps = await H.newPage(); const raw = await ps.evaluate(() => { T.reset(); T.click(T.day("03/03/2027")); T.click(T.day("09/08/2027")); scnKeep(); return localStorage.getItem(SCN_KEY); }); await ps.close();
    const at = async now => { const p = await H.newPage(null, now); await p.evaluate(r => localStorage.setItem(SCN_KEY, r), raw); await p.reload(); await ld(p); return p; };
    const p1 = await at("2027-06-15T12:00:00");
    for (const f of await p1.evaluate(() => { const F = [], d = T.day, past = d("03/03/2027"), fut = d("09/08/2027");
      if (PTO.size !== 2 || $("used2027").textContent !== "2") F.push(`T-01: the plan loads ${PTO.size} PTO days, Selected 2027 reads ${$("used2027").textContent}; 2 expected`);
      T.click(past); if (!PTO.has(past)) F.push("T-01: a click on the past day 03/03/2027 removed it");
      const req = requestLines().join("|"); if (req.includes("March 3, 2027") || !req.includes("September 8, 2027") || !req.includes("this request is for 1 PTO day")) F.push(`T-01: the HR request reads ${req}`);
      for (const G of SUGS) if (Math.max(G.b ?? G.to, G.to) < TODAY_I && T.cardEl(G.key)) F.push(`T-01: the card ${G.label}, wholly past, is listed`);
      if (!SUGS.some(G => G.to >= TODAY_I && T.cardEl(G.key))) F.push("T-01: no card is listed for a break still to come");
      T.click(fut); if (PTO.has(fut)) F.push("T-01: a click on 09/08/2027 did not release it"); T.click(fut);
      T.clear(); if (PTO.size !== 1 || !PTO.has(past)) F.push(`T-01: Reset left ${[...PTO].map(T.md)}; only 03/03/2027 should stay`);
      return F; })) fails.push(f);
    const ly = await p0.evaluate(() => YEARS[YEARS.length - 1]), p2 = await at(`${ly + 1}-01-05T12:00:00`);   // PTO-494: after the window, whatever its last year
    for (const f of await p2.evaluate(ly => { const F = [];
      if (document.querySelector(".sugs .sug")) F.push("T-02: a card is listed after the window has passed");
      T.click(T.day(`12/27/${ly}`)); if (PTO.has(T.day(`12/27/${ly}`))) F.push("T-02: a click placed PTO after the window has passed");
      if (requestLines().length) F.push("T-02: the HR request lists days after the window has passed");
      return F; }, ly)) fails.push(f);
    for (const p of [p1, p2]) { for (const e of p.errors) if (!/Failed to load resource/.test(e)) fails.push("PTO-241 page error: " + e); await p.close(); } }
  const pinned = ran;
  let list = specs(); if (!FULL) list = list.filter((_, k) => k % QUICK_STEP === 0); if (only) list = list.filter(s => named(s.name)); if (args.includes("--named")) list = [];
  const pages = [p0]; while (pages.length < PAGES) pages.push(await H.newPage());
  await Promise.all(pages.map(p => p.evaluate(`window.runSpec = ${runSpec.toString()}`)));
  let next = 0;
  await Promise.all(pages.map(async page => { for (;;) { const k = next++; if (k >= list.length) return; const spec = list[k];
    const r = await page.evaluate(s => runSpec(s), spec); checks += r.n; if (r.skip) { skipped++; why[r.skip] = (why[r.skip] || 0) + 1; } else ran++;
    for (const f of r.F.slice(0, 6)) fails.push(`${spec.name}\n      ${f}`); if (r.F.length > 6) fails.push(`${spec.name}\n      ... and ${r.F.length - 6} more`);
    if (FULL && r.F.length) process.stderr.write(`  FAIL ${spec.name}: ${r.F[0].slice(0, 300)}${r.F.length > 1 ? ` (+${r.F.length - 1})` : ""}\n`);
    if (FULL && k % 100 === 0) process.stderr.write(`  ${k}/${list.length} setups, ${fails.length} failure(s), ${Math.round((Date.now() - t0) / 1000)}s\n`); } }));
  const errs = pages.flatMap(p => p.errors).filter(e => !/Failed to load resource/.test(e)); for (const e of [...new Set(errs)]) fails.push("page error: " + e);
  await H.close();
  const what = `${pinned} named case(s) and ${ran - pinned} of ${specs().length} generated setups${skipped ? ` (${skipped} more do not apply: ${Object.entries(why).map(([k, n]) => `${n} ${k}`).join("; ")})` : ""}, ${checks.toLocaleString("en-US")} checks, ${Math.round((Date.now() - t0) / 1000)}s`;
  if (fails.length) { console.error(`page test: ${fails.length} FAILED in ${what}`); for (const f of fails.slice(0, 60)) console.error("  - " + f); if (fails.length > 60) console.error(`  ... and ${fails.length - 60} more`); process.exit(1); }
  console.log(`page test${FULL ? " (full)" : ""}: ${what}; all pass`);
})().catch(e => { console.error("page test: could not run: " + (e && e.message ? e.message : e)); process.exit(1); });
