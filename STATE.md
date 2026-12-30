# STATE

Only what `tools/pto orient` cannot show: the order of page work, holds, the artifact's address and known gaps. Finished work is in
`decisions/` and git. `pto check` caps this file at 4,000 bytes.

## Order of page work (12/29/2026)

One at a time in `build/page/`; `orient` shows which row is in progress. Lief: "Start with 2.2A". The order inside it is the
coordinator's, not his:

1. PTO-646: Blackout lines that are worked.
2. PTO-642: the fixes from the hover text review.
3. PTO-607 with PTO-605: shared breaks of several Cals, on the branch `pto-607-v2`; its concept is approved, and it joins the page only
   after his UI/UX review.

PTO-633 is a review first: nothing is built before he has seen it.

## Held on his word

- PTO-607 and PTO-605 (shared breaks, Auto Maxxer for several Cals): no build or merge until his comments arrive (12/29/2026).
- Chat 101 of the original project: paused until he says go, which depends on progress here.
- Promotion (2.4P posts, press, notes): the site is not ready for general promotion. The tagline is approved.
- PTO-356 to 360 (monetization) wait for 3.0.

## The artifact

- https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5, slug `f9b4d44b-479c-48c8-a86d-7fb37a307b26`, reads public.
- Its title must equal the template's `<title>`, or the server rewrites it.

## Known gaps

1. Company Holidays by state (`state_closings.tsv`) is a small model's reading of one page, checked for 2027; 2028 and 2029 are
   computed. A state day with no event on its date shows no name in Day details.
2. 2029: 81 sports dates are projected, four meteor peaks computed, the Carolinas' Christmas days by pattern, Teaching breaks
   stand-ins. The next rollover is 01/01/2028 (`docs/rollover.md`).
3. `ui.js` checks how every state looks and reads, not what it does. No test covers the behavior of: Artwork, state days, the Events
   lists, windows, Blackout's rows, the Resets, accrual, request texts, Timeline drawing. Check those by hand.
4. `layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` in `docs/` date
   from chat 13; correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of
   `icons.tsv`.
5. The second icon on 10/11/2027 is cut at the edge, left on his word.
6. No notice tells a visitor when the browser refuses storage; plans then last until the page closes (PTO-490, rejected).
