# STATE - PTO Planner

The one state file, rewritten by Claude at the close of each session (skill `pto-close`). Procedure: `CLAUDE.md`. What each file
is: `README.md`. Standing rules and style: `docs/working-agreement.md`. Rows and statuses: `python3 tools/pto orient`.
Last updated: 11/28/2026 (close of chat 47: the card model is final; v0.7.58 live, PTO-209).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.58**, version id `1795902082-825b`. The next publish label is **v0.7.59**.
- The page shows its label under its title. Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Chat 47

- **The card functions are final on v0.7.58** (Lief: "Subject to future unknown anomaly discoveries, this is final").
  The model is his, PTO-209, replacing the mirrors: cards never merge; a card holds, reads and releases only its own days;
  the cards of one break sit in a tinted band that carries the break's title and the sum of its cards. Rules:
  `docs/pto-rules.md`, sections 2 to 4 and 8; Claude's readings, none reversed by him, are R16 to R23 in section 9.
- **Closed on his word:** PTO-195 to PTO-199, PTO-203, PTO-205, PTO-209. **PTO-200 moved to 0.8.**
- **New 0.8 rows:** PTO-206 (a single day reads one date), PTO-207 (chevron preview under the selected-day outline), PTO-208
  (hovering a PTO Maxxer card highlights its PTO request).
- The build label moves to a menu item when the page is a live website (his note; no row yet).

## The course (Lief, chat 42)

1. Functional work is settled from the rules file. Lief reviews for direction and will not validate every case.
2. All UI/UX work is 0.8. A UI observation made during 0.7 becomes a backlog row, not a build, unless he orders it.
3. PTO-185 and the category reviews follow the functional work.
4. Where a control he proposes departs from a standard pattern, say so and show the standard one before building.

## Next chat opens here

**a. PTO-201, Auto-plan** (Lief, chat 47: "PTO-201 will start in the new chat"). Read `decisions/PTO-201.md` first: his two
scenarios and what he would have chosen, recorded in chat 43 against v0.7.47. Before proposing anything, measure what each
strategy selects on v0.7.58 for those scenarios: the cards changed under Auto-plan since then. Auto-plan still reads a break
as a whole (`BRKS`), not card by card; whether it should is part of the review. Propose, and build on his word.

**b. A card anomaly he reports:** he gives a click sequence; Claude reproduces it with real mouse clicks, checks it against
`docs/pto-rules.md` section 8, states the rule and what would change, and builds on his word.

**c. PTO-185** (State and local rule, multi-state tag, state filter): decided, not built. PTO-157 is saved for it.

**d. PTO-017, category reviews.** Claude pre-screens a category (same name in several paths, near-duplicate names on a day,
a missing year, national and state overlap), Lief reads it, decisions become curation rows. Order: Spiritual (pre-screen not
started), US observances, Sports, Months, UN, Awareness, then Fun and novelty by rule. Before telling him two entries are one
event, search the other names for the day. Also owed: the list-length count for his sub-subcategory review.

**e. Then, his order:** PTO-159, PTO-090, and PTO-122 last (provenance; "likely a non-issue", function first).

**Waiting on his word to close:** PTO-190 (validated through v0.7.45), PTO-155, PTO-193.
**On hold:** PTO-173, PTO-157. **Not traced:** PTO-202 (the 2028 calendar stays on screen); PTO-204 (0.8) would replace it.
**0.8 (UI/UX):** PTO-200 (Leif Erikson Day card with no PTO day; three icon mockups first: Viking helmet with horns, axe,
longship; 10/09/2027 is a Saturday, 10/09/2028 is Columbus Day). v0.7.46 is unreviewed (pill borders, Default pill width;
PTO-192). The rest is in `pto orient`.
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

1. The page test covers PTO days, cards, events, reminders and Auto-plan; nothing tests the Events lists' look, the Inputs
   panel, accrual, the request texts or the layout. The sweep script was only partly kept up with v0.7.49 to v0.7.55, and its
   lines edited at v0.7.56 to v0.7.58 were syntax-checked only: expect to repair it before trusting it. Run it only when Lief asks.
2. `build/work/data2.js` is a build product held as source (very long lines: never print it); the tracked copy is the data of
   v0.7.35 and no publish uses it. `tools/publish-prep` restores it after a build.
3. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched.
4. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site. The artifact guide says
   the frame refuses `window.print`; the print and PDF buttons have not been checked there.
5. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
