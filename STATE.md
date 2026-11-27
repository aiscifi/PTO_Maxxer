# STATE - PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git and in `decisions/`, not in this file.
Last updated: 11/27/2026 (chat 43: v0.7.47 published 11/26; Lief's test of 11/27 fails P1, PTO-193 reopened, nothing fixed yet).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.47**, version id `1795756376-959f`. The next publish label is **v0.7.48**.
- Every publish is in `publishes.tsv`. How to publish: `docs/publishing.md`. `v0.4.a` is the fallback page.

## Where to read how the page behaves

- `docs/pto-rules.md`: the one behavior file, built in full at v0.7.47. Section 11 lists ten points the build settled, for his review.
- `docs/page-notes.md`: names in the code, version by version. Read before changing or testing the page.
- `docs/patterns.md`: read before drawing anything.
- Event data: a change to any event is a new row in `curation.tsv`, never an edit to a source or to `events.tsv`.

## The course (Lief, chat 42)

1. **Functional work is rebuilt once from the rules file, not in rounds.** Lief reviews `docs/pto-rules.md` for direction and
   will not validate every case; the generated test carries the cases.
2. **All UI/UX work is 0.8.** A UI observation made during 0.7 becomes a backlog row, not a build.
3. PTO-200, PTO-185 and the category reviews follow item 1.
4. Where a control he proposes departs from a standard pattern, say so and show the standard one before building.

## Next chat opens here

**a. P1 fails on v0.7.47 (Lief's test, 11/27/2026). PTO-193 is reopened; PTO-195 to PTO-199 stay In progress.** His three
sequences and the three causes are in `decisions/PTO-193.md` (entry of 11/27/2026): (1) a card's centre takes the break it last
gave back, not the break it shows; (2) an anchor day given back from its card's centre sends another card's days to Hand;
(3) a given-back anchor day can be bought by another card, which removes the anchor's card. The page test held all three as
expected, so the fix is to the rules file, the code and the test together, and the test must gain his sequences as written.
Nothing is fixed until he approves the proposal made in chat 43. No Auto-plan algorithm change until P1 to P9 are resolved:
his Auto-plan comments are PTO-201 (record only). PTO-202: the 2028 calendar stays with its pill deselected (not traced).
The ten points of `docs/pto-rules.md` section 11 still await his review.
Extended: his run (11/08-11/12 and five single days) was never reproduced; if it recurs, ask for the Auto-plan message line, the
Days value and the year pills.

**b. PTO-200:** a PTO Maxxer card for Leif Erikson Day with no PTO day (his unique exception) and a calendar icon; three
candidates as mockups first (Viking helmet with horns, axe, longship). 10/09/2027 is a Saturday; 10/09/2028 is Columbus Day.

**c. PTO-185** (State and local rule, multi-state tag, state filter): decided, not built. PTO-157 is saved for it.

**d. PTO-017, category reviews.** Claude pre-screens a category (same name in several paths, near-duplicate names on a day,
a missing year, national and state overlap), Lief reads it, decisions become curation rows. Order: Spiritual (pre-screen not
started), US observances, Sports, Months, UN, Awareness, then Fun and novelty by rule. Before telling him two entries are
one event, search the other names for the day. Also owed: the list-length count for his sub-subcategory review.

**e. Then, his order:** PTO-159, PTO-090, and PTO-122 last (provenance; "likely a non-issue", function first).

**Waiting on his word to close:** PTO-195 to PTO-199 (item a), PTO-190 (validated through v0.7.45), PTO-155.
**On hold:** PTO-173, PTO-157.
**0.8 (UI/UX):** v0.7.46 is unreviewed (pill borders, Default pill width; PTO-192). PTO-006, PTO-156, PTO-187, PTO-188 and
the rest are in `pto orient`.
**0.9:** PTO-145 (dead right pane; his report shows the controls under a bare absolute div the page does not make, so the
viewer's layer or a browser extension; ask for a new Ctrl+Alt+D report if it recurs), PTO-161, PTO-168.

## Rules that carry over

- Names and dates only are taken from any source; no descriptions are copied. Aggregators are finding aids and link
  targets, never the attesting source. Data file license CC BY-SA 4.0.
- "This tool will not promote celebrations rooted in slavery nor the confederacy. Observations are appropriate" (Lief, chat 34).
- Fetching: only URLs returned by a search, linked from a fetched page, or pasted by Lief. He cannot answer a permission
  prompt raised by an agent, so fetch from the main session; search-only agents returned nothing useful (chat 40).
- Kept on his word: a Major event on a day off gets a card and no PTO request; card centre and card x stay different.

## Open gaps

1. The page test (`tools/tests/page.js`) covers PTO days, cards, events, reminders and Auto-plan. Nothing tests the Events lists'
   look, the Inputs panel, accrual, the request texts or the layout. The commit hook runs a sample of the matrix; the whole
   matrix is `tools/tests/run --full`, about an hour on the cloud workspace's two cores.
2. `build/work/data2.js` is a build product held as source (very long lines: never print it). `build.sh` does
   `rm -rf work`: run it as `README.md` says and restore `build/work`. The tracked copy is the data of v0.7.35 and no publish
   uses it; the page test builds its own data from `build/source`, as `build.sh` does.
3. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `behavior.md` and `open-items.md` were deprecated to `docs/history/` in chat 42.
4. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site.
5. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
