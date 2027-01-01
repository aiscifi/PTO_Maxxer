// PTO-653: the Compare mode drawn on the real page (v2.2.40 with pto-607-v2 merged and page.diff). The plans of several Cals are a rough trial, not the engine.
const { launch } = require(process.env.PAGE || "/tmp/mock/tools/tests/ui-lib.js"), out = process.env.OUT || "/tmp/out/";
require("fs").mkdirSync(out, { recursive: true });
const cmp = () => $("md-c").click();
const A = () => { S.bal[2027].grant = 10; ptoChanged(); T.auto("bal", 10); scnKeep(); };
const B = () => { scnShow(1); T.weekOff(["Sat", "Sun", "Fri"]); S.bal[2027].grant = 14; ptoChanged(); scnKeep(); };
const own = () => { T.auto("bal", 14); scnKeep(); };
const both = () => { scnFlip(0); selDay = null; refreshYear(); };
const shared = () => { scnShow(0); autoOff(); ptoChanged(); scnKeep(); scnFlip(1); for (let g = 0; g < 20; g++) { const O = shOffers(CAL_MP).filter(x => !x.over).sort((p, q) => q.w - p.w || q.n - p.n), wk = O.filter(x => x.n >= 7 && x.n <= 11), have = shRuns(CAL_MP).filter(x => x.pto && x.n >= 7).length, pick = have < 2 && wk.length ? wk[0] : O[0]; if (!pick) break; shTake(CAL_MP, pick.cost, true); }
  for (const k of [1, 0]) { scnShow(k); T.auto("bal", 14); scnKeep(); } scnFlip(1); selDay = null; refreshYear(); };
const C = () => { scnCopyTo(2); scnKeep(); };
const keepA = () => { window.KA = true; };
const amp = () => { const h = $("shr"), d = document.createElement("div"); d.className = "amp"; const ka = window.KA;
  d.innerHTML = "<b>Auto Maxxer Plans</b>" + CAL_MP.map(D => `<div><u style="background:var(--pl${D.k})"></u>${D.name}<span>${ka && !D.k ? "Kept as it is" : `All ${[...D.yrs.values()][0].pto} days`}</span><i class="swt" aria-checked="${!(ka && !D.k)}"></i></div>`).join(""); h.prepend(d); h.scrollTop = 0;
  document.querySelectorAll("#au-strat button").forEach(b => b.disabled = false); $("aureset").disabled = false;
  { const [fr, s] = window.DU || [1, "All Days"], r = $("au-ns"); r.innerHTML = `<div class="thr"><span class="thl" style="left:18px">Days to Use</span><span class="thv" style="left:auto;right:${fr === 1 ? 24 : 12}px">${s}</span><div class="aunt" style="--fr:${fr}"><i class="auh"></i></div></div>`; }
  if (NARROW.matches) document.querySelector(".main").scrollTop = 0; };
const tl = () => { $("vw-tl").click(); };
const tls = () => document.querySelectorAll("#tl-c section").forEach((s, k) => { const n = s.querySelector("[data-solo], .nm"), e = document.createElement("span"), off = window.KA && !k; e.className = "ampt"; e.innerHTML = `Auto Maxxer<i class="swt" aria-checked="${!off}"></i>${off ? "<em>Kept as it is</em>" : ""}`; n?.after(e); });
const adv = () => $("md-a").click(), bas = () => $("md-b").click(), W = { wait: 500 };
const S_ = { "1-compare-one-cal": [A, cmp], "2-compare-calendar": [cmp, A, B, shared, amp], "3-compare-timeline": [cmp, A, B, shared, keepA, amp, tl, W, tls], "7-within-reach": [cmp, () => { S.bal[2027].grant = 12; ptoChanged(); T.auto("bal", 9); scnKeep(); window.DU = [9 / 14, "9 Days"]; }, B, () => { T.auto("bal", 9); scnKeep(); }, both, amp, () => { const h = $("shr"), e = h.querySelectorAll("h3")[1]; h.scrollTop = e.offsetTop - h.offsetTop - 4; }], "4-advanced": [cmp, A, B, own, C, adv], "5-basic": [cmp, A, B, own, C, adv, bas] };
const ph = { "p1-basic": S_["5-basic"], "p2-advanced": S_["4-advanced"], "p3-compare": [cmp, A, B, shared, amp, W, () => { document.querySelectorAll(".main, .center, .desk").forEach(e => e.scrollTop = 0); }], "p4-compare-planner": [cmp, A, B, shared, amp, () => goPane("max")] };
(async () => { const L = await launch(), only = process.argv[2];
  const read = () => JSON.stringify({ cals: CAL_MP && CAL_MP.map(D => { const q = [...D.yrs.values()][0]; return [q.pto, q.off, q.n]; }), shared: CAL_MP && shRuns(CAL_MP).reduce((n, x) => n + x.n, 0) });
  for (const [set, w] of [[S_, +process.env.W || 1440], [ph, 390]]) for (const [n, s] of Object.entries(set)) { if (only && !n.startsWith(only)) continue; const p = await L.show([n, "a", s], { w, dark: true }); await p.screenshot({ path: `${out}${n}.png` }); console.log(n, p.errors.join("; "), await p.evaluate(read)); await p.context().close(); }
  await L.close(); })();
