# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`), no row statuses (`python3 tools/pto orient`). Brought level after every publish; `pto check` caps
it at 60 lines. Last updated: 12/05/2026, chat 67 (v0.8.52).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.8.52**, version id `1796529891-8da7`. The next publish label is **v0.8.53**.
- Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Where the work stands

1. PTO-221 (validated chat 65): a state's Employer Holidays schedule reads `build/source/state_closings.tsv` (incorp.com).
2. PTO-122 (0.9 since chat 65): origin search complete (chat 55), `build/source/origin.tsv`, not read by the build; license column held.
3. PTO-218 (2.0) is the scheduled pull; a one-time task rechecks West Virginia on 12/06/2026. 4. Chat 57 (v0.7.77): PTO-263 curation rows 1772 to 1796; Discovery Day is Yukon's alone (untag action, row 1771).
   PTO-241 (v0.7.78): past PTO days stay; the HR request lists today on; wholly past cards are not listed. No 0.7 row is open.
5. PTO-309 (v0.8.50): the page is a full document and `list_files`' sha256 equals publish-prep's again (v0.8.h to v0.8.49 were wrapped).
   The artifact is titled PTO Maxxer; it and the template's `<title>` must match, or the server rewrites the title.
6. Chats 60 to 62 (v0.8.e to v0.8.s): tabs Basic, Advanced, Events, Save; PTO-270, 272 to 275, 278 to 286 Done. PTO-287 (v0.8.s,
   validated chat 65): Valentine's Day Major, Election Day On Calendar. The sweep ran once by mistake: I7 chevron cases on 2-2-3, not traced.
7. Chat 63 (v0.8.t to v0.8.30, validated chat 65): PTO-288, 289 (PTO Days: Reset, Accrual Mode, rate boxes); PTO-290 to 292 (Holidays in Basic; one PTO Maxxer panel; sliders); PTO-293, 294 (state's days under the state, Add / Clear; rows box, date, name); PTO-295 (PTO Maxxer tab, Advanced fold in Basic, Event configuration and Sources and Notes in the menu); PTO-296 (Plans and PTO Requests to the menu as Save and Export, no Save tab; both to be reviewed later); PTO-297 (tabs PTO Maxxer, Config, Events; Legend above Day details); PTO-298 (opens on PTO Maxxer). Tabs now PTO Maxxer, Config, Events; menu Save as, Open, Print, Export, Event configuration, Sources and Notes (v0.8.41).
8. Chat 65 (v0.8.31 to v0.8.40): PTO-277, 300 validated and closed chat 66; PTO-301 (1.0) tests Save to disk; PTO-256, 125, 200, 146 closed;
   PTO-144, 128, 014, 006, 188 abandoned; PTO-156, 122 to 0.9; PTO-299 new at 0.9. PTO-271, 276, 152 rejected; PTO-211 closed.
9. Chat 66 (v0.8.41 to v0.8.48): PTO-237 rejected, 269 abandoned, 261 to 2.0; PTO-304, 306, 307, 308 validated. PTO-303, 305 and the PTO-113, 307 readings validated chat 67.
10. Chat 67 (v0.8.49): PTO-113, the Print window's PTO Requests section removed (K8 retired; typed break names keep, none new). PTO-019, 236 closed. v0.8.50: PTO-309; My Plan reads PTO Request Details. PTO-113, 309 closed. v0.8.51: PTO-210, an x on reminder and event cards (A8). PTO-210 closed. v0.8.52: PTO-232, one date and range form (long form in the Print texts). Awaiting his check: PTO-232.

## Waiting on Lief

The sweep, on his word.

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
   the Events lists' look, the icons, the Advanced fold, the menu windows, accrual, the request texts or the layout.
5. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
6. `#i-feather` is unused; a stale comment above `BANK_ICON`. 7. The two-icon cell on 10/11/2027 is cut at the edge, left on his word.
