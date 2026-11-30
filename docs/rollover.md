# Rolling the planner to a new year

Written in chat 17 (11/12/2026) for PTO-044. This is the procedure that keeps the project alive
after a gap: the page shows a fixed window of years, and when that window ages the page is dead
unless someone can move it. Everything needed is in this repository.

**Status of this document.** The steps were derived by reading `build/scripts/` and
`build/source/`. Adding 2028 to a 2027 page was done once (chat 6, 11/07/2026). Dropping the first
year (section B) has **never been performed**; its steps are marked UNTESTED where the scripts do
not make the outcome certain. Correct this file the first time a rollover is actually run.

## How the window works

- `build/source/settings.tsv`, key `years`, lists the years the page shows (today `2027,2028`).
  Every build script and the page code read that list; no year is written into `build/page/script.js`.
- The first year in the list is the **base year**. Day numbers in the data block count from Jan 1
  of the base year, and the big observance list (`cal_q1` to `cal_q4`) is the base year's list.
- `./build.sh` (run from `build/`, Python 3 only, about a second) rebuilds `work/data2.js` and
  `pto-planner.html` from the tables. It deletes and recreates `build/work/`.

## What is tied to a year

| file in `build/source/` | what a new year needs | where the facts come from |
|---|---|---|
| `settings.tsv` | `years`; `lead_in_date` and `lead_in_name` (the one view-only day before the first year); `lead_out_days` (fills the last week) | - |
| `bank_holidays.tsv` | eleven Federal Reserve holidays for the year, their observed rows, and the following Jan 1 as a view-only lead-out row. ids end in the two-digit year (`vet28`, `vet28-o`, `ny29`) | Federal Reserve K.8 holiday schedule |
| `cal_moves_<year>.tsv` | observances whose month-day differs from the base year. Columns: `name`, `dates_<base year>`, `dates_<year>` | calendarr.com observances page for that year, compared with the base year's page |
| `months_years.tsv` | month-long observances whose dates move (today only Advent) | the observance's own rule |
| `added.tsv` | hand-added days for the year (religious and cultural dates the sources lack) | file header names the sources used |
| `sports.tsv` | major sporting events; mark `projected` where no official date exists | each league or event's site |
| `sky.tsv` | meteor showers and US-visible eclipses | file header names the sources used |
| `world.json`, `regional.json`, `astro.json` | generated, not typed: see "Generated files" | scripts |
| `mandated.tsv` | the breaks the Teacher and Manufacturer pills fill in, one row per break per year (PTO-012). Teacher breaks run Monday to Friday | Lief, chat 26; no outside source |

Alike every year, no edit: `months.tsv`, `un_days.txt`, and all classification tables
(`names.tsv`, `rules.tsv`, `patterns.tsv`, `first_names.txt`, `categories.tsv`, `icons.tsv`,
`links.tsv`, `dedup.tsv`, `drop.txt`, `countries.tsv`, `subdivisions.tsv`, `sources.tsv`,
`astro_names.tsv`).

Also year-tied, outside the tables:
- `build/page/template.html` carries two links to calendarr's observances pages, one per year
  (search for `observances-20`). Edit them by hand.
- `build/page/script.js` computes three employer holidays (`EXTRA_DEF`) and the package day-sets
  (`PKGS`) from rules, for every year in the window. No edit, but check them on the built page.

## Generated files

Run these inside a **copy** of `build/source/` and copy the three results back. They need the
network for the two packages; the versions are pinned because the output changes between versions.

```
npm i date-holidays@3.38.0
NODE_PATH=<npm dir>/node_modules node ../scripts/gen.js        # -> world.json
NODE_PATH=<npm dir>/node_modules node ../scripts/regional.js   # -> regional.json
pip install ephem                                              # 4.2.1 was used
python3 ../scripts/astro.py                                    # -> astro.json
```

All three read `years` from `settings.tsv`, so set `years` first.

## A. Add a year to the end (2027,2028 -> 2027,2028,2029)

The lower-risk move: the base year does not change.

1. `settings.tsv`: `years` becomes `2027,2028,2029`. Check `lead_out_days` still fills the last
   week of the final December.
2. `bank_holidays.tsv`: add the 2029 rows and `ny30`. The existing `ny29` row stops being a
   lead-out row and becomes a real holiday; check its `default` column matches the other Jan 1 rows.
