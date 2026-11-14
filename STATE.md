# STATE — PTO Planner (main thread)

One page, maintained by Claude at the close of each main-thread session. Procedure and the two-thread
rules are in `README.md`; style is in `docs/working-agreement.md`. Rows, statuses and the current
version are not restated here: run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/13/2026 (chat 23; PTO-097 closed at v0.4.i; PTO-012 first rounds live as v0.4.l).

**The 0.7 event data thread (PTO-122, PTO-123) runs in parallel: `docs/data-sources/EVENT-DATA-STATE.md`.
Not restated here.**

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.4.l**, version id `1794615483-bf80`, sha256 `2c317607...98519932` (checked against
  the artifact in chat 23). The next publish label is **v0.4.m**.
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## Next steps

0.4 in Lief's order: **PTO-012, then PTO-095.** Do not start PTO-095 until he says so. PTO-097 is Done (chat 23).

**PTO-012** (work-schedule types) is In progress. Whole-day schedules only; hours are for Version 2. Approved
by Lief through v0.4.k: Weekly and 9/80 pills, the second week row, the swap control, and the no-strand
change (a workday the schedule itself leaves alone is not stranded). Live as v0.4.l: later chevron
steps buy at least two workdays (Lief: 'Keep v0.4.l'), and a Default button in Your Schedule (built at
his request, not yet commented on). **Next: build the 2-2-3, 4/4 and 48/96 pills** - he has agreed the
order but has not yet said 'go' for this round. Agreed
and still to build, in order: 2-2-3, 4/4 and 48/96 pills (a stored cycle and a first day on, ringed in
gold, moved by clicking a day); 24/48 (the no-strand change it needed is done); Mandated days off, an expanding section in Your Schedule
with Teacher, Manufacturer and Custom. The agreed look is `mockups/pto-012-schedules.html`; the detail
is in `decisions/PTO-012.md`.

Lief wants the PTO Maxxer list's cap and inner scroll dropped too, as its own row; not yet filed (PTO-106
covers inner scrolls in the left pane at 0.5).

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
