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
- Unattended fetching (Lief, chat 25): fetch only URLs returned by a search, linked from a fetched page, or
  pasted by Lief. If a fetch is denied, prompts or times out, record the entry as unread and carry on.

## Next session starts here

Lief reopened the registry second pass in chat 25: it is not closed and phase 2 does not start yet. His
theory, that aggregators originated few of the days, was tested on 150 random calendarr names and held:
none traced to calendarr, about 9% carry a rights claim or paid registration, and 36% have no traceable
originator. Results and caveats: `origin-test/README.md`. Waiting on Lief: what to do with the result
(run the origin search over all 4,484 names, default-visible days first; how to treat unknown-origin
days; whether to exclude or ask for the claimed-rights days). Still to do for the claimed-rights screen:
the founded-day lists of National Day Calendar, National Today and National Day Archives.

How fetching works (chat 24): a URL taken from the registry file needs Lief's approval and times out if
he is away. A URL returned by a search, linked from a fetched page, or pasted into the chat by Lief does
not, mostly: a few linked pages still prompted (loc.gov/legal). So for each batch: print the URL list, Lief pastes it back with "fetch these", then fetch.
Agents share one search allowance per turn; three agents at 30 searches each ran without running out.

## Where things stand

| phase | what | status |
|---|---|---|
| 0 | count entries per source | Done. Figures in `decisions/PTO-122.md` |
| 0.5 | scout about 100 sites | Done. `site-registry.tsv`, 345 rows after the chat 24 country pass |
| 1 | license and terms audit | Second pass reopened by Lief, chat 25. 351 rows; 319 read, 32 not. Origin test run |
| 2 | schema, tier rubric, 50-row pilot on calendarr entries | Held until Lief closes phase 1 |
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
- `reuse-assessment.md` - what the licenses found allow for a non-commercial public page.

## Gaps in the registry

- Batch 1 leftovers: Foodimentary and the Cute Calendar imprint disallow automated fetching; Days.to and
  the National Day Calendar terms page fail at the site; the Hallmark holiday article came back garbled.
- Chase's Calendar of Events: no publisher page found; a library copy is the way to read it.
- Batch 2 failures at the site, not fixable by approval: congress.gov and giornata-mondiale.it (robots);
  UNRIC Italia, DagjeWeg, dallyeok.com (client errors); the French school-calendar dataset (server error);
  calendrier.api.gouv.fr (script-rendered); data.govt.nz (bot protection); the Bundestag PDF (gone).
  Lief opening a page and pasting its text is the only way to read these.
- New Zealand has no machine-readable public-holiday feed; MBIE has declined to make one.
- Batch 3 thin spots: no reuse terms read for lovdata.no, regjeringen.no, retsinformation.dk, althingi.is,
  dopt.gov.in or gov.cn; belgium.be CC0 rests on a search title (captcha); no Egyptian government page;
  KOGL type for law.go.kr and the KASI dataset unconfirmed; Mexico LFT art. 74 full text unread; no
  official consolidated list of observance days for IN or CN; Arabic and Hindi unofficial-day sites weak.
- Batch 4 read the Federal Reserve, NYSE, ECB TARGET, IRS, NBA and PGA Tour pages. Not reached: Nasdaq,
  Bank of England, the four tennis Grand Slams, the NHL, and each golf major's own organizer page.

## Schema watch (from the second pass; feeds phase 2)

Nothing found so far breaks the proposed fields; three additions are candidates:
- date_status (confirmed, calculated, provisional): awarenessdays.com and HolidayDB both carry it.
- span and rule: sources mix days, weeks, months and cross-month campaigns, and many dates are rules
  (nth weekday, Easter-relative, lunar or sighting-based). An entry needs start, end and a rule, not one date.
- multi-jurisdiction: one observance with a different date rule per state or country (Arbor Day).
- sundown start: Baha'i, Jewish and Islamic days begin the evening before; Islamic dates are estimates.
- holiday class: countries split days off into classes the page must not flatten - statutory holiday,
  optional or restricted holiday (India), ponto facultativo and bridge days (Brazil), half-days with an
  hour (Brazil, Iceland, China), flag days (Nordics), community days that are not legal holidays (Belgium).
- adjusted working weekends: China, Taiwan and Korea publish make-up workdays; they are per-year explicit
  dates announced weeks ahead and cannot be computed.
- announced dates: UAE, Saudi and Egyptian Islamic holidays are fixed in the Hijri calendar and confirmed
  by sighting or Cabinet decision a day or so ahead; store the rule plus a provisional Gregorian date.
- several legal citations per day (Brazil) and once-in-six-years days (Mexico, October 1).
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
