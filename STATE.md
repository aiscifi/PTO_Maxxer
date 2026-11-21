# STATE — PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/21/2026 (close of chat 33: one state file; 0.7 order set; event structure approved; v0.7.a live).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.a**, version id `1795282768-85ea`, sha256 `52911751...2327bcb006fa` (checked against
  `list_files` after the publish, chat 33). The next publish label is **v0.7.b**; Lief, chat 32: past .z a label takes a suffix (v0.6.z.1) (labels carry the backlog version being worked). Labels carry the backlog
  version being worked (Lief, chat 28); v0.4.y and v0.5.a are the same page.
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## 0.7: event data and event cleanup (current)

Order and scope decided by Lief in chat 33 (11/21/2026); the Order column holds it. Reference: `docs/data-sources/`.
Live is **v0.7.a**: Yom Kippur on the day in both years, Susan B. Anthony Day restored for 2027, Wellcat's 76
days removed (9,867 event rows, was 10,015). Everything else in the page data is as it was.

**Next: build the event structure (PTO-155). Approved by Lief, not started.** The cause it fixes: a row is a
day, a name and a category path, the place sits in the path, and nothing identifies an event, so one event in
N states is N rows and one event in two categories is two. Four tables, all in `decisions/PTO-155.md`:
Events (permanent id, name, aliases, one home category, type, scope), Place tags (many per event, with a
day-off marker), Dates (event, year, date, optional place), Curation (Lief's decisions as rows, applied after
the sources are read, so a re-import cannot undo a review). First curation rows are his decisions on State &
provincial and State & local, listed in that file. Propose the table layouts and the page-data shape before
building; the page must behave the same apart from those decisions.

Then, in order:
1. **Category reviews** (PTO-017, PTO-018): Claude pre-screens a category (same name in several paths,
   near-duplicate names on a day, a missing year, national and state overlap, eve-dated Jewish holidays),
   Lief reads it, decisions become curation rows. Order: Abroad, Religious, Common, US observances, Sports,
   Months, UN, Awareness, then Fun & novelty by rule. State & provincial and State & local are done.
2. **PTO-157,** legal holidays and statehood days for every state and DC, from the statutes; Patriots' Day check.
3. **PTO-139,** the Company / Important / Event attribute on the Events table; `EXTRA_DEF` and `PKGS` move to
   tables with it. Open from chat 29: whether an Important day names a break only while its category is
   shown; the default Important set. `important.tsv` and `META.important` are in place and empty.
4. **PTO-159,** evaluate asking the user's state so state day-off holidays reach Employer Holidays or PTO Maxxer.
5. **PTO-156,** attribution list by source in Sources and Notes, with a small UX review.
6. **PTO-006** (now also: group by month or place; one search result per event), then **PTO-090** (sixteen
   holidays, five with no icon; `BANK_ICON` to `icons.tsv`): Lief reviews both after the cleanup.
7. **PTO-122, last:** origin search over the whole list, unknown-origin days, the claimed-rights screen beyond
   Wellcat, full license review. Lief, chat 33: provenance is 'likely a non-issue - or a very, very thin
   issue'; function first. Until it runs, every event in the tables is assumed used.

**Decided in chat 33.** Phase 1 closed. Data file license CC BY-SA 4.0; non-commercial sources are link
targets only. No chat search for pinned data items. PTO-123 moved to 2.0 as "Non-US countries"; PTO-019 to
0.8; PTO-158 (state election days) new at 2.0. The 200-event sample workbook is retired; `tools/sample_workbook.py`
is kept for its category sheet. Hanukkah stays one 'begins' entry until the Dates table gives it a span.
`DROP_TAIL` moves to a table with PTO-155.

**Rules that carry over.** Names and dates only are taken from any source; no descriptions are copied.
Aggregators are finding aids and link targets, never the attesting source. Unattended fetching (Lief,
chat 25): fetch only URLs returned by a search, linked from a fetched page, or pasted by Lief; if a
fetch is denied, prompts or times out, record the entry as unread and carry on.

