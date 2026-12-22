const { open } = require("./h.js"); const fs = require("fs");
(async () => { const H = await open(); const p = await H.page("2026-12-21T18:00:00");
  const big = "x".repeat(6 * 1024 * 1024);
  fs.writeFileSync("/tmp/big.json", JSON.stringify({ v: 2, years: [2027, 2028, 2029], cur: 0, on: [0], theme: null, list: [{ name: "P", data: { years: [2027, 2028, 2029], pto: ["2027-05-28"], hold: [["2027-05-28", "h"]], brk: [["2027-05-28", { name: big, days: ["2027-05-28"], user: true }]], pers: [{ id: 1, m: 6, d: 15, name: "n", named: true, mode: "rec" }], pin: { mode: "granted", cad: "semi", pay: null } }, sum: null }, null, null, null] }));
  const t0 = Date.now(); await p.setInputFiles("#disk-file", "/tmp/big.json"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { CELLS.get(dayIndex(2027, 6, 2)).click(); scnKeep(); const s = localStorage.getItem(SCN_KEY); return { ms: 0, pto: PTO.size, brk: [...BRKNAME.values()].map(v => v.name.length), stored: s ? s.length : null, storedPto: s ? (JSON.parse(s).list[0]?.data?.pto || []).length : null, toast: [...document.querySelectorAll(".scn-toast")].map(e => e.textContent).join("|") }; });
  console.log(JSON.stringify(r), "took", Date.now() - t0, "errors", H.log.err.length);
  const p2 = await H.page("2026-12-21T18:00:00"); console.log("after reload:", JSON.stringify(await p2.evaluate(() => ({ pto: PTO.size, plans: SCN.list.map(L => !!L.data) })))); await H.close(); })().catch(e => { console.error("FAIL", String(e).slice(0, 500)); process.exit(1); });
