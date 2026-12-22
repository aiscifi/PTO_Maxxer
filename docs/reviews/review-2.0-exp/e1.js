// E1: load, requests, console, basic flows on the deployed build
const { open } = require("./h.js");
(async () => { const H = await open(); const t0 = Date.now(); const p = await H.page("2026-12-21T18:00:00"); console.log("loaded ms", Date.now() - t0);
  const info = await p.evaluate(() => ({ years: YEARS, label: typeof BUILD_RAW !== "undefined" ? BUILD_RAW : null, dom: document.querySelectorAll("*").length, days: document.querySelectorAll(".day").length, titles: document.querySelectorAll("[title]").length, ids: (() => { const s = {}, d = []; for (const e of document.querySelectorAll("[id]")) { if (s[e.id]) d.push(e.id); s[e.id] = 1; } return d; })(), ls: Object.keys(localStorage), basic: document.body.className, globals: Object.keys(window).length }));
  console.log(JSON.stringify(info));
  console.log("requests", H.log.req.length, [...new Set(H.log.req.map(u => new URL(u).origin))]); console.log(H.log.req.map(u => new URL(u).pathname).join(" "));
  console.log("errors", H.log.err, H.log.con);
  await H.close(); })();
