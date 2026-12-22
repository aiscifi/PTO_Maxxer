// E8: 2,000 random valid plans: no error, no NaN on screen, and the two ledgers (balance, accrual) agree at each PTO year's end
const { open } = require("./h.js");
(async () => { const H = await open(); const p = await H.page("2026-12-21T18:00:00");
  const res = await p.evaluate(() => { setMode(false, false); viewYears([...YEARS]);
    let seed = 987654321; const rnd = n => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); }, pick = a => a[rnd(a.length)], maybe = (pr, f) => rnd(100) < pr ? f() : undefined;
    const iso = i => isoOf(i), day = () => rnd(NDAYS), fails = {}, note = (k, ex) => { (fails[k] = fails[k] || { n: 0, ex }).n++; };
    let n = 0, worstGap = 0; const cov = { acc: 0, renew: 0, pro: 0, hrs: 0, useBy: 0, mand: 0, pto: 0, checked: 0, lost: 0, over: 0, part: 0, start: 0 };
    for (n = 0; n < 2000; n++) { const acc = rnd(3) === 0, hrs = rnd(4) === 0, d = { years: YEARS.slice(), weekOff: pick([[1,0,0,0,0,0,1],[1,0,0,0,0,1,1],[0,0,0,0,0,0,0],[1,1,0,0,0,0,1],[1,0,0,1,0,0,1]]).map(Boolean),
        week2: maybe(15, () => [true, false, false, false, false, true, true]) || null, rot: maybe(10, () => ({ k: pick(Object.keys(ROT)), start: iso(day()) })) || null,
        mand: { k: null, list: rnd(3) ? [] : [{ name: "Shut", a: iso(300 + rnd(60)), b: iso(360 + rnd(20)) }, ...(rnd(2) ? [{ name: "Leave", a: iso(rnd(700)), b: iso(700 + rnd(90)), t: "leave" }] : [])] },
        grant: Object.fromEntries(PYS.filter(() => rnd(3)).map(y => [y, pick([0, 5, 10, 15, 20, 22.5, 30, 0.5, 366])])), carry: Object.fromEntries(PYS.filter(() => rnd(2)).map(y => [y, pick([0, 1, 3, 5, 7.25, 40])])),
        pin: { mode: acc ? "accrued" : "granted", cad: pick(PAYCAD), pay: maybe(50, () => iso(rnd(40))) || null }, start: { d: maybe(25, () => iso(rnd(500))) || null }, pre: rnd(4) ? [] : [iso(100 + rnd(20)), iso(500 + rnd(20))],
        pto: [], hold: [], pers: [], brk: [], cal: {}, auto: { k: null, n: {} } };
      if (rnd(4) === 0) d.pro = d.start.d || iso(rnd(600)); if (rnd(4) === 0) d.renew = { m: 1 + rnd(12), d: pick([1, 15, 28, 29, 30, 31]) }; if (rnd(5) === 0) d.useBy = { m: 1 + rnd(12), d: pick([1, 15, 29, 31]) };
      if (d.pro && acc && rnd(2)) d.hand = { v: pick([0, 2, 4.5, 12]), H: false }; if (hrs) d.hrs = { on: true, len: pick([8, 7.5, 10, 12]), short: pick([null, 4, 8]) };
      const days = new Set(); for (let k = rnd(25); k > 0; k--) days.add(day()); d.pto = [...days].sort((a, b) => a - b).map(iso); d.hold = d.pto.map(x => [x, "h"]);
      if (rnd(5) === 0) d.part = [[iso(day()), pick([1, 2, 4, 0.25]), rnd(2)]];
      const tag = () => JSON.stringify(d).slice(0, 900);
      try { applyScenario(JSON.parse(JSON.stringify(scnIn({ v: 2, years: YEARS, list: [{ data: d }] }).list[0].data))); } catch (e) { note("applyScenario throws: " + String(e.message).slice(0, 90), tag()); continue; }
      let B, A; try { B = balance(); A = accrual(); scnKeep(); requestLines(); } catch (e) { note("ledger throws: " + String(e.message).slice(0, 90), tag()); continue; }
      cov.acc += isAcc(); cov.renew += !!S.renew; cov.pro += proI() !== null; cov.hrs += S.hrs.on ? 1 : 0; cov.hrsIn = (cov.hrsIn || 0) + (d.hrs ? 1 : 0); cov.useBy += !!S.useBy; cov.mand += MAND.size > 0; cov.pto += PTO.size; cov.part += PART.size; cov.start += ST !== null; for (const y of pyLive()) { const b = B[y]; cov.checked += !!A.at.get(pyB(y) - 1); cov.lost += b.lost > 0; cov.over += b.left < 0; const last = pyB(y) - 1, a = A.at.get(last); for (const k of ["avail", "used", "left", "gross", "rem", "lost"]) if (!Number.isFinite(b[k])) note(`balance().${k} is not a number`, tag());
        if (a) { const gap = Math.abs(a.v - b.left); if (gap > 1e-6) { worstGap = Math.max(worstGap, gap); note(`year-end: accrual and balance differ (${acc ? "accrued" : "granted"}${d.pro ? ", prorate" : ""}${d.renew ? ", renew" : ""}${hrs ? ", hours" : ""}${d.useBy ? ", useBy" : ""}${d.mand.list.length ? ", blackout" : ""})`, `y=${y} at.v=${a.v} left=${b.left} gross=${b.gross} lost=${b.lost} ` + tag()); } }
        if (b.lost < -1e-9) note("lost is negative", tag()); }
      const txt = document.body.innerText; const m = /.{0,30}(NaN|undefined|Infinity|\bnull\b|-0\b(?!\.)).{0,20}/.exec(txt); if (m) note("on screen: " + m[1], m[0].replace(/\s+/g, " ") + " || " + tag()); }
    applyScenario(null); return { n, worstGap, fails, cov }; });
  console.log(JSON.stringify(res, null, 1).slice(0, 5000)); console.log("pageerrors", H.log.err.length, [...new Set(H.log.err)].slice(0, 5)); await H.close();
})().catch(e => { console.error("FAIL", String(e).slice(0, 900)); process.exit(1); });
