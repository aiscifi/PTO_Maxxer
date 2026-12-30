// PTO-670: three ways to show Day Details in real time, drawn on the page itself (nothing in build/page/ changes). node mock.js <out folder>
//   a: the Cal row says it in two lines. b: Day Details in the Events tab follows the day. c: a Day Details button beside Legend opens a live panel.
"use strict";
const fs = require("fs"), path = require("path"), { launch, STATES } = require("../../tools/tests/ui-lib.js");
const out = process.argv[2] || path.join(__dirname, "."), tmp = fs.mkdtempSync("/tmp/pto670-"), planned = STATES.find(s => s[0] === "planned")[2];
// In the page: what Day Details lists for a day, read from Day Details itself, and the day's kind from its cell
const prep = () => {
  window.dd = d => { const was = selDay, i = T.day(d); selDay = i; renderDetail(); const box = $("detail"), hr = box.querySelector(".more-h"), li = [...box.querySelectorAll("li")];
    const row = e => ({ n: e.querySelector(".nm").textContent, ic: e.querySelector(".ic").innerHTML, h: e.outerHTML }), on = li.filter(e => !hr || e.compareDocumentPosition(hr) & 4).map(row), off = li.filter(e => hr && !(e.compareDocumentPosition(hr) & 4)).map(row);
    const c = CELLS.get(i).classList, kind = c.contains("pto") ? "PTO" : c.contains("legal") ? "Holiday" : [0, 6].includes(dateOf(i).getDay()) ? "Day Off" : "Work Day", html = box.innerHTML, date = $("detail-date").textContent;
    selDay = was; renderDetail(); return { i, on, off, kind, html, date, title: dayTitle(i, false) }; };
  window.rowHtml = o => { const it = (x, c) => `<span class="it ${c}">${x.ic ? `<span class="ic">${x.ic}</span>` : ""}${x.n.replace(/ \(.*\)$/, "")}</span>`, n = o.on.length + o.off.length;
    return `<div class="l1"><b>${o.title}</b><span class="k">${o.kind}</span><span class="c">${n} Events</span></div><div class="l2">${[...o.on.map(x => it(x, "on")), ...o.off.slice(0, 4).map(x => it(x, ""))].join('<i>, </i>')}</div>`; };
};
const css = `
.r2 { flex: 1 1 0; min-width: 0; height: 32px; display: grid; align-content: center; gap: 1px; }
.r2 .l1 { display: flex; gap: 10px; align-items: baseline; font-size: 13.5px; line-height: 16px; white-space: nowrap; } .r2 .l1 b { font-weight: 700; } .r2 .k { color: var(--muted); font-size: 12.5px; } .r2 .c { margin-left: auto; color: var(--muted); font-size: 12px; }
.r2 .l2 { font-size: 12.5px; line-height: 16px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .r2 .l2 .on { color: var(--ink); font-weight: 600; } .r2 .l2 i { font-style: normal; } .r2 .ic .i { width: 12px; height: 12px; vertical-align: -2px; margin-right: 3px; color: var(--c-common); }
body.ma #pr-d > :is(#tl-date, #tl-names, #tl-exp) { display: none !important; } body.ma #pr-d { margin-left: 0; }
#optbar .prd .r2 { container-type: inline-size; } @container (max-width: 190px) { .r2 .c { display: none; } } @container (max-width: 130px) { .r2 .k { display: none; } }
.foot { position: fixed; z-index: 21; left: 16px; right: 104px; bottom: 20px; height: 38px; display: grid; align-items: center; box-sizing: border-box; padding: 2px 12px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); box-shadow: 0 8px 24px rgba(0,0,0,.4); }
.ddp { position: absolute; z-index: 21; width: 340px; height: 238px; box-sizing: border-box; display: flex; flex-direction: column; padding: 12px 14px 0; background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); box-shadow: 0 8px 24px rgba(0,0,0,.4); }
.ddp .h { display: flex; align-items: baseline; justify-content: space-between; } .ddp .h b { font-size: 14px; } .ddp .h span { font-size: 13.5px; font-weight: 600; }
.ddp .k { margin-top: 3px; font-size: 12.5px; color: var(--muted); } .ddp .b { flex: 1; min-height: 0; overflow: hidden; margin-top: 2px; } .ddp .b .more-cut { margin: 6px 0; } .ddp .b .more-h { margin: 0; } .ddp .b li { padding-left: 0; padding-right: 0; }
.ddp .b { -webkit-mask-image: linear-gradient(#000 75%, transparent 98%); } .ddp .b .stw { display: none; } .ddp .b li { grid-template-columns: 10px 14px minmax(0, 1fr) 14px !important; }
.cmpb.on, .cmpb.lg0 { color: var(--bg) !important; border-color: transparent !important; } .cmpb.lg0 { background: var(--ink) !important; } .cmpb.on { background: color-mix(in srgb, var(--ink) 78%, var(--bg)) !important; } .tlf { position: absolute; z-index: 21; right: 14px; bottom: 50px; }
.cur0 { position: fixed; z-index: 99; width: 20px; height: 20px; pointer-events: none; }`;
const arrow = `<svg class="cur0" viewBox="0 0 20 20"><path d="M3 1v15l4-4 3 7 3-1.300-3-6.700h5.500z" fill="#fff" stroke="#000" stroke-width="1.200"/></svg>`;
const DAY = "02/14/2027", PH = "01/18/2027";
(async () => { const L = await launch(), pics = {};
  const shot = async (p, n, clip) => { const s = await (await p.context().newCDPSession(p)).send("Page.captureScreenshot", { clip: { ...clip, scale: 2 } }); fs.writeFileSync(pics[n] = path.join(tmp, n + ".png"), Buffer.from(s.data, "base64")); if (p.errors.length) console.log(n, p.errors); };
  const panel = (o, host) => { const e = document.createElement("div"); e.className = "ddp"; e.innerHTML = `<div class="h"><b>Day Details</b><span>${o.title}</span></div><div class="k">${o.kind}</div><div class="b">${o.html}</div>`; return e; };
  const desk = async (opt, tl) => { const p = await L.show(["m", "a", planned], { w: 1440, h: 900, dark: true }); await p.addStyleTag({ content: css }); await p.evaluate(`(${prep.toString()})();window.panel=${panel.toString()}`);
    await p.evaluate(d => { window.O = dd(d); }, DAY);
    if (opt === "b") await p.locator('#ltabs [data-t="events"]').click();
    if (tl) await p.locator("#vw-tl").click(); await p.waitForTimeout(350);
    const at = await p.evaluate(tl => { if (!tl) { const r = CELLS.get(O.i).getBoundingClientRect(); return [r.left + 40, r.top + 34]; } const r = $("tl-view").getBoundingClientRect(); return [r.left + TL.X(O.i) - $("tl-view").scrollLeft + TL.P / 2, r.top + 250]; }, tl);
    await p.mouse.move(at[0] - 3, at[1]); await p.mouse.move(at[0], at[1]); await p.waitForTimeout(550);
    await p.evaluate(([opt, tl, at, arrow]) => { document.body.insertAdjacentHTML("beforeend", arrow); Object.assign(document.querySelector(".cur0").style, { left: at[0] - 2 + "px", top: at[1] + "px" });
      if (opt === "a") { document.body.classList.add("ma"); $("pr-d").insertAdjacentHTML("beforeend", `<div class="r2">${rowHtml(O)}</div>`); }
      if (opt === "b") { $("dd-prev").hidden = $("dd-next").hidden = $("dd-prev").disabled = $("dd-next").disabled = false; $("detail").innerHTML = O.html; $("detail-date").textContent = O.date; }
      if (opt === "c") { let k; if (tl) { k = document.createElement("div"); k.className = "tlf"; k.innerHTML = `<button class="cmpb on">Day Details</button>`; const v = $("tl-view").parentNode; if (getComputedStyle(v).position === "static") v.style.position = "relative"; v.append(k); } else { k = $("key-b").parentNode; $("key-b").insertAdjacentHTML("beforebegin", `<button class="cmpb on">Day Details</button>`); k.style.position = "relative"; }
        const e = panel(O); e.style.right = "0"; e.style.bottom = "calc(100% + 8px)"; k.append(e); } }, [opt, tl, at, arrow]);
    await p.waitForTimeout(150); await shot(p, `${opt}-${tl ? "tl" : "cal"}`, { x: 8, y: 226, width: 1424, height: 670 });
    if (opt === "a" && !tl) for (const [k, d] of ["02/17/2027", "02/12/2027", "11/25/2027"].entries()) { await p.evaluate(d => { document.querySelector(".r2").innerHTML = rowHtml(dd(d)); document.querySelector(".cur0").style.display = "none"; }, d); await shot(p, `a-row${k}`, { x: 1040, y: 232, width: 392, height: 50 }); }
    await p.context().close(); };
  const narrow = async () => { const p = await L.show(["m", "a", planned], { w: 1024, h: 900, dark: true }); await p.addStyleTag({ content: css }); await p.evaluate(`(${prep.toString()})()`); await p.evaluate(d => { document.body.classList.add("ma"); $("pr-d").insertAdjacentHTML("beforeend", `<div class="r2">${rowHtml(dd(d))}</div>`); }, DAY);
    const b = await p.locator("#optbar").boundingBox(); await shot(p, "a-row3", { x: b.x + b.width - 384, y: b.y, width: 392, height: 50 }); await p.context().close(); };
  const phone = async (opt, tl) => { const p = await L.show(["m", "a", planned], { w: 390, dark: true }); await p.addStyleTag({ content: css }); await p.evaluate(`(${prep.toString()})();window.panel=${panel.toString()}`);
    if (opt === "b") await p.locator('#ltabs [data-t="events"]').click(); else if (tl) await p.locator("#vw-tl").click(); await p.waitForTimeout(400);
    await p.evaluate(([opt, tl, d]) => { const O = dd(d); $("hovtip")?.remove(); if (opt === "b") { $("dd-prev").hidden = $("dd-next").hidden = $("dd-prev").disabled = $("dd-next").disabled = false; $("detail").innerHTML = O.html; $("detail-date").textContent = O.date; return; }
      if (!tl) { selDay = O.i; renderDetail(); document.querySelectorAll(".day.sel").forEach(e => e.classList.remove("sel")); CELLS.get(O.i).classList.add("sel"); }
      else { TL.mx = null; TL.r = O.i; const v = $("tl-view"); TL.mx = TL.X(O.i) + 1 - v.scrollLeft; tlRead(); }
      const kfr = $("key-b").parentNode;
      if (opt === "a" && !tl) document.body.insertAdjacentHTML("beforeend", `<div class="foot"><div class="r2">${rowHtml(O)}</div></div>`);
      if (opt === "a" && tl) { const h = $("tl-date"); h.innerHTML = `${O.title} <span style="color:var(--muted);font-weight:500;font-size:12.5px;margin-left:6px">${O.kind}</span>`; for (const e of $("tl-names").children) e.style.flex = "none"; $("tl-names").insertAdjacentHTML("beforeend", `<span class="dn" style="font-weight:500;color:var(--muted)"><span class="t">${O.off.slice(0, 3).map(x => x.n).join(", ")}</span></span>`); }
      if (opt === "c") { const w = document.createElement("div"); w.style.cssText = `position:fixed;z-index:22;right:${tl ? 16 : 16}px;bottom:20px;display:flex;gap:8px`; w.innerHTML = `<button class="cmpb on">Day Details</button>${tl ? "" : `<button class="cmpb lg0">Legend</button>`}`; if (!tl) kfr.style.visibility = "hidden"; if (tl) w.style.bottom = "52px"; const e = panel(O); e.style.width = "358px"; e.style.right = "0"; e.style.bottom = "calc(100% + 8px)"; w.append(e); document.body.append(w); } }, [opt, tl, PH]);
    await p.waitForTimeout(200); await shot(p, `${opt}-ph${tl ? "-tl" : ""}`, { x: 0, y: 0, width: 390, height: 844 }); await p.context().close(); };
  await Promise.all([desk("a"), desk("a", 1), desk("b"), desk("b", 1), desk("c"), desk("c", 1), phone("a"), phone("a", 1), phone("b"), phone("c"), phone("c", 1), narrow()]);
  // One sheet an option: the calendar and the Timeline, the phone at the right
  const img = (n, st = "") => `<img style="${st}" src="data:image/png;base64,${fs.readFileSync(pics[n]).toString("base64")}">`, b = await require("../../tools/tests/page-lib.js").findPlaywright().chromium.launch({ executablePath: require("../../tools/tests/page-lib.js").findChrome() || undefined, args: ["--no-sandbox"] });
  for (const [o, t] of [["a", "Option A: the row over the calendar says it in two lines"], ["b", "Option B: Day Details in the Events tab follows the day"], ["c", "Option C: a Day Details button opens a live panel"]]) {
    const p = await b.newPage({ viewport: { width: 1900, height: 100 }, deviceScaleFactor: 1.5 }), ph = o === "b" ? ["b-ph"] : [`${o}-ph`, `${o}-ph-tl`];
    await p.setContent(`<style>body{margin:0;padding:24px;background:#05070b;color:#e8ecf4;font:600 17px Arial}h1{font-size:26px;margin:0 0 16px}img{display:block;border:1px solid #39435a;border-radius:8px}.g{display:flex;gap:24px;align-items:flex-start}.d{width:1300px}.d img{width:100%;box-sizing:border-box}p{margin:0 0 8px}.d p:not(:first-child){margin-top:18px}.ph{display:grid;gap:12px}.rows{display:flex;gap:12px}.rows img{width:316px!important}</style>
      <h1>${t}</h1><div class="g"><div class="d"><p>Calendar, the pointer on Feb 14</p>${img(o + "-cal")}${o === "a" ? `<p>The same row on Feb 17, Feb 12 and Nov 25, and on Feb 14 in a window 1024 wide</p><div class="rows">${[0, 1, 2, 3].map(k => img("a-row" + k)).join("")}</div>` : ""}<p>Timeline, the line on Feb 14</p>${img(o + "-tl")}</div>
      <div class="ph">${ph.map((n, k) => `<div><p>${o === "b" ? "Phone: tap a day, then open Events" : k ? "Phone, Timeline" : "Phone, after a tap on Jan 18"}</p>${img(n, "width:370px")}</div>`).join("")}</div></div>`);
    await p.screenshot({ path: path.join(out, `option-${o}-dark.png`), fullPage: true }); }
  await b.close(); await L.close(); fs.rmSync(tmp, { recursive: true }); })();
