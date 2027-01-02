// PTO-629: opens the page as it is published (its own typefaces, the current tables, the theme pictures) in a state of ui-states.js. Used by ui.js and look.js.
"use strict";
const fs = require("fs"), path = require("path");
const { install, top, findPlaywright, findChrome } = require("./page-lib.js");
const STATES = require("./ui-states.js"), B = path.join(top, "build"), HOST = "http://pto.test/", NOW = process.env.PTO_NOW || "2026-12-27T12:00:00";

function html(script) {
  const rd = f => fs.readFileSync(path.join(B, f), "utf8"), faces = [];
  for (const [fam, stem, ws] of [["Familjen Grotesk", "familjen-grotesk", [500, 700]], ["Public Sans", "public-sans", [400, 500, 600, 700]], ["IBM Plex Mono", "ibm-plex-mono", [400, 500, 600]]])
    for (const w of ws) faces.push(`@font-face{font-family:'${fam}';font-weight:${w};src:url(/fonts/${stem}-latin-${w}-normal.woff2) format('woff2')}`);
  return rd("page/template.html").replace("/*FONTS*/", () => faces.join("\n")).replace("/*JSPDF*/", () => rd("vendor/jspdf.umd.min.js")).replace("/*SCRIPT*/", () => fs.readFileSync(script || path.join(B, "page/script.js"), "utf8"))
    .replace("/*DATA*/", () => rd("work/data2.js").replace(/<\//g, "<\\/"));
}
async function launch(o = {}) {
  const pw = findPlaywright(); if (!pw) throw new Error("playwright is not installed (npm i -g playwright)");
  const exe = findChrome(), body = html(o.script), browser = await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
  // One page in one state. w, h: the window; dark: the mode; theme: a theme's id; a window under 700px wide is a phone, with a finger
  const show = async ([name, , steps], { w = 1440, h = 900, dark = false, theme = "", mode = "adv" } = {}) => {
    const phone = w < 700, ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : h }, reducedMotion: "reduce", colorScheme: dark ? "dark" : "light", hasTouch: phone, isMobile: phone });
    const page = await ctx.newPage(); page.errors = []; page.on("pageerror", e => page.errors.push(`${name}: ${e.message}`)); page.setDefaultTimeout(4000);
    await page.route("**/*", r => { const u = new URL(r.request().url()); if (u.host !== "pto.test") return r.abort(); if (u.pathname === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body });
      const f = u.pathname.startsWith("/fonts/") ? path.join(B, "vendor", u.pathname) : path.join(B, "source", path.basename(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    await page.clock.setFixedTime(new Date(NOW)); await page.goto(HOST); await page.waitForFunction(() => typeof SUGS !== "undefined" && SCN_DEFAULT !== "");
    await page.evaluate(`(${install.toString()})(); EVERY = false; renderSugs(); setMode("${mode}", false);`); if (theme) await page.evaluate(t => setArt(t), theme);
    for (const s of steps) {
      if (typeof s === "function") await page.evaluate(`(${s.toString()})()`);
      else if (typeof s === "string") await page.locator(s).first().click();
      else if (s.type) { await page.locator(s.type[0]).fill(s.type[1]); }
      else if (s.right) await page.locator(s.right).first().click({ button: "right" });
      else if (s.hover) { if (!phone) await page.locator(s.hover).first().hover(); }   // a finger does not hover
      else if (s.wait) await page.waitForTimeout(s.wait);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(phone ? 450 : 120); return page;   // a phone's panes slide in
  };
  // Joins pictures into one, each under its name
  const sheet = async (files, to, cols) => { const p = await browser.newPage({ viewport: { width: 1920, height: 100 } });
    await p.setContent(`<body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;font:14px sans-serif">${files.map(f => `<figure style="margin:0"><figcaption>${path.basename(f, ".png")}</figcaption><img style="width:100%;border:1px solid #999;box-sizing:border-box" src="data:image/png;base64,${fs.readFileSync(f).toString("base64")}"></figure>`).join("")}`);
    await p.screenshot({ path: to, fullPage: true }); await p.close(); };
  // Lief, 12/30/2026: the page in a frame that its host widens and narrows, as the preview's side panel does going to full screen. No state shows it: each opens at its own width.
  // Returns, after each new width, the width, the tabs selected and the panes shown at the left. The host reads the frame's size at once, as a real one does: then Chrome sends no matchMedia "change"
  const framed = async (widths, tab = "") => { const ctx = await browser.newContext({ viewport: { width: 1800, height: 900 } }), h = await ctx.newPage(), out = [];
    await h.route("**/*", r => { const p = new URL(r.request().url()).pathname; return p === "/host" ? r.fulfill({ contentType: "text/html", body: `<body style="margin:0"><iframe id="f" src="/" style="border:0;height:900px;width:${widths[0]}px"></iframe>` }) : p === "/" ? r.fulfill({ contentType: "text/html; charset=utf-8", body }) : r.fulfill({ status: 404, body: "" }); });
    await h.goto(HOST + "host"); const f = h.frames()[1]; await f.waitForFunction(() => typeof SUGS !== "undefined" && SCN_DEFAULT !== ""); await f.evaluate(() => setMode("adv", false));
    for (const w of widths) { await h.evaluate(w => { const e = document.getElementById("f"); e.style.width = w + "px"; e.offsetWidth; }, w); await h.waitForTimeout(400);
      out.push(await f.evaluate(() => { const on = q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length); return { w: innerWidth, tabs: on('#ltabs [aria-selected="true"]').map(e => e.dataset.t), panes: on(".left > .pane").map(e => e.dataset.p) }; }));
      if (tab) await f.evaluate(t => document.querySelector(`#ltabs [data-t="${t}"]`).click(), tab); }
    await ctx.close(); return out; };
  return { show, sheet, framed, close: () => browser.close() };
}
// Runs jobs a few at a time
async function pool(jobs, n = 4) { let k = 0; await Promise.all(Array.from({ length: n }, async () => { while (k < jobs.length) await jobs[k++](); })); }
// The modes a state opens in: Basic, Advanced, Compare (PTO-653), or the first two
const MODES = { b: ["basic"], a: ["adv"], c: ["cmp"], "*": ["basic", "adv"] };
module.exports = { STATES, MODES, launch, pool };
