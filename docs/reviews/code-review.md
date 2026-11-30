# PTO Maxxer code review

Reviewed at commit `614cb9c` (live page v0.7.74), 11/30/2026. Report only: nothing in the repository was changed. Every
experiment ran in throwaway copies (`/home/claude/code_scratch`, and short-lived `t_*` copies that were deleted).
The generated sweep was not run. No network was used.

Read in full: `build/page/script.js`, `build/page/template.html`, `build/scripts/*`, `build/build.sh`, `tools/pto`,
`tools/hooks/*`, `tools/tests/*`, `tools/state_merge.py`, `tools/state_synth.py`, `tools/sample_workbook.py`,
`tools/publish-prep`, and the docs named in the brief plus `decisions/_general/review-chat46.md`.

Baseline in the scratch copy: `build.sh` builds in 1.2 s; engine 22, Auto-plan 19 and the 23 named page cases pass (17 s).

## Summary

| Severity | Count | Confirmed | Likely | Unverified |
|---|---|---|---|---|
| High (wrong results or data loss) | 1 | 1 | 0 | 0 |
| Medium (wrong in an edge case, or fragile) | 10 | 9 | 1 | 0 |
| Low (hygiene) | 13 | 12 | 1 | 0 |
| Total | 24 | 22 | 2 | 0 |

Checked and found clean (no finding): script injection through every typed field and through stored data; time zones and
daylight saving; leap day; the 2027/2028 year boundary; damaged and old-shape stored plans; storage that refuses to write;
build determinism; print of a long request; the copy fallback; render speed. Details are under "Checked, no finding".

## Findings table

| id | Sev | Status | Where | What |
|---|---|---|---|---|
| CR-01 | High | Confirmed | `script.js` 2295-2306, 2307-2318 | Two tabs of the page overwrite each other's plans |
| CR-02 | Medium | Confirmed | `tools/tests/page-lib.js` 36, 170; `script.js` 250-256, 1136 | No test runs with today inside 2027-2028; that state starts 01/01/2027 |
| CR-03 | Medium | Confirmed | `script.js` 93; `build/source/links.tsv` | Ten of the eleven 2028 federal holidays have no link in Day details |
| CR-04 | Medium | Confirmed | `script.js` 767-768 | A change by hand can read All or None instead of Custom, and is then lost |
| CR-05 | Medium | Confirmed | `script.js` 477, 503, 508-511, 2219-2286 | The state schedule's "go back" memory crosses from one plan into another |
| CR-06 | Medium | Likely | `script.js` 1946-1959 | PDF fallback does not wrap: two request sentences run past the page edge |
| CR-07 | Medium | Confirmed | `tools/hooks/pre-commit` 3-4; `tools/pto` 618-621 | A commit passes the hooks without the new row's decisions file |
| CR-08 | Medium | Confirmed | `build/build.sh` 7-8; `build/scripts/events.py` 67-85 | A failed build still writes new permanent ids into `source/events.tsv` |
| CR-09 | Medium | Confirmed | `build/scripts/build.py` 22-24; `build/scripts/tables.py` 15-18 | A mistyped date or an extra cell in a source table builds with no warning |
| CR-10 | Medium | Confirmed | `tools/state_merge.py` 26, 37, 172 | A rerun changes six rows of `state_days.tsv`, not three, and its rerun steps are incomplete |
| CR-11 | Medium | Confirmed | `template.html` 3-5; `script.js` 1941-1945 | Two network loads: Google Fonts on every load, jsPDF from a CDN on print fallback (PTO-032) |
| CR-12 | Low | Confirmed | `tools/pto` 263-288, 97-102 | `pto set` writes an invalid value before it checks; a bad version gives a traceback |
| CR-13 | Low | Confirmed | `tools/pto` 583-638 | A record commit may change any other row of `backlog.tsv` |
| CR-14 | Low | Confirmed | `tools/pto` 384-413, 567-571 | A clone without `pto install` accepts any commit; `pto orient` does not say |
| CR-15 | Low | Confirmed | `script.js` 858 | List date column: year test is one day off |
| CR-16 | Low | Confirmed | `script.js` 475, 479-480, 462 | A state whose schedule equals Federal shows as chosen before it is taken; U.S. Virgin Islands has no closings |
| CR-17 | Low | Confirmed | `script.js` 250 | "Today" is fixed when the page loads |
| CR-18 | Low | Confirmed | Auto-plan message, `script.js` 1687-1691 | Past year reported as "not placed" for the wrong reason (reported as the rules require, no fix) |
| CR-19 | Low | Confirmed | `tools/sample_workbook.py` 24 | The script no longer runs against the current data block |
| CR-20 | Low | Likely | `script.js` 324-325 | Payday rule counts employer-only days as holidays; no effect in 2027-2028 |
| CR-21 | Low | Confirmed | `script.js` 1977 | Search shows 60 results and does not say more exist |
| CR-22 | Low | Confirmed | `docs/data-debt.md`; `docs/rollover.md` 39-41 | Two reference docs disagree with the code |
| CR-23 | Low | Confirmed | `script.js`, `template.html` | Dead code, dead CSS, unused symbols, unread data, stale comments |
| CR-24 | Low | Confirmed | `build/`, `tools/tests/` | Build and test hygiene (seven small items) |

## Details

### CR-01 (High, Confirmed) Two tabs overwrite each other's plans

- Where: `scnWrite` (2295-2298) writes the whole three-plan list from memory; `scnLoad` (2307-2318) reads it once at
  load. Nothing listens for a change made by another tab.
- What happens: each tab holds its own copy of all three plans. Whichever tab writes last replaces the other tab's
  plans with its own stale copy. Opening Plan A and Plan B side by side to compare them is the natural way to hit it.
