// PTO-740: the Planner's card without the strip of days that the calendar shows too, three ways. Draws on the real page. Usage: node mockups/pto-740/build.js <out folder> [pages|sheet|check]
"use strict";
const path = require("path"), fs = require("fs"), { launch } = require("../../tools/tests/ui-lib.js"), O = process.argv[2], ONLY = process.argv[3] || "";
const CSS = `
.mk .bkb { align-items: stretch; } .mk-c { margin: 0 4px; display: flex; gap: 2px; min-width: 0; }
.mkA .bkb { grid-template-columns: 105px minmax(0, 1fr) 105px; } .mkA .bkb .pips { --w: 30px; --n: 8px; --lap: 5px; }
.mkA .mk-c > *, .mkA .mk-c > button { flex: 1 1 0; min-width: 0; height: 42px; box-sizing: border-box; display: grid; align-content: center; justify-items: center; border: 0; border-radius: 5px; font: 700 14px/17px var(--f-body); font-variant-numeric: tabular-nums; }
.mkA .mk-c small { font: 500 11px/13px var(--f-body); } .mkA .mk-c .two { font-size: 13px; }
.mk-h { background: var(--c-legal); color: var(--legal-ink); } .mk-p { background: var(--pto); color: var(--pto-ink); }
.mk-r { background: var(--surface); color: var(--ink); border: 2px solid var(--c-personal) !important; } .mk-u { font: 700 11px/13px var(--f-body); color: var(--c-personal); }
.mkB .mk-c { height: 32px; align-items: center; justify-content: space-between; padding: 0 4px; font: 600 13px/18px var(--f-body); color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mkB .mk-c i { flex: 1; height: 1px; margin: 0 8px; background: var(--field); } .mkB .mk-c.one { justify-content: center; gap: 10px; }
.mk-b { border: 2px solid var(--c-personal); border-radius: 5px; background: var(--surface); padding: 3px 8px; white-space: nowrap; font: 700 12px/16px var(--f-body); color: var(--c-personal); }
.mkC { display: grid; grid-template-columns: 64px minmax(0, 1fr) 64px; align-items: stretch; padding: 6px !important; background: color-mix(in srgb, var(--band) 34%, var(--surface)) !important; border-color: var(--band) !important; column-gap: 8px; } .mkC > * { margin: 0 !important; } .mkC .pips { --w: 19px; --n: 6px; --lap: 4px; } .mkC .pips:first-child { justify-content: flex-end; }
.mkC .bkw { background: none; padding: 0; display: grid; grid-template-columns: auto auto 1fr auto; gap: 0 12px; min-height: 42px; } .mkC .bkw > .ttl { grid-column: 1 / 4; grid-row: 1; min-height: 22px; } .mkC .bkw > .pen { display: none; } .mkC .bkw > .bkr { grid-column: 4; grid-row: 1 / 3; align-self: center; margin: 0 -4px 0 0; } .mkC .bkw > .bkn, .mkC .bkw > .bkc, .mkC .bkw > .bks { grid-row: 2; margin: 0 !important; line-height: 18px; } .mkC .bkw > .mk-b { grid-column: 3; grid-row: 1 / 3; justify-self: end; align-self: center; }`;
// What a card becomes. o: A, B or C; run in the page
const DRAW = o => { const WD = i => DAYNAMES[dateOf(i).getDay()].slice(0, 3), md = i => monDay(i), E = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  const one = c => { const a = +c.dataset.a, b = +c.dataset.b, D = range(a, b), open = c.dataset.open ? +c.dataset.open : null, L = c.querySelector(".bkb > .pips:first-child"), R = c.querySelector(".bkb > .pips:last-child"); c.classList.add("mk", "mk" + o);
    if (o === "C") { const w = c.querySelector(".bkw"); c.querySelector(".bkb").remove(); c.replaceChildren(L, w, R); if (open !== null) { const u = E("button", "mk-b", "Use PTO"); w.insertBefore(u, w.querySelector(".bkr")); w.querySelector(".bkc").remove(); w.querySelector(".bkn").textContent = md(open); } return; }
    const m = E("div", "mk-c"); c.querySelector(".bkd").replaceWith(m);
    if (o === "B") { if (open !== null) { m.classList.add("one"); m.innerHTML = `<span>${WD(open)}, ${md(open)}</span><button class="mk-b">Use PTO</button>`; } else if (a === b) m.classList.add("one"), m.innerHTML = `<span>${WD(a)}, ${md(a)}</span>`; else m.innerHTML = `<span>${WD(a)}, ${md(a)}</span><i></i><span>${WD(b)}, ${md(b)}</span>`; return; }
    if (open !== null) return void (m.innerHTML = `<button class="mk-r"><span>${WD(open)}, ${md(open)}</span><span class="mk-u">Use PTO</span></button>`);
    let h = D.filter(i => holAt(i)); const k = h.length ? "mk-h" : "mk-p"; if (!h.length) h = [D.find(i => remAny(i) && PTO.has(i)) ?? D.find(i => PTO.has(i)) ?? a];
    for (const i of h) m.append(E("div", k, h.length > 1 ? `<small>${WD(i)}</small><span class="two">${md(i)}</span>` : `<span>${WD(i)}, ${md(i)}</span>`)); };
  document.querySelectorAll(".sugs .bk:not(.slim)").forEach(one); };
