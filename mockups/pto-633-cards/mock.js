// PTO-633: a picture of the Planner's cards, not the page: 15px between cards, the month on a tab over its first day, no month line, more room in the band. node mock.js <out.png>
const { launch } = require("../../tools/tests/ui-lib.js");
const css = `.sugs { gap: 15px !important; } .bkw { gap: 13px !important; } .bkw .bkr { margin-left: -8px !important; }
.bkd { grid-auto-rows: 38px !important; } .bkd > .hm { padding: 0 !important; overflow: hidden; } .bkd > .hm.au { padding: 0 !important; }
.bkd > .m1 { margin-left: 0 !important; } .bkd > .m1::before { content: none !important; }
.bkd .mo { position: absolute !important; top: 0 !important; left: 0; right: 0; height: 11px; font: 700 9px/11px var(--f-body) !important; letter-spacing: .02em !important; text-align: center; background: var(--bg); color: var(--ink); }
.bkd.m .mo { font-size: 8.5px !important; }
.bkd.m > .hm { border-radius: 5px 5px 3px 3px !important; } .bkd .mo { border-radius: 5px 5px 0 0; }`;
const set = () => { for (const r of [[1, 11, 15], [1, 19, 22], [1, 25, 29], [2, 1, 5], [2, 8, 12]]) for (let k = r[1]; k <= r[2]; k++) T.click(T.day(`${String(r[0]).padStart(2, "0")}/${String(k).padStart(2, "0")}/2027`));
  T.click(T.day("10/29/2027")); T.click(T.day("11/01/2027")); T.click(T.day("07/02/2027")); goPane("max"); };
(async () => { const L = await launch(), W = 384;
  const p = await L.show(["mock", "a", [set, () => { for (const s of document.querySelectorAll(".bkd")) for (const e of s.querySelectorAll(".hm")) { const t = e.title.match(/^([A-Z][a-z]{2}) /); e.querySelector(".mo").textContent = t ? t[1] : e.querySelector(".mo").textContent; } }]], { w: 1440, h: 1200, dark: true });
  await p.addStyleTag({ content: css }); await p.evaluate(() => { const e = [...document.querySelectorAll(".ttl > span")].find(e => /Presidents/.test(e.textContent)); e.textContent = "MLK +2"; e.nextSibling?.remove(); });   // the page's own rule for two names that do not fit
  await p.mouse.move(700, 20); await p.waitForTimeout(200); const b = await p.locator("#lpane").boundingBox();
  console.log(await p.evaluate(() => { const c = [...document.querySelectorAll(".bk")].map(e => e.getBoundingClientRect()), f = [...document.querySelectorAll(".bkd > *")].slice(0, 60).map(e => getComputedStyle(e).fontSize); return JSON.stringify([c[1].top - c[0].bottom, c.map(r => Math.round(r.height)), [...new Set(f)], [...document.querySelectorAll(".ttl span")].map(e => [e.textContent, e.scrollWidth > e.clientWidth])]); }));
  const s = await (await p.context().newCDPSession(p)).send("Page.captureScreenshot", { clip: { ...b, scale: 2 } }); require("fs").writeFileSync(process.argv[2], Buffer.from(s.data, "base64")); await L.close(); })();
