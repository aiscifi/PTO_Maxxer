// PTO-713, a mockup only: node mockups/pto-713/start-here.js <out folder>. The page as built, with each cue drawn over it.
"use strict";
const path = require("path"), fs = require("fs"), { launch } = require("../../tools/tests/ui-lib.js"), out = process.argv[2] || __dirname;
const ONE = `.strip > #p-days.panel { border-color: var(--line) !important; box-shadow: none !important; } .cell.entry:focus-within { outline: none !important; }`;
const HI = `#mcg2027 { border: 2px solid var(--focus) !important; }`;
const CUES = [
  ["a-label", "A (recommended): one highlight and a label", ONE + HI + ` #p-days .meter { position: relative; } #p-days .meter::after { position: absolute; top: 100%; left: 0; white-space: nowrap; content: "\\2191  Start Here"; display: block; box-sizing: border-box; width: 77px; margin-top: 2px; border-radius: 4px; background: var(--focus); color: #0E121A; font: 700 11px/16px var(--f-body); text-align: center; }`],
  ["b-sentence", "B: one highlight and a sentence", ONE + HI + ` #p-days .meter { position: relative; } #p-days .meter::after { position: absolute; top: 100%; left: 0; white-space: nowrap; content: "Start here: enter your PTO days"; display: block; margin-top: 2px; font: 600 12px/16px var(--f-body); color: var(--focus); }`],
  ["c-after", "Either one, once the number is changed", ONE, true],
];
(async () => { const L = await launch(), shots = []; let sheet; fs.mkdirSync(out, { recursive: true });
  for (const basic of [true, false]) for (const [n, title, css, type] of CUES) { const p = await L.show(["x", "a", []], { w: 1440, dark: true, basic }); await p.addStyleTag({ content: css });
    if (type) { await p.locator("#mcg2027 input").fill("16"); await p.evaluate(() => document.activeElement.blur()); }
    const c = await p.context().newCDPSession(p); await c.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false }); await p.mouse.move(700, 600); await p.waitForTimeout(150);
    const shot = (await p.screenshot({ clip: { x: 8, y: 66, width: 572, height: 160 } })).toString("base64"); shots.push([title + (basic ? ", Basic" : ", Advanced"), shot]); await p.context().close(); }
  sheet = await L.show(["x", "a", []], { w: 1200, h: 660, dark: true }); await sheet.setContent(`<body style="margin:0;padding:16px;background:#0E121A;color:#E7EBF3;font:600 15px 'Public Sans',sans-serif;display:grid;grid-template-columns:572px 572px;grid-auto-flow:column;grid-template-rows:repeat(3,auto);gap:18px">${shots.map(([t, b]) => `<div><div style="margin:0 0 6px 8px">${t}</div><img width="572" src="data:image/png;base64,${b}"></div>`).join("")}`);
  const c = await sheet.context().newCDPSession(sheet); await c.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 640, deviceScaleFactor: 2, mobile: false }); await sheet.screenshot({ path: path.join(out, "start-here-dark.png"), fullPage: true }); await L.close(); })();
