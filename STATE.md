# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`), no row statuses (`python3 tools/pto orient`). Brought level after every publish; `pto check` caps
it at 60 lines. Last updated: 12/03/2026, chat 62 (v0.8.p).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.8.p**, version id `1796356387-09e2`. The next publish label is **v0.8.q**.
- Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Where the work stands

1. PTO-221 (Done, v0.7.72, not yet reviewed by Lief): a state's schedule in Employer Holidays reads
   `build/source/state_closings.tsv`, from https://www.incorp.com/state-holidays-closings.
2. PTO-122: the origin search is complete (chat 55): 1,173 searched, 783 with an originator, in `build/source/origin.tsv`
   (not read by the build). The license column is held; the row is toward the end of 0.8 on his word.
3. PTO-218 (2.0) is the scheduled pull; a one-time task rechecks West Virginia on 12/06/2026.
4. Chat 57 (v0.7.77): PTO-240 (two tabs), PTO-263 (14 rule-dated days, curation rows 1772 to 1796), PTO-242, 243, 244,
   246, 247, 251, 252 Done. PTO-122 moved to 0.8. Discovery Day is Yukon's alone (untag action, row 1771).
   PTO-241 (v0.7.78): past PTO days stay; the HR request lists today on; wholly past cards are not listed. No 0.7 row is open.
5. `list_files` reports the page inside the artifact's 546-byte shell: its sha256 is not `publish-prep`'s; the size is 546 bytes more (again at v0.8.h to v0.8.p).
6. Chats 61, 62 (v0.8.i to v0.8.n): tabs Basic (PTO Days with an Accruals fold, Your Schedule, Auto Maxxer, Your Maxxer - <year>,
   Calendar Legend), Advanced (no PTO Inputs), Events, Save. PTO-270, 272 to 275, 278 to 284 Done.
7. Chats 60, 61: v0.8.e to v0.8.h, steps 2 to 5 (PTO-230 ended). The sweep was run once by mistake: I7 chevron cases on 2-2-3, not traced.

## Waiting on Lief

Chevron analysis shown in chat 62 (Sun/Tue/Sat, Christmas, second left chevron buys 12/15 to 12/17 and 12/20: PTO-012 two-workday rung). Measured over 10 schedules: B (drop the rule) changes Sun/Tue/Sat, Mon/Wed/Fri, 24/48; A (extend only when the next run is also one workday) changes Sun/Tue/Sat only. No change until he rules. Recorded, not built (0.8): PTO-271 (split Your Schedule), 276 (card hover outline), 277 (break stripe). The sweep, on his word.

Build order, one publish each (he was shown it and closed without changing it):
1. Done (v0.8.c, revised v0.8.d). PTO-204: year pills 2027, 2028 (toggle, one or both), 2029 inactive replace Full Year; 2027
   on load; Specific Date turns them off and shows its start year. Every section follows the years on. Title review is later 0.8.
2. Done (v0.8.e). PTO-265: Days, Carryover, Selected, Remaining at the head of the PTO Maxxer tab, sticky under the tabs.
3. Done (v0.8.f). PTO-266: menu (hamburger) paired with the Dark Mode toggle; header about 25% smaller; title PTO Maxxer. Menu: Account,
   Tip Jar, Privacy policy, About, all greyed until 0.9; Dark Mode live. Plans are not in the menu.
4. Done (v0.8.g). PTO-267: no right pane; Outputs holds PTO Requests and Plans; Day details in Events; a day click switches no
   tab (PTO-269 evaluates). Plans above PTO Requests at v0.8.h.
5. Done (v0.8.h). PTO-268: two months across at most, beside the left pane and in the large format (pane closed only).
6. A sweep: `docs/patterns.md`, `docs/ux-invariants.md`, `docs/page-notes.md`, the phone layouts.

Behind these: steps 2 to 12 of `docs/reviews/external-review-0.8.md` and its eight step-3 answers. PTO-230 ended with PTO-267 (Done);
PTO-188, 144 and 113 are largely met by PTO-265 to 267. PTO-234 kept his 42px fields (PTO-097); the reversal is offered.

## Known gaps

1. `state_closings.tsv` is a small model's reading of one page, checked against the page's 2027 dates; 2028 is computed. A
   state day with no event on its date shows no name in Day details. Dec 24, 2027 reads "Christmas Day (observed)" in a
   state where it is Christmas Eve.
2. `state_days.tsv` carries three hand edits (Oklahoma, Flag Day in New York, Montana and Texas) that a rerun of
   `tools/state_merge.py` would undo.
3. `on` rows of `state_days_added.tsv` and `state_closings.tsv` need dates at a rollover (`docs/rollover.md`).
4. The page test (25 named cases, T-01 and T-02 with today inside the window, on the frozen block `tools/tests/data-2027-2028.js`; `PTO_DATA=source` for the tables) covers PTO days, cards, events, reminders and Auto-plan. Nothing tests the state's days,
   the Events lists' look, the icons, the Advanced tab, accrual, the request texts or the layout.
5. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
6. `#i-feather` is in the page and unused. A comment above `BANK_ICON` in `build/page/script.js` still says the map lives there.
7. The two-icon cell on 10/11/2027 is cut at the edge, left on his word.
