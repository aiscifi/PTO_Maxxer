# STATE - PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git and in `decisions/`, not in this file.
Last updated: 11/28/2026 (chat 45: v0.7.55 live; Lief passed v0.7.50 and the v0.7.51 titles; v0.7.52 a chevron's lost preview; v0.7.53 chevron looks and the over-balance outline, PTO-203).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.55**, version id `1795892413-dabe`. The next publish label is **v0.7.56**.
- Every publish is in `publishes.tsv`. How to publish: `docs/publishing.md`. `v0.4.a` is the fallback page.

## Where to read how the page behaves

- `docs/pto-rules.md`: the one behavior file. It is the Maxxer Day model (every anchor has a card; the cards of a break are mirrors; chevrons end at the first stop) and describes v0.7.51. Section 8 is the cases, click by click; section 9 is what changed and the readings Claude took (R1 to R15).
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

**a. Lief tests v0.7.55** (chat 45, in progress; v0.7.55: a chevron takes days on its own side only (R9 reversed); PTO-204 (year pills in the header) is recorded for 0.8, not to be built until he says; v0.7.54 (11/28): Hand days name a run by their month, a Hand card's centre removes the card (no Hand card at rest), and the PTO-145 guard; v0.7.53 was PTO-203: v0.7.53 is PTO-203, his to judge on the page: green tint available, red tint beyond the balance, gray unavailable, faint red outline without hover; v0.7.52 fixes a chevron left without its hover preview after a join; a report of a control that "cannot be clicked" is checked with real mouse clicks, as m5 was, not only through the harness; he tested v0.7.50 (one title per run, D8; outside chevrons only, C7) and passed all items; v0.7.51 is his title correction: one name, two joined, three or more the month; he opened with two findings on v0.7.48 and said "let's start with these two").
Both matched section 8, so both were rule changes, recorded in `decisions/PTO-195.md` (chat 45) and built: chevrons end at the first
stop and none is offered past it; every anchor keeps its card and the cards of a break are mirrors; a centre releases only its own
card's days. Readings R10 to R14 (section 9) are Claude's and unconfirmed; R11 (joining days are released by either centre) and R13
(a single workday may be left beyond a stop) are the ones most likely to come back.
What he reports is checked against section 8 first: a result that matches a case there is a rule to revisit with him, not a bug.
Do not put settled points to him again: read `decisions/PTO-195.md` (chats 43 to 45) before asking anything about cards.
**Testing (Lief, chat 45):** no sweep and no Auto-plan testing on each change; "more iteration and less time burning". A commit runs
the 20 named cases only. The sweep was not run on v0.7.49 to v0.7.55, and its script has not been run since C7 (expect to adjust it). Run it only when he asks.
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
**0.9:** PTO-145 (dead right pane: his chat 45 report names the covering element, `body > div[data-lastpass-root]`, the LastPass
extension's root; Lief will not keep LastPass off; a `pointer-events: none` guard on that root is live since v0.7.54 and cannot be tested from here: it is confirmed only by the fault not returning; he will report if it does), PTO-161, PTO-168.

## Rules that carry over

- Names and dates only are taken from any source; no descriptions are copied. Aggregators are finding aids and link
  targets, never the attesting source. Data file license CC BY-SA 4.0.
- "This tool will not promote celebrations rooted in slavery nor the confederacy. Observations are appropriate" (Lief, chat 34).
- Fetching: only URLs returned by a search, linked from a fetched page, or pasted by Lief. He cannot answer a permission
  prompt raised by an agent, so fetch from the main session; search-only agents returned nothing useful (chat 40).
- Kept on his word: a Major event on a day off gets a card and no PTO request; card centre and card x stay different.

## Open gaps

1. The page test (`tools/tests/page.js`) covers PTO days, cards, events, reminders and Auto-plan. Nothing tests the Events lists'
   look, the Inputs panel, accrual, the request texts or the layout. The commit hook runs the named cases
   only (seconds). The sweep (`tools/tests/run --page`, `--full`, or `page.js --step N`) is run by hand, when Lief asks: he stopped it in
   chats 44 and 45.
2. `build/work/data2.js` is a build product held as source (very long lines: never print it). `build.sh` does
   `rm -rf work`: run it as `README.md` says and restore `build/work`. The tracked copy is the data of v0.7.35 and no publish
   uses it; the page test builds its own data from `build/source`, as `build.sh` does.
3. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `behavior.md` and `open-items.md` were deprecated to `docs/history/` in chat 42.
4. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site.
5. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
