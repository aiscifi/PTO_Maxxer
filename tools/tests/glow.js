// PTO-721: the first visit's glow, by real clicks: which box glows after each. Usage: node tools/tests/glow.js (about 15 seconds; run by hand when the settings row or the glow changes).
"use strict";
const { launch, pool } = require("./ui-lib.js");
const AV = '.mgrp:not(.gone) [id^="mcg"]', typed = { fill: [`${AV} input`, "15"] }, plus = `${AV} .up`, day = "#year .day >> nth=40", wk = "#week button >> nth=5", bank = "#hpkg label >> nth=1", shape = '#au-strat [data-k="week"]', boost = "#sumpd";
// [name, mode, width, the boxes expected to glow, from the opening on (* while Available has its yellow outline), the steps]
const RUNS = [
  ["the order", "basic", 1440, "days* week hpkg strat boost -", [typed, wk, bank, shape, boost]],
  ["the order in Advanced", "adv", 1440, "days* week hpkg strat boost -", [plus, wk, bank, shape, boost]],
  ["the order on a phone", "basic", 390, "days* week hpkg strat boost -", [typed, wk, bank, shape, boost]],
  ["the calendar's zoom ends it, and is no input", "adv", 1440, "days* -*", ["#cz-out"]],
  ["a day ends it", "basic", 1440, "days* week - -", [typed, day, shape]],
  ["a right-click on a day ends it, and is no input", "basic", 1440, "days* -*", [{ right: day }]],
  ["Enter on a day ends it, an arrow does not", "basic", 1440, "days* days* -", [{ key: [day, "ArrowRight"] }, { key: [day, "Enter"] }]],
  ["PTO Boost keeps it through a day", "basic", 1440, "days* boost boost -", [shape, day, boost]],
  ["a later box moves it on, an earlier one not back", "basic", 1440, "days* strat strat", [bank, typed]],
  ["a title, a tab and the focus alone do nothing", "adv", 1440, "days* days* days* days*", ["#h-sched", '#ltabs [data-t="events"]', `${AV} input`]],
  ["a visit with plans kept has none", "basic", 1440, "days* days* week -", [{ reload: 1 }, typed, { reload: 1 }]],
  ["a card outside the boxes moves it on from Available", "adv", 1440, "days* week", [".bk:not(.auto) .pip:not(.dim):not(.none) >> nth=0"]],
  ["a link with a plan has none", "basic", 1440, "days* - -", [{ hash: "#p=x" }, { reload: 1 }]],
];
(async () => {
  const L = await launch(), bad = [];
  await pool(RUNS.map(([name, mode, w, want, steps]) => async () => { const p = await L.show([name, "*", []], { w, mode }), got = [], see = async () => got.push(await p.evaluate(() => (document.documentElement.dataset.glow || "-") + ("cue" in document.documentElement.dataset ? "*" : "")));
    try { await see(); for (const s of steps) {
      if (typeof s === "string") await p.locator(s).first().click(); else if (s.fill) await p.locator(s.fill[0]).first().fill(s.fill[1]); else if (s.right) await p.locator(s.right).first().click({ button: "right" });
      else if (s.key) { await p.locator(s.key[0]).first().focus(); await p.keyboard.press(s.key[1]); } else if (s.hash) await p.evaluate(h => { location.hash = h; }, s.hash);
      else { if (/#p=/.test(p.url()) === false && steps[0].hash) await p.goto("about:blank").then(() => p.goto("http://pto.test/#p=x")); else await p.reload(); await p.waitForFunction(() => typeof SUGS !== "undefined" && SCN_DEFAULT !== ""); }
      await p.waitForTimeout(150); await see(); } } catch (e) { bad.push(`${name}: ${e.message.split("\n")[0]}`); }
    if (got.join(" ") !== want) bad.push(`${name}: ${got.join(" ")}, not ${want}`); bad.push(...p.errors); await p.context().close(); }));
  // On a phone the row slides to the next box 1.5 seconds after the last press or digit; not while a submenu is open, nor once a finger has moved the row
  const near = (p, id) => p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }, id);
  const slide = async (name, steps, id, want) => { const p = await L.show([name, "*", []], { w: 390, mode: "adv" }); try { for (const s of steps) typeof s === "number" ? await p.waitForTimeout(s) : typeof s === "function" ? await p.evaluate(s) : s.fill ? await p.locator(s.fill[0]).first().fill(s.fill[1]) : await p.locator(s).first().click();
    if (await near(p, id) !== want) bad.push(`${name}: ${id} ${want ? "is not" : "is"} in view`); } catch (e) { bad.push(`${name}: ${e.message.split("\n")[0]}`); } await p.context().close(); };
  await Promise.all([slide("a phone: not at once", [typed, 900], "p-sched", false), slide("a phone: after the pause", [typed, 1900], "p-sched", true), slide("a phone: a later digit puts it off", [typed, 1000, { fill: [`${AV} input`, "16"] }, 1000], "p-sched", false),
    slide("a phone: to PTO Boost", [shape, 1900], "p-calc", true), slide("a phone: not with Shifts open", ["#oshift > summary", "#sp-44", 1900], "p-legal", false), slide("a phone: not after a finger moved the row", [typed, () => document.getElementById("strip").dispatchEvent(new Event("touchmove")), 1900], "p-sched", false),
    slide("a phone: not after a dot", [typed, '#sdots button >> nth=3', 1900], "p-sched", false)]);
  await L.close(); if (bad.length) { console.error(`glow test: ${bad.length} FAILED\n  - ` + bad.join("\n  - ")); process.exit(1); } console.log(`glow test: ${RUNS.length + 7} runs pass`);
})();
