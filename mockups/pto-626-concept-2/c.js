/* PTO-626, second concept. It draws the page's own state again; no plan rule and no card rule changes. */
(() => {
  const R = document.documentElement, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  const on = () => R.classList.contains("cx"); R.classList.add("cx");
  R.dataset.theme ||= isDark() ? "dark" : "light";

  // ---- the bar over the page: what is a mockup's and not the design's
  const bar = el("div"); bar.id = "cxbar"; document.body.prepend(bar);
  const group = (name, items, go) => { const g = el("div", "g", `<span>${name}</span>`); g.setAttribute("role", "group"); g.setAttribute("aria-label", name); for (const [k, n] of items) { const b = el("button", "", n); b.type = "button"; b.dataset.k = k; b.addEventListener("click", () => { go(k); paintBar(); }); g.append(b); } bar.append(g); return g; };
  const gV = group("Page", [["now", "Today"], ["new", "Concept"]], k => { R.classList.toggle("cx", k === "new"); ptoChanged(); foldFit(); });
  const gP = group("Colors", [["", "Default"], ["daylight", "Daylight"], ["pool", "Pool"], ["park", "Park"]], k => { setArt(null, false); if (k) R.dataset.pal = k; else delete R.dataset.pal; });
  const gR = group("Dates", [["y", "Year"], ["c", "Custom Range"]], k => { if (k === "y") rngPick([Math.min(...YS)]); else startSet(isoOf(Math.max(TODAY_I, 0) + 30), null, isoOf(Math.max(TODAY_I, 0) + 400)); $("rng").hidden = true; ptoChanged(); });
  function paintBar() { const set = (g, v) => { for (const b of g.querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.k === v); }; set(gV, on() ? "new" : "now"); set(gP, R.dataset.pal || ""); set(gR, ST === null ? "y" : "c"); }

  $("theme-g").addEventListener("click", ev => { if (ev.target.closest("button")) { delete R.dataset.pal; paintBar(); } }, true);   // a picture theme and a color theme are never on together

  // ---- PTO-622: the PTO year, a fourth submenu of PTO Balance while a Custom Range is on
  const pf = el("details", "oshift"); pf.id = "pyf";
  pf.innerHTML = `<summary class="divlab" title="Click to show or hide your PTO year"><span class="fs">PTO Year</span></summary><div class="drop"><div class="pyr"><label for="py-in">Fiscal Start<small>The day your PTO renews</small></label><input id="py-in" type="text" inputmode="numeric" maxlength="5" placeholder="mm/dd" autocomplete="off"></div><div class="pyr"><span id="py-l">Prorate PTO<small id="py-s"></small></span><button type="button" class="sw" id="py-sw" role="switch" aria-labelledby="py-l"></button></div></div>`;
  $("hrf").after(pf);
  $("py-sw").addEventListener("click", () => $("pro-c").click());
  { const i = $("py-in"), r = $("rn-in"); i.addEventListener("change", () => { r.value = i.value; r.dispatchEvent(new Event("change")); scnKeep(); }); i.addEventListener("keydown", e => { if (e.key === "Enter") i.blur(); }); i.addEventListener("focus", () => i.select()); }
  function pyear() { const s = !$("pro-row").hidden; pf.classList.toggle("shown", s); if (!s) pf.open = false; $("py-sw").setAttribute("aria-checked", !!S.pro); if (document.activeElement !== $("py-in")) $("py-in").value = $("rn-in").value;
    const y = proY(); $("py-s").textContent = S.pro && y !== null ? `${balAmt(grantOf(y))} of ${bal(balIn(y, "grant"))} in ${y}` : "A part-year share of Available"; }
  // a submenu's name carries its value once it has one
  const fv = (id, v) => { const f = $(id); let e = f.querySelector(".cv"); if (!e) { e = el("span", "cv"); f.append(e); } e.textContent = on() ? v : ""; };
  const oldUse = renderUse; renderUse = function () { oldUse(); fv("cof-l", carryOn() ? String(Math.max(...pyOn().map(carryOf))) : ""); };

  // ---- PTO-620: every break once, in two groups, with no filter
  const sugs = renderSugs, ALL = ["hol", "auto", "imp"]; let user = null;
  renderSugs = function () {
    if (!on()) { if (user) { FLT = new Set(user); user = null; } return sugs(); }
    user ||= [...FLT]; FLT = new Set(ALL); sugs();
    const act = document.activeElement, top = $("sugscroll").scrollTop;
    for (const y of YEARS) { const box = $("sugs" + y), cards = [...box.querySelectorAll(".sug")]; if (!cards.length) continue;
      const by = new Map(); for (const c of cards) { const k = c.querySelector(".pip").dataset.g, G = SUGS.find(g => g.key === k); if (!G) continue; const id = G.rest ? "r" + k : G.a; if (!by.has(id)) by.set(id, []); by.get(id).push([G, c]); }
      const inn = [], more = []; for (const L of by.values()) (L.some(([G]) => G.p.length) ? inn : more).push(brk(L, y));
      const rows = [...box.querySelectorAll(".partrow")]; box.textContent = "";
      const head = (t, n) => box.append(el("div", "cxh", `${t}<span>${n}</span>`));
      head("Breaks in your plan", inn.length); if (inn.length) box.append(...inn, ...rows); else box.append(...rows, el("p", "cxe", "No PTO placed yet. Pick a strategy, click days on the calendar, or extend a holiday below."));
      if (more.length) { head("Holidays you could extend", more.length); box.append(...more); } }
    if (act && act.isConnected && act !== document.activeElement) act.focus({ preventScroll: true }); $("sugscroll").scrollTop = top; };
  function brk(L, y) { const F = L[0][0], Z = L[L.length - 1][0], rest = F.rest, a = rest ? F.at : F.a, b = rest ? F.to : F.b, D = range(a, b), p = D.filter(i => PTO.has(i)), seg = segments().find(s => s.a <= a && s.b >= b), e = el("div", "bk" + (p.length ? "" : " fr"));
    const name = seg && !rest ? brkTitle(seg) : F.label.replace(/ · .*/, ""), h = el("div", "bkh"); h.append(cardTo(name, () => hlTo(a, b, F.day)), el("b", "", rest ? "" : plural(D.length, "day")));
    const f = el("div", "bkf"), base = `${rng(a, b, monDay)}${p.length ? " · " + plural(p.length, "PTO day") : ""}`, s = el("span", "", base); f.append(s);
    if (p.length) { const x = el("button", "", "Remove"); x.type = "button"; x.title = "Give back the PTO days of this break"; x.addEventListener("click", () => { p.filter(i => !isPast(i)).forEach(letGo); candDays = new Set(); ptoChanged(); scnKeep(); }); f.append(x); }
    const w = el("div", "bkb"), d = el("div", "bkd" + (D.length > 9 ? " tiny" : ""));
    for (const i of D) { const P = PTO.has(i), H = !P && !!holAt(i), c = el(P ? "button" : "span", P ? "p" : H ? "h" : "", String(dateOf(i).getDate())); c.title = `${monDay(i)}: ${P ? "PTO. Click to give it back" : H ? "holiday" : "day off"}`; if (P) { c.type = "button"; c.setAttribute("aria-label", c.title); c.addEventListener("click", () => CELLS.get(i)?.click()); } d.append(c); }
    const pl = L[0][1].querySelector(".pips"), pr = L[L.length - 1][1].querySelectorAll(".pips")[1]; w.append(pl, d, pr);
    // a step hovered says what the whole break becomes
    for (const q of w.querySelectorAll(".pip:not(.none)")) { const say = () => { const m = q.getAttribute("aria-label").match(/: (.*)$/); s.textContent = m ? m[1].replace(/, (\d+ days?) off/, " · $1").replace(/, (\d+ PTO)/, " · $1") : base; }; q.addEventListener("mouseenter", say); q.addEventListener("focus", say); q.addEventListener("mouseleave", () => s.textContent = base); q.addEventListener("blur", () => s.textContent = base); }
    e.append(h, f, w); return e; }

  // ---- a break is one solid shape: which ends run on into the next week, and its length (from the first concept)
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
  const drawn = ptoChanged; ptoChanged = function () { drawn(); pyear(); paintBar(); };

  if (BASIC) $("md-a").click(); if (!S.auto.k) $("au-strat").querySelector("button").click();
  ptoChanged(); foldFit();
})();
