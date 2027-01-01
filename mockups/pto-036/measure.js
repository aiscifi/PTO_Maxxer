// PTO-036: how long a link that carries a plan gets, whether the part after # reaches the server, and whether the plan comes back whole.
//   node mockups/pto-036/measure.js
"use strict";
const http = require("http"), path = require("path"), L = require("../../tools/tests/page-lib.js"), U = require("../../tools/tests/ui-lib.js");
// Runs in the page. What a link holds: what differs from a new plan, always with the schedule, the holidays and PTO Balance, so a later change of the defaults does not move a sent plan.
// Short form: days as steps from the one before, what the page can work out again left out (the list of PTO days, which `hold` has; break names nobody typed; an empty switch).
const pack = async names => {
  const d = scnOut(snapshot()), raw = snapshot(), def = JSON.parse(SCN_DEFAULT), keep = ["week2", "hol"], o = { v: 1, y: [YEAR, YEARS.length], w: raw.weekOff.map(Number).join("") };
  if (!names) { for (const r of raw.pers) if (r.named) { r.named = false; r.name = ""; } raw.prename = []; raw.brk = []; const un = l => l.map(r => ({ ...r, name: "Blackout" })); raw.mand.list = un(raw.mand.list); for (const k in raw.mand.kept || {}) raw.mand.kept[k] = un(raw.mand.kept[k]); }
  raw.brk = raw.brk.filter(r => r[1].user).map(r => [r[0], r[1].name]); o.b = Object.keys(raw.bank).map(k => raw.bank[k] ? 1 : 0).join(""); o.g = Object.entries(raw.grant).filter(r => r[1] !== null);
  { const g = new Map(); let was = {}; for (const r of raw.hold) { const k = JSON.stringify(r.slice(1)); if (!g.has(k)) { g.set(k, []); was[k] = 0; } g.get(k).push(r[0] - was[k]); was[k] = r[0]; } o.h = [...g].map(([k, l]) => [JSON.parse(k), l]); }
  for (const k in raw) if (!["years", "weekOff", "bank", "grant", "hold", "pto", "brk"].includes(k) && (keep.includes(k) && raw[k] || JSON.stringify(raw[k]) !== JSON.stringify(def[k]))) o[k] = raw[k];
  if (raw.brk.length) o.brk = raw.brk;
  if (o.cal) { const c = o.cal; o.cal = Object.fromEntries(Object.keys(c).filter(k => JSON.stringify(c[k]) !== JSON.stringify(def.cal[k])).map(k => [k, c[k]])); }
  const zip = async t => { const u = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); return btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  return { json: JSON.stringify(d).length, full: (await zip(JSON.stringify(d))).length + 25, link: "https://ptomaxxer.com/#p=" + await zip(JSON.stringify(o)), text: JSON.stringify(o) };
};
// Runs in the page: the plan out of a link, as the page keeps a plan
const unpack = async h => {
  const u = Uint8Array.from(atob(h.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), o = JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()), def = JSON.parse(SCN_DEFAULT), d = { ...def, ...o };
  d.weekOff = [...o.w].map(c => c === "1"); d.bank = Object.fromEntries(BANK.map((b, k) => [b.id, o.b[k] === "1"])); d.grant = Object.fromEntries(o.g); d.cal = { ...def.cal, ...o.cal }; d.brk = (o.brk || []).map(([i, name]) => [i, { name, days: [], user: true }]);
  d.hold = o.h.flatMap(([k, l]) => { let i = 0; return l.map(x => [i += x, ...k]); }); applyScenario(d); return [T.pto(), segments().map(brkTitle).join("|"), PERS.map(p => p.name).join("|"), T.full()];
};
const plans = {
  "one year, 10 days, Auto Maxxer": () => T.auto("bal"),
  "one year, 20 days, names, reminders": () => { S.bal[YEAR].grant = 20; ptoChanged(); T.auto("bal"); T.remind(T.day("05/12/2027"), "Mom's birthday"); T.remind(T.day("09/22/2027"), "Surgery"); S.mand.list = [{ name: "Inventory Week", a: "2027-08-09", b: "2027-08-13" }]; schedChanged(); BRKNAME.set(segments()[2].a, { name: "Trip with Dana", days: [], user: true }); },
  "three years, 25 days each, everything used": () => { rngPick(YEARS.slice(0, 3)); for (const y of YEARS) S.bal[y] = { grant: 25, carry: 3 }; S.pin = { mode: "accrued", cad: "biwk", pay: "2027-01-08" }; ptoChanged(); T.auto("two");
    for (const [d, n] of [["02/10", "Anniversary"], ["05/12", "Mom's birthday"], ["06/17", "Graduation"], ["08/24", "First day of school"], ["09/22", "Surgery"], ["10/14", "Reunion"]]) T.remind(T.day(d + "/2027"), n);
    S.mand.list = [["Plant Closed", "07-05", "07-09"], ["Inventory Week", "08-09", "08-13"], ["Year End Close", "12-27", "12-31"]].flatMap(([name, a, b]) => YEARS.map(y => ({ name, a: y + "-" + a, b: y + "-" + b }))); schedChanged();
    let n = 0; for (const e of BY_ID.values()) if (n < 25 && e.tier === T_OFF && !NO_MAJOR.has(topOf(e.home))) { EVS.set(e.id, T_ON); n++; }
    segments().slice(0, 8).forEach((x, k) => BRKNAME.set(x.a, { name: "Family trip number " + (k + 1), days: [], user: true })); } };
