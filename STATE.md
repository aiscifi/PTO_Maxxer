# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`, `docs/page-notes.md`), no row statuses (`python3 tools/pto orient`). Brought level after every publish;
`pto check` caps it at 60 lines. Last updated: 12/26/2026, at the close of chat 116 (v2.1.50 published and deployed). Chat 117 opens on PTO-410, step 2.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v2.1.50** (chat 116), version id `1798335524-b528`, with the themes' pictures as files under `themes/` (PTO-532); the artifact reads public (shared_live and artifact_title on every publish). The next 2.1 label is **v2.1.51**; 2.3P publishes are labeled v2.3.x (TAG_RE takes no P); the next is **v2.3.d**.
- Public site: https://ptomaxxer.com/ serves **v2.1.50** (`deploys.tsv`, 12/26/2026, chat 116; with v2.3.c's blog, /about and /privacy), with `build/static/` (FAQ, llms.txt, robots, sitemap, icons, `_headers`), the typefaces and jsPDF as files of the host, and the themes' pictures at `/themes/`. "Publish" updates the artifact, "deploy" the site (skill `pto-deploy`).
- Every publish is in `publishes.tsv`; `list_files`' sha256 equals publish-prep's (PTO-309). `v0.4.a` is the fallback page. The artifact's title, "PTO Maxxer: Free PTO Planner, Private, No Ads, No Account" (PTO-425, PTO-518), must match the template's `<title>`, or the server rewrites it.

## Where the work stands

