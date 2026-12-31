// PTO-682, PTO-683: mockups of Auto Maxxer's strategy control and its one button, drawn in the real page with real plans. Nothing here is built.
//   node mockups/pto-682/mock.js <out folder>
"use strict";
const fs = require("fs"), path = require("path"), { chromium } = (() => { for (const t of ["playwright", "/opt/npm-tools/node_modules/playwright"]) try { return require(t); } catch (e) {} return require(path.join(require("child_process").execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright")); })();
const launch0 = chromium.launch.bind(chromium); chromium.launch = async o => { const b = await launch0(o), n = b.newContext.bind(b); b.newContext = c => n({ ...c, deviceScaleFactor: 2 }); return b; };   // twice the pixels, the same size
const { launch, pool } = require("../../tools/tests/ui-lib.js"), out = process.argv[2] || "out/pto-682";
const CSS = `
#p-amx, #p-amx .amxb { overflow: visible !important; } #p-amx { position: relative; }
#aureset, #auclr, #amx-b #au-strat, #au-th .thr:has(#au-s) { display: none !important; }
.k button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
.k svg { display: block; } .k .ar { display: grid; place-items: center; color: var(--ink); } .k .ar.x { color: var(--muted); opacity: .45; }
/* arrows: the box of the PTO Balance stepper, 1px --field */
.kA { display: flex; align-items: stretch; box-sizing: border-box; border: 1px solid var(--field); border-radius: var(--r); font-size: 12.5px; }
.kA .ar { width: 26px; flex: none; } .kA .nm { flex: 1; display: flex; align-items: center; justify-content: space-between; font-weight: 700; color: var(--ink); white-space: nowrap; }
.kA .nm i { font-style: normal; font-weight: 500; } body.basic .kA { height: 30px; } body.basic .kA .nm { justify-content: center; font-size: 13px; } body.basic .kA .nm i { display: none; }
body:not(.basic) .kA { height: var(--h, 22px); }
.kd { margin-top: 7px; font-size: 12px; line-height: 16px; color: var(--muted); text-align: center; } body:not(.basic) .kd { display: none; }
body.basic .kS { margin-top: 10px; } body:not(.basic) .kS { margin-top: 5px; } body:not(.basic) #au-th { margin-top: 5px; }
/* break shapes */
.kB { display: flex; align-items: center; } .kB .sh { flex: 1; display: grid; place-items: center; height: var(--h, 22px); } .kB .sh span { display: flex; gap: 2px; align-items: center; } .kB .sh u { height: 10px; border-radius: 2px; background: var(--muted); text-decoration: none; }
.kB .sh.on u { background: var(--streak); } .kB .nm { width: 74px; flex: none; font-size: 12.5px; font-weight: 700; color: var(--ink); }
body.basic .kB { flex-wrap: wrap; } body.basic .kB .sh { height: 30px; } body.basic .kB .nm { display: none; } body:not(.basic) .kB { padding-left: 0; }
.kd b { color: var(--ink); font-weight: 700; }
/* menu line */
.kC { display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; width: 100%; border: 1px solid var(--field) !important; border-radius: var(--r); font-size: 12.5px !important; font-weight: 700 !important; padding: 0 10px !important; color: var(--ink) !important; height: var(--h, 22px); } body.basic .kC { height: 30px; font-size: 13px !important; } .kC i { font-style: normal; font-weight: 500; } .kC span { display: flex; align-items: center; gap: 6px; } .kC { text-align: left; } body.basic .kC i { display: none; } body.basic .kC span { flex: 1; justify-content: space-between; }
/* the list, the look of the Year menu */
.km { position: fixed; z-index: 999; box-sizing: border-box; padding: 4px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); box-shadow: 0 8px 24px rgba(0,0,0,.35); font-size: 12.5px; } .km button { display: flex; justify-content: space-between; gap: 16px; width: 100%; height: 30px; align-items: center; padding: 0 6px; border-radius: 4px; white-space: nowrap; color: var(--ink); font-weight: 600; } .km button s { text-decoration: none; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; } .km button.on { background: var(--pick); font-weight: 700; } .km hr { border: 0; border-top: 1px solid var(--line); margin: 4px 0; }
/* the one control */
.kG { display: flex; align-items: center; justify-content: flex-end; font: 500 12px/1.3 var(--f-body); color: var(--ink); height: 24px; margin: -3px 0; }
.kG .go { height: 24px; padding: 0 10px; border-radius: var(--r); background: var(--ink); color: var(--surface); font-weight: 700; } .kG .tx { color: var(--muted); }
.kG .st { display: flex; align-items: stretch; height: 24px; box-sizing: border-box; border: 1px solid var(--field); border-radius: var(--r); } .kG .st .ar { width: 22px; } .kG .st .nm { min-width: 42px; padding-top: 1px; font-weight: 700; text-align: center; white-space: nowrap; }
.kG .mn { padding-top: 1px !important; display: flex; align-items: center; gap: 5px; height: 24px; padding: 0 8px; box-sizing: border-box; border: 1px solid var(--field) !important; border-radius: var(--r); font-weight: 700; }
@media (pointer: coarse) { .kG, .kG .go, .kG .st, .kG .mn { height: 28px; } .kG .st .ar { width: 30px; } body:not(.basic) .kS { --h: 26px; } }
`;
// Runs in the page: o = { s: "A"|"B"|"C", g: "go"|"plan"|"click"|"menu", v: which plan, k: strategy, open: "s"|"g"|null, prev: a strategy whose shape is pointed at }
function draw(o) {
  const L = '<svg width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 1.5 1.8 6 6 10.5"/></svg>', R = L.replace("M6 1.5 1.8 6 6 10.5", "M2 1.5 6.2 6 2 10.5"), D = '<svg width="10" height="7" viewBox="0 0 10 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1.2 1.3 5 5.2 8.8 1.3"/></svg>';
  const K = [["long", "Weekends", "Breaks of 3 to 6 days off"], ["week", "Weeks", "Breaks of 7 to 11 days off first"], ["bal", "Balanced", "Weeks and long weekends"], ["two", "2 Weeks", "Breaks of 12 to 16 days off first"], ["ext", "Extended", "Breaks of 17 or more days off first"]];
  const off = () => segments().reduce((a, x) => a + x.b - x.a + 1, 0), res = {};
  for (const [k] of K) { autoGo(k); res[k] = off(); autoOff(); }
  AUTOSEEN.l.length = 0; const vs = [];
  const k = o.k || "bal", at = K.findIndex(x => x[0] === k), name = K[at][1];
  for (let i = 0; i < (o.g === "go" ? 0 : o.v || 1); i++) { i ? document.getElementById("aureset").click() : autoGo(k); vs.push(off()); }
  if (o.g === "go") { S.auto.s = k; renderAuto(); }
  document.body.insertAdjacentHTML("beforeend", "<style>" + o.css + "</style>");
  const box = document.getElementById("p-amx"), basic = document.body.classList.contains("basic"), w = document.createElement("div"); w.className = "k kS";
  const list = K.map(([q, n]) => `<button class="${q === k ? "on" : ""}">${n}<s>${res[q]} days off</s></button>`).join("");
  const shape = { long: [3, 3, 3, 3], week: [10, 10], bal: [10, 3, 3], two: [16, 4], ext: [24] };
  if (o.s === "A") w.innerHTML = `<div class="kA"><button class="ar ${at ? "" : "x"}">${L}</button><button class="nm"><i>Strategy</i><span>${name}</span></button><button class="ar ${at < 4 ? "" : "x"}">${R}</button></div><div class="kd">${K[at][2]}</div>`;
  if (o.s === "B") w.innerHTML = `<div class="kB"><span class="nm">${name}</span>${K.map(([q]) => `<button class="sh ${q === k ? "on" : ""}"><span>${shape[q].map(n => `<u style="width:${n}px"></u>`).join("")}</span></button>`).join("")}</div><div class="kd"><b>${name}</b><br>${K[at][2]}</div>`;
  if (o.s === "C") w.innerHTML = `<button class="kC"><i>Strategy</i><span>${name} ${D}</span></button><div class="kd">${K[at][2]}</div>`;
  const b = document.getElementById("amx-b"); if (basic) b.prepend(w); else document.getElementById("au-th").prepend(w); if (!basic) w.style.marginTop = 0;
  const g = document.createElement("span"); g.className = "k kG"; const n = vs.length;
  g.innerHTML = o.g === "go" ? '<button class="go">Generate</button>' : o.g === "click" ? '<button class="tx">Reset</button>' : o.g === "menu" ? `<button class="mn">Plan ${n} ${D}</button>` : `<span class="st"><button class="ar ${n > 1 ? "" : "x"}">${L}</button><button class="nm">Plan ${n}</button><button class="ar">${R}</button></span>`;
  document.getElementById("aureset").parentNode.append(g);
  document.querySelector(".main")?.scrollTo(0, 0); box.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" });
  if (o.open) { const m = document.createElement("div"), bx = box.getBoundingClientRect(); m.className = "k km"; const a = (o.open === "s" ? w.firstElementChild : g.firstElementChild).getBoundingClientRect();
    m.style.top = a.bottom + 4 + "px"; if (o.open === "s") { m.style.left = a.left + "px"; m.style.width = a.width + "px"; m.innerHTML = list; } else { m.style.left = a.right - 184 + "px"; m.style.width = "184px";
      m.innerHTML = `<button>Another Plan</button><hr>` + vs.map((d, i) => `<button class="${i === n - 1 ? "on" : ""}">Plan ${i + 1}<s>${d} days off</s></button>`).join("") + `<hr><button>Reset</button>`; } document.body.append(m); }
}
const A = { s: "A", g: "plan", v: 2 };
const SHOTS = { "A-rest": A, "A-go": { s: "A", g: "go" }, "A-p1": { ...A, v: 1 }, "A-list": { ...A, open: "s" }, "A-plans": { ...A, v: 3, open: "g" }, "A-ext": { ...A, v: 1, k: "ext" }, "B-rest": { ...A, s: "B" }, "B-ext": { ...A, s: "B", v: 1, k: "long" }, "C-rest": { ...A, s: "C" }, "C-list": { ...A, s: "C", open: "s" }, "G1-on": { s: "A", g: "click" }, "G3-on": { s: "A", g: "menu", v: 2 }, "G3-list": { s: "A", g: "menu", v: 3, open: "g" } };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const L = await launch(), only = process.argv[3]?.split(",");
  const take = async (n, o, w, basic, full) => { const p = await L.show([n, "*", []], { w, dark: true, basic }); await p.evaluate(([f, o]) => (0, eval)("(" + f + ")")(o), [draw.toString(), { ...o, css: CSS }]); await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const q = s => document.querySelector(s)?.getBoundingClientRect(), b = q("#p-amx"), m = q(".km"), bad = [...document.querySelectorAll(".k, .k *")].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth).map(e => e.className), t = q("#h-amx"), g = q(".kG"); return { x: b.x, y: b.y, w: b.width, h: Math.max(b.bottom, m ? m.bottom + 8 : 0) - b.y, bh: b.height, gap: Math.round([...document.querySelectorAll(".kG > *")][0].getBoundingClientRect().x - t.right), bad }; });
    console.log(n, w, basic ? "basic" : "advanced", "box", Math.round(r.w), Math.round(r.bh), "title gap", r.gap, r.bad.join() || "");
    await p.screenshot({ path: path.join(out, `${n}-${basic ? "basic" : "adv"}-${w}${full ? "-full" : ""}.png`), ...(full ? {} : { clip: { x: r.x, y: r.y, width: r.w, height: r.h } }) }); await p.context().close(); };
  const J = [], add = (...a) => J.push(() => take(...a));
  for (const [n, o] of Object.entries(SHOTS)) if (!only || only.includes(n)) for (const b of [true, false]) { add(n, o, 1440, b); if (/^[ABC]-(rest|list|plans)/.test(n)) { add(n, o, 1200, b); add(n, o, 390, b); } }
  if (!only) { add("A-rest", A, 1440, true, true); add("A-rest", A, 1440, false, true); add("A-rest", A, 390, true, true); add("A-list", SHOTS["A-list"], 390, false, true); }
  await pool(J, 6);
  await L.close();
})();