// A Reminder's line opened as a card of its own, the holiday's card as it was. Arrows: the joined card's on the free side, none on the holiday's
const OPEN = d => { const t = T.day(d), line = document.querySelector(`.sugs .slim.rem[data-a="${t}"]`); line.click(); const pk = [...document.querySelectorAll(".sugs .bk:not(.slim)")].find(c => +c.dataset.a <= t && +c.dataset.b >= t), joined = range(+pk.dataset.a, +pk.dataset.b).some(holAt), c = pk.cloneNode(true); peekShut();
  const l = document.querySelector(`.sugs .slim.rem[data-a="${t}"]`), nm = l.querySelector(".ttl").textContent; c.className = "bk rem hasrem"; c.dataset.a = c.dataset.b = t; c.dataset.open = t; c.querySelector(".ttl span").textContent = nm; c.querySelectorAll(".ttl i").forEach(e => e.remove()); c.querySelector(".bkn").textContent = ""; c.querySelector(".bkc").textContent = "No PTO"; c.querySelector(".bks .l").textContent = "Your Reminder"; c.querySelector(".bks .s").textContent = "Reminder";
  if (joined) c.querySelectorAll(".pips:last-child .pip").forEach(p => { p.className = "pip none"; }); l.replaceWith(c); selDay = t; HLB = [t, t]; refreshYear(); };