1. Versions 2.0 and 2.0R are done (chat 99). Chat 100: the marketing go-live. Promotion rows are **2.3P**, worked in parallel
   (`pto` accepts N.NP); `docs/launch/go-live.md` is the checklist, `drafts.md` the posts and pitches for his review. v2.0.65
   carries his title, descriptions, FAQ and llms.txt; the repo is public under PolyForm Noncommercial / CC BY-NC, GitHub set
   up (PTO-506). The 2.1 rows run in his order (Order column, chat 102): 518, 502, 517, 194, 212, 213, 239 closed (v2.1.c); 312 closed (v2.1.d to v2.1.h: the calendar's zoom - + at the pane's upper right in place of the span pills; Month fits the pane with room; themes, the first Hiroshige, its paper on menus, drops and windows); 525 to 531 closed (v2.1.h, v2.1.i: the Timeline's - + step Week to Year, its track holds still; Artwork by the Legend shows the print at full strength); 532 to 535 closed (v2.1.j, v2.1.k: themes as data, light or dark, pictures loaded when chosen; Merian and Cosmic Cliffs; Theme Licenses in About; adding one: `docs/themes.md`); 539 to 541 done (v2.1.m: short theme captions, cut at 130% of "December 2027"; the zoom Month, 2, 3, Year in both modes; Default light and dark lead the Theme pane's Light and Dark); 536 to 538 and 542 closed (v2.1.l, v2.1.n, with 429: month totals removed, day names and week lines at Month or closer, the day's kind its own tag at the bars' middle, no hover text on the bars); 522 closed (FAQ in the menu; its claims ruled: PTO-543 Print submenu and PTO-545 GDPR/California at 2.1, PTO-544 tides at 2.6); 498, 501 (E1, E6 into 299) and 435 closed, 499 to 2.6 (chat 106); 547 to 550 and 552 to 554 done (v2.1.o: Basic on two months where they fit; Escape shuts the menu; Blog and FAQ header row and light/dark kept; the Timeline's zoom holds the line under the pointer, month names centered in view; Range and Compare left of Country); v2.1.p: 546 (option C: a row per year, its pill folds it, its own Reset), 550 (Blog and FAQ header at the planner's place), 551 (outlines), 555, 556 (Range one width), 557 (phone Timeline: no vertical move, a tap takes the day), 559 (Cliffs stronger), 560 done; PTO-548 left blank in chat 106; chat 107, v2.1.q to v2.1.s, all validated: 546 reversed (no PTO Maxxer Reset, 500 closed; year dividers again), 550 (site fonts), 551 (outlines follow the pointer; no box round the cards), 558 (only the cards scroll), 561 (/about, /privacy pages; the menu links to them), 562 (Blog six boxes; post retitled; FAQ stays a page), 563 (menu in four groups), 564 (theme/mode bug), 565, 566 (the month under the pointer outlined, months level with the left pane), 567 (round menu button corners); chat 109: 568 closed; 575 at v2.1.x waiting on his check; chat 109, v2.1.t, validated, not deployed: 569 (Blog spacing doubled; FAQ, About, Privacy as Blog boxes, pattern 48), 570 (the light/dark button's hover follows its round corners), 571 (no chevron in Country and Range); 429 closed (Timeline controls and Day details rejected); 410 recorded as weighting controls in a submenu; 573 new at 2.2 (Random Holidays); chat 108: 572, 574 validated (v2.1.v); 577, 578 at v2.1.z, 579 at v2.1.27 (15 themes); more themes wait on Lief's links; 299 after 410 (PTO-435 has no order; 524 rejected); the Planned Features list (PTO-517) stays shut until he vets it; 500 closed. PTO-035 rejected.
2. The chat 98 review (`docs/reviews/project-review-2.0.md`) is worked; its G1 to G3 ruled in chat 99. Its scripts:
   `docs/reviews/review-2.0-exp/` (`PTO_SITE_DIR` points them at a build).
3. The page opens in Basic on a first visit (PTO-434), then in the mode last chosen (`MODE_KEY`). The page test runs in Advanced
   (`install`); case B1 is Basic.
4. PTO-460 (closed chat 97): the Range in the header (This year, Next year, This year + next, Three years, Custom Range with a
   picker); Prorate PTO and PTO renews on live in PTO Balance, only with a Custom Range and without accruals (`docs/pto-rules.md` 7c).
5. PTO-221: a state's Company Holidays schedule reads `build/source/state_closings.tsv` (incorp.com).
6. PTO-122 (the long-term aim, a source for every event): steps 1 to 5 done, data only (`provenance.tsv`, `attest.tsv` 887 of
   1,168 verified, `licenses.tsv`); its segments are rows 363 to 368. West Virginia rechecked 12/06/2026: no date changed.

## Waiting on Lief

- Each waiting item is an open row at 2.1 or later, decided as the 2.x work reaches it (chat 99): PTO-212 (the page's own menu, chat 91), PTO-410 (Auto-plan, his
  design), PTO-502 (lead-in greying), PTO-253 (2.5, the rollover script; next move 01/01/2028; 2029's
  Teaching breaks are stand-ins), PTO-356 to 360 (3.0, monetization; 360 not yet, chat 90). The sweep runs only on his word.
- 2.3P (chat 101): the first blog post is live at /blog (PTO-512, PTO-507 done); PTO-513's list is approved (`docs/launch/similar-sites.md`); notes to write. His review: `docs/launch/drafts.md` (three posts, Show HN, Axios and press pitches); the Axios pitch goes first, this
  week. The 2.3P rows (promotion, 503 to 516) run beside 2.1; the 2.1 rows wait on his order. Deploy only when he says deploy. Cloudflare as set in PTO-029 (chat 77), NEL off since chat 99.

- Chat 112: v2.1.31 deployed, waiting on his check: 580 (eight pictures x1.1 with Delft, Kandinsky a light tint #f7f0ef, his photographs' prints as SmugMug serves them, his four photographs renamed, prints at source width), 581 (Image: whole print, scrolls; stale print fixed); 584 whole-page background built, live on the artifact in v2.1.32, not deployed, waiting on his review, 582 (Night City, dark), 579 portrait pictures for all 16 themes (pimg). His new images come next. Chat 108: 572, 574 validated; 577 (tiles 200px) and 578 (ten themes; his four photographs named provisionally) built at v2.1.z; 579 at v2.1.27, deployed (Jacksonville out, his four photographs light; open: he brings new CC0 images and the StockSnap night city file to the next themes chat; portrait pictures (optional per-theme portrait files, proposed) wait on his decision); the queue is `docs/theme-queue.tsv` (PTO-576). Chat 110: 575 validated; 543 built at v2.1.y (Print submenu: HR Request, Detailed Plan, Calendar at Month, 2, 3, 12 Months; Artwork in the Print window, the theme's picture behind the days, dark themes print dark; PDF compressed), waiting on his check; 543 approved and closed (chat 111); 583 approved (v2.1.30); 150: three mockups made in chat 111 (`mockups/pto-150-A.png` Editorial, B Ledger, C Journey); C2 approved, live at v2.1.32 (the Detailed Plan prints as pages; Copy keeps the text); 584 approved; 585 revised at v2.1.34 (Settings In Use inside the Advanced half, 35% yellow); 585 to 589 approved and closed (chat 113, v2.1.34 deployed); 595 to 604 and 608 to 611 validated or decided and closed, deployed at v2.1.47 (chat 115), 612 decided: the titles stay left; 605 at 2.2 (Auto Maxxer for several Cals); 606 abandoned; 607 at 2.2, what aligns means TBD; 150 and 583 closed on their chat 111 approval; 613 (Reset All Plans in the menu, a window asks) validated and closed (chat 116); chat 116, v2.1.49 and v2.1.50, deployed: 614 (PTO Boost, the ratio a percentage) validated and closed; 410 step 1 (the scoring) live; 616 (the lost click on a fold label) fixed, waiting on his check; 615 (a 3-day carryover read as 3 hours) not reproduced, he will try; **410 stays open and is the next work: its next steps wait on his word**: Prefer (Holidays, Even spread, Months), Avoid (months, the last days of a quarter), Custom break length, all in its file; 299 after it, nothing built; 593 approved and closed (chat 113); 594 validated and closed (chat 113); 573 stays at 2.2. Chat 109: v2.1.t validated; v2.1.v deployed; 568 closed (Artwork fade validated); PTO-545 done at 179b258 (Privacy: controller, legal bases, Cloudflare and Google as recipients, DPF transfers, retention, rights, CCPA not applicable, DNT/GPC), live at v2.1.v, for his review; 410: his controls recorded (Tuning, Days to Use subhead, Custom break length, end of quarter), not built. Blog/FAQ side rails on his word. A new blog post: `build/static/blog.html` comment (PTO-562); `docs/page-notes.md` v2.1.q to v2.1.s.

## Known gaps

1. `state_closings.tsv` is a small model's reading of one page, checked against its 2027 dates; 2028 and 2029 are computed. A
   state day with no event on its date shows no name in Day details. Dec 24, 2027 reads "Christmas Day (observed)" in a
   state where it is Christmas Eve.
2. `on` rows of `state_days_added.tsv` and `state_closings.tsv` need dates at a rollover (`docs/rollover.md`).
3. The page test (61 named cases, on the frozen block `tools/tests/data-2027-2028.js`; `tools/tests/data-pass.js` loads the tables when they change; ESLint on the page) covers
   Save As and Open, the .ics and CSV, Print's PDFs (F1 to F3), PTO days, cards, events, reminders, Auto-plan, the Timeline's zoom and its still track (Z1), the calendar's zoom (M2, B1) and Blackout's three pills (BO1). Nothing tests the
   Month view, the themes' look (data-pass.js checks their rows), Artwork, the state's days, the Events lists' look, the icons, the menu windows and panes, Blackout's rows, the Resets' confirm, the phone's
   opening pane, accrual, the request texts, the layout, the Timeline's drawing, Day details' source links or About's
   Attributions; those are checked with real clicks only.
4. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
5. The two-icon cell on 10/11/2027 is cut at the edge, left on his word. 6. No notice tells a visitor when the browser refuses storage (PTO-490 rejected, chat 99); plans then last until the page closes.
7. 2029: 81 sports dates are projected, four meteor peaks are computed until the IMO publishes, and North and South Carolina's
   Christmas days are by pattern.
8. PTO-502: the greyed look of the lead-in and lead-out days (Dec 31, Jan 1 of a year not shown) has been lost since v1.0.d; only a Custom
   Range greys days.
9. PTO accrued on a fiscal year is counted by the calendar year (chat 96: Fiscal Start is not offered with accruals); the code of
   In Hand stands unused (`docs/page-notes.md`, v2.0.55).
