# Rolling the planner to a new year

Written in chat 17 (11/12/2026) for PTO-044 from a reading of the scripts. Rewritten after the dry run of 11/30/2026, which
moved a scratch copy from 2027+2028 to 2028+2029 and built, loaded and checked it. This is the procedure that keeps the
project alive after a gap: the page shows a fixed window of years, and when that window ages the page is dead unless someone
can move it. Everything needed is in this repository, except the data named in "What needs the web".

**Status of this document.** Every step was run in the dry run unless it is marked **not run**. Examples use the dry run's
years: old base 2027, new base 2028, new last year 2029. The record of the run is `docs/reviews/rollover-dry-run.md`.

**2029 was added in chat 95 (12/21/2026) by steps 1 to 6**, from sources, not stand-ins. 2027 and 2028 kept every dated row
(6,646 and 6,599); 2029 has 6,585. The page now holds this year and two more, which is its limit (PTO-260). **The next move is on
01/01/2028: drop 2027 (steps 7 to 12) and add 2030 (steps 1 to 6).**

**security.txt (PTO-491) expires.** `build/static/.well-known/security.txt` carries `Expires`, set less than a year ahead (RFC 9116).
Each December, before it passes, move it a year on and deploy; it is not tied to the window.

**calendarr errs.** In 2029 it had Black Friday and Red Nose Day a week late. Compare each moved entry's weekday and week with the
years before; a wrong one is corrected by a `date` row in `curation.tsv`, not in the moves file.

**Scripts.** `tools/rollover/cal_moves.py` compares two calendarr pages and writes the moves file; it reproduces
`cal_moves_2028.tsv` row for row, and names on stderr what needs a hand (eleven renamed entries). `tools/rollover/add_2029.py` is the
record of how every 2029 row was made, by rule or from its source; copy it for the next year. `rebase_cal.py` (step 7) was a one-off
of the dry run and is not in the repository: PTO-253, at 2.0, waits on Lief's word.

## How the window works

- `build/source/settings.tsv`, key `years`, lists the years the page shows (`2027,2028` when this was written). Every build
  script and the page code read that list. No year is written into the logic of `build/page/script.js`: a two-year and a
  three-year window both rendered with no page error.
- The first year is the **base year**. Day numbers in the data block count from Jan 1 of the base year, and the big
  observance list (`cal_q1` to `cal_q4`) is the base year's list, by month-day.
- A dated row outside the window is harmless on the page: the page drops any day it has no cell for (measured: 621 such
  rows, no error, none listed or found by search). It is the **build** that stops on some of them (step 9).
- `bash build.sh`, run from `build/`, about 1.2 seconds, Python 3 only, rebuilds `work/data2.js` and `pto-planner.html`. It
  deletes and recreates `build/work/`, and it rewrites `source/events.tsv` (the id registry). `./build.sh` does not run:
  the file is not executable in git.
- **A failed build does not always look failed.** `build.sh` pipes the main step through `tail`, so the error is cut to its
  last line, and `events.tsv` is copied back to `source/` even then. After any failure run the step bare to read it:
  `cd build/work && python3 ../scripts/taxonomy.py > /dev/null`.

## Before the first rollover (one time)

Three faults stop a rollover as the repository stood on 11/30/2026. Fix them under their own rows first.

1. **The build stops on curation rows for the dropped year.** An `undate` row dated in a dropped year raises `KeyError`
   (`events.py`, `undate`); a row that names an event only the dropped year carried stops with `curation row N: no event`.
   The dry run deleted the first kind and made the build skip the second (two lines in `events.py`, in `rollover.patch`).
   Wanted: the build skips both kinds and prints them.
2. **The page test reads the live tables and is written on the 2027 calendar.** On rolled data it cannot run, and the
   pre-commit hook then refuses every commit that touches `build/source/`. With `PTO_DATA` pointed at a 2027-2028
   `data2.js` the 23 named cases pass against the rolled page code. Wanted: that data block kept beside the tests and read
   by default. Until then: `PTO_DATA=<a saved 2027-2028 data2.js> node tools/tests/page.js --named` by hand, and the commit
   cannot be made. **Not run:** the commit itself.
