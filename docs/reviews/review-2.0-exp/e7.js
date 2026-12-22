// E7: speed on the deployed build: desktop, 4x and 6x CPU slowdown, 390px
const { open } = require("./h.js");
(async () => { for (const [name, rate, vp] of [["desktop", 1, { width: 1440, height: 900 }], ["4x slower, 390px", 4, { width: 390, height: 844 }], ["6x slower, 390px", 6, { width: 390, height: 844 }]]) {
  const H = await open({ vp }); const p0 = await H.ctx.newPage(); const cdp = await H.ctx.newCDPSession(p0); await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  await p0.clock.setFixedTime(new Date("2026-12-21T18:00:00")); const t0 = Date.now(); await p0.goto(H.S.url); await p0.waitForFunction(() => typeof SCN_DEFAULT !== "undefined" && SCN_DEFAULT !== ""); const load = Date.now() - t0;
  const nav = {};
  const r = await p0.evaluate(async () => { const med = a => a.sort((x, y) => x - y)[a.length >> 1], time = f => { const t = performance.now(); f(); return performance.now() - t; };
    const days = [dayIndex(2027, 4, 28), dayIndex(2027, 6, 2), dayIndex(2027, 8, 3), dayIndex(2027, 10, 26), dayIndex(2027, 11, 23)];
    const basic = med(days.map(i => time(() => CELLS.get(i).click()))); days.forEach(i => CELLS.get(i).click());
    setMode(false, false); const adv = med(days.map(i => time(() => CELLS.get(i).click())));
    const all = time(() => ptoChanged()); viewYears([...YEARS]); const three = med(days.map(i => time(() => CELLS.get(i).click())));
    let tl = null; try { tl = time(() => { setView(true); tlSync(); }); setView(false); } catch (e) { tl = String(e); }
    return { basicClick: Math.round(basic), advClick: Math.round(adv), ptoChanged: Math.round(all), threeYearsClick: Math.round(three), timeline: typeof tl === "number" ? Math.round(tl) : tl, dom: document.querySelectorAll("*").length }; });
  console.log(name, "to interactive", load, "ms", JSON.stringify(nav), JSON.stringify(r)); await H.close(); }
})().catch(e => { console.error("FAIL", String(e).slice(0, 800)); process.exit(1); });