- Confirmed: `exp/e3.js`, section A. Two pages in one browser context. Tab A places a day in Plan A. Tab B (loaded before
  that) places two days in Plan B: storage then reads `[A 0, B 2, C 0]`, so tab A's day is gone. Tab A places another day:
  storage reads `[A 2, B 0, C 0]`, so tab B's two days are gone.
- Smallest fix: in `scnWrite`, read the stored list first and replace only the current plan's entry (and the theme); add a
  `storage` listener that refreshes the two plans not on screen.
- Duplicates: none found in `backlog.tsv` or `STATE.md`.

### CR-02 (Medium, Confirmed) No test runs with today inside the window

- Where: `tools/tests/page-lib.js` 36 and 170 freeze the clock at 11/26/2026, so every day is in the future. The page's
  past-day paths (`isPast`, `viewOnly`, `TODAY_I`, 250-256) have never run under a test. They start on 01/01/2027.
- Observed with the clock moved (`exp/e5.js` B, `exp/e16.js`), a plan made in 2026 and opened on 06/15/2027:
  1. Past PTO days stay in the plan and in Selected (this part is the recorded PTO-005 decision).
  2. A past PTO day cannot be removed by a calendar click (1136: `isWork` is false), but the PTO Requests card's x and Reset
     do remove it. Not ruled anywhere.
  3. The HR request still lists the past days under "I am requesting the following PTO days". Not ruled anywhere.
  4. PTO Maxxer still shows cards for breaks that are wholly past.
  5. The harness's own invariant I1 fails on any past PTO day, so the named cases cannot be reused with a later clock.
- No page error at 01/01/2027, 06/15/2027, 12/31/2027, 02/29/2028, 12/30/2028 or 01/05/2029.
- Smallest fix: none to the page until Lief rules on 2 to 4. For the gap itself, see named cases T-01 and T-02 below.
- Duplicates: extends known gap 4.

### CR-03 (Medium, Confirmed) 2028 federal holidays have no link

- Where: `linkOf` (93) looks up `LINKS[BANK_BY_ID[e.bank].of]`. `links.tsv` has rows `ny` to `xmas` (the 2027 ids) and
  `ny28` only. `bankIconOf` (86) strips the year digits; `linkOf` does not.
- What happens: in Day details the 2027 holiday names are links; in 2028 only New Year's Day is.
- Confirmed: `exp/e11.js` renders Day details for every holiday. Link present: all eleven in 2027 and `ny28`. Absent:
  `mlk28`, `pres28`, `mem28`, `jun28`, `ind28`, `lab28`, `ipd28`, `vet28`, `thx28`, `xmas28`. Icons are right in both years.
- Smallest fix: strip the trailing digits in `linkOf` as line 86 does; the `ny28` row then becomes redundant.
- Related: `docs/rollover.md` lists `links.tsv` as "alike every year, no edit" (CR-22).

### CR-04 (Medium, Confirmed) A change by hand can read All or None, not Custom

- Rule: `docs/pto-rules.md` section 0, rule 2, and `decisions/PTO-178.md`: "Any change by hand under the row sets it to
  Custom; stepping away from Custom keeps those selections and the Custom step restores them."
- Where: line 767 reads the pill as All whenever everything under the row is on, and None whenever nothing is, before it
  considers Custom. Line 768 offers the Custom step only when the pill read Custom.
- Confirmed: `exp/e14.js`. Open Popular Calendar Days. Step one event from On Calendar to On Planner by hand (PTO placed on
  01/22). The pill reads All. Clicking through gives None, Default, All, None: no Custom step. The On Planner state and
  its PTO day are gone and cannot be brought back.
- Smallest fix: read All or None only when the state equals what that step itself would set; otherwise Custom.

### CR-05 (Medium, Confirmed) State schedule memory crosses plans

- Rule: section 0, "A state's days off": a second click on the state's schedule goes back to what Employer Holidays held
  before the first.
