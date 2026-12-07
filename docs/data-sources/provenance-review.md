# Provenance: outputs of chat 74 and what waits on Lief (PTO-122, PTO-261)

## Built (data only; the page is unchanged)

- `build/source/provenance.tsv`: one row per event (6,779; 6,602 live), written by the build (`build/scripts/provenance.py`)
  from `origin.tsv`, `attest.tsv`, `sources.tsv`, `licenses.tsv` and each source's own table. Its header defines the columns.
- `build/source/attest.tsv`: the step-3 check of the 1,168 live searched calendarr events (887 verified: a page opened that
  names the day and is not an aggregator). Per-agent files: `provenance-run/`. Pilot: `provenance-pilot/`.
- `build/source/licenses.tsv`: the reuse-assessment group of an attesting source by domain; default F (no license stated).
- Live tiers: A 1,925, B 376, C 995, D 96, E 3,210 (almost all E are the 3,021 novelty days, labeled only).
- Live licenses: A 1,843, B 7, C 542, D 178, F 876, G 46, none 3,110 (nothing attests the day).

## Waiting on Lief

1. Date conflicts (54): `date-check/adjudication.tsv`. Claude recommends: apply the 9 `change` rows as curation date rows
   (World Fish Migration Day: undate 2027); rename the 7 `identity` rows (Chaco Armistice Day (Paraguay), Coronation Day
   (Bhutan), National Prayer Day (Zambia) and its Dec 29 holiday from 2026, European 112 Day, Library Workers Day or April 16;
   Indiana and Carolina as registry days); mark the 14 `unresolved` rows provisional, or drop those with no source; keep 24.
2. Rights claims (24, flag `rights claimed` in provenance.tsv): 12 paid registry (National Day Calendar's state days
   Minnesota, Mississippi, Missouri, Nebraska, North Carolina, Pennsylvania; Heroes', Pokemon, Red Sneakers, First Ladies,
   Grateful Patient, Supply Chain Professionals), 9 trademark (Kangaroo Care, Cancer Survivors, Pet Choking Prevention,
   Shades for Migraine, "Just Do It", Accounting, Day on Writing, Trails, No Shave November), 3 copyright notices on the
   day's own site that claim nothing over the name (Special Education Day, World Benzodiazepine Awareness Day, Simplot
   Games: likely false positives). Recorded handling (reuse-assessment): a registry day is attested elsewhere or excluded;
   a trademarked name is stated as fact, with no branding and no "official".
3. Step 6, the display (PTO-261): the origin line in Day details (originator, year, link, or "origin not researched") and
   the attribution list by source in About > Sources and Notes; DATA-SOURCES.md for the repository. UI work: starts from
   `docs/patterns.md`, screenshots light and dark.
4. Long term (Lief, chat 74): a source for every event, the 3,021 novelty days included; the 173 "no page found on check"
   rows (mostly robots-blocked congress.gov and state legislature pages) need the built-in browser or another source.

Not legal advice. Assumption: a state `.gov` page is license A (true of law text; other state pages may carry copyright).