const OPTS = ["today", "A", "B", "C"];
(async () => { const L = await launch(), jobs = [];
  const start = async ({ w = 1440, h = 1000, off, strat = 1, hol = "Bank" } = {}) => { const p = await L.show(["t", "*", []], { dark: true, w, h }); await p.addStyleTag({ content: CSS }); await p.locator("#hpkg label", { hasText: hol }).click(); if (off) await p.evaluate(o => T.weekOff(o), off);
    await p.evaluate(() => T.remind(T.day("05/24/2027"), "Birthday")); if (strat !== null) await p.locator("#au-strat button").nth(strat).click(); await p.waitForTimeout(300);
    await p.evaluate(() => { S.bal[2027].grant = 16; ptoChanged(); document.documentElement.removeAttribute("data-glow"); }); await p.waitForTimeout(200); return p; };   // days left, so that the arrows on offer have their color
  const done = async p => { await p.mouse.move(2, 2); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(150); if (p.errors.length) console.log(p.errors); };
  const card = async (p, d) => (await p.evaluateHandle(d => { const t = T.day(d); return [...document.querySelectorAll(".sugs .bk")].find(c => c.offsetParent && +c.dataset.a <= t && +c.dataset.b >= t); }, d)).asElement();
  const shot = async (p, d, f) => (await card(p, d)).screenshot({ path: path.join(O, f + ".png") });
  const scroll = (p, d, top) => p.evaluate(([d, top]) => { const t = T.day(d), c = [...document.querySelectorAll(".sugs .bk")].find(c => +c.dataset.a <= t && +c.dataset.b >= t), s = document.getElementById("sugscroll"); s.scrollTop += c.getBoundingClientRect().top - s.getBoundingClientRect().top - 2; const m = document.querySelector(".main"); m.scrollTop += CELLS.get(T.day(top)).getBoundingClientRect().top - m.getBoundingClientRect().top - 75; }, [d, top]);
  for (const o of OPTS) {
    if (!ONLY || ONLY === "pages") jobs.push(async () => { const p = await start({ h: 980 });
      if (o === "today") { await p.evaluate(() => document.querySelector(`.sugs .slim.rem[data-a="${T.day("12/24/2027")}"]`).click()); await p.waitForTimeout(600); } else { await p.evaluate(OPEN, "12/24/2027"); await p.evaluate(DRAW, o); }
      await done(p); await scroll(p, "10/11/2027", "11/01/2027"); await p.waitForTimeout(200); await p.screenshot({ path: path.join(O, `page-${o}.png`) }); });
    if (!ONLY || ONLY === "sheet") jobs.push(async () => { const p = await start(), dr = () => o === "today" ? null : p.evaluate(DRAW, o);
      // closed line first, then opened
      await shot(p, "05/24/2027", `${o}-closed`);
      if (o === "today") { for (const [d, f] of [["05/24/2027", "open"], ["12/24/2027", "near"]]) { await p.evaluate(d => document.querySelector(`.sugs .slim.rem[data-a="${T.day(d)}"]`).click(), d); await p.waitForTimeout(500); await done(p); await shot(p, d, `${o}-${f}`); await p.locator("#h-sched").click(); await p.waitForTimeout(150); } }
      else { const b = await start(); await b.evaluate(OPEN, "05/24/2027"); await b.evaluate(DRAW, o); await done(b); await shot(b, "05/24/2027", `${o}-open`); await p.evaluate(OPEN, "12/24/2027"); await p.evaluate(DRAW, o); await done(p); await shot(p, "12/24/2027", `${o}-near`); await shot(p, "12/25/2027", `${o}-near2`); }
      await done(p); await shot(p, "10/11/2027", `${o}-hol`); await shot(p, "11/26/2027", `${o}-auto`); await shot(p, "11/11/2027", `${o}-long`);
      const q = await start(); await q.evaluate(() => { T.click(T.day("12/24/2027")); }); await q.waitForTimeout(200); if (o !== "today") await q.evaluate(DRAW, o); await done(q); await shot(q, "12/24/2027", `${o}-joined`); });
    if (ONLY === "check") jobs.push(async () => { for (const [k, c] of [["tuewed", { off: ["Tuesday", "Wednesday"] }], ["none", { off: ["Sunday"], strat: 4 }], ["ext", { strat: 4, hol: "Federal" }], ["phone", { w: 390 }]]) { const p = await start({ h: 1300, ...c }); if (o !== "today") await p.evaluate(DRAW, o); if (k === "phone") await p.evaluate(() => goPane("max", true)); await p.waitForTimeout(500); await done(p); await p.screenshot({ path: path.join(O, `check-${k}-${o}.png`) }); } }); }
  for (const j of jobs) await j();
  if (!ONLY || ONLY === "sheet") { const S = await L.show(["t", "*", []], { dark: true, w: 1800, h: 900 }), im = f => fs.existsSync(path.join(O, f + ".png")) ? `<img style="width:384px;display:block" src="data:image/png;base64,${fs.readFileSync(path.join(O, f + ".png")).toString("base64")}">` : "";
    const C = [["today", "Today", "v2.2.60"], ["A", "A. Anchor day", "Close to the card before v2.1.56"], ["B", "B. Dates", "First and last day, each beside its arrows"], ["C", "C. One piece", "Arrows at the sides, no second row"]];
    const R = [["hol", "Holiday, no PTO"], ["auto", "Auto Maxxer, 1 PTO day"], ["long", "Long break, 4 PTO days"], ["joined", "Holiday with a Reminder, PTO taken"], ["closed", "Reminder, closed"], ["open", "Reminder on its own, opened"], ["near", "Reminder beside a holiday, opened"]];
    await S.evaluate(h => { document.body.innerHTML = h; document.body.style.cssText = "margin:0;width:1800px;background:var(--bg);color:var(--ink);height:auto;overflow:visible;display:block"; document.documentElement.style.cssText += ";height:auto;overflow:visible"; },
      `<div id="sh" style="display:grid;grid-template-columns:150px repeat(4,384px);gap:20px 22px;padding:22px;align-items:start;width:max-content;font:500 14px/19px var(--f-body)"><span></span>${C.map(([, t, s]) => `<div><b style="font-size:19px;line-height:26px">${t}</b><br>${s}</div>`).join("")}${R.map(([k, t]) => `<b>${t}</b>${C.map(([o]) => `<div style="display:grid;gap:15px">${im(`${o}-${k}`)}${k === "near" ? im(`${o}-near2`) : ""}</div>`).join("")}`).join("")}</div>`);
    await S.waitForTimeout(200); await S.locator("#sh").screenshot({ path: path.join(O, "cards-side-by-side-dark.png") }); }
  await L.close(); })();
