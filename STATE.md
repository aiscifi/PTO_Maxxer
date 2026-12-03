# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`), no row statuses (`python3 tools/pto orient`). Brought level after every publish; `pto check` caps
it at 60 lines. Last updated: 12/03/2026, chat 58, after v0.8.b.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.8.b**, version id `1796254889-2c7a`. The next publish label is **v0.8.c**.
- Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Where the work stands

1. PTO-221 (Done, v0.7.72, not yet reviewed by Lief): a state's schedule in Employer Holidays reads
   `build/source/state_closings.tsv`, from https://www.incorp.com/state-holidays-closings.
2. PTO-185 (Done): good on his word, pending a 0.8 review. PTO-155 (Done): closed on his word.
3. PTO-222 (Done, chat 54): one instruction file. `docs/working-agreement.md` is gone; its rules are in `CLAUDE.md`.
4. PTO-017 (v0.7.73, chat 55): two Haiku passes and a Sonnet check moved 302 calendarr events (curation rows 563 to 864;
   every agreed move and its verdict in `docs/data-sources/recat-pass/moves.tsv`). Closed on his word.
   PTO-122: the origin search is complete (chat 55): 1,173 searched, 783 with an originator, in
   `build/source/origin.tsv` (not read by the build; no publish). The license column is held on his word.
   PTO-227 (v0.7.74, chat 55): the Fable review applied as curation rows 865 to 1639: 505 moves, 104 merges, 137 solemn
   marks, 29 state tags, 11 new subcategories; 6,623 events. Closed on his word.
5. PTO-218 (2.0) is the scheduled pull; a one-time task rechecks West Virginia on 12/06/2026.
6. Chat 57 (v0.7.77): PTO-240 (two tabs), PTO-263 (14 rule-dated days, curation rows 1772 to 1796), PTO-242, 243, 244,
   246, 247, 251, 252 Done. PTO-122 moved to 0.8. Discovery Day is Yukon's alone (untag action, row 1771).
   PTO-241 (v0.7.78): past PTO days stay; the HR request lists today on; wholly past cards are not listed. No 0.7 row is open.
7. Chat 58 (v0.8.a): PTO-264, two merges (curation rows 1797 to 1804; 6,602 events). `list_files` reports the page inside
   the artifact's own 546-byte shell, so its sha256 is not the one `publish-prep` prints; compare the body.

## Waiting on Lief

1. Chat 58 (12/03/2026): five structural changes are recorded, not built: PTO-204 (one year at a time, pills in the Calendar
   Year section), PTO-265 (figures to the PTO Maxxer tab), PTO-266 (menu, smaller header, title), PTO-267 (no right pane),
   PTO-268 (two-month calendar). Proposed build order, one publish each: PTO-204, 265, 266, 267, 268, then a sweep of
   `docs/patterns.md`, `docs/ux-invariants.md`, `docs/page-notes.md` and the phone layouts. He has not ruled on the order
   or on the six questions put to him with it (other year's months, where PTO Requests sits in the tab, what a day click
   does to the tab, the current plan's name in the header, Tip Jar and About in 0.8 or 0.9, columns or a pager).
2. Steps 2 to 12 of `docs/reviews/external-review-0.8.md` wait behind these: PTO-230 ends with PTO-267, and PTO-188, 144
   and 113 are largely met by PTO-265 and 266. Step 1 is live (v0.8.b). PTO-234 kept his 42px fields; reversal offered.

## Known gaps

1. `state_closings.tsv` is a small model's reading of one page, checked against the page's 2027 dates; 2028 is computed. A
   state day with no event on its date shows no name in Day details. Dec 24, 2027 reads "Christmas Day (observed)" in a
   state where it is Christmas Eve.
2. `state_days.tsv` carries three hand edits (Oklahoma, Flag Day in New York, Montana and Texas) that a rerun of
   `tools/state_merge.py` would undo.
3. `on` rows of `state_days_added.tsv` and `state_closings.tsv` need dates at a rollover (`docs/rollover.md`).
4. The page test (25 named cases, T-01 and T-02 with today inside the window, on the frozen block `tools/tests/data-2027-2028.js`; `PTO_DATA=source` for the tables) covers PTO days, cards, events, reminders and Auto-plan. Nothing tests the state's days,
   the Events lists' look, the icons, the Inputs panel, accrual, the request texts or the layout.
5. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
6. `#i-feather` is in the page and unused. A comment above `BANK_ICON` in `build/page/script.js` still says the map lives there.
7. The two-icon cell on 10/11/2027 is cut at the edge, left on his word.
