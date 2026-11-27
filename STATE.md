# STATE - PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git and in `decisions/`, not in this file.
Last updated: 11/27/2026 (chat 44: v0.7.48 live, the Maxxer Day model built; not yet tested by Lief).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.48**, version id `1795822141-40b7`. The next publish label is **v0.7.49**.
- Every publish is in `publishes.tsv`. How to publish: `docs/publishing.md`. `v0.4.a` is the fallback page.

## Where to read how the page behaves

- `docs/pto-rules.md`: the one behavior file. It is the Maxxer Day model (one card per break) and describes v0.7.48. Section 8 is the cases, click by click; section 9 is what changed and the nine readings Claude took (R1 to R9).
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

**a. Lief tests v0.7.48.** The Maxxer Day model is built and live (chat 44): rules and cases in `docs/pto-rules.md`, his chat 44
answers on O1 to O4 in `decisions/PTO-195.md`. His three sequences of 11/27/2026 are cases P1, P2 and P3. He has not tested it and
read none of the rules file before the build ("I will read nothing further. This needs to be built now."). What he reports is
checked against section 8 first: a result that matches a case there is a rule to revisit with him, not a bug. The readings R1 to R9
(section 9) are Claude's and unconfirmed. Tests at the publish: the 17 cases, the browser-storage reload and the full sweep
(816 setups that apply, 151,276 checks) pass; the 22 engine and 17 Auto-plan cases pass unchanged; each strategy's default plan
is the same days as v0.7.47.
Do not put settled points to him again: read `decisions/PTO-195.md` (chats 43 and 44) before asking anything about cards.
The lesson of chat 43 stands: a case he has not read is not evidence. He has not read these.
**Not until the card functions are final:** any Auto-plan algorithm change. His Auto-plan review is PTO-201 (record only).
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
   look, the Inputs panel, accrual, the request texts or the layout. The commit hook runs the cases and a sample of the sweep
   (about a minute); the whole sweep is `tools/tests/run --full`, about 27 minutes. Lief stopped a session over that wait (chat 44):
   start it in the background and report, do not sit on it.
2. `build/work/data2.js` is a build product held as source (very long lines: never print it). `build.sh` does
   `rm -rf work`: run it as `README.md` says and restore `build/work`. The tracked copy is the data of v0.7.35 and no publish
   uses it; the page test builds its own data from `build/source`, as `build.sh` does.
3. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `behavior.md` and `open-items.md` were deprecated to `docs/history/` in chat 42.
4. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site.
5. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
