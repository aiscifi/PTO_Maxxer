// E3: script injection through a plans file and through storage, on the deployed build under its CSP
const { open } = require("./h.js"); const fs = require("fs");
const PAY = `"><img src=x onerror="window.__x=(window.__x||0)+1"><svg onload="window.__x=(window.__x||0)+1"></svg><script>window.__x=99</script>'`;
const short = n => (`<img src=x onerror=__x=1>`).slice(0, n);
function file(pay) { const d = { years: [2027, 2028, 2029], weekOff: [true, false, false, false, false, false, true], week2: null, rot: null,
  mand: { k: null, list: [{ name: pay, a: "2027-03-01", b: "2027-03-05" }, { name: pay, a: "2027-07-01", b: "2027-07-02", t: "leave" }] },
  bank: {}, grant: { 2027: 15 }, carry: { 2027: 3 }, pin: { mode: "granted", cad: "semi", pay: null }, start: { d: null, e: pay },
  pre: ["2027-04-05", "2027-04-06"], prename: [["2027-04-05", pay]], cal: { leaf: [], ev: [], uh: [], uc: [], ib: [], st: pay, sd: [] },
  pto: ["2027-05-28", "2027-11-26", "2027-12-23"], pers: [{ id: 1, m: 6, d: 15, name: pay, named: true, mode: "rec" }, { id: 2, m: 11, d: 26, name: pay, named: true, mode: "off" }],
  brk: [["2027-05-28", { name: pay, days: ["2027-05-28"], user: true, pers: false }], [pay, { name: pay, days: [pay], user: true }]],
  hold: [["2027-05-28", "h"], ["2027-11-26", "h"], ["2027-12-23", "h"], ["2027-06-15", "r", 1]], auto: { k: pay, n: { 2027: 5 } }, useBy: { m: 3, d: 31 }, [pay]: pay };
  return JSON.stringify({ v: 2, years: [2027, 2028, 2029], cur: 0, on: [0, 1], theme: pay, list: [{ name: pay, data: d, sum: { pto: 3, off: 9, y: { 2027: [pay, pay] }, b: [[pay, pay]] } }, { name: short(16), data: { ...d, pers: [] }, sum: null }, null, { name: 7, data: pay }] }); }
(async () => { const H = await open(); const p = await H.page("2026-12-21T18:00:00");
  fs.writeFileSync("/tmp/xss.json", file(PAY)); fs.writeFileSync("/tmp/xss2.json", file(short(16)));
  const probe = async tag => { const r = await p.evaluate(() => ({ x: window.__x || 0, img: document.querySelectorAll("img[src='x']").length, svg: document.querySelectorAll("svg[onload]").length, on: [...document.querySelectorAll("*")].filter(e => [...e.attributes].some(a => a.name.startsWith("on"))).length, toast: [...document.querySelectorAll(".scn-toast")].map(e => e.textContent).join("|").slice(0, 120) })); console.log(tag, JSON.stringify(r)); };
  for (const f of ["/tmp/xss.json", "/tmp/xss2.json"]) {
    await p.setInputFiles("#disk-file", f); await p.waitForTimeout(400); if (await p.evaluate(() => !$("open-ask").hidden)) await p.evaluate(() => $("open-ok").click()); await p.waitForTimeout(500); await probe("opened " + f);
    await p.evaluate(() => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); setMode(false, false); });
    // walk the views: every left-pane tab, every details panel open, timeline, day details on days carrying the names, print and export windows
    await p.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); for (const d of document.querySelectorAll("details")) d.open = true;
      for (const i of [dayIndex(2027, 4, 28), dayIndex(2027, 5, 15), dayIndex(2027, 3, 5), dayIndex(2027, 2, 2), dayIndex(2027, 10, 26)]) { CELLS.get(i).click(); await sl(30); CELLS.get(i).click(); await sl(30); }
      if (typeof setView === "function") { setView(true); await sl(200); setView(false); await sl(100); }
      for (const b of document.querySelectorAll("#menu [role=menuitem], .menu button")) { try { b.click(); await sl(60); } catch (e) {} } for (const d of document.querySelectorAll("dialog[open]")) d.close();
      ptoChanged(); renderTree(); scnKeep(); });
    await probe("walked " + f);
    const p2 = await H.page("2026-12-21T18:00:00"); const r2 = await p2.evaluate(() => ({ x: window.__x || 0, img: document.querySelectorAll("img[src='x']").length, names: SCN.list.map(L => L.name), theme: document.documentElement.dataset.theme || null, st: S.st, pers: PERS.map(p => p.name.length), brk: [...BRKNAME].map(([k, v]) => [typeof k, v.name.length]), mand: S.mand.list.map(r => r.name.length) })); console.log("reloaded from storage", JSON.stringify(r2)); await p2.close(); }
  console.log("errors", JSON.stringify(H.log.err), JSON.stringify([...new Set(H.log.con)].slice(0, 6)));
  console.log("off-origin", H.log.req.filter(u => !u.startsWith(H.S.url)).length, "404s?", [...new Set(H.log.req.map(u => new URL(u).pathname))].filter(x => !/^\/($|fonts\/|favicon|jspdf)/.test(x)));
  await H.close(); })().catch(e => { console.error("FAIL", e); process.exit(1); });
