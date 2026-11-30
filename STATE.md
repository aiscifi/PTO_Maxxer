# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`), no row statuses (`python3 tools/pto orient`). Brought level after every publish; `pto check` caps
it at 60 lines. Last updated: 11/30/2026, chat 54.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.72**, version id `1796000992-bf0b`. The next publish label is **v0.7.73**.
- Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Where the work stands

1. PTO-221 (Done, v0.7.72, not yet reviewed by Lief): a state's schedule in Employer Holidays reads
   `build/source/state_closings.tsv`, from https://www.incorp.com/state-holidays-closings.
2. PTO-185 (Done): good on his word, pending a 0.8 review. PTO-155 (Done): closed on his word.
3. PTO-222 (Done, chat 54): one instruction file. `docs/working-agreement.md` is gone; its rules are in `CLAUDE.md`.
4. PTO-017 and PTO-122: a strategy is proposed and recorded (the last entry of each row's `decisions/` file), not approved
   and not started. The 20-event origin pilot ran: `docs/data-sources/origin-pilot/`.
5. PTO-218 (2.0) is the scheduled pull; a one-time task rechecks West Virginia on 12/06/2026.

## Waiting on Lief

1. PTO-017 and PTO-122, three decisions before any run: the two-pass agreement rule as the only gate on a move; search
   scope (about 1,200 likely-founder events, or all 4,000); provenance in the tables now with its display a 0.8 row.
2. PTO-221, to confirm or reverse (the readings are the last entry of `decisions/PTO-221.md`): days a Governor sets each year
   are entered on their usual dates; half days, Texas's partial-staffing days and days for part of a state are left out.
3. PTO-192: v0.7.46 is not yet reviewed. PTO-158: he may still review it.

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
