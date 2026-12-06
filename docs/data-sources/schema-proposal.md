# Schema proposal for the event data (PTO-122, phase 2)

Built in chat 74 (12/06/2026), on Lief's word: `build/source/provenance.tsv`, one row per event, written by
`build/scripts/provenance.py`; its header defines the fields and tiers as built. The rest of this file is the proposal it came from.

Moved here from the retired data-thread state file at the open of chat 33, 11/21/2026. Everything below
is proposed and not approved by Lief (root `STATE.md`, "Waiting on Lief", item 5). PTO-139 (Company
Holiday, Important Holiday or Event) adds a per-entry attribute to the same tables, so the two are
designed together.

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

- Per-entry fields: found_via, attested_by, read_more, license, origin, tier, verified date; from the
  origin test, add rights_claim (none seen, copyright claimed, trademark, paid registry).
- Tiers: A government or IGO act; B founding organization; C Wikipedia or Wikidata; D aggregator
  only; E unattested. D and E are the review queue.
- Origin values, as used in the test: mandate, institution, brand, individual, registry, traditional, unknown.
- Wikidata (CC0) as the ID spine for dedup and for English labels on foreign holidays.
- The country registry as status columns on `countries.tsv`.

## Ingest checklist (grows as phases land)

Nothing to ingest yet. When there is: which file here maps to which table in `build/source/`, the
schema changes `build/scripts/` needs, and the single feature commit against PTO-122 that carries it.
