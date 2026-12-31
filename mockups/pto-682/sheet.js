// Joins the pictures of mock.js into the two sheets Lief is shown: node mockups/pto-682/sheet.js <folder of pictures> <out folder>
"use strict";
const fs = require("fs"), path = require("path"), { launch } = require("../../tools/tests/ui-lib.js"); const [, , src, to] = process.argv;
const im = (n, c = "") => { const b = fs.readFileSync(path.join(src, n + ".png")); return `<figure><img style="width:${b.readUInt32BE(16) / 2}px" src="data:image/png;base64,${b.toString("base64")}"><figcaption>${c}</figcaption></figure>`; };
const css = `<style>body{margin:0;padding:28px 32px;background:#0b0f15;color:#e8edf5;font:14px/1.45 "Public Sans",system-ui,sans-serif;width:max-content}h1{font-size:20px;margin:0 0 20px}h2{font-size:15px;margin:0 0 10px}h2 em{font-style:normal;color:#56d391;margin-left:8px}section{margin:0 0 30px}.r{display:flex;gap:20px;align-items:flex-start}figure{margin:0}img{display:block}figcaption{color:#9aa6b8;font-size:12.5px;margin-top:6px}</style>`;
const S = {
  "strategy-options-dark": ["In place of the Strategy thermometer", [
    ["A. Arrows", 1, [["A-rest-basic-1440", "Basic"], ["A-rest-adv-1440", "Advanced"], ["A-list-basic-1440", "Basic, the name pressed"], ["A-list-adv-1440", "Advanced, the name pressed"]]],
    ["B. Break shapes", 0, [["B-rest-basic-1440", "Basic"], ["B-rest-adv-1440", "Advanced"], ["B-ext-basic-1440", "Basic, Weekends"], ["B-ext-adv-1440", "Advanced, Weekends"]]],
    ["C. Menu", 0, [["C-rest-basic-1440", "Basic"], ["C-rest-adv-1440", "Advanced"], ["C-list-basic-1440", "Basic, open"], ["C-list-adv-1440", "Advanced, open"]]]]],
  "one-button-dark": ["In place of Generate, Regenerate and Reset", [
    ["1. Plan arrows", 1, [["A-go-basic-1440", "No plan yet"], ["A-p1-basic-1440", "Generate pressed"], ["A-rest-basic-1440", "Right arrow: another plan"], ["A-plans-basic-1440", "The name pressed"]]],
    ["2. Click-through", 0, [["A-go-basic-1440", "No plan yet"], ["G1-on-basic-1440", "Generate pressed: the plan is on"], ["A-go-basic-1440", "Reset pressed: the plan is gone"]]],
    ["3. One menu", 0, [["A-go-basic-1440", "No plan yet"], ["G3-on-basic-1440", "After Another Plan"], ["G3-list-basic-1440", "Open"]]]]],
  "phone-dark": ["Phone, 390 px wide", [["", 0, [["A-rest-basic-390-full", "Basic"], ["A-list-adv-390-full", "Advanced, the strategy's name pressed"]]]]] };
(async () => { const L = await launch(), os = require("os"); fs.mkdirSync(to, { recursive: true });
  const { chromium } = require(require("child_process").execSync("npm root -g", { encoding: "utf8" }).trim() + "/playwright"), b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  for (const [n, [t, rows]] of Object.entries(S)) { const p = await b.newPage({ viewport: { width: 1250, height: 100 }, deviceScaleFactor: 2 }); await p.setContent(css + `<h1>${t}</h1>` + rows.map(([h, rec, f]) => `<section>${h ? `<h2>${h}${rec ? "<em>Recommended</em>" : ""}</h2>` : ""}<div class="r">${f.map(x => im(...x)).join("")}</div></section>`).join("")); await (await p.$("body")).screenshot({ path: path.join(to, n + ".png") }); await p.close(); }
  await b.close(); await L.close(); })();
