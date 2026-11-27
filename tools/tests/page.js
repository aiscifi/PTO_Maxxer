// PTO-195: the page test of docs/pto-rules.md, section 8. Usage: node page.js [--full | --quick] [--only <text>] [--script <script.js>]
// It drives the real page in headless Chrome (page-lib.js) and checks two things:
//   1. the pinned cases P1 to P8, by name (P9 is engine.js and autoplan.js, run beside this file by tools/tests/run);
//   2. the generated matrix: schedule x block of days off x second holder x position, every action on it, and the
//      invariants I1 to I12 after each action.
// --quick (the commit hook) runs the pinned cases and one setup in every QUICK_STEP of the matrix, chosen by position in the
// list so every schedule, block and kind of holder is met; --full runs all of it and is run before a publish.
"use strict";
const { open } = require("./page-lib.js");
const args = process.argv.slice(2), FULL = args.includes("--full"), only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
const script = args.includes("--script") ? args[args.indexOf("--script") + 1] : null, QUICK_STEP = 31, PAGES = 2;

// ---------- the pinned cases (his reports; docs/pto-rules.md section 8) ----------
// Each runs inside the page and returns the list of what did not hold.
const PINNED = {
  "P1 (PTO-193) an On Planner event on Wed 01/06/2027 is an edge to the New Year's card": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); };
    T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0], on = () => [...PTO].sort((a, b) => a - b).map(T.md).join(" ");
    ck(T.toTier(W.id, w, 2) && T.holder(w) === "e:" + W.id, "the event did not take 01/06 as its own PTO day");
    T.pip(ny, "R", 1); ck(on() === "01/04/2027 01/05/2027 01/06/2027", "first chevron: PTO is " + on());
    ck(cardDays(ny).map(T.md).join(" ") === "01/04/2027 01/05/2027", "first chevron: the card holds " + cardDays(ny).map(T.md));
    T.pip(ny, "R", 2); ck(on() === "01/04/2027 01/05/2027 01/06/2027 01/07/2027 01/08/2027", "second chevron: PTO is " + on());
    ck(T.holder(w) === "e:" + W.id, "01/06 is no longer the event's");
    return F.concat(T.inv()); },
  "P2 (PTO-195) hand PTO on Wed 01/06/2027 is an edge to the New Year's card": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); };
    T.reset(); const w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0]; T.click(w); ck(T.holder(w) === "h", "01/06 is held by " + T.holder(w));
    T.pip(ny, "R", 1); ck(cardDays(ny).map(T.md).join(" ") === "01/04/2027 01/05/2027", "first chevron: the card holds " + cardDays(ny).map(T.md));
    T.pip(ny, "R", 2); ck(cardDays(ny).map(T.md).join(" ") === "01/04/2027 01/05/2027 01/07/2027 01/08/2027", "second chevron: the card holds " + cardDays(ny).map(T.md));
    ck(T.holder(w) === "h" && PTO.size === 5, "01/06 is held by " + T.holder(w) + ", " + PTO.size + " PTO days");
    return F.concat(T.inv()); },
  "P3 (PTO-195) a reminder taken on Wed 01/06/2027 is an edge, and its card's centre reads on": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); };
    T.reset(); const w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0], id = T.remind(w, "Birthday"); T.remPto(id); ck(T.holder(w) === "r:" + id, "01/06 is held by " + T.holder(w));
    const rc = `p:${id}:${w}`; ck(!!T.read(rc) && T.read(rc).on, "the reminder card's centre does not read on");
    T.pip(ny, "R", 1); ck(cardDays(ny).map(T.md).join(" ") === "01/04/2027 01/05/2027", "first chevron: the card holds " + cardDays(ny).map(T.md));
    T.pip(ny, "R", 2); ck(cardDays(ny).map(T.md).join(" ") === "01/04/2027 01/05/2027 01/07/2027 01/08/2027", "second chevron: the card holds " + cardDays(ny).map(T.md));
    ck(T.read(rc).on && T.holder(w) === "r:" + id, "after the chevrons the reminder card reads off or lost its day");
    T.centre(rc); ck(!PTO.has(w) && !!T.cardEl(rc) && !T.read(rc).on && !T.remOn(id), "centre: the day should be given back and the card stay, untaken (D3)");
    ck(PTO.size === 4 && [d("01/04/2027"), d("01/05/2027"), d("01/07/2027"), d("01/08/2027")].every(i => PTO.has(i)), "centre of the reminder card changed days that are not its own");
    T.centre(rc); ck(T.holder(w) === "r:" + id && T.read(rc).on, "second click did not take the day again");
    ck(cardDays(ny).length === 4 && T.read(ny).R === 2, "after the second click the New Year's card does not stand at its second chevron again");
    return F.concat(T.inv()); },
  "P4 (PTO-193) the New Year's centre gives back its own days; 01/06 and the event's card stay": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); };
    T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0]; T.toTier(W.id, w, 2); T.pip(ny, "R", 1); T.centre(ny);
    ck([...PTO].map(T.md).join(" ") === "01/06/2027", "after the centre PTO is " + [...PTO].map(T.md));
    ck(!!T.cardEl("e:" + w) && T.read("e:" + w).on && W.tier === 2, "the event's card went, reads off, or the event stepped down");
    T.reset(); T.toTier(W.id, w, 2); T.pip(ny, "R", 2); T.centre(ny);
    ck([...PTO].map(T.md).join(" ") === "01/06/2027" && !!T.cardEl("e:" + w), "from the second chevron: PTO is " + [...PTO].map(T.md));
    return F.concat(T.inv()); },
  "P5 (PTO-197) both cards of one break read 6 days off, 3 PTO days, 2x": () => { const F = [], d = T.day;
    T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0]; T.toTier(W.id, w, 2); T.pip(ny, "R", 1);
    for (const g of [ny, "e:" + w]) { const r = T.read(g); if (!r || r.off !== 6 || r.pto !== 3 || r.ratio !== "2") F.push(`${g} reads ${JSON.stringify(r)}`); }
    return F.concat(T.inv()); },
  "P6 (PTO-198) New Year's, the event and MLK joined: all three read 18 days off, 10 PTO days, 1.8x": () => { const F = [], d = T.day;
    const three = tag => { for (const g of [T.cardAt(d("01/01/2027"))[0], "e:" + d("01/06/2027"), "h:" + d("01/16/2027")]) { const r = T.read(g); if (!r || r.off !== 18 || r.pto !== 10 || r.ratio !== "1.8" || r.when !== "Jan 1 – Jan 18") F.push(`${tag}: ${g} reads ${JSON.stringify(r)}`); } };
    T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0]; T.toTier(W.id, w, 2);
    T.pip(ny, "R", 1); T.pip(ny, "R", 2); T.pip(ny, "R", 3); three("by the chevrons");
    T.reset(); T.toTier(W.id, w, 2); T.pip(ny, "R", 1); T.auto("ext"); three("by Auto-plan, Extended");
    return F.concat(T.inv()); },
  "P7 (PTO-199) from P5 every strategy can take 01/07 and 01/08, and takes them": () => { const F = [], d = T.day;
    for (const k of ["bal", "long", "week", "ext"]) { T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0]; T.toTier(W.id, w, 2); T.pip(ny, "R", 1);
      T.auto(k); const want = "01/07/2027,01/08/2027";
      if (!AUTOCANDS.some(c => c.days.map(T.md).join(",") === want)) F.push(`${k}: 01/07-01/08 is not on offer`);
      if (![d("01/07/2027"), d("01/08/2027")].every(i => PTO.has(i) && autoTag(i))) F.push(`${k}: the plan does not take 01/07 and 01/08`);
      if (![d("01/04/2027"), d("01/05/2027")].every(i => T.holder(i) === "c:" + ny)) F.push(`${k}: the days the user took were changed`);
      F.push(...T.inv().map(m => k + ": " + m), ...T.stranded().map(m => k + ": " + m)); }
    T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"); T.toTier(W.id, w, 2); T.click(d("01/04/2027")); T.click(d("01/05/2027"));   // by hand, as he also reported it
    if (T.holder(d("01/04/2027")) !== "c:" + T.cardAt(d("01/01/2027"))[0]) F.push("01/04 and 01/05 placed by hand were not adopted by the New Year's card (H5)");
    T.auto("long"); if (![d("01/07/2027"), d("01/08/2027")].every(i => PTO.has(i))) F.push("by hand: Long weekends does not take 01/07 and 01/08");
    return F; },
  "P8 every strategy builds on a reminder day that is taken (Weeks included)": () => { const F = [], d = T.day;
    for (const day of ["01/06/2027", "08/11/2027", "10/20/2027"]) for (const k of ["bal", "long", "week", "ext"]) { T.reset(); const w = d(day), id = T.remind(w, "Birthday"); T.remPto(id); T.auto(k);
      const [a, b] = streakAround(w); let n = 0; for (let i = a; i <= b; i++) if (autoTag(i)) n++;
      if (!n) F.push(`${k}, reminder on ${day}: the plan places nothing in the reminder's break`);
      if (T.holder(w) !== "r:" + id) F.push(`${k}, reminder on ${day}: the day is held by ${T.holder(w)}`);
      F.push(...T.inv().map(m => `${k} ${day}: ${m}`), ...T.stranded().map(m => `${k} ${day}: ${m}`)); }
    return F; },
};