3. Create `cal_moves_2029.tsv` with columns `name`, `dates_2027`, `dates_2029`.
4. `months_years.tsv`, `added.tsv`, `sports.tsv`, `sky.tsv`: add 2029 rows. The 2029 inauguration
   rows are already in `added.tsv`.
5. Regenerate `world.json`, `regional.json`, `astro.json`.
6. `template.html`: add the 2029 calendarr link.
7. Build and verify (below).
8. UNTESTED: the page has only ever shown two years. The page code builds its month grid from the
   year list, so three should render, but the layout, the per-year tallies and saved scenarios
   have not been seen with three. Look before publishing.

## B. Drop the first year (2027,2028 -> 2028,2029)   UNTESTED

The base year changes, so the base observance list has to change with it.

1. Do everything in A for the new last year first, and get a clean build.
2. Re-base the observance list: `cal_q1` to `cal_q4` must become the 2028 list. That is the 2027
   list with `cal_moves_2028.tsv` applied (the k-th 2027 date of a named entry becomes the k-th
   2028 date). Write a one-off script for this; do not edit 4,489 entries by hand. 2028 is a leap
   year and the 2027 list has no Feb 29, so add any Feb 29 entries from calendarr's 2028 page.
3. Re-base the moves: `cal_moves_2029.tsv` needs columns `name`, `dates_2028`, `dates_2029`,
   listing entries whose 2029 date differs from 2028. Delete `cal_moves_2028.tsv`; the build would
   otherwise never read it, and it describes a year that is now the base.
4. `settings.tsv`: `years` becomes `2028,2029`; `lead_in_date` `2027-12-31`; `lead_in_name`
   `New Year's Eve 2027`.
5. Remove the 2027 rows from `bank_holidays.tsv`. A row before the base year gets a negative day
   number and the page's handling of that is not known. Rows for dropped years in `added.tsv` are
   inert; `sports.tsv`, `sky.tsv` and `months_years.tsv` rows for the dropped year should be removed
   for the same reason as the bank rows.
6. Regenerate the three JSON files, remove the 2027 calendarr link in `template.html`, build, verify.
7. Saved scenarios in a user's browser carry the year list they were saved under. The page code is
   written so that "a later year window starts clean instead of misreading" the old data; confirm
   that on a browser holding a scenario saved under the old window.

## Build and verify

1. Work in a scratch copy of `build/` first. From it: `./build.sh`. The last line printed is the
   taxonomy summary; an unclassified new name stops the build with the name, and the fix is a row
   in `names.tsv` or `rules.tsv`.
2. `python3 tools/tests/run` must pass. It tests the suggestion engine against a fixed hand-built
   2027 calendar of its own, so it does **not** prove the new year's data; it proves the engine was
   not disturbed.
3. Open `pto-planner.html` and check by eye, for the new year: each of the eleven holidays on the
   right date with the right observed day; Thanksgiving, Easter and one movable observance; the
   last week of the final December and the lead-in day; PTO Maxxer cards around one Monday holiday
   and around Veterans Day; a full moon date against any almanac.
4. Then follow `README.md`: commit under a row (`pto new` first: "Roll the window to <years>"),
   publish, tag, push.

## If the rollover is late

Nothing breaks on Jan 1. Past days are simply past, and the page keeps working inside its window.
The page becomes useless only when the last year in `years` has gone by. Section A can be done at
any time during the last year.

## Things that can go stale without anyone noticing

- **date-holidays** and **ephem** versions are pinned. A newer date-holidays may carry corrected
  holidays for the new year; changing the pin also changes earlier years, so compare the output.
- **calendarr.com** is scraped by hand, has no guarantee of staying online, and lists Jewish
  holidays on eve dates. If it is gone, section A still works for the fixed-date majority: an empty
  `cal_moves_<year>.tsv` (header only) keeps every entry on its base-year month-day, and only the
  movable observances (about 281 of 4,489 for 2028) will be wrong.
- **Projected sports dates** in `sports.tsv` should be re-checked against official dates.
- **Data provenance**: `docs/public-release.md` records that the calendarr layer's terms were to be
  checked before the repository is made public. That is still open; the repository is private.
- An `on` row of `build/source/state_days_added.tsv` carries its dates: add the new year's date to each (PTO-219, chat 53).
