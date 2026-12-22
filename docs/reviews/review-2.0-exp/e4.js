// E4: 3,000 damaged plans files through the Open path (scnIn, openTake) and the storage path (reload)
const { open } = require("./h.js");
(async () => { const H = await open(); const p = await H.page("2026-12-21T18:00:00");
  const res = await p.evaluate(() => { setMode(false, false);
    // a rich base: PTO days, a reminder, Blackout rows, pre-approved, hours, a 9/80, accrual, a renew date
    for (const i of [dayIndex(2027, 4, 28), dayIndex(2027, 10, 26), dayIndex(2028, 6, 3), dayIndex(2029, 11, 24)]) CELLS.get(i).click();
    scnKeep(); const base = JSON.parse(scnSerial()); const d = base.list[0].data;
    Object.assign(d, { week2: [true, false, false, false, false, true, true], rot: null, mand: { k: null, list: [{ name: "Shutdown", a: "2027-12-27", b: "2027-12-30" }, { name: "Leave", a: "2028-02-01", b: "2028-02-10", t: "leave" }] }, pin: { mode: "accrued", cad: "bi", pay: "2027-01-08" }, start: { d: "2027-03-01" }, pro: "2027-03-01", renew: { m: 7, d: 1 }, hand: { v: 4, H: false }, pre: ["2027-04-05"], prename: [["2027-04-05", "Trip"]], pers: [{ id: 1, m: 6, d: 15, name: "Bday", named: true, mode: "rec" }], hrs: { on: true, len: 8, short: 4 }, part: [["2027-05-28", 4, 1]], hunit: ["grant2027"], useBy: { m: 3, d: 31 }, auto: { k: "bal", n: { 2027: 10, 2028: 10, 2029: 10 } } });
    base.list[1] = { name: "B", data: JSON.parse(JSON.stringify(d)), sum: { pto: 2, off: 9, y: { 2027: [2, 9] }, b: [[9, 2027]] } };
    let seed = 12345; const rnd = n => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); };
    const junk = () => [null, undefined, 0, -1, 1e9, 1.5, NaN, "", "x", "2027-02-30", "9999-99-99", "0000-00-00", "2030-01-01", "2026-12-31", [], {}, [[]], [null], true, false, { length: 5 }, "__proto__", ["__proto__", {}], -0, 1e308, "2027-13-01"][rnd(26)];
    const paths = o => { const out = []; const walk = (v, p) => { if (v && typeof v === "object") for (const k of Object.keys(v)) { out.push([...p, k]); walk(v[k], [...p, k]); } }; walk(o, []); return out; };
    const all = paths(base); const fails = {}; let applied = 0, refused = 0, fellback = 0, n = 0; const realApply = scnApply; let threw = false;
    scnApply = d => { try { return realApply(d); } catch (e) { threw = true; throw e; } };
    const note = (where, e, m) => { const k = where + ": " + String(e && e.message).slice(0, 110); (fails[k] = fails[k] || { n: 0, ex: m }).n++; };
    for (n = 0; n < 3000; n++) { const m = JSON.parse(JSON.stringify(base)); const k = 1 + rnd(3);
      for (let j = 0; j < k; j++) { const pth = all[rnd(all.length)]; let o = m; let ok = true; for (const s of pth.slice(0, -1)) { if (!o || typeof o !== "object") { ok = false; break; } o = o[s]; } if (ok && o && typeof o === "object") { const v = junk(); if (rnd(5) === 0) delete o[pth[pth.length - 1]]; else o[pth[pth.length - 1]] = v; } }
      const txt = JSON.stringify(m); let o; try { o = scnIn(JSON.parse(txt)); } catch (e) { note("scnIn", e, txt.slice(0, 0)); continue; }
      if (!o) { refused++; continue; } threw = false;
      try { openTake(o, "f.json"); applied++; if (threw) fellback++; } catch (e) { note("openTake", e); continue; }
      try { ptoChanged(); renderTree(); scnKeep(); planSum(); if (typeof requestLines === "function") requestLines(); for (const d of document.querySelectorAll("dialog[open]")) d.close(); } catch (e) { note("after", e); }
      if (n % 50 === 0) { try { setView(true); tlSync(); setView(false); } catch (e) { note("timeline", e); } }
      const bad = [...PTO].some(i => !Number.isInteger(i) || !inRange(i)) || [...PRE].some(i => !Number.isInteger(i)); if (bad) note("invariant", { message: "a PTO or pre-approved day is not a day of the window" });
      for (const y of PYS) for (const k2 of ["grant", "carry"]) { const v = S.bal[y] && S.bal[y][k2]; if (v !== null && v !== undefined && !(typeof v === "number" && isFinite(v) && v >= 0)) note("invariant", { message: `S.bal ${k2} is ${v}` }); }
      const txtm = $("meter").textContent; if (/NaN|undefined|Infinity/.test(txtm + $("sumline")?.textContent)) note("shown", { message: "NaN/undefined in the balance or summary: " + (txtm.match(/.{0,20}(NaN|undefined|Infinity).{0,10}/) || [""])[0] }); }
    scnApply = realApply; return { n, applied, refused, fellback, fails }; });
  console.log(JSON.stringify(res, null, 1)); console.log("pageerrors", H.log.err.length, [...new Set(H.log.err)].slice(0, 8));
  // the last mutant is now in storage: does a fresh load survive it?
  const p2 = await H.page("2026-12-21T18:00:00"); console.log("reload ok", await p2.evaluate(() => document.querySelectorAll(".day").length));
  await H.close(); })().catch(e => { console.error("FAIL", String(e).slice(0, 600)); process.exit(1); });
