# STATE - PTO Planner

State only: what is live, where the work stands, what waits on Lief, what is known to be missing. No rules (`CLAUDE.md`), no
history (git, `decisions/`, `docs/page-notes.md`), no row statuses (`python3 tools/pto orient`). Brought level after every publish;
`pto check` caps it at 60 lines. Last updated: 12/21/2026, chat 99 (v2.0.62 published; the site serves v2.0.60).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v2.0.62**, version id `1797912570-7116`; the artifact reads public (shared_live and artifact_title on every publish). The next publish label is **v2.0.63**.
- Public site: https://ptomaxxer.com/ serves **v2.0.60** (`deploys.tsv`, 12/21/2026, chat 97), with `build/static/` (FAQ, llms.txt, robots, sitemap, icons, `_headers`) and the typefaces and jsPDF as files of the host. "Publish" updates the artifact, "deploy" the site (skill `pto-deploy`).
- Every publish is in `publishes.tsv`; `list_files`' sha256 equals publish-prep's (PTO-309). `v0.4.a` is the fallback page. The artifact's title, PTO Maxxer, must match the template's `<title>`, or the server rewrites it.

## Where the work stands

1. Version 2.0 is current. Every 2.0 row is closed but PTO-486 (v2.0.60). Next, on Lief's plan (chats 97 and 98): the ten 2.0R rows, PTO-487 to 496, the remediation of the chat 98 review (`docs/reviews/project-review-2.0.md`; a version N.NR sorts after N.N), then the 2.1 rows.
2. 2.0R, worked in ID order (chat 99): PTO-487 and 489 closed; PTO-488 Done (his install step below); PTO-491's files built, live at the next deploy; PTO-490 waits on his read of the proposal; then PTO-492. PTO-497 (2.0, chat 99): the reminder's Clear removed (v2.0.62). The review's scripts are in `docs/reviews/review-2.0-exp/` (`PTO_SITE_DIR` points them at a build).
3. The page opens in Basic on a first visit (PTO-434), then in the mode last chosen (`MODE_KEY`). The page test runs in Advanced
   (`install`); case B1 is Basic.
4. PTO-460 (closed chat 97): the Range in the header (This year, Next year, This year + next, Three years, Custom Range with a
   picker); Prorate PTO and PTO renews on live in PTO Balance, only with a Custom Range and without accruals (`docs/pto-rules.md` 7c).
5. PTO-221: a state's Company Holidays schedule reads `build/source/state_closings.tsv` (incorp.com).
6. PTO-122 (the long-term aim, a source for every event): steps 1 to 5 done, data only (`provenance.tsv`, `attest.tsv` 887 of
   1,168 verified, `licenses.tsv`); its segments are rows 363 to 368. West Virginia rechecked 12/06/2026: no date changed.

## Waiting on Lief

- His check of PTO-486 (his three points, v2.0.62) and PTO-497 (v2.0.62). PTO-491: Network Error Logging off in Cloudflare (zone, Network), then a deploy; a session checks the headers and `/.well-known/security.txt`. PTO-488: he double-clicks `tools\mirror\mirror.cmd` in the mirror once after it pulls chat 99, so the task runs the copies in `%LOCALAPPDATA%\PTO_Maxxer_mirror` (until then it runs the old scripts in the clone). From the chat 98 review, offered and not ruled: deploy only on his acceptance of a label (G1); the waiting items below ruled or rejected in one sitting (G3); PTO-488 and PTO-491 each need a step of his own (the task on his computer, the Cloudflare dashboard).
- PTO-253 (2.5): the rollover script; the next move, 2027 out and 2030 in, falls on 01/01/2028. The Teaching breaks of 2029 are
  stand-ins by the pattern of 2027 and 2028 (`mandated.tsv`).
- PTO-212 (2.1): a PTO Maxxer menu of the page's own on calendar days and the Timeline, proposed in chat 91 (a page cannot add
  to the browser's menu). PTO-410 (2.1) changes Auto-plan, final for shipping, so its design is his. PTO-360: not yet (chat 90).
- PTO-383's other linked events (its decisions file) were not ordered. The sweep runs only on his word. Closing 1.0 is his (the chat 75 review, `docs/reviews/project-review-1.0.md`, rows 328 to 344). The chat 78 triage values and the
  G9 rows wait on his sift.
- Cloudflare (PTO-029, chat 77): RUM off, SPF and DMARC reject records, minimum TLS 1.2, CT monitoring to his account email, HSTS;
  notifications: DDoS attack, abuse report, Trust & Safety blocks. His checks after the v1.0.f deploy: both Print texts on the
  iPhone (PTO-329), Rich Results Test and the sitemap in Search Console (PTO-031).
- Offered, not answered: PTO Maxxer's own Reset removed (PTO-349); "verified" and "set" in llms.txt's catalog line (PTO-031). Not taken up: steps 2 to 12 of `docs/reviews/external-review-0.8.md` and its eight step-3 answers.

## Known gaps

1. `state_closings.tsv` is a small model's reading of one page, checked against its 2027 dates; 2028 and 2029 are computed. A
   state day with no event on its date shows no name in Day details. Dec 24, 2027 reads "Christmas Day (observed)" in a
   state where it is Christmas Eve.
2. `on` rows of `state_days_added.tsv` and `state_closings.tsv` need dates at a rollover (`docs/rollover.md`).
3. The page test (53 named cases, on the frozen block `tools/tests/data-2027-2028.js`; `PTO_DATA=source` for the tables) covers
   PTO days, cards, events, reminders, Auto-plan, the Timeline's zoom (Z1) and Blackout's three pills (BO1). Nothing tests the
   state's days, the Events lists' look, the icons, the menu windows and panes, Blackout's rows, the Resets' confirm, the phone's
   opening pane, accrual, the request texts, the layout, the Timeline's drawing, Day details' source links or About's
   Attributions; those are checked with real clicks only.
4. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
5. The two-icon cell on 10/11/2027 is cut at the edge, left on his word. 6. No notice tells a visitor when the browser refuses storage; plans then last until the page closes.
7. 2029: 81 sports dates are projected, four meteor peaks are computed until the IMO publishes, and North and South Carolina's
   Christmas days are by pattern.
8. The greyed look of the lead-in and lead-out days (Dec 31, Jan 1 of a year not shown) has been lost since v1.0.d; only a Custom
   Range greys days. Not put to Lief as a row.
9. PTO accrued on a fiscal year is counted by the calendar year (chat 96: Fiscal Start is not offered with accruals); the code of
   In Hand stands unused (`docs/page-notes.md`, v2.0.55).
