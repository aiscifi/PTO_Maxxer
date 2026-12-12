# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`), no row statuses (`python3 tools/pto orient`). Brought level after every publish; `pto check` caps
it at 60 lines. Last updated: 12/12/2026, chat 80 (v1.1.k).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v1.1.k**, version id `1797084078-d6d7`. The next publish label is **v1.1.l** (the tracking version is 1.1 from chat 79).
- Public site: https://ptomaxxer.com/ serves **v1.1.g** (`deploys.tsv`, 12/11/2026, chat 79), with `build/static/` (FAQ, llms.txt, robots, sitemap, icons, `_headers`) and the typefaces and jsPDF as files of the host. "Publish" updates the artifact, "deploy" the site (skill `pto-deploy`).
- Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Where the work stands

1. PTO-221 (validated chat 65): a state's Employer Holidays schedule reads `build/source/state_closings.tsv` (incorp.com).
2. PTO-122 (2.0 from chat 78): steps 1 to 5 done, data only: `provenance.tsv`, `attest.tsv` (887 of 1,168 verified), `licenses.tsv`. Chat 78 segments, all 2.0: A 363 (Google "Origin of [name]" link per event), B 364, C 365 (URL patterns), E 366 (link checker), D 367 (research; 351 merged), F 368 (recurring agent; 042, 215, 218 merged). West Virginia rechecked 12/06/2026: no date changed (`WV.fix3.tsv`).
3. Chat 57 (v0.7.77): PTO-263 curation rows 1772 to 1796; Discovery Day is Yukon's alone (untag action, row 1771).
   PTO-241 (v0.7.78): past PTO days stay; the HR request lists today on; wholly past cards are not listed. No 0.7 row is open.
5. PTO-309 (v0.8.50): the page is a full document and `list_files`' sha256 equals publish-prep's again (v0.8.h to v0.8.49 were wrapped).
   The artifact is titled PTO Maxxer; it and the template's `<title>` must match, or the server rewrites the title.
6. Chats 60 to 62 (v0.8.e to v0.8.s): tabs Basic, Advanced, Events, Save; PTO-270, 272 to 275, 278 to 286 Done. PTO-287 (v0.8.s,
   validated chat 65): Valentine's Day Major, Election Day On Calendar. The sweep ran once by mistake: I7 chevron cases on 2-2-3, not traced.
