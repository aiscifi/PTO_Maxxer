// E13: axe-core (WCAG 2.1 A/AA) on the deployed build, Basic and Advanced, light and dark, 1440 and 390; horizontal overflow
const { open } = require("./h.js"); const axe = require("fs").readFileSync(process.env.AXE || "node_modules/axe-core/axe.min.js", "utf8");
(async () => { const tot = {};
  for (const [vpn, vp] of [["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }]]) for (const scheme of ["light", "dark"]) { const H = await open({ vp, scheme }); const p = await H.page("2026-12-21T18:00:00"); await p.addScriptTag({ content: axe }).catch(() => {});
    const has = await p.evaluate(() => typeof axe !== "undefined"); if (!has) { await p.evaluate(axe); }
    for (const state of ["basic", "basic+plan", "advanced+plan", "timeline", "menu-about", "print"]) {
      await p.evaluate(async st => { const sl = ms => new Promise(r => setTimeout(r, ms)); for (const d of document.querySelectorAll("dialog[open]")) d.close();
        if (st === "basic+plan") { document.querySelector('#au-strat button[data-k="bal"], [data-k="bal"]').click(); }
        if (st === "advanced+plan") setMode(false, false); if (st === "timeline") setView(true); if (st === "menu-about") { setView(false); $("menu-about") && $("menu-about").click(); }
        if (st === "print") { for (const d of document.querySelectorAll("dialog[open]")) d.close(); openReq("cal"); } await sl(350); }, state);
      const r = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }); return { v: r.violations.map(v => [v.id, v.impact, v.nodes.length, v.nodes[0].target.join(" ").slice(0, 70), (v.nodes[0].any[0] || v.nodes[0].all[0] || {}).message || ""]), over: document.documentElement.scrollWidth - innerWidth, small: innerWidth <= 400 ? [...document.querySelectorAll("button, a, input, [role=button]")].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.width < 24 || b.height < 24) && b.top < innerHeight && b.bottom > 0; }).length : null }; });
      const key = `${vpn} ${scheme} ${state}`; if (r.v.length || r.over > 0) console.log(key, "overflow", r.over, "under24px", r.small, JSON.stringify(r.v).slice(0, 700)); for (const v of r.v) tot[v[0]] = (tot[v[0]] || 0) + v[2]; if (!r.v.length && r.over <= 0) console.log(key, "clean", r.small === null ? "" : "under24px " + r.small); }
    if (H.log.err.length) console.log("errors", H.log.err.slice(0, 3)); await H.close(); }
  console.log("totals", JSON.stringify(tot)); })().catch(e => { console.error("FAIL", String(e).slice(0, 900)); process.exit(1); });
