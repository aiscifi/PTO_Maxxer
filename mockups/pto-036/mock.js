// PTO-036: mockups of Share, drawn on the real page, dark. Nothing here is built.
//   node mockups/pto-036/mock.js <out folder> [name,...]
"use strict";
const fs = require("fs"), path = require("path"), { launch } = require("../../tools/tests/ui-lib.js"), { pack } = require("./measure.js"), out = process.argv[2] || "out/pto-036", only = process.argv[3]?.split(",");
const pw = require("../../tools/tests/page-lib.js").findPlaywright(), l0 = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async o => { const b = await l0(o), n = b.newContext.bind(b); b.newContext = c => n({ ...c, deviceScaleFactor: 2 }); return b; };
const CSS = `
.nbtn .shi { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.mtog.three { grid-template-columns: repeat(3, 1fr) !important; } 
#shwin { width: min(520px, calc(100vw - 24px)); } #shwin .win-b { display: block; }
.shl { display: grid; gap: 2px; margin: 0; padding: 0; } .shl .prop { margin: 10px 0 2px; padding-top: 10px; border-top: 1px solid var(--line); font-size: 12px; font-weight: 600; color: var(--muted); }
.sho { display: grid; grid-template-columns: 18px 1fr; gap: 0 10px; align-items: center; min-height: 44px; padding: 4px 10px; border-radius: var(--r); cursor: pointer; }
.sho input { grid-row: 1 / 3; margin: 0; width: 16px; height: 16px; accent-color: var(--focus); } .sho b { font-size: 14px; font-weight: 600; line-height: 19px; } .sho small { font-size: 12px; line-height: 16px; color: var(--muted); }
.sho:has(:checked) { background: var(--pick); }
.shw { margin-top: 12px; padding: 12px; border-radius: var(--r); background: var(--bg); font-size: 13px; line-height: 19px; } .shw h3 { margin: 0 0 4px !important; } .shw p { margin: 0; } .shw p + p { margin-top: 6px; }
.shc { display: grid; grid-template-columns: 18px 1fr; gap: 0 10px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line); cursor: pointer; } .shc input { margin: 1px 0 0; width: 16px; height: 16px; accent-color: var(--focus); } .shc b { font-weight: 600; } .shc small { grid-column: 2; font-size: 12px; line-height: 17px; color: var(--muted); }
.shu { margin-top: 8px !important; font: 12px/18px var(--f-data); color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.shk { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; font-size: 13px; font-weight: 600; } .shk .vtog { height: 32px; } .shk .vtog button { font-size: 13px; }
#shwin .win-f { justify-content: flex-end; gap: 8px; } #shwin .win-f .btn { min-width: 104px; min-height: 36px; } .btn.pri { background: var(--ink); color: var(--surface); }
.shbar { display: flex; align-items: center; gap: 8px 12px; flex-wrap: wrap; margin: 10px 0 0; padding: 10px 14px; border: 1px solid var(--focus); border-radius: var(--r); background: var(--surface); font-size: 14px; line-height: 20px; } .shbar div { flex: 1 1 260px; } .shbar span { display: block; font-size: 13px; color: var(--muted); } .shbar .btn { min-height: 34px; }
@media (max-width: 700px) { .mtog.three { grid-template-columns: auto auto auto !important; } .mtog.three button { padding: 0 5px; font-size: 12px; } .mtog.three button span { letter-spacing: -.2px; } #shwin .win-f .btn { flex: 1; min-height: 44px; } .shbar { margin: 10px 16px 0; } .shbar div { flex: 1 0 100%; } .shbar .btn { flex: 1; min-height: 44px; } }
body.viewing .strip > *, body.viewing .lpane { opacity: .45; }   /* as when several Cals are on: nothing to press until the plan is kept */
`;
// o: icon "box" or "dots"; mode "b", "a", "c"; win: the item chosen; names; link; bar: "mine" or "first"
function draw(o) {
  const $ = id => document.getElementById(id); document.head.insertAdjacentHTML("beforeend", "<style>" + o.css + "</style>");
  const I = { box: '<path d="M5.2 6.3H3.9a.9.9 0 0 0-.9.9v6a.9.9 0 0 0 .9.9h8.2a.9.9 0 0 0 .9-.9v-6a.9.9 0 0 0-.9-.9h-1.3M8 10V1.9M5.3 4.5 8 1.8l2.7 2.7"/>', dots: '<circle cx="3.9" cy="8" r="2"/><circle cx="12" cy="3.5" r="2"/><circle cx="12" cy="12.5" r="2"/><path d="M5.7 7.1 10.2 4.5M5.7 8.9l4.5 2.6"/>' };
  $("mnav").insertAdjacentHTML("afterbegin", `<button class="nbtn" type="button" aria-label="Share"${o.win ? ' aria-expanded="true"' : ""}><svg class="shi" viewBox="0 0 16 16">${I[o.icon]}</svg></button>`);
  { const t = $("mtog"); t.classList.add("three"); t.insertAdjacentHTML("beforeend", '<button type="button" data-w="Compare" aria-pressed="false"><span>Compare</span></button>'); if (o.mode === "c") { t.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", k === 2)); } }
  if (o.mode === "a") document.querySelectorAll(".pane *").forEach(e => { if (!e.children.length && e.textContent === "Reset Plan") e.textContent = "Reset All"; }); if (o.mode === "a") document.querySelectorAll(".prp").forEach(e => e.style.visibility = "hidden");   // the Cals are in Compare alone (Lief, 12/31/2026)
  if (o.win) {
    const L = [["web", "PTO Maxxer", "The website, with nothing of yours in it"], ["link", "My Plan", "A link that opens your plan in PTO Maxxer"], ["doc", "Detailed Plan", "A PDF of your breaks, with their dates and events"], null, ["pic", "Picture", "Your calendar as an image, for texts and posts"], ["ics", "Calendar File", "Your breaks, for Google, Outlook and Apple calendars"], ["hr", "HR Request", "Your PTO days and balance, as text"]];
    const names = (o.names ? "checked" : ""), NM = `<label class="shc"><input type="checkbox" ${names}><b>Include Names I Typed</b><small>${o.typed}</small></label>`;
    const W = { web: "<p>The address of the website. Your plan stays in this browser.</p><p class=shu>https://ptomaxxer.com</p>",
      link: `<p>Your PTO days, PTO Balance, schedule, holidays, and the dates of your reminders and Blackout, if any.</p><p>Anyone who has the link can open it, and you can\u2019t take it back.</p><p class="shu">${o.link}</p>` + NM,
      doc: "<p>Your breaks with their dates, PTO days, holidays and events, and your balance.</p>" + NM };
    document.body.insertAdjacentHTML("beforeend", `<dialog class="win" id="shwin"><div class="win-h"><h2>Share</h2><button class="win-x" type="button" aria-label="Close">\u00d7</button></div><div class="win-b">${o.mode === "c" ? '<div class="shk">Which Cal<div class="vtog">' + o.cals.map((c, k) => `<button type="button" aria-pressed="${!k}">${c}</button>`).join("") + "</div></div>" : ""}
      <div class="shl">${L.map(r => r ? `<label class="sho"><input type="radio" name="sh" ${r[0] === o.win ? "checked" : ""}><b>${r[1]}</b><small>${r[2]}</small></label>` : '<div class="prop">Proposed</div>').join("")}</div>
      <div class="shw"><h3>What They Will See</h3>${W[o.win]}</div></div><div class="win-f">${o.win === "doc" ? '<button class="btn" type="button">Save PDF</button>' : '<button class="btn" type="button">Copy Link</button>'}<button class="btn pri" type="button">Share\u2026</button></div></dialog>`);
    $("shwin").showModal(); document.activeElement?.blur();
  }
  if (o.bar) { document.body.classList.add("viewing"); const B = { mine: ["You\u2019re viewing a shared plan.", "Your own plan hasn\u2019t changed.", "Back to My Plan", "Compare with Mine"], first: ["You\u2019re viewing a shared plan.", "Keep it to make changes, or start with an empty calendar.", "Start My Own", "Keep This Plan"] }[o.bar];
    $("moved").insertAdjacentHTML("afterend", `<div class="shbar"><div><b>${B[0]}</b><span>${B[1]}</span></div><button class="btn" type="button">${B[2]}</button><button class="btn pri" type="button">${B[3]}</button></div>`); }
}
const named = () => { S.bal[YEAR].grant = 15; ptoChanged(); T.auto("two"); T.remind(T.day("09/22/2027"), "Surgery"); S.mand.list = [{ name: "Inventory Week", a: "2027-08-09", b: "2027-08-13" }]; schedChanged(); const x = segments().find(x => x.p.length > 3) || segments().find(x => x.p.length); BRKNAME.set(x.a, { name: "Trip with Dana", days: [], user: true }); ptoChanged(); scnKeep(); };
const plain = () => { S.bal[YEAR].grant = 15; ptoChanged(); T.auto("two"); const x = segments().find(x => x.p.length > 3) || segments().find(x => x.p.length); BRKNAME.set(x.a, { name: "Trip with Dana", days: [], user: true }); ptoChanged(); scnKeep(); };
const sent = () => { const r = PERS.find(p => p.name === "Surgery"); if (r) { r.name = "Reminder"; r.named = false; for (const [, e] of r.ev) if (e) e.n = "Reminder"; } S.mand.list.forEach(r => r.name = "Blackout"); schedChanged(); BRKNAME.clear(); ptoChanged(); };   // what a link without the names opens as
const two = () => { scnKeep(); const d = snapshot(); scnCopyTo(1); T.auto("long"); SCN.list[1].name = "Shared"; scnKeep(); scnShow(0); scnFlip(1); ptoChanged(); };
const J = [   // name, width, dark mode's state, basic, options
  ["head-basic", 1440, [named], true, { icon: "dots", mode: "b" }], ["head-advanced", 1440, [named], false, { icon: "dots", mode: "a" }], ["head-compare", 1440, [named], false, { icon: "dots", mode: "c" }], ["head-apple", 1440, [named], true, { icon: "box", mode: "b" }], ["head-1024", 1024, [named], false, { icon: "dots", mode: "a" }],
  ["share-website", 1440, [named], true, { icon: "dots", mode: "b", win: "web" }], ["share-link", 1440, [named], true, { icon: "dots", mode: "b", win: "link" }], ["share-link-names", 1440, [named], true, { icon: "dots", mode: "b", win: "link", names: true }], ["share-detailed", 1440, [named], false, { icon: "dots", mode: "a", win: "doc" }], ["share-compare", 1440, [named, two], false, { icon: "dots", mode: "c", win: "link", cals: ["Cal A", "Shared"] }],
  ["phone-button", 390, [plain], true, { icon: "box", mode: "b" }], ["phone-share", 390, [plain], true, { icon: "box", mode: "b", win: "link" }], ["phone-open", 390, [plain, sent], true, { icon: "box", mode: "b", bar: "first" }],
  ["open-mine", 1440, [named, sent], true, { icon: "dots", mode: "b", bar: "mine" }], ["open-first", 1440, [named, sent], true, { icon: "dots", mode: "b", bar: "first" }], ["open-compare", 1440, [named, two], false, { icon: "dots", mode: "c" }],
];
(async () => {
  fs.mkdirSync(out, { recursive: true }); const L = await launch();
  await Promise.all(J.filter(j => !only || only.includes(j[0])).map(async ([n, w, st, basic, o]) => {
    const p = await L.show([n, "*", st], { w, dark: true, basic });
    const { link } = await p.evaluate("(" + pack + ")(" + !!o.names + ")");
    await p.evaluate(([f, o]) => (0, eval)("(" + f + ")")(o), [draw.toString(), { ...o, css: CSS, link, typed: (w < 700 ? "Trip with Dana" : "Trip with Dana, Surgery, Inventory Week") + ". Unless you include them, only the dates show." }]);
    if (n === "share-link") console.log("names in the picture of a sent plan:", await p.evaluate(() => PERS.map(x => x.name).join()));
    await p.evaluate(() => { for (const e of document.querySelectorAll("*")) if (e.scrollTop) e.scrollTop = 0; scrollTo(0, 0); }); await p.waitForTimeout(250); await p.screenshot({ path: path.join(out, n + ".png"), ...(n.startsWith("head") ? { clip: { x: 0, y: 0, width: w, height: 64 } } : {}) });
    console.log(n, "link", link.length, "overflow", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), p.errors.join("; ")); await p.context().close(); }));
  // The sheets: each picture under what it shows
  const Z = { "1-button": [1, [["head-basic", "Basic on Windows or Android: three connected dots"], ["head-advanced", "Advanced"], ["head-compare", "Compare"], ["head-apple", "On a Mac, iPhone or iPad: the box with an upward arrow"]]], "2-share-window": [2, [["share-website", "The Share window opens on the website: nothing of yours"], ["share-link", "A link with your plan: what goes, and the names left out"], ["share-detailed", "The Detailed Plan, from Advanced"], ["share-compare", "In Compare, which Cal to share"]]],
    "3-open-a-link": [2, [["open-mine", "1. Opening a link when you have a plan: yours is untouched"], ["open-compare", "2. After Compare with Mine: it stands beside yours"], ["open-first", "Opening a link on a first visit"]]], "4-phone": [3, [["phone-button", "The button on an iPhone"], ["phone-share", "The Share window"], ["phone-open", "Opening a link"]]] };
  if (!only) { const b = await pw.chromium.launch({ args: ["--no-sandbox"], executablePath: require("../../tools/tests/page-lib.js").findChrome() || undefined }), c = await b.newContext({ viewport: { width: 1500, height: 100 } });
    for (const [n, [cols, l]] of Object.entries(Z)) { const p = await c.newPage(), ph = cols === 3; await p.setViewportSize({ width: ph ? 1000 : cols === 1 ? 1200 : 1500, height: 100 });
      await p.setContent(`<body style="margin:0;padding:24px;background:#05070b;color:#E7EBF3;display:grid;grid-template-columns:repeat(${cols},1fr);gap:24px;font:600 15px/22px sans-serif">${l.map(([f, t]) => `<figure style="margin:0"><figcaption style="margin-bottom:8px">${t}</figcaption><img style="width:100%;border:1px solid #2A3344;border-radius:6px;box-sizing:border-box" src="data:image/png;base64,${fs.readFileSync(path.join(out, f + ".png")).toString("base64")}"></figure>`).join("")}`);
      await p.screenshot({ path: path.join(out, "sheet-" + n + ".png"), fullPage: true }); } await b.close(); }
  await L.close();
})();