**Waiting on Lief:** nothing. The structure build opens the next chat.

## Earlier versions and page notes

**0.4 is closed** (Lief, chat 27). PTO-095 (PTO Inputs panel) is Done at v0.4.x: Granted and Accrued,
per-year ledgers, pay cycles, paydays on the calendar, the ahead-of-accrual flags. Its rulings are in
`decisions/PTO-095.md`. PTO-130 (Mandated days off opens on Custom with a blank row) is Done too.

**0.5 is closed** (Lief, chat 28: "All approved subject to iteration in v0.8"). Live is **v0.5.c**.
Done in chat 28: PTO-108 (`docs/patterns.md`, the pattern inventory), PTO-106 (left-pane tabs Inputs /
PTO Maxxer / Events, year pills on Employer Holidays and PTO Maxxer, inner caps removed, 6px scroll
bars), PTO-135 (collapsible panes with a chevron handle on each boundary; Expand calendar and Close
panel are gone; the right handle shuts the drawer), PTO-136 (option C selected look with token `--pick`,
8 type sizes with body at 15px, 4 radii, one pill size). PTO-082 and PTO-124 are merged away.
All four are open to another round in 0.8, with the pane and header rework (PTO-113, PTO-128).

**Any new visual work starts from `docs/patterns.md`** (README "Session procedure" step 5): reuse a
pattern, keep to "The selected look" and "The scale", add a new pattern in the same commit. Ten
divergences are still listed there for PTO-134 (compact style guide, 0.9).

**0.6 is the function version, one version, order set by Lief (chat 29); he expects 2-3 chats.**
0.7 is event cleanup and 0.8 is polish. The order of work for all three is the Order column of
`backlog.tsv` (`pto set PTO-NNN order=N`), shown by `pto orient` and the workbook; approved by Lief.

Done in chat 29: PTO-067 (a break is named for every Employer Holiday it holds, else its month; the
Important set in `build/source/important.tsv` was tested with Easter and the Jewish leaf, then emptied
at v0.6.b by Lief's decision; PTO-139 in 0.7 is the permanent fix) and PTO-140 (PTO Inputs collapsed at
load). PTO-016 and PTO-099 are Rejected by Lief; PTO-055 and PTO-121 are Merged.

Also done in chat 29, at v0.6.c: PTO-015 (days off per PTO day on the PTO Maxxer card, the break card
and the summary), PTO-141 (right pane tabs: PTO Requests, Day details) and PTO-142 (one 2px line level
across the three panes, `--bar`; legend reads "Holiday").

At v0.6.d: PTO-143 (Day details lists the other categories in full, astronomical and religious first,
fun last), the search box shortened, and the holiday tag reads "Holiday". PTO-144 is new in 0.8 (header
and PTO Requests need 2027 / 2028 values; UX to be determined).

Lief approved everything through v0.6.d and all its assumptions at the close of chat 29.

**Chat 30, all of it reviewed by Lief on the live page through v0.6.n.**

Done and approved: PTO-137 with PTO-138 at v0.6.h (My plan text beside the HR request; View opens a window, `#reqwin`,
titled PTO Summary, with both texts, Copy and Print; View `#view` and Reset `#clear` sit above the summary; Print falls back to
a PDF where the viewer swallows the print dialog). PTO-132 at v0.6.n, PTO-092 merged into it.

**Starting Date (PTO-020, PTO-013), design approved in chat 30, three steps; steps 1 and 2 are built and approved.**
- Step 1: the Starting Date panel (`#p-start`: `#st-ny` Full Year, `#st-date` Specific Date, `#st-in`, `#st-today` calendar mark);
  `S.start` ({d, bal, per}), `ST`. With a date set, the start year's row in PTO Inputs is headed by the date and holds Future PTO
  days and Carryover; typed future days work out the next year's days by calendar days (`startScaled`). Months and Employer
  Holidays before the start are greyed; the calendar opens on the start month. A change that would lose something asks for a
  Confirm click (`startAsk`, `#st-ask`). The header shows a group per year (`#mg2027`; PTO-144, whose PTO Requests half is open).
