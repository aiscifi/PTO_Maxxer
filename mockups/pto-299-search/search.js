// PTO-299, mockup only: Help search over a copy of the page. build.py puts it at the end of the built page, under storage keys of its own.
(() => {
"use strict";
const P = matchMedia("(max-width: 900px)"), touch = matchMedia("(pointer: coarse)").matches, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const fold = id => { const d = $(id); if (!d.open) d.querySelector("summary").click(); return d; };
const adv = () => { if (document.body.classList.contains("basic")) $("md-a").click(); };
// Where Show Me goes. go() opens the control and returns the element to outline; an Advanced control switches the mode first
const TO = {
  "Year": { a: 1, go() { if ($("rng").hidden) $("rng-b").click(); return [...$("rng-l").children].find(e => /Custom/.test(e.textContent)) || $("rng-b"); } },
  "This Year + Next": { a: 1, go() { if ($("rng").hidden) $("rng-b").click(); return [...$("rng-l").children].find(e => /\+ Next/.test(e.textContent)) || $("rng-b"); } },
  "PTO Year": { a: 1, off: () => $("pro-row").hidden, why: "After Custom Range", go() { fold("pro-row"); return $("pro-row").querySelector(".drop"); } },
  "Carryover": { a: 1, go() { return fold("cof").querySelector(".drop"); } },
  "Accruals": { a: 1, go() { return fold("accf").querySelector(".spills"); } },
  "Hours": { a: 1, go() { fold("hrf"); return $("hr-on").parentNode; } },
  "Shifts": { a: 1, go() { fold("oshift"); return $("spills"); } },
  "Blackout": { a: 1, go() { fold("bof"); return $("mand-list"); } },
  "PTO in Blackout": { a: 1, go() { fold("bof"); return [...document.querySelectorAll("#mand-list button")].filter(b => b.textContent.trim() === "PTO").pop() || $("mand-list"); } },
  "Reminders": { a: 1, go() { fold("ref"); return $("pers-form"); } },
  "State": { a: 1, go: () => $("stbox") },
  "Days to Use": { a: 1, go: () => $("au-ns") },
  "Timeframe": { a: 1, go: () => $("au-w").closest(".thr") },
  "Auto Maxxer": { go: () => $("p-amx") },
  "Regenerate": { go: () => $("aureset") },
  "Copy to…": { a: 1, pane: "cal", go: () => $("scn-copy") },
  "Cals": { a: 1, pane: "cal", go: () => $("pr-pl") },
  "Calendar": { pane: "cal", go: () => document.querySelector("#year .month, #year > *") },
  "PTO Boost": { go: () => $("sumpd") },
  "HR Request": { go: () => $("calc-hr") },
  "Planner Cards": { a: 1, pane: "max", go: () => document.querySelector("#sugscroll .bk") },
  "Export": { go() { if ($("menu").hidden) $("menu-b").click(); return $("menu-exp"); } },
  "Save": { go() { if ($("menu").hidden) $("menu-b").click(); return $("menu-save"); } },
  "Calendar Legend": { pane: "cal", go() { $("lmk").open = true; if ($("keypop").hidden) $("key-b").click(); return $("keypop"); } },
};
// title, answer, Show Me, other words it is found by
const Q = [
  ["Use a PTO year that starts in July", "Choose Custom Range in Year and type your PTO year’s first and last day. PTO Year then appears in PTO Balance: type 07/01 in Fiscal Start.", ["Year", "PTO Year"], "fiscal financial renew renews anniversary june october start date"],
  ["Use carryover before it expires", "In Carryover, enter the days and their Use By date. PTO up to that date uses them first, and a red clock marks any that would expire.", ["Carryover"], "rollover roll over lose last year unused leftover deadline"],
  ["Plan with PTO I earn each payday", "In Accruals, pick how often you are paid and your first payday. Days planned before you have earned them are flagged.", ["Accruals"], "accrue accrual paycheck biweekly monthly rate earned"],
  ["Take part of a day", "Turn on Hours. Then {r} a workday and choose Hours.", ["Hours", "Calendar"], "half day partial hourly afternoon doctor appointment"],
  ["Plan the year I start a job", "Choose Custom Range in Year and type your first day. Then turn on Prorate PTO in PTO Year.", ["Year", "PTO Year"], "prorate prorated new hire joined partway mid-year"],
  ["Set up a 9/80 or a rotating shift", "Pick the pattern in Shifts. On a 9/80 or 2-2-3, the arrows beside Reset swap the two weeks. On the others, {c} your first day on.", ["Shifts"], "4/4 24/48 48/96 2-2-3 schedule rotation fire ems nurse compressed every other friday"],
  ["Add a plant shutdown or a school break", "In Blackout, enter its dates. It counts as time off and costs no PTO.", ["Blackout"], "closure closed leave teacher teaching spring manufacturing furlough maternity"],
  ["Enter PTO that is already approved", "In Blackout, enter its dates and {c} PTO. The days come off your balance, and Auto Maxxer leaves them alone.", ["PTO in Blackout"], "pre-approved vacation booked trip existing requested"],
  ["Mark a day my company gives off", "{R} the day on the calendar and choose Company Holiday.", ["Calendar"], "holiday floating paid extra custom employer"],
  ["Add my state’s holidays", "Type your state under Company Holidays. Clear it to take them out.", ["State"], "regional local province texas california"],
  ["Hold back some PTO days", "Drag Days to Use to the number Auto Maxxer may place. The rest stay in Remaining.", ["Days to Use"], "save reserve sick keep fewer emergency limit"],
  ["Keep my breaks to certain months", "Drag the two ends of Timeframe. It holds three months or more.", ["Timeframe"], "summer winter season only spring fall"],
  ["Get a different version of the plan", "{C} Regenerate in Auto Maxxer. The days you picked yourself stay.", ["Regenerate"], "another new generate shuffle again redo"],
  ["Compare two plans", "Copy to… puts this plan in another Cal. Change it there, then turn both Cals on.", ["Copy to…", "Cals"], "scenario versus side duplicate what if"],
  ["Plan with my family", "Give each person a Cal, with their own schedule, holidays and PTO. {C} a Cal’s name again to rename it, and turn on several to see them together.", ["Cals"], "spouse partner wife husband friend together share couple kids"],
  ["Plan more than one year", "In Year, choose This Year + Next. Each year has its own row in PTO Balance.", ["This Year + Next"], "2028 2029 two three next years"],
  ["Add a birthday or an anniversary", "In Reminders, type the month and day. {C} PTO on it to take the day off.", ["Reminders"], "reminder personal date event wedding"],
  ["Send my plan to HR", "HR Request, in PTO Boost, is text to copy or print. PTO Maxxer doesn’t send it.", ["HR Request"], "boss manager email request submit approval"],
  ["Put my breaks in my own calendar", "Export, in the menu, makes a file that Google Calendar, Outlook and Apple Calendar can open.", ["Export"], "google outlook apple ical ics csv iphone sync"],
  ["Move my plans to another device", "Save, in the menu, keeps your plans in a file. Open brings them back on the other device.", ["Save"], "backup copy file computer phone transfer restore"],
  ["See what the marks mean", "The Calendar Legend names every color, icon and mark.", ["Calendar Legend"], "legend key colors icons symbols lightning bolt arrow green gray"],
];
const TP = { "The Idea": [[], "what is about purpose why"], "Make a Plan": [[], "start begin first how steps new vacation trip time off week"], "Change It by Hand": [["Calendar"], "manual edit remove add pick right-click vacation"], "PTO Boost": [["PTO Boost"], "percent percentage score ratio number"], "What Advanced Adds": [[], "basic mode features settings"], "Planner Cards": [["Planner Cards"], "arrow arrows chevron extend break list"], "Send, Print, Save": [["HR Request", "Export"], "pdf paper"], "Start Over": [[], "reset clear delete undo erase"] };
const w = t => t.replace(/\{C\}/g, touch ? "Tap" : "Click").replace(/\{c\}/g, touch ? "tap" : "click").replace(/\{R\}/g, touch ? "Press and hold" : "Right-click").replace(/\{r\}/g, touch ? "press and hold" : "right-click");
const IX = Q.map(q => ({ k: "q", t: q[0], h: `<p>${w(q[1])}</p>`, show: q[2], x: q[3] }));
for (const d of document.querySelectorAll("#menu-help-p details")) { const t = d.querySelector("summary").textContent; IX.push({ k: "t", t, h: d.querySelector("div").innerHTML, show: TP[t][0], x: TP[t][1] }); }
// The index: whole words of the title, the other words and the answer. A typed word finds one it begins, or, from five letters, one a slip away
const STOP = new Set("how do does i my me a an the to is are can of in on for with and or it what where when you your need want would like".split(" ")), words = s => s.toLowerCase().replace(/[’']/g, "").replace(/<[^>]+>/g, " ").match(/[a-z0-9]+(?:[\/-][a-z0-9]+)*/g) || [];
const SYN = { holiday: "holidays", dayoff: "off", freelance: "hours", remaining: "balance", wfh: "", pdf: "print", budget: "balance" };
for (const e of IX) { const div = el("div", "", e.h); div.querySelectorAll(touch ? ".ms" : ".fg").forEach(x => x.remove()); e.w = [[words(e.t), 6], [words(e.x), 4], [words(div.textContent), 1]]; }
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const s = a.slice(i), t = b.slice(i); return s.slice(1) === t.slice(1) || s.slice(1) === t || s === t.slice(1) || (s[0] === t[1] && s[1] === t[0] && s.slice(2) === t.slice(2)); };
function find(v) {
  const all = words(v), q = all.filter((x, i) => !STOP.has(x) || (i === all.length - 1 && all.length === 1)); if (!q.length) return null;
  const one = (e, x) => { let s = 0, hit = ""; for (const [l, n] of e.w) for (const y of l) { const m = y === x ? n * 1.5 : y.startsWith(x) ? n : x.length > 4 && near(x, y) ? n * .6 : 0; if (m > s) { s = m; hit = y; } } return [s, hit]; };
  const r = IX.map((e, i) => { let s = 0, n = 0; const hits = []; for (const x of q) { let [a, h] = one(e, x); for (const y of words(SYN[x] || "")) { const b = one(e, y); if (b[0] * .7 > a) [a, h] = [b[0] * .7, x]; } if (a) { s += a; n++; hits.push(h); } } return { e, i, n, s, hits }; }).filter(r => r.n);
  const most = Math.max(0, ...r.map(r => r.n)); const top = Math.max(0, ...r.filter(r => r.n === most).map(r => r.s)); return r.filter(r => r.n === most && r.s >= top * .25).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 7);
}
const esc2 = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const mark = (t, q) => { const l = words(q).filter(x => !STOP.has(x)); return esc2(t).replace(/[A-Za-z0-9\/’-]+/g, m => { const x = l.find(y => m.toLowerCase().startsWith(y)); return x ? `<mark>${m.slice(0, x.length)}</mark>${m.slice(x.length)}` : m; }); };

// ---- the button and the panel
const MAG = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m10.4 10.4 3.4 3.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>', QM = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6.1 6.3a1.95 1.95 0 1 1 2.8 1.75c-.6.3-.9.65-.9 1.35" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.6" r=".95" fill="currentColor"/></svg>';
const B = el("button", "nbtn hbtn", QM), F = el("div", "hsp"); B.type = "button"; B.id = "hs-b"; B.title = "Help: search for how to do something (press ?)"; B.setAttribute("aria-label", "Help"); B.setAttribute("aria-expanded", "false"); B.setAttribute("aria-controls", "hs"); $("mnav").prepend(B);
F.id = "hs"; F.hidden = true; F.setAttribute("role", "dialog"); F.setAttribute("aria-label", "Help"); F.innerHTML = `<label class="hsf">${MAG}<input id="hs-q" type="text" role="combobox" aria-expanded="true" aria-controls="hs-l" aria-autocomplete="list" aria-label="Search Help" placeholder="How do I…" autocomplete="off" spellcheck="false"><button type="button" class="hsx" aria-label="Clear" hidden>×</button></label><div id="hs-l" role="listbox" aria-label="Help"></div><div id="hs-a" hidden></div>`; document.body.append(F);
const I = $("hs-q"), L = $("hs-l"), A = $("hs-a"), X = F.querySelector(".hsx"); let sel = 0, rows = [], cur = null, lit = null;
const place = () => { const r = $("mnav").getBoundingClientRect(); F.style.top = r.bottom + 7 + "px"; F.style.right = (P.matches ? 8 : Math.max(8, innerWidth - r.right)) + "px"; const v = window.visualViewport; F.style.maxHeight = Math.min(640, (v ? v.height + v.offsetTop : innerHeight) - r.bottom - 15) + "px"; };   // above a phone's keyboard
window.visualViewport?.addEventListener("resize", () => { if (!F.hidden) place(); });
const shut = back => { if (F.hidden) return; F.hidden = true; B.setAttribute("aria-expanded", "false"); if (back) B.focus(); };
const open = () => { cardShut(); if (!$("menu").hidden) $("menu-b").click(); F.hidden = false; B.setAttribute("aria-expanded", "true"); place(); list(); I.focus(); I.select(); };
const row = (r, i) => `<button type="button" class="hsr" role="option" id="hs-o${i}" tabindex="-1" data-i="${i}" aria-selected="${i === sel}"><span>${mark(r.e.t, I.value)}</span>${r.why ? `<small>${esc2(r.why)}</small>` : ""}</button>`;
function list() {
  A.hidden = true; L.hidden = false; const v = I.value.trim(), f = v ? find(v) : null; X.hidden = !v; sel = 0;
  if (f) { rows = f.map(r => ({ e: r.e, why: r.hits.find(h => !words(r.e.t).includes(h) && words(r.e.x).includes(h)) || "" })); L.innerHTML = rows.length ? rows.map(row).join("") : `<p class="hsn">Nothing in Help for “${esc2(v)}”.</p><button type="button" class="hsd">Look for “${esc2(v)}” in Events</button>`; }
  else { const by = k => IX.filter(e => e.k === k).map(e => ({ e })), n = by("t").length; rows = [...by("t"), ...by("q")]; L.innerHTML = `<h4>Topics</h4><div class="hsg">${rows.slice(0, n).map(row).join("")}</div><h4>How Do I…</h4>` + rows.slice(n).map((r, i) => row(r, i + n)).join(""); if (!v) sel = -1; paint(); }
  I.setAttribute("aria-activedescendant", rows.length && sel >= 0 ? "hs-o" + sel : ""); L.scrollTop = 0;
}
const paint = () => { L.querySelectorAll(".hsr").forEach((b, i) => b.setAttribute("aria-selected", i === sel)); const b = $("hs-o" + sel); if (b) { b.scrollIntoView({ block: "nearest" }); I.setAttribute("aria-activedescendant", b.id); } };
const body = e => { const needs = document.body.classList.contains("basic") && e.show.some(s => TO[s].a);
  return `<h3>${esc2(e.t)}</h3><div class="hst">${e.h}</div>${needs ? '<p class="hsm">Show Me switches to Advanced.</p>' : ""}${e.show.length ? `<div class="hss">${e.show.map(s => { const o = TO[s].off?.(); return `<button type="button" data-s="${esc2(s)}"${o ? " disabled" : ""}>Show Me ${esc2(s)}${o ? `<small>${TO[s].why}</small>` : ""}</button>`; }).join("")}</div>` : ""}`; };
const answer = e => { cur = e; L.hidden = true; A.hidden = false; A.innerHTML = `<button type="button" class="hsb">‹ ${I.value.trim() ? "Results" : "All of Help"}</button>` + body(e); (A.querySelector(".hss button:not(:disabled)") || A.querySelector(".hsb")).focus({ preventScroll: true }); };
I.addEventListener("input", list); X.addEventListener("click", () => { I.value = ""; list(); I.focus(); });
F.addEventListener("keydown", ev => { ev.stopPropagation(); if (ev.key === "Escape") { ev.preventDefault(); A.hidden ? shut(true) : (list(), I.focus()); return; }
  if (ev.target !== I || L.hidden) return; if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); if (rows.length) { sel = (sel + (ev.key === "ArrowDown" ? 1 : rows.length - (sel < 0 ? 0 : 1))) % rows.length; paint(); } } else if (ev.key === "Enter" && rows[sel]) { ev.preventDefault(); answer(rows[sel].e); } });
