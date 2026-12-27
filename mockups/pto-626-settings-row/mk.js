/* Settings row mockup. Moves the page's own controls into three zones and reads its state; it changes no plan rule and no Auto-plan rule. */
(() => {
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  const strip = $("strip"), days = $("p-days"), sched = $("p-sched"), legal = $("p-legal"), amx = $("p-amx"), calc = $("p-calc");
  document.documentElement.classList.add("mk");
  days.classList.add("z", "z1"); amx.classList.add("z", "z2"); calc.classList.add("z", "z3");
  $("h-days").textContent = "Your PTO"; $("h-calc").textContent = "Your Plan"; $("pdef").title = "Reset Your PTO: clear every PTO day on the calendar, and put Available, Carryover and Days to Use back as the page opens";

  // ---- zone 1: the balance, then one cell a setting: its name over its value
  const grid = el("div", "cells"); grid.id = "mkcells";
  const cell = (d, id, name, adv) => { d.classList.add("cellf"); if (adv) d.classList.add("advc"); d.id ||= id; const s = d.querySelector("summary"); s.classList.remove("divlab"); s.classList.add("csum"); s.querySelector(".fs")?.classList.add("cold");
    s.append(el("span", "cn", name), el("span", "cv")); s.querySelector(".cv").id = "v-" + id; grid.append(d); return d; };
  const fold = (id, name, title, adv, kids, reset) => { const d = el("details", "oshift"), s = el("summary"), w = el("div", "drop"); s.title = title; d.id = id; w.append(...kids); if (reset) { const f = el("div", "dft"); f.append(...reset); w.append(f); } d.append(s, w); return cell(d, id, name, adv); };
  const shifts = $("oshift"), sl = el("p", "dl advc", "Rotating shift"); shifts.classList.add("advc"); const sp = $("spills"); sp.classList.add("advc");
  const dl = t => el("p", "dl", t);
  fold("mk-sch", "Schedule", "Your Schedule: select the days you don't work", false, [dl("Select the days you don't work"), $("week"), $("week2"), sl, sp], [$("swapwk"), $("sdef")]);
  fold("mk-hol", "Holidays", "Company Holidays: the paid holidays your employer provides", false, [$("hpkg"), $("legal")], [$("hdef")]);
  fold("mk-st", "State", "State holidays: type or pick your state to add its own days", true, [dl("Adds your state's own days off"), $("stbox")]);
  cell($("bof"), "bof", "Blackout", true); cell($("cof"), "cof", "Carryover", true); cell($("accf"), "accf", "Accruals", true); cell($("hrf"), "hrf", "Count In", true); cell($("ref"), "ref", "Reminders", true);
  days.querySelector(":scope > .folds3").replaceWith(grid);
  sched.hidden = legal.hidden = true; sched.classList.add("gone0"); legal.classList.add("gone0"); shifts.remove(); sched.querySelector(".folds3")?.classList.remove("folds3");
  // the label the page itself writes stays (its text is the page's "On" state), out of sight; #osh-l must exist
  if (!$("osh-l")) { const o = el("span", "cold"); o.id = "osh-l"; sched.append(o); }

  // ---- zone 2: the four strategies as one bar, each with its result; a line under them says what the picked one does
  const bar = $("au-strat"); for (const b of bar.children) { const t = b.textContent; b.innerHTML = `<b>${t}</b><i></i>`; }
  const row = el("div", "amrow"); $("amx-b").before(row); const auf = $("auf"); auf.classList.add("cellf", "advc"); { const s = auf.querySelector("summary"); s.classList.remove("divlab"); s.classList.add("csum"); s.querySelector(".fs").classList.add("cold"); s.append(el("span", "cn", "Days to Use"), el("span", "cv")); s.querySelector(".cv").id = "v-auf"; }
  row.append($("amx-b"), auf); const say = el("p", "amsay"); say.id = "amsay"; say.setAttribute("role", "status"); row.after(say);
  // ---- zone 3: figures, then two actions
  $("calc-hr").parentNode.classList.add("acts");

  for (const z of [days, amx, calc]) { const w = el("div", "zb"); w.append(...[...z.children].slice(1)); z.append(w); }
  { const n = $("menu-theme-p").querySelector("p"); if (n) n.append(" Daylight and Pool are colors only, breaks included."); }
  // ---- drops: each hangs under its own cell
  placeDrops = function () { const g = $("tabo"); if (g) g.style.display = "none"; for (const d of strip.querySelectorAll(".cellf[open]")) { const w = d.querySelector(".drop"), r = d.getBoundingClientRect(), W = Math.min(+({ "mk-hol": 340, bof: 380, accf: 340, ref: 320, "mk-st": 300, cof: 300, hrf: 300 })[d.id] || 320, innerWidth - 16), x = Math.max(8, Math.min(r.left, innerWidth - W - 8)), y = r.bottom + 4;
      d.style.setProperty("--dt", y + "px"); d.style.setProperty("--dl", x + "px"); d.style.setProperty("--dw", W + "px"); d.style.setProperty("--dh", Math.max(160, innerHeight - y - 12) + "px"); } };
  foldFit = () => { if (strip.querySelector(".cellf[open]")) placeDrops(); };
  // the year lists stand open inside Holidays: they are its content, not a second submenu
  strip.addEventListener("toggle", ev => { if (ev.target.matches?.(".lfold")) ev.stopImmediatePropagation(); if (ev.target.id === "mk-st" && ev.target.open) $("usst-in").focus(); }, true);
  window.addEventListener("toggle", ev => { if (ev.target.matches?.("#strip .lfold")) ev.stopImmediatePropagation(); }, true);
  document.addEventListener("pointerdown", ev => { const inn = ev.target.closest?.(".cellf"); if (ev.target.closest?.("#st-list")) return; for (const d of strip.querySelectorAll(".cellf[open]")) if (d !== inn) d.open = false; });

  // ---- values
  const dn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], short = { "980": "9/80", "223": "2-2-3", "44": "4/4", "2448": "24/48", "4896": "48/96" };
  function schSay() { if (S.rot) return short[S.rot.k]; if (S.week2) return is980() ? "9/80" : "Two weeks"; const w = [0, 1, 2, 3, 4, 5, 6].filter(d => !S.weekOff[d]); if (!w.length) return "No workdays"; if (w.length === 7) return "Every day";
    const run = w.every((d, x) => !x || d === w[x - 1] + 1); return run && w.length > 2 ? `${dn[w[0]]}\u2013${dn[w[w.length - 1]]}` : w.length > 4 ? "Off " + [0, 1, 2, 3, 4, 5, 6].filter(d => S.weekOff[d]).map(d => dn[d]).join(", ") : w.map(d => w.length > 3 ? dn[d].slice(0, 2) : dn[d]).join(", "); }
  const put1 = (id, v, on) => { const e = $("v-" + id); if (!e) return; if (e._v !== v) { e._v = v; e.innerHTML = v; e.title = e.textContent; } e.parentNode.classList.toggle("on", !!on); };
  function values() { const ys = pyOn(), yL = [...YF.legal].sort();
    put1("mk-sch", schSay(), !!S.week2 || !!S.rot || JSON.stringify(S.weekOff) !== JSON.stringify(DAYNAMES.map(d => META.defaults.weekOff.includes(d))));
    const pk = pillOf(), nm = pk ? (PKGS.find(p => p.k === pk).n || document.querySelector(`label[for="pk-${pk}"]`)?.textContent) : "Custom", cnt = strip.querySelectorAll("#legal .lfold:first-child input:checked").length;
    put1("mk-hol", cnt ? `${nm} (${cnt})` : "None", pk !== PKGS[0].k); put1("mk-st", S.st ? ST_BY[S.st].name : "None", !!S.st);
    const co = ys.map(y => carryOf(y)); put1("cof", co.some(c => c > 0) ? ($("p-days").querySelector(".lose") ? CLK : "") + (co.length > 1 ? co.map(c => bal(c)).join(", ") + (S.hrs.on ? " hours" : " days") : balAmt(co[0])) : "None", carryOn());
    put1("accf", S.pin.mode === "accrued" ? { semi: "Semi-monthly", biweekly: "Bi-weekly", weekly: "Weekly", monthly: "Monthly" }[S.pin.cad] : "Off", S.pin.mode === "accrued"); put1("hrf", S.hrs.on ? "Hours" : "Days", S.hrs.on);
    const bn = S.mand.list.length + (PRE.size && !S.mand.list.length ? 1 : 0); put1("bof", bn ? plural(bn, "break") : "None", bn > 0); put1("ref", PERS.length ? plural(PERS.length, "date") : "None", PERS.length > 0);
    const lim = ys.map(y => S.auto.n[y]); put1("auf", lim.every(n => n === null) ? "All" : lim.map((n, x) => n === null ? "All" : bal(n)).join(", "), lim.some(n => n !== null)); }

  // ---- each strategy's result, worked out by Auto-plan itself with drawing held off, then every day put back
  const sig = () => JSON.stringify([S.weekOff, S.week2, S.rot, S.bank, S.bal, S.pin, S.mand.list, S.auto.n, S.st, S.start, S.hrs, [...YS]]);
  let made = null, RES = {};
  function tryAll() { const keep = { rows: holdRows(), part: [...PART], k: S.auto.k, undo: AUTOUNDO, sel: selDay, cand: candDays, flt: [...FLT], away: AWAY, off: AUTOCANDS }, P = ptoChanged, V = see, out = {};
    try { ptoChanged = () => {}; see = () => {};
      for (const [k] of AUTO_K) { S.auto.k = k; plain(); preBuild(); holdSync(); const bl = shownBreaks(), days = ptoDays().filter(inShown); out[k] = { off: bl.reduce((s, x) => s + x.b - x.a + 1, 0), n: bl.length, b: boost(bl.reduce((s, x) => s + addDays(x.a, x.b), 0), days.length), d: [...HOLD.keys()].filter(autoTag).sort((a, b) => a - b).join() }; holdLoad(keep.rows); }
    } catch (e) { out.err = e; console.error("preview", e); }
    ptoChanged = P; see = V; PTO.clear(); HOLD.clear(); for (const r of keep.rows) put(r[0], { k: r[1], id: r[2] ?? undefined, a: !!r[3], s: r[4] ?? undefined }); PART.clear(); for (const [i, p] of keep.part) PART.set(i, p);
    S.auto.k = keep.k; AUTOUNDO = keep.undo; selDay = keep.sel; candDays = keep.cand; FLT.clear(); keep.flt.forEach(f => FLT.add(f)); AWAY = keep.away; AUTOCANDS = keep.off; preBuild(); holdSync(); return out; }
  const plain = autoPlan; autoPlan = function () { plain(); made = sig(); };
  const has = () => [...HOLD.keys()].some(autoTag);
  function auto() { const on = has() && S.auto.k, r = on && RES[S.auto.k], now = on ? [...HOLD.keys()].filter(autoTag).sort((a, b) => a - b).join() : "", stale = on && r && made && made !== sig() && r.d !== now;
    for (const b of bar.children) { const x = RES[b.dataset.k]; b.lastChild.textContent = x ? x.off ? `${x.off} days off` : "No days left" : "\u00a0"; }
    strip.classList.toggle("stale", !!stale);
    const left = pyOn().reduce((n, y) => n + Math.max(0, aunMax(y)), 0);
    const h = stale ? `Settings changed since this plan. <button type="button" id="again">Plan Again</button>` : on ? esc(bar.querySelector(`[data-k="${S.auto.k}"]`).dataset.t) + "." : left ? `Pick one to place your ${balAmt(left)}.` : "No PTO days left to place.";
    if (say._h !== h) { say._h = h; say.innerHTML = h; } }
  say.addEventListener("click", ev => { if (ev.target.id !== "again") return; autoPlan(); scnKeep(); });

  let t = 0, last = ""; function later() { clearTimeout(t); t = setTimeout(() => { const g = sig() + JSON.stringify([holdRows().filter(r => !r[3]), S.start, [...OFFEV.keys()], PERS.length, [...PRE]]); if (g !== last) { last = g; RES = tryAll(); } auto(); }, 60); }
  const drawn = ptoChanged; ptoChanged = function () { drawn(); after(); }; const pm = paintMode; paintMode = function () { pm(); values(); };
  function after() { for (const f of $("legal").querySelectorAll(".lfold")) if (!f.open) f.open = true; if (!S.auto.k) made = null; else if (!made) made = sig(); values(); auto(); later(); marks(); if (strip.querySelector(".cellf[open]")) placeDrops(); }

  // ---- a break is one solid shape: which of its ends run on into the next week, and its length
  let mq = 0; function marks() { cancelAnimationFrame(mq); mq = requestAnimationFrame(() => { for (const g of document.querySelectorAll("#year .grid")) { const cells = [...g.children].filter(c => !c.classList.contains("clines")), runs = []; for (const c of cells) c.classList.remove("mkfree"); let run = null;
      for (const l of g.querySelectorAll(".brkl")) { const [r, c] = l.style.gridArea.split("/").map(s => parseInt(s)), k = +l.style.getPropertyValue("--k"), a = (r - 1) * 7 + c - 1, z = a + k - 1, ia = +cells[a]?.dataset?.i, iz = +cells[z]?.dataset?.i, at = i => !!document.querySelector(`#year .day.str[data-i="${i}"]`);
        l.classList.toggle("cl", at(ia - 1)); l.classList.toggle("cr", at(iz + 1)); delete l.dataset.n;
        if (run && run.z === a - 1) { run.z = z; run.s.push([l, a, k]); } else runs.push(run = { z, s: [[l, a, k]], i: ia }); }
      for (const u of runs) { if (isNaN(u.i)) continue; let a = u.i, z = u.i; const is = i => isOff(i) || PTO.has(i); while (is(a - 1)) a--; while (is(z + 1)) z++; const n = z - a + 1; let best = null;
        for (const [l, s, k] of u.s) for (let x = k - 1; x >= 0; x--) { const c = cells[s + x]; if (!c || c.matches(".pto,.legal,.pre,.leave,.part,.ctx")) continue; const v = c.querySelector(".lbl")?.textContent.trim() ? 1 : 2; if (!best || v > best.v) best = { l, v, x: (k - 1 - x) / k }; }
        let free = true; for (let i = a; i <= z; i++) if (PTO.has(i) || PRE.has(i)) free = false;   // a holiday weekend that uses no PTO is not one of the plan's breaks: drawn light
        for (const [l, s, k] of u.s) { l.classList.toggle("free", free); for (let x = 0; x < k; x++) cells[s + x]?.classList.toggle("mkfree", free); }
        if (best && n > 1) { best.l.dataset.n = n + " days"; best.l.style.setProperty("--lx", best.x); } } } }); }
  const ry = refreshYear; refreshYear = function () { ry(); marks(); };

  // ---- color patterns beside the picture themes: a theme that is colors only
  const PK = "pto-mk.palette", pals = [["daylight", "Daylight"], ["pool", "Pool"]], G = $("theme-g"), R = document.documentElement;
  for (const m of ["dark", "light"]) { const at = G.querySelector(`button[data-m="${m}"]`); for (const [id, n] of [...pals].reverse()) { const b = el("button", "", `<i class="pal ${id} ${m}"></i>${n}`); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false"); b.dataset.pal = id; b.dataset.pm = m; at.after(b); } }
  const pal = id => { if (id) R.dataset.pal = id; else delete R.dataset.pal; try { localStorage.setItem(PK, id || ""); } catch (e) {} paintPal(); };
  const paintPal = () => { const p = R.dataset.pal; for (const b of G.querySelectorAll("button[data-pal]")) b.setAttribute("aria-checked", b.dataset.pal === p && (b.dataset.pm === "dark") === isDark()); if (p) { for (const b of G.querySelectorAll('button[data-id=""]')) b.setAttribute("aria-checked", "false"); $("theme-v").textContent = pals.find(x => x[0] === p)[1]; } };
  G.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; if (!b.dataset.pal) return pal(null); ev.stopImmediatePropagation(); setArt(null); if ((b.dataset.pm === "dark") !== isDark()) $("theme").click(); pal(b.dataset.pal); }, true);
  $("theme").addEventListener("click", () => setTimeout(paintPal)); { let p = null; try { p = localStorage.getItem(PK); } catch (e) {} if (p) { R.dataset.pal = p; paintPal(); } }
  window.mkTest = { tryAll, sig, snap: () => JSON.stringify(snapshot()) };
  setMode(BASIC, false); ptoChanged();
})();
