// Joins the crops into one numbered before-and-after sheet, dark.   node mockups/pto-691/sheet.js <folder of mock.js> <out folder>
"use strict";
const fs = require("fs"), path = require("path"), [dir, out] = process.argv.slice(2);
const { findPlaywright, findChrome } = require("../../tools/tests/page-lib.js");
// title, tool, note, before, after, crop [x, y, w, h] before and after
const R = [
  ["1. Names in a day keep whole words", "Impeccable", "Basic. A name gets a third line where the day has room.", "planned-basic-now", "planned-basic-safe", [490, 290, 460, 190], [490, 285, 460, 190]],
  ["2. Small marks in the page's own typeface, larger", "Both tools", "Basic and Advanced. PTO, DEC, days left and the month's PTO count were 8 to 11px in a second typeface.", "planned-basic-now", "planned-basic-safe", [16, 240, 460, 210], [16, 235, 460, 210]],
  ["3. Everyday event names are quieter than holidays", "Both tools", "Basic. Days off, PTO and holidays keep the bright text.", "planned-basic-now", "planned-basic-safe", [964, 240, 460, 310], [963, 235, 460, 310]],
  ["4. One 12px gap between the settings, the rows and the months", "Unslop", "Basic and Advanced. Gaps were 8, 12, 14 and 17px. The Planner cards keep the 15px you approved.", "planned-advanced-now", "planned-advanced-safe", [300, 150, 700, 230], [300, 150, 700, 230]],
  ["5. The Holidays link starts at the left, as the others do", "Both tools", "Basic and Advanced.", "planned-basic-now", "planned-basic-safe", [576, 66, 580, 160], [576, 66, 580, 160]],
  ["6. No day is selected when the page opens", "Impeccable", "Basic and Advanced. The yellow ring on January 1 is the first thing seen, and nobody chose it.", "empty-basic-now", "empty-basic-safe", [16, 240, 460, 210], [16, 235, 460, 210]],
  ["7. PTO Boost says what its figure means", "Impeccable", "Your call: on 12/28 you chose one value in this box.", "planned-basic-now", "planned-basic-all", [1144, 66, 288, 160], [1144, 66, 288, 160]],
  ["8. A quieter Legend button", "Both tools", "Your call: you asked for a more visible button on 12/06.", "planned-basic-now", "planned-basic-all", [1000, 740, 430, 150], [1000, 740, 430, 150]],
];
(async () => { fs.mkdirSync(out, { recursive: true }); const exe = findChrome(), b = await findPlaywright().chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
  const uri = n => "data:image/png;base64," + fs.readFileSync(path.join(dir, n + ".png")).toString("base64");
  const crop = (n, [x, y, w, h], W) => { const k = W / w; return `<div style="width:${W}px;height:${h * k}px;background:url(${uri(n)}) ${-x * k}px ${-y * k}px/${1440 * k}px auto;border-radius:6px"></div>`; };
  const css = "body{margin:0;padding:32px;background:#07090d;color:#e7ebf3;font:15px/1.45 'Public Sans',Arial,sans-serif}h2{font-size:19px;margin:0}p{margin:2px 0 10px;color:#9aa3b6}section{margin-bottom:34px}.p{display:flex;gap:20px}small{display:block;color:#9aa3b6;margin-bottom:4px;font-size:13px}";
  const shoot = async (list, f) => { const p = await b.newPage({ viewport: { width: 1284, height: 100 }, deviceScaleFactor: 1.5 }); await p.setContent(`<style>${css}</style>` + list.map(([t, tool, note, x, y, c, d]) => { const W = Math.min(600, c[2] * 1.3); return `<section><h2>${t}</h2><p>${tool}. ${note}</p><div class="p"><div><small>Now</small>${crop(x, c, W)}</div><div><small>Suggested</small>${crop(y, d, W)}</div></div></section>`; }).join("")); await p.screenshot({ path: path.join(out, f), fullPage: true }); };
  await shoot(R.slice(0, 6), "suggestions-1-to-6-dark.png"); await shoot(R.slice(6), "suggestions-7-and-8-dark.png"); await b.close();
  for (const m of ["basic", "advanced"]) fs.copyFileSync(path.join(dir, `planned-${m}-all.png`), path.join(out, `${m}-with-all-8-dark.png`));
})();
