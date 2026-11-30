# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`), no row statuses (`python3 tools/pto orient`). Brought level after every publish; `pto check` caps
it at 60 lines. Last updated: 11/30/2026, chat 56.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.76**, version id `1796069859-5d6b`. The next publish label is **v0.7.77**.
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
6. Open in 0.7 after chat 56: PTO-122 (license column held); PTO-240 (two tabs overwrite plans); PTO-263 (nth-weekday
   calendarr days carry one month-day in both years); the review rows PTO-241 to PTO-244, PTO-246, PTO-247, PTO-251 and PTO-252.

## Waiting on Lief

1. PTO-122: when to lift the hold on the license column. Its display on the page is PTO-261 (0.8).
2. PTO-262 (Done, v0.7.76): the Fable flags remediated as curation rows 1640 to 1770; 6,604 events; US-PR is a place code.
   Open: Discovery Day (drop Newfoundland from it, or leave) and Wisconsin's dateless tag on Primary Election Day.
3. The reviews of chat 56 are in `docs/reviews/`; their 33 rows are PTO-228 to PTO-260. Open: whether `rollover-proposed.md`
   replaces `docs/rollover.md`; PTO-255, his ruling read as Christmas Eve with Christmas and New Year's Eve with New Year's.

## Known gaps

1. `state_closings.tsv` is a small model's reading of one page, checked against the page's 2027 dates; 2028 is computed. A
   state day with no event on its date shows no name in Day details. Dec 24, 2027 reads "Christmas Day (observed)" in a
   state where it is Christmas Eve.
2. `state_days.tsv` carries three hand edits (Oklahoma, Flag Day in New York, Montana and Texas) that a rerun of
   `tools/state_merge.py` would undo.
3. `on` rows of `state_days_added.tsv` and `state_closings.tsv` need dates at a rollover. `docs/rollover.md` was written from
   the scripts, not from a run; dropping the first year is untested.
4. The page test (23 named cases) covers PTO days, cards, events, reminders and Auto-plan. Nothing tests the state's days,
   the Events lists' look, the icons, the Inputs panel, accrual, the request texts or the layout.
5. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
6. `#i-feather` is in the page and unused. A comment above `BANK_ICON` in `build/page/script.js` still says the map lives there.
7. The two-icon cell on 10/11/2027 is cut at the edge, left on his word.