// ---------- other named cases: paths the matrix does not walk ----------
const CASES = {
  "a plan kept by v0.7.46 (no holders) loads with every holder": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); };
    T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"), ny = T.cardAt(d("01/01/2027"))[0], a = d("01/04/2027"), b = d("01/05/2027"), h = d("02/03/2027"), au = d("03/12/2027");
    T.toTier(W.id, w, 2); const old = T.save(); delete old.hold; delete old.given; old.pto = [a, b, w, h, au]; old.cal.mp = [[w, W.id]]; old.cal.mh = []; old.pick = [[ny, `${a},${b}`]]; old.autod = [au];
    T.load(old); ck(T.holder(w) === "e:" + W.id && T.holder(a) === "c:" + ny && T.holder(b) === "c:" + ny && T.holder(h) === "h" && T.holder(au) === "a", "holders read: " + [w, a, b, h, au].map(T.holder));
    ck(T.read(ny).on && T.read(ny).R === 1, "the New Year's card does not stand at its first chevron");
    old.pto = [a, b]; old.cal.mp = [[w, W.id]]; old.cal.mh = [w]; T.load(old); ck(!PTO.has(w) && !!T.cardEl("e:" + w) && !T.read("e:" + w).on && W.tier === 2, "a card given back from its centre did not load as given back");
    return F.concat(T.inv()); },
  "a reminder: recurring, one year only, Clear, and removal with its card's days": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); }, btn = (c, id) => document.querySelector(`#pers-list .${c}[data-id="${id}"]`);
    T.reset(); const w = d("08/11/2027"), w2 = d("08/11/2028"), id = T.remind(w, "Anniversary"); T.remPto(id); ck(T.holder(w) === "r:" + id, "the reminder's day is held by " + T.holder(w));
    btn("rep", id).click(); ck(T.holder(w) === "r:" + id && T.holder(w2) === "r:" + id, "Recurring: the 2028 day did not arrive requested"); F.push(...T.inv());
    btn("rep", id).click(); ck(!PTO.has(w) && T.holder(w2) === "r:" + id, "2028 Only: the 2027 day was not let go"); F.push(...T.inv());
    btn("clr", id).click(); ck(PTO.size === 0, "Clear left PTO days");
    T.remPto(id); const g = `p:${id}:${w}`; T.pip(g, "R", 1); ck(cardDays(g).length > 0, "the reminder card's chevron bought nothing"); const n = PTO.size;
    T.click(d("06/02/2027")); btn("x", id).click(); ck(PTO.size === 1 && T.holder(d("06/02/2027")) === "h", `removing the reminder should take its day and its card's days (${n}) and nothing else; ${PTO.size} left`);
    T.reset(); T.click(w); const id2 = T.remind(w, "Later"); ck(T.holder(w) === "r:" + id2 && T.remOn(id2), "a reminder added on a PTO day did not take the day (H3)"); T.remPto(id2); ck(T.holder(w) === "h", "switched off, the day did not go back to Hand (H4); it is " + T.holder(w));
    T.reset(); const id3 = T.remind(w, "Clicked"); T.click(w); ck(T.holder(w) === "r:" + id3 && T.remOn(id3) && !!T.cardEl(`p:${id3}:${w}`), "a calendar click on a reminder's day is not the reminder's day");
    T.click(w); ck(!PTO.has(w) && !T.cardEl(`p:${id3}:${w}`), "K6: the reminder's card stayed after its day was clicked away");
    return F.concat(T.inv()); },
  "a US holiday through its four states, and K5 on its PTO day": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); };
    T.reset(); const i = d("01/18/2027"), h = BANK.find(x => x.i === i), key = "b" + h.id;
    const step = () => { if (!document.querySelector(`#tree .sel-list button[data-k="${key}"]`)) $("cat-us-hol").click(); const b = () => document.querySelector(`#tree .sel-list button[data-k="${key}"]`); if (!(selDay === i && CUR === key)) b().click(); b().click(); return bankState(h.id); };
    ck(bankState(h.id) === 1, "MLK Day does not load Official"); ck(step() === 4 && isWork(i), "step 1: not Off, or not a workday"); ck(step() === 3 && !PTO.has(i), "step 2: not On Calendar");
    ck(step() === 2 && T.holder(i) === "e:" + key && !!T.cardEl("e:" + i), "step 3: On Planner should ask for 01/18 and give a card; holder " + T.holder(i)); F.push(...T.inv());
    T.click(i); ck(!PTO.has(i) && bankState(h.id) === 3 && !T.cardEl("e:" + i), "K5: the holiday should step down to On Calendar, state " + bankState(h.id));
    ck(step() === 2 && PTO.has(i), "On Planner again did not ask for the day"); T.centre("e:" + i); ck(!PTO.has(i) && bankState(h.id) === 2 && !!T.cardEl("e:" + i), "C4: the centre should give the day back and leave the card and the state");
    ck(step() === 1 && !PTO.has(i) && dayOff(i) && !T.cardEl("e:" + i), "Official: the day should be a holiday again");
    return F.concat(T.inv()); },
  "the Current List pill: Default and None let a promoted day go, Custom takes it back": () => { const F = [], d = T.day, ck = (ok, m) => { if (!ok) F.push(m); }, pill = () => document.querySelector("#tree-top .clr");
    T.reset(); const W = T.ev("World Day of War Orphans"), w = d("01/06/2027"); T.click(w); T.toTier(W.id, w, 2); ck(T.holder(w) === "e:" + W.id && pill().dataset.act === "Custom", "setup: holder " + T.holder(w) + ", pill " + pill().dataset.act);
    pill().click(); ck(W.tier === 4 && T.holder(w) === "h", `Default: the event should be Off and 01/06 back with Hand (H4); tier ${W.tier}, holder ${T.holder(w)}`);
    pill().click(); pill().click(); ck(pill().dataset.act === "Custom" && W.tier === 2 && T.holder(w) === "e:" + W.id, `Custom: tier ${W.tier}, holder ${T.holder(w)}, pill ${pill().dataset.act}`);
    return F.concat(T.inv()); },
  "an event stepped past Official inside a taken card returns the plan as it was": () => { const F = [], d = T.day;
    T.reset(); const ny = T.cardAt(d("01/01/2027"))[0], w = d("01/06/2027"), e = T.evOn(w, []); T.pip(ny, "R", 1); const s0 = T.sig();
    for (let n = 0; n < 4; n++) T.stepAt(e.id, w); if (e.tier !== 4) F.push("four steps did not return the event to Off"); if (T.sig() !== s0) F.push("the plan is not as it was: " + [...PTO].sort((a, b) => a - b).map(i => T.md(i).slice(0, 5) + "=" + T.holder(i)).join(" "));
    return F.concat(T.inv()); },
};

