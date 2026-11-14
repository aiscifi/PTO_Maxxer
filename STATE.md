# STATE — PTO Planner (main thread)

One page, maintained by Claude at the close of each main-thread session. Procedure and the two-thread
rules are in `README.md`; style is in `docs/working-agreement.md`. Rows, statuses and the current
version are not restated here: run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/13/2026 (chat 26; PTO-012 fully built, live as v0.4.p, awaiting review).

**The 0.7 event data thread (PTO-122, PTO-123) runs in parallel: `docs/data-sources/EVENT-DATA-STATE.md`.
Not restated here.**

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.4.p**, version id `1794626680-4fdb`, sha256 `f8e31db1...8ace1082` (checked against
  the artifact in chat 26). The next publish label is **v0.4.q**.
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## Next steps

0.4 in Lief's order: **PTO-012, then PTO-095.** Do not start PTO-095 until he says so. PTO-097 is Done (chat 23).

**PTO-012** (work-schedule types) is In progress and fully built. Whole-day schedules only; hours are for
Version 2. Approved by Lief through v0.4.o: all six pills, the swap control, Reset, the no-strand and rung
rules, and Mandated days off (dated breaks with years, a second click clears, Custom starts an empty
list; presets in `build/source/mandated.tsv`). Live as v0.4.p and awaiting his review: no PTO Maxxer card
for an anchor inside a mandated break; Teacher winter break as the week between Christmas and New Year;
a confirm click on a pill when the breaks were changed. **Open, his to rule:** whether mandated days
count in a break's consecutive days off (they do today; Claude advised keeping that). Assumptions put to
him are in the last chat 26 entry of `decisions/PTO-012.md`. When he approves and rules, set PTO-012 Done.

Lief (chat 26) wants the header and scenarios UX revisited: PTO-113 at 0.8, which now also holds the two
Reset buttons.

The PTO Maxxer list's cap and inner scroll: filed as PTO-124 at 0.8, a review (PTO-106 covers inner
scrolls in the left pane at 0.5).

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
