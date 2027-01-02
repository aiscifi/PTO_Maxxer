// PTO-721: the first visit's glow, by real clicks: which box glows after each. Usage: node tools/tests/glow.js (about 15 seconds; run by hand when the settings row or the glow changes).
"use strict";
const { launch, pool } = require("./ui-lib.js");
const AV = '.mgrp:not(.gone) [id^="mcg"]', typed = { fill: [`${AV} input`, "15"] }, plus = `${AV} .up`, day = "#year .day >> nth=40", wk = "#week button >> nth=5", bank = "#hpkg label >> nth=1", shape = '#au-strat [data-k="week"]', boost = "#sumpd";
// [name, mode, width, the boxes expected to glow, from the opening on, the steps]
const field = `${AV} input`, off = "#h-calc", tabs = n => ({ tabs: n });   // off: PTO Boost's title, bare ground outside every control
const RUNS = [
  ["a press elsewhere moves it on, one box at a time", "basic", 1440, "days days days week week week hpkg hpkg strat strat strat boost boost -", [field, typed, "#h-days", wk, "#week button >> nth=1", "#h-sched", bank, off, shape, '#au-strat [data-k="bal"]', off, "#h-days", boost]],
  ["the same in Advanced", "adv", 1440, "days days week week hpkg hpkg strat strat boost -", [plus, plus, off, wk, off, bank, off, shape, off, boost].slice(1)],
  ["the same on a phone", "basic", 390, "days days week week hpkg hpkg strat strat boost -", [plus, "#h-days", wk, "#h-sched", bank, "#h-legal", shape, "#h-amx", boost]],
  ["a later box's control takes it there, an earlier one's not back", "basic", 1440, "days week hpkg hpkg hpkg strat", [wk, bank, plus, off, off]],
  ["a submenu of the same box keeps it", "adv", 1440, "days days days week week week", ["#accf > summary", "#pc-semi", "#oshift > summary", "#sp-44", "#sp-980"]],
  ["with no plan it waits at Auto Maxxer", "basic", 1440, "days week hpkg strat strat", [off, off, off, off]],
  ["from Auto Maxxer with a plan, a day moves it to PTO Boost, where days keep it", "basic", 1440, "days strat boost boost -", [shape, day, "#year .day >> nth=47", boost]],
  ["PTO Boost pressed early ends it", "basic", 1440, "days strat -", [shape, boost]],
  ["the calendar's zoom ends it", "adv", 1440, "days -", ["#cz-out"]],
  ["a day ends it", "basic", 1440, "days days week - -", [typed, off, day, off]],
  ["a right-click on a day ends it", "basic", 1440, "days -", [{ right: day }]],
  ["Enter on a day ends it, an arrow does not", "basic", 1440, "days days -", [{ key: [day, "ArrowRight"] }, { key: [day, "Enter"] }]],
  ["a card moves it on", "adv", 1440, "days week", [".bk:not(.auto) .pip:not(.dim):not(.none) >> nth=0"]],
  ["Tab out of a box moves it on, within it not", "basic", 1440, "days days days week", [field, tabs(1), tabs(1)]],
  ["a swipe to a later box takes it there, back does not", "basic", 390, "days hpkg hpkg", [{ swipe: "p-legal" }, { swipe: "p-days" }]],
  ["a double press is one", "basic", 1440, "days week", [{ dbl: off }]],
  ["a visit with plans kept has none", "basic", 1440, "days days days -", [{ reload: 1 }, typed, { reload: 1 }]],
  ["a link with a plan has none", "basic", 1440, "days - -", [{ hash: "#p=x" }, { reload: 1 }]],
];
(async () => {
  const L = await launch(), bad = [];
  await pool(RUNS.map(([name, mode, w, want, steps]) => async () => { const p = await L.show([name, "*", []], { w, mode }), got = [], see = async () => got.push(await p.evaluate(() => document.documentElement.dataset.glow || "-"));
    try { await see(); for (const s of steps) {
      if (typeof s === "string") await p.locator(s).first().click(); else if (s.fill) await p.locator(s.fill[0]).first().fill(s.fill[1]); else if (s.right) await p.locator(s.right).first().click({ button: "right" });
      else if (s.key) { await p.locator(s.key[0]).first().focus(); await p.keyboard.press(s.key[1]); } else if (s.tabs) for (let i = 0; i < s.tabs; i++) await p.keyboard.press("Tab"); else if (s.swipe) { await p.evaluate(id => { const st = document.getElementById("strip"); st.dispatchEvent(new Event("touchmove")); st.scrollLeft += document.getElementById(id).getBoundingClientRect().left - st.getBoundingClientRect().left; }, s.swipe); await p.waitForTimeout(400); } else if (s.dbl) await p.locator(s.dbl).dblclick(); else if (s.hash) await p.evaluate(h => { location.hash = h; }, s.hash);
      else { if (/#p=/.test(p.url()) === false && steps[0].hash) await p.goto("about:blank").then(() => p.goto("http://pto.test/#p=x")); else await p.reload(); await p.waitForFunction(() => typeof SUGS !== "undefined" && SCN_DEFAULT !== ""); }
      await p.waitForTimeout(150); await see(); } } catch (e) { bad.push(`${name}: ${e.message.split("\n")[0]}`); }
    if (got.join(" ") !== want) bad.push(`${name}: ${got.join(" ")}, not ${want}`); bad.push(...p.errors); await p.context().close(); }));
  // On a phone the row slides to the next box 0.7 seconds after the last one is left: not while it is in use, nor once the user has gone back to it or moved the row
  const near = (p, id) => p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }, id);
  const slide = async (name, steps, id, want) => { const p = await L.show([name, "*", []], { w: 390, mode: "adv" }); try { for (const s of steps) typeof s === "number" ? await p.waitForTimeout(s) : typeof s === "function" ? await p.evaluate(s) : s.fill ? await p.locator(s.fill[0]).first().fill(s.fill[1]) : await p.locator(s).first().click();
    if (await near(p, id) !== want) bad.push(`${name}: ${id} ${want ? "is not" : "is"} in view`); } catch (e) { bad.push(`${name}: ${e.message.split("\n")[0]}`); } await p.context().close(); };
  const SL = [["not while Available is in use", [plus, 1500], "p-sched", false], ["after Available is left", [plus, "#h-days", 1400], "p-sched", true], ["not at once", [plus, "#h-days", 250], "p-sched", false], ["not once it is in use again", [plus, "#h-days", plus, 1500], "p-sched", false],
    ["to PTO Boost", [shape, "#h-amx", 1400], "p-calc", true], ["not with Shifts in use", ["#oshift > summary", "#sp-44", 1500], "p-legal", false], ["where a dot leads", [plus, "#sdots button >> nth=3", 1900], "p-amx", true]];
  await pool(SL.map(x => () => slide("a phone: " + x[0], ...x.slice(1))));
  await L.close(); if (bad.length) { console.error(`glow test: ${bad.length} FAILED\n  - ` + bad.join("\n  - ")); process.exit(1); } console.log(`glow test: ${RUNS.length + SL.length} runs pass`);
})();