3. ~~A holiday's Day details link is keyed on its full id~~: since PTO-242 `linkOf` reads the id without its year, so
   `links.tsv` needs no row per year.

## What is tied to a year

| file in `build/source/` | what a rollover does | step |
|---|---|---|
| `settings.tsv` | `years`, `lead_in_date`, `lead_out_days` (`lead_in_name` carries no year since PTO-256) | 1, 8 |
| `bank_holidays.tsv` | rows for the new year, a lead-out row, the dropped year's rows out | 2, 9 |
| `cal_q1..4.tsv`, `cal_moves_<year>.tsv` | the list re-based to the new base year; the moves file renamed and re-based | 3, 7 |
| `months_years.tsv` | Advent's dates for the new year | 4 |
| `added.tsv`, `sports.tsv`, `sky.tsv` | rows for the new year; `sports` and `sky` rows of the dropped year out | 4, 9 |
| `mandated.tsv` | five rows for the new year; the dropped year's out | 4, 9 |
| `state_days_added.tsv`, `state_closings.tsv` | the new year's date on each `on` row | 5 |
| `world.json`, `regional.json`, `astro.json` | regenerated | 6 |
| `curation.tsv` | dated rows of the dropped year out; dated rows and year-named events of the new year in | 9, 10 |
| `sources.tsv` | the calendarr label names the base year | 11 |
| `links.tsv` | nothing: keyed by the id without its year (PTO-242) | - |
| `events.tsv` | nothing by hand: the build rewrites it, and marks the events that left `live no` (146 in the dry run) | - |

Alike every year, no edit: `un_days.txt`, `employer_days.tsv` and `packages.tsv` (the employer days and schedules, by rule),
`state_days.tsv`, and the classification tables (`names.tsv`, `rules.tsv`, `patterns.tsv`,
`first_names.txt`, `categories.tsv`, `dedup.tsv`, `drop.txt`, `countries.tsv`, `subdivisions.tsv`, `regions.tsv`,
`short_names.tsv`, `astro_names.tsv`). `months.tsv` also, with one catch: its Advent row is named for
2027's dates, and each year's own name comes from `months_years.tsv`.

Outside the tables: `build/page/template.html` carries one calendarr link per year (search `observances-20`).
`state_days.tsv` is kept by hand: `tools/state_merge.py`, which wrote it, was retired (PTO-248).

## What needs the web

Collect these before starting. Where the dry run used a computed stand-in, the stand-in is named; none of them is a source.

| for | what | source |
|---|---|---|
| `cal_moves_<new>.tsv` | every entry whose month-day in the new year differs from the base year; any entry listed on Feb 29 of a leap base year | calendarr.com observances pages of the two years, compared |
| `bank_holidays.tsv` | the new year's eleven holidays | Federal Reserve K.8 schedule (the rule in step 2 reproduced 2027 and 2028 exactly) |
| `added.tsv` | the lunar and other non-rule days (56 of 84 in the dry run) | the file's header |
| `sports.tsv` | each event's date; `projected` where there is none | each league or event's site |
| `sky.tsv` | meteor shower peaks, oppositions, US-visible eclipses | the file's header |
| `curation.tsv` | the new year's date for each event corrected by hand in earlier years (24 events in the dry run: the Jewish, Islamic, Baha'i and Hindu days, Preakness, Belmont, State Holiday) | each row's `decisions/` entry |
| `state_closings.tsv` `on` rows | North Carolina's and South Carolina's Christmas days | the page named in the file's header |
| `mandated.tsv` Teacher rows | three breaks | Lief |

## The procedure

Work in a scratch copy first. Build after each numbered group; the expected result is given.

**Add the new last year (the window is three years for steps 1 to 6).**

1. `settings.tsv`: `years` gains the new year (`2027,2028,2029`). `lead_out_days` = 6 minus the weekday of Dec 31 of the
   last year, Sunday 0 (2029: Monday, so 5; 2028: Sunday, so 6).
