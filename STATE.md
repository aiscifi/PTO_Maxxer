# STATE — PTO Planner (main thread)

One page, maintained by Claude at the close of each main-thread session. Procedure and the two-thread
rules are in `README.md`; style is in `docs/working-agreement.md`. Rows, statuses and the current
version are not restated here: run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/19/2026 (chat 28 open; v0.5.b live; PTO-135 built and awaiting review; PTO-136 awaiting Lief's pick of a selected look).

**The 0.7 event data thread (PTO-122, PTO-123) runs in parallel: `docs/data-sources/EVENT-DATA-STATE.md`.
Not restated here.**

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.5.b**, version id `1795100469-5f68`, sha256 `aa122cec...c9dddf05` (checked against
  `list_files` after the publish, chat 28). The next publish label is **v0.5.c**. Labels carry the backlog
  version being worked (Lief, chat 28); v0.4.y and v0.5.a are the same page.
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## Next steps

**0.4 is closed** (Lief, chat 27). PTO-095 (PTO Inputs panel) is Done at v0.4.x: Granted and Accrued,
per-year ledgers, pay cycles, paydays on the calendar, the ahead-of-accrual flags. Its rulings are in
`decisions/PTO-095.md`. PTO-130 (Mandated days off opens on Custom with a blank row) is Done too.

**0.5 is current** (chat 28). Live is **v0.5.b**.
- PTO-106 is Done (left-pane tabs, year pills, caps removed, 6px scroll bars; approved at v0.5.a).
- PTO-135 (collapsible panes; Expand calendar removed): **built at v0.5.b, In progress until Lief reviews
  it.** Claude's choices are in `decisions/PTO-135.md`. PTO-082 has no subject left; closing it is his call.
- PTO-136 (consistency pass: type scale, radii, pill size, and one selected look across tabs, pills and
  segmented controls): approved at 0.5, to be built after PTO-135. Lief wants a selected pill FILLED.
  Claude showed selected-state variants and a proposed scale in chat 28; **build on his pick.**
- PTO-108 is Done (`docs/patterns.md`).
Page test for the left pane: the pane is `#lpane` (not `#left`, which is the masthead's Remaining figure);
tabs `#ltabs [data-t=inputs|maxxer|events]`; pane handles `#ph-left`, `#ph-right` (`body.lc`, `body.rc`, `body.xp`); year pills `#yp-legal button`, `#yp-sug button`. Headless
Chrome hides scroll bars unless launched with `ignore_default_args=["--hide-scrollbars"]`.

Moved by Lief in chat 28: PTO-013 to 0.8 as a co-requisite of PTO-020 (its 2027 / 2028 pills were then built
under PTO-106; the row keeps the rolling-window part); PTO-014 (density
shading) to 0.8. New: PTO-134 (compact style guide, 0.9), which starts from the divergences in
`docs/patterns.md`.

New at 0.8 in chat 27: PTO-128 (left pane as a guided flow), PTO-129 (pay and accrual defaults by
schedule type), PTO-131 (join the stripe across connected days off), PTO-132 (mid-year start with
pre-booked PTO, beside PTO-020), PTO-133 (accrual cap).

New at 0.8 in chat 26: PTO-125 (mark the year break in the calendar view). PTO-124 is merged into PTO-106.

Lief (chat 26) wants the header and scenarios UX revisited: PTO-113 at 0.8, which now also holds the two
Reset buttons.

Lief reviews on the real page, so publish early and expect rounds; PTO-117 took five.

## Open gaps

1. **`build/work/data2.js` is a build product held as source.** It is the 411 KB data block, on lines
   about 395 KB long. Never print it. `./build.sh` reproduces it byte for byte, so whether it stays
   tracked is undecided. `build.sh` does `rm -rf work`: run it as `README.md` says and restore `build/work`.
2. **The engine test covers the engine only.** `tools/tests/run` (PTO-111) runs on every commit. A
   headless page test (playwright and Chrome are in the cloud workspace) has been written twice and
   never kept; it belongs under `tools/tests`.
3. **The reference files in `docs/`** (`behavior`, `layout`, `open-items`, `public-release`, `build`,
   `data-tables`, `what-it-is`, `competitors`) date from chat 13. Correct one when it is next touched.
   On procedure, `README.md` wins.
4. **Inside the Claude artifact viewer, browser storage is less dependable** than on an ordinary site
   and can come back empty.
5. **`docs/rollover.md` was written from the scripts, not from a run;** dropping the first year is untested.
6. **Data items pinned in chats but never added to the tables** are still to be caught up. That is 0.7 work.
7. PTO-119's two readings (Wed/Sun for his "Wed/Sat"; the week boundary on schedules without Sunday
   off) were never discussed separately. PTO-117 replaced that card, so they matter only if the old
   engine is restored.
8. `mockups/` predates the ladder model and is history only. On Lief's disk, `projects-000.zip` and
   `Claude outputs/` are ignored by git; the zip holds his other projects too and can be deleted.
