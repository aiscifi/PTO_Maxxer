# STATE

Only what `tools/pto orient` cannot show: the order of page work, holds, the artifact's address and known gaps. Finished work is in
`decisions/` and git. `pto check` caps this file at 4,000 bytes.

## Order of page work (12/27/2026)

One at a time in `build/page/`; `orient` shows which row is in progress.

1. PTO-576: seven new picture themes he chose (12/27/2026) and sharper Images for ten old ones, once this workspace may reach the museums' and
   his photo site's hosts. Lightning is done (v2.1.58).
2. PTO-607: shared breaks of several Cals, on the branch `pto-607`; it joins the page only after his review.

PTO-620 and 622 (v2.1.56), and PTO-410 and 626 with his seven visual changes (v2.1.59), are built and wait on his check. PTO-299 (Help) follows
PTO-410.

## Held on his word

- Chat 101 of the original project: paused until he says go, which depends on progress here.
- Promotion (2.3P posts, press, notes): the site is not ready for general promotion. The tagline is approved.
- A deploy: v2.1.55 to v2.1.59 wait on his check first, unless he says to deploy now.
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