- Step 2: pre-existing PTO (`PRE`, `PRENAME`, `#pre-form`, `#pre-a`, `#pre-b`, `#pre-list`, `#preblocks`, `.day.pre`, `--pre`
  teal). First day and optional Last day, every mode, nothing before the start, six months at most. It comes off Available, stays
  out of the HR request and the totals, has thin grey cards with editable titles under the breaks, and survives the PTO Requests
  Reset. A break that counts one among its days off says so. PTO Maxxer built no card across one until PTO-148 (v0.6.u).
- Step 3 (v0.6.p, approved): a part start year says so in the list headings (`yearFrom`) and in both request texts (`startPart`, `startLong`); the HR
  request adds one sentence for a year holding pre-approved days. PTO-020 and PTO-013 are Done.
- mm/dd/yy fields share one mask (`maskOn`): slashes typed for you, caret kept, overwrite in a full field. A calendar day click
  no longer switches the right tab.

**PTO-149, Special PTO: Done (v0.6.q, approved).** Panel `#p-special` after PTO Inputs; pills `#sx-pre` and `#sx-mand`, view state `SX`. 'Pre-approved' and
'Leave/Shutdown' are the user's words; the code names PRE and MAND are unchanged. PTO Requests is one list (`specialCards`, `specialCard`).

**PTO-151, tune-ups: Done (v0.6.s).** The page opens on PTO Maxxer with both years on; a year off there leaves the masthead (`renderMeter` reads
`YF.sug`). Starting Date is titled Calendar View (ids still `p-start`, `h-start`). Search and the notes live in the Events tab. Leave/shutdown days
are violet (`--leave`). Lesson: test what is drawn (width, computed display), not the `hidden` attribute.

**PTO-129 (accrual rate) and PTO-148 (PTO Maxxer builds on Special PTO): Done (v0.6.u, approved).** PTO-129: one rate box per year,
`#pin-rate<year>`, Accrued only; typing a rate rewrites that year's days and keeps no state. PTO-148: `PREOK` (rebuilt by `preBuild` at the top of
`ptoChanged`) makes a pre-approved run of up to mandated_long_days (7) a day off for `regOff`; longer is a wall. Short leave entries and short
pre-approved runs anchor card groups in `computeSugs` (gkey `s:`); a card counting pre-approved days says so (`.pnote2`). The ENGINE block is unchanged.
PTO-133 is Rejected: the tool helps people spend PTO, not conserve it. PTO-152 is new at 0.8 (a collapsed section shows its configuration).

**0.6 is closed** (Lief, chat 32; `pto close-version 0.6`, 21 rows to the closed tab). Live is **v0.6.x**. Auto-plan picks Important days up through the
cards with no change of its own once PTO-139 lands.

**Chat 32, Auto-plan (PTO-022, PTO-021) and PTO-153: Done at v0.6.x, approved and closed by Lief.** `#auto` under `#yp-sug`: `#au-strat`, `#au-n`
(Days to Use/Year), `#au-go`, `#au-msg`, `#au-undo`. `S.auto` ({k, n}) and `AUTO` (the days it placed) are saved per plan. `autoSolve` sits between the
AUTOPLAN markers and is tested by `tools/tests/autoplan.js`; `autoPlan` builds the offers (every card position, and a long weekend beside every block of
days off) and scores them in three tiers (`AUTO_USE`, `AUTO_BAND`, days off less the gap preference); `autoRoom` is the accrual rule, which wins over using
every day; `autoSync` makes a break changed by hand the user's. Gap weights and bands are in `settings.tsv` (`auto_*`, `META.auto`). Since v0.6.x a
PTO Maxxer card is taken whenever a break with PTO covers its block (`renderSugs`: `cur` for a ladder step, `seg` for any other break), and the masthead
counts pre-approved days in Available and Selected (PTO-153). Raised by Lief and not built: favoring one of Thanksgiving, Christmas, New Year; a
carryover use-by date (03/31). PTO-154 is new at 0.8 (Auto-plan as its own section, collapsed by default; Lief sees it and the cards as equal
routes, the cards the more personal one). Known and unruled: Extended and Weeks fall in January when breaks tie, since a tie goes to the earlier.

