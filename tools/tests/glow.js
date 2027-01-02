// PTO-721: the first visit's glow, by real clicks: which box glows after each. Usage: node tools/tests/glow.js (about 20 seconds; run by hand when the settings row or the glow changes).
"use strict";
const { launch, pool } = require("./ui-lib.js");
const AV = '.mgrp:not(.gone) [id^="mcg"]', typed = { fill: [`${AV} input`, "15"] }, plus = `${AV} .up`, day = "#year .day >> nth=40", wk = "#week button >> nth=5", bank = "#hpkg label >> nth=1", shape = '#au-strat [data-k="week"]', boost = "#sumpd";
// [name, mode, width, the boxes expected to glow, from the opening on, the steps]
const field = `${AV} input`, off = "#h-calc";   // off: PTO Boost's title, bare ground outside every control
const W = { wait: 2300 };   // longer than GLOWT
const RUNS = [   // Lief, 01/02/2027: it guides. A second and a half after a control was last used the next one glows; nothing outside the boxes moves or ends it
  ["used, then left alone: on to the next", "basic", 1440, "days days week week hpkg hpkg strat strat boost boost -", [plus, W, wk, W, bank, W, shape, W, W, boost]],
  ["the same in Advanced", "adv", 1440, "days days week week hpkg hpkg strat strat boost -", [plus, W, wk, W, bank, W, shape, W, boost]],
  ["the same on a phone", "basic", 390, "days days week week hpkg hpkg strat strat boost -", [plus, W, wk, W, bank, W, shape, W, boost]],
  ["in use it stays", "basic", 1440, "days days days days days week", [plus, { wait: 900 }, plus, { wait: 900 }, W]],
  ["presses outside the boxes do nothing", "adv", 1440, "days days days days days days days", [off, "#h-days", "#cz-out", "#cz-in", day, W]],
  ["a press outside does not hurry it", "basic", 1440, "days days days week", [plus, day, W]],
  ["a right-click and a key on the calendar do nothing", "basic", 1440, "days days days", [{ right: day }, { key: [day, "Enter"] }]],
  ["a later box takes it there, an earlier one does not bring it back", "basic", 1440, "days hpkg strat strat strat", [bank, plus, wk, W]],
  ["another box ends the pause", "basic", 1440, "days days week", [plus, wk]],
  ["the field holds it until something is typed", "basic", 1440, "days days days days week", [field, W, typed, W]],
  // Lief, 01/02/2027: a click that changes no setting neither moves nor ends it; Advanced and Compare end it
  ["the field looked at and left", "basic", 1440, "days days days days", [field, off, W]],
  ["a submenu opened and closed", "adv", 1440, "days days days days days", ["#accf > summary", W, "#accf > summary", W]],
  ["a submenu open after a change holds it", "adv", 1440, "days days days days days week", [plus, "#accf > summary", W, "#accf > summary", W]],
  ["the 2027 Holidays list", "basic", 1440, "days days days days", ["#legal summary", W, "#legal summary"]],
  ["a day of the 2027 Holidays list is a change", "basic", 1440, "days days hpkg", ["#legal summary", "#legal label:not(.before) >> nth=3"]],
  ["light and dark, Help, Share, the country", "basic", 1440, "days days days days days days days days", ["#theme", "#hs-b", { key: ["body", "Escape"] }, "#ctry", { key: ["#ctry", "Escape"] }, "#share-b", W]],
  ["the menu, in the middle of the way", "basic", 1440, "days days week week week", [plus, W, "#menu-b", W]],
  ["a day's text opened", "basic", 1440, "days days days days", [{ hover: day }, ".tmore", W]],
  ["Advanced ends it", "basic", 1440, "days -", ["#md-a"]],
  ["Compare ends it", "basic", 1440, "days -", ["#md-c"]],
  ["Basic, already on, does not", "basic", 1440, "days days", ["#md-b"]],
  ["with no plan it waits at Auto Maxxer; a plan from the calendar moves it on", "basic", 1440, "days hpkg strat strat strat boost", [bank, W, W, day, W]],
  ["a plan already there: Auto Maxxer, then PTO Boost", "basic", 1440, "days days hpkg strat boost", [day, bank, W, W]],
  ["the plan gone again: back to Auto Maxxer", "basic", 1440, "days strat boost strat", [shape, W, { js: () => scnClear() }]],
  ["PTO Boost pressed early ends it", "basic", 1440, "days strat -", [shape, boost]],
  ["a visit with plans kept has none", "basic", 1440, "days days -", [typed, { reload: 1 }]],
  ["a link with a plan has none", "basic", 1440, "days - -", [{ hash: "#p=x" }, { reload: 1 }]],
];
(async () => {
  const L = await launch(), bad = [];
  await pool(RUNS.map(([name, mode, w, want, steps]) => async () => { const p = await L.show([name, "*", []], { w, mode }), got = [], see = async () => got.push(await p.evaluate(() => document.documentElement.dataset.glow || "-"));
    try { await see(); for (const s of steps) {
      if (typeof s === "string") await p.locator(s).first().click(); else if (s.fill) await p.locator(s.fill[0]).first().fill(s.fill[1]); else if (s.hover) { await p.locator(s.hover).first().hover(); await p.locator(".tmore").waitFor(); } else if (s.wait) await p.waitForTimeout(s.wait); else if (s.js) await p.evaluate(s.js); else if (s.right) await p.locator(s.right).first().click({ button: "right" });
      else if (s.key) { await p.locator(s.key[0]).first().focus(); await p.keyboard.press(s.key[1]); } else if (s.hash) await p.evaluate(h => { location.hash = h; }, s.hash);
      else { if (/#p=/.test(p.url()) === false && steps[0].hash) await p.goto("about:blank").then(() => p.goto("http://pto.test/#p=x")); else await p.reload(); await p.waitForFunction(() => typeof SUGS !== "undefined" && SCN_DEFAULT !== ""); }
      await p.waitForTimeout(150); await see(); } } catch (e) { bad.push(`${name}: ${e.message.split("\n")[0]}`); }
    if (got.join(" ") !== want) bad.push(`${name}: ${got.join(" ")}, not ${want}`); bad.push(...p.errors); await p.context().close(); }), 8);
  // On a phone the row slides to the next box as the glow goes there: not while a box is in use, nor once the user has moved the row
  const near = (p, id) => p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }, id);
  const slide = async (name, steps, id, want) => { const p = await L.show([name, "*", []], { w: 390, mode: "adv" }); try { for (const s of steps) typeof s === "number" ? await p.waitForTimeout(s) : typeof s === "function" ? await p.evaluate(s) : s.fill ? await p.locator(s.fill[0]).first().fill(s.fill[1]) : await p.locator(s).first().click();
    if (await near(p, id) !== want) bad.push(`${name}: ${id} ${want ? "is not" : "is"} in view`); } catch (e) { bad.push(`${name}: ${e.message.split("\n")[0]}`); } await p.context().close(); };
  const SL = [["not while Available is in use", [plus, 900], "p-sched", false], ["after it", [plus, 3000], "p-sched", true], ["to PTO Boost", [shape, 3200], "p-calc", true], ["not with Shifts open", ["#oshift > summary", "#sp-44", 2600], "p-legal", false], ["not where a dot has moved the row", [plus, "#sdots button >> nth=3", 3000], "p-sched", false]];
  await pool(SL.map(x => () => slide("a phone: " + x[0], ...x.slice(1))), 5);
  await L.close(); if (bad.length) { console.error(`glow test: ${bad.length} FAILED\n  - ` + bad.join("\n  - ")); process.exit(1); } console.log(`glow test: ${RUNS.length + SL.length} runs pass`);
})();
