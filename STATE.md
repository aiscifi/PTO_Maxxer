# STATE - PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git and in `decisions/`, not in this file.
Last updated: 11/28/2026 (close of chat 45: v0.7.55 live; eight publishes, v0.7.49 to v0.7.55, each on a finding from Lief's own test).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.55**, version id `1795892413-dabe`. The next publish label is **v0.7.56**.
- Every publish is in `publishes.tsv`. How to publish: `docs/publishing.md`. `v0.4.a` is the fallback page.

## Where to read how the page behaves

- `docs/pto-rules.md`: the one behavior file. It is the Maxxer Day model (every anchor has a card; the cards of a break are mirrors; chevrons end at the first stop) and describes v0.7.55. Section 8 is the cases, click by click; section 9 is what changed and the readings Claude took (R1 to R15).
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

**a. Lief tests v0.7.55 and continues his findings on the card functions.** Chat 45 ran as short rounds: he reports a click
sequence, Claude reproduces it in headless Chrome, checks it against `docs/pto-rules.md` section 8 and `decisions/PTO-195.md`,
states what the rule is and what would change, and builds on his word. Keep to that. He passed v0.7.50 ("all items tested
successfully"), the v0.7.51 titles, and each step of his v0.7.53 sequence; v0.7.54 and v0.7.55 are not yet tested by him.

The model as it stands (all in the rules file; decisions in `decisions/PTO-195.md`, chat 45 entries):
- Every anchor has its own card; the cards of a run are mirrors in title, figures and centre (D3, D7).
- A side offers chevrons only as far as the first stop, a holiday or a Maxxer Day (C4). Only the outside chevrons of a run are
  active: back on its first card, forward on its last (C7). A chevron takes days on its own side only (C3, v0.7.55).
- A centre releases only its own card's days: its Maxxer Days and the chevron days on either side up to the next anchor (A3).
  A reminder's or an event's card then stays, at rest; a Hand card leaves the pane, and there is no Hand card at rest (v0.7.54).
- Titles: holidays first, then reminders, On Planner events and runs of Hand days (their month); one name alone, two joined,
  three or more the month; renamed on every merge and split; a title typed in PTO Requests stays (D8).
- PTO-203 (v0.7.53, his to judge): chevrons green tint if available, red tint if beyond the balance, gray if unavailable; a faint
  red outline without hover on an untaken card whose first chevrons are all beyond the balance.

Unconfirmed readings of Claude's, the likeliest to come back (section 9): R10 (a plain weekend ends a chevron, not the side),
R11 (joining days are released by either centre; he called MLK's centre clearing the days before it "probably correct"), R12 (an
anchor on a weekend is a stop), R13 (a single workday may be left beyond a stop).

How to work with him here:
- What he reports is checked against section 8 first: a result that matches a case there is a rule to revisit, not a bug.
- Do not put settled points to him again: read `decisions/PTO-195.md` (chats 43 to 45) before asking anything about cards.
- A control he says "cannot be clicked" is checked with real mouse clicks and hover (playwright locators), not only through
  the `T` helpers: the v0.7.52 fault showed only that way.
- **Testing (Lief, chat 45):** "Running 1000s of test cases is not the right approach for each incremental change at this time.
  Running an auto-plan test is also premature. More iteration and less time burning." A commit runs the 21 named cases only
  (12 seconds). He stopped the sweep twice. It was not run on v0.7.49 to v0.7.55, and its script was only partly kept up with
  those changes: expect to repair it before trusting it. Run it only when he asks.
- **Not until the card functions are final:** any Auto-plan change. Auto-plan reads the whole ladder of each break (`BRKS`), as in
  v0.7.48, and is untouched by the chevron rules above. His Auto-plan review is PTO-201 (record only).

**PTO-202:** the 2028 calendar stays on screen with its pill deselected; not traced. PTO-204 would replace it.
**PTO-204 (0.8, recorded only, "do not build"):** the 2027 and 2028 titles in the header become pills that switch the year's
controls across the whole app; every other year pill is removed.

**b. PTO-200:** a PTO Maxxer card for Leif Erikson Day with no PTO day (his unique exception) and a calendar icon; three
candidates as mockups first (Viking helmet with horns, axe, longship). 10/09/2027 is a Saturday; 10/09/2028 is Columbus Day.

**c. PTO-185** (State and local rule, multi-state tag, state filter): decided, not built. PTO-157 is saved for it.

**d. PTO-017, category reviews.** Claude pre-screens a category (same name in several paths, near-duplicate names on a day,
a missing year, national and state overlap), Lief reads it, decisions become curation rows. Order: Spiritual (pre-screen not
started), US observances, Sports, Months, UN, Awareness, then Fun and novelty by rule. Before telling him two entries are
one event, search the other names for the day. Also owed: the list-length count for his sub-subcategory review.

**e. Then, his order:** PTO-159, PTO-090, and PTO-122 last (provenance; "likely a non-issue", function first).

**Waiting on his word to close:** PTO-195 to PTO-199 (item a), PTO-203 (built, his to judge), PTO-190 (validated through v0.7.45), PTO-155.
**On hold:** PTO-173, PTO-157.
**0.8 (UI/UX):** v0.7.46 is unreviewed (pill borders, Default pill width; PTO-192). PTO-006, PTO-156, PTO-187, PTO-188 and
the rest are in `pto orient`.
**0.9:** PTO-145 (dead right pane: his chat 45 report names the covering element, `body > div[data-lastpass-root]`, the LastPass
extension's root; he will not keep LastPass off; a `pointer-events: none` guard on that root is live since v0.7.54 and cannot be
tested from here; "I will report if the bug is encountered again", so do not ask), PTO-161, PTO-168.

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
