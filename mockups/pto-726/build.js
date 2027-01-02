// PTO-726: a reminder's card, open with its day not taken, three ways. Draws on the real page. Usage: node mockups/pto-726/build.js <out folder>
"use strict";
const path = require("path"), { launch } = require("../../tools/tests/ui-lib.js"), O = process.argv[2];
const CSS = `
.mk-d.o { border: 2px solid var(--c-personal) !important; color: var(--ink) !important; background: var(--surface) !important; align-content: center; row-gap: 0; padding-top: 10px !important; }
.mk-d.o:not(.hm) { padding-top: 0 !important; } .mk-d .mk-u { font: 700 9.5px/10px var(--f-body); color: var(--c-personal); } .mk-d.o .mo { top: -2px !important; left: -2px !important; right: -2px !important; }
.mk-l { margin: 3px 8px 8px; font: 500 12px/16px var(--f-body); color: var(--ink); text-align: center; } .mk-l b { font-weight: 700; }`;
(async () => { const L = await launch(), D = [["12/24/2027", "Christmas Eve"], ["05/24/2027", "Birthday"]], jobs = [];
  for (const o of ["today", "a", "b", "c"]) jobs.push(async () => { const p = await L.show(["t", "*", []], { dark: true, h: 1000 }); await p.addStyleTag({ content: CSS });
    await p.locator("#hpkg label", { hasText: "Bank" }).click(); await p.evaluate(() => { T.remind(T.day("05/24/2027"), "Birthday"); PF.on.blk = true; });
    const card = async d => (await p.evaluateHandle(d => { const t = T.day(d); return [...document.querySelectorAll(".sugs .bk")].find(c => c.offsetParent && +c.dataset.a <= t && +c.dataset.b >= t); }, d)).asElement();
    for (const [d, n] of D) { await p.locator(".sugs .slim:visible .ttl", { hasText: n }).first().click(); await p.waitForTimeout(600);
      await p.evaluate(([o, d]) => { const t = T.day(d), c = [...document.querySelectorAll(".sugs .bk")].find(c => c.offsetParent && +c.dataset.a <= t && +c.dataset.b >= t), b = c.querySelector(`.bkd [data-i="${t}"]`);
        if (o === "b") { c.classList.remove("free"); c.classList.add("rem"); const l = c.querySelector(".bks .l"), s = c.querySelector(".bks .s"); l.textContent = "Your Reminder"; s.textContent = "Reminder"; }
        if (o === "a" || o === "c") { b.classList.add("mk-d"); const u = document.createElement("span"); u.className = "mk-u"; u.textContent = "Use PTO"; b.append(u); }
        if (o === "c") { let a = t, z = t; while (isOff(a - 1)) a--; while (isOff(z + 1)) z++; const q = document.createElement("div"); q.className = "mk-l"; q.innerHTML = `<b>1 PTO day makes this ${z - a + 1} days off.</b> Click away to leave it.`; c.append(q); } }, [o, d]);
      await p.mouse.move(700, 980); await (await card(d)).screenshot({ path: path.join(O, `${o}-${n[0]}-1.png`) }); if (o === "c" && n[0] === "C") await p.screenshot({ path: path.join(O, "page.png") });
      await p.evaluate(d => document.querySelector(`.sugs .bkd [data-i="${T.day(d)}"]`).click(), d); await p.waitForTimeout(200); await p.evaluate(() => document.activeElement.blur()); await (await card(d)).screenshot({ path: path.join(O, `${o}-${n[0]}-2.png`) }); await p.locator("#h-sched").click(); await p.waitForTimeout(100); }
    if (p.errors.length) console.log(p.errors); });
  await Promise.all(jobs.map(j => j()));
  const S = await L.show(["t", "*", []], { dark: true, w: 1760, h: 900 }), b64 = f => "data:image/png;base64," + require("fs").readFileSync(path.join(O, f + ".png")).toString("base64");
  const R = [["today", "Today", "v2.2.53"], ["a", "A", "Only the Reminder\u2019s day is pink, and it says Use PTO"], ["b", "B", "The whole card is pink while the Reminder is joined"], ["c", "C", "A, with one line that says what the day gives"]];
  await S.evaluate(h => { document.body.innerHTML = h; document.body.style.cssText = "margin:0;padding:24px;width:1760px;box-sizing:border-box;background:var(--bg);color:var(--ink);height:auto;overflow:visible;display:block"; document.documentElement.style.cssText += ";height:auto;overflow:visible"; },
    `<div id="sh" style="display:grid;grid-template-columns:180px repeat(4,1fr);gap:22px 16px;padding:12px;align-items:start;font:500 14px/19px var(--f-body)"><span></span>${["Joined to Christmas: opened", "Joined to Christmas: PTO taken", "05/24 on its own: opened", "05/24 on its own: PTO taken"].map(t => `<b>${t}</b>`).join("")}${R.map(([k, t, s]) => `<div><b style="font-size:20px;line-height:26px">${t}</b><br>${s}</div>${["C-1", "C-2", "B-1", "B-2"].map(q => `<img style="width:100%" src="${b64(`${k}-${q}`)}">`).join("")}`).join("")}</div>`);
  await S.waitForTimeout(200); await S.locator("#sh").screenshot({ path: path.join(O, "pto-726-options-dark.png") }); await L.close(); })();
