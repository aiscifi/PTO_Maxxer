<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## What it is
Interactive 2027–2028 calendar for planning PTO. Shows a selectable employer holiday schedule, ~10,000
observances in filterable categories, personal reminders, suggests bridge days, and builds a PTO request.

- **Live page (artifact, private):** https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5 — **now
  v0.3.l**, version id `1794367055-4bf5`. **Canonical slug for publishing:
  `f9b4d44b-479c-48c8-a86d-7fb37a307b26`.** (v0.3.k `1794360363-9fdd`; v0.3.j `1794355568-10a2`; v0.3.i `1794338942-35af`; v0.3.h `1794332348-b78c`;
  v0.3.g `1794329398-5c1e`; v0.3.f `1794323868-0cb6`; v0.3.e `1794321890-12dc`; v0.3.d `1794319908-51c4`;
  v0.3.c `1794281276-e5a5`; v0.3.b `1794274141-3761`; v0.3.a `1794252742-414a`; v0.2.i `1794246248-6359`;
  v.14 `1794083570-bef0`.) Declares the `downloads` capability; contract 0.2.96 — both carried forward
  unchanged on every publish. **Live subscription is not supported from a remote session**, so this
  session is never notified of a republish or a comment; the artifact must be re-read on demand.
- **Source + build:** `build/` in this project. The artifact HTML is generated, never hand-edited.
  `build/page/template.html` and `build/page/script.js` carry the **published** v0.3.j code.
- **Scope:** years in settings.tsv `years` (2027,2028). Dec 31, 2026 is a view-only lead-in day;
  Jan 1–6, 2029 finish the last week.
- **Page facts (v0.3.j, measured):** ~532 KB published; data block **411,370 chars on 2 lines, still
  byte-identical to v.14**; `script.js` is 880 lines / ~64 KB (was ~58 KB at v0.3.h — the engine
  rewrite is net +6 KB), `template.html` 571 lines. 10,015 events, 738 day cells, 24 month grids.
  36 rows in the holiday table (28 from `bank_holidays.tsv`, 8 computed). External requests: none since
  v0.8.70 (PTO-032: fonts and jsPDF are in the page). No fetch.
