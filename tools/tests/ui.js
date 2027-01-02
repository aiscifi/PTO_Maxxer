// PTO-629: what a rule can hold of the page's look and words, on every state of ui-states.js. A commit runs it on the states the change names, at two widths, in light; publish-prep on the same at four widths and in dark.
//   node tools/tests/ui.js [--only a,b] [--at 1440,1200,1024,390] [--light] [--script file]
// It cannot say whether a screen reads well: that is the visual review, docs/ui-review.md.
"use strict";
const { STATES, MODES, launch, pool } = require("./ui-lib.js");
const av = process.argv.slice(2), opt = k => { const i = av.indexOf(k); return i < 0 ? null : av[i + 1]; };

// Runs inside the page; returns [rule, what] pairs.
function rules() {
  const out = [], bad = (r, t) => out.push([r, t]), vis = e => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getClientRects().length > 0, one = s => (s || "").replace(/\s+/g, " ").trim();
  const id = e => e.id ? "#" + e.id : e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : "") + (e.parentElement?.closest("[id]") ? " in #" + e.parentElement.closest("[id]").id : "");
  const top = document.querySelector("dialog[open], #artv.on") || document.body, all = [...top.querySelectorAll("*")].filter(e => !e.closest("svg, script, style, .sprite, [inert]") && vis(e));
  const ctl = all.filter(e => e.matches('button, a[href], input, select, textarea, summary, [role="slider"], [role="switch"]') && !e.closest(".skip"));
  // R1 singular and plural, in what is read, hovered or spoken
  const W = "day|break|hour|holiday|event|date|year|month|week|weekend|plan|reminder|workday", P1 = new RegExp(`(^|[^\\d.,/:-])1 (?:(?:PTO|long|pre-approved|part|carryover) )?(?:${W})s\\b(?!')`, "i"), PN = new RegExp(`(^|[^\\d.,/:-])(?:0|[2-9]|\\d{2,}|\\d+\\.\\d+) (?:(?:PTO|long|pre-approved|part|carryover) )?(?:${W})\\b(?!-)`, "i");
  const NOT = /\b(?:Blink 182|Buddy Check 22|\d+ Pre-approved(?= Holiday)|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d+) /g;   // a name, a date before a word
  const said = new Set(); for (const e of all) { for (const a of ["title", "aria-label", "data-tip", "placeholder"]) if (e.getAttribute(a)) said.add(one(e.getAttribute(a)));
    if (e.matches(".st, .fig > *, .figs span, .ph, .bkw, button, p, li, h1, h2, h3, h4, label, summary, small, td, th") || !e.children.length) said.add(one(e.innerText)); }
  for (const t of said) if (t.length < 400 && (P1.test(t.replace(NOT, "")) || PN.test(t.replace(NOT, "")))) bad("plural", t.slice(0, 90));
  // R2 a name the page no longer uses
  const OLD = /\b(Employer Holidays?|PTO Days(?= (?:Reset|boxes|panel|:))|Reset PTO Days|Special PTO|Leave\/Shutdown|Mandated|Auto-plan|Your Maxxer|PTO Results|PTO Request Details|My Plan|Specific Date|Not Working|Option [A-D]|2\+ Weeks|Personal Reminder\b)/;
  for (const t of said) { const m = t.match(OLD); if (m) bad("old name", `${m[0]}: ${t.slice(0, 90)}`); }
  // R3 titles, labels and buttons in title case
  const SM = /^(a|an|and|as|at|by|for|in|of|on|or|per|the|to|with|me|from|your)$/, tt = all.filter(e => e.matches("h1, h2, h3, h4, .pht, .fs, .mh, .thl, .st .l, .menu [role^=menuitem], .legend > span, .ltabs button, button, .swl, label") && !e.closest("#year, #detail, #tree, #tree-top, .bk, #legal, #results, .sources, #tlsec, #yrsec, [role=listbox], #scn, .prc, #pk-m"));
  for (const e of tt) { const t = one([...e.childNodes].filter(n => n.nodeType === 3 || !/^(SMALL|I|svg)$/.test(n.nodeName)).map(n => n.textContent).join(" ")); if (!t || t.length > 40 || /[.?!]$/.test(t) || /^(PTO Boost )?Reset .+ settings$/.test(t)) continue;   // PTO-727: "settings" in lower case is Lief's wording, 01/02/2027
    const w = t.replace(/\(.*?\)/g, "").split(" ").filter(x => /^[a-z]/.test(x) && !SM.test(x) && x !== "iCalendar"); if (w.length && !e.matches(".tmore")) bad("title case", `${id(e)}: ${t}`); }
  // R4 words cut without a mark, or broken in the middle; a break at a soft hyphen (PTO-691) is meant
  const rg = document.createRange();
  for (const e of all) { const cs = getComputedStyle(e); if (e.clientWidth && /hidden|clip/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && cs.textOverflow !== "ellipsis" && cs.webkitLineClamp === "none" && one(e.innerText) && !e.closest(".year, .tl, .strip, .desk, .main, .left") && !e.matches("body, .wrap, .skip, .hss")) bad("cut", `${id(e)}: ${one(e.innerText).slice(0, 40)}`);
    for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim() && !e.matches("pre")) for (const m of n.data.matchAll(/[A-Za-z']{4,}/g)) { rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const r = [...rg.getClientRects()].filter(q => q.width > .5); if (r.length > 1 && n.data[m.index - 1] !== "\u00ad" && r[r.length - 1].top - r[0].top > 4 && cs.hyphens !== "auto") bad("word broken", `${id(e)}: ${m[0]}`); } }
  // R5 a control under another thing, or past the window's edge
  for (const e of ctl) { const r = e.getBoundingClientRect(); if (r.width < 2 || r.bottom <= 0 || r.top >= innerHeight) continue; const box = e.closest(".strip, .results, .sugscroll, .main, .pane, .left, .tlv, .menu, .mpane, .win-b, .desk"), q = box ? box.getBoundingClientRect() : { left: 0, right: innerWidth, top: 0, bottom: innerHeight };
    if (!box && (r.left < -1 || r.right > innerWidth + 1)) bad("past the edge", id(e));
    const x = r.left + r.width / 2, y = r.top + r.height / 2, tb = e.closest("#hovtip")?.getBoundingClientRect(); if (tb && (y < tb.top || y > tb.bottom)) continue; if (x < q.left || x > q.right || y < q.top || y > q.bottom || x > innerWidth || y > innerHeight) continue;
    const h = document.elementFromPoint(x, y); if (h && h !== e && !e.contains(h) && !h.contains(e) && !h.closest(".calz, .drop, .menu, .mpane, .hsp, .keyfab, #hovtip, .rmenu, .results, .clist, #hrpop, #nmpop, #ricpop, #sumpop, #sumbrk, #pflt, #pcal, .moved, .cmpsay") && !h.closest("label")?.contains(e)) bad("covered", `${id(e)} by ${id(h)}`); }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad("past the edge", `the page scrolls sideways by ${document.documentElement.scrollWidth - innerWidth}px`);
  // R6 the pointer
  for (const e of ctl) { const c = getComputedStyle(e).cursor, off = e.disabled || e.getAttribute("aria-disabled") === "true"; if (e.closest("[data-off]") || e.matches("#strip > .panel > summary, .day.ctx, .day.bef") || getComputedStyle(e).pointerEvents === "none") continue;
    if (e.matches('input[type="range"], [role="slider"]')) { if (!off && !/resize|grab/.test(c)) bad("cursor", `${id(e)}: ${c} on a slider`); } else if (e.matches('input:not([type="checkbox"]):not([type="radio"]), textarea')) { if (!off && !e.readOnly && !/text|auto/.test(c)) bad("cursor", `${id(e)}: ${c} on a field`); }
    else if (!off && c !== "pointer") bad("cursor", `${id(e)}: ${c} on a control`); else if (off && c === "pointer") bad("cursor", `${id(e)}: pointer on a control that is off`); }
  // R7 every control says what it is; a mark alone also says it on hover
  for (const e of ctl) { const l = one(e.getAttribute("aria-label") || (e.getAttribute("aria-labelledby") || "").split(" ").map(i => document.getElementById(i)?.textContent).join(" ") || e.innerText || e.labels?.[0]?.innerText || e.title); if (!l) bad("no name", id(e));
    else if (e.matches("button") && !/[A-Za-z0-9]/.test(e.innerText) && !e.closest("[title]") && !e.dataset.tip && !e.matches(".mstep, .swt, .win-x, .tx, .sdots button, [role=switch], .basic #au-strat button")) bad("no hover", `${id(e)}: ${l}`); }   // the shapes in Basic: their name is the line under the bar, and Lief took the hover off (PTO-725)
  // R8 contrast, where the ground is a plain color
  const rgb = c => { const m = c.match(/^rgba?\(([^)]+)\)/); if (m) { const v = m[1].split(/[ ,/]+/).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; } const s = c.match(/^color\(srgb ([^)]+)\)/); if (s) { const v = s[1].split(/[ /]+/).map(Number); return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1]; } return null; };
  const mix = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const seen = new Set(); for (const e of all) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; if (e.closest('#year .day.str, :disabled, [aria-disabled="true"], .past, .ctx, #strip.dim, [data-off]')) continue; const cs = getComputedStyle(e), fg = rgb(cs.color); if (!fg) continue;
    let g = null, op = 1; const st = []; for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p); op *= +c.opacity; if (c.backgroundImage !== "none") { g = "img"; break; } const b = rgb(c.backgroundColor); if (b && b[3]) { st.push(b); if (b[3] === 1) break; } }
    if (g || op < 1 || !st.length || st[st.length - 1][3] !== 1) continue; let b = st.pop(); while (st.length) b = mix(st.pop(), b); const f = mix(fg, b), L = [lum(f), lum(b)].sort((x, y) => y - x), k = (L[0] + .05) / (L[1] + .05), big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700);
    if (k < (big ? 3 : 4.45)) { const t = `${id(e).replace(/\d{4}/, "")}: ${k.toFixed(1)} on "${one(e.textContent).slice(0, 24)}"`; if (!seen.has(id(e))) { seen.add(id(e)); bad("contrast", t); } } }
  // R9 the settings boxes: the titles, the things under them and the buttons at their right stand on the same lines
  const S = [...document.querySelectorAll("#strip > details.panel")].filter(vis); if (S.length && top === document.body) { const inL = p => { const r = p.getBoundingClientRect(), h = p.querySelector(".ph .pht > span"), b = [...p.querySelectorAll(".ph .sdef")].filter(vis).pop(), q = document.createRange(); q.selectNodeContents(b); const bg = getComputedStyle(b).backgroundColor, solid = bg !== "rgba(0, 0, 0, 0)";
      return { n: h.innerText, l: h.getBoundingClientRect().left - r.left, t: h.getBoundingClientRect().top - r.top, r: r.right - (solid ? b.getBoundingClientRect() : q.getBoundingClientRect()).right, hv: p.matches(":hover") }; }, v = S.map(inL);
    for (const k of ["l", "t", "r"]) for (const x of v) if (Math.abs(x[k] - v[0][k]) > 1) bad("alignment", `${x.n}: ${{ l: "its title stands", t: "its title stands", r: "its button ends" }[k]} ${Math.abs(x[k] - v[0][k]).toFixed(1)}px off the first box's`);
    const foot = S.flatMap(p => [...p.querySelectorAll(".folds3 > details > summary .fs, .lfold > summary .fs, .calcp button")].filter(vis).map(e => { const q = document.createRange(); q.selectNodeContents(e); return { n: one(e.innerText), y: q.getBoundingClientRect().bottom - p.getBoundingClientRect().top, s: getComputedStyle(e).fontSize, e }; })); const ys = foot.map(f => f.y), y0 = ys.length ? ys.sort((a, b) => a - b)[ys.length >> 1] : 0;
    for (const f of foot) { if (f.s !== foot[0].s) bad("alignment", `${f.n}: ${f.s}, ${foot[0].n} is ${foot[0].s}`); } }
  // R9b the words at the boxes' feet stand on one line
  { const F = [...document.querySelectorAll("#strip .folds3 .fs, #strip .calcp button, #strip #legal .divlab")].filter(vis).map(e => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [one(e.innerText), (q.top + q.bottom) / 2]; });
    for (const [n, y] of F) if (Math.abs(y - F[0][1]) > 1) bad("alignment", `${n} stands ${(y - F[0][1]).toFixed(1)}px off ${F[0][0]} at the feet of the settings boxes`); }
  // R10 a finger's target: 24px
  const near = (e, r) => { const x = r.left + r.width / 2, y = r.top + r.height / 2; return ctl.some(q => { if (q === e || q.contains(e) || e.contains(q)) return false; const s = q.getBoundingClientRect(); return s.left < x + 11.5 && s.right > x - 11.5 && s.top < y + 11.5 && s.bottom > y - 11.5; }); };   // too small only where another control is within the 24px round it (WCAG 2.5.8). A card's chevrons and days are 19px wide and 38px tall or more, as approved (PTO-626)
  if (matchMedia("(pointer: coarse)").matches) for (const e of ctl) { let r = e.getBoundingClientRect(); for (const q of [e, e.querySelector(".fs")]) if (q) { const c = getComputedStyle(q, "::before"); if (c.position === "absolute" && c.content === '""' && parseFloat(c.top) < 0) r = new DOMRect(r.x + parseFloat(c.left), r.y + parseFloat(c.top), r.width - 2 * parseFloat(c.left), r.height - 2 * parseFloat(c.top)); }   // a wider area to press, drawn as ::before
    if ((r.width < 23.5 || r.height < 23.5) && !e.matches('input[type="checkbox"]') && !e.closest("p, .day, .yd, .sources, .bkb, .ywh") && !e.matches(".mgrp.c4 .mstep") && near(e, r)) bad("small target", `${id(e)}: ${Math.round(r.width)} by ${Math.round(r.height)}px`); }
  // R13 a percent sign is not in the figures' typeface, whose sign has a broken bar (Lief, 12/28/2026)
  for (const e of all) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.includes("%")) && /Mono/.test(getComputedStyle(e).fontFamily)) bad("percent sign", `${id(e)}: ${one(e.innerText).slice(0, 30)}`);
  // R11 one look for words on buttons: the page's typeface, not the figures'
  for (const e of ctl) if (e.matches("button") && /[a-z]{3}/i.test(e.innerText) && /Mono/.test(getComputedStyle(e).fontFamily) && !e.closest("#year, #yrsec, #tlsec, .bkd")) bad("typeface", `${id(e)}: ${one(e.innerText).slice(0, 30)}`);
  // R12 a submenu has one name, at every width (Carry only where PTO Year makes four in the box)
  for (const e of document.querySelectorAll("#strip .fs")) if (vis(e) && !(e.closest(".folds3")?.querySelector("#pro-row:not([hidden])") && /^Carry( On)?$/.test(one(e.innerText))) && !/^(Carryover|Accruals|Hours|PTO Year|Shifts|Blackout|Reminders|\d{4}( Holidays)?)( On)?$/.test(one(e.innerText))) bad("name", one(e.innerText));
  // R14 a hover text stands against what is pointed at, never over it, near the pointer wherever it is on it, and is short (PTO-642)
  if (matchMedia("(pointer: fine)").matches) { const tip = document.getElementById("hovtip"), was = [tip.hidden, tip.textContent, tip.style.left, tip.style.top], kinds = new Map();
    for (const e of all) { const t = e.dataset.tip || e.title; if (!t) continue; const k = id(e).replace(/\d+/g, ""), n = kinds.get(k) || 0; if (n > 2) continue; const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!h || !e.contains(h)) continue; kinds.set(k, n + 1);
      if (t.length > 95 && !e.matches(".day, .tlb *, .pip, .bkw *, [id^=cryb]")) bad("long hover text", `${id(e)}: ${t.length} letters`);   // Carryover's says what its red clock means (PTO-038, Lief, chat 92), and with four figures the steppers are narrow so that all fit (PTO-472)   // a day's events and a break's dates may be longer
      tip.textContent = t; tip.style.left = tip.style.top = "0px"; tip.hidden = false; const w = tip.offsetWidth, v = tip.offsetHeight; tip.hidden = true;
      for (const [fx, fy] of [[.5, .5], [.05, .1], [.95, .9]]) { const at = { x: r.left + r.width * fx, y: r.top + r.height * fy }; if (at.x < 0 || at.y < 0 || at.x > innerWidth || at.y > innerHeight) continue; const [x, y] = tipPlace(e, w, v, at), gap = (q, l, tp, rr, b) => Math.hypot(Math.max(0, l - (q.left + q.width), q.left - rr), Math.max(0, tp - (q.top + q.height), q.top - b)), box = [x, y, x + w, y + v], far = gap({ left: at.x, top: at.y, width: 0, height: 0 }, ...box);
        if (far > (e.matches("[role=menuitem]") ? 140 : 100)) { bad("hover text far off", `${id(e)}: ${Math.round(far)}px from the pointer`); break; } if (far < 1) { bad("hover text over the pointer", id(e)); break; }
        if (r.width < 180 && r.height < 180 && gap(r, ...box) < 1) { bad("hover text over its control", id(e)); break; } if (x < 0 || y < 0 || x + w > innerWidth || y + v > innerHeight) { bad("hover text past the edge", id(e)); break; } } }
    [tip.hidden, tip.textContent, tip.style.left, tip.style.top] = was; }
  // R15 the left pane is one tab's (after a change of width: below)
  { const p = [...document.querySelectorAll(".left > .pane")].filter(vis).map(e => e.dataset.p), t = document.querySelector('#ltabs [aria-selected="true"]')?.dataset.t; if (innerWidth > 900 && p.length && (p.length > 1 || p[0] !== t)) bad("left pane", `${t} is selected and ${p.join(", ")} shown`); }
  return { out };
}

