<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Public release (chat 5 evaluation; recorded, not implemented)
- **Deployment:** one static file → Cloudflare Pages / GitHub Pages / Netlify. GitHub Actions can run
  `build.sh` on table changes. Required first: head metadata (PTO-028). Recommended: self-host the fonts
  and jsPDF so "no third-party requests" is literally true.
- **Name:** "PTO Planner" is also Vacation Tracker's page title. **Lief's candidates: ptomaxxer or
  ptomaxxing** (PTO-052, 0.9). The left panel is already titled "PTO Maxxer".
- **Findability:** the artifact URL is private and the content is JS-rendered; AI crawlers generally do
  not execute JS. Needed: own domain; `lang`; keyword title; meta description; OG/Twitter; canonical;
  `robots.txt` + `sitemap.xml`; JSON-LD `WebApplication`; a static-HTML "How it works / FAQ" block;
  `llms.txt`. Later asset: static per-holiday pages.
- **Usefulness measurement:** cookie-free counter if deployed (GoatCounter, Plausible, Cloudflare).
- **Mobile / iPad:** layout responds to 560px. Unmeasured: 24 grids × ~10k events on a mid-range phone —
  run Lighthouse mobile before deciding; lazy-render months if slow. Path to "app": web manifest +
  service worker → installable PWA; Play Store via TWA. Native rewrite not warranted.
- **Donations:** Ko-fi (0% fee) or GitHub Sponsors. Plain footer link, not the embed widget.
- **GitHub + license:** publish the whole `build/` tree + generated page; README = the "New year"
  procedure, since yearly rollover is the survival question (holiday-optimizer died by archive). MIT for
  code, CC0 for Lief's own tables. **A local git repo is also the recommended fix for the context
  problem — the two reasons point the same way, and PTO-044 is the row.**
- **Data provenance (resolve before any public repo):** `cal_q1–4.tsv` (4,489 rows) are scraped from
  calendarr.com; facts are not copyrightable in the US but a copied compilation is a gray area. Check
  their terms; add `DATA-SOURCES.md`; decide whether that layer ships at all.
  **Provenance note:** PTO-053's package evidence comes from BLS March 2017/18 (per-holiday fact sheets
  now **discontinued**) plus small regional association surveys. Any "% of employers observe X" claim in
  the product must carry its year.
- **Accessibility:** the custom tooltips are gone, which closes the oldest defect **for the three panel
  headings only**. **Items for PTO-023:** the segmented radio group's arrow-key navigation and focus
  ring; **native `title`/`aria-label` text on the theme toggle, the reminder PTO pill and the disabled
  pill — the same hover-only trap R4 was about, reopened on controls rather than headings**; the theme
  toggle's aria-label in both states; and over-allocation, which must be legible without colour.
  **PTO-103's signed tally helps there** — the sign carries the meaning without the colour. The test
  for the pass: no information may live only in a `title` attribute.
- **Disclaimer:** "Your employer's holiday schedule may differ; confirm before submitting" (PTO-027).
  **Still wanted after the chat-11 ruling** — that ruling was about whether the *list's own behaviour*
  needs explaining, which is a different claim from whether the list matches the user's employer.
- **Footer sections:** privacy policy plus the other sections a public site carries (PTO-025).
  **PTO-009 is the first feature to persist anything, so its privacy note is the seed of this.**
