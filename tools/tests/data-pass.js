// PTO-494 (chat 99): the data pass. The page test reads the frozen 2027-2028 block (PTO-252), so a change to build/source was
// never loaded by any test. This builds the block from build/source as build/build.sh does (page-lib.js, PTO_DATA=source),
// loads the page once and checks two things: no page error, and the default (Federal) schedule holds every federal holiday of
// the window as 5 U.S.C. 6103 observes it (a Saturday holiday on the Friday before, a Sunday one on the Monday after).
// The schedule may also carry a fixed holiday's own date beside its observed day, and Jan 1 after the window (the lead-out).
// PTO-532 (chat 105): and every theme of themes.tsv: a tile each, its colors on the body in its own mode, its picture and print named from
// THEME_DIR (not in the page), nothing shown in the other mode, About's credit.
// tools/tests/run runs it on a commit that changes build/source or build/scripts. Usage: node data-pass.js [--script <script.js>]
"use strict";
process.env.PTO_DATA = process.env.PTO_DATA || "source";
const { open } = require("./page-lib.js");
const args = process.argv.slice(2), script = args.includes("--script") ? args[args.indexOf("--script") + 1] : null;
function fed(y) {
  const D = (m, d) => new Date(Date.UTC(y, m, d)), iso = d => d.toISOString().slice(0, 10);
  const nth = (m, wd, n) => { const f = D(m, 1).getUTCDay(); return D(m, 1 + ((wd - f + 7) % 7) + 7 * (n - 1)); };
  const last = (m, wd) => { const l = D(m + 1, 0); return D(m, l.getUTCDate() - ((l.getUTCDay() - wd + 7) % 7)); };
  const obs = d => { const w = d.getUTCDay(); return new Date(d.getTime() + (w === 6 ? -864e5 : w === 0 ? 864e5 : 0)); };
  const fixed = [[0, 1], [5, 19], [6, 4], [10, 11], [11, 25]];
  const want = [...fixed.map(([m, d]) => obs(D(m, d))), nth(0, 1, 3), nth(1, 1, 3), last(4, 1), nth(8, 1, 1), nth(9, 1, 2), nth(10, 4, 4)].map(iso);
  const ny = new Date(Date.UTC(y + 1, 0, 1)); if (ny.getUTCDay() === 6) want.push(iso(obs(ny)));   // next year's New Year's Day, observed on Dec 31
  return { want, own: fixed.map(([m, d]) => iso(D(m, d))) };
}
(async () => {
  const t0 = Date.now(), H = await open({ script }), p = await H.newPage(), F = [];
  const got = await p.evaluate(() => { applyScenario(null); return { years: YEARS, days: BANK.filter(h => S.bank[h.id]).map(h => isoOf(h.i)) }; });
  const ys = got.years, first = `${ys[0]}-01-01`, lead = `${ys[ys.length - 1] + 1}-01-01`, have = new Set(got.days), want = new Set(), ok = new Set([lead]);
  for (const y of ys) { const f = fed(y); f.want.forEach(d => { if (d >= first) want.add(d); }); f.own.forEach(d => ok.add(d)); }
  for (const d of want) if (!have.has(d)) F.push(`the Federal schedule lacks ${d}`);
  for (const d of have) if (!want.has(d) && !ok.has(d)) F.push(`the Federal schedule holds ${d}, which is no federal holiday`);
  const th = await p.evaluate(() => { const out = [], B = document.body, tiles = [...$("theme-g").children].map(b => b.dataset.id);
    for (const t of META.themes || []) { const o = { id: t.id, f: [] }; setArt(t.id);
      if (!tiles.includes(t.id)) o.f.push("no tile");
      if (!B.classList.contains("art")) o.f.push(`not shown after choosing it`);
      if (isDark() !== (t.mode === "dark")) o.f.push(`the page did not turn ${t.mode}`);
      for (const k of ["paper", "panel", "surface", "muted"]) if (B.style.getPropertyValue("--" + k) !== t[k]) o.f.push(`--${k} is not ${t[k]}`);
      if (B.style.getPropertyValue("--art") !== `url("${THEME_DIR}${t.img}")`) o.f.push("--art does not name its picture in THEME_DIR");
      if ([t.img, t.full, t.thumb].some(f => /^data:/.test(f))) o.f.push("the picture, print or thumbnail is in the page");   // PTO-692: the thumbnail is a file too
      o.credit = t.credit;   // PTO-561: About is the site page now; its credit is checked below, in the page pages.py writes
      $("theme").click(); if (B.classList.contains("art")) o.f.push("still shown in the other mode"); if ($("theme-dk").hidden) o.f.push("no note in the other mode"); $("theme").click();
      out.push(o); }
    // PTO-626: a color theme (colors.tsv) has a tile and a row for each mode, holds in both, takes a picture theme's place, and every text reads on its ground at 4.5:1
    const rgb = v => { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = v => { const [r, g, b] = rgb(v).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    for (const id of new Set((META.colors || []).map(p => p.id))) { const o = { id, f: [], credit: "" }; setArt((META.themes || [])[0]?.id); setArt(id); if (B.classList.contains("art")) o.f.push("the picture theme is still on");
      for (const m of ["light", "dark"]) { modeTo(m); const p = META.colors.find(p => p.id === id && p.mode === m); if (!p) { o.f.push(`no ${m} row`); continue; } if (!document.querySelector(`#theme-g [data-id="${id}"][data-m="${m}"][aria-checked="true"]`)) o.f.push(`its ${m} tile is not the chosen one`);
        const v = k => getComputedStyle(ROOT).getPropertyValue("--" + k).trim(); for (const k in p) if (!["id", "name", "mode"].includes(k) && v(k.replace(/_/g, "-")).toLowerCase() !== p[k].toLowerCase()) o.f.push(`${m}: --${k} is not ${p[k]}`);
        for (const [a, b] of [["ink", "bg"], ["ink", "surface"], ["ink", "off"], ["muted", "bg"], ["muted", "surface"], ["muted", "off"], ["pto_ink", "pto"], ["legal_ink", "c_legal"], ["onb", "streak"], ["focus", "surface"], ["focus", "bg"], ["warn", "surface"]]) if (con(p[a], p[b]) < 4.5) o.f.push(`${m}: ${a} on ${b} is ${con(p[a], p[b]).toFixed(2)}:1`); }
      out.push(o); }
    setArt(null); return out; });
  for (const o of th) for (const f of o.f) F.push(`theme ${o.id}: ${f}`);
  { const ab = require("path").join(__dirname, "../../build/static/about.html"), fs = require("fs"), esc = x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
    if (fs.existsSync(ab)) { const a = fs.readFileSync(ab, "utf8"); for (const o of th) if (o.credit && !a.includes(esc(o.credit))) F.push(`theme ${o.id}: /about does not credit it`); } }   // PTO-561 (chat 107): build/build.sh writes it
  // PTO-707 (Lief, 12/31/2026): every day a state's offices close has its event, tied to the state or a national one; a Company Holidays row stands for itself, and no event is rooted in the Confederacy (Lief, chat 34)
  for (const f of await p.evaluate(() => STATES.flatMap(s => (ST_DAYS.get(s.k) || []).filter(d => !BANK.some(h => h.i === d.i) && !/Confederate|Jefferson Davis/.test(d.n) && !(d.e instanceof Ent && d.e.sts.includes(s.k))).map(d => `${s.name}: ${d.n}, ${isoOf(d.i)}, has no event of the state's (state_days_added.tsv)`)))) F.push(f);
  // PTO-709 (Lief, 12/31/2026): State and Local filtered by Louisiana, and the search for it, show what is tied to the state: Mardi Gras, and no national event such as Good Friday
  for (const f of await p.evaluate(() => { const F = [], P = META.placeLists[0], la = ST_BY["US-LA"].k; OPEN.clear(); OPEN.add("usobs"); OPEN.add(P); SF.add(la); PGL.set(P, 1e4); renderTree();
    const names = [...document.querySelectorAll("#tree .stf ~ .row .en")].map(e => e.textContent), want = rowsOf(e => e instanceof Ent && e.ps.includes(P) && e.sts.includes(la)).map(r => r[1].n); SF.clear(); OPEN.clear(); PGL.clear(); renderTree();
    if (names.length < 10 || names.slice().sort().join() !== want.sort().join()) F.push(`State and Local filtered by Louisiana lists ${names.length} rows, ${want.length} are tied to it`);
    $("q").value = "Louisiana"; $("q").dispatchEvent(new Event("input")); const found = HITS.map(h => h.e.n); $("q").value = ""; $("results").hidden = true;
    for (const [w, l] of [["the filter", names], ["the search", found]]) { if (!l.some(n => n.startsWith("Mardi Gras"))) F.push(`${w} for Louisiana lacks Mardi Gras`); if (l.includes("Good Friday")) F.push(`${w} for Louisiana holds Good Friday`); }
    return F; })) F.push(f);
  for (const e of p.errors) F.push("page error: " + e);
  await H.close();
  const s = `${((Date.now() - t0) / 1000).toFixed(0)}s`;
  if (F.length) { console.log(`data pass: ${F.length} FAILED on the tables as built (${ys.join(", ")}), ${s}`); for (const f of F) console.log("  - " + f); process.exit(1); }
  console.log(`data pass: the tables as built load without error; the Federal schedule holds the ${want.size} federal holidays of ${ys.join(", ")}; ${th.length} themes check; ${s}`);
})().catch(e => { console.error("data pass: " + String(e && e.stack || e).slice(0, 600)); process.exit(1); });
