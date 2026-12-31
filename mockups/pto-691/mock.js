// Mockups of the suggestions of the Unslop and Impeccable reviews of v2.2.35, drawn on the real page, dark mode only. Nothing here is built.
//   node mockups/pto-691/mock.js <out folder>
"use strict";
const fs = require("fs"), path = require("path"), { STATES, launch } = require("../../tools/tests/ui-lib.js"), pw = require("../../tools/tests/page-lib.js").findPlaywright(), out = process.argv[2] || "out/pto-691";
const l0 = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async o => { const b = await l0(o), n = b.newContext.bind(b); b.newContext = c => n({ ...c, deviceScaleFactor: 2 }); return b; };   // twice the pixels
// 1 whole words in a day, on three lines where the day has room; 2 small marks readable; 3 event names quieter than holidays; 4 one 12px gap; 5 links start at the left; 6 no ring on January 1 at load (in the page function)
const SAFE = `
body.xp .lbl .ln { overflow-wrap: normal !important; hyphens: manual !important; }
body.xp.basic .day:not(.empty-day) { padding-inline: 3px 1px !important; } body.xp.basic .day .lbl .ln { letter-spacing: -.35px !important; }
.day.pto::after { font: 700 10px/1 var(--f-body) !important; letter-spacing: 0 !important; opacity: 1 !important; }
.day .pchip { font: 600 10.5px/13px var(--f-body) !important; font-variant-numeric: tabular-nums !important; } .day .pchip * { font: inherit !important; }
body.xp.basic .day:not(.str, .pay) .lbl .ln { -webkit-line-clamp: 3 !important; } body.xp.basic .day.ctx .lbl .ln { -webkit-line-clamp: 2 !important; }
.day .mon { font: 600 9px/1 var(--f-body) !important; letter-spacing: 0 !important; }
.month h3 .mm { font: 500 12px/1 var(--f-body) !important; letter-spacing: 0 !important; }
body.xp .day:not(.legal, .pto, .str, .ctx) .lbl .ln { color: var(--muted) !important; }
body .desk { margin-top: 12px !important; } body.optrow .desk { row-gap: 12px !important; } body.optrow :is(.left, .center) { row-gap: 12px !important; } body.basic .main { margin-top: -3px !important; }
#p-legal .lfold > .divlab, #p-legal #legal summary { justify-content: flex-start !important; text-align: left !important; }
`;
// 7 a line under PTO Boost's figure; 8 a quieter Legend button. Each changes something Lief decided (PTO-614, PTO-084)
const ASK = `
#sumpd { display: flex !important; flex-direction: column; align-items: center; justify-content: center; } #sumpd .n { font-size: 32px !important; line-height: 34px !important; } #sumpd .cap { font: 500 12px/16px var(--f-body); color: var(--muted); }
.keyfab .cmpb { background: var(--surface) !important; color: var(--ink) !important; border-color: var(--field) !important; }
`;
function draw({ css, ask, ring }) {
  document.head.insertAdjacentHTML("beforeend", "<style>" + css + "</style>");
  if (ring) [...document.querySelectorAll(".center *")].filter(e => !e.children.length && !e.closest("#year") && /^Fri, Jan 1$|^New Year.s$/.test(e.textContent.trim())).forEach(e => { e.parentElement.style.visibility = "hidden"; });
  if (ring) document.querySelectorAll("#year .day.sel").forEach(e => e.classList.remove("sel"));
  if (ask) { const m = /: (\d+ days off for \d+ PTO days)/.exec(document.querySelector("#p-calc .pht").dataset.tip); if (m) document.getElementById("sumpd").insertAdjacentHTML("beforeend", `<span class="cap">${m[1]}</span>`); }
  // 1: a word wider than the day breaks at a syllable, with its hyphen
  const HY = { "Thanksgiving": "Thanks-giving", "Independence": "Independ-ence", "Administrative": "Adminis-trative", "Remembrance": "Remem-brance", "Grandparents": "Grand-parents", "Indigenous": "Indige-nous", "Wednesday": "Wednes-day", "(Inglewood": "(Ingle-wood" };
  if (document.body.classList.contains("basic")) document.querySelectorAll("#year .day .lbl .ln").forEach(e => { for (const k in HY) if (e.textContent.includes(k)) e.textContent = e.textContent.replace(k, HY[k].replace("-", "\u00ad")); });
  // 4: measured, then set: every gap between two boxes is 12px
  const st = [...document.querySelectorAll(".strip")][0], r = e => e.getBoundingClientRect(), g = {};
  const y = document.getElementById("year"); g.year = getComputedStyle(y).gap; y.style.gap = "12px";
  return { g, sel: document.querySelectorAll("#year .day.sel").length, strip: r(st).bottom, tabs: [r(document.getElementById("ltabs")).top, r(document.getElementById("ltabs")).bottom], cards: r(document.querySelector("#sugscroll")).top, month: r(document.querySelector("#year .month")).top };
}
(async () => {
  fs.mkdirSync(out, { recursive: true }); const L = await launch();
  await Promise.all(["planned", "empty"].flatMap(s => [true, false].flatMap(basic => ["now", "safe", "all"].map(async k => {
    const p = await L.show(STATES.find(x => x[0] === s), { w: 1440, dark: true, basic }), n = `${s}-${basic ? "basic" : "advanced"}-${k}`;
    if (k !== "now") console.log(n, JSON.stringify(await p.evaluate(([f, o]) => (0, eval)("(" + f + ")")(o), [draw.toString(), { css: SAFE + (k === "all" ? ASK : ""), ask: k === "all", ring: s === "empty" }])));
    await p.waitForTimeout(200);
    if (k !== "now") { const cut = await p.evaluate(() => [...document.querySelectorAll("#year .day .lbl .ln")].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 0.5).map(e => e.textContent + " " + e.scrollWidth + ">" + e.clientWidth)); console.log(n, "too wide:", [...new Set(cut)].join("; ")); }
    await p.screenshot({ path: path.join(out, n + ".png") }); await p.context().close();
  })))); await L.close();
})();
