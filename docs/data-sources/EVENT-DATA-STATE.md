# EVENT DATA STATE - 0.7 event data (PTO-122, PTO-123)

The parallel data thread ended at the close of chat 25 (11/21/2026): Lief merged it into the main
thread, which opens 0.7 in chat 33. The root `STATE.md` is now the only state file. This page is the
hand-off: what the data thread found, what is waiting on Lief, and what 0.7 inherits. Keep it as the
reference for PTO-122 and PTO-123; update it when a phase lands.

For the main thread to do, since the data thread did not own these files: retire "Two threads" in
`README.md` and the pointer line in `STATE.md`. `docs/data-sources/`, `decisions/PTO-122.md` and
`decisions/PTO-123.md` now belong to the main thread like everything else.

## Rules that carry over

- Names and dates only are taken from any source. No descriptions are copied. Aggregators are
  finding aids and link targets, never the attesting source.
- Recommendations are evaluated before work starts: propose first and build on Lief's word.
- Unattended fetching (Lief, chat 25): fetch only URLs returned by a search, linked from a fetched page, or
  pasted by Lief. If a fetch is denied, prompts or times out, record the entry as unread and carry on.

## Where things stand

| phase | what | status |
|---|---|---|
| 0 | count entries per source | Done. Figures in `decisions/PTO-122.md` |
| 0.5 | scout about 100 sites | Done. `site-registry.tsv`, 351 rows |
| 1 | license and terms audit | Open. Lief reopened the second pass in chat 25 and has not closed it. 319 rows read, 32 not. Origin test run |
| 2 | schema, tier rubric, 50-row pilot on calendarr entries | Held until Lief closes phase 1 |
| 3 | bulk sourcing, default-visible days first | Not started |
| 4 | country registry (PTO-123), US first | Not started |
| 5 | category review (PTO-017, PTO-018) on the cleaned set | Not started |
| 6 | display strategy (PTO-006) | Not started |

Nothing from this work has entered `build/`. The page still ships the calendarr list as it was.

## What the thread found

- Size of the job: 8,726 of 10,015 rows came from calendarr, which cites no source for any day.
  `build/source/cal_q*.tsv` holds 4,484 distinct names (4,361 after the page's dedup); 317 carry a marker.
- Licenses are not the obstacle (`reuse-assessment.md`). Attestation is: most entries have no source yet.
- Origin test, chat 25 (`origin-test/README.md`): of 150 random calendarr names, none traced to calendarr.
  Government act 21, non-profit 26, individual 17, brand 16, traditional 10, registry 6, unknown 54.
  14 (9%) carry a rights claim or paid registration. Best evidence: primary 40, independent reference 32,
  aggregator pages only 42, none 25, unread 11.
- Wellcat screen: 76 of its 85 claimed days are in the list (`origin-test/wellcat-screen.tsv`).
- Several unknown-origin names look like aggregator filler, relabels or garbled copies of real days.

## Waiting on Lief

1. Close phase 1, or say what else it needs.
2. Run the origin search over the whole list? About 90 agent batches of 50 for 4,484 names; the 317
   marked names first would be about 7. Model: the test agents inherited the session model; Lief finds
   that overweight. Proposed: Sonnet, or Haiku after one 50-name trial compared with `origin-test/results.tsv`.
3. Unknown-origin days: ship flagged as unattested, hold, or drop the ones that look invented.
4. Claimed-rights days: exclude, or ask permission. Wellcat is the clear case and gives a contact address.
5. The per-entry fields and tiers below, still proposed.
6. License for the project's own data file; whether a donation button makes the page commercial for the
   non-commercial sources. Both are set out in `reuse-assessment.md`.

## Still to do

- Claimed-rights screen beyond Wellcat: the founded-day lists of National Day Calendar, National Today and
  National Day Archives. nationaldaycalendar.com refused every fetch in chat 25 (7 of 7), so Lief opening
  the page and pasting its text is the likely way in.
- `origin-test/results.tsv` is agent output, checked only in total. Spot-check before relying on a row.
- Known data defect, from the main thread: Yom Kippur 2027 sits on Oct 10 in the data; the day is Oct 11.
- Main-thread gap 6 in `STATE.md`: data items pinned in chats but never added to the tables.

## How fetching works

A URL returned by a search, linked from a fetched page, or pasted into the chat by Lief fetches without
his approval, mostly; a URL read out of a repo file prompts and times out if he is away. So work
search-led. Chat 25 ran 152 searches and about 140 fetches unattended: 11 failed (2 denied, 9 site
errors), none waited. Search returns titles and links only, so nearly every name needs a fetch; a batch
of 50 takes about five minutes and about 166,000 tokens. A `settings.json` on Lief's computer or in the
repo does not change this: cloud sessions in a project read neither for permission rules.
Agents share one search allowance per turn; three agents at about 50 searches each ran without running out.

## Files in this folder

- `site-registry.tsv` - every site, dataset and official body looked at, with its terms. `verified`
  Y means the page was fetched and read; N is a lead only.
- `README.md` - column meanings and caveats for the registry.
- `reuse-assessment.md` - what the licenses and the origin test allow for a non-commercial public page.
- `origin-test/` - the 150-name sample, its results, the Wellcat list and screen, and the 4,484 names.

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

- Per-entry fields: found_via, attested_by, read_more, license, origin, tier, verified date; from the
  origin test, add rights_claim (none seen, copyright claimed, trademark, paid registry).
- Tiers: A government or IGO act; B founding organization; C Wikipedia or Wikidata; D aggregator
  only; E unattested. D and E are the review queue.
- Origin values, as used in the test: mandate, institution, brand, individual, registry, traditional, unknown.
- Wikidata (CC0) as the ID spine for dedup and for English labels on foreign holidays.
- The country registry as status columns on `countries.tsv`.

## Ingest checklist for the 0.7 session (grows as phases land)

Nothing to ingest yet. When there is: which file here maps to which table in `build/source/`, the
schema changes `build/scripts/` needs, and the single feature commit against PTO-122 that carries it.
PTO-139 (Company Holiday, Important Holiday or Event) adds a per-entry attribute to the same tables, so
design the two together.