// ---------- the generated matrix ----------
const SCHEDS = ["Mon-Fri", "4x10", "9/80", "2-2-3"];
const BLOCKS = [["holiday on a Monday", ["03/08/2027"]], ["holiday on a Tuesday", ["03/09/2027"]], ["holiday on a Wednesday", ["03/10/2027"]], ["holiday on a Thursday", ["03/11/2027"]],
  ["holiday on a Friday", ["03/12/2027"]], ["two holidays in one week", ["03/09/2027", "03/11/2027"]], ["holiday at the year boundary", ["12/31/2027"]]];
const KINDS = [["none", 1], ["hand", 10], ["event", 10], ["reminder", 10], ["auto", 10], ["pre", 10], ["card", 4]];
function specs() { const out = [];
  for (const s of SCHEDS) for (const [bn, days] of BLOCKS) for (const [k, n] of KINDS) for (let p = 0; p < n; p++) out.push({ sched: s, block: bn, days, kind: k, pos: p, name: `${s} | ${bn} | ${k}${k === "none" ? "" : " " + p}` });
  return out; }

// One setup, every action, every invariant. Runs inside the page; returns { n: checks made, F: what did not hold, skip }.
function runSpec(spec) {
  const F = []; let N = 0;
  const ck = (ok, m) => { N++; if (!ok) F.push(m); }, inv = tag => { N++; for (const b of T.inv()) F.push(`${tag}: ${b}`); }, strand = tag => { N++; for (const b of T.stranded(alone0)) F.push(`${tag}: ${b}`); }; let alone0 = new Set();
  const norm = s => s.replace(/p:\d+:/g, "p:").replace(/"r",\d+/g, '"r",0'), sig = () => norm(T.sig()), ptoSet = () => new Set(PTO), mds = a => [...a].sort((x, y) => x - y).map(T.md).join(" ");
  // I3: an action on one card adds or removes only days that card holds or buys (and, on an Event or Reminder card, its anchor day).
  const i3 = (tag, g, before, heldBefore) => { const after = ptoSet(), keep = SUGS.find(G => G.key === g)?.lad.keep, mine = new Set([...heldBefore, ...cardDays(g)]); if (keep != null) mine.add(keep);
    for (const [i, h] of HOLD) if (h.prev && h.prev.k === "c" && h.prev.id === g) mine.add(i);   // a day the card bought that an On Planner event or a reminder sits on: theirs now (H3)
    const ch = [...new Set([...before, ...after])].filter(i => before.has(i) !== after.has(i) && !mine.has(i)); ck(!ch.length, `${tag}: I3, the card changed days that are not its own: ${mds(ch)}`); };
  try {
    // the base: the schedule, no Employer Holidays, and the block's holidays as Official events
    T.reset();
    if (spec.sched === "4x10") T.weekOff(["Fri", "Sat", "Sun"]); else if (spec.sched === "9/80") T.sched("980"); else if (spec.sched === "2-2-3") T.sched("223");
    T.noHolidays();
    const used = [];
    for (const i of spec.days.map(T.day)) { if (!isWork(i)) continue; const e = T.evOn(i, used); if (!e) return { n: N, F, skip: "no event to make Official on " + T.md(i) }; used.push(e.id); if (!T.toTier(e.id, i, 1)) return { n: N, F: [`could not step ${e.n} to Official`] }; }
    const h0 = spec.days.map(T.day).find(i => OFFEV.has(i)); if (h0 == null) return { n: N, F, skip: "the holiday falls on a day off of this schedule" };
    const [lo, hi] = runAround(h0, regOff); let A = "h:" + lo; if (!T.cardEl(A)) return { n: N, F: [`no card for the block ${T.md(lo)}-${T.md(hi)}`] };
    const pos = []; { let i = lo - 1, n = 0; while (n < 5 && i >= 0 && !isPast(i)) { if (isWork(i)) { pos.push(i); n++; } i--; } i = hi + 1; n = 0; while (n < 5 && i < NDAYS) { if (isWork(i)) { pos.push(i); n++; } i++; } }
    const Bb = T.save(); inv("base");
    // the second holder
    let d = null, ev2 = null, rem = null;
    const place = { hand: i => T.click(i), event: i => { ev2 = T.evOn(i, used); return ev2 && T.toTier(ev2.id, i, 2); }, reminder: i => { rem = T.remind(i, "R"); T.remPto(rem); },
      auto: i => { put(i, { k: "a" }); ptoChanged(); }, pre: i => T.pre(i) };
    if (spec.kind === "card") { const side = spec.pos < 2 ? 1 : -1, far = spec.pos % 2; let i = side > 0 ? hi + 1 : lo - 1, runs = 0;   // a reminder on the block of days off one or two runs of workdays away; its card buys back toward the block
        while (inRange(i) && !isPast(i)) { if (isWork(i)) { while (isWork(i)) i += side; runs++; if (runs > far) break; } else i += side; }
        if (!inRange(i) || isPast(i) || isWork(i)) return { n: N, F, skip: "no block of days off on that side" };
        rem = T.remind(i, "R"); const g = `p:${rem}:${i}`; if (!T.pip(g, side > 0 ? "L" : "R", 1)) return { n: N, F, skip: "the second card has no step toward the block" };
        d = cardDays(g)[0] ?? null; ck(d != null, "the second card holds nothing after its chevron"); }
    else if (spec.kind !== "none") { d = pos[spec.pos]; if (d == null) return { n: N, F, skip: "fewer workdays than that on this side" };
      if (place[spec.kind](d) === null) return { n: N, F, skip: "no event to promote on " + T.md(d) };
      if (spec.kind === "event") ck(PTO.has(d) && T.holder(d) === "e:" + ev2.id, "I11: the promoted event's workday is not its PTO day");
      if (spec.kind === "pre") ck(PRE.has(d), "the pre-approved day was not entered"); }
    A = "h:" + runAround(h0, regOff)[0];   // a pre-approved day against the block makes it one longer block, and the card is keyed by its first day
    if (!T.cardEl(A)) return { n: N, F: [`no card for the block after the second holder was placed`] };
    const B0 = T.save(), sig0 = sig(); inv("setup"); alone0 = T.alone();
    const pips = [["L", 1], ["L", 2], ["L", 3], ["R", 1], ["R", 2], ["R", 3]].filter(([s, n]) => T.pipEl(A, s, n));
    // a. every chevron; the centre off and on again (I4); the same chevron again steps it down
    for (const [s, n] of pips) { const tag = `chevron ${s}${n}`; T.load(B0); if (!T.pipEl(A, s, n)) continue;
      let before = ptoSet(), hb = cardDays(A); T.pip(A, s, n); inv(tag); strand(tag); i3(tag, A, before, hb); ck(T.read(A).on && cardDays(A).length > 0, `${tag}: the card does not read taken`);
      const s1 = sig(); before = ptoSet(); hb = cardDays(A); T.centre(A); inv(tag + ", centre"); i3(tag + ", centre", A, before, hb); ck(cardDays(A).length === 0 && !T.read(A).on, `${tag}, centre: the card still holds days or reads taken`);
      T.centre(A); ck(sig() === s1, `${tag}: I4, give back then take again does not return the page`); inv(tag + ", taken again");
      before = ptoSet(); hb = cardDays(A); if (T.pip(A, s, n)) { inv(tag + ", stepped down"); i3(tag + ", stepped down", A, before, hb); } }
    // b. the centre from rest, and back
    T.load(B0); if (!T.read(A).on) { const before = ptoSet(); T.centre(A); inv("centre"); strand("centre"); i3("centre", A, before, []); ck(T.read(A).on, "centre: the card does not read taken"); T.centre(A); ck(sig() === sig0, "centre, then centre: the page is not as it was"); }
    // the plan the next actions start from: the card's furthest step on each side
    T.load(B0); for (const s of ["R", "L"]) { const top = pips.filter(p => p[0] === s).pop(); if (top && T.pipEl(A, s, top[1])) T.pip(A, s, top[1]); }
    const C = T.save(), sigC = T.full(); inv("furthest steps");
    // g. save and reload returns every holder (I10)
    T.load(T.save()); ck(T.full() === sigC, "I10: save and reload changed the holders");
    // c. a calendar click on every held day, and the click that puts it back
    // (every day another holder has; of each card's days the first, the middle and the last)
    const picks = (() => { const by = new Map(), out = []; for (const i of [...PTO].sort((a, b) => a - b)) { const h = HOLD.get(i); if (h.k !== "c") out.push(i); else { if (!by.has(h.id)) by.set(h.id, []); by.get(h.id).push(i); } }
      for (const a of by.values()) out.push(...new Set([a[0], a[a.length >> 1], a[a.length - 1]])); return out.sort((a, b) => a - b); })();
    for (const i of picks) { T.load(C); const h = HOLD.get(i), tag = `click ${T.md(i)} (${T.holder(i)})`, before = ptoSet(), wasAuto = autoTag(i), [ba, bb] = streakAround(i);
      T.click(i); before.delete(i); ck(mds(ptoSet()) === mds(before), `${tag}: the click changed other days; PTO is ${mds(ptoSet())}`); inv(tag);
      if (h.k === "e") ck(typeof h.id === "string" || BY_ID.get(h.id).tier === 3, `${tag}: K5, the event did not step down to On Calendar`);
      if (h.k === "r") ck(!T.remOn(h.id) && !T.cardEl(`p:${h.id}:${i}`), `${tag}: K6, the reminder's card or its PTO button is still on`);
      if (wasAuto) { let n = 0; for (let k = ba; k <= bb; k++) if (autoTag(k)) n++; ck(!n, `${tag}: K4, the rest of the break kept its Auto tag`); }
      T.click(i); ck(PTO.has(i), `${tag}: the second click did not make the day PTO again`); inv(tag + ", clicked again"); }
    // d. Reset (K7), and one PTO Requests card removed (K8)
    T.load(C); if (PTO.size) { const pre = [...PRE].join(","); T.clear(); ck(PTO.size === 0 && [...PRE].join(",") === pre, "Reset: PTO days are left, or pre-approved days changed"); inv("Reset");
      if (ev2) ck(ev2.tier === 3, "Reset: K7, the promoted event did not step down to On Calendar"); }
    T.load(C); { const x = segments()[0]; if (x) { const rest = [...PTO].filter(k => !x.p.includes(k)); document.querySelector("#blocks .brk .bx").click(); ck(mds(ptoSet()) === mds(rest), "K8: removing a PTO Requests card changed other days"); inv("K8"); } }
    // e. every event step on the second holder's day: On Calendar, On Planner (H3), Official (H6), Off (H4)
    T.load(C); { const day = d != null ? d : pos[pos.length - 1], e = spec.kind === "event" ? ev2 : day != null && isWork(day) ? T.evOn(day, used) : null;
      if (e && day != null) { const was = T.holder(day), anchor = isAnchor(day);
        for (let n = 0; n < 5; n++) { const t0 = e.tier; T.stepAt(e.id, day); const t = e.tier, tag = `event step ${t0} to ${t} on ${T.md(day)} (${spec.kind})`; inv(tag);
          if (t === 2) ck(PTO.has(day) && (anchor && spec.kind !== "event" ? T.holder(day) === was : T.holder(day) === "e:" + e.id), `${tag}: H3, the day is held by ${T.holder(day)}`);
          if (t === 1) ck(dayOff(day) && !PTO.has(day), `${tag}: H6, the Official day is not a day off`);
          if (t === 4 && t0 === 1) ck(spec.kind === "event" ? !PTO.has(day) : anchor ? T.holder(day) === was : was == null ? !PTO.has(day) : PTO.has(day) && !isAnchor(day), `${tag}: H4, the day did not go back to its earlier holder (${was}); it is ${T.holder(day)}`); } } }
    // f. Auto-plan: each strategy from the setup (I7, I8), twice (I9), then after the other strategies (I9), then Undo (I8)
    { T.load(B0); autoDrop(); ptoChanged(); const sigU = sig(), base = mds(ptoSet()), fresh = {};
      const plain = () => mds([...PTO].filter(i => !autoTag(i)));
      for (const k of ["bal", "long", "week", "ext"]) { T.load(B0); T.auto(k); const tag = "Auto-plan " + k; inv(tag); strand(tag); ck(plain() === base, `${tag}: I8, a day that is not Auto-plan's changed: ${plain()} against ${base}`);
        fresh[k] = sig(); T.auto(k); ck(sig() === fresh[k], `${tag}: I9, a second run gives another plan`);
        if (k === "week") { const s = T.full(); T.load(T.save()); ck(T.full() === s, `${tag}: I10, save and reload changed the holders`); T.auto(k); ck(sig() === fresh[k], `${tag}: I9, a run after a reload gives another plan`); } }
      for (const k of ["bal", "long", "week", "ext"]) { T.auto(k); ck(sig() === fresh[k], `Auto-plan ${k} after another strategy: I9, the plan differs from a first run`); }
      if (T.undo()) { ck(sig() === sigU, "Undo: I8, the page is not as it was before Auto-plan"); inv("Undo"); } }
    // h. order does not matter (I12): the second holder and two hand days, in every order; then a chevron
    // (not with an Auto day: its tag goes for good when a hand-placed day joins its break, K4, so that pair is history, not a choice)
    if (spec.kind !== "card" && spec.kind !== "auto") { const hs = [pos.find(i => i < lo && i !== d), pos.find(i => i > hi && i !== d)].filter(i => i != null);
      const acts = hs.map(i => () => T.click(i)); if (spec.kind !== "none") acts.push(() => place[spec.kind](d));
      const perms = a => a.length < 2 ? [a] : a.flatMap((x, k) => perms(a.filter((_, j) => j !== k)).map(p => [x, ...p]));
      let first = null, firstP = null;
      for (const p of perms(acts.map((_, k) => k))) { T.load(Bb); for (const k of p) acts[k](); const s = sig(); if (first === null) first = s; else ck(s === first, `I12: order ${p} ends differently from the first order`);
        inv("I12 order " + p); const A2 = "h:" + runAround(h0, regOff)[0]; if (T.pip(A2, "R", 1) || T.pip(A2, "L", 1)) { const s2 = sig(); if (firstP === null) firstP = s2; else ck(s2 === firstP, `I12: order ${p}, then a chevron, ends differently from the first order`); inv("I12 order " + p + ", chevron"); } } }
  } catch (e) { F.push("the page threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" | ") : e)); }
  return { n: N, F };
}

(async () => {
  const t0 = Date.now(), H = await open({ script }), fails = [], why = {}; let checks = 0, ran = 0, skipped = 0;
  const p0 = await H.newPage();
  for (const [name, fn] of Object.entries(PINNED)) { if (only && !name.includes(only)) continue; ran++;
    const F = await p0.evaluate(`(${fn.toString()})()`); checks++; for (const f of F) fails.push(`${name}\n      ${f}`); }
  for (const [name, fn] of Object.entries(CASES)) { if (only && !name.includes(only)) continue; ran++;
    const F = await p0.evaluate(`(${fn.toString()})()`); checks++; for (const f of F) fails.push(`${name}\n      ${f}`); }
  // I10 through the browser's own storage: write the plan, reload the page, read it back.
  if (!only) { ran++; checks++; await p0.evaluate(() => { T.reset(); const d = T.day, W = T.ev("World Day of War Orphans"); T.toTier(W.id, d("01/06/2027"), 2); T.pip(T.cardAt(d("01/01/2027"))[0], "R", 1); T.click(d("02/03/2027")); const id = T.remind(d("08/11/2027"), "R"); T.remPto(id); T.auto("long"); scnKeep(); window.name = T.full(); });
    const was = await p0.evaluate(() => window.name); await p0.reload(); await p0.waitForFunction(() => typeof SCN_DEFAULT !== "undefined" && SCN_DEFAULT !== ""); await p0.evaluate(`(${require("./page-lib.js").install.toString()})()`);
    const now = await p0.evaluate(() => T.full()); if (now !== was) fails.push("I10: the plan read back from the browser's storage after a reload is not the plan that was written"); await p0.evaluate(() => T.reset()); }
  const pinned = ran;
  let list = specs(); if (!FULL) list = list.filter((_, k) => k % QUICK_STEP === 0); if (only) list = list.filter(s => s.name.includes(only)); if (args.includes("--named")) list = [];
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