2. `bank_holidays.tsv`: the new year's rows, ids ending in the two-digit year (`mlk29`); the existing lead-out row (`ny29`)
   becomes that year's New Year's Day as it stands; add the next Jan 1 as the new lead-out row (`ny30`). A Sunday holiday
   gets an observed Monday row, `default` on (`vet29-o`); a Saturday holiday gets a Friday row, `default` off, and that row
   for a Saturday Jan 1 is dated Dec 31 of the year before. `bank_rows.py <year>` prints the rows. The base year's ids may
   be bare (`mlk`) or suffixed (`mlk28`): the page strips the digits.
3. `cal_moves_<new>.tsv`: columns `name`, `dates_<base>`, `dates_<new>` (`dates_2027`, `dates_2029`), from the calendarr
   comparison. The build stops with `FileNotFoundError` if the file is missing. A header-only file builds and leaves every
   movable day on its base-year month-day, silently: about 250 wrong days. `cal_moves.py` writes a stand-in from inferred
   rules and lists what it could not infer (30 lunar days of 281).
4. `months_years.tsv`: an Advent row for the new year (Advent Sunday is the fourth Sunday before Christmas; 2029: 12-02).
   `added.tsv`, `sports.tsv`, `sky.tsv`: the new year's rows. `mandated.tsv`: three Teacher rows and two Manufacturer rows
   (the Manufacturer rule is in the file's header).
5. Each `on` row of `state_days_added.tsv` and `state_closings.tsv`: add the new year's date. A state's closing that falls on another day than its event's own (a Saturday taken on Friday) needs its row in `state_days_added.tsv` too (PTO-707): the data pass names each one that is missing. The `wording` column of the
   first gives the rule; `on_rows.py` computes it and checks the rule against the dates already there. Even-year rows
   (Return Day, Susan B. Anthony Day) get none in an odd year. Lithuanian Day (CT) has no rule on file.
6. Run in chat 95; the earlier years came out identical. Regenerate the three JSON files in a copy of
   `build/source/` and copy them back; `years` must be set first:
   ```
   npm i date-holidays@3.38.0
   NODE_PATH=<npm dir>/node_modules node ../scripts/gen.js        # -> world.json
   NODE_PATH=<npm dir>/node_modules node ../scripts/regional.js   # -> regional.json
   pip install ephem==4.2.1
   python3 ../scripts/astro.py                                    # -> astro.json; give sky.tsv its utc times (PTO-703)
   ```
   Without this the new year has no abroad holidays, no moon phases and no seasons.

   Build. Expected: it passes, and the new year has about as many dated rows as the year before
   (`cut -f3 build/work/final_dates.tsv | sort | uniq -c`). Keep `final_dates.tsv` for step 13.

**Drop the first year.**

7. Re-base the calendarr list: `rebase_cal.py source <old base> <new base> <new last>`. It rewrites `cal_q1..4.tsv` with
   every entry on its new-base month-day (the old list with `cal_moves_<new base>.tsv` applied; federal rows, marked `!`,
   are not moved) and rewrites `cal_moves_<new last>.tsv` with columns `dates_<new base>`, `dates_<new last>`. Then delete
   `cal_moves_<new base>.tsv`. A leap base year puts entries on Feb 29; each needs a row in the moves file or it has no
   date in a common year.
8. `settings.tsv`: `years` loses the first year (`2028,2029`); `lead_in_date` is Dec 31 before the new base year
   (`2027-12-31`); `lead_in_name` stays `New Year's Eve` (no year since PTO-256).
9. Remove the dropped year's rows: `bank_holidays.tsv` (keep a row dated Dec 31 of the dropped year that is the observed
   row of the new base year's New Year's Day, `ny28-o`), `sports.tsv`, `sky.tsv`, `months_years.tsv`; `mandated.tsv` rows
   that lie wholly in the dropped year (keep a break that runs into the new base year); the `date` and `undate` rows of
   `curation.tsv` dated in the dropped year (25 in the dry run), with the reason in `decisions/`; and, until step 6 can be
   run, the dropped year's rows of the three JSON files. `added.tsv` rows of the dropped year may stay: they are not shown.
