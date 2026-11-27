# STATE - PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git and in `decisions/`, not in this file.
Last updated: 11/26/2026 (chat 42, admin and review: no publish; v0.7.46 is live).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.46**, version id `1795745459-12f3`. The next publish label is **v0.7.47**.
- Every publish is in `publishes.tsv`. How to publish: `docs/publishing.md`. `v0.4.a` is the fallback page.

## Where to read how the page behaves

- `docs/pto-rules.md`: PTO days, holders, cards, Auto-plan, and the test that checks them (PTO-195). **Proposed, not built.**
- `docs/tiers.md`: the four event states (Official, On Planner, On Calendar, Off) and what each shows. Built.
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

**a. PTO-195, with PTO-196 to PTO-199.** Get his word on `docs/pto-rules.md` section 9 (D1 to D6, six changes to built
behavior; D1 replaces the chat 32 rule "the calendar decides, whoever placed the days"). Then one unattended build:
the holder record in place of `MAJPTO`, `MAJHELD`, `AUTO`, `SUGPICK`, `SUGHELD`; the headless page test of section 8 kept in
`tools/tests` and run by the hook; the nine pinned cases; one publish at the end. PTO-193 closes with it.
Extended: his run (11/08-11/12 and five single days) was never reproduced; if it recurs after the build, ask for the
Auto-plan message line, the Days value and the year pills.

**b. PTO-200:** a PTO Maxxer card for Leif Erikson Day with no PTO day (his unique exception) and a calendar icon; three
candidates as mockups first (Viking helmet with horns, axe, longship). 10/09/2027 is a Saturday; 10/09/2028 is Columbus Day.

**c. PTO-185** (State and local rule, multi-state tag, state filter): decided, not built. PTO-157 is saved for it.

**d. PTO-017, category reviews.** Claude pre-screens a category (same name in several paths, near-duplicate names on a day,
a missing year, national and state overlap), Lief reads it, decisions become curation rows. Order: Spiritual (pre-screen not
started), US observances, Sports, Months, UN, Awareness, then Fun and novelty by rule. Before telling him two entries are
one event, search the other names for the day. Also owed: the list-length count for his sub-subcategory review.

**e. Then, his order:** PTO-159, PTO-090, and PTO-122 last (provenance; "likely a non-issue", function first).

**Waiting on his word to close:** PTO-190 (validated through v0.7.45), PTO-155.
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

1. **No test covers the page.** `tools/tests/run` checks the card ladder and the Auto-plan choice only. PTO-195 adds the page test.
2. `build/work/data2.js` is a build product held as source (411 KB, very long lines: never print it). `build.sh` does
   `rm -rf work`: run it as `README.md` says and restore `build/work`.
3. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `behavior.md` and `open-items.md` were deprecated to `docs/history/` in chat 42.
4. Inside the Claude artifact viewer, browser storage is less dependable than on an ordinary site.
5. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
6. README step 4 tells a session not to read the project memory files at open. Lief questioned that in chat 42 and asked
   for detail before it stays; unchanged until he decides.