- Where: `STPREV` (477) is set at 503 and read at 508-511. `applyScenario` (2219-2286) never clears it.
- Confirmed: `exp/e3.js` B. Plan B: Nevada with its schedule taken from Federal. Plan A: Essential, then Oregon's
  schedule. Back in Plan B, a second click on the Nevada segment sets Plan B to Essential (Plan A's set), not Federal.
- Smallest fix: `STPREV = null` in `applyScenario`.

### CR-06 (Medium, Likely) PDF fallback does not wrap long lines

- Where: `printPdf` (1946-1959) writes each line with `doc.text(l, 72, y)` at 11 pt on Letter (612 pt wide).
- What happens: with a starting date set and PTO in both years, the request sentence is 108 to 111 characters. Measured
  with standard Helvetica widths (`exp/afm.py`), the two longest forms end at 614 pt and 626 pt: past the page edge. A
  third ends at 570 pt, inside the page but past a 1-inch margin.
- Not run through jsPDF itself: the library loads from the network, which was not available. Hence Likely.
- Only the fallback is affected. The browser print path wraps (`pre-wrap`) and was checked: 11 pages, nothing cut.
- Smallest fix: pass each line through `doc.splitTextToSize(l, 468)` before writing it.

### CR-07 (Medium, Confirmed) A commit can pass without the new row's decisions file

- Where: `pre-commit` runs `pto check` on the working tree, where the file exists. `verify-commit` (618-621) accepts a
  record commit when the row changed, without requiring the decisions file to be staged.
- Confirmed in a throwaway copy with hooks installed: `pto new`, `git add backlog.tsv`, commit `PTO-228 record: a new
  row`. The commit is accepted with `decisions/PTO-228.md` untracked. A fresh clone of that commit fails:
  `FAIL PTO-228: decisions/PTO-228.md is missing`.
- Smallest fix: in `verify-commit`, when a cited row is new in the index, require `decisions/<ID>.md` in the staged list.

### CR-08 (Medium, Confirmed) A failed build still mutates the id registry

- Where: `build.sh` line 7 pipes `taxonomy.py` into `tail -1` with no `pipefail`, so its exit code is lost. Line 8 then
  copies `work/events.tsv` over `source/events.tsv`. `assign_ids` writes that file before curation runs.
- Confirmed: add one row to `added.tsv` and one bad curation row, run `build.sh`. Exit 1, but the failure shown last is
  `FileNotFoundError: work/data2.js` from `assemble.py`, and `source/events.tsv` has a new permanent id (`E06780`).
- Also: `build/work/data2.js` (tracked) is left deleted after a failed build, and an existing `pto-planner.html` is left
  as the old page.
- Smallest fix: `set -o pipefail` in `build.sh` (or drop the `| tail -1`), so the script stops before line 8.

### CR-09 (Medium, Confirmed) Malformed source rows build without a warning

- A month row dated `02-30` in `months.tsv`: exit 0, no message, the event is gone from the page (`build.py` 22-24
  returns None for any invalid date, which is meant for February 29).
- A sports row with one extra cell: exit 0, the event is named "Review" and a new subcategory `sport/Bowl` appears
  (`tables.py` 15-18 pads short rows and silently drops extra cells).
- A sports row with a bad ISO date does fail loudly (`ValueError`). Tables today have no ragged rows and no duplicate keys.
- Smallest fix: in `tables.tsv`, stop when a row has more cells than the header; in `build.py` `iso`, return None only for
  02-29 and stop on any other invalid date.

### CR-10 (Medium, Confirmed) `state_merge.py` rerun

- Known gap 2 names three hand edits a rerun would undo. Confirmed by rerunning in a throwaway copy (state tables cut to
  their headers, the 140 PTO-219 curation rows removed, build, merge, diff):
  1. American Indian Heritage Day: the Montana and Texas rows rejoin on the last Friday.
  2. Flag Day in New York becomes Flag Day.
  3. Oklahoma drops out of Indigenous Peoples' Day.
- New: three more rows change, because curation rows added later (PTO-227, rows 878, 883, 1542) changed what the tool
  "already holds": Chester Greenwood Day (ME) and Colorado Day (CO) are dropped, and Tuberous Sclerosis Complex
  Awareness Day (NJ) is added.
- New: the docstring's rerun steps are not enough. The build fails until 99 further curation rows that name state-day
  events (rows 955 and up) are removed.
- Also: `YEARS = (2027, 2028)` (26) and `D(2027, ...)` (37) are fixed in code; the table is overwritten with no backup.
- Smallest fix: none needed while nobody reruns it. If kept, add a guard that refuses to overwrite a table with rows, and
  move the three edits into a small corrections table the script applies.
- Duplicates: known gap 2 (first three rows only).

### CR-11 (Medium, Confirmed) Network loads

See "Rule (b)" below. Duplicates PTO-032 (Release, 1.0) and finding 6 of `decisions/_general/review-chat46.md`.
New detail: the jsPDF script tag has no integrity hash, and each failed attempt appends another script tag.

### CR-12 (Low, Confirmed) `pto set` writes before it validates

- `pto set PTO-228 status=Bogus`: prints "change written but the record now fails check", exit 1, and `backlog.tsv` holds
  `Bogus`. `pto set PTO-228 version=abc`: Python traceback from `ver_key` (nothing written).
- Smallest fix: validate the new row with the same rules as `check_errors` before `save`.

### CR-13 (Low, Confirmed) A record commit can change other rows

- `PTO-228 record: note` was accepted while it also set PTO-032 to Done. README rule 4 ties decisions files to the cited
  ids; nothing ties `backlog.tsv` rows to them.
- Smallest fix: in `verify-commit`, compare old and new rows and refuse a changed row whose id is not cited.

### CR-14 (Low, Confirmed) No hooks without `pto install`

- A fresh clone with no install accepted a commit with subject `wip` that changed `build/`. `pto orient` printed
  "record: consistent" and nothing about hooks.
- Smallest fix: `pto orient` and `pto check` print a line when `core.hooksPath` is not `tools/hooks`.
- Note: the GitHub Action for tests was declined in chat 46; this is not that proposal.

### CR-15 (Low, Confirmed) List date column, year test one day off

- Line 858 tests `yearOf(r[0] + OFF)`; `r[0]` is already a day number, so 12/31/2027 reads as 2028 and 12/31/2026 as 2027.
- Confirmed (`exp/e3.js` C, `exp/e7.js`): Popular list on 2027 only is widened to 88 px with no year shown (New Year's Eve
  row). With the Bank schedule, the US Holidays list is not widened and "Dec 31, 2026" (81 px of text in a 46 px
  column) runs into the name.
- Smallest fix: `yearOf(r[0])`. UI work: 0.8.

### CR-16 (Low, Confirmed) State schedule equal to Federal

- Idaho, Ohio and South Dakota have "the federal holidays, nothing added" in `state_closings.tsv`. `pkgOf` (479-480)
  tests the state first, so the state's segment shows as chosen the moment the state is typed, and a click on Federal
  leaves the state's segment chosen. The rule says the schedule is offered and a click takes it.
- U.S. Virgin Islands is in the state field (`STATES`, 462) but has no row in `state_closings.tsv`; it gets a segment that
  is silently Federal.
- Confirmed: `exp/e13.js`, `exp/e15.js`. All 52 schedules otherwise survive save and reload unchanged.
- Smallest fix: offer a state segment only where the closings table has a row that differs from Federal. UI: 0.8.

### CR-17 (Low, Confirmed) "Today" is fixed at load

- `TODAY_I` (250) is computed once. A page loaded at 11:59 PM on 06/15/2027 and used the next morning still lets PTO be
  placed on 06/15 (`exp/e5.js` D).
- Smallest fix: recompute on `visibilitychange` and redraw when the day has changed.

### CR-18 (Low, Confirmed) Auto-plan message for a year that is past

Auto-plan is final; reported in the form the rules require, with no fix.

- Reproduce: clock at 02/29/2028 (or 12/31/2027), default plan, both years on, Auto-plan, Balanced.
- Observed: "Not placed: 10 in 2027 (no room is left beside your own breaks)". 2027 has no day left to plan.
- Rule: U6, "the message line says how many were not placed and why".

### CR-19 (Low, Confirmed) `tools/sample_workbook.py` no longer runs

- `python3 tools/sample_workbook.py`: `ValueError: substring not found` at line 24. It looks for `const EV=`; the data
  block has been `EVT` and `DT` since PTO-155. It also fixes 2027 and 365 days in code.
- Smallest fix: Lief's call: retire it (it was a one-time chat 33 tool) or leave it marked as not runnable.

### CR-20 (Low, Likely) Payday rule and employer-only days

- `BANKDAYS` (324) is every row of `BANK`, including Day after Thanksgiving, Christmas Eve and New Year's Eve, which
  are not federal holidays. The decision (PTO-095, v0.4.v) is "the business day before a weekend or Federal holiday".
- No payday in 2027-2028 is affected (checked all 96 semi-monthly and monthly paydays). The first case is 12/31/2029, a
  Monday, after a rollover.
- Smallest fix: build `BANKDAYS` from rows whose base id is in `FED11`.

### CR-21 (Low, Confirmed) Search cap

- Line 1977 keeps the first 60 hits. "day" matches 5,377 rows in 2027; 60 show and nothing says so. UI: 0.8.

### CR-22 (Low, Confirmed) Reference docs against the code

- `docs/data-debt.md` still lists exceptions 5, 6 and 7 (bridge override, gap limit as cost ceiling, `maxSpan`). None is
  in `script.js`: the ladder replaced them (comment at 1178-1179), and `META.defaults.bridge` is not read.
- `docs/rollover.md` 39-41 lists `links.tsv` as alike every year; its keys carry the year (CR-03).
- Not listed in known gap 5.

### CR-23 (Low, Confirmed) Dead code, unused styles, stale comments

Found with ESLint (`no-unused-vars`, `no-undef`: no undefined name) and `exp/dead.py`.

- Unused in `script.js`: `mine` (1444, inside the card code: listed for information, no change proposed). `breakAt` and
  `AUTOCANDS` are read only by the tests (already noted in page-notes v0.7.56).
- Never true or never filled: `LEAF` is empty outside `applyScenario`, so `leafOn` (151), the `LEAF` branch of
  `Ent.tier` (176-178) and the loop in `Ent.path` (179) do nothing on a running page. The `edge: "out"` entry (190) is
  never created while `bank_holidays.tsv` has `ny29`. `rec.pers` is always false (1757, 1766, 2213). `holKind` (74)
  ignores its argument. `DAYNAMES` (77) repeats `DSH` (15). `noYear` is defined twice with different meanings (20, 1454).
  The third element of each `AUTO_K` row (1571) is never read (Auto-plan: information only).
- Unused SVG symbols: `#i-expand`, `#i-collapse`, and `#i-feather` (known gap 6).
- Unused CSS in `template.html`: `.op`, `.my`, `.cell .k`, `.cell label`, `input.auto` (71-106); `.hint`, `.hint a`
  (164, 265); `.lyear a` (175-176); `.mcount` (226); `.pht .tals`, `.tal`, `.ty`, `.tb` (277-283, `#sug-count` is always
  empty); `.tree-hint` (393); `.sel-list h4`, `.sel-list .l2`, `.leaf`, `.tx`, `.tl` (398-420, 450); `.lbl b` (521);
  `.links` (575-579); `.preh` (664); `.btn.primary` (743); `.tag.pto`, `.tag.str` (778-779); `.more summary` (792).
- Data shipped in `META` and not read by the page: `important`, `tiers`, `buckets`, `majorMax`, `defaults.bridge`,
  `auto.gapW`, `auto.summer`, `auto.summerPct`, `auto.bands.long`, `cats[].def`, `cats[].hint`, `links[].kind`,
  `src[].id`, `src[].label`. The `*bank` row of `links.tsv` is read by nothing (its `FED_LINK` went at v0.7.56).
- Stale comments in `script.js`: 37-42 (three computed days "logged for the 0.7 rebuild"; they are `employer_days.tsv`
  since PTO-170); 81-83 (known gap 6); 90 (`*bank`); 135 ("Pre-existing PTO"; the title is "Pre-approved PTO", 2139);
  137-139 (lists holding a state); 264 (`US_HID` "a view, not saved"; it is saved as `cal.uh`, 2210); 728-731 and 738
  (Reset, three states, "Days in your selection"); 951 ("in memory only"; reminders are saved, 2212); 1007-1009,
  1051-1053, 1059 (a bridge that goes with its reminder; E8 says the rest of the break stays); 1260-1268 ("the cards of
  one break are MIRRORS"; comment only, superseded by PTO-209); 2191-2192 ("the calendar categories are ... not part of
  a scenario"; event states are saved).
- Small input note: `parseFloat` (380) reads "1,5" as 1.

### CR-24 (Low, Confirmed) Build and test hygiene

1. `build/pto-planner.html` is not in `.gitignore`; a plain build leaves the tree dirty.
2. `build.sh` uses paths relative to the caller and starts with `rm -rf work`; it has no `cd "$(dirname "$0")"`.
3. `assemble.py` writes event data straight into a script tag. A name containing `</script>` would break the page. No
   name has `<` or `>` today.
4. `build/work/data2.js` is tracked and generated. It is level today (rebuilt byte-identical), but nothing keeps it so;
   `page-lib.js` says as much and builds its own.
5. `tools/tests/autoplan.js` 45 prints a fixed "19"; `tools/tests/page.js` 199 has an empty `PINNED`.
6. Four TSV readers with different comment and blank-line rules: `tables.py`, `gen.js`/`regional.js`, `state_merge.py`,
   `state_synth.py`.
7. Refresh scripts are pinned only in comments (`date-holidays@3.38.0`; `ephem` unpinned in `build.sh`, 4.2.1 named in
   `rollover.md`). `astro.py` uses `%-I`, which is glibc only.

Also known already: the built file has no doctype, charset, viewport or `lang` (review-chat46 finding 6, PTO-028).

## Rule (b): nothing leaves the browser

Searched `script.js`, `template.html` and the data block for `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`,
`EventSource`, `new Image`, dynamic `src`, `window.open`, `postMessage`, cookies, IndexedDB, and every `http` URL. Then
recorded every request the page tried to make in headless Chrome (`exp/e1.js`, `exp/e6.js`).

| What | Where | When | Sends user data? |
|---|---|---|---|
| Google Fonts stylesheet (and the font files it names), with two preconnects | `template.html` 3-5 | Every page load | No plan data. The visitor's IP address and user agent reach Google |
| jsPDF 2.5.1 from `cdnjs.cloudflare.com`, no integrity hash | `script.js` 1941-1945 | Only when Print is pressed and no print dialog opens | No plan data. Third-party code then runs in the page and can read the stored plans |
| `window.claude.use("downloads")` | `script.js` 1925 | Load, in the Claude viewer only | A viewer capability, not a request |
| Links: Wikipedia (13), federalreserve.gov, everycrsreport.com, akc.org in `links.tsv`; calendarr, UN and Wikipedia in Sources and Notes | data; `template.html` 1001 | Only when the user clicks | Ordinary navigation; `rel="noopener"` on all, `noreferrer` on the Day details links only |

Not found: `fetch`, XHR, beacons, sockets, image pings, forms that post, analytics. Scenarios and the theme go to
`localStorage` only (2297, 2309).

Result: the page makes one request on every load (Google Fonts) and one on the print fallback (jsPDF). No plan data is
sent anywhere. The footer line "Nothing is sent anywhere" is true of the plan; "no network requests of any kind" is not
yet true. This is PTO-032.

## Rule (a): data outside `build/source/`

`docs/data-debt.md` names seven exceptions; four are marked moved and the other three are no longer in the code (CR-22).
Literals found that the file does not name:

| Where | Literal | Note |
|---|---|---|
| `script.js` 1734 | `holShort`: "Martin Luther King" to "MLK"; strips "Birthday of " | `short_names.tsv` exists for exactly this |
| `script.js` 1739 | `impName`: strips a parenthesis and " begins" | Name rule in page code |
| `script.js` 464 | `ST_STOP`, 17 stop words for matching state day names | |
| `script.js` 1146, 1160, 197 | `"sky/Seasons and Sky"`, `"relig"`, `"celeb"`, `"world"` | Category ids and one respelled path |
| `script.js` 211; `template.html` 891-896 | `ROT`, the four rotation patterns and their pills | The comment argues they are definitions, not data |
| `script.js` 543, 603, 2228, 2401; `template.html` 941-943 | `teacher`, `manu`, `custom` | Repeats the `set` values of `mandated.tsv` |
| `script.js` 1611, 1571 | `AUTO_USE` ... `AUTO_MUST` weights; strategy names | Auto-plan: information only, no change proposed. `settings.tsv` holds the other `auto_*` values |
| `script.js` 1196 | `LADDER_STEPS = 3` | Card engine: information only |
| `script.js` 1944 | jsPDF URL and version | |
| `script.js` 326, 329; `template.html` 911-914 | First Friday default; 15th and last day; the four pay cycles | Pay rules in code |
| `script.js` 738, 1977, 2170, 2229, 2403 | Page size 100, search cap 60, 184-day range, 12 breaks | Limits |
| `template.html` 1001 | Source credits with the 2027 and 2028 calendarr links | Named in `rollover.md`, not in `data-debt.md` |
| `build/scripts/events.py` 13-17 | `TYPE_TOP`, `SKY` paths, `SCOPES`, `OFF` | File header says no data lives in it |
| `build/scripts/build.py` 16, 54, 78, 83 | Stop-word list in `norm`; `'dates_2027'`; `'Federally'`; `'sport/More Sports ...'` | |
| `build/scripts/taxonomy.py` 25, 111-112 | `STAGE_FOR_CLASS`; shift codes `fm`, `mm`, `m` | |
| `tools/state_merge.py` 21-26; `tools/state_synth.py` 17-57, 145-153 | Month, weekday and ordinal words; `NTH`; `ALIAS`; `FEDERAL_RULE`; `MOVABLE`; `SUPPLY`; `FLAG`; years | Tools outside the build |

The clearest candidates for a table are `holShort`, `ST_STOP`, the category ids and the mandated set keys. The rest
could be named in `data-debt.md` with a reason instead.

## Test coverage map

### What each test asserts

Engine (`engine.js`, 22 cases, hand-built 2027 calendar, no page):

- 9 fixture cases: for one anchor (MLK, Veterans Day, New Year, Christmas, a reminder taken as PTO, on Sat/Sun, Wed/Sun
  and Mon/Wed/Fri schedules) the core, its PTO days, the rungs each side, the level and break at rest, and named
  left/right combinations.
- 13 rule cases (Sat/Sun, Wed/Sun, Wed/Sat, 9/80, Mon/Wed/Fri, Tue/Thu, 2-2-3, 4/4, 24/48, 48/96, two long mandated
  breaks): for every federal holiday, at most three rungs a side, sides add, no PTO on a day off, no stranded workday,
  no break over 60 days, every break ends on a day off, nothing inside a long break, and the count of anchors.
- Gap: the tests call `ladderFor` with `keep` or a plain block. The page calls it only with `bare: true` and `held`
  (1341, 1347, 1355); those branches (1200-1201, 1246-1249) are reached only through Chrome.

Auto-plan (`autoplan.js`, 19 checks on `autoSolve` alone): budget per year, two workdays between picks, best total wins,
earlier on a tie, spread preference moves a tie and forbids nothing, cross-year cost, `ok()` obeyed, time balance.
`autoPlan` (offers, scoring, strategies) is reached only through P7, P8 and P10.

Page (`page.js`, 23 named):

| Case | Asserts |
|---|---|
| P1 | Event promoted on 01/06: Day details word, PTO, Selected, requests, both cards, chevron counts and text, band, A6, both centres, calendar clicks |
| P2 | Hand day 01/06: card and title, New Year's chevron, band title, Hand centre removes the card, split after a calendar click |
| P3 | Reminder 01/06: card at rest, PTO box in step with the day, band title, centres, calendar click, a chevron that buys across the reminder |
| P4 | Centre of each card in a boxed break releases only its own days; holiday centre with nothing bought does nothing |
| P5 | Cards read their own days; band and request read the break |
| P6 | Three cards in one break to MLK; no back chevron on MLK; band of three |
| P7 | Each strategy has 01/07-01/08 on offer; user's days unchanged; no offer lists a day twice; nothing stranded |
| P8 | Reminder on three dates, four strategies: a chevron of its card is on offer; its day unchanged |
| P10 | Exact days each strategy places at 10 and 15 days; Tuesday-off schedule results |
| N1 | A chevron day clicked off; outermost lit chevron steps down |
| N2 | Hand card centre; same after `applyScenario(snapshot())`; calendar click brings the card back |
| N3 | Reset in PTO Requests clears all PTO and cards |
| N4 | Hand days joining, band titles, chevron to MLK, MLK centre does nothing, Hand centre clears |
| N5 | Event to Holiday: day off, no PTO, ticked line; untick gives a card at rest |
| N6 | Events that load On Planner on a workday: card at rest, reads On Calendar, Selected 0 |
| N7 | MLK stepped in Events through four states; centre; calendar clicks |
| N8 | Reminder removed releases only its day |
| N9 | Plans in the v0.7.47 and v0.7.56 shapes load with the right kinds |
| N10 | Chevrons end at the first stop, with exact chevron text |
| N11 | Reminder's break extended to MLK: titles, band, centre |
| N12 | A chevron takes days on its own side only |
| N13 | Either card can buy the days between; only the buyer releases them |
| Reload | A plan written to `localStorage` reads back the same after a page reload |

Invariants I1 to I6 run after most steps: PTO drawn equals PTO held, one card per PTO day, band and card figures match
the calendar, header Selected equals PTO plus pre-approved, PTO Requests cards sum to the plan, reminder PTO box in step.

### Functions the named cases never run

Measured with Chrome's JS coverage over page load plus the 22 cases (`exp/page_cov.js`, `exp/covmap.js`): 83 of 384
named functions never run. Ranked by risk to a user:

| Risk | Area | Functions never run | Also run but never asserted |
|---|---|---|---|
| 1 | The request texts (the product's output) | `requestLines`, `planLines`, `bothLines`, `reqDay`, `fullDay`, `multTxt`, `closeReq`, `reqMsg` | |
| 2 | Scenarios | `scnShow`, `scnCopyTo`, `scnArm`, `scnRename`; the Reset handler | `scnKeep`, `scnWrite`, `scnLoad` (one reload only) |
| 3 | Starting date and its balance | `startSet`, `startAsk`, `startUnask`, `startToday`, `startIdx`, `isoOf`, `startPays`, `startEst`, `startVal`, `startBal`, `startPer`, `startLong` | `startScaled`, `balance` for a start year |
| 4 | Accrual and paydays | `payAnchor`, the rate box handler | `accrual`, `payDays`, `bizBack`, `balIn`, `renderInputs`, `renderMeter` (only Selected is checked) |
| 5 | State's days off | `stSet`, `stMap`, `stDrop`, `stFind`, `stFill`, `stBar`; the package handlers | `pkgOf`, `offBuild` for `STD`, `drawPkg` |
| 6 | Events row pills and filters | `takeSnap`, `putSnap`, `usReset`, `usNone`, `resetEvs`, `allOf > run`, `catRow > shut`, `openTo`; the search handler | `catRow`, `evList`, `topFirst` |
| 7 | Schedules | `pickSched`, `schedDefault`, `rotAt` (the sweep uses them; no named case does) | `weekPar`, `patFor` |
| 8 | Special PTO | `mandClick`, `pickMand`, `mandPreset`, `mandChanged`, `mandNote`, `mandParse`, `specialCard` and its rename and drop, `preName`, `preErr`, `spanTxt`, `ladderFor > wall` | `preRuns`, `preBuild`, `mandBuild` |
| 9 | Auto-plan undo | `autoUndo`, `holdLoad`, `untag` | `autoRoom` (never with Accrued) |
| 10 | Print and download | `printPdf`, `loadPdfLib`, `offer`, `blobSave`; the copy fallback | |
| 11 | Entry masks | `maskMDY`, `maskDate`, `persErr` | |
| 12 | Layout | `paintPanes`, `openDrawer`, `closeDrawer`, `setWidth`, `widthOf`, `leftMin`, `setTab` | `fixTops`, `paintTheme` |
| 13 | Other | `startRename`, `diagReport`, `byLeaf`, `idOf`, `breakAt` | `renderDetail` links and tags, `iconFor` |

No test anywhere moves the clock (CR-02).

### Proposed named cases

Each is one fixed sequence with fixed expected values, in the style of N1 to N13. None is a sweep.

| Title | What it asserts |
|---|---|
| T-01 Today inside the window | Clock 06/15/2027, a plan saved in 2026 with PTO on 03/03 and 09/08: both load; Selected is 2; a click on 03/03 changes nothing; a click on 09/08 releases it; no page error |
| T-02 The window has passed | Clock 01/05/2029: no cards, no PTO placed by a click, no page error |
| T-03 HR request, one year, granted | Two PTO days in 2027: the exact lines, weekday names and the balance sentence |
| T-04 HR request, two years, accrued, starting date | The exact two sentences and the pre-approved line; every line under the PDF width |
| T-05 My plan text | A break holding a holiday, a reminder, a leave day and a pre-approved day: each listed once, in order; totals equal the summary line |
| T-06 Two tabs | Tab A changes Plan A, tab B changes Plan B, tab A changes again: storage holds both (CR-01) |
| T-07 Copy to and Reset | Copy A into B: same PTO, reminders, state; change B, A unchanged; Reset A leaves B and the plan names |
| T-08 Row pill Custom | One event stepped by hand under Popular reads Custom; Default, All, None, Custom returns the event and its PTO day (CR-04) |
| T-09 State schedule across plans | The CR-05 sequence ends on Federal |
| T-10 A state round trip | Nevada: segment ticks Nevada Day in both years and Day after Thanksgiving; save and load unchanged; second click restores; clearing the state returns Federal |
| T-11 Holiday links, both years | Every federal holiday's Day details name is a link in 2027 and in 2028 (CR-03) |
| T-12 Accrued, semi-monthly | 15 days, 2 carried in: 24 paydays, 0.625 each, year ends on 17; third and fourth January days are ahead of accrual; summary and card lines say so |
| T-13 Payday dates | Semi-monthly 2027: 24 paydays, the nine moved dates as listed (01/29, 02/12, 02/26, 05/14, 05/28, 07/30, 08/13, 10/29, 12/30) |
| T-14 Bi-weekly across the year | 27 paydays in 2027, 26 in 2028, 14 days between the last and the first |
| T-15 Starting date | Start 07/01/2027, 5 future days, balance 3: Available 8; 2028 days 10 with the "from 07/01/27's rate" note; PTO before the date is pruned after Confirm |
| T-16 Leap day reminder | 02/29: 02/28/2027 alone, then both years, then 02/29/2028 only |
| T-17 Break across the year end | 12/27 to 12/30 and 01/03, 01/04: one break, Selected 4 and 2, one sentence per year |
| T-18 Damaged storage | The junk shapes of `exp/e4.js` load with no page error and leave the other plans intact |
| T-19 Storage refused | `setItem` throws: the footer line changes and the page keeps working |
| T-20 Leave/Shutdown presets | Teacher fills its rows; the long summer break is a wall (no card inside it); pressing the pill again asks for Confirm after an edit |
| T-21 Auto-plan Undo | Run, Undo: plan equals the plan before; run, change one day by hand, Undo: only Auto-tagged days go |
| T-22 Print fallback text | With `window.print` stubbed, the fallback is asked for and the message reads as written when the library cannot load |
| T-23 Search | "pizza" lists 11 rows in 2027; a click opens the event's list, marks the row and shows Day details |

## Complexity, as information

Measured by `/home/claude/review_out/code/complexity.js` (TypeScript parser). Cyclomatic is 1 plus each `if`, loop,
`case`, `catch`, `?:`, `&&`, `||`, `??`. "Own" leaves out nested functions, as ESLint does (ESLint agrees: `applyScenario`
105, `renderInputs` 53, `paint` 45, `refreshYear` 38). Lines here are long, so characters are given too. 384 named
functions in 2,433 lines. No refactor is proposed.

| # | Function | Lines | Span | Chars | Cyclomatic, own | With inner functions | Max nesting | Off limits? |
|---|---|---|---|---|---|---|---|---|
| 1 | `sugCard` | 87 | 1433-1519 | 8,425 | 5 | 98 | 4 | Card |
| 2 | `autoPlan` | 84 | 1612-1695 | 8,304 | 32 | 91 | 5 | Auto-plan |
| 3 | `applyScenario` | 68 | 2219-2286 | 6,818 | 104 | 126 | 5 | No |
| 4 | `ladderFor` | 55 | 1197-1251 | 4,003 | 16 | 48 | 4 | Card engine |
| 5 | `renderSchedule` | 54 | 626-679 | 4,922 | 29 | 50 | 4 | No |
| 6 | `buildInputs` | 45 | 371-415 | 4,228 | 4 | 29 | 5 | No |
| 7 | `renderBlocks` | 42 | 1787-1828 | 3,971 | 17 | 21 | 3 | No |
| 8 | `renderInputs` | 41 | 416-456 | 4,649 | 53 | 59 | 3 | No |
| 9 | `renderTree` | 37 | 896-932 | 3,901 | 16 | 24 | 4 | No |
| 10 | `planLines` | 36 | 1858-1893 | 3,231 | 32 | 34 | 4 | No |
| 11 | `renderSugs` | 34 | 1386-1419 | 3,020 | 21 | 25 | 4 | Card |
| 12 | `refreshYear` | 31 | 1102-1132 | 2,735 | 38 | 42 | 4 | No |
| 13 | `computeSugs` | 26 | 1333-1358 | 2,865 | 21 | 29 | 3 | Card |
| 14 | `renderDetail` | 26 | 1147-1172 | 2,706 | 11 | 29 | 3 | No |
| 15 | `renderMand` | 26 | 600-625 | 2,345 | 4 | 18 | 5 | No |
| 16 | `autoSolve` | 26 | 1544-1569 | 1,771 | 5 | 32 | 5 | Auto-plan |
| 17 | `catRow` | 23 | 765-787 | 2,966 | 29 | 46 | 5 | No |
| 18 | `sugCard > paint` | 20 | 1471-1490 | 2,376 | 44 | 44 | 2 | Card |
| 19 | `requestLines` | 20 | 1831-1850 | 1,923 | 17 | 17 | 2 | No |
| 20 | `ladderFor > side` | 19 | 1216-1234 | 1,024 | 14 | 16 | 3 | Card engine |

Eight of the twenty belong to the cards or Auto-plan. Much of `applyScenario`'s count is one default per saved field.

Speed, for reference (headless Chrome, 6,620 events, `exp/e6.js`): one change redraws in 19 ms (`holdSync` 10,
`refreshYear` 10, `renderSugs` 5, `renderTree` 6); with every event switched on, 38 ms, and a step in Events 88 ms;
Auto-plan 107 ms; search 3 ms per keystroke. No listener accumulates on a long-lived node over 20 redraws. Repeated
work exists (`anchorDays` three or more times per change, `accrual` three times, the visible-row scan twice, two full
renders in `applyScenario`, a full calendar refresh on each chevron hover) and none of it is slow enough to act on.

## Checked, no finding

- Script injection: `<img src=x onerror=...>` and `"><svg onload=...>` typed as a reminder name, break name, pre-approved
  name, leave name, scenario name, search text and state field; and the same strings planted in stored data (names, ids,
  dates, state code, strategy). Nothing ran; no element was created (`exp/e2.js`). Every `innerHTML` sink that takes
  typed text goes through `esc` (24); the rest use `textContent` or `value`. `esc` does not escape `'`, and every
  attribute it fills is double-quoted.
- Dates: no `new Date(string)` and no `toISOString` in `script.js`. Day numbers round-trip for all 738 cells in eight time
  zones including Honolulu, Kiritimati, Lord Howe and Sao Paulo; DST days are right; NDAYS is 731; 02/29/2028 exists.
- Holidays: all eleven federal dates and their Friday and Monday observed rows for 2027, 2028 and 01/01/2029 match the
  Federal Reserve and OPM rules.
- Stored data: twelve damaged or old shapes load with no error (`exp/e4.js`). `setItem` throwing and `localStorage`
  denied both leave the page working and change the footer line.
- Build: two builds, one with another hash seed, are byte-identical; the tracked `data2.js` equals a fresh build;
  `events.tsv` is unchanged by a clean build. `state_synth.py` reproduces `synthesized.tsv` exactly.
- Tree ids: 151 row keys, no collision. No `<` or `>` in any event name.
- Print: an 80-day plan prints to 11 pages with every line present. Copy with no clipboard selects the text and says so.

## Matches a recorded decision

- Past PTO days are kept, not pruned (PTO-005, chat 7).
- A PTO day is "ahead of accrual" only when the rounded balance goes below zero: a full day taken with 0.5 or 0.625
  accrued is not flagged; with 0.4 it is (PTO-095, decision 1 and v0.4.t).
- Carryover is 0 in every year until typed; 2027's remainder does not carry into 2028 (PTO-095, v0.4.v).
- Semi-monthly and monthly paydays move back off weekends and federal holidays; weekly and bi-weekly do not move, and the
  default first payday is 01/01/2027, a holiday (PTO-095, v0.4.v and v0.4.w).
- Paydays and the pay cycle show in Granted too (PTO-095, v0.4.u).
- Typing 0 future days for a start year makes the next year's days 0, with the note "from 07/01/27's rate" (PTO-132,
  `startScaled`). Worth a look in Granted, where 0 is the natural entry.
- A 02/29 reminder sits on 02/28 in 2027 (as built; no decision found against it).
- A scenario saved under another year window is not read (PTO-009; `rollover.md` step 7).
- Alabama's and Mississippi's Confederate days appear as unticked state rows (PTO-221; display is PTO-217).
- Hooks are local only; a server-side test run was declined (chat 46).
- Three names or more in a break title give the month ("December-January Break" across the year end) (D8, R15).
- "Jan 6 - Jan 6" on a one-day card is PTO-206; the break boxed twice across the year end is PTO-211.

## Proposed backlog rows

| Area | Version | Title |
|---|---|---|
| Planner | 0.7 | Two tabs of the page overwrite each other's plans: write only the plan on screen and follow changes from another tab |
| Maintenance | 0.7 | Page test with today inside the window: past PTO days, the HR request and the cards after 01/01/2027; Lief to rule on each |
| Calendar | 0.7 | Day details: the 2028 federal holidays have no link (links.tsv is keyed by year) |
| Calendar | 0.7 | Events row pill: a change by hand reads All or None where everything is on or off, and cannot be restored |
| Planner | 0.7 | Employer Holidays: the state schedule's second click goes back to another plan's holidays |
| Planner | 0.8 | PDF fallback: wrap request lines that run past the page edge |
| Maintenance | 0.7 | Build: stop on a failed step before the id registry is copied back; refuse a bad date or an extra cell in a source table |
| Maintenance | 0.7 | Hooks: a new row's decisions file must be in the commit; a record commit may change only the rows it cites; pto set validates before writing; orient reports missing hooks |
| Maintenance | 0.9 | state_merge.py: guard the table and keep the hand edits in a corrections table, or retire the script; retire sample_workbook.py |
| UX | 0.8 | Events lists: date column width follows the years shown; search says when more than 60 match; a state schedule equal to Federal is not offered as its own |
| Maintenance | 0.9 | Hygiene: unused CSS, symbols and META fields, stale comments, data-debt.md and rollover.md level with the code, build.sh and .gitignore |

CR-11 needs no new row: it is PTO-032.

## What was not done

- jsPDF could not be loaded (no network), so CR-06 rests on measured Helvetica widths, not on the library.
- Print and download were not exercised inside the Claude artifact viewer.
- The generated sweep was not run, as instructed.
- Experiment scripts are in `/home/claude/code_scratch/exp/` (`h.js` harness, `e1.js` to `e16.js`, `dead.py`, `afm.py`,
  `page_cov.js`, `covmap.js`); the complexity script is beside this report.
