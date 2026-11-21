# STATE — PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/21/2026 (chat 33 open: 0.6 closed and 0.7 current; the two threads are retired and
`docs/data-sources/EVENT-DATA-STATE.md` is merged into this file and removed).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.6.x**, version id `1795224470-dca5`, sha256 `88676a3a...2eb1cba6bfe403659e66d` (checked against
  `list_files` after the publish, chat 32). The next publish label is **v0.7.a**; Lief, chat 32: past .z a label takes a suffix (v0.6.z.1) (labels carry the backlog version being worked). Labels carry the backlog
  version being worked (Lief, chat 28); v0.4.y and v0.5.a are the same page.
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## 0.7: event data and event cleanup (current)

Rows, in the Order column: PTO-122, PTO-123, PTO-139, PTO-017, PTO-018, PTO-006, PTO-090, PTO-019.
Lief decides the order and scope: propose, do not build. Reference for the data work is in
`docs/data-sources/` (`README.md` there lists the files, how fetching works and the registry gaps);
the reasoning is in `decisions/PTO-122.md`.

Nothing from the data work has entered `build/`. The page still ships the calendarr list as it was:
8,726 of 10,015 rows, 4,484 distinct names (4,361 after the page's dedup), no source cited for any day.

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

**Rules that carry over.** Names and dates only are taken from any source; no descriptions are copied.
Aggregators are finding aids and link targets, never the attesting source. Unattended fetching (Lief,
chat 25): fetch only URLs returned by a search, linked from a fetched page, or pasted by Lief; if a
fetch is denied, prompts or times out, record the entry as unread and carry on.

**Waiting on Lief.** The reasoning for 3, 4 and 6 is in `docs/data-sources/reuse-assessment.md`.
1. Close phase 1, or say what else it needs.
2. Run the origin search over the whole list? About 90 agent batches of 50 for 4,484 names; the 317
   marked names first would be about 7. Lief finds the session model overweight for it. Proposed:
   Sonnet, or Haiku after one 50-name trial compared with `origin-test/results.tsv`.
3. Unknown-origin days (36% of the sample): ship flagged as unattested, hold, or drop the ones that look invented.
4. Claimed-rights days: exclude, or ask permission. Wellcat is the clear case (76 of its 85 days are in
   the list) and gives a contact address.
5. The per-entry fields, tiers and entry-model additions in `docs/data-sources/schema-proposal.md`, all still
   proposed. PTO-139's attribute goes into the same tables, so the two are designed together.
6. License for the project's own data file (CC BY-SA 4.0 proposed); whether a donation button makes the
   page commercial for the non-commercial sources.

**Still to do, no decision needed.**
- Claimed-rights screen beyond Wellcat: the founded-day lists of National Day Calendar, National Today
  and National Day Archives. nationaldaycalendar.com refused every fetch in chat 25 (7 of 7), so Lief
  opening the page and pasting its text is the likely way in.
- `origin-test/results.tsv` is agent output, checked only in total. Spot-check before relying on a row.
- Data defect: Yom Kippur 2027 sits on Oct 10 in the data; the day is Oct 11. Hanukkah is one day in the data.
- Open gap 6 below: data items pinned in chats but never added to the tables.
- For PTO-139: `build/source/important.tsv` and `META.important` are in place and empty, and `anchorsOf`
  reads them. Undecided since chat 29: whether an Important day names a break only while its category is
  shown on the calendar; and the default Important set needs a decision before a public release.
- For PTO-090: the review covers sixteen holidays (five have no icon) and moves `BANK_ICON` into
  `icons.tsv`. `docs/data-debt.md` says its page-code exceptions migrate at 0.7.
- For PTO-019: `--warn` carries two meanings (the Reset confirm and over-allocation).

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
6. **Data items pinned in chats but never added to the tables** are still to be caught up. That is 0.7 work;
   no list of them exists, so the catch-up starts by searching the chats.
7. PTO-119's two readings (Wed/Sun for his "Wed/Sat"; the week boundary on schedules without Sunday
   off) were never discussed separately. PTO-117 replaced that card, so they matter only if the old
   engine is restored.
8. `mockups/` predates the ladder model and is history only. On Lief's disk, `projects-000.zip` and
   `Claude outputs/` are ignored by git; the zip holds his other projects too and can be deleted.
