// PTO-410: the bar that picks a look, and the cells of look 3. Nothing here changes how a plan is made.
{ const L = [["", "Today"], ["line", "1 Line"], ["bar", "2 Bar"], ["cells", "3 Cells"], ["bulb", "4 Thermometer"]], R = document.documentElement, B = document.createElement("div");
  B.id = "thbar"; B.innerHTML = "<span>Thermometer look</span>" + L.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join(""); document.body.prepend(B);
  const pick = k => { if (k) R.dataset.th = k; else delete R.dataset.th; for (const b of B.querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.k === k); };
  B.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(b.dataset.k); }); window.thPick = pick; pick("line");
  const cz = (p, n, cls, g) => { let c = p.querySelector(".cz"); if (!c) { c = document.createElement("div"); c.className = "cz"; p.prepend(c); } if (c.children.length !== n) c.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--g:${g ? g(i) : 1}"></i>`).join(""); c.classList.toggle("fine", n > 25); [...c.children].forEach((x, i) => x.className = cls(i)); return c; };
  const draw = () => { const [m, n] = S.auto.w, w = i => ((i - m) % 12 + 12) % 12 < n;
    cz($("au-w"), 12, i => [w(i) && "on", w(i) && (!i || !w(i - 1)) && "a", w(i) && (i === 11 || !w(i + 1)) && "z"].filter(Boolean).join(" ")).querySelectorAll("i").forEach((x, i) => x.textContent = "JFMAMJJASOND"[i]);
    for (const r of document.querySelectorAll("#au-th input[type=range]")) { const s = r.id === "au-s"; cz(r.parentNode, s ? 4 : +r.max || 1, i => (s ? i <= +r.value : i < +r.value) ? "on" : "", s ? i => i + 1 : null); } };
  const old = renderAuto; renderAuto = function () { old(); draw(); }; draw();
  // a press or a drag on the cells sets the slider under them
  $("au-th").addEventListener("pointerdown", e => { const p = e.target.closest(".aunt"), r = p && p.querySelector("input"); if (R.dataset.th !== "cells" || !r || r.disabled) return; e.preventDefault();
    const set = ev => { const q = p.getBoundingClientRect(), c = [...p.querySelectorAll(".cz i")], x = ev.clientX; let v = c.findLastIndex(i => i.getBoundingClientRect().left <= x); if (r.id !== "au-s") v = x < q.left + 3 ? 0 : v + 1; v = Math.max(0, v); if (v !== +r.value) { r.value = v; r.dispatchEvent(new Event("input", { bubbles: true })); } };
    set(e); p.setPointerCapture(e.pointerId); p.onpointermove = set; p.onpointerup = p.onpointercancel = () => { p.onpointermove = null; }; r.focus({ preventScroll: true }); }); }
