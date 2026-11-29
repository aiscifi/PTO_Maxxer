# STATE - PTO Planner

The one state file, rewritten by Claude at the close of each session (skill `pto-close`). Procedure: `CLAUDE.md`. What each file
is: `README.md`. Standing rules and style: `docs/working-agreement.md`. Rows and statuses: `python3 tools/pto orient`.
Last updated: 11/29/2026 (chat 49: holiday icons done, v0.7.66 live; the five event rows ordered; state harvest tested on 3 states).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.66**, version id `1795942346-cd6d`. The next publish label is **v0.7.67**.
- The page shows its label under its title. Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Chat 49

- **Icons (PTO-090, Done):** v0.7.64 to v0.7.66. Every day-to-icon assignment is a row of `build/source/icons.tsv` (match
  `holiday` for federal and employer days). He approved all, the eagle included. Known and left on his word: the second icon of a
  two-icon cell (10/11/2027) is cut at the cell edge; "don't trace"; a future review may take such things.
- **Closed on his word:** PTO-090, PTO-190, PTO-193 (Done); PTO-158, PTO-159 (Merged into PTO-185); PTO-202 (Merged into PTO-204).
  PTO-158: he may still review its status; do not change it unasked. PTO-173 moved to 2.0.
- **New 2.0 rows:** PTO-212 (modifier and right-click actions), PTO-213 (their mobile counterpart), PTO-214 (event corrections,
  by edit or by email), PTO-215 (a periodic agent reading official state legislative data).

## The five rows left in 0.7, in his conceptual order (chat 49)

1. Build the structure: PTO-155 (appears built; open for the reviews).
2. Identify and populate the inventory: PTO-157.
3. Curate and categorize: PTO-017.
4. Provenance and links: PTO-122.
5. A filtering (or other) control for the 50 states and larger subcategories: PTO-185 (decided, not built).

The mapping of rows to steps is Claude's; he has seen it and not corrected it.

## Next chat opens here: PTO-157, the usage test

Read `decisions/PTO-157.md` (the chat 49 entries) first. The agreed process: any source, official preferred; harvest everything
a state designates (day off, commemorative, statehood) with kind, source, link and cite columns; one Haiku agent a state, side
by side; the main session only merges; nothing enters the event tables before Lief reviews.

1. **He decides after reviewing chat 49:** raise the page-read limit (his lean; an undated observance has no value unless it
   is month-long, but harvesting is cheap and a filter can drop it).
2. **The test:** another batch of three states. He notes his usage statistics before and after, to learn what 4 to 5 million
   Haiku tokens for the 48 other states would take from his limits. Tell him before launching, so he can read the "before".
3. **His three sources** (pasted, so readable): the Wikipedia page on holidays with paid time off ("perhaps enough for the
   purposes of this version"), incorp.com state closings (when state offices are actually closed), the Alaska archives page of
   designated days. URLs are in `decisions/PTO-157.md`. Consider them as the base before any statute page.
4. **Fix before the full run:** the skip rule dropped Juneteenth in Hawaii (keep a federal-named day a state designates); raise
   the read limit for states with one section a page (Massachusetts: 204 of 226 names undated); Hawaii dates came from a 2017
   copy; only Hawaii designates a statehood day.
5. The test table is `docs/data-sources/state-harvest-test/harvest.tsv` (368 rows, unreviewed, not event data).

After PTO-157: PTO-017 (Spiritual pre-screen not started; the list-length count for his sub-subcategory review is owed), then
PTO-122, then PTO-185.

## The course (Lief, chat 42)

1. Functional work is settled from the rules file. Lief reviews for direction and will not validate every case.
2. All UI/UX work is 0.8. A UI observation made during 0.7 becomes a backlog row, not a build, unless he orders it.
3. Where a control he proposes departs from a standard pattern, say so and show the standard one before building.
4. An anomaly he reports (cards or Auto-plan): reproduce it (cards: real mouse clicks), check it against `docs/pto-rules.md`,
   state the rule and what would change, build on his word. Auto-plan and the card functions are final for shipping.

**0.8 (UI/UX):** PTO-200 (Leif Erikson Day card with no PTO day; its icon, the horned helmet, is live), PTO-204 (carries
PTO-202), PTO-206 to PTO-211. v0.7.46 is unreviewed (PTO-192). The build label moves to a menu item when the page is a live
website (his note; no row yet). **0.9:** PTO-145 (do not ask), PTO-161, PTO-168. The generated sweep waits until after release.

## Rules that carry over

- Event data: a change to any event is a new row in `curation.tsv`, never an edit to a source or to `events.tsv`. Names and
  dates only are taken from any source; aggregators are finding aids and link targets. Data file license CC BY-SA 4.0.
- "This tool will not promote celebrations rooted in slavery nor the confederacy. Observations are appropriate" (Lief, chat 34).
  It applies at curation to harvested state days (Texas lists Confederate Heroes Day as a day off).
- Fetching: only URLs returned by a search, linked from a fetched page, or pasted by Lief. In the chat 49 test, Haiku agents
  searched and read pages with no permission prompt; if an agent's prompt ever appears, he cannot answer it, so fall back to
  the main session.
- He does not want Fable time spent on harvesting: agents do the reading, the main session merges.
- Kept on his word: a Major event on a day off gets a card and no PTO request; card centre and card x stay different.

## Open gaps

1. The page test covers PTO days, cards, events, reminders and Auto-plan (23 named cases); nothing tests the Events lists' look,
   the icons, the Inputs panel, accrual, the request texts or the layout. The generated sweep was not run since v0.7.55 and its
   script was only partly kept up: expect to repair it first. It waits for after the release.
2. Auto-plan was checked by Claude on 2027 alone and on both years at the default 10 days; other schedules than the two he
   tested, accrual with a mid-year start, and a plan with many hand-placed breaks were not looked at.
3. `build/work/data2.js` is a build product held as source (very long lines: never print it); `tools/publish-prep` restores it.
4. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
5. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site; print and PDF are unchecked there.
6. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
7. `#i-feather` is in the page and unused. A comment above `BANK_ICON` in `build/page/script.js` still says the map lives there.
