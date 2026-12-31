<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Data tables (`build/source/`)
- **Per year:** `bank_holidays.tsv`, `added.tsv`, `sports.tsv`, `sky.tsv`; `months_years.tsv`;
  `cal_moves_<year>.tsv`.
- **calendarr:** `cal_q1–4.tsv` = 2027 list. 2028 = the same 4,489 entries with 281 moved per
  `cal_moves_2028.tsv`.
- **Every year alike:** `months.tsv`, `un_days.txt`. Generated per year: `world.json`, `regional.json`
  (date-holidays 3.38.0), `astro.json` (ephem 4.2.1).
- `dedup.tsv`, `drop.txt`, `icons.tsv`, `links.tsv`, `categories.tsv`, `settings.tsv`
  (`years`, `lead_out_days`, `supermoon_pct`, `default_bridge`, `default_grant`, `default_use_by`), `sources.tsv`.
- **Classification:** `names.tsv`, `rules.tsv`, `patterns.tsv`, `first_names.txt`. A names.tsv path of
  `-` drops that exact name from every year.
- **added.tsv rows outside the displayed window are inert** — used for the 2029 inauguration rows.
- Caveats: calendarr lists Jewish holidays on eve dates and some odd names; date-holidays regional data
  is incomplete.

**Note (still open): `build/source/sports.tsv` is in the project's doc index but was not among the 40
paths chat 6's procedure named, and no chat since has fetched it. Confirm before any `./build.sh`.**

## Event structure (PTO-155, v0.7.b, chat 34)
- `events.tsv`: one row per event as the sources give it, with a permanent id. Written by the build (`scripts/events.py`);
  it appends and never renumbers. Never edited by hand. `key` (top category, country, name) is what a re-import matches on.
- `curation.tsv`: Lief's decisions as rows (merge, move, rescope, rename, drop, tag, date), applied in order after the sources
  are read. The only place an event is changed by hand. Its header says how each action reads.
- Place tags and dates are computed each build. After curation the build writes all three tables for reading to
  `build/work/final_events.tsv`, `final_places.tsv`, `final_dates.tsv` (not tracked).
- State and provincial rows fold by name inside a country: one event, a tag per state (`day_off` yes or optional, an
  optional city), and a place on a date only where states differ. Abroad rows stay one event per country until that review.
- `subdivisions.tsv` names the places; `short_names.tsv` holds the break-title short forms (was `DROP_TAIL`).
- Page data: `PATHS`, `PLACES`, `EVT` (one row per event), `DT` (one row per date); `EV` is gone.

### Since v0.7.d (chat 34): the event is the anchor
- An event record carries: one home `category`, other `lists` (curation `list` rows, plus the list of its tier), `tier` (1 shown by
  default, 2 notable, 3 the rest; replaces the popular flag), `type` (a topic class that gates nothing: observance, religious, novelty,
  sport, month, sky), and its place tags. `scope` is computed from the tags and never stored: a `US` tag is national (curation
  `rescope national` adds it), only states is state, another country is abroad, no tag is general.
- Legal standing lives on the place tag (`day_off`), not on the event: Good Friday is national and a day off in nine states.
- `settings.tsv` holds `home_country`, `national_tops`, `place_lists`, `tier_list_1`, `tier_list_2`, `count_buckets`.
- Federal holidays are still `bank_holidays.tsv` and not events; they join the structure at PTO-139.
- **Tiers since v0.7.g (PTO-163, Lief, chat 35).** 0 federal holidays (the US Holidays row; `bank_holidays.tsv`, not events until PTO-139,
  so no curation row may set it; the page gives a federal entry `tier: 0`). 1 known nationally, most households take part. 2 known
  nationally, many take part by choice. 3 known nationally, some take part (a region, community or workplace) or the day is only
  noted. 4 not widely known: the default (`tier_default`). Rules, in order: would most US adults know the name without explanation
  (no: 4); observed mainly by a region, community or workplace, or only noted (yes: 3); do most households take part (yes: 1, else 2).
  Tiers 1 to 3 are all listed in Popular days (`tier_list_1..3`). This replaces "1 shown by default, 2 notable, 3 the rest" above.
- **Marks since v0.7.i (PTO-163).** An event may carry the mark `solemn` (curation `mark`): a day of remembrance or mourning. It says
  nothing of the tier, which measures taking part. `final_events.tsv` has a `marks` column; the page shows a ribbon icon after the name (v0.7.j; a chip at v0.7.i).
- **Titles since v0.7.k.** Paths in the source tables keep '&'; the page shows 'and' (respelled once, in `taxonomy.py`). Write rows with '&'.
- v0.7.e: `tier_from_N` in `settings.tsv` says which source category is read as tier N; `tier_list_1` and `tier_list_2` are both
  Popular days. `bank_holidays.tsv` has an `aliases` column.

- **Tiers renumbered at v0.7.n (PTO-172, Lief, chat 36).** 1 Official / Employer (federal holidays), 2 Major, 3 Important, 4 Common, 5 All others (the default). Every tier number above this line is the old numbering, one lower. Names: `tier_name_N` in `settings.tsv`.
- **PTO-633 (12/30/2026): the page reads tier 2 as a default Reminder, and tier 3 as Off but well known (Popular Calendar Days, and the name a right-click Reminder takes).** To add or drop a default Reminder, add a curation `tier` row.
- **Tiers (PTO-172, Lief, chat 37).** Four states: 1 Official, 2 Major, 3 On calendar, 4 Off; every behavior is tabled in `docs/pto-rules.md`. `tier_from_N` and curation `tier` rows use these numbers (rows written before chat 37 were renumbered: 4 became 3, 5 became 4). `no_major_tops` and `major_max` in `settings.tsv` are the promotion limits. `regions.tsv` (PTO-176) folds sport subcategories into More sports for the US. There is no Common category: Popular Calendar Days is built by the page from the events that load On or Major.