7. Chat 63 (v0.8.t to v0.8.30, validated chat 65): PTO-288, 289 (PTO Days: Reset, Accrual Mode, rate boxes); PTO-290 to 292 (Holidays in Basic; one PTO Maxxer panel; sliders); PTO-293, 294 (state's days under the state, Add / Clear; rows box, date, name); PTO-295 (PTO Maxxer tab, Advanced fold in Basic, Event configuration and Sources and Notes in the menu); PTO-296 (Plans and PTO Requests to the menu as Save and Export, no Save tab; both to be reviewed later); PTO-297 (tabs PTO Maxxer, Config, Events; Legend above Day details); PTO-298 (opens on PTO Maxxer). Tabs now PTO Maxxer, Config, Events; menu Save as, Open, Print, Export, Event configuration, Sources and Notes (v0.8.41).
8. Chat 65 (v0.8.31 to v0.8.40): PTO-277, 300 validated and closed chat 66; PTO-301 (1.0) tests Save to disk; PTO-256, 125, 200, 146 closed;
   PTO-144, 128, 014, 006, 188 abandoned; PTO-156, 122 to 0.9; PTO-299 new at 0.9. PTO-271, 276, 152 rejected; PTO-211 closed. 9. Chat 66 (v0.8.41 to v0.8.48): PTO-237 rejected, 269 abandoned, 261 to 2.0; PTO-304, 306, 307, 308 validated.
10. Chat 67 (v0.8.49 to v0.8.52), validated and closed: PTO-113 (Print: no PTO Requests, K8 retired; PTO Request Details), 309, 210 (A8), 232;
   PTO-019, 236 closed as is; PTO-303, 305 validated. 11. Chat 68 (v0.8.53 to v0.8.60), approved: PTO-211, 233, 238, 310, 311, 314 to 321 closed; 323 (card centre brings the calendar there) awaits his check. PTO-255 to 2.0; 312, 313 at 2.0; 322 at 0.9.
   Open in 0.8 then: PTO-084, 114.
12. Chat 69 (v0.8.61 to v0.8.63): PTO-323, PTO-114 (phone swipe panes: PTO Maxxer, Calendar, Config, Events) and PTO-084 (the legend
   review) closed. PTO-324 (Done): the Calendar Legend opens from a Legend button, ink fill, at the calendar's lower right. No 0.8 row is open.
13. Chat 70 (v0.8.64): PTO-324, 145, 161, 168 closed; 156 merged into 122; 052 Done (PTO Maxxer, ptomaxxer.com), 030 merged; 134 merged into 250
   (with the app icon and share image); 056 to 2.0. v0.8.64: PTO-145 report removed; PTO-023 A1-A4, A6, A8-A12 built (A5 kept); PTO-025 Contact & Privacy.
14. Chat 71 (v0.8.65): PTO-025 closed; 026 merged into 122; 299 to 2.0; Account left the menu (302 is the 2.0 review); 045 to 0.9 as the Tip Jar (325 deleted). v0.8.66: About live (PTO-326, 027 closed), Sources and Notes a section in it. v0.8.67: PTO-327 Event Catalog panel on the Events tab, closed at load; out of the menu. PTO-023 to 2.0; PTO-239 to 2.0: long press shows a cut-off name, after PTO-213.
15. Chat 72 (v0.8.68): PTO-327 closed; 052 to the closed tab; 322 built, assumptions validated. 248 done (scripts retired). v0.8.69: PTO-250
   mechanical part (no visible change); its judgment parts (divergences 1-7, C9 terms, icon and share image) go to the project review.
16. Chat 73: PTO-322, 250 closed; 045 to 1.1 (Ko-fi, Free mode, Stripe and PayPal; waits on his page URL). v0.8.70: PTO-032 (fonts,
   jsPDF in the page) and 028 (head; no og:image) built. PTO-029 Done (Cloudflare Worker, _headers policy; NEL headers kept on his word),
   301 Done. v0.8.72: 345 (Export: no Outlook CSV), 346 (no version label), deployed. PTO-122 is chat 74's (at 1.0). 17. Chat 76 (v1.0.a): PTO-328 (Open asks for a Confirm; a bad years refused), 337 (hygiene; 041 closed) Done; 329 In progress (afterprint, Latin-1 PDF built); 031 Done: `build/static/` (robots.txt, sitemap.xml, llms.txt, faq.html) and JSON-LD, live only at a deploy; 033 Done (`docs/reviews/mobile-performance-1.0.md`); 034 to 2.0; 339 abandoned. v1.0.b: PTO-338 Done at 1.0 to his design (Special PTO is Blackout Dates, one list; the proposed "PTO may not be taken" rule is not built); 331 Done (option A: icons and share image in `build/static/`); 329 Done (his iPhone print test; the grey box was the window's backdrop); all three approved and closed. v1.0.c: PTO-347 (cells written only when changed: a day tap 213 to 157 ms on a mid phone), 348 (a phone opens on Calendar), 349 (PTO Days Reset clears every PTO day after a Confirm and carries Auto Maxxer's; Auto Maxxer has no Reset) Done; `llms.txt` is his text, the FAQ approved. 18. Chat 77 (v1.0.d): every Done row to the closed tab; PTO-330 Done (typefaces and jsPDF as files of the host at a deploy, `build/static/_headers`), 334 U4 and U7 built (U1 explained, open), 335 Done, 333 rejected, 332 opens on 01/01 as built; PTO-122 A, B, D applied (curation 1807 to 1838, `provenance_fix.tsv`). v1.0.e: PTO-332 today disc, 334 U1 (tab = summary), 261 Attributions fold in About; 330, 333, 335 to the closed tab. v1.0.f: PTO-261 option 1 (state pill steps; name links to the attesting page). 19. Chat 78 (no publish): `docs/reviews/triage-2.0-3.0.md`; tab `v2_3_features` holds every open 2.0 and 3.0 row, with Group, Prelim Value, Prelim Effort (Claude's, preliminary); `pto` puts a row there by its version. New: 350 (proclamations), 352 (arts awards), 353 to 355 (his 3.0 ideas), 356 to 360 (G9 Monetization), 361, 362 (1.1). 261, 332, 334 to the closed tab: no 1.0 row is open; 361 stays apart from 261 (his word). 20. Chat 79 (v1.1.a to v1.1.g, deployed): built, all In progress awaiting his check: PTO-336 (one name per thing: On Planner, On Calendar, tab Planner; PTO Days reads Available, Carryover, Used, Remaining; plan tabs N PTO days used · N days off), 369 (Version in About), 045 (Buy me a Coffee opens https://ko-fi.com/ptomaxxer; Stripe connected, bank added), 370 (About: lead, License and Credits, Contact, Version, Attributions with the sources), 372 (Privacy: no Children), 374 and 375 (Privacy and About open beside the menu; Privacy has no Contact). New, not built: 371 (1.1 Employer Holidays restructure), 373 (2.0 download all event data). 21. Chat 80 (v1.1.h): PTO-045, 336, 369, 372, 374, 375 closed; 370 closed with an Overview title above About's lead; 362 described (decisions file: the click-through jump to Day details, five more items); 361 and 371 held. v1.1.i: PTO-376 (Day details: Off, Calendar, Maxxer, Holiday; rows hold their place; a holiday's day takes no Maxxer or Holiday; Not on calendar under a rule). v1.1.j: PTO-377, Arbor Day opens GovInfo. 12/12: PTO-376 closed; added, not built: 378 (national event, state observances: search), 379 (find state events in the catalog), 380 (one hover outline on catalog and Day details rows). Then: 379 closed, no action; 378 decided (each state's Arbor Day its own event; search lists the national first, the states indented under it), not built; 377 settled by 378. v1.1.k: PTO-380 built.

## Waiting on Lief

PTO-362: his direction on the described issue. PTO-361 and 371 held on his word (chat 80); 371 still needs his tab decision; whether PTO-363 (Google link) moves to 1.1. PTO-380: his check of v1.1.k. PTO-378: his word to build (decided, chat 80). v1.1.h to v1.1.k are published, not deployed (the site serves v1.1.g). The sweep, on his word. The chat 75 project review (`docs/reviews/project-review-1.0.md`): its rows are PTO-328 to 344; no 1.0 row open; closing 1.0 is his. The chat 78 triage values and the G9 rows wait on his sift. Chat 77 Cloudflare (PTO-029): RUM off (its beacon is gone), SPF and DMARC reject records, minimum TLS 1.2, CT monitoring to his account email, HSTS; notifications: DDoS attack, abuse report, Trust & Safety new and removed blocks. After the v1.0.f deploy, both Print texts on the iPhone with no grey box (PTO-329), Rich Results Test and the sitemap in Search Console (PTO-031). Offered: PTO Maxxer's own Reset removed (PTO-349); "verified" and "set" in llms.txt's catalog line (PTO-031).
PTO-122: the long-term aim, a source for every event (chat 74), stands.

Build order 1 to 5 done (v0.8.c to v0.8.h); 6. A sweep: `docs/patterns.md`, `docs/ux-invariants.md`, `docs/page-notes.md`, the phone layouts.
Behind these: steps 2 to 12 of `docs/reviews/external-review-0.8.md` and its eight step-3 answers. PTO-230 ended with PTO-267 (Done).

## Known gaps

1. `state_closings.tsv` is a small model's reading of one page, checked against the page's 2027 dates; 2028 is computed. A
   state day with no event on its date shows no name in Day details. Dec 24, 2027 reads "Christmas Day (observed)" in a
   state where it is Christmas Eve.
2. `on` rows of `state_days_added.tsv` and `state_closings.tsv` need dates at a rollover (`docs/rollover.md`).
3. The page test (25 named cases, T-01 and T-02 with today inside the window, on the frozen block `tools/tests/data-2027-2028.js`; `PTO_DATA=source` for the tables) covers PTO days, cards, events, reminders and Auto-plan. Nothing tests the state's days,
   the Events lists' look, the icons, the Advanced fold, the menu windows (Open's Confirm), the menu's Privacy and About panes, Blackout Dates' rows and pills, the Resets' confirm, the phone's opening pane, accrual, the request texts, the layout, or Day details' source links and About's Attributions (the frozen block has no META.att or attr); chat 76 checked its builds with real clicks only.
4. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
5. The two-icon cell on 10/11/2027 is cut at the edge, left on his word. 6. No notice tells a visitor when the browser refuses storage (it went with About's Your Data, v1.1.e); plans then last until the page closes.