F.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.i) answer(rows[+b.dataset.i].e); else if (b.classList.contains("hsb")) { list(); I.focus(); } else if (b.dataset.s) showMe(b.dataset.s);
  else if (b.classList.contains("hsd")) { const v = I.value; shut(); adv(); goPane("events"); requestAnimationFrame(() => { $("q").value = v; $("q").focus(); $("q").dispatchEvent(new Event("input", { bubbles: true })); }); } });
B.addEventListener("click", () => F.hidden ? open() : shut(true));
document.addEventListener("pointerdown", ev => { if (!F.hidden && !F.contains(ev.target) && !B.contains(ev.target)) shut(); });
document.addEventListener("keydown", ev => { if (ev.key === "?" && !ev.target.closest?.("input, textarea") && !document.querySelector("dialog[open]")) { ev.preventDefault(); open(); } else if (ev.key === "Escape" && !C.hidden) cardShut(); });
$("menu-help").addEventListener("click", ev => { ev.stopImmediatePropagation(); I.value = ""; open(); }, true);   // one Help: the menu's entry opens the same panel
addEventListener("resize", () => { if (!F.hidden) place(); if (!C.hidden) seat(true); });

// ---- the answer beside the control. On a phone it is a sheet at the foot of the screen
const C = el("div", "hsc"); C.hidden = true; C.setAttribute("role", "region"); C.setAttribute("aria-label", "Help answer"); document.body.append(C); let tick = 0;
addEventListener("pointerdown", ev => { if (!C.hidden && C.contains(ev.target)) ev.stopImmediatePropagation(); }, true);   // a press on the card leaves the control's submenu open
const unlit = () => { lit?.classList.remove("hslit"); lit = null; };
const cardShut = () => { C.hidden = true; clearInterval(tick); unlit(); };
const area = () => { const l = [lit, ...document.querySelectorAll(".strip details[open] > .drop, #rng:not([hidden]), #menu:not([hidden]), #keypop:not([hidden])")].filter(e => e && e.getClientRects().length), b = lit?.closest(".strip > .panel"); if (b) l.push(b); const r = l.map(e => e.getBoundingClientRect()); return { l: Math.min(...r.map(x => x.left)), t: Math.min(...r.map(x => x.top)), r: Math.max(...r.map(x => x.right)), b: Math.max(...r.map(x => x.bottom)) }; };
const over = (a, x, y, W, H) => x < a.r && x + W > a.l && y < a.b && y + H > a.t;
function seat(force) {
  if (C.hidden || !lit) return; if (P.matches) { C.style.cssText = ""; C.classList.add("ft"); C.classList.remove("up"); const c = C.getBoundingClientRect(), a = lit.getBoundingClientRect(); C.classList.toggle("up", over({ l: a.left, t: a.top, r: a.right, b: a.bottom }, c.left, c.top, c.width, c.height)); return; } C.classList.remove("ft");
  const a = area(), W = C.offsetWidth, H = C.offsetHeight, c = C.getBoundingClientRect(); if (!force && !over(a, c.left, c.top, W, H)) return; const g = 14, y = Math.max(66, Math.min(a.t, innerHeight - H - 12)), x = Math.max(12, Math.min(a.l, innerWidth - W - 12));
  const at = [[a.r + g, y], [a.l - g - W, y], [x, a.b + g], [x, a.t - g - H]].find(([p, q]) => p >= 8 && p + W <= innerWidth - 8 && q >= 8 && q + H <= innerHeight - 8) || [innerWidth - W - 12, innerHeight - H - 12]; C.style.left = at[0] + "px"; C.style.top = at[1] + "px";
}
const cardFill = s => { C.innerHTML = `<button type="button" class="hsx" aria-label="Close this answer">×</button>` + body(cur) + '<button type="button" class="hsb">Back to Help</button>'; C.querySelectorAll("[data-s]").forEach(b => b.classList.toggle("on", b.dataset.s === s)); };
function showMe(s) {
  const t = TO[s]; if (t.off?.()) return; shut(); unlit(); if (t.a) adv(); if (!$("menu").hidden) $("menu-b").click(); if (!$("rng").hidden) $("rng-b").click();
  document.querySelectorAll(".strip details[open] > .drop").forEach(d => { d.parentNode.open = false; });
  requestAnimationFrame(() => setTimeout(() => {
    if (t.pane && P.matches) goPane(t.pane); else if (t.pane === "max") goPane("max");
    lit = t.go(); if (!lit) return; const box = lit.closest(".strip > .panel"), st = $("strip"); if (box) st.scrollLeft += box.getBoundingClientRect().left - st.getBoundingClientRect().left - 1; if (!box && !lit.closest("#menu, #rng, #keypop, .mast")) lit.scrollIntoView({ block: "nearest" });
    lit.classList.add("hslit"); C.hidden = false; cardFill(s); requestAnimationFrame(() => seat(true)); clearInterval(tick);
    tick = setInterval(() => { if (C.hidden) return; for (const b of C.querySelectorAll("[data-s]")) { const o = !!TO[b.dataset.s].off?.(); if (o !== b.disabled) { const on = C.querySelector(".on")?.dataset.s; cardFill(on); break; } } seat(false); }, 250);
  }, 60));
}
C.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; if (b.classList.contains("hsx")) cardShut(); else if (b.classList.contains("hsb")) { const e = cur; open(); answer(e); } else if (b.dataset.s) showMe(b.dataset.s); });
document.addEventListener("click", ev => { if (lit && lit.contains(ev.target)) unlit2(); }, true); const unlit2 = () => lit.classList.add("used");

// ---- mockup only: the strip that says so, with the two icons to compare
const N = el("div", "hsk", `<b>Mockup</b><span class="hsk-t">Help search. A copy of v2.1.90; your plans are not here.</span><span>Icon</span><button type="button" aria-pressed="true" data-k="q">${QM}</button><button type="button" aria-pressed="false" data-k="m">${MAG}</button>`); N.querySelector('[data-k="q"]').setAttribute("aria-label", "Question mark"); N.querySelector('[data-k="m"]').setAttribute("aria-label", "Magnifying glass"); document.body.append(N);
N.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; for (const o of N.querySelectorAll("button")) o.setAttribute("aria-pressed", o === b); B.innerHTML = b.dataset.k === "q" ? QM : MAG; });
window.HS = { find: v => (find(v) || []).map(r => r.e.t), Q, IX, TO, open, answer, showMe };
})();
