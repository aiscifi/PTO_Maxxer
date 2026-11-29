# STATE - PTO Planner

The one state file, rewritten by Claude at the close of each session (skill `pto-close`). Procedure: `CLAUDE.md`. What each file
is: `README.md`. Standing rules and style: `docs/working-agreement.md`. Rows and statuses: `python3 tools/pto orient`.
Last updated: 11/28/2026 (chat 48: Auto-plan is final for shipping; v0.7.63 live, PTO-201 Done).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.63**, version id `1795910562-7a55`. The next publish label is **v0.7.64**.
- The page shows its label under its title. Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Chat 48

- **Auto-plan is final for shipping on v0.7.63** (Lief: "No more revisions to auto-plan before shipping, unless i find something
  egregious"; "good enough for this free tool"). PTO-201 is Done. Its rules are `docs/pto-rules.md` U1 to U11; the history of
  the five builds (v0.7.59 to v0.7.63) is `decisions/PTO-201.md`. He tested the default schedule and Sat/Sun/Tue off at 10 and 15 days.
- **The generated sweep waits until after the public release** (his word). Do not run it or propose it before then.
- **New 0.8 rows:** PTO-210 (evaluate a way other than the centre to remove a reminder or event card), PTO-211 (a break that
  crosses the year end is boxed under both year headings; seen by Claude, not ruled).
- Claude's readings inside Auto-plan that he has seen and not reversed are listed in `decisions/PTO-201.md` (the entries of
  v0.7.60 to v0.7.62). They are settled unless he reports a result.

## The course (Lief, chat 42)

1. Functional work is settled from the rules file. Lief reviews for direction and will not validate every case.
2. All UI/UX work is 0.8. A UI observation made during 0.7 becomes a backlog row, not a build, unless he orders it.
3. PTO-185 and the category reviews follow the functional work.
4. Where a control he proposes departs from a standard pattern, say so and show the standard one before building.

## Next chat opens here

The functional work of 0.7 is done: the card functions (chat 47) and Auto-plan (chat 48) are both final. He names the next focus.
In his order so far:

**a. An anomaly he reports** (cards or Auto-plan): he gives the settings or a click sequence; Claude reproduces it (cards: with
real mouse clicks), checks it against `docs/pto-rules.md` (section 8 for cards, U1 to U11 for Auto-plan), states the rule and
what would change, and builds on his word.

**b. PTO-185** (State and local rule, multi-state tag, state filter): decided, not built. PTO-157 is saved for it.

**c. PTO-017, category reviews.** Claude pre-screens a category (same name in several paths, near-duplicate names on a day,
a missing year, national and state overlap), Lief reads it, decisions become curation rows. Order: Spiritual (pre-screen not
started), US observances, Sports, Months, UN, Awareness, then Fun and novelty by rule. Before telling him two entries are one
event, search the other names for the day. Also owed: the list-length count for his sub-subcategory review.

**d. Then, his order:** PTO-159, PTO-090, and PTO-122 last (provenance; "likely a non-issue", function first).

**Waiting on his word to close:** PTO-190 (validated through v0.7.45), PTO-155, PTO-193.
**On hold:** PTO-173, PTO-157. **Not traced:** PTO-202 (the 2028 calendar stays on screen); PTO-204 (0.8) would replace it.
**0.8 (UI/UX):** PTO-200 (Leif Erikson Day card with no PTO day; three icon mockups first: Viking helmet with horns, axe,
longship; 10/09/2027 is a Saturday, 10/09/2028 is Columbus Day). PTO-206 to PTO-211. v0.7.46 is unreviewed (pill borders,
Default pill width; PTO-192). The build label moves to a menu item when the page is a live website (his note; no row yet).
The rest is in `pto orient`.
**0.9:** PTO-145 (dead right pane: the LastPass root covered it; a `pointer-events: none` guard is live since v0.7.54; "I will
report if the bug is encountered again", so do not ask), PTO-161, PTO-168.

## Rules that carry over

- Event data: a change to any event is a new row in `curation.tsv`, never an edit to a source or to `events.tsv`. Names and
  dates only are taken from any source; aggregators are finding aids and link targets. Data file license CC BY-SA 4.0.
- "This tool will not promote celebrations rooted in slavery nor the confederacy. Observations are appropriate" (Lief, chat 34).
- Fetching: only URLs returned by a search, linked from a fetched page, or pasted by Lief, and from the main session: he
  cannot answer a permission prompt raised by an agent.
- Kept on his word: a Major event on a day off gets a card and no PTO request; card centre and card x stay different.

## Open gaps

1. The page test covers PTO days, cards, events, reminders and Auto-plan (23 named cases; P10 pins Auto-plan's selections on two
   schedules); nothing tests the Events lists' look, the Inputs panel, accrual, the request texts or the layout. The generated
   sweep was not run on v0.7.56 to v0.7.63 and its script was only partly kept up since v0.7.49: expect to repair it first.
   It waits for after the release.
2. Auto-plan was checked by Claude on 2027 alone and on both years at the default 10 days; other schedules than the two he
   tested, accrual with a mid-year start, and a plan with many hand-placed breaks were not looked at.
3. `build/work/data2.js` is a build product held as source (very long lines: never print it); the tracked copy is the data of
   v0.7.35 and no publish uses it. `tools/publish-prep` restores it after a build.
4. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` does not list the `auto_*` settings added in chat 48.
5. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site. The artifact guide says
   the frame refuses `window.print`; the print and PDF buttons have not been checked there.
6. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
