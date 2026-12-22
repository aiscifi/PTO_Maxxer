// Harness: serves the deployed site/ folder with its _headers on a local origin, opens it in headless Chrome.
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require(path.join(require("child_process").execSync("npm root -g",{encoding:"utf8"}).trim(), "playwright"));
const SITE = process.env.PTO_SITE_DIR || path.resolve(__dirname, "../../../site");
const hdr = {}; { let on = false; for (const l of fs.readFileSync(SITE + "/_headers", "utf8").split("\n")) { if (l.startsWith("/*")) { on = true; continue; } const m = /^\s+([A-Za-z-]+):\s*(.*)$/.exec(l); if (on && m) hdr[m[1]] = m[2]; } }
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml" };
async function serve() { const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p === "/" || p === "/privacy" || p === "/contact") p = "/index.html"; const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, hdr); return r.end(); } r.writeHead(200, { ...hdr, "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); r.end(fs.readFileSync(f)); });
  await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); return { srv, url: `http://127.0.0.1:${srv.address().port}/` }; }
async function open(opt = {}) { const S = await serve(); const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const ctx = await b.newContext({ viewport: opt.vp || { width: 1440, height: 900 }, colorScheme: opt.scheme || "light", acceptDownloads: true, ...(opt.ctx || {}) });
  const log = { req: [], err: [], con: [] };
  const page = async (now, init) => { const p = await ctx.newPage(); if (now) await p.clock.setFixedTime(new Date(now)); if (init) await p.addInitScript(init);
    p.on("request", q => log.req.push(q.url())); p.on("pageerror", e => log.err.push(String(e.message).slice(0, 300))); p.on("console", m => { if (m.type() === "error" || m.type() === "warning") log.con.push(m.text().slice(0, 300)); });
    await p.goto(S.url + (opt.path || "")); await p.waitForFunction(() => typeof SCN_DEFAULT !== "undefined" && SCN_DEFAULT !== ""); return p; };
  return { S, b, ctx, log, page, close: async () => { await b.close(); S.srv.close(); } }; }
module.exports = { open, SITE };