(async () => {
  const t0 = Date.now(), only = opt("--only")?.split(","), at = (opt("--at") || "1440,1200,1024,390").split(",").map(Number), miss = (only || []).filter(n => !STATES.some(s => s[0] === n));
  if (miss.length) { console.error(`ui test: no state is named ${miss.join(", ")} (ui-states.js)`); process.exit(1); }
  const L = await launch({ script: opt("--script") }), found = new Map(), jobs = [];
  for (const st of STATES) { if (only && !only.includes(st[0])) continue;
    for (const mode of MODES[st[1]]) for (const w of at) for (const dark of w === at[0] && !av.includes("--light") ? [false, true] : [false]) jobs.push(async () => { const where = `${st[0]}, ${{ basic: "Basic", adv: "Advanced", cmp: "Compare" }[mode]}, ${w}px${dark ? ", dark" : ""}`; let p;
      try { p = await L.show(st, { w, dark, mode }); const r = await p.evaluate(`(${rules.toString()})()`); for (const [k, t] of [...r.out, ...p.errors.map(e => ["script error", e])]) { const key = k + "\t" + t; if (!found.has(key)) found.set(key, []); found.get(key).push(where); }
        await p.context().close(); }
      catch (e) { found.set(`state\t${where}: ${e.message.split("\n")[0]}`, [where]); } }); }
  // R15 the left pane is one tab's, at every width and after every change of width (Lief, 12/30/2026: Planner and Events side by side, neither tab selected)
  for (const tab of ["", "events"]) jobs.push(async () => { for (const s of await L.framed([800, 1800, 560, 1800], tab)) if (s.tabs.length !== 1 || (s.w > 900 && (s.panes.length !== 1 || s.panes[0] !== s.tabs[0]))) found.set(`left pane\tafter a change of width to ${s.w}: tabs selected: ${s.tabs.join(", ") || "none"}; shown: ${s.panes.join(", ")}`, ["the page in a frame"]); });
  // R16 one card is outlined as the list scrolls under a still pointer: never none or two, never the pane in turn with it, and none of the outline cut by the list (Lief, 12/30/2026)
  jobs.push(async () => { const p = await L.show(STATES.find(s => s[0] === "planned"), { w: 1440 }), b = await p.locator(".bk").first().boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(100);
    for (let i = 0; i < 40; i++) { const t = await p.evaluate(() => { const on = [...document.querySelectorAll(".bk")].filter(e => getComputedStyle(e).outlineStyle !== "none"), pane = getComputedStyle(document.querySelector('.pane[data-p="max"]')).boxShadow !== "none", sc = document.getElementById("sugscroll").getBoundingClientRect();
        if (on.length !== 1 || pane) return `${on.length} cards outlined${pane ? ", and the pane" : ""}`; const c = getComputedStyle(on[0]), o = parseFloat(c.outlineOffset) + parseFloat(c.outlineWidth); return on[0].getBoundingClientRect().left - o < sc.left - .01 ? "the list cuts the outline at the left" : ""; });
      if (t) { found.set("card outline\t" + t, [`the Planner scrolled ${i * 9}px`]); break; } await p.mouse.wheel(0, 9); await p.waitForTimeout(110); }
    const w = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), t = r("#ltabs"), c = [...document.querySelectorAll(".bk")].find(e => e.getClientRects().length).getBoundingClientRect(), s = document.getElementById("sugscroll"); s.scrollTop = 0; return [t.left - c.left, t.right - c.right, r("#year .month").top - s.getBoundingClientRect().top, r(".optbar").left - r("#year .month").left, r(".optbar").right - Math.max(...[...document.querySelectorAll("#year .month")].map(e => e.getBoundingClientRect().right)), s.offsetWidth - s.clientWidth].some(d => Math.abs(d) > .6); }); if (w) found.set("card outline\tthe cards and the months are not level with the rows over them, or a scroll bar takes room", ["the Planner"]);   // PTO-675: no frame round the cards, which fill its footprint. PTO-680: no scroll bar, and the months end with the Cal row
    await p.context().close(); });
  await pool(jobs); await L.close();
  const rows = [...found].map(([k, w]) => { const [r, t] = k.split("\t"); return [r, t, w]; }).sort((a, b) => a[0].localeCompare(b[0]));
  for (const [r, t, w] of rows) console.error(`ui: ${r}: ${t}   [${w[0]}${w.length > 1 ? ` and ${w.length - 1} more` : ""}]`);
  if (rows.length) { console.error(`ui test: ${rows.length} faults in ${jobs.length} screens`); process.exit(1); }
  console.log(`ui test: ${jobs.length} screens pass (${Math.round((Date.now() - t0) / 1000)} s)`);
})();
