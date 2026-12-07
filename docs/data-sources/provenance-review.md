# Provenance: outputs of chat 74 and what waits on Lief (PTO-122, PTO-261)

## Built (data only; the page is unchanged)

- `build/source/provenance.tsv`: one row per event (6,779; 6,602 live), written by the build (`build/scripts/provenance.py`)
  from `origin.tsv`, `attest.tsv`, `sources.tsv`, `licenses.tsv` and each source's own table. Its header defines the columns.
- `build/source/attest.tsv`: the step-3 check of the 1,168 live searched calendarr events (887 verified: a page opened that
  names the day and is not an aggregator). Per-agent files: `provenance-run/`. Pilot: `provenance-pilot/`.
- `build/source/licenses.tsv`: the reuse-assessment group of an attesting source by domain; default F (no license stated).
- Live tiers: A 1,925, B 376, C 995, D 96, E 3,210 (almost all E are the 3,021 novelty days, labeled only).
- Live licenses: A 1,843, B 7, C 542, D 178, F 876, G 46, none 3,110 (nothing attests the day).

## Decided (Lief, chat 77)

1. Date conflicts (54) and rights claims (24): applied, `decisions/PTO-122.md` (chat 77), curation rows 1807 to 1838, `build/source/provenance_fix.tsv`.
2. Step 6 (PTO-261): Day details shows an item's name as a link to its attesting page, or no link; nothing else there. The
   attribution list by source goes in About > Sources and Notes. Rendered for his review, not built.
3. The 9 congress.gov, US Code and state legislature rows link to the site's home page. The other 164 'no page found on check'
   rows had no page at all and stay as they are; the long-term aim (a source for every event, chat 74) stands.

Not legal advice. Assumption: a state `.gov` page is license A (true of law text; other state pages may carry copyright).
