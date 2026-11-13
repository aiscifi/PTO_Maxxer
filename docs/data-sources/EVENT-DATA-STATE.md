# EVENT DATA STATE - 0.7 event data thread (PTO-122, PTO-123)

The data thread's one page. The root `STATE.md` belongs to the main thread and carries one pointer line
to this file. Maintained by Claude at the close of each data-thread session. Last updated: 11/13/2026.

## Rules of this thread

Procedure, what this thread owns, pull-and-push and the permissions-versus-decisions rule are in
`README.md` (Two threads, Session procedure). Read this file in place of the root `STATE.md`.
Specific to this thread:

- Names and dates only are taken from any source. No descriptions are copied. Aggregators are
  finding aids and link targets, never the attesting source.
- Recommendations are evaluated before work starts: propose first and build on Lief's word.

## Next session starts here

Registry second pass, approved by Lief in chat 24 ahead of phase 2. Four batches, one turn each:
1. English observance batch, National Day Calendar, Chase's - done in chat 24 (58 rows moved to verified).
2. The other unverified rows - done in chat 24 (14 more read; 9 failed at the site, listed under Gaps).
3. Countries: Belgium, Denmark, Arabic-language, Hindi; thicken Korea, China, Norway, Iceland, Italy,
   Mexico, Brazil; official URLs for NO, DK, FI, IS, MX, BR.
4. Financial calendars and sports, plus the Federal Reserve and NYSE holiday schedules.
Then `reuse-assessment.md` in this folder: what the licenses found allow for a non-commercial, public page.
Then phase 2.

How fetching works (chat 24): a URL taken from the registry file needs Lief's approval and times out if
he is away. A URL returned by a search, linked from a fetched page, or pasted into the chat by Lief does
not, mostly: a few linked pages still prompted (loc.gov/legal). So for each batch: print the URL list, Lief pastes it back with "fetch these", then fetch.
Agents share one search allowance per turn; three agents at 30 searches each ran without running out.

## Where things stand

| phase | what | status |
|---|---|---|
| 0 | count entries per source | Done. Figures in `decisions/PTO-122.md` |
| 0.5 | scout about 100 sites | Done, first pass. `site-registry.tsv`, 281 rows, 212 domains |
| 1 | license and terms audit | Second pass under way. Same file; 255 rows read, 26 not |
| 2 | schema, tier rubric, 50-row pilot on calendarr entries | Next. Ends in Lief's review |
| 3 | bulk sourcing, default-visible days first | Not started |
| 4 | country registry (PTO-123), US first | Not started |
| 5 | category review (PTO-017, PTO-018) on the cleaned set | Not started |
| 6 | display strategy (PTO-006) | Not started |

The one figure that sets the size of the job: 8,726 of 10,015 rows (4,361 distinct names) came from
calendarr, which cites no source for any day.

## Files in this folder

- `site-registry.tsv` - every site, dataset and official body looked at, with its terms. `verified`
  Y means the page was fetched and read; N is a lead only.
- `README.md` - column meanings and caveats for the registry.

## Gaps in the registry

- Batch 1 leftovers: Foodimentary and the Cute Calendar imprint disallow automated fetching; Days.to and
  the National Day Calendar terms page fail at the site; the Hallmark holiday article came back garbled.
- Chase's Calendar of Events: no publisher page found; a library copy is the way to read it.
- Batch 2 failures at the site, not fixable by approval: congress.gov and giornata-mondiale.it (robots);
  UNRIC Italia, DagjeWeg, dallyeok.com (client errors); the French school-calendar dataset (server error);
  calendrier.api.gouv.fr (script-rendered); data.govt.nz (bot protection); the Bundestag PDF (gone).
  Lief opening a page and pasting its text is the only way to read these.
- New Zealand has no machine-readable public-holiday feed; MBIE has declined to make one.
- Batches 3 and 4 above are not started; 12 no-URL rows belong to them.

## Schema watch (from the second pass; feeds phase 2)

Nothing found so far breaks the proposed fields; three additions are candidates:
- date_status (confirmed, calculated, provisional): awarenessdays.com and HolidayDB both carry it.
- span and rule: sources mix days, weeks, months and cross-month campaigns, and many dates are rules
  (nth weekday, Easter-relative, lunar or sighting-based). An entry needs start, end and a rule, not one date.
- multi-jurisdiction: one observance with a different date rule per state or country (Arbor Day).
- sundown start: Baha'i, Jewish and Islamic days begin the evening before; Islamic dates are estimates.
- attribution: permissive official sources still set conditions (CC BY 3.0 AU, Irish PSI, canada.ca
  non-commercial terms), so the license field needs the required credit line beside it.
Also: origin should be able to say "paid registration" (National Day Calendar, National Day Archives at
$995 to $2,495, holidaycalendar.io). holidaycalendar.io sorts entries into mandate, institution or brand,
and cultural emergence, which is a workable value list for origin.

## Proposed, not yet approved by Lief

- Per-entry fields: found_via, attested_by, read_more, license, origin, tier, verified date.
- Tiers: A government or IGO act; B founding organization; C Wikipedia or Wikidata; D aggregator
  only; E unattested. D and E are the review queue.
- Wikidata (CC0) as the ID spine for dedup and for English labels on foreign holidays.
- The country registry as status columns on `countries.tsv`.

## Open questions for Lief

- Wellcat (Thomas and Ruth Roy) claims copyright over its 80-plus holidays and gives a contact email:
  the first clear candidate for a permission request, if he wants those days.

- date-holidays data is CC BY-SA 3.0, so attribution and share-alike already apply to the world and
  regional rows the page ships. What license the project gives its own data file is undecided.
- Canada (canada.ca) and South Africa (gov.za) allow copying for non-commercial use only. Whether a
  donation button makes the page commercial in their sense is his call, and worth asking them.

## Ingest checklist for the 0.7 session (grows as phases land)

Nothing to ingest yet. When there is: which file here maps to which table in `build/source/`, the
schema changes `build/scripts/` needs, and the single feature commit against PTO-122 that carries it.
