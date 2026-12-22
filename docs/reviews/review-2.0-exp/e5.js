// E5: federal holidays 2027-2029 against the statute's rules; time zones; clock inside and after the window
const { open } = require("./h.js");
function fed(y) { const D = (m, d) => new Date(Date.UTC(y, m, d)), nth = (m, wd, n) => { const f = D(m, 1).getUTCDay(); return D(m, 1 + ((wd - f + 7) % 7) + 7 * (n - 1)); }, last = (m, wd) => { const l = D(m + 1, 0); return D(m, l.getUTCDate() - ((l.getUTCDay() - wd + 7) % 7)); };
  const obs = d => { const w = d.getUTCDay(); return new Date(d.getTime() + (w === 6 ? -864e5 : w === 0 ? 864e5 : 0)); }, iso = d => d.toISOString().slice(0, 10);
  const out = { [iso(obs(D(0, 1)))]: "New Year", [iso(nth(0, 1, 3))]: "MLK", [iso(nth(1, 1, 3))]: "Washington", [iso(last(4, 1))]: "Memorial", [iso(obs(D(5, 19)))]: "Juneteenth", [iso(obs(D(6, 4)))]: "Independence", [iso(nth(8, 1, 1))]: "Labor", [iso(nth(9, 1, 2))]: "Columbus", [iso(obs(D(10, 11)))]: "Veterans", [iso(nth(10, 4, 4))]: "Thanksgiving", [iso(obs(D(11, 25)))]: "Christmas" };
  const ny = new Date(Date.UTC(y + 1, 0, 1)); if (ny.getUTCDay() === 6) out[iso(obs(ny))] = "New Year (next, observed)"; return out; }
(async () => { const H = await open(); const p = await H.page("2026-12-21T18:00:00");
  const got = await p.evaluate(() => { setMode(false, false); const o = {}; for (const pk of PKGS) { applyScenario(null); const el = document.querySelector(`label[for="pk-${pk.k}"]`); if (!el) continue; if (pk.k !== "fed") el.click(); o[pk.k] = { name: pk.name, days: BANK.filter(h => S.bank[h.id]).map(h => [isoOf(h.i), h.n || bankLabel(h)]).sort() }; applyScenario(null); } return { o, def: BANK.filter(h => S.bank[h.id]).map(h => isoOf(h.i)).sort() }; });
  const want = { ...fed(2027), ...fed(2028), ...fed(2029) }; delete want["2026-12-31"];
  const def = new Set(got.def); console.log("default schedule days", got.def.length);
  for (const [k, n] of Object.entries(want)) if (!def.has(k)) console.log("MISSING from the default (Federal) schedule:", k, n);
  for (const k of def) if (!want[k]) console.log("EXTRA in the default schedule:", k, (got.o.fed || Object.values(got.o)[0]).days.find(d => d[0] === k));
  console.log("packages:", Object.entries(got.o).map(([k, v]) => `${k}=${v.name}:${v.days.length}`).join(" "));
  await H.close();
  // time zones: the same calendar wherever the browser is
  const ref = {}; for (const tz of ["America/Los_Angeles", "Pacific/Auckland", "Asia/Kolkata", "Pacific/Kiritimati", "America/St_Johns", "UTC", "Europe/London", "Pacific/Pago_Pago"]) { const T = await open({ ctx: { timezoneId: tz } }); const q = await T.page("2027-03-14T09:30:00Z");
    const r = await q.evaluate(() => { let gaps = 0, prev = null; for (let i = 0; i < NDAYS; i++) { const d = dateOf(i); const k = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); if (dayIndex(d.getFullYear(), d.getMonth(), d.getDate()) !== i) gaps++; if (prev !== null && k <= prev) gaps++; prev = k; } return { gaps, n: NDAYS, first: isoOf(0), last: isoOf(NDAYS - 1), today: isoOf(TODAY_I), dow: dateOf(dayIndex(2027, 6, 4)).getDay(), bank: BANK.filter(h => S.bank[h.id]).map(h => isoOf(h.i)).join(","), work: [...Array(NDAYS).keys()].filter(isWork).length }; });
    const key = JSON.stringify({ ...r, today: 0 }); ref[key] = (ref[key] || []).concat(tz + " today=" + r.today); if (T.log.err.length) console.log(tz, "errors", T.log.err); await T.close(); }
  console.log("distinct calendars across 8 time zones:", Object.keys(ref).length); for (const [k, v] of Object.entries(ref)) console.log(" ", v.join("; "), k.slice(0, 120));
  // clocks
  for (const now of ["2027-06-15T12:00:00", "2027-12-31T23:59:30", "2028-02-29T08:00:00", "2029-12-31T12:00:00", "2030-01-05T12:00:00", "2031-06-01T12:00:00"]) { const T = await open(); const q = await T.page(now);
    const r = await q.evaluate(() => { setMode(false, false); const k = AUTO_K[0][0]; let auto = null; try { const b = document.querySelector("#au-k button, [data-ak]"); auto = !!b; } catch (e) {} return { today: TODAY_I, inR: inRange(TODAY_I), sel: selDay === null ? null : isoOf(selDay), cards: document.querySelectorAll(".sugs .sug").length, viewOnly: document.querySelectorAll(".day.past, .day[aria-disabled=true]").length, moved: $("moved").hidden, notes: [...document.querySelectorAll(".sugs .empty, .sugs p")].map(e => e.textContent).slice(0, 2), yrs: [...YS] }; });
    console.log(now, JSON.stringify(r), "errors", T.log.err.length); await T.close(); }
})().catch(e => { console.error("FAIL", String(e).slice(0, 800)); process.exit(1); });