10. `curation.tsv`, for the new year: a `date` or `undate` row for each event corrected by hand in earlier years, and the
    tier and list rows of each event whose name carries a year or an edition (the new Super Bowl). Rows that name an event
    of the dropped year stay in the file; with the fix of "Before the first rollover" the build skips them (23 in the dry
    run). **Not run:** the new rows were not written in the dry run.
11. `sources.tsv`: the calendarr label names
    the new base year.
12. `template.html`: the calendarr links name the two page years.

    Build twice. Expected: both pass with the same sha256.

## Verify

13. The re-base is exact, or it is wrong: compare `build/work/final_dates.tsv` with the one kept at step 6 and with one
    built from the commit before the rollover. The rows of each year still on the page must be identical (dry run: 6,631
    of 6,631 for 2028 against the old page; 6,137 of 6,137 for 2029 against the three-year build).
14. `sh tools/tests/run` (a shell script, not Python): engine and Auto-plan pass. They run on a hand-built 2027 calendar
    of their own and prove the engine was not disturbed, nothing about the new year. The page test: see "Before the first
    rollover", item 2.
15. On the built page, for the new year. The dry run's `verify.js` does these in headless Chrome:
    - 24 months; Jan 1 of each year under the right weekday; February's length; the lead-in day; the last week filled.
    - Employer Holidays: the eleven holidays and their observed rows on the right dates, against a list worked out apart
      from the tables.
    - Easter, Good Friday, Mardi Gras, Mother's Day, Thanksgiving, each against its rule worked out apart from the tables.
      One lunar day (Passover) against an almanac: **not run**, the dry run had no harvested lunar dates.
    - The year pills, the header boxes, the PTO Inputs ledger and a reminder's Recurring pill name the new years.
    - Auto-plan places days in both years. A break clicked across the year end is one break, charged to each year.
    - A holiday of each year has its link in Day details.
    - No text of the dropped year on screen but the lead-in day. When Jan 1 of the base year is a Saturday the first card
      carries `lead_in_name`, with no year since PTO-256 ("New Year's + New Year's Eve Break").
    - Known: an event that is On Planner, on a day off in one year and a workday in the other, reads "On Planner" with no
      PTO day (Christmas Eve and New Year's Eve in 2028+2029). A rule for Lief, not a rollover fault.
    - Which events the last year has lost: every event with a date in the first year and none in the last
      (`final_dates.tsv`). 449 in the dry run, all of them data not yet harvested or generated.
16. **Not run.** Then follow `README.md`: a row first (`pto new`: "Roll the window to <years>"), commit, publish
    (`tools/publish-prep`, skill `pto-publish`), ledger line (`pto tag`), push.

## Saved plans

Kept by calendar date since v2.0.52 (PTO-254), under a key with no year in it: the page reads them whatever years it holds, drops
the days of a year that has gone, and says so once (`docs/pto-rules.md`, Y5; case Y3 of the page test). Nothing to do at a rollover.

## If the rollover is late

Nothing breaks on Jan 1. Past days are simply past, and the page keeps working inside its window. The page becomes useless
only when the last year in `years` has gone by. Steps 1 to 6 can be done at any time during the last year: a three-year
window builds and renders, its header taller by one row of boxes; nobody has reviewed that layout.

## Things that can go stale without anyone noticing

- **A year with no rows in a dated table**: the build prints a WARNING line for each (PTO-259). A few missing rows still make no
  noise; step 13 and the last check of step 15 are the guards.
- **date-holidays** and **ephem** versions are pinned. A newer date-holidays may carry corrected holidays for the new
  year; changing the pin also changes earlier years, so compare the output.
- **calendarr.com** is read by hand, has no guarantee of staying online, and lists Jewish holidays on eve dates, which is
  why `curation.tsv` carries a corrected date for each of them, each year.
- **Projected sports dates** in `sports.tsv` should be re-checked against official dates.
- **State days read from one year's proclamation** (`state_days.tsv`, 281 rows cite a 2026 proclamation) are assumed to
  recur.
- **Data provenance**: `docs/public-release.md` records that the calendarr layer's terms were to be checked before the
  repository is made public.
