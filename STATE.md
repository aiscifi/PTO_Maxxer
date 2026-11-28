# STATE - PTO Planner

The one state file, rewritten by Claude at the close of each session (skill `pto-close`). Procedure: `CLAUDE.md`. What each file
is: `README.md`. Standing rules and style: `docs/working-agreement.md`. Rows and statuses: `python3 tools/pto orient`.
Last updated: 11/28/2026 (chat 47, after the publish of v0.7.58: cards never merge, PTO-209).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.58**, version id `1795902082-825b`. The next publish label is **v0.7.59**.
- The page shows its label under its title. Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Chat 47

- **v0.7.57, then v0.7.58 (PTO-209, Done: final on his word; he tested v0.7.57: "Very close"):** Lief's model, replacing the mirrors. Cards never merge: every
  anchor keeps its card, a card holds only its own days, a chevron stops beside another card, and the cards of one break sit
  in a tinted band (his choice, look C) that carries the break's title and figures. v0.7.58, on his two findings: a centre
  releases every PTO day of its card, a calendar card's included, and that card then leaves the pane; a card counts only
  the days it holds, so the cards of a band add up to the band. Rules: `docs/pto-rules.md` sections 2 to 4 and 8.
- **Claude's readings, none answered by him** (R16 to R23, section 9): two Hand cards joined by chevron days stay two cards;
  plain days off between two cards are counted by the earlier one; a card at rest is still not a stop (making it one is simpler); a
  chevron day keeps the side it was bought from; Reset and a request's x still clear calendar days.
- **PTO-205 accepted** on his word ("I will accept that the functionality has not materially changed"). The build label moves
  to a menu item when the page is a live website.
- **New 0.8 rows:** PTO-206 (a single day reads one date), PTO-207 (chevron preview under the selected-day outline), PTO-208
  (hovering a PTO Maxxer card highlights its PTO request).
- From chat 46, still so: incremental testing, no sweep in any automation; Auto-plan after the core functions are final;
  not ordered: the card model as a pure module, acceptance runs in his own browser.

## The course (Lief, chat 42)

1. Functional work is settled from the rules file. Lief reviews for direction and will not validate every case.
2. All UI/UX work is 0.8. A UI observation made during 0.7 becomes a backlog row, not a build, unless he orders it.
3. PTO-200, PTO-185 and the category reviews follow the functional work.
4. Where a control he proposes departs from a standard pattern, say so and show the standard one before building.

## Next chat opens here

**a. The card functions are final** on v0.7.58 (Lief, chat 47: "Subject to future unknown anomaly discoveries, this is final").
An anomaly he reports is handled as before: Rounds stay short: he reports a
click sequence; Claude reproduces it with real mouse clicks, checks it against `docs/pto-rules.md` section 8, states the rule
and what would change, and builds on his word. The readings of Claude's likeliest to come back are R16 to R23 (section 9).
PTO-202 (the 2028 calendar stays on screen, pill deselected) is not traced; PTO-204 (0.8, "do not build") would replace it.

**b. PTO-200:** a PTO Maxxer card for Leif Erikson Day with no PTO day and a calendar icon; three candidates as mockups first
(Viking helmet with horns, axe, longship). 10/09/2027 is a Saturday; 10/09/2028 is Columbus Day.

**c. PTO-185** (State and local rule, multi-state tag, state filter): decided, not built. PTO-157 is saved for it.

**d. PTO-017, category reviews.** Claude pre-screens a category (same name in several paths, near-duplicate names on a day,
a missing year, national and state overlap), Lief reads it, decisions become curation rows. Order: Spiritual (pre-screen not
started), US observances, Sports, Months, UN, Awareness, then Fun and novelty by rule. Before telling him two entries are one
event, search the other names for the day. Also owed: the list-length count for his sub-subcategory review.

**e. Then, his order:** PTO-159, PTO-090, and PTO-122 last (provenance; "likely a non-issue", function first).

**Waiting on his word to close:** PTO-195 to PTO-199, PTO-203, PTO-190 (validated through v0.7.45), PTO-155.
**On hold:** PTO-173, PTO-157. **Not before the card functions are final:** any Auto-plan change (PTO-201 is his review).
**0.8 (UI/UX):** v0.7.46 is unreviewed (pill borders, Default pill width; PTO-192). The rest is in `pto orient`.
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
   lines edited at v0.7.56 and v0.7.57 were syntax-checked only: expect to repair it before trusting it. Run it only when Lief asks.
2. `build/work/data2.js` is a build product held as source (very long lines: never print it); the tracked copy is the data of
   v0.7.35 and no publish uses it. `tools/publish-prep` restores it after a build.
3. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched.
4. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site. The artifact guide says
   the frame refuses `window.print`; the print and PDF buttons have not been checked there.
5. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
