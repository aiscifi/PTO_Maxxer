# STATE

Only what `tools/pto orient` cannot show: the order of page work, holds, the artifact's address and known gaps. Finished work is in
`decisions/` and git. `pto check` caps this file at 4,000 bytes.

## Order of page work (12/27/2026)

One at a time in `build/page/`; `orient` shows which row is in progress.

1. PTO-626, with 620 and 622: the design work. From the chat 118 mockup he wants the enlarged view of what is selected and the
   color themes; the rest did not impress him. Whether pills should stand for five kinds of control is open, so the pill entries in
   `docs/patterns.md` describe the page and do not settle that work.
2. PTO-410: the thermometers' new look, which Lief chose 12/27/2026 (`mockups/pto-410-looks/`, look 2, Bar).
3. PTO-628: the Planned Features list, once he approves the draft in its decisions file. The menu entry stays shut until then.

PTO-299 (Help) follows PTO-410, live since v2.1.55 and waiting on his check.

## Held on his word

- Chat 101 of the original project: paused until he says go, which depends on progress here.
- Promotion (2.3P posts, press, notes): the site is not ready for general promotion. The tagline is approved.
- PTO-607 (several Cals): a proposal and mockup wait on his review. PTO-576: titles and picture choices wait on him.
- PTO-356 to 360 (monetization) wait for 3.0.

## The artifact

- https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5, slug `f9b4d44b-479c-48c8-a86d-7fb37a307b26`, reads public.
- Its title must equal the template's `<title>`, or the server rewrites it.

## Known gaps

1. Company Holidays by state (`state_closings.tsv`) is a small model's reading of one page, checked for 2027; 2028 and 2029 are
   computed. A state day with no event on its date shows no name in Day details. Dec 24, 2027 reads
   "Christmas Day (observed)" where it is Christmas Eve.
2. 2029: 81 sports dates are projected, four meteor peaks computed, the Carolinas' Christmas days by pattern, Teaching breaks
   stand-ins. The next rollover is 01/01/2028 (`docs/rollover.md`).
3. No automated test covers: Month view, themes, Artwork, state days, the Events lists, icons, menus and windows, Blackout's rows,
   the Resets, the phone's opening pane, accrual, request texts, Timeline drawing, Attributions. Check those by hand.
4. `layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` in `docs/` date
   from chat 13; correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of
   `icons.tsv`.
5. Accrual on a fiscal year is counted by calendar year. The second icon on 10/11/2027 is cut at the edge, left on his word.
6. No notice tells a visitor when the browser refuses storage; plans then last until the page closes (PTO-490, rejected).
