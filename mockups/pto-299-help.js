// PTO-299, mockup only: Help drawn over the real page. node mockups/pto-299-help.js [out folder]
"use strict";
const path = require("path"), fs = require("fs"), { launch, pool } = require("../tools/tests/ui-lib.js"), out = process.argv[2] || path.join(__dirname, "pto-299-help");

// Step 5 with no PTO in the plan reads: "No PTO days in your plan yet. Go back and pick a strategy, or {c} workdays on the calendar."
// The words. c: Click, or Tap on a phone; {pto} draws a day of PTO as the calendar does
const STEPS = [
  ["p-days", "How many PTO days do you have for the year? Enter them in Available."],
  ["p-sched", "The striped days are the ones you don’t work. {C} a letter to change it."],
  ["p-legal", "Pick the holiday set closest to your employer’s. Open 2027 Holidays to turn a single day on or off."],
  ["p-amx", { b: "Short breaks or long ones? {C} one, from Weekends to Extended, and your PTO days are placed for you.", a: "Short breaks or long ones? Slide Strategy, then {c} Generate, and your PTO days are placed for you." }],
  ["p-calc", "Here is your plan. {pto} is a PTO day: {c} it to give it back, or {c} a workday to add one. HR Request writes up the dates for you to send."],
];
const HELP = [
  ["The Idea", `<p>A PTO day next to a weekend or a holiday gives you a longer break. PTO Maxxer finds those days and shows what each break costs.</p>`],
  ["Make a Plan", `<ol><li><b>PTO Balance:</b> enter the PTO days you have for the year.</li><li><b>Your Schedule:</b> {c} the days you don’t work.</li><li><b>Company Holidays:</b> pick the set closest to your employer’s, then open the year’s Holidays to turn single days on or off.</li><li><b>Auto Maxxer:</b> pick short breaks or long ones. In Advanced, {c} Generate too.</li></ol>`],
  ["Change It by Hand", `<ul><li>{C} a workday to use PTO on it. {C} it again to give it back.</li><li>{R} a day to add a reminder, or to mark a company holiday or a blackout date.</li><li>Want another plan? In Auto Maxxer, {c} Reset, then Generate. The days you picked yourself stay.</li></ul>`],
  ["PTO Boost", `<p>How far your PTO goes: 10 PTO days in breaks of 32 days off are a 320% boost. {C} the figure to see the breaks behind it.</p>`],
  ["Planner Cards", `<p>In Advanced, each card is one break.</p><ul><li>An arrow adds the next workdays to that end of the break. A gray arrow needs more PTO than you have left.</li><li>{C} a PTO day in the card to give it back.</li><li>The × gives back all of the break’s PTO.</li></ul>`],
  ["What Advanced Adds", `<ul><li><b>Carryover, Accruals, Hours:</b> days from last year, PTO earned each payday, PTO counted in hours.</li><li><b>Shifts:</b> 9/80, 4/4 and other rotations.</li><li><b>Blackout:</b> breaks your employer sets.</li><li><b>Reminders:</b> birthdays and other dates of your own.</li><li><b>Cal A to Cal D:</b> four plans to compare, or one for each person.</li><li><b>Timeline and Events:</b> the year on one line, and a search for any day.</li></ul>`],
  ["Send, Print, Save", `<ul><li><b>HR Request</b>, in PTO Boost, is text to copy or print. PTO Maxxer doesn’t send it.</li><li><b>Export</b>, in the menu, makes a file of your breaks for your own calendar.</li><li>Your plans stay in this browser. <b>Save</b> keeps a copy in a file, and <b>Open</b> brings it back, here or on another device.</li></ul>`],
  ["Start Over", `<ul><li><b>Reset</b> on a box clears that box. On PTO Balance it clears your PTO days too. On Auto Maxxer it takes back only the days it placed.</li><li><b>Reset Plan</b> clears the plan you are on.</li><li><b>Reset All Plans</b>, in the menu, clears all four.</li></ul><p>There is no undo. Save first if you may want the plan back.</p>`],
];
const CSS = `
.gl{display:flex;align-items:center;gap:14px;position:relative;margin:12px 0 0;padding:0 8px 0 14px;min-height:46px;border:2px solid var(--focus);border-radius:var(--r);background:var(--surface);font-size:15px;line-height:1.35;color:var(--ink);flex:none}
.gl .n{flex:none;font-size:13px;font-weight:600;color:var(--focus)} .gl .t{flex:1 1 auto;min-width:0} .gl .t b{font-weight:700}
.gl .bs{flex:none;display:flex;align-items:center;gap:6px}
.gl button{height:30px;padding:0 12px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:600 13px var(--f-body);cursor:pointer;white-space:nowrap}
.gl button.go{background:var(--ink);border-color:var(--ink);color:var(--bg)} .gl button.x{border:none;width:30px;padding:0;font-size:18px;color:var(--muted)} .gl button:disabled{opacity:.4}
.gl .nt{position:absolute;top:-9px;width:14px;height:14px;background:var(--surface);border:2px solid var(--focus);border-right:none;border-bottom:none;transform:rotate(45deg)}
.gl .pd{display:inline-block;padding:1px 5px;border-radius:3px;background:var(--pto);color:var(--pto-ink);font:600 11px var(--f-data);vertical-align:1px}
.strip>.panel.gon{border-color:var(--focus);box-shadow:0 0 0 1px var(--focus)}
.hp{padding-bottom:16px!important} .hp .hgo{display:flex;flex-direction:row;justify-content:flex-start;align-items:center;gap:12px;margin:10px 0 12px} .menu .hp .hgo button{flex:none;height:34px;padding:0 14px;border-radius:6px;background:var(--ink);color:var(--bg);font-weight:600;align-items:center} .hp .hgo span{font-size:13px;color:var(--muted)}
.hp details{border-top:1px solid var(--line)} .hp details:last-of-type{border-bottom:1px solid var(--line)} .hp summary{display:flex;justify-content:space-between;align-items:center;min-height:38px;font-size:14px;font-weight:700;cursor:pointer;list-style:none} .hp summary::-webkit-details-marker{display:none}
.hp summary::after{content:"";width:7px;height:7px;margin-right:4px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg) translate(-2px,-2px)} .hp details[open]>summary::after{transform:rotate(225deg) translate(-2px,-2px)}
.hp details>div{padding:0 0 12px;font-size:14px;line-height:1.45} .hp :is(p,ul,ol){margin:0 0 6px} .hp :is(ul,ol){padding-left:20px} .hp li{margin:0 0 4px}
.hp .hft{margin:12px 0 0;font-size:13px;color:var(--muted)} .hp a{color:var(--focus);font-weight:600;text-decoration:none}
.lm{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)} .lm .lh{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:var(--ink)} .lm .lh::after{content:"";width:7px;height:7px;margin:5px 4px 0;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(225deg)}
.lm dl{display:grid;grid-template-columns:64px minmax(0,1fr);gap:8px 10px;margin:10px 0 0;font-size:13px;line-height:1.3;color:var(--muted);align-items:center} .lm dt{display:flex;justify-content:center} .lm dd{margin:0}
.lm .pl{padding:1px 8px;background:color-mix(in srgb,var(--ink) 13%,var(--surface));color:var(--ink);font:600 10px var(--f-data);white-space:nowrap} .lm .ln{font-weight:700;color:var(--ink)} .lm .rg{width:20px;height:20px;border:2px solid var(--sel);border-radius:4px} .lm svg{width:15px;height:15px;color:#4b3a9e}
.lm .bt{width:11px;height:15px;background:var(--ink);clip-path:polygon(62% 0,0 58%,40% 58%,31% 100%,100% 38%,58% 38%)} .lm .ch{display:flex;gap:3px} .lm .ch i{width:13px;height:22px;background:color-mix(in srgb,var(--streak) 36%,var(--surface));clip-path:polygon(0 0,60% 0,100% 50%,60% 100%,0 100%,40% 50%)} .lm .ch i+i{background:color-mix(in srgb,var(--ink) 20%,var(--surface))}
.keypop.wide{width:330px} .keypop.wide .legend{grid-template-columns:1fr 1fr}
.e6{margin:0 0 8px;padding:0 2px;font-size:13px;color:var(--muted)}
@media (max-width:900px){.gl{flex-wrap:wrap;gap:8px 10px;margin:8px 16px 0;padding:10px 8px 10px 14px} .gl .t{flex:1 0 100%;order:2;min-height:4.05em} .gl .n{flex:1 1 auto} .gl .bs{order:3;flex:1 0 100%} .gl .bs button{height:36px} .gl .bs .go{flex:1} .gl .x{order:1} .gl.st .t{min-height:0;order:0;flex:1 1 0} .gl.st>.x{order:1;align-self:flex-start} }
@media (max-width:760px){.keypop.wide{width:min(330px,calc(100vw - 32px))}}
`;
// Runs in the page. o: { step: 0..4 or "start", help: open section index or "all", legend, line }
const draw = ([CSS, STEPS, HELP, o]) => {
  const s = document.createElement("style"); s.textContent = CSS; document.head.append(s);
  const ph = matchMedia("(max-width: 700px)").matches, basic = document.body.classList.contains("basic"), $ = id => document.getElementById(id);
  const w = t => t.replace(/\{C\}/g, ph ? "Tap" : "Click").replace(/\{c\}/g, ph ? "tap" : "click").replace(/\{R\}/g, ph ? "Press and hold" : "Right-click").replace(/\{pto\}/g, '<span class="pd">PTO</span>');
  // Help stands in the menu as a group of its own, after the plan's (PTO-563)
  const m = document.createElement("button"); m.type = "button"; m.id = "menu-help"; m.textContent = "Help"; const sp = $("menu-rall").nextElementSibling.cloneNode(); $("menu-rall").after(sp, m);
  if (o.step !== undefined) {
    const g = document.createElement("div"), at = $("sdots"); g.className = "gl"; g.setAttribute("role", "region"); at.after(g);
    if (o.step === "start") { g.classList.add("st"); g.innerHTML = `<span class="t">${w("<b>New here?</b> Enter your PTO days, then {c} Generate to see a plan.")}</span><span class="bs"><button class="go">Show Me How</button>${ph ? "" : '<button class="x">×</button>'}</span>${ph ? '<button class="x">×</button>' : ""}`; }
    else {
      const [id, tx] = STEPS[o.step], b = $(id), t = typeof tx === "string" ? tx : basic ? tx.b : tx.a, last = o.step === STEPS.length - 1;
      const x = '<button class="x" title="Close">×</button>'; g.innerHTML = `<i class="nt"></i><span class="n">${o.step + 1} of ${STEPS.length}</span><span class="t">${w(t)}</span><span class="bs"><button${o.step ? "" : " disabled"}>Back</button><button class="go">${last ? "Done" : "Next"}</button>${ph ? "" : x}</span>${ph ? x : ""}`;
      b.classList.add("gon"); $("strip").scrollLeft = b.offsetLeft - $("strip").offsetLeft - 16; if (typeof sdots === "function") sdots();
      const r = b.getBoundingClientRect(), q = g.getBoundingClientRect(); g.querySelector(".nt").style.left = r.left - q.left + 30 + "px";
    }
  }
  if (o.help !== undefined) {
    $("menu-b").click(); const p = document.createElement("div"); p.className = "mpane pol hp"; m.style.background = "var(--pick)";
    p.innerHTML = `<h3>Help</h3><div class="hgo"><button type="button">Start the Walkthrough</button><span>Five short steps, on your own plan</span></div>` + HELP.map(([h, t], i) => `<details${o.help === "all" || o.help === i ? " open" : ""}><summary>${h}</summary><div>${w(t)}</div></details>`).join("") + `<p class="hft"><a>What the marks mean</a> opens the Legend. More questions? See the <a>FAQ</a>, or write to <a>ptomaxxer@gmail.com</a>.</p>`;
    $("menu").append(p); document.activeElement.blur(); if (o.help === "all") { p.style.maxHeight = "none"; $("menu").style.overflow = "visible"; }
  }
  if (o.legend) {
    $("key-b").click(); $("keypop").classList.add("wide"); const ic = '<svg viewBox="0 0 16 16"><use href="#i-heart"/></svg>', rows = [['<span class="pl">8 left</span>', "PTO days you have left on that payday"], ['<span class="ln">4 days</span>', "How long the break is"], [ic, "An event, such as Valentine’s Day or a full moon"], ['<span class="rg"></span>', "The day you picked last"]];
    if (!basic) rows.push(['<span class="bt"></span>', "Placed by Auto Maxxer"], ['<span class="ch"><i></i><i></i></span>', "Adds workdays to a break; gray needs more PTO than you have left"]);
    const d = document.createElement("div"); d.className = "lm"; d.innerHTML = `<div class="lh">Other Marks</div><dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("")}</dl>`; $("keypop").append(d);
  }
  if (o.line) { const e = document.createElement("p"); e.className = "e6"; e.textContent = "Each arrow adds days to the break."; $("sugscroll").prepend(e); }
};
const bal = () => T.auto("bal");
const SHOTS = [
  ["1-first-visit", [], { basic: true }, { step: "start" }],
  ...STEPS.map((_, i) => [`2-step-${i + 1}`, i === 4 ? [bal] : [], { basic: true }, { step: i }, 330]),
  ["3-help", [bal], { basic: true, dark: true }, { help: 1 }],
  ["3-help-all-text", [bal], { basic: true, h: 1500 }, { help: "all" }],
  ["4-marks-advanced", [bal], { basic: false }, { legend: true, line: true }],
  ["4-step-advanced-dark", [], { basic: false, dark: true }, { step: 3 }],
  ["5-phone-start", [], { basic: true, w: 390 }, { step: "start" }],
  ["5-phone-step", [], { basic: true, w: 390 }, { step: 3 }],
  ["5-phone-last", [bal], { basic: true, w: 390 }, { step: 4 }],
  ["5-phone-help", [bal], { basic: true, w: 390 }, { help: 1 }],
  ["5-phone-marks", [bal], { basic: true, w: 390 }, { legend: true }],
];
(async () => {
  fs.mkdirSync(out, { recursive: true }); const L = await launch(), only = process.argv[3];
  await pool(SHOTS.filter(x => !only || x[0].includes(only)).map(([n, steps, view, o, cut]) => async () => { const p = await L.show([n, "", steps], view); await p.evaluate(draw, [CSS, STEPS, HELP, o]); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(out, n + ".png"), ...(cut ? { clip: { x: 0, y: 0, width: 1440, height: cut } } : {}) }); if (p.errors.length) console.log(n, p.errors); await p.context().close(); }));
  const f = re => SHOTS.map(x => path.join(out, x[0] + ".png")).filter(x => re.test(x) && fs.existsSync(x));
  const join = async (files, to, cols, width) => { const b = await L.show(["j", "", []], { w: width, h: 100 }); await b.setContent(`<body style="margin:0;padding:12px;background:#fff;display:grid;grid-template-columns:repeat(${cols},1fr);gap:14px">${files.map(x => `<img style="width:100%;border:1px solid #bbb;box-sizing:border-box" src="data:image/png;base64,${fs.readFileSync(x).toString("base64")}">`).join("")}`); await b.screenshot({ path: path.join(out, to), fullPage: true }); };
  if (!only) { await join(f(/2-step/), "2-walkthrough.png", 1, 1440); await join(f(/5-phone/), "5-phone.png", 5, 2000); }
  await L.close();
})();
