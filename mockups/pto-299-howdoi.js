// PTO-299, mockup only: "How Do I…?" in Help, drawn over the real page. node mockups/pto-299-howdoi.js [out folder]
"use strict";
const path = require("path"), fs = require("fs"), { launch, pool } = require("../tools/tests/ui-lib.js"), out = process.argv[2] || path.join(__dirname, "pto-299-howdoi");
// [question, answer, Show Me buttons, other words the search finds it by]. Each answer was tried on the page of v2.1.88
const Q = [
  ["Use a PTO year that starts in July", "Choose Custom Range in Year and type your PTO year’s first and last day. PTO Year then appears in PTO Balance: type 07/01 in Fiscal Start.", ["Year", "PTO Year"], "fiscal renew"],
  ["Use carryover before it expires", "In Carryover, enter the days and their Use By date. PTO up to that date uses them first, and a red clock marks any that would expire.", ["Carryover"], "rollover lose"],
  ["Plan with PTO I earn each payday", "In Accruals, pick how often you are paid and your first payday. Days planned before you have earned them are flagged.", ["Accruals"], "accrue paycheck"],
  ["Take part of a day", "Turn on Hours. Then right-click a workday and choose Hours.", ["Hours"], "half partial hourly"],
  ["Plan the year I start a job", "Choose Custom Range in Year and type your first day. Then turn on Prorate PTO in PTO Year.", ["Year", "PTO Year"], "prorate partial hire new"],
  ["Set up a 9/80 or a rotating shift", "Pick the pattern in Shifts. On a 9/80 or 2-2-3, the arrows beside Reset swap the two weeks. On the others, click your first day on.", ["Shifts"], "4/4 24/48 48/96 schedule"],
  ["Add a plant shutdown or a school break", "In Blackout, enter its dates. It counts as time off and costs no PTO.", ["Blackout"], "leave closure teacher"],
  ["Enter PTO that is already approved", "In Blackout, enter its dates and press PTO. The days come off your balance, and Auto Maxxer leaves them alone.", ["Blackout"], "pre-approved vacation booked"],
  ["Mark a day my company gives off", "Right-click the day on the calendar and choose Company Holiday.", ["Calendar"], "holiday floating"],
  ["Add my state’s holidays", "Type your state under Company Holidays. Clear it to take them out.", ["State"], "regional"],
  ["Hold back some PTO days", "Drag Days to Use to the number Auto Maxxer may place. The rest stay in Remaining.", ["Days to Use"], "save sick keep fewer"],
  ["Keep my breaks to certain months", "Drag the two ends of Timeframe. It holds three months or more.", ["Timeframe"], "summer season winter"],
  ["Compare two plans", "Copy to… puts this plan in another Cal. Change it there, then turn both Cals on.", ["Copy to…"], "scenario family spouse side"],
  ["Plan more than one year", "In Year, choose This Year + Next. Each year has its own row in PTO Balance.", ["Year"], "2028 two three"],
];
const TOPICS = ["The Idea", "Make a Plan", "Change It by Hand", "PTO Boost", "Planner Cards", "What Advanced Adds", "Send, Print, Save", "Start Over"];
const CSS = `
.hp{padding-bottom:16px!important} .hp .hs{position:relative;display:block;margin:10px 0 12px} .hp .hs input{box-sizing:border-box;width:100%;height:38px;padding:0 60px 0 34px;border:1px solid var(--muted);border-radius:6px;background:var(--surface);color:var(--ink);font:500 14px var(--f-body)} .hp .hs.on input{outline:2px solid var(--focus);outline-offset:1px}
.hp .hs svg{position:absolute;left:11px;top:12px;width:14px;height:14px;color:var(--muted)} .hp kbd{position:absolute;right:9px;top:8px;padding:2px 7px;border:1px solid var(--line);border-radius:4px;font:600 12px var(--f-data);color:var(--muted)}
.hp h4{margin:14px 0 4px;font-size:13px;font-weight:700;color:var(--muted)} .hp h4 small{font-weight:500}
.hp .q{border-top:1px solid var(--line)} .hp .q:last-of-type{border-bottom:1px solid var(--line)} .hp .q>b{display:flex;justify-content:space-between;align-items:center;min-height:32px;font-size:14px;font-weight:600} .hp .q mark{background:color-mix(in srgb,var(--sel) 30%,var(--surface));color:inherit;border-radius:2px}
.hp .q>b::after{content:"";flex:none;width:6px;height:6px;margin:0 5px 3px 10px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg)} .hp .q.o>b::after{transform:rotate(225deg);margin-bottom:-3px}
.hp .q p{margin:0 0 8px;font-size:14px;line-height:1.45} .hp .sm{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px} .menu .hp .sm button{flex:none;height:30px;padding:0 12px;border:1px solid var(--focus);border-radius:6px;color:var(--focus);font-size:13px;font-weight:600;align-items:center;justify-content:center}
.hp .hn{margin:10px 0 0;font-size:13px;color:var(--muted)}
.show{outline:3px solid var(--focus)!important;outline-offset:3px;border-radius:6px}`;
const draw = ([CSS, Q, TOPICS, o]) => {
  const s = document.createElement("style"), $ = id => document.getElementById(id), ph = matchMedia("(max-width: 700px)").matches; s.textContent = CSS; document.head.append(s);
  const w = t => ph ? t.replace(/Right-click/g, "Press and hold").replace(/right-click/g, "press and hold").replace(/click/g, "tap") : t;
  const m = document.createElement("button"); m.type = "button"; m.textContent = "Help"; m.style.background = "var(--pick)"; $("menu-rall").after($("menu-rall").nextElementSibling.cloneNode(), m);
  if (o.show) { document.querySelector(o.show).classList.add("show"); return; }
  $("menu-b").click(); const p = document.createElement("div"); p.className = "mpane pol hp"; const v = (o.find || "").toLowerCase(), hit = Q.filter(q => !v || (q[0] + q[1] + q[3]).toLowerCase().includes(v)), mk = t => v ? t.replace(new RegExp(v, "gi"), x => `<mark>${x}</mark>`) : t;
  const row = (q, open) => `<div class="q${open ? " o" : ""}"><b><span>${mk(q[0])}</span></b>${open ? `<p>${mk(w(q[1]))}</p><div class="sm">${q[2].map(b => `<button type="button">Show Me ${b}</button>`).join("")}</div>` : ""}</div>`;
  p.innerHTML = `<h3>Help</h3><label class="hs${v ? " on" : ""}"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m10.6 10.6 3.6 3.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><input type="text" placeholder="Search Help: fiscal, half day, approved…" value="${o.find || ""}">${ph ? "" : "<kbd>?</kbd>"}</label>`
    + `<h4>How Do I…?${v ? ` &nbsp;<small>${hit.length} of ${Q.length}</small>` : ""}</h4>` + hit.map((q, i) => row(q, v ? i === 0 : q[0] === o.open)).join("") + (v ? "" : `<h4>Topics</h4>` + TOPICS.map(t => `<div class="q"><b>${t}</b></div>`).join(""));
  $("menu").append(p); document.activeElement.blur(); if (o.tall) p.style.maxHeight = "none";
};
const black = [() => { document.getElementById("bof").querySelector("summary").click(); const r = [...document.querySelectorAll("#mand-list button")].find(b => b.textContent === "PTO"); r.id = "mk-pto"; }];
const SHOTS = [
  ["1-list", [], { h: 900 }, { open: "Use a PTO year that starts in July" }],
  ["2-search", [], { dark: true }, { find: "approved" }],
  ["3-show-me", black, { dark: true }, { show: "#mk-pto" }],
  ["4-phone-list", [], { w: 390 }, { open: "Use a PTO year that starts in July" }], ["4-phone-search", [], { w: 390 }, { find: "approved" }],
];
(async () => {
  fs.mkdirSync(out, { recursive: true }); const L = await launch();
  await pool(SHOTS.map(([n, st, v, o]) => async () => { const p = await L.show([n, "", st], { basic: false, ...v }); await p.evaluate(draw, [CSS, Q, TOPICS, o]); await p.waitForTimeout(200); await p.screenshot({ path: path.join(out, n + ".png") }); if (p.errors.length) console.log(n, p.errors); await p.context().close(); }));
  const b = await L.show(["j", "", []], { w: 820, h: 870 }), src = n => `data:image/png;base64,${fs.readFileSync(path.join(out, n + ".png")).toString("base64")}`;
  await b.setContent(`<body style="margin:0;padding:12px;background:#fff;display:flex;align-items:flex-start;gap:14px;width:796px;height:846px">${["4-phone-list", "4-phone-search"].map(n => `<img style="width:390px;border:1px solid #bbb" src="${src(n)}">`).join("")}`); await b.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: 820, height: 870 }, path: path.join(out, "4-phone.png") }); for (const n of ["list", "search"]) fs.unlinkSync(path.join(out, `4-phone-${n}.png`));
  await L.close();
})();
