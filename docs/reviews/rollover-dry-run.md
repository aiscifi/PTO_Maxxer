# Rollover dry run: 2027+2028 to 2028+2029

Run 11/30/2026 on a scratch copy (`/home/claude/rollover_scratch`, remote removed) of `aiscifi/PTO_Maxxer` at `614cb9c`.
Nothing was committed, pushed or published. The real clone was not touched (`git status` clean, HEAD unchanged, checked at the end).
Every figure below is from a command run in this session; anything else is marked unverified.

## 1. Summary

**End to end: no.** A rolled page (2028+2029) builds, loads with no page error and passes every check in section 6, but only
after two changes the procedure does not contain, and it cannot be committed as the repository stands.

Blockers, in the order met:

1. **The build stops** on `curation.tsv` rows that name the dropped year (`KeyError: -328` on an `undate` row), then on rows
   that name events only the dropped year carried (`curation row 37: no event E04067`). RO-01, RO-02.
2. **The commit would be refused.** The page test reads the live tables and every named case is written on the 2027
   calendar; on rolled data the run aborts (`page test: could not run`), `tools/tests/run` exits 1, and the pre-commit hook
   runs it for any change under `build/source/`. RO-03.
3. **2029 data is not there.** The three generated files need two network packages (install was denied in this session, so the
   step was not run), and calendarr, sports, sky, added, and curation rows for 2029 need the web. 2029 carries 6,137 dated
   rows against 6,631 for 2028. Section 8.
4. **Every saved scenario is abandoned** on the first load of the rolled page, the 2028 days included. No crash. RO-04.

What worked without change: the page code. No year is written into `script.js` logic; 24 months, weekdays, leap day, holidays,
year pills, header boxes, ledgers, Auto-plan and the cross-year break all follow `years`.

## 2. Baseline (before any change)

| check | result |
|---|---|
| `./build.sh` | `Permission denied`: the file is mode 100644 in git. `bash build.sh` works |
| build time | 1.1 s (two runs: 1.135 s, 1.088 s) |
| output | `pto-planner.html` 844,891 bytes; data block 509,112 chars, 6,623 events, 13,315 dated rows |
| determinism | two builds, same sha256 (`a8a473d6...`); `git status` clean after the build except the untracked page |
| `sh tools/tests/run` | engine 22 pass, Auto-plan 19 pass (0.1 s) |
| `node tools/tests/page.js --named` | 23 named cases pass, 19 s |
| dated rows by year | 2027 6,680; 2028 6,631; 2029 2; 2030 2 |

## 3. Year inventory

"In doc" = `docs/rollover.md` names it. Type: data (table), page, build, test, doc, tool.