**PTO-145 (open, not reproduced; moved to 0.9 for re-review by Lief, chat 31):** the right pane and the masthead tools right of Plan A went dead for Lief three times until a
refresh. Ctrl+Alt+D on the page writes a state report to the bottom left and the clipboard; ask him for it when it recurs. Lead and
what was tried are in `decisions/PTO-145.md`. Remove the report code when the row closes.

Lief says "Decisions", not "Rulings".

Page test for the left pane: the pane is `#lpane` (not `#left`, which is the masthead's Remaining figure);
tabs `#ltabs [data-t=inputs|maxxer|events]`; pane handles `#ph-left`, `#ph-right` (`body.lc`, `body.rc`, `body.xp`); year pills `#yp-legal button`, `#yp-sug button`. Headless
Chrome hides scroll bars unless launched with `ignore_default_args=["--hide-scrollbars"]`.

Moved by Lief in chat 28: PTO-013 to 0.8 as a co-requisite of PTO-020 (its 2027 / 2028 pills were then built
under PTO-106; the row keeps the rolling-window part); PTO-014 (density
shading) to 0.8. New: PTO-134 (compact style guide, 0.9), which starts from the divergences in
`docs/patterns.md`.

New at 0.8 in chat 27: PTO-128 (left pane as a guided flow), PTO-129 (pay and accrual defaults by
schedule type), PTO-131 (join the stripe across connected days off), PTO-132 (mid-year start with
pre-booked PTO, beside PTO-020), PTO-133 (accrual cap).

New at 0.8 in chat 26: PTO-125 (mark the year break in the calendar view). PTO-124 is merged into PTO-106.

Lief (chat 26) wants the header and scenarios UX revisited: PTO-113 at 0.8, which now also holds the two
Reset buttons.

Lief reviews on the real page, so publish early and expect rounds; PTO-117 took five.

## Open gaps

1. **`build/work/data2.js` is a build product held as source.** It is the 411 KB data block, on lines
   about 395 KB long. Never print it. `./build.sh` reproduces it byte for byte, so whether it stays
   tracked is undecided. `build.sh` does `rm -rf work`: run it as `README.md` says and restore `build/work`.
2. **The engine test covers the engine only.** `tools/tests/run` (PTO-111) runs on every commit. A
   headless page test (playwright and Chrome are in the cloud workspace) has been written twice and
   never kept; it belongs under `tools/tests`.
3. **The reference files in `docs/`** (`behavior`, `layout`, `open-items`, `public-release`, `build`,
   `data-tables`, `what-it-is`, `competitors`) date from chat 13. Correct one when it is next touched.
   On procedure, `README.md` wins.
4. **Inside the Claude artifact viewer, browser storage is less dependable** than on an ordinary site
   and can come back empty.
5. **`docs/rollover.md` was written from the scripts, not from a run;** dropping the first year is untested.
6. Closed by Lief, chat 33: no catch-up of data items pinned in chats.
7. PTO-119's two readings (Wed/Sun for his "Wed/Sat"; the week boundary on schedules without Sunday
   off) were never discussed separately. PTO-117 replaced that card, so they matter only if the old
   engine is restored.
8. `mockups/` predates the ladder model and is history only. On Lief's disk, `projects-000.zip` and
   `Claude outputs/` are ignored by git; the zip holds his other projects too and can be deleted.