module.exports = { pack, unpack };
if (require.main === module) (async () => {
  const B = await L.open();
  for (const [n, f] of Object.entries(plans)) for (const names of [false, true]) {
    const p = await B.newPage(); await p.evaluate("(" + f + ")()"); const r = await p.evaluate("(" + pack + ")(" + names + ")"), days = await p.evaluate(() => PTO.size), sig = await p.evaluate(() => T.pto());
    // read back in a browser that has never seen the page
    const q = await B.newPage(), back = await q.evaluate("(" + unpack + ")(" + JSON.stringify(r.link.split("#p=")[1]) + ")"), was = await p.evaluate(() => [segments().map(brkTitle).join("|"), T.full()]);
    if (names && was[0] !== back[1]) console.log("  titles differ:\n   " + was[0] + "\n   " + back[1]); if (was[1] !== back[3]) console.log("  days, events or holidays differ");
    console.log(`${n}; names ${names ? "in" : "out"}: ${days} PTO days; JSON ${r.json}; whole plan packed ${r.full}; LINK ${r.link.length} characters, ${Math.ceil(r.link.length / 153)} SMS parts; same days back: ${back[0] === sig}; typed words in it: ${["Surgery", "Dana", "Mom", "Inventory", "Plant", "Family trip", "Reunion"].filter(w => r.text.includes(w)).join(",") || "none"}${p.errors.concat(q.errors).map(e => "; ERR " + e).join("")}`);
    if (names) plans[n].link = r.link; await p.close(); await q.close(); }
  await B.close();
  // What a server hears: a real one, on this machine, with the site's own headers
  const fs = require("fs"), heard = [], csp = /Content-Security-Policy: (.*)/.exec(fs.readFileSync(path.join(L.top, "build/static/_headers"), "utf8"))[1];
  const s = http.createServer((q, r) => { heard.push(q.method + " " + q.url + " referer=" + (q.headers.referer || "none")); r.writeHead(200, { "content-type": "text/html", "content-security-policy": csp, "referrer-policy": "no-referrer" }); r.end(q.url.startsWith("/?") || q.url === "/" ? "<img src=/x.png><a id=a href=/blog>b</a><script>window.h=location.hash.length</script>" : ""); }).listen(8123);
  const br = await L.findPlaywright().chromium.launch({ executablePath: L.findChrome() || undefined, args: ["--no-sandbox"] }), pg = await br.newPage(), h = Object.values(plans)[2].link.split("#")[1];
  await pg.goto("http://localhost:8123/#" + h); console.log("fragment the page can read:", await pg.evaluate(() => window.h)); await pg.click("#a"); await pg.waitForTimeout(200); await br.close(); s.close();
  console.log("requests the server got:\n  " + heard.join("\n  ")); console.log("plan found in any of them:", heard.some(x => x.includes(h.slice(2, 20))));
})().catch(e => { console.error(e); process.exit(1); });
