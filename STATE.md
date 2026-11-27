# STATE - PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git and in `decisions/`, not in this file.
Last updated: 11/27/2026 (close of chat 43: v0.7.47 live and failing P1; the Maxxer Day model decided and recorded, not built).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.47**, version id `1795756376-959f`. The next publish label is **v0.7.48**.
- Every publish is in `publishes.tsv`. How to publish: `docs/publishing.md`. `v0.4.a` is the fallback page.

## Where to read how the page behaves

- `docs/pto-rules.md`: the one behavior file. It describes v0.7.47; sections 1 to 8 are to be rewritten to the Maxxer Day model (item a). Section 11 (S1 to S10) is overtaken by that model.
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

**a. Write the Maxxer Day model as rules and cases, for Lief to read before any code.** v0.7.47 is live and fails P1 (his test,
11/27/2026; `decisions/PTO-193.md`). He replaced the holder-per-card rules with a simpler model: one card per break. It is
recorded in `decisions/PTO-195.md`, entry of 11/27/2026: M1 to M9 are his decisions, O1 to O4 are open points with Claude's
defaults that he has not confirmed. Do, in this order:
1. Rewrite `docs/pto-rules.md` sections 1 to 8 to M1 to M9. Put O1 to O4 in as defaults, flagged.
2. Rewrite P1 to P9 as click-by-click steps with the expected result of each click, starting from his three sequences in
   `decisions/PTO-193.md` as he wrote them. He reads both before anything is built; he asked not to be shown them in chat 43.
3. Check that the chevron ladder is unchanged (the 22 engine cases) before relying on it.
4. Build only on his approval: the card section and `tools/tests/page.js` are replaced; the test takes its expectations from
   the cases he read, not from the page. `tools/tests/run --full` before the publish.
The lesson of chat 43: the page test passed because it held Claude's reading of the rules as the expected result. A case he has
not read is not evidence.
**Not until the card functions are final:** any Auto-plan algorithm change. His Auto-plan review is PTO-201 (record only);
M9 (Auto-plan builds on Maxxer Days, hand days included) is decided and waits with it.
**PTO-202:** the 2028 calendar stays on screen with its pill deselected; not traced, and no pill in the code hides a calendar year.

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
