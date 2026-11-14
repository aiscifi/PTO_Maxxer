# STATE — PTO Planner (main thread)

One page, maintained by Claude at the close of each main-thread session. Procedure and the two-thread
rules are in `README.md`; style is in `docs/working-agreement.md`. Rows, statuses and the current
version are not restated here: run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/13/2026 (chat 26 closed; PTO-012, PTO-126 and PTO-127 Done; v0.4.s live and approved).

**The 0.7 event data thread (PTO-122, PTO-123) runs in parallel: `docs/data-sources/EVENT-DATA-STATE.md`.
Not restated here.**

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.4.s**, version id `1794629289-d9cb`, sha256 `54a22909...24ca5c83` (checked against
  the artifact in chat 26). The next publish label is **v0.4.t**.
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## Next steps

0.4 in Lief's order: **PTO-012, then PTO-095.** Do not start PTO-095 until he says so. PTO-097 is Done (chat 23).

**PTO-012** (work-schedule types) is Done at v0.4.r (Lief, chat 26). Hourly schedules are for Version 2.

**PTO-126** and **PTO-127** (0.4, added by Lief in chat 26) are Done at v0.4.s: two months side by side
from a 1400px window up; the left pane stops narrowing at 324px.

**Next: PTO-095** (PTO Inputs panel, Basic and Advanced), the last open 0.4 row. Lief starts it in a new
chat. Read `decisions/PTO-095.md` first: three open questions (where rounding happens, what Available is
as of, what the request text cites), none to be answered mid-build, and one overlap to put to him -
Advanced mode's 'known company closures' is now largely Mandated days off. Nothing is built beyond the
empty placeholder panel. Design and questions first; build on his word.

New at 0.8 in chat 26: PTO-124 (review the PTO Maxxer cap and inner scroll), PTO-125 (mark the year break
in the calendar view).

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