| file | line | what | in doc | type |
|---|---|---|---|---|
| `build/source/settings.tsv` | 4-7 | `years`, `lead_in_date`, `lead_in_name` (carries a year), `lead_out_days` | yes | data |
| `build/source/bank_holidays.tsv` | 7-34 | one row per holiday per year; base-year ids bare (`ny`), later years suffixed (`ny28`); `ny28-o` is dated 2027-12-31; `ny29` is the lead-out row | yes, but says every id ends in the year | data |
| `build/source/cal_q1..4.tsv` | all | the base year's calendarr list, by month-day | yes | data |
| `build/source/cal_moves_2028.tsv` | file name, header `dates_2027`/`dates_2028` | moves against the base year; file name and both column names carry years | yes | data |
| `build/source/months_years.tsv` | 3 | Advent's dates for 2028 | yes | data |
| `build/source/months.tsv` | Advent row | the name `Advent (Nov 28 – Dec 24)` is 2027's dates; listed as "alike every year" | no | data |
| `build/source/added.tsv` | 84 rows 2027, 80 rows 2028, 2 rows 2029 | hand-added dated rows | yes | data |
| `build/source/sports.tsv` | 155 rows 2027, 104 rows 2028, 2 rows 2030 | dated rows; many names carry a year, an edition or a city | yes | data |
| `build/source/sky.tsv` | 13 rows 2027, 14 rows 2028 | dated rows | yes | data |
| `build/source/world.json`, `regional.json`, `astro.json` | whole file | generated per year (249+240, 132+135, 53+54 rows) | yes | data |
| `build/source/mandated.tsv` | 7-16 | one row per break per year; `manu Winter shutdown 2027-12-27..2028-01-02` crosses the year | table yes, steps no | data |
| `build/source/curation.tsv` | 37 `date` and 27 `undate` rows | dated decisions, 25 of them for 2027; plus rows that name year-only events (Super Bowl LXI) | **no** | data |
| `build/source/state_days_added.tsv` | 13 `on` rows | dates written out per year | last bullet only | data |
| `build/source/state_closings.tsv` | 22, 110, 111, 148, 149 | five `on` rows | **no** (STATE.md gap 3 does) | data |
| `build/source/state_days.tsv` | 281 rows | `Governor's proclamation, 2026` as the cite of a `date` rule: assumed yearly | no | data |
| `build/source/icons.tsv` | 25 | `exact  New Year's Eve 2026  popper`: the lead-in day's icon is keyed on `lead_in_name` | **no** | data |
| `build/source/links.tsv` | 4-16 | keys are full holiday ids: the eleven 2027 ids and `ny28` | **no** | data |
| `build/source/sources.tsv` | 3 | label `calendarr.com 2027 list` | **no** | data |
| `build/source/events.tsv` | whole file | the id registry; the build rewrites it and flips `live` | **no** | data (build-written) |
| `build/work/data2.js` | whole file | tracked build product; changes with every table | no | build |
| `build/scripts/build.py` | 54 | `'dates_2027'.replace('2027', str(YEARS[0]))`: reads the column of the base year | yes (as behavior) | build |
| `build/scripts/taxonomy.py` | 24-25 | day numbers count from Jan 1 of `YEARS[0]` | yes | build |
| `build/scripts/events.py` | 117 | `undate` pops a day number that must exist | **no** | build |
| `build/scripts/astro.py`, `gen.js`, `regional.js` | - | read `years`; no literal | yes | build |
| `build/page/template.html` | 1001 | two calendarr links, one per year | yes | page |
| `build/page/template.html` | 87 | `.mgrp` header group per year; three years stack in three rows | A8, as untested | page |
| `build/page/template.html` | 314, 373, 378 | comments naming 2027 / 2028 pills; shipped in the page | no | page |
| `build/page/script.js` | 7-10, 16 | `YEARS`, `YEAR`, `YLAST`, `D0`, `NDAYS`, `MONTHS`: all from `META.years` | yes | page |
| `build/page/script.js` | 52-58 | employer days get the id `<key><year>`; `baseId` strips trailing digits | partly (names `EXTRA_DEF`, `PKGS`, both now tables) | page |
| `build/page/script.js` | 93 | `linkOf` looks a holiday's link up by its full id, not `baseId` | **no** | page |
| `build/page/script.js` | 155 | `at(i)` returns a throwaway list for a day outside the window | no | page |
| `build/page/script.js` | 189-190 | lead-in and lead-out entries | yes | page |
| `build/page/script.js` | 218 | `mandIdx` accepts `YEAR - 1` to `YLAST + 1` | no | page |
| `build/page/script.js` | 685-689, 960-966 | year pills and reminder modes built from `YEARS` | yes | page |
| `build/page/script.js` | 354-452 | ids `mg<year>`, `used<year>`, `pin-y<year>`, `pin-rate<year>` | no | page |
| `build/page/script.js` | 2195, 2202, 2287 | `SCN_KEY = "pto-planner.scenarios.v1." + YEARS.join("-")`; the stored object carries `years` | B7 | page |
| `build/page/script.js` | 47, 908, 954-955 | comments naming 2027 / 2028; shipped in the page | no | page |
| `tools/tests/fixtures.json` | 5-13 | the engine test's own 2027 calendar | yes | test |
| `tools/tests/autoplan.js` | 33-37 | synthetic two-year budgets, no dates | no | test |
| `tools/tests/page.js` | 18 literal dates, `PRE` (line 19), `S.bal[2027]`, `YF.sug = new Set([2027])` | every named case is on the 2027 calendar, read from live `build/source` | **no** | test |
| `tools/tests/page-lib.js` | 3, 36 | clock frozen at 11/26/2026 "so every day of 2027 and 2028 stays in the future" | **no** | test |
| `tools/state_merge.py` | 26, 37 | `YEARS = (2027, 2028)`; a 2027 date test | no | tool |
| `tools/sample_workbook.py` | 13, 28, 137, 173, 223, 263 | 2027 / 2028 columns | no | tool |
| `docs/pto-rules.md` | 193, 200, 218, 228 | section 8 cases are stated on 2027 | no | doc |
| `docs/what-it-is.md`, `layout.md`, `build.md`, `data-tables.md`, `page-notes.md` | several | describe the 2027-2028 window | no | doc |
| `mockups/*.html` | 5 files | 2027 sample dates | no | doc |

Year-pair assumptions looked for and not found in page logic: the three-year build of section A rendered 36 months, three
pill sets and three header groups with no page error (`shot-A-three-years.png`).

`docs/data-tables.md`, where it is wrong today: its per-year list omits `mandated.tsv`, `curation.tsv`,
`state_days_added.tsv` and `state_closings.tsv`; "4,489 entries" (the four files hold 4,486 by the build's own split); its
`settings.tsv` key list omits `lead_in_*`, `auto_*`, `tier_*`, `home_country*`; it names `tier_list_N` keys that
`settings.tsv` no longer has; the `sports.tsv` "confirm before any build" note is stale; three tier schemes are stacked, the
last one current. Its "added.tsv rows outside the window are inert" is right (measured, section 6).
`docs/rollover.md` and `docs/data-debt.md` disagree on `EXTRA_DEF` / `PKGS`: they are `employer_days.tsv` and `packages.tsv`
since v0.7.n, not page code.

## 4. Step log

| # | instruction as written | what was done | result |
|---|---|---|---|
| A1 | `years` becomes `2027,2028,2029`; check `lead_out_days` | set; Dec 31, 2029 is a Monday, so `lead_out_days` 6 became 5 (6 minus the weekday of Dec 31, Sunday 0) | worked; the doc gives no formula |
| A2 | add the 2029 rows and `ny30` | rows computed by rule (`scripts/bank_rows.py`); the rule reproduces the 2027 and 2028 rows exactly | worked; computed, not read from the Fed K.8 page |
| A3 | create `cal_moves_2029.tsv` | **needs the web.** Placeholder computed (`scripts/cal_moves.py`): of 281 moved dates, 242 projected by an inferred rule, 9 ambiguous, 30 unresolved (lunar) and left on the 2028 month-day | placeholder; `cal_moves_2029_to_harvest.tsv` lists the 39 |
| A4 | 2029 rows in `months_years`, `added`, `sports`, `sky` | Advent 12/02 by rule. `added.tsv`: 28 rows projected and marked PLACEHOLDER, 56 not. `sports.tsv`, `sky.tsv`: none added (a projected row would carry a 2028 source and status) | placeholders; three `*_to_harvest.tsv` lists |
| A4+ | (not in the doc) `mandated.tsv` | 5 rows for 2029: Manufacturer by the rule in the header, Teacher by the pattern of the two years on file | Lief's to set |
| A4+ | (last bullet only) `on` rows of `state_days_added.tsv` | 11 dates computed from each row's wording (`scripts/on_rows.py`); every rule first reproduces the row's own 2027 and 2028 dates. Lithuanian Day's wording is two dates and no rule: fourth Sunday of July guessed | worked, computed |
| A4+ | (not in the doc) `on` rows of `state_closings.tsv` | NC 12/24 and 12/26, SC 12/26, marked PLACEHOLDER; CA needs none (Veterans Day 2029 is a Sunday) | unverified against the source page |
| A5 | regenerate the three JSON files | **not run**: `ephem` and `date-holidays` are not installed and the install was denied | 2029 has no abroad, regional or astro rows |
| A6 | add the 2029 calendarr link | edited by hand | worked |
| A7 | build | `bash build.sh` | worked: 6,624 events, 19,450 dated rows, about 915 KB |
| A8 | look at three years | loaded headless: 36 months, no error; the header stacks three year groups vertically | renders; layout not judged |
| B1 | do A first | done | - |
| B2 | re-base `cal_q1..4`, one-off script, add Feb 29 entries | `scripts/rebase_cal.py`: 4,486 entries, 275 moved to their 2028 date. Feb 29 holds 3 entries (the moves put them there); calendarr's own Feb 29 entries need the web | worked. Proof: the 2028 dated rows of the rolled build equal the baseline's, 6,631 of 6,631 |
| B3 | re-base the moves, delete `cal_moves_2028.tsv` | same script: 250 rows, columns `dates_2028`, `dates_2029`; file deleted | worked. Proof: the 2029 rows equal the three-year build's, 6,137 of 6,137 |
| B4 | `years`, `lead_in_date`, `lead_in_name` | set | worked |
| - | build | `KeyError: -328` in `events.py` on curation row 239 (`undate ... 2027-02-07`); 9 `undate` rows fail this way. `build.sh` did not stop at the failure: it copied `work/events.tsv` over `source/events.tsv`, then failed in `assemble.py` | **failed** (RO-01, RO-09) |
| B5 | remove the 2027 rows of `bank_holidays`; `sports`, `sky`, `months_years` | removed 14, 155, 13, 0. `ny28-o` is dated 2027-12-31 and was kept: it is the Friday alternate of New Year's Day 2028 | worked |
| B5+ | (not in the doc) `mandated.tsv` | 4 rows wholly in 2027 removed; the shutdown that runs 12/27/2027 to 01/02/2028 kept | worked |
| B5+ | (not in the doc) `curation.tsv` | the 25 `date` / `undate` rows dated 2027 removed | then the next failure |
| - | build | `curation row 37: no event E04067`: 23 rows name 9 events that left the sources (Super Bowl LXI, Full moon (Pink), Full moon (Worm), a regional Election Day, two Final Fours, an ANZAC substitute day, two IIHF rows) | **failed** (RO-02) |
| - | (not in the doc) | two lines in `events.py`: a row whose event is `live no` in the registry is skipped and printed | build passes; 23 rows skipped |
| B6 | regenerate, remove the 2027 link, build | regeneration not run; the 2027 rows were filtered out of the three JSON files instead (each generator writes year by year, so the 2028 rows are what a rerun gives; by reading, unverified by a run) | built |
| B6+ | (not in the doc) | `icons.tsv` lead-in row renamed to `New Year's Eve 2027`; `sources.tsv` label to 2028; `links.tsv` given a row per 2028, 2029 and 2030 holiday id | worked (section 6) |
| B7 | confirm a later window starts clean | simulated, section 7 | it does, and keeps nothing |
| V1 | `./build.sh` in a scratch copy | `bash build.sh` | 1.4 s, deterministic (two builds, same sha256) |
| V2 | `python3 tools/tests/run` must pass | `python3` gives `SyntaxError`: the file is a shell script. `sh tools/tests/run`: engine and Auto-plan pass; with the change staged the page test runs and fails | wrong command; fails |
| V3 | check by eye | done by script and screenshots, section 6 | pass, with two findings |
| V4 | commit, publish, tag, push | **not run** (out of scope; the hook would refuse the commit) | - |

Also tried, on throwaway copies:

- **Dropped-year rows left in place** (doc B5: "the page's handling of that is not known"): with only the failing curation
  rows out of the way, the page loaded with 14 holiday rows and 621 dated rows before the window, no error. `at(i)` discards
  any day outside the window; search and the Events lists did not show them (0 rows listed before the window). They are
  dead weight, not a fault. The build is what breaks, not the page.
- **Header-only `cal_moves_2029.tsv`** (doc, "Things that can go stale"): builds; every entry keeps its 2028 month-day.
  With the file absent the build stops with `FileNotFoundError`.

## 5. Tests before and after

| test | before | after | class |
|---|---|---|---|
| engine (`engine.js`, 22 cases) | pass | pass | own 2027 calendar; proves nothing about the new year, as the doc says |
| Auto-plan (`autoplan.js`, 19 cases) | pass | pass | synthetic |
| page, named (23) on rolled data | pass | **aborts**: `could not run: TypeError ... reading 'title'` in P1; exit 1 | hard-coded test dates |
| page, named (23) with `PTO_DATA` = the baseline `data2.js`, rolled page code | - | 23 pass, 19 s | the page code is undisturbed |

Each case run alone on rolled data (`--only`): P1, P2, P3, P6, P8, P10, N1, N2, N3, N4, N7, N8, N10, N11, N12, N13 throw
inside the test (a 2027 date gives a day before the window, so there is no cell or card to click); P4, P5, P7, N5 fail on
figures. All sixteen plus four are the shared `PRE` line or a literal: `d("01/01/2027")`, `d("01/06/2027")`,
`d("01/18/2027")`, `S.bal[2027]`, `new Set([2027])`. **Hard-coded test dates, not page defects.** The storage round trip
at the end of the named run uses the same literals; it was not run alone.

One case is different. **N6** names no date and fails on two events: Christmas Eve and New Year's Eve read "On Planner"
where the case says "On Calendar". Cause: `evAtRest` (`script.js:816`) is true only when every day of the event in the
window is a workday; in 2028+2029 each of these has a Sunday (2028) and a Monday (2029). In 2027+2028 no Major event had a
workday in one year and a day off in the other (one Major event sits on a workday at all: Election Day, 11/07/2028), so the
case never arose. The cards at rest are right (that half of N6 passes). This is the page's rule meeting a new calendar: RO-06,
reported and not changed.

## 6. Verification of the rolled page

Run by `scripts/verify.js` (headless Chrome, real clicks for the tab, pills and calendar days); full output in
`verify-rolled.txt`; screenshots `shot-rolled-*.png`.

| check | result |
|---|---|
| 24 month grids, 2028 then 2029; each month's first weekday and length against node's own `Date` | pass |
| Feb 2028 has 29 days, Feb 2029 has 28; Jan 1, 2029 in the Monday column | pass |
| lead-in Fri 12/31/2027; lead-out Tue 01/01/2030 to Sat 01/05/2030 | pass |
| 2029 holidays in Employer Holidays: New Year's Mon 1/1, MLK 1/15, Presidents' 2/19, Memorial 5/28, Juneteenth Tue 6/19, Independence Wed 7/4, Labor 9/3, Indigenous Peoples' 10/8, Veterans Sun 11/11 and observed Mon 11/12, Thanksgiving 11/22, Christmas Tue 12/25 | pass, all twelve rows |
| employer days 2029: Day after Thanksgiving Fri 11/23, Christmas Eve Mon 12/24, New Year's Eve Mon 12/31 | present, by rule |
| Easter 4/1/2029 (4/16/2028); Good Friday 3/30; Ash Wednesday 2/14; Mardi Gras 2/13; Palm Sunday 3/25; Pentecost 5/20; Mother's Day 5/13; Father's Day 6/17; Black Friday 11/23; Cyber Monday 11/26; DST 3/11 and 11/4; Advent 12/2 | pass. The calendarr ones are from the placeholder's inferred rules; the state rows from `states.py`'s Easter rule |
| year pills (three sets), header boxes, PTO Inputs ledger ids, reminder modes (`off, rec, 2029`), start-date note | all read 2028 and 2029 |
| cards | 31, in both years |
| Auto-plan, Balanced, all days | 10 days in each year, 14 breaks, 67 days off for 20 PTO days; no error |
| break across the year end: clicks on 12/26 to 12/29/2028 and 01/02 to 01/05/2029 | one break, Sat 12/23/2028 to Sun 01/07/2029, 8 PTO days, 16 days off; Selected 4 and 4; one PTO Requests card; boxed under each year's heading |
| Day details link for a 2028 and a 2029 holiday; the lead-in day's icon | pass, with the rows added in B6+ |
| page errors | none |
| leftover "2027" on screen | **one**: the first card is titled "New Year's + New Year's Eve 2027 Break" (RO-07). Otherwise only the lead-in day itself. In the file: the lead-in name, the kept shutdown row, and code comments |

Events per year:

| | 2027 | 2028 | 2029 |
|---|---|---|---|
| baseline | 6,680 | 6,631 | 2 |
| rolled | 81 (out of window, not shown) | 6,631 | 6,137 |

The 494 fewer in 2029, by source (2028 then 2029): world 240, 4; sports 101, 0; astro 54, 0; added 77, 29; regional 50, 13;
sky 14, 0; calendarr 4,221, 4,219; state 1,407, 1,405. All but the last two lines are data not harvested or not generated.

**Vanished in 2029: 449 events** that 2028 has (`events_2028_not_2029.tsv`): 231 abroad holidays, 101 sporting events, 50
hand-added days (Hanukkah, Orthodox Easter, Purim, Eid al-Ghadir and the rest of the lunar list), 31 regional, 20 moon and
season rows, 14 sky events, Return Day (even years, correct) and the 2028 Advent row (renamed, correct).

**Present but wrong in 2029** (worse than vanished, nothing shows it): the 30 calendarr entries with no inferable rule sit on
their 2028 month-day: Passover 4/10, Rosh Hashanah 9/20, Eid al-Fitr 2/26, Lunar New Year 1/26, Diwali 10/18 among them.
A real rollover that left `cal_moves_2029.tsv` header-only would do the same to all 250.

## 7. Saved data

`scripts/saved.js`; output in `saved-data.txt`. On the baseline page, by real clicks: PTO on 07/06 and 07/07/2027, 07/03,
11/24 and 12/26/2028; a reminder (Anniversary, 08/15); days per year 15 and 18, carryover 3; dark theme. Then the rolled
page opened in the same browser profile.

| | result |
|---|---|
| crash or page error | none |
| what loads | nothing: Plan A, B and C read "Empty", 0 selected, defaults 10 and 0, light theme |
| 2028 PTO days | **lost** (3 of 3) |
| reminder, days per year, carryover, theme | **lost** |
| storage | the page reads `pto-planner.scenarios.v1.2028-2029`; the old key `...v1.2027-2028` (1,773 bytes) stays, unread, for good. Two keys after the first click |
| told to the user | nothing; the footnote still says "Your three scenarios and the theme are kept in this browser only" |

This is the design the comment at `script.js:2193` describes. Experiment (not what the page does): the old blob written under
the new key loads without complaint and every day lands a year late (07/06/2027 became 07/05/2028; 12/26/2028 became
12/26/2029): `scnLoad` does not check the `years` the object carries, only the key protects it (RO-15).

## 8. Data a real rollover must harvest

| file | rows | source the docs name | status here |
|---|---|---|---|
| `cal_moves_2029.tsv` | every entry whose 2029 month-day differs from 2028; at least the 30 unresolved and 9 ambiguous in `cal_moves_2029_to_harvest.tsv`; plus any entry calendarr lists on Feb 29, 2028 | calendarr.com observances-2028 and observances-2029 pages, compared | placeholder |
| `bank_holidays.tsv` | 12 rows for 2029, `ny30` | Federal Reserve K.8 schedule | computed; check |
| `world.json`, `regional.json` | 2029 (about 240 and 135 rows by 2028's count) | `date-holidays@3.38.0`, `gen.js`, `regional.js` | not run |
| `astro.json` | 2029 (about 54 rows) | `ephem` 4.2.1, `astro.py` | not run |
| `added.tsv` | 56 rows in `added_2029_to_harvest.tsv` (49 with no rule, 5 unpaired, 2 named by date); the 28 placeholders to confirm | file header: calendardate.com; USC Office of Religious and Spiritual Life holy days calendar; Lief's list | 28 placeholders |
| `sports.tsv` | about 100 events (`sports_2029_to_harvest.tsv`); Super Bowl LXIII and each league's dates; mark `projected` where none | each league or event's site | none added |
| `sky.tsv` | meteor shower peaks, oppositions, US-visible eclipses for 2029 (`sky_2029_to_harvest.tsv`) | file header: IMO calendar, timeanddate.com US list, NASA, Cambridge | none added |
| `curation.tsv` | 2029 `date` / `undate` rows for the 24 events corrected by hand for 2027 or 2028 (Passover, Shavuot, Rosh Hashanah, Sukkot, Shemini Atzeret, Tisha B'Av, Tu Bishvat, Yom Yerushalayim, Islamic New Year, Ashura, Day of Arafah, First and Last Day of Ramadan, Mawlid, Diwali, Vijaya Dashami, the five Baha'i days, World Religion Day, Preakness, Belmont, State Holiday); tier rows for the 2029 edition of each year-named event (Super Bowl) | the sources those rows cite in `decisions/` | none added |
| `state_closings.tsv` | `on` rows: NC Christmas holiday (2), SC Day after Christmas | incorp.com/state-holidays-closings | placeholders |
| `state_days_added.tsv` | 11 `on` rows; Lithuanian Day (CT) has no rule on file; KY "New Year's second day" is worded "2027 & 2028" and its `date 1 2` rule gives 2029 too | each row's statute (`cite` column) | computed from the wording |
| `mandated.tsv` | 3 Teacher rows | Lief | placeholders |
| `months_years.tsv` | Advent 2029 | the rule | computed: 12/02 |

## 9. Defects

| id | severity | where | evidence | smallest fix |
|---|---|---|---|---|
| RO-01 | blocker | `build/scripts/events.py:117` | `KeyError: -328` on curation row 239; 9 `undate` rows of a dropped year fail | Skip a `date` or `undate` row whose year is not in `years` (the dry run deleted the 25 rows instead). |
| RO-02 | blocker | `build/scripts/events.py:91` | `curation row 37: no event E04067`; 23 rows, 9 events | Skip, and print, a row whose event the registry marks `live no` (in the patch, 2 lines). |
| RO-03 | blocker for the commit | `tools/tests/page.js:19` and 18 literals; `page-lib.js:25-33` | run aborts on rolled data, exit 1; 23 pass with `PTO_DATA` set to the 2027-2028 data block | Keep a frozen 2027-2028 `data2.js` beside the tests and have `page-lib.js` read it by default. |
| RO-04 | high | `build/page/script.js:2195` | section 7: every plan, reminder and the theme gone; old key orphaned | Lief's decision: carry scenarios across a rollover (shift day numbers by the dropped year's length, drop earlier days, carry the theme) or tell the user. |
| RO-05 | high | `docs/rollover.md`, "Generated files" | install denied here; 2029 has 0 astro and no generated abroad or regional rows | Run the three generators where the two packages can be installed; nothing to fix in code. |
| RO-06 | medium | `build/page/script.js:816` | N6: Christmas Eve and New Year's Eve read "On Planner" with no PTO day in 2028+2029 | Lief's rule to state: an event at rest when its workdays hold no PTO, or as coded. Not changed. |
| RO-07 | medium | `build/source/settings.tsv:6`, `script.js:189` | first card reads "New Year's + New Year's Eve 2027 Break"; its chevron titles say "Dec 31, 2027" | Lief's call: `lead_in_name` without the year, or the lead-in name kept out of card titles. |
| RO-08 | medium, live today | `build/page/script.js:93`, `links.tsv` | at HEAD, 11 of the 13 holiday rows of 2028 have no Day details link (`mlk28:NONE ... xmas28:NONE`); after a rollover every holiday would lose it | Look the link up by `baseId`; the dry run added a row per id instead. |
| RO-09 | medium | `build/build.sh:7-8` | a failed `taxonomy.py` is hidden by `| tail -1`; `events.tsv` is copied back to `source/` anyway | Add `set -o pipefail`. |
| RO-10 | low | `build/build.sh` (mode 100644) | `./build.sh: Permission denied` | Set the mode, or have every doc say `bash build.sh`. |
| RO-11 | low | `docs/rollover.md`, verify step 2 | `python3 tools/tests/run` gives `SyntaxError` | Say `sh tools/tests/run`. |
| RO-12 | medium, data | `cal_moves_<year>.tsv` | 30 lunar entries cannot be projected; a missing or header-only file leaves movable days on last year's date with no warning | Have the build print how many entries a moves file moves, and stop when a later year has none. |
| RO-13 | medium, data | `curation.tsv` `date` / `undate` rows | 24 events hand-corrected per year; 2029 gets the uncorrected source date; calendarr's Belmont Stakes returns in 2029 | Add the rows at each rollover (section 8); list them in the procedure. |
| RO-14 | low | `months_years.tsv` `new_name`; `months.tsv` Advent row | Advent 2029 became a new event (E06780); a decision on one year's Advent does not reach the next | One name for the event, the dates beside it. |
| RO-15 | low | `build/page/script.js:2307-2316` | the old blob under the new key loads a year late | Refuse a stored object whose `years` differ from the page's. |
| RO-16 | low | `script.js:47, 908, 954-955`; `template.html:373, 378` | comments naming 2027 and 2028 ship in the page | Reword when next touched. |
| RO-17 | low | `tools/state_merge.py:26, 37`; `tools/sample_workbook.py:28` | `YEARS = (2027, 2028)` written in; neither is part of the build | Read `years` from `settings.tsv`. |
| RO-18 | low | `docs/rollover.md` table | omits `curation.tsv`, `state_closings.tsv`, `icons.tsv`, `links.tsv`, `sources.tsv`, the tests; says ids end in the year (the base year's do not) and that `script.js` holds `EXTRA_DEF` and `PKGS` | Replace with `rollover.md.proposed`. |
| RO-19 | observation | `template.html:87` | three years stack three header groups vertically (`shot-A-three-years.png`) | A 0.8 UI row if a three-year window is ever wanted. |

## 10. Proposed backlog rows

| category | version | item |
|---|---|---|
| Maintenance | 0.7 | The build skips a curation row for an event or a date outside the window, and says so |
| Maintenance | 0.7 | The page test runs on a frozen 2027-2028 data block, so a rollover does not break it |
| Maintenance | 0.7 | `build.sh` stops at the first failed step and leaves `events.tsv` alone |
| Calendar | 0.7 | A holiday's Day details link is found by its id without the year (2028 holidays have none today) |
| Maintenance | 2.0 | One rollover script: holiday rows, lead-in and lead-out, re-based calendarr list, dropped-year rows, `on` rows by rule |
| Planner | 2.0 | Saved scenarios carried across a rollover, or the user told they were not |
| Planner | 0.8 | An On Planner event on a workday in one year and a day off in the other: what Day details reads (N6) |
| UX | 0.8 | The lead-in day's name in a card title ("New Year's Eve 2027 Break") |
| Calendar | 2.0 | Dated curation rows (`date`, `undate`) and year-named events (Super Bowl) at a rollover: a list the procedure checks |
| Calendar | 2.0 | Advent as one event with per-year dates, not a new event each year |
| Maintenance | 2.0 | The build warns when a later year's moves file is empty or a dated table has no row for a page year |
| Maintenance | - | `state_merge.py` and `sample_workbook.py` read the years from `settings.tsv` |
| UX | - | Header year groups for a three-year window |

## 11. Effort

| step | kind | time here |
|---|---|---|
| settings, holiday rows, lead-in and lead-out, Advent, template links, icon, source label, link rows | mechanical (scriptable) | minutes |
| re-base the calendarr list and moves; remove dropped-year rows | mechanical, once the script exists (`scripts/rebase_cal.py`) | minutes; the build proves it |
| `on` rows, Manufacturer rows | mechanical by rule; one row (Lithuanian Day) has no rule | minutes |
| curation rows for the dropped year and for vanished events | judgment the first time, mechanical with RO-01 and RO-02 fixed | most of the debugging time |
| Teacher breaks, N6, the card title, saved scenarios | Lief's decisions | - |
| calendarr 2029, sports, sky, added, curation dates, state closings | web harvest; not done | unverified: by the size of the lists (about 250 + 100 + 15 + 56 + 24 rows), the largest part of a real rollover |
| generated files | needs `npm` and `pip` | not run |

Wall time of this run, scratch copy to verified rolled page: about 15 minutes of machine time, 10:24 to 10:39 by the
workspace clock, with no harvest. Build 1.4 s; named page test 19 s.

## 12. Assumptions and limits

- Package installs were denied, so the generator step is not run. An earlier `pip download` in the same command batch had
  already fetched the `ephem` 4.2.1 wheel to `/tmp/x`; it was never installed or used.
- Bank holiday ids were left as they are (2028 stays `mlk28`), following the doc; the page strips the digits.
- `added.tsv` rows for 2027 were left in, as the doc says they are inert: 81 dated rows ride along, 5 events have no date in
  the window.
- `tools/state_merge.py` was not rerun (STATE.md gap 2: it would undo three hand edits, and it has 2027 written in).
- The three-year state of section A was built and loaded, not reviewed as a layout.
- The patch carries placeholders marked PLACEHOLDER in the tables. It is evidence, not a change to apply.

## Files

- `rollover-dry-run.md` (this), `rollover.md.proposed`, `rollover.patch` (25 files; `build/work/data2.js`, a 500 KB tracked build
  product, is left out; the untracked built page is left out).
- `scripts/`: `infer.py`, `bank_rows.py`, `cal_moves.py`, `dated_rows.py`, `on_rows.py`, `rebase_cal.py` (the one-off scripts);
  `probe.js`, `verify.js`, `saved.js` and the small probes.
- `verify-rolled.txt`, `saved-data.txt`, `events_2028_not_2029.tsv`, four `*_to_harvest.tsv`, five screenshots.
