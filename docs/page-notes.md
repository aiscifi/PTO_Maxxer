# Page notes - what was built, version by version, with the names in the code

Moved out of `STATE.md` at the close of chat 33 (11/21/2026) to keep the session open light. Read this
before changing or testing the page; it is not needed for record or data work. It holds the element ids,
state names and function names behind each feature from 0.4 to 0.6, and the page-test notes. Add to it
when a build introduces names a later session will need. Why a feature is the way it is: `decisions/`.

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
refresh. The Ctrl+Alt+D state report was removed at v0.8.64 (Lief, chat 70). Lead and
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

**0.7, v0.7.b (chat 34, PTO-155).** The page reads `EVT` and `DT` in one loop near `BYDAY`; a day entry now carries `id` and
`pl` (the place label, state and province names in full, built by `placeLabel`). `placeOf(e)` is the label or, for Public
holidays abroad, the country leaf; `srcTag` and the search key use it. A label with a comma takes `.src.pl` so it wraps.
`occName` reads `META.short`. The `region` category is gone. Before/after check used for this build: decode both data
blocks to (day, name, category, popular, source, aliases) and diff; every difference must trace to a `curation.tsv` row.

**v0.7.d (chat 34, PTO-155, PTO-161).** A day entry is an `Ent`: `home`, `ps` (home and other lists, in category order), `tier`,
and getters `path` and `top` that return the first checked list, else the home, so every older call site still reads `e.path` and
`e.top`. `visible` is true when any list is checked. `countOf` counts distinct entries and `countRange` turns the number into the
range shown in Show on calendar (`META.buckets`). `plS` is the state label shown while a place list (`META.placeLists`) the event
is in is checked; `pl` always shows. Icons: `iconFor` takes tier 1 and 2 as well as the Common section. Break naming still reads
`important.tsv` (empty) and not the tier: that waits for PTO-139. Page checks used: `visible` entries by day, old page against new,
by default (must be identical) and with every list checked.

**v0.7.e (chat 34).** `renderTree` starts with the fixed US Holidays row (`.node.fixed`, `#cat-us-hol`, checked and disabled).
Days in your selection lists visible federal holidays too (`US_HOL` is their category text), is filtered by `YF.sel` (pills in
`#yp-sel`), and a row is `.sw`, `.tx`, then `.l2` holding `.dt` and `.leaf`. `countRange` prints an upper bound. A federal
holiday can carry `al` from the `aliases` column of `bank_holidays.tsv`.

**v0.7.g (chat 35, PTO-163, PTO-164).** Tiers are 0 to 4 (`docs/data-tables.md`); `iconFor` takes tiers 1 to 3. The US Holidays row is
an ordinary checkbox (`#cat-us-hol`, state `US_ON`, in memory like `SEL`, not saved with a plan). `bankShown(id)`: one of the eleven
federal holidays (`FED11`) on its own date always; an observed alternate or a non-federal employer day (dat, ce, nye) only while on
in Employer Holidays. `visible` for a holiday is `US_ON && bankShown`; Day details and search read `bankShown`. Shading, `bankAt`, break
names and PTO Maxxer still read `S.bank` only. Page checks used: visible entries by day, old page against new (every difference
traced to a curation row or to a federal holiday's own date); Memorial Day switched off stays labeled and is a workday; the row
unchecked leaves 0 holiday entries and the shading in place.

**v0.7.h (chat 35, PTO-165, PTO-155, PTO-163).** A row of Days in your selection takes class `t0` to `t4` and its name sits in `.en`,
which carries the tier cue (CSS beside `.sel-list .leaf`). The lead-in day has `tier: 1`. Common calendar days has two leaves, Popular
days and Seasons; `SKY` in the page is Astronomical events and Seasons. Curation has an `unalias` action. The Mardi Gras icon rule is a
prefix match, since the event is now named Mardi Gras (Fat Tuesday).

**v0.7.i (chat 35, PTO-163, PTO-165, PTO-155).** `EVT` has a tenth field, solemn; `srcTag` adds a `solemn` chip wherever an event's
chips are drawn. A federal row in Days in your selection (`button.t0`) has an inset outline as well as the bold underlined name.
The second leaf of Common calendar days is Seasons and Sky (`SKY` in the page).

**v0.7.j (chat 35).** The solemn mark is the `#i-ribbon` symbol in a `.sol` span (labelled for screen readers), drawn by `srcTag`.
A row of Days in your selection shows `iconFor(e)` after the name. `selRows()` is the one count: it fills Show on calendar's
"N shown" and the list's "N days", so both follow the list's year pills; `refreshYear` calls it. Day details adds a `.tag.pay`
when `accrual().pay` has the day.

**v0.7.k (chat 35).** Category titles read "and": `taxonomy.py` respells ' & ' as ' and ' in `PATHS`, the category names, `placeLists`
and the important leaves as it writes the page data; every source table keeps '&' in its paths, so curation and settings rows are
written with '&' as before. In Days in your selection the title line is a flex row: `.tl` (name and chips) and `.ri` (icon, ribbon)
at the right; `srcTag` is `chipTag` plus `solTag`.

**v0.7.l (chat 36, PTO-163, PTO-155, PTO-169).** `bank_holidays.tsv` has a `marks` column; `solemn` there becomes `sol` on the `META.bank`
row and `solemn` on the federal page entry, so `solTag` draws the ribbon for Memorial Day. `YF.sel` starts as `[YEAR]`. Full moons are
tier 4 in Seasons and Sky. Page checks used: pills at load, the ribbon in the Memorial Day row, no `.sol` outside the lists.

**v0.7.m (chat 36, PTO-162).** Data only: 35 rows in `sports.tsv`, curation 270 to 272. No page code changed. Page check used: every
`top === "sport"` entry listed with its date, list and tier; 105 rows at load, as before.

**v0.7.n (chat 36, PTO-172, PTO-170, PTO-139, PTO-162).** Tiers are 1 to 5 (`META.tiers` has the names; row classes `t1` to `t5`).
`META.extra` and `META.pkgs` replace the literals behind `EXTRA_DEF`, `PKGS`, `FED11`. `PIN` (Set of leaf paths, saved as
`snapshot().major`) and the `Ent.tier` getter over the stored `t0`: a pinned list reads as `T_MAJOR`. `anchorsOf` names a break from
shown entries at `tier <= T_NAMES`; `filtersChanged` calls `renderBlocks`. A leaf row in the tree is `.node.leaf` with `.lp` holding
two buttons (On calendar carries the old checkbox id; `.mj` is the pin). Page checks used: all entries against v0.7.m (tier one
higher, nothing else) before the data changed; BANK and every schedule map identical; titles with Popular days on, off, and
Football pinned; 105 rows at load.

**v0.7.o (chat 37, PTO-172, PTO-139, PTO-162).** `T_NAMES` is 2: tiers 1 and 2 name a break and anchor a card. `anchorsOf` keeps only the
highest tier present; `obsTitle` shows one or two names and `monthSpan(x)` for three or more. A federal page entry's `tier` is a getter:
1 while the holiday or its observed alternate is on in Employer Holidays, else 3. `computeSugs` adds event anchors (`gkey` `e:<day>` on
a PTO workday, `e:b<block start>` on a day off; skipped where a holiday anchors the block). `iconFor` reads `t0`, so a pin gives no icon.
`#i-football`. Page checks used: visible entries old against new (only the two Super Bowl rows differ); titles on Federal, All and
Essential; cards at load (Easter, Mother's Day added); Football pinned.

**v0.7.p (chat 37, PTO-162).** Data only: 14 rows added to `sports.tsv` and one projected row confirmed; new subcategory Cricket. Page check used: every new row listed with its day, home and tier (all 5); no page errors.

**v0.7.q (chat 37, PTO-162).** Data only: 54 rows added to `sports.tsv`, eight new subcategories. Page check used: 159 sport entries by subcategory, all tier 5 but the Super Bowl; 208 visible at load, unchanged; no page errors.

**v0.7.r (chat 37).** A federal entry outside the Employer Holidays set is tier 2 (getter), and the event-anchor loop in `computeSugs` takes it (`e.bank && e.tier === 1` is the only bank case skipped). `sports.tsv` has a third status, `reported`. Caveat line added under Sources and Notes. Page checks used: Essential set, MLK day as PTO gives the card 'MLK · Jan 18' and 'MLK Break'; 174 sport entries; 208 visible at load.

**v0.7.s (chat 37, PTO-162).** Data only: 83 rows added to `sports.tsv` (75 projected). Page check used: sport entries by year, projected count, 208 visible at load, duplicate scan by name and year (the two London Marathon rows in 2027 are its two days).

**v0.7.t (chat 37, PTO-172, PTO-139, PTO-174, PTO-175, PTO-176).** `SEL` and `PIN` are gone. `LEAF` (subcategory clicks) and `EVS`
(event clicks) hold states; `Ent.tier` resolves them over `t0`; `visible` is `tier < T_OFF`. `EV_OF` and `BY_ID` index one entry per
event; `POP` is the Popular Calendar Days rows. The tree is `stRow` (one button per row, class `s-off|on|major|mixed|official`);
`treeRow` for categories, a category with one list is one row. `filtersChanged` now recomputes the cards. A plan saves
`cal: { leaf, ev }` and still reads the old `major` list. `anchorsOf` returns names ranked by tier then date with `.many`; the
holiday card label follows it. Day details rows (`li.step`) step one event. Page checks used (`t3.py` in the session): 106 entries at
load (the 208 before, less the new and quarter moons); Christian row Off, On, Major, Off and Reset; Seasons and Sky two states;
Popular header off and back; Football Major gives Super Bowl cards and they clear; Day details steps the Super Bowl; no page errors.

**v0.7.u (chat 38, PTO-175, PTO-162).** `POP_MD` holds each Popular Calendar Days row's first date as month * 100 + day; the rows sort by it under
`h4.tree-mo` month headings (the 15 full moons are one row, under January). Data: 2028 Belmont is the projected row on 06/10; African Games
begin and end rows. Page check used (`t.py` in the session, against a build of v0.7.t): 41 Popular rows and 105 shown entries, both unchanged;
row order by month; Preakness, Belmont and African Games dates; no page errors; light and dark screenshots.

**v0.7.v (chat 38, PTO-177).** The Days in your selection panel is gone; `#yp-sel` and the count (`#vis-count`) sit in Show on calendar.
`catRow` draws a category or subcategory row (click toggles `OPEN`; Reset while open); `evList` draws the days under it in a
`.sel-list.in-tree` box (`data-key`), 100 at a time (`PGL`); `rowsOf(test)` gathers `[day, entry]` in the years of `YF.sel`; `stepKey`
steps one row (`e<id>` an event, `b<bank id>` a federal holiday, `xin` the lead-in day). `US_HID` replaces `US_ON`. `KEEP` holds rows
stepped Off inside Days in your selection until it closes. `LEAF` stays empty: `restore` turns a saved subcategory state into event
states. `POP` is a plain list. Gone: `stRow`, `treeRow`, `stateOf`, `stepLeaves`, `setLeaf`, `countOf`, `countRange`, `canMajor`, `POP_MD`,
`renderSelList`. Page checks used (`t2.py` in the session): 68 shown at load on 2027; twelve top rows; US Holidays list with
12/31/2026 first and 01/01/2029 under 2028; lead-in Off and Reset; Football lists 7 in 2027 and a click raises the count;
everything Off leaves nothing shown; Seasons and Sky Reset restores 25 full moons; no page errors; light, dark and 420px.

**v0.7.w (chat 38, PTO-177).** `catRow` takes `all` (`allOf(evs)`: the All / None pill, `.clr.all`; Reset is `.clr.rst`). `LASTROW` gives
the last row clicked `.node.last` (outline). `CUR` is the marked item row: the tree click handler marks first (Day details tab, day
centered) and steps only the marked row. `placeOf` no longer shows `plS`. First row titled "Events Selected for Display". The
`added` source tag is blank in `sources.tsv`. Page checks (`t3.py` in the session): two-step click; All 74, None 67, Reset 68 on
Football; outline on the last row; the two renames; no `added` tags; a Major Super Bowl joins the Presidents' Day card name and
a Major workday event gets its card once the day is PTO; no page errors.

**v0.7.x (chat 38, PTO-177).** `stepEv(e)` is the one place an event steps (lists and Day details); to Major it adds PTO on the
event's workdays and records them in `MAJPTO`; `majSync()` in `treeDone` clears those days when the event is no longer Major.
`treeDone` now ends in `ptoChanged`. `ST_WORD` holds the state words. `byLeaf` sorts a "More ..." subcategory last. Day details
names are one line (ellipsis). The count is a bare number. Page checks (`t4.py` in the session): Ash Wednesday to Major adds PTO on
02/10/2027 and 03/01/2028 and a card each; Off and Reset clear them; a Major Super Bowl names the Presidents' Day card and the
PTO Requests break; More sports last; Day details rows 21px high; no page errors.

**v0.7.y (chat 38, PTO-177).** The marked item row carries `.chg`, a chip with its state word and a cycle mark, the hint that the
next click steps it. `catRow` keeps one row open per level: opening a row shuts its siblings and their children, then scrolls the
row into view. The US fold of small sports is `sport/More Sports ...` (`build.py`). Page checks (`t5.py` in the session): opening
Sporting events closes Popular; Golf closes Football; the chip reads "Off" then "On Calendar"; 35 events under More Sports ...;
no page errors.

**v0.7.z (chat 38, PTO-177).** Reset clears `CUR` (the chip). `.tree-rule` divides Events Shown (and its open list) from the rows
below; open, it carries the hint "All calendar items shown". Data: `Running & Athletics` (was `Running & other`); X Games summer
is `Action sports`, folded into More Sports ... by `regions.tsv`. Page checks: hint and rule present; chip gone after Reset;
19 events under Running and Athletics; no page errors.

**v0.7.27 (chat 38, PTO-177).** Fixed header of the Events tab: the search bar, `#p-cats > summary`, and `#tree-fix` (year pills,
`#tree-top` with the Events Shown row and the divider) are `position: sticky`; `fixTops()` stacks their `top` values under the tab
bar (run from `renderTree`, the tab switch, resize and the panel toggle). Lists, the Events Shown list included, are in `#tree`
and scroll beneath. Page checks: at scrollTop 900 and 1500 the four pieces hold at 182/236/277 px; search results open above
them; dark; 420px wide (page scroll) holds the same stack; no page errors.

**v0.7.28 (chat 38, PTO-177).** `catRow` has one pill (`.clr`, `data-act`); `CYC` holds what each open row's pill reads.
`bankState(id)` gives a federal holiday's state (1 Official, 2 On Planner, 4 Off) from `S.bank` and `US_HID`; `stepKey` steps it and
calls `bankSync()` (prune, renderSchedule, syncPkg); `usReset` / `usNone` serve the pills. The Employer Holidays checkbox and
package handlers clear `US_HID` and call `renderTree`. `US_HID` is saved with the plan (`cal.uh`). The Events Shown hint is gone.
Page checks (`t7.py` in the session): MLK Day steps Off (box unticked, card gone), On Planner, Official (box ticked); None on US
Holidays unticks all 12 and leaves 8 cards, all from Major events; Reset restores 12 and 27; unticking in Inputs shows the row
as On Planner; Football pill reads All, None, Reset, All with counts 74, 67, 68; no page errors.

**v0.7.29 (chat 38, PTO-177).** An open row and everything under it sit in a `.sec` box (`add` in `renderTree`); the row is
`.node.open`, sticky, and `fixTops` stacks the open rows of levels 0 to 2 under the fixed block. z-index: search 6, fixed block 4,
open rows 3 / 2 / 1 so a deeper row leaves beneath its parent. Page checks: three levels open hold at 347 / 376 / 405 px while
the list scrolls; at the end of a section its row leaves under the parent row; 420px wide holds the same stack; no page errors.

**v0.7.30 (chat 38, PTO-177).** `stepEv(e, days)` takes the day filter; `majDemote()` runs first in `ptoChanged`; an event's
workday anchor carries `ev`, so the ladder (`lad.ev`) lets the card read taken on its own PTO day and `drop()` removes that day.
Page checks (`t9.py` in the session), his sequence: None on Events Shown, National Patriots' Day (Canada) to On Planner gives
PTO on 05/24/2027 only, one card, taken; the card's centre clears the PTO and the event reads On Calendar; clearing all PTO
does the same; no page errors.

**v0.7.31 (chat 38, PTO-177).** `MAJHELD` (saved as `cal.mh`): workdays whose PTO was given back from an event card's centre.
Such a day keeps its anchor in `computeSugs`, is skipped by `majDemote` and `majSync`, and leaves the set once it is PTO again.
Page checks: centre click clears the PTO and the PTO Requests card, the card stays untaken and the event On Planner; a second
click retakes; Reset in PTO Requests steps the event down; stepping a held event Off clears everything; no page errors.

**v0.7.32 (chat 39, PTO-178).** The row pill (`.clr`) is gone: `catRow`'s title button `.st` is the pill. `CYC` holds, per open row,
`{ i, snap }` (the step last taken and `takeSnap`'s copy of EVS, S.bank, US_HID, MAJPTO, MAJHELD); `plan()` gives the next step
(All passed over when everything is on; `Mine`, the remembered selections, added when `snap.custom`); the last step calls `shut`.
`putSnap` restores a row's scope (`sc`: `evs`, `bank`). `BULK` marks a title step; `setEv` outside it, `stepKey` and the Inputs
handlers clear `CYC`. `.stw` is the status word and mark in the open title. `INBANK` is Employer Holidays as last set in Inputs
(`cal.ib`); `usReset` returns it. US Holidays has no All. Page checks (`t178.py` in the session): Football 68, All 74, None 67,
Reset and close 68; with one event stepped by hand 69, All 74, None 67, Reset 68 (stays open), remembered 69 and close; Sporting
events All 221; US Holidays None unticks 12, Reset returns the set chosen in Inputs; Events Shown None 0; no page errors; light,
dark and 420px.

**v0.7.33 (chat 39, PTO-178, PTO-179, PTO-154).** v0.7.32's title steps are reversed: `.st` opens and closes; the row pill `.clr` is back
and reads the row's state (`Default`, `All`, `None`, `Custom`), each click stepping to the next. `CYC` holds `{ mode, snap, ids, bank }`
per row and outlives a close; `cycDrop(e)` (from `setEv` outside `BULK`, `stepKey`, the Inputs handlers) removes the entries that cover
a change by hand; a pill step removes the entries of rows sharing its events. `.stw` is gone. PTO Maxxer: `SUGSHUT` holds folded
years, `.sugyear button` toggles; `#auto` is a `details` with a `summary.sugyear`. Page checks (`t33.py` in the session): Football
Default 68, All 74, None 67, Default 68; one event by hand reads Custom 69, then Default, All, None, Custom 69; memory survives a
step on Baseball; Sporting events Custom returns 75 after Default 68, All 221, None 67; US Holidays None unticks 12; folding 2027
leaves 13 of 27 cards and Auto-plan still runs; no page errors; light and dark.

**v0.7.34 (chat 39, PTO-180, PTO-178, PTO-162).** `#p-cats` has a hidden summary; the Events Shown row (`.node.sel-row`, flex,
space-between) is the header: title and `#vis-count` in the panel-title type, the pill always drawn (`sc.always`). `VC` is the one
count element; `selRows` writes it and `renderTree` re-places it. `.tree-fix` carries the top padding the summary had; `fixTops` no
longer counts a summary. `t.hint` is not rendered. `.node .clr` is 13px, 3px 10px. Page checks (`t34.py`): 2027 shows 69, 2028
only 69 (was 66), both 138; title, pill and count at x 41-165, 209-285, 329-349 in a 390px pane; the closed row's pill steps
None 0 and back 69; no page errors; light and dark.

**v0.7.35 (chat 39, PTO-180, PTO-162).** The `#p-cats` summary is back, titled Events, and folds the panel; `fixTops` counts it again.
The `sel` row is labelled Current List (key unchanged); `.node.sel-row .st`, the pill and `#vis-count` are all 13px. v0.7.34's
awkward title pill was the row's hover / last-clicked outline around 18px text with no left padding. Page checks (`t35.py`):
title, pill, count at x 41-135, 191-267, 323-349, all 13px; 2027 shows 69, both years 138; 27 PTO Maxxer cards; no `.hint` under
any category; no page errors; light and dark.


**v0.7.36 (chat 40, PTO-181).** `CURD` is the day `CUR` was marked on. In `renderDetail` the event with `keyOf(e) === CUR` on
that day gets `li.cur` (`.evs li.cur`: `--bg` fill, 1px ink inset outline); the tree click handler scrolls it into view. Page
checks (`t.py` in the session): an Off Golf row marked gives one `li.cur` in Day details, kept through a step to On Calendar,
gone on another day's click and on a pill step; `.day.sel` present; no page errors; light and dark.

**v0.7.37 (chat 40, PTO-183, PTO-184).** Search: `HITS` holds the results shown; `openTo(i, e)` opens the event's home rows (`OPEN`,
`PGL`), sets `CUR`, `CURD`, `LASTROW`; results are filtered by `inYears` and `.results.yr` widens the date column when both years are
on. Header: `.mgrp` has four boxes, `#mcg<year>` and `#mcc<year>` (`.cell.entry`) hold inputs that are `PIN_IN` records with `hd`;
`#mhc<year>` is the Carryover label; `.mgrp.gone` hides a year in place; `#avail<year>` is gone; `#sug-count` is left empty.
Page checks (`t37.py` in the session): header 15 / 3 typed in the header show in PTO Inputs and 20 typed there shows in the header;
an emptied box returns 10; a year off leaves the other at x 269 or 615; one header line at 1280, 1400, 1500 and 1920px; search lists
one row on 2027, two with years on both; a result opens Fun and novelty / Books, learning and science / Books, words and school with
the row marked; Christmas opens US Holidays; no page errors; light, dark and 420px.

**v0.7.38 (chat 40, PTO-139, PTO-017).** `majLive(id)` answers for an event id or a holiday id written `"b" + id`; `bankDay(id)` is the
holiday's day. `stepKey` adds the PTO day on a holiday's step from Off to On Planner; `majSync`, `putSnap` and the plan loader accept
the string id; `majDemote` leaves a holiday On Planner. Data: `relig/Other & interfaith`, curation rows 356-364. Page checks
(`t38.py`): MLK Official, Off, On Planner adds 01/18 and the card reads MLK Break 2 PTO days, Official takes it back; un-click and
Reset leave it On Planner; unticking a holiday in Inputs adds no PTO; 570 day-off events promoted, none got PTO; no page errors.

**v0.7.39 (chat 40, PTO-186, PTO-189).** `evList` writes one-line rows (`.dt`, `.en`, tags, `.chg`, `.ri`) and no `h4`; `.sel-list.in-tree.yr`
widens the date when a 2028 row is present. `topFirst(key, rows)` orders a list by `TOPSET` (the keys on the calendar when the list
opened) and returns where the `hr.cut` goes; `renderTree` drops `TOPSET` entries of closed rows; `openTo` uses the same order for
its page. Page checks (`t39.py`): Jewish lists 4 on, rule, 10 off; every row 25px; no h4; a stepped row stays put and moves up on
reopen; search opens and marks Tu Bishvat; Current List has no rule; no page errors; light and dark.

**v0.7.42 (chat 41, PTO-190, PTO-017).** `T_OFFICIAL` 1 may sit in `EVS`. `OFFEV` (day -> event) is rebuilt by `offBuild()` at the top of
`treeDone` and, quietly, in `applyScenario`; `firstDays(id)` gives the first day of each run of an event's dates; `dayOff` reads `OFFEV`
and `holAt(i)` is the holiday or Official event of a day (cell class `legal`, the Holiday tag). `OFFKEPT` holds hand-placed PTO displaced
by an Official day. `stepEv` steps Off, On Calendar, On Planner, Official, Off. `US_CAL` (saved as `cal.uc`) holds federal holidays at On
Calendar; `bankState` returns 3 for them and `stepKey` steps a holiday Off, On Calendar, On Planner, Official. `renderSchedule` lists the
`OFFEV` days in `#legal` as `label.offev` with a ticked box `#bk-e<id>-<day>`; `computeSugs` anchors a card on each. The list chip `.chg` is
84px (was 74: "Official" was cut). Data: curation rows 406-421 re-date eight Jewish holidays from the eve to the day. Page checks
(`t190.js`, `t190b.js` in the session): Passover Off, Cal, Maxxer (04/22 PTO), Official (day off, PTO back, card and Employer Holidays row
in both years), Off; hand PTO returns; untick gives On Planner, no PTO; a month event goes Cal to Official; MLK 1, 4, 3, 2 (PTO), 1; All
sets nothing Official, None clears it; a plan restores both; no page errors; light and dark.

**v0.7.43 (chat 41, PTO-190, PTO-191).** `no_major_tops` in `settings.tsv` is `months` only: a Seasons and Sky event steps through On
Planner and Official like any other; an Observance month steps Off, On Calendar, Off, and the plan loader drops a saved 1 or 2 for one.
`.sel-list .dt` and `.results .dt` inherit the row's font (13px, was 12px `--f-data`). Page checks (`t2.js`, `t3.js`): a meteor shower
steps 4, 3, 2, 1, 4; a month 4, 3, 4; date and title both Public Sans 13px, rows 25px, dates fit with 2028 on; a click-through past
Official on a day inside a taken card returns PTO, card, break name and balance as they were (two unused `pick` entries remain);
New moon to On Planner from the list asks for 10 PTO days in 2027; no page errors.

**v0.7.44 (chat 41, PTO-193, PTO-192, PTO-191, PTO-180).** `computeSugs` sets `SUGHELD`, the workdays promoted events hold as their own
PTO day, and hands it to every anchor as `A.held`. In `ladderFor` such a day (other than the card's own `keep`) is a day off: `isW`,
`rOff`, `rFwd`, `rBack` are the local forms; with no `A.held` the ladder is as before, so the fixtures stand. `renderSugs` matches a
card against its segment's PTO days less `SUGHELD` (`xp`), so the centre and a bar swap leave another card's day alone.
`persDaySet` includes `MAJPTO` days, so Auto-plan builds on a promoted event instead of planning around it. The row pill `.clr` ends
in `span.cy` (the cycle arrow). `#vis-count` sits before the pill in `.sel-row`. `.sel-list .dt`, `.results .dt` and `#legal .d` take
the title's font and color. Page checks (`t4.js`): World Day of War Orphans promoted, New Year's bars buy 01/04-01/05 then
01/07-01/08; the centre gives those back, 01/06 and its card stay, by card and by calendar; Auto-plan takes 01/04, 01/05, 01/07, 01/08
around it; date and title computed styles equal on On and Off rows and in Employer Holidays; Current List row reads title, count, pill
with the pill's right edge at 349 like the rows below; no page errors; 22 engine and 17 Auto-plan cases pass.

**v0.7.45 (chat 41, PTO-180, PTO-193, PTO-145, PTO-017).** The first Events row's title is `"<n> Events"` (the count of `shown`); `#vis-count`
is no longer placed. `.node.sel-row` is a two-column grid like `.ypills`, its `.st` a pill 26px high in the year pill's type, filled
on `aria-expanded="true"`; its `.clr` has `margin-right: 4px` to keep the right edge of the row pills below. `free` in `autoPlan` does not
count a PTO day two days on as a workday left over. `diagReport` adds the covering element's box, parent, attributes, style and
markup. Curation row 422 sets Leif Erikson Day to tier 3. Page checks (`t7.js`): pill 41-195 like the 2027 pill, 26px, outlined then
filled; 70 Events; no stranded workday over 60 Auto-plan runs; the report describes an injected cover; no page errors.

**v0.7.46 (chat 41, PTO-192).** `.ypills button` and `.node.sel-row .st` have `border-color: var(--ink)` at rest; `.node.sel-row .clr`
stretches over the second column (200-353, the 2028 pill). Checked light and dark; no page errors.

**v0.7.47 (chat 43, PTO-195, PTO-196 to PTO-199, PTO-193).** The holder record of `docs/pto-rules.md`. `HOLD` (day -> `{ k, id, a, by, prev }`;
`k` is `h` Hand, `c` Card with `id` the card key, `e` Event with `id` the event id or `"b" + holiday id`, `r` Reminder, `a` Auto; `a` the
Auto tag on a card day; `by: "h"` a hand-made break the card adopted; `prev` the holder a promotion took over) and `GIVEN` (an anchor day
given back from its card's centre) replace `MAJPTO`, `MAJHELD`, `AUTO`, `SUGPICK`, `SUGHELD`, `persDaySet`, `majDemote`, `majSync`. `PTO` is
still the set every reader asks; `put` / `unput` are the only writers with a holder; `prune` drops the holder of a day that became a day
off; `OFFKEPT` is a Map of the holder kept under an Official day. `holdSync()` is first in `ptoChanged` and settles everything: I1,
`evSync` (H4), reminder days and `GIVEN` that lost their anchor, un-adopt, `computeSugs`, card days that are no step pass to Hand,
`adopt()` (H5), `autoSync()` (K4). `filtersChanged` is `ptoChanged` plus `renderTree`. `anchorTake(i, k, id)` is H3 (stepEv, stepKey, the
reminder's PTO button, a new reminder on a PTO day); `claimOf(i)` is the anchor a calendar click on a workday takes the day for;
`unclick(i)` is K2 to K6 (calendar, Reset, a PTO Requests card's x); `evLost(id)` steps an event (or a US holiday, into `US_CAL`) down
when its last day is clicked away and sets `TREE_DIRTY`; `persLet(p, i)` is H4 for a reminder. Cards: `computeSugs` gives each anchor
`A.held = heldFor(key)` (C1) and keeps `A` on the group; a workday anchor exists only while the day is that anchor's own or in `GIVEN`;
`stepOf(lad, days)` finds the step a set of days is; `cardDays(key)`; `renderSugs` passes the break the card's block sits in (`x`) and
`sugCard(G, B, lv, on, x, atStep)` shows it (`fig`, C5), with `take` (C2), `drop` (C4) and `BACK` (the break a centre gave back, in
memory). Auto-plan: `autoDrop` removes Auto-tagged days; `autoPlan` offers every step at or beyond where a card stands, and the long
weekend `lw` (A5); `AUTO_ON` is the builds-on preference; `AUTOUNDO`, `holdSig`, `holdLoad`, `autoUndo`; `AUTOCANDS` is the last run's
offers (read by the test). A plan saves `hold` and `given` (`holdRows`, `givenRows`) and no longer `pick`, `autod`, `cal.mp`, `cal.mh`;
the loader still reads those four from an older plan. The page test is `tools/tests/page.js` (`--named`, `--only <text>`, `--full`);
its helpers are `T.*` in `tools/tests/page-lib.js`: read that file before writing a page check by hand. Page checks: 14 named cases,
the full matrix, and every bar and centre of all 27 cards from a clean plan against v0.7.46 (the same PTO days in all 180).

**v0.7.48 (chat 44, PTO-195, PTO-193).** The Maxxer Day model of `docs/pto-rules.md`: one card per break. `HOLD` is now day -> `{ k, id, a }`:
`k` is `h` Hand, `e` Event, `r` Reminder (the three Maxxer Days) or `c` a chevron day; `a` is the Auto tag. No day belongs to a card:
`GIVEN`, `BACK`, `prev`, `by`, the card id on a `c` day, `cardDays`, `heldFor`, `stepOf`, `adopt`, `autoSync`, `dropPersPicks` are gone. `REST` is
the set of Hand days released by a centre (the Hand cards at rest), saved with the plan as `rest`. `holdSync()` settles everything: `evSync`
(E4), `claimOf(i)` names a PTO day `e` or `r` by what the day carries (D2), `REST` is pruned (D9), a `c` day in a break with no anchor
becomes `h` (D6), then `computeSugs()` and the card names (`cardName`, from `syncTitles`, D8). `anchorDays()` is the days off that anchor a
card; `cOff` is a day a card's break can hold; `offBlock(d)` the regular days off touching a day. `SUGS` is the cards: `{ key, lo, hi`
(the centre)`, a, b` (the break)`, day, p` (its PTO days)`, own, L, R` (PTO days beyond the centre)`, lv` (lit chevrons a side)`, lad, rest,
label }`; keys are `k:<first day of the centre>`, and at rest `p:<reminder>:<day>`, `e:<day>`, `r:<first day>`. `ladderFor` takes
`A.bare`: the centre with nothing bought; the lone workdays the core would take are the first rung of their side and are in every rung.
`litLevel`, `cardYear`. `sugCard(G, B)`: `want(side, n)` is the days a click adds and releases, `fig` the break it would make. The centre
of a card with PTO releases the break and puts its Hand days in `REST`; at rest it takes `G.own`. `evAtRest(id)`, `liveDays`, `dispTier(e)`:
an On Planner event with no PTO on its workdays reads On Calendar in Day details and the Events lists; `stepEv` and `stepKey` take its
day on the next step. `persOn` is PTO on the reminder's workdays; `persLet` releases its own day. Auto-plan: offers are the chevrons of
every card not at rest from `G.lv` outward; a long weekend is placed as `h` with `a`; nothing is planned around Hand days. A plan saves
`hold` (four fields) and `rest`; the loader reads v0.7.47 rows (`a` becomes `h` with the tag; `given` is not read). The page test is
rewritten from section 8 of the rules: `T.card(i)`, `T.rd`, `T.is`, `T.eq`, `T.pto`, `T.word`, `T.requests`, `T.selected` in `page-lib.js`. Page
checks: 17 cases and the browser-storage reload, the sweep of 1,020 setups (`--full`), each strategy's default plan equal to v0.7.47.

**v0.7.49 (chat 45, PTO-195).** Mirrors and stops. `computeSugs` now makes one card per anchor: `unitsOf(c, anc)` splits a break into
its anchors (`k:<block lo>` a block of days off, `p:<reminder>:<day>`, `e:<day>`, `h:<first day>` a run of Hand days; the same keys
the cards at rest use, but `r:` for Hand days at rest) and gives each `rel`, what its centre releases. Every card of a break carries
the break's `lo, hi, a, b, p, L, R, lv, lad`; `at`, `to` are the anchor's own first and last day (the sort key), `own` its Maxxer Days.
`stopLad(lad, c, anc, held)` is the ladder as shown: each side cut at the first stop (`lad.stop` is `[back, forward]`, null for none).
`BRKS` is one entry per break with the whole ladder and its lit levels: Auto-plan reads `BRKS`, not `SUGS`, and is unchanged.
`want(side, n, down)`: a step down adds nothing. The chevron click makes a `REST` day a Hand day again. Tests: `T.card(i)` is the card
whose own anchor holds day i; `T.mirrors`, `T.all`, `T.head`, `T.pipsN`, `T.pipSays`, `T.ids`, `T.kept` (A6). 19 cases (N10 added).


**v0.7.50 (chat 45, PTO-195).** `runTitle(x)`: the one name of a run (first holiday, else first Maxxer card); `newTitle`, `syncTitles`,
`brkTitle` and `cardName` use it, and `rec.pers` is no longer kept. `G.sides` `{ L, R }`: which sides a card's chevrons are drawn on (C7).
`obsTitle`, `anchorsOf` and `persNameIn` are no longer called for titles. Tests: `nyR1` clicks the run's last card; N11 added (20 cases).
**v0.7.51 (chat 45, PTO-195).** `runTitle(x)`: holidays first, then named Maxxer cards; one name, two joined by " + ", three or more the month (`monthSpan`).
**v0.7.54 (chat 45).** `REST` is never filled now (the Set and its readers remain, empty; `d.rest` in a saved plan is not read): a Hand card's centre only `unput`s. `runTitle` adds the month of each run of Hand days. PTO-145: `div[data-lastpass-root]` takes no pointer events.
**v0.7.55 (chat 45).** `stopLad` keeps on each side only the days beyond that end of the centre (`k < c.lo` back, `k > c.hi` forward); the engine's ladder and `BRKS` still carry the lone workday on both sides. N12 added (21 cases).
**v0.7.56 (chat 46, PTO-205).** `BUILD`: the publish label, written in for `/*LABEL*/` by `build/scripts/assemble.py` from `PTO_LABEL` (`tools/publish-prep <label>`); a build without it, the page test included, reads "dev". Shown in `#ver` (`.ver`, inside `.brand` with the `h1`) and in the first line of the Ctrl+Alt+D report. Removed as dead: `REST` and `restRows` (a saved plan no longer carries `rest`; `holdLoad(rows)` takes one argument), `FED_LINK`, `PLACE_LISTS`, `leftIn`, `runFwd`, `runBack`, `runShort`, `persNameIn`, `obsTitle`, `anchorsOf`. `breakAt` and `AUTOCANDS` stay: the tests read them. Tests: `T.handRest()` counts cards at rest that are neither a reminder's nor an event's (always 0).
**v0.7.57 (chat 47, PTO-209).** Cards never merge. A chevron day keeps the side it was bought from: `HOLD` `c` rows carry `s` (`"R"` forward: the card before it; `"L"` back: the card after it), saved as a fifth field of a `hold` row. `chevCard(i, s, anc)` walks from a chevron day to its card; `holdSync` gives a side to a day that has none (an older plan: the card before it, else after) and turns a day its card no longer reaches into a Hand day. `unitsOf` gives each unit `L`, `R`, `rel` (its chevron days; its own day too for a reminder or event card, `max`). `computeSugs`: every card has its own ladder from its own anchor (`ladderFor` with every other card's PTO days held, then `stopLad`), `p` is the card's own days, `n` the cards in its break; `BRKS` is unchanged, so Auto-plan is, and a day it takes gets its side from where it stands to the break (`lo` on a candidate). `cardName(G)` names a card for its own anchor. `sugCard`: `fig` counts the card's own days only. `renderSugs` wraps the cards of a break with `n > 1` in `.sugrun` with `.runh` (title from `brkTitle`, figures from the segment). Tests: `T.card` (by `p`), `T.band`, `T.isBand`; `T.all` is gone; I2 and I3 rewritten; N13 added (22 cases). The sweep's lines were edited and syntax-checked only.
**v0.7.58 (chat 47, PTO-209).** A Hand unit is `max` too, so its centre releases its Hand days with its chevron days and the card goes (A3, as v0.7.54). `fig` in `sugCard` counts only the days the card holds: from its first own day to its last, plain days off after it up to the next card, plain days off before it only when no card stands there; `ANCBLK` is every day of an anchoring block of days off, counted by that block's card only. Tests: I3 counts the same way from the calendar as drawn and checks that the cards of a band add up to the band.

**v0.7.59 (chat 48, PTO-201).** `autoPlan`: `offer(days, g, key, glo)`; the parameter was `lo` at v0.7.57 and v0.7.58 and hid the band's `lo`, so `inBand` compared a length with a day number. Case P10 covers the bands outside January. Harness I3 sums a break's cards across both year boxes (PTO-211). 23 named cases, 22 engine and 17 Auto-plan cases pass.

**v0.7.60 (chat 48, PTO-201).** Auto-plan scoring rebuilt on his word (rules U2, U7 to U9). `autoPlan`: a candidate carries `gain` (its length less the breaks with PTO it joins, from `segments()`), `hol` (best place in `META.auto.hol` of an Employer Holiday in the break, by `bankAt`), `on`, `near`; `solve(list, budget, shape, must)` sets `v` from `AUTO_USE`, `AUTO_SHAPE` (a break), `AUTO_OFF`, `AUTO_HOL`, `AUTO_ON`, `AUTO_GAP` and calls `autoSolve`, which is unchanged. `AUTO_MUST` holds a first-pass pick: Extended, the longest break that fits; Balanced, the weeks solved on half the budget (`META.auto.balWeek`). `autoBand` is gone; `auto_band_long` and `auto_gap_weight` are no longer read. `offer` dedupes its days. Strategy button titles reworded. P7, P8, P10 rewritten.

**v0.7.61 (chat 48, PTO-201).** `autoSolve`: both penalties squared (`sq`); optional `o.wk`, `o.wkW`: state key is `days|last wk pick`, the last `wk` pick is dropped once a candidate stands `gap` days past it. `autoPlan`: `solve(list, bud, shape, must, bal)`; Weeks and Balanced weeks pass `bal`; `near` is a plain sum scaled by `AUTO_GAP`; Extended reads the cap from `auto_band_ext` (12,23). 19 Auto-plan cases.

**v0.7.62 (chat 48, PTO-201).** `autoPlan` offers from `[...SUGS not at rest, ...BRKS]` (a card first, so `seen` keeps its side). `solve(list, bud, shape, must, wk, use)`: with `use` false a pass scores `AUTO_USE` a break of the shape less `AUTO_COST` a PTO day. Extended: `size` = whole Monday-to-Friday weeks in the break, capped at `META.auto.extWeeks`, 0 past `auto_band_ext`'s cap; one pass a size, each holding the last in `must`. `AUTO_BAL` 3000. `auto_band_week` 7,11.

**v0.7.63 (chat 48, PTO-201).** `autoSolve`: the `wk` penalty is flat (`o.wkW`) inside the gap.

**v0.7.64 (chat 49, PTO-090).** `#i-dove` redrawn (a dove in flight, no eye); new `#i-turkey`; `BANK_ICON.thx` is `turkey` (was `leaf`, which Thanksgiving (Canada) keeps). `BANK_ICON` stays in page code.

**v0.7.65 (chat 49, PTO-090).** `BANK_ICON` is built from the `holiday` rows of `icons.tsv` (`META.icons`, match `holiday`, text = the holiday id without its year); no icon changed.

**v0.7.66 (chat 49, PTO-090).** New symbols `#i-popper`, `#i-eagle`, `#i-pie`, `#i-menorah`, `#i-cup`, `#i-apple`, `#i-scales`, `#i-crescent`, `#i-diya`, `#i-envelope`, `#i-helmet`; `#i-turkey` removed; `#i-feather` is unused. All assignments are rows of `icons.tsv` (holiday rows `dat`, `ce`, `nye` added for the employer days).

**v0.7.67 (chat 52, PTO-219).** Data only, no page code. `state_days.tsv` (1,690 rows) is read by `build.py` through `scripts/states.py`
(`dates_for(rule, year)`; rules `date`, `nth`, `week`, `easter`) into the regional rows, so a state day is a `region|US|name` event like the
date-holidays ones. `taxonomy.py` passes `NOOFF` to `events.identify`: the place marker is `yes`, `optional` or blank (designated, no day off).
Sources `state` and `state_unv`. `tools/state_merge.py` wrote the table from the harvest; it was retired
(PTO-248, chat 72) and the table is kept by hand. Page check used: every event of the build before keeps id, name, category, tier; `visible` entries by day, old
page against new (one difference: Flag Day, New York, 06/13/2027 and 06/11/2028).

**v0.7.70 (chat 54, PTO-185).** Employer Holidays: `#usst-in` (the state field; `#st-in` is the Start on field) and `#usst-x` in `.stsel`;
`S.st` is the place code (`US-NV`) or `""`; `STATES`, `ST_BY`, `ST_DAYS` (place index -> `{ i, e }`, the first day of each run), `stDays`,
`stFree` (those with no `BANK` row on the date), `stMap` (the state's schedule over `BANK`), `stSet(code)`, `stFind`, `stFill` (the fill-in),
`drawPkg` (the segments, `#pk-st` with the state; called by `renderSchedule`). `STD` (day -> event id) holds the ticked state days:
`Ent.tier` reads 1 for the entry of that day (`di`), `offBuild` puts them in `OFFEV`, `setEv` drops them (`stDrop`), `pkgOf` returns `st`.
Saved as `cal.st`, `cal.sd`. An `Ent` carries `sts` (the states that keep the date) and `sto` (those that give it off), `plF` (the full
place label) beside `pl`, which reads "Multi-state" above two states (`placeShort`); search reads `plF`. Events: `evList(..., stf)` draws
`stBar()` (`.stf`, `#stf-in`, pills `.stp`) under the rule of a `META.placeLists` list; `SF` (place indexes, in memory) filters the rows
below the rule; Enter takes a state, a click on a pill lets it go. Page checks (playwright, real typing and clicks, light and dark):
"Nev" fills Nevada, the segment and the Nevada Day row appear, Federal stays chosen; the segment ticks Nevada Day in both years and Day
after Thanksgiving; untick and retick; Federal unticks them; "mas" changes to Massachusetts with 3 rows a year; the mark and an emptied
field clear it; junk reverts; a plan restores state, days and segment; filter Oregon 52 rows, with New Hampshire 79, the 14 top rows
unfiltered; a three-state day reads Multi-state with the names in the tooltip; the 23 named cases pass; no page errors.

**v0.7.72 (chat 54, PTO-221, PTO-185).** `state_closings.tsv` -> `META.closings` (`taxonomy.py`, `closings()`: `{ place: { open, sat, add: [[name, [days]]] } }`,
weekend shifts applied). `ST_DAYS` is built from it: `{ i, n, e }`, `e` the event on the day (the state's own sharing a word of the name, else one
of the same name) or a stand-in `{ id: "s" + day, n }` where no event sits there (a shifted date, Alabama's two days). Since PTO-707 a stand-in that is ticked is an entry of `BYDAY` too (`sd`, put there and taken out by `offBuild`), so its name shows; it is in no Events list. `stMap` is `pkgMap` over the
federal set less `open`, `opm` from `sat`, plus the `BANK` rows on added days. `Ent.sto` is gone. `STPREV` holds Employer Holidays as it stood when
the state's schedule was taken; a second click on `label.st` puts it back. A row in `#legal` reads the table's name. Page checks (real clicks, light
and dark): every state's schedule dumped and read against the page's 2027 dates; Wisconsin unticks Presidents' Day, Juneteenth, Indigenous Peoples'
Day and Veterans Day and keeps Dec 24 and Dec 31; California ticks Farmworkers Day and the Day after Thanksgiving, no Friday for a Saturday
holiday; a hand-made set (Bank, Labor Day off) comes back on the second click; Alabama's stand-in days tick, restore with a plan and clear;
23 named cases pass; no page errors.

**v0.8.c (chat 59, PTO-204).** One year at a time. `YV` is the year shown; `viewYear(y)` sets it, sets every `YF` list to `{y}`, hides the months
and year headings (`data-y`) of other years and paints the pills; `yearPick(y)` is a pill click (with a starting date set it goes through
`startAsk(null, false, y)`, as Full Year did); `viewChanged()` redraws everything. `#st-pills` holds the year pills (`buildViewPills`, `YNEXT`
inactive) and `#st-date`; `#st-ny`, `#yp-legal`, `#yp-sug`, `#yp-sel`, `buildYearPills`, `YP` and `startYears` are gone. `startSet(iso, early, y)`
shows the start year. The calendar is still built once for the whole window: `GHOST` holds the greyed copies of Dec 31 at the head of a later
January and Jan 1 at the foot of an earlier December (`cell(i, num, true)`, `btn._ghost`); the lead-out is Jan 1 alone. A cell of another year
takes `ctx` and `yx` and a click on it places nothing. `YF.sug` now also scopes PTO Inputs rows, Personal Reminders (`persShown`), and PTO
Requests: `inShown`, `shownBreaks()`, its summary, both texts and Reset. Reminder modes are stored as before; `oneMode(YV)` is the off state,
and the pill toggles Recurring. Tests: `T.reset` calls `viewYear(YEAR)` before widening `YF.sug` to both years; `T.remind` makes the reminder
with `YV` set to the day's year.

**v0.8.d (chat 59, PTO-204).** The year pills toggle: `YS` is the set of years shown (one or more; the last one on stays on),
replacing `YV`. `viewYears(ys)` sets `YS` and copies it into every `YF` list; `homeY()` (the earliest year shown) is a reminder's
year when Recurring is off. With Specific Date on the pills read off and `YS` is the start year; a pill click leaves it for that year
alone. A `GHOST` day is hidden (`visibility`) while its own year is shown. `#st-note` is always hidden. Plan tabs: `planSum()` stores
`y: {year: [pto, off]}` beside the totals, and `sumShown` adds up the years in `YF.sug`; a plan saved before v0.8.d shows its totals
until it is saved again.

**v0.8.e (chat 60, PTO-265).** `#meter` (`buildMeter`, `renderMeter`, ids unchanged: `#mg<year>`, `#mcg<year>`, `#mcc<year>`, `#used<year>`,
`#left<year>`) moved from the masthead into `#p-sug`, under its title where `#yp-sug` was. The groups stack, one per year shown, four equal
columns in the pane; the short labels (`data-s`) are no longer shown. At 901px and up it sticks under the tabs on the PTO Maxxer tab (`fixTops`
sets its `top`). `.mast` is two columns (title, tools). Below 901px it sits in the PTO Maxxer panel of the stacked pane, not at the page top.

**v0.8.f (chat 60, PTO-266).** Title PTO Maxxer (`#title`, `<title>`); `.mast` three columns (title, `#mast-tools`, `#mnav`), title
clamp(22px, 2.55vw, 30px), 56px tall at 1500px (70 before). `#mnav` holds `#menu-b` (hamburger, `#i-menu`) and `#theme` (`.nbtn`). `#menu`
(`role=menu`): Account, Tip Jar, Privacy policy, About are `aria-disabled` and tagged v0.9; `#menu-dark` (`menuitemcheckbox`, state in
`#menu-dark-s`) clicks `#theme`, and `paintTheme` paints both. Plans, Copy to and Reset stay in `#mast-tools` until PTO-267.

**v0.8.g (chat 60, PTO-267).** No right pane: `#rpane`, `#rtabs`, `setRTab`, `#g-right`, `#ph-right`, `body.rc`, the drawer, `--rw` and
`--rcol` are gone; `.desk` is `left g1 main` at every width over 900px (the 901-1320 `center` layout is gone; below 901px `main`, then `left`).
`#ltabs` has four tabs; `outputs` shows `#p-req` (PTO Requests, its title now shown) and `#p-plans` (Plans: `#scn`, `#scn-copy`, `#scn-reset`,
now `.btn swap`, under `.plans`). `#p-detail` is the first panel of the Events tab, under the search bar; `showDetail()` opens it where
`setRTab("detail")` was (a search result, a row of the Events lists). A calendar click changes no tab. `paintPanes` reads `lc` alone; `body.xp`
is the left pane collapsed. The header holds the title and `#mnav` only. Not changed: the year grid (`minmax(320px)`) lays three months across
at 1500px now that the room is there; PTO-268 sets the calendar's width.

**v0.8.h (chat 61, PTO-267, PTO-268).** `#p-plans` comes before `#p-req` in the Outputs tab. `.year` lays one month or two across, never three:
its column minimum is `max(var(--mw), (100% - 14px) / 2)`, `--mw` 320px, 620px in the large format (`body.xp .year`). The large format is on only
while the left pane is collapsed, as at v0.8.g.

**v0.8.i (chat 61, PTO-270).** Tab labels Basic (`data-t="maxxer"`, first) and Advanced (`data-t="inputs"`); the keys are unchanged. `#p-sched`
is `data-g="maxxer"`, before `#p-sug`. `#meter` is a hidden holding place; `.myr` is gone and the group (`#mg<year>`) carries its title.
`renderSugs` draws into an off-page `div` with an `<i data-mg>` marker after each year heading (`yearHead`), then `commit()` lays the nodes into
`#sugs` around the groups already there, so a focused Days or Carryover box is never moved (moving it blurred it on each keystroke). `heads()`
adds the heading and boxes for a year shown with no card listed. `fixTops` no longer sets the meter's `top`; the boxes do not stick.

**v0.8.j (chat 61, PTO-272, PTO-273).** Basic: `#p-days` (PTO Days, `#meter`, a `.mgrp` per year with its `.myr` again), `#p-sched`, `#auto`
(now `details.panel.auto`, title Auto-plan), `#p-sug<year>` (made by the script after `#auto`, `PTO Maxxer - <year>` in `#h-sug<year>` plus
`yearFrom`, cards in `#sugs<year>`, `hidden` while the year is off), `#p-legend` (the `.legend`, two columns). `renderSugs` fills each year's
list; the v0.8.i markers and `SUGSHUT` are gone (the panel folds instead). The toolbar is gone; `paintPanes` keeps the month at the top of
`.main`. `.ybreak` is gone; month titles read `January 2027`; `calTop` goes to the first month shown. Tests read `.sugs` in place of `#sugs`.

**v0.8.k (chat 61, PTO-274, PTO-275).** `renderMeter` hides `.myr` on the first year shown; the line is now above the title. Your Schedule:
`#snote-t` and its line are gone; `#swapwk` and `#sdef` sit in `.phr` on the title line; `#week2` is `hidden` off a two-week schedule;
the pills are in `details#oshift` (summary `.divlab`), which `renderSchedule` opens when the schedule type (`schedSig`) changes to one
other than Weekly. Auto-plan: no Strategy label; `.aun` is a row (label, field, placeholder "(Optional)"); `#au-go` alone in `.aurow`.
`#sug-clr<year>` (`.sdef.swap.phr`) in each PTO Maxxer title: `unclick` on every non-past PTO day of the year, then `brkPrune`; armed
by a first click, disarmed by a click elsewhere, Escape or 6 seconds; `renderSugs` disables it while the year holds no PTO.

**v0.8.l (chat 61, PTO-278, PTO-275).** `#au-go` and `#au-undo` are gone. A strategy pill sets `S.auto.k` and calls `autoPlan`; `S.auto.k`
starts `null`. `#au-reset` (`.sdef.phr` on the Auto-plan title line) calls `autoUndo`, which now sets no message and clears `S.auto.k`.
`renderAuto` presses the pill and enables Reset only while `HOLD` holds an Auto-tagged day. `#sug-clr<year>` reads Reset. Tests: `T.auto`
sets Days to Use and then clicks the pill; `T.undo` clicks `#au-reset`.

**v0.8.m (chat 61, PTO-279).** Titles: `#h-auto` Auto Maxxer; `#h-sug<year>` Your Maxxer - <year>. `#au-msg` always holds three lines
(`.auto .toast:empty` no longer hides it). `#sug-clr<year>` is a plain `.sdef`: arming sets its text to Confirm, disarming back to Reset;
`.sdef[data-arm]` is the red.

**v0.8.n (chat 62, PTO-280, PTO-281).** The `outputs` tab reads Save (`data-t` unchanged). `#p-inputs` is gone: `#accf` (`details.fold`,
`.divlab` summary, the Other Shifts look; `details:not([open]) > .divlab` mutes either fold) sits in `#p-days` under `#meter` and
`#pin-startn`, and holds `#pin-note` and `#pin-acc`. Its `toggle` sets `S.pin.mode` (open = accrued); `renderInputs` opens it for a plan kept
Accrued. `PIN_IN` holds only the `#mcg`/`#mcc` boxes.

**v0.8.o (chat 62, PTO-282, PTO-283).** `#accf-t` reads Accruals Off or On (`renderInputs`); `#accf[open] > .divlab` is `--streak`.
`#au-msg` holds one line (`min-height: 1.35em`, no bottom margin); a longer result grows the Auto Maxxer panel.

**v0.8.p (chat 62, PTO-284).** `#au-reset` is gone. A strategy pill with `aria-pressed="true"` calls `autoUndo()` on click; its title
(`dataset.t` plus the action) is set in `renderAuto`. `T.undo` in `tools/tests/page-lib.js` clicks the picked pill.

**v0.8.q (chat 62, PTO-285).** `ladderFor` side(): a rung buys one run; PTO-012's extension loop is gone. Engine case "Sun/Tue/Sat
Christmas Eve" pins it; the Mon/Wed/Fri engine case and P10 carry the new results.

**v0.8.r (chat 62, PTO-286).** `LADDER_STEPS` 4; the card's pips run `[4, 3, 2, 1]` / `[1, 2, 3, 4]`. `.sugc` min-width 112px
(border-box); `--lw` 384px; `LIM["--lw"]` min 378; `leftMin()` holds the centre at its min-width or a pip block, whichever is wider.
Pips: `--w` 30px, 26px at max-width 900px, 22px at max-width 389px (all 14 cards fit, no overlap, 360 to 1400px). Engine test:
four steps a side and 80 days are its bounds (three and 60 before).

**v0.8.v (chat 63, PTO-290).** `#p-legal` is `data-g="maxxer"`, between `#p-sched` and `#auto`. `#legal` holds one `details.fold.lfold` a year
(`.divlab` summary "<year> Calendar"), its rows inside; `LOPEN` keeps the open years across redraws. `#stfold` holds `.stsel`. Auto Maxxer:
`#adef` (`.sdef` in `.sctl.phr`) empties `S.auto.n` and calls `autoUndo`; `#aunf` holds `#au-n<year>` (`.mdate`) in `#au-nl<year>`, shown as
the PTO Days rate boxes. `S.auto.n` is `{year: n|null}`; a scenario's single figure loads to every year. `T.auto` fills every year's box.
`#sug-clr<year>` is never disabled: with nothing to clear a click does nothing.

**v0.8.w (chat 63, PTO-291).** `#p-max` (PTO Maxxer) holds `#auto` (`details.fold.auto`) and `#p-sug<year>` (`details.fold.sugfold`,
"<year> Maxxer"). `#adef` on its title line is the only Maxxer Reset (armed reads Confirm; `disarmSugClr` disarms it): it empties
`S.auto.n`, drops Auto days, unclicks every non-past PTO day of the years shown. Days to Use: `#au-n<year>` is `input[type=range]`, max
`aunMax(y)` (days left plus Auto's own), the right end is All (`null`); `#au-no<year>` shows the figure. `#p-legend` is `data-g="events"`,
last. `#hdef` puts Employer Holidays to Federal with no state. `T.auto` sets each slider (empty = its max).

**v0.8.x (chat 63, PTO-292).** Each Days to Use row is `div.aunr#au-nl<year>`: `.auny` (click: 0), `.aunt` (the range over `.aunk#au-nk<year>`,
ticks redrawn by `aunTicks` when the max changes), `output#au-no<year>` (click: All). The range is styled (`appearance: none`).

**v0.8.y (chat 63, PTO-293).** `#usst-add` (Add / Clear), `#stlist` drawn by `drawStList` from `drawPkg`. `SADD`: the state's days are
added (Add, the state's segment, or a plan read with them ticked); the year lists show the state's unticked days only while it is set.

**v0.8.27 (chat 63, PTO-295).** Tabs `maxxer` (Basic), `max` (PTO Maxxer), `events`, `outputs`. `#advf` is shown only on Basic (wide
screens). `#p-cats` is now the body of `#evwin`; `#notewin` holds the sources. `fixTops` sets the search bar under the tabs and stacks
the open category rows under `#tree-fix` from the window's top.

**v0.8.28 (chat 63, PTO-296).** No `outputs` tab. `#p-plans` is the body of `#savewin`, `#p-req` of `#expwin`; `#reqwin` opens over
`#expwin` and Escape closes the top one first.

**v0.8.29 (chat 63, PTO-297).** Tab order `max` (PTO Maxxer, shown on load since v0.8.30), `maxxer` (Config), `events`; Events: search, Calendar
Legend, Day details.

**v0.8.41 (chat 66, PTO-113, PTO-236).** Menu: Dark Mode (`#menu-dark`) is gone; `paintTheme` no longer mirrors it. `#reqwin` (`.win.rq`, the
Print window) has no `.win-h`; sections `[data-s=hr|me|cards]`, each `.rqh` holding the `h3` and `.rqt` (`#req-copy-<k>`, `#req-print-<k>`,
class `.cmpb`); `#sumline` heads `me`, `#blocks` is `cards`; the foot holds `#req-msg` and `#reqwin-x` (Close). `SECT` gives each text its
lines, PDF heading and file stem; `fillReq`, `openReq` (the menu's Print); Print sets `body.printreq` and `body.dataset.ps` to that
section; `printPdf(k)`. `#expwin` (`#p-req`): a `.pnote`, `#cal-ics`, `#cal-gcsv`, `#cal-ocsv`, `#toast`; `calEvents` (the breaks shown),
`calFile(kind)` through `offer`. `#view`, `#clear`, `disarmClear` and the PTO Requests Reset are gone. `--entry-line` is bronze
`#8A6D1F` / khaki `#A88B4A`, apart from `--sel`.

**v0.8.42 (chat 66, PTO-303).** `#p-days` is `data-g="max"`, before `#p-max`, holding `#meter` and `#pin-startn`. `#p-acc` (PTO Accruals,
`#h-acc`, Reset `#acdef`) is the first panel of `.advb` and holds `#accf` unchanged. `#pdef` resets `S.bal` and the start figures; `#acdef`
resets `S.pin`.

**v0.8.43 (chat 66, PTO-304).** `#accf` and `#accf-t` are gone. `#pc-on` (Off/On) leads `.pin-cad`; it toggles `S.pin.mode`; a `#pc-<cycle>` click sets
`S.pin.cad` and mode `accrued`. `renderInputs` presses `#pc-on` (text Off or On, green while On since v0.8.44) while accrued, presses a cycle only while accrued, and hides `#pin-payrow` while not.

**v0.8.45 (chat 66, PTO-305).** `#detail-date` (`.phr.ddate`) on the Day details title line; `renderDetail` writes it and no longer draws `.status`
or the `h3`. `.left > .search` holds `svg.sq`. Config on load: `#p-sched`, `#p-legal`, `#advf` open; `#p-acc`, `#p-start`, `#p-special`, `#p-pers` closed.

**v0.8.46 (chat 66, PTO-306).** `#pdef` and `#acdef` are gone. `homeDay()` is `ST`, else 01/01 of the first year in `YS`; `viewChanged`,
`startSet`, `applyScenario` and the first render set `selDay` to it.

**v0.8.47 (chat 66, PTO-307, PTO-308).** `#pc-on` is in the `#p-acc` summary (`.phr`); its click stops the summary toggle. `renderInputs` hides
`.pin-cad` while not accrued (`#acc-off`, a line shown while Off, was removed at v0.8.48). Copy to and Reset no longer call `scnToast`; Open does.

**v0.8.49 (chat 67, PTO-113).** `#reqwin` has two sections, `[data-s=hr|me]`, two columns, one under 700px. `#blocks`, `.brk*`,
`specialCard(s)`, `startRename`, `hlBrk`/`HL` (PTO-208) and `curBreak` are gone; `renderBlocks` is `renderSum` (`#sumline`, the My Plan
buttons). Break names a user typed (`BRKNAME` `user`) still load and show; nothing types a new one. Tests: `T.requests` and I5 read
`shownBreaks()`; K8 and the T-01 x check retired.

**v0.8.50 (chat 67, PTO-309, PTO-113).** The template is a full document: doctype, `<html>`, `<head>` with charset and viewport,
`<body>`; the server's wrapper rules it replaced (safe-area padding, `[hidden]` display none) sit at the end of the style. The Print
window's `me` section is titled PTO Request Details; its print and PDF head reads PTO REQUEST DETAILS, the PDF `pto-request-details-<years>.pdf`.

**v0.8.51 (chat 67, PTO-210).** `cardX(G, hd)` puts `.x` in the `.sughead` of a card keyed `p:` or `e:` (A8). A reminder's x calls
`persDrop(p)`, the Personal Reminders x; an event's sets it to `T_ON` (a US holiday: `US_CAL`) and runs `treeDone`.

**v0.8.52 (chat 67, PTO-232).** Dates: `monDay` (Jan 1), `dy` (Jan 1, 2027), `dh(i, y)` (no year under heading `y`, else `dy`),
`rng(a, b, f)` (a – b); `fmt`, `noYear`, `short` and `reqDay` are gone. Under a year heading (`dh`): the cards, the box line, a card
at rest's title, the chevron labels. A year on every date (`dy`): Day details, the calendar day's hover, the Events lists and search
(both `.yr` always), Pre-approved (`spanTxt`), the reminder PTO hover. Personal Reminders read `Mar 10`; the state's list in Employer
Holidays always has its year line. HR request, PTO Request Details and the calendar files: `fullDay` (Thursday, December 30, 2027).

**v0.8.54 (chat 68, PTO-310, PTO-311).** `sugCard`: `tWhen` is `rng(a, z, monDay)`, no year; `mid.title` keeps `when`. `#pc-on` no longer sets `#p-acc` open; `renderInputs` leaves `.pin-cad` shown (no pill pressed while Off) and hides `#pin-payrow` and `#pin-raterow` while Off.
**v0.8.55 (chat 68, PTO-314, PTO-315).** `#pc-on` is gone; a `pc-<cycle>` click sets `S.pin.cad` and `accrued`, or `granted` when it is the picked one while accrued. `.sugfold > .divlab` carries the year divider look.
**v0.8.56 (chat 68, PTO-211, PTO-315, PTO-316).** `renderSugs`: `listY(G)` lists a card of a break with `n > 1` under the year of the break's first day (`segments()`), else its last, else `cardYear`. `.auto > .divlab` takes the year divider look; `.sugrun` 24% tint and a 2px inset outline.
**v0.8.57 (chat 68, PTO-315).** `#auto` is a panel (`details.panel.auto`) with `#aureset` (Days to Use to All, then `autoUndo`); `#adef` no longer resets `S.auto.n`. `#p-sug<YEARS[0]>` has its summary hidden; `#h-sug<y>` reads the year and `yearFrom`.
**v0.8.58 (chat 68, PTO-317, PTO-318).** `aunTicks`: step `ceil(mx / 5)`, ticks from the step to All, none at 0, on the line (`.aunk` top 2px, 10px). `.aunt` is 14px. `#au-msg` takes no room while empty. `#pdef` on the PTO Days title line.
**v0.8.59 (chat 68, PTO-238, PTO-319 to 321).** `#au-msg` is gone (`autoSay` is still set and cleared). `#sumpd` (`.sumline.sumbtn`) at the foot of `#p-days`: `renderSum` copies `#sumline` into it; a click is `openReq("me")`, which scrolls to that section. `.left > #p-days` is sticky at `top: var(--bar)` (901px and up).
**v0.8.60 (chat 68, PTO-323).** `calTo(i)` scrolls the calendar to a day (`CELLS`, else `GHOST`); the card centre calls it after every click, A5 included.

**v0.8.61 (chat 69, PTO-114).** Phones (screen, max-width 900px): `.desk` is a sideways scroller with scroll snap, columns `repeat(4, 100%)`,
rows tabs / panes; `.left` is `display: contents`; the panes are `.pane[data-p="max"]`, `.main`, `.pane[data-p="maxxer"]`, `.pane[data-p="events"]`
(order `PANES`), each its own vertical scroller; html and body do not scroll. `.ltabs` shows at every width (`grid-auto-columns: 1fr`), sticky
`left: 16px` on phones; `[data-t="cal"]` is hidden from 901px, where `.pane` is `display: contents` and `.left[data-tab] > .pane` shows one group
(the panels are no longer children of `.left`: `.left > X` selectors read `.pane > X`). `goPane(t)` selects a tab and slides the row; the row's
`scroll` selects the tab of the pane it settles on (`aim` ignores the panes passed during a slide). `see(el, o)` replaces `scrollIntoView` for the
calendar and the panes: below 901px it scrolls the element's own pane only (`block` start, center or nearest), else the native call. `calTo`
(a card centre click) also brings the Calendar pane on a phone; a step tap, Auto-plan and Day details scroll the calendar pane without leaving
the pane in use. `NARROW` is `matchMedia("(max-width: 900px)")`. Desktop screenshots at 1000 and 1500px are pixel-identical to v0.8.60.

**v0.8.62 (chat 69, PTO-324).** The Calendar Legend panel (`#p-legend`) is gone from the Events tab; the same `.legend` sits in `#keypop`
inside `#keyfab` at the end of `.main`, opened by `#key-b` (`aria-expanded`). `#keyfab` is sticky `bottom: 14px` in `.main` (desktop and the
phone Calendar pane alike), so the button holds the calendar's lower right while it scrolls and rests under December at the end. Closes on a
second click, Escape on the button, or a pointerdown outside `#keyfab`. Hidden in print.

**v0.8.63 (chat 69, PTO-084).** `#key-b` reads Legend and takes the ink fill (`.keyfab .cmpb`: ink background and border, `--bg` text; hover and open 85% ink).

**v0.8.65 (chat 71, PTO-302).** The greyed Account entry is gone from `#menu`; the menu ends Tip Jar, Contact & Privacy, About.

**v0.8.66 (chat 71, PTO-326, PTO-027).** `#menu-about` opens `#aboutwin` (`.win.wn`, body `.pol`): the approved About text, the PTO-027 disclaimer,
then a Sources and Notes section holding the old `#notewin` paragraphs (`#keepnote` included). `#notewin` and `#menu-notes` are gone.

**v0.8.67 (chat 71, PTO-327).** `#p-cats` is a `details.panel` (`data-g="events"`) again, titled Event Catalog (`#h-cats`), closed at load,
between the search and `#p-detail`; `#evwin` and `#menu-ev` are gone. `fixTops` stacks the search, `#p-cats > summary` and `#tree-fix`
(each skipped at zero height), then the open nodes; the panel's `toggle` reruns it. A search result does not open the panel.

**v0.8.70 (chat 73, PTO-032, PTO-028).** The page fetches nothing. `assemble.py` writes `@font-face` rules with base64 woff2 into
`<style>/*FONTS*/</style>` (Familjen Grotesk 500/700, Public Sans 400-700, IBM Plex Mono 400-600; latin and latin-ext subsets from
`@fontsource` 5.3, OFL texts beside them in `build/vendor/fonts/`), and jsPDF 2.5.1 (`build/vendor/jspdf.umd.min.js`) as inert text in
`script#lib-jspdf` (`type=text/plain`); `loadPdfLib` runs it the first time a PDF is made. The page test assembles without them (placeholders
left; system fonts, no PDF). Contact & Privacy names only the host. Head: description, canonical `https://ptomaxxer.com/`, `og:*`
(no `og:image` until the share image), `twitter:card` summary. Page 1.56 MB (was 0.88 MB): fonts ~0.31 MB, jsPDF 0.36 MB.

**v0.8.71 (chat 73, PTO-045).** The greyed Tip Jar menu entry reads v1.1 (its title "Coming in v1.1").

**v0.8.72 (chat 73, PTO-345, PTO-346).** Export offers iCalendar (.ics) and Google (.csv); `#cal-ocsv` and the Outlook CSV branch of `calFile` are gone.
The build label under the title (`#ver`, `.ver`, PTO-205) is gone from the page; `BUILD_RAW` stays in the script for publish-prep and tools/deploy.

**v1.0.a (chat 76, PTO-328, PTO-329, PTO-337, PTO-031).** Open: `#open-ask` (`.start-ask`) in `#cmpwin`, `openPend`, `openTake`, `openUnask`; a file is
taken at once only when no plan holds data. Print: `printOff` on `afterprint` and on the Print window's close; `latin1()` before `doc.text`.
Gone: `autoSay`, `autoBreak`, `holKind`, `modeLabel`, `#st-note`, `startEarly`, `#au-msg`'s CSS. `.ics` lines fold at 75 octets (`fold` in `calFile`).
Head: one `script[type="application/ld+json"]` (WebApplication). `build/static/` (robots.txt, sitemap.xml, llms.txt, faq.html) is copied to
`site/` by `tools/deploy`, not by the build; `site/_headers` covers /faq (inline style only, no script).

**v1.0.b (chat 76, PTO-338, PTO-331, PTO-329).** `#p-special` is titled Blackout Dates: `.mpills` (`#mp-teacher`, `#mp-manu`; no `#mp-custom`), `#mand-list.mlist`, `#pre-err`.
`renderPre` draws the whole list from `preRuns()` (PTO on) and `S.mand.list` (PTO off) in date order, then the entry row (`#bo-name`, `#bo-a`, `#bo-b`, `#bo-pto`,
`#bo-go`; `SXD` holds what is typed, in memory). `preDays(a, b, own)` is the old form's checks. `renderMand` only paints the pills. A mand row may carry `t`
(teacher, manu); `S.mand.k` is derived (`mandNorm`); the default is an empty list, and a blank row or `k: "custom"` in a stored plan is dropped on load. `MAND_MAX` 24.
Gone: `#sx-pre`, `#sx-mand`, `SX`, `sxPaint`, `#pre-form`, `#pre-a`, `#pre-b`, `#pre-list`, `#mand`, `#mand-note`, `#mand-add`, `mandChanged`, `pickMand`. `T.pre` in the
page test types into the entry row. Print: `body.printreq #reqwin::backdrop { display: none }`. Head: `og:image`, `summary_large_image`, three icon links to files of `build/static/`.

**v1.0.c (chat 76, PTO-347, PTO-348, PTO-349).** `refreshYear` writes a cell's class and parts only when their text changed (`btn._c`, `_l`, `_i`, `_d`, `_b`, `_p`); a new
writer of a cell must go through it or clear those. `goPane(t, now)`: `now` slides without animation; the last line of the script opens a phone on `cal`.
`#pdef` arms like `#adef` (`disarmSugClr` covers both) and on the second press clears every PTO day not past, Auto-plan's state and `S.auto.n`, then the
figures. `#aureset` is gone. `build/static/llms.txt` is Lief's text (chat 76).

**v1.1.c (chat 79, PTO-045).** The Tip Jar menu entry is live (`#menu-tip`, `data-href` https://ko-fi.com/ptomaxxer): a click closes the menu and opens Ko-fi in a new tab (`noopener,noreferrer`); a top-level navigation, so `_headers` needs no line for it.

**v1.1.f (chat 79, PTO-374).** `#aboutwin` and `#privwin` are gone: their bodies are `#menu-about-p` and `#menu-priv-p` (`.mpane`) in `#menu`, opened by their entry (`aria-expanded`), one at a time; `.menu.wide` while one is open. Arrow keys move among the entries only (`:scope > button`); Tab may enter a pane; the menu closes when focus leaves `#mnav`. `/contact`, `/privacy`, `#contact`, `#privacy` open the menu at Contact & Privacy. The Attributions summary keeps the focus on a click.

**v1.1.g (chat 79, PTO-375).** `.mpane` is absolutely placed beside `#menu` (to its left; below it under 760px). `#menu-priv` reads Privacy and has no Contact section; About holds the address. `/contact` and `#contact` open About, `/privacy` and `#privacy` Privacy. `#i-ext`, the new-tab mark, sits after Ko-fi on Buy me a Coffee. `.menu` min-width 236px.

**v1.1.p (chat 81, PTO-382, PTO-383).** `evList` rows: `.sw` (dot) first; `.dt` is `monDay(i)` (no `.yr`); the row `title` is its tags (`plF || placeOf`, `src.tag`, Solemn day) or none. `.stw` and `.ext` inherit the row's font (`.row.t4` and `.evs li.t4` are muted; t1, t2 bold). `.node:not(.sel-row)` starts 6px in (l1 24, l2 42) and its `.st` is 13px, 2px 10px 2px 6px. `settings.tsv` `split_by_date` (events.py key `|YYYY-MM-DD`): the three moon phases are one event per date.

**v2.0.c (chat 84, PTO-388).** `#strip` (between `header.mast` and `.desk`) holds `#p-days`, `#p-sched`, `#p-legal` and `#p-calc` (new: `#sumpd`, out of PTO Days); each box is `--sh` (124px) high and scrolls inside (`overflow-y: auto`); their summaries `preventDefault`, so they do not fold. Below 1200px the strip is a sideways scroller (300px a box, scroll snap), phones included. Drops: `#oshift > .drop` (holds `#spills`) and each `.lfold > .drop` (the holiday rows; `cur` in `renderSchedule` is the drop, `cur.parentNode` the fold) are `position: fixed` at the box's `--dt`, `--dl`, `--dw`, `--dh`, set by `placeDrops()` on toggle (capture listener on `#strip`), the strip's scroll and resize; one open at a time, `pointerdown` outside or Escape closes. Other Shifts no longer opens on a change of schedule (`schedSig` only). Header: `#mreg` holds `#ctry` (a select, United States only, placeholder for PTO-386) and `#stbox` (the state field `.stsel`, `#usst-add`, and `#stlist`, shown as a drop while `#stbox:focus-within` and not empty; `#stfold` is gone). Under 1100px `#mreg` is the header's second row. Tabs: Planner (`max`), Calendar (`cal`, phones), Events, Advanced (`basic`, Setup until v2.0.b), `PANES` in that order; `#lpane` opens on `max`. `#advf`'s divider is not drawn (`display: none`), the fold stays open.

**v2.0.d (chat 85, PTO-389 to 394).** `.strip .mgrp` rows: year line, the 28px boxes, the labels (`grid-row` 1, 2, 3; the markup order is unchanged). `#accf` (an `.oshift` in `#p-days`) drops `#pin-acc`; `#p-acc` and `#h-acc` are gone. `packages.tsv` row `none` (empty set): `pk-none`. The strip's `pointerdown` closer spares an open `.lfold` when the press is in `#hpkg` (PTO-391). `#calcdef` (Reset All): armed through `disarmSugClr`'s list; confirmed, `YS` back to `[YEAR]`, the plan's data and name cleared, `applyScenario(null)`, `scnKeep()`. Slider: `.auny` reads None; `aunShow` sets `--fr` on `.aunt` (the fill) and `.on` on `.auny` (at 0) or `#au-no<y>` (at All), `.off` on the row while disabled; each row holds its note `#au-nt<y>`, `<y> Days to Use` when more than one year shows (`renderAuto`); ticks stop short of the end.

**v2.0.g (chat 85, PTO-386, PTO-389, PTO-397).** `combo(inp, list, items, cur, pick, esc0, head)` drives `#ctry`/`#ctry-list` and `#usst-in`/`#st-list`; a list keeps the focus on its field (`pointerdown` prevented). `CTRY` (not kept with a plan) holds the country; a country other than the United States disables the state field (`.stbox.off`). `META.countries` comes from `countries.tsv`. The state's days (`#stlist`, PTO-293) are drawn as before and copied to the head of `#st-list` while the field holds the chosen state whole; `#usst-add` is gone, `stClear` puts back what was held before the state's schedule. `pk-an`/`pk-anl` is All / None: `anStep()` steps `ANPREV` (a `bankSnap()`), `bankTake()`, `bankBack()`; `syncPkg` names it.

**v2.0.i (chat 85, PTO-386, PTO-397).** `combo` builds `.cprev` (when given `prev(v)`) and `.copts` inside the list once; `showPrev` reads `hov`, the arrowed row, or the choice. `stHtml(code)` gives any state's own days (S.st set to it for the read); `drawStList` uses it. `stPick` = `stSet`, then `pk-st` clicked, the first shown year's fold opened (`LOPEN`), the first `.sttag` row scrolled into the drop. `stSet` puts back `STPREV` when the state's schedule was chosen. `renderSchedule` tags rows (`.sttag`) while `pkgOf()` is `st`: STD days, and holiday rows on in `stMap()` but not in Federal. `ANOFF` (All / None off): `syncPkg` unchecks every pill while `S.bank` equals it; any pill, Employer Holidays Reset or a plan read clears it.

**v2.0.j (chat 85).** `pk-an`, `anStep`, `ANPREV`, `ANOFF` and `AN_K` are gone; `drawPkg` draws every package but `none`; the `#hpkg` click handler turns a checked pill off with `pkgNone()` (`bankTake` of the `none` package), the state's pill included. `combo`: Escape calls `draw(false)`; `showPrev` takes the only row left.

**v2.0.p (chat 87, PTO-396, 402 to 409).** `#hovtip` splits `data-tip` on `_` and wraps odd parts in `<u>`. `#accf-l` is set in `renderInputs`. `#st-tdy` (Today) calls `startToday`; `#st-date` (Future Date) sets `FD_OPEN` (a `var`: `paintYearPills` can run before its line) and focuses `#st-in`; `renderStart` reads `todayStart()`; `yearPick` and `startSet(null)` clear `FD_OPEN`. `renderPre` lists a row with `t` (Teacher, Manufacturer) only while its first day's year is shown (`YS`, or the start's year).

**v2.0.r (chat 87, PTO-411 to 414).** `mandClick` keeps only untagged rows and the pressed set's. `stOff` (in `buildPkg`) unticks `stMap` rows Federal lacks and clears `STD`, keeping `SADD` so the state's days stay listed. `renderSchedule` marks `.stday` while `S.st && stOwn()`. `#sumpd` is a `div` with no listener.

**v2.0.s (chat 88, PTO-411, PTO-415).** `S.mand.kept` (`teacher`, `manu`): the rows of the pill last switched away from, as they stood; `mandClick` fills it and reads it back, a confirmed clear deletes the cleared set's, `snapshot` writes it only when not empty. `#stbox` (`#usst-in`, `#usst-clr`, `#st-list`) is under `#hpkg` in `#p-legal`; `pk-st`, `stOff`, `#stlist` and `drawStList` are gone. `stTake()` takes the state's schedule on a pick; `#stbox.on` (set in `syncPkg`) while `pkgOf()` is `st`; `stSet` puts back `STPREV`, or, after a change by hand (`SADD`), unticks the state's own days only. `#st-list` is fixed, placed by `placeSt()` (`.lf`: the preview left of the states). Enter on a field's own choice takes it again. `--sh` is 162px under 1400px (the box's title wraps; v2.0.t, measured on a published build: the page test's page has no embedded typefaces and wraps sooner). `#mreg` holds Country alone, on a second header row under 700px.

**v2.0.u (chat 88, PTO-050, PTO-415).** `PART` (day -> `{ h, keep }`) beside `PTO`; a filled day is in both. `letGo(i)` is the release of a card or Auto Maxxer, `unclick` the user's (it drops the part day too), `unput` the bare one. Costs: `wholeCost`, `partCost`, `dayCost`, `addCost` (the fill), `goneCost`, in days of `dayLen()` hours; `bal(v)` and `balAmt(v)` write them in the unit on screen, `nd` in days, `RB` rounds the accrual forecast. `S.hrs` `{ on, len, short }`; `grantH`, `carryH`, `balH`, `perH` mark a figure typed in hours (`hunit` in a saved plan, with `hrs` and `part`, each written only when set). `partPrune` drops a part day whose day is no workday. `#hrpop` is the hours window (`hrPopOpen`, `hrTake`); `HR_HELD` swallows the click that ends a press and hold. `partRow` draws a row; `renderSugs` places them. `autoPlan`'s `choose(budget)` is one whole choice. `combo`: Escape keeps the choice; the clear mark does not reopen the list (`_quiet`).

**v2.0.v (chat 89, PTO-417 to 421, PTO-423).** `pillOf()` is the package pill that is on, read without the state's own holiday rows (`stRow`, `stKept`); `pkgOf()` still says `st` only for the state's exact schedule; `stAll()` lights `#stbox`. `bankTake` keeps `STD` and `stKept()`; `stSet` leaves the pill's package. `#sumpd` carries `data-tip` while there is a warning, shown by `#hovtip` (hover, press, keyboard focus); the Print window's `#sumline` keeps its line. `accrual().at` (day -> `{ v, used, add }`) feeds the cell titles. `renderSugs`: `held` (a break's first day -> its part days), `boxed(G)`. `--sh` is 144px at every width again. Check it with clicks on a published build.

**v2.0.w (chat 89, PTO-416, PTO-422, PTO-426).** `--ovr`, `--ovr-on`, `--ovr-ed` in the three theme blocks replace `--warn` and `--over-ink` wherever a figure, card, chevron, payday band or day is beyond the balance or ahead of accrual. A taken over-balance card's 2px edge is its 1px border and an outer 1px shadow, so no height changes. `RB` is `RN`: the forecast is exact in both units. `combo` items take `off`: grayed (`aria-disabled`), skipped by the arrows, Enter and a click; `CTRYS` sets it on every country but the United States.

**v2.0.x (chat 89, PTO-050, PTO-424).** `qh(h)` rounds hours to a quarter, `hq(v)` the same for a value in days, in Hours only; it is applied where an amount enters the ledger (`balIn`, `startEst`, `startVal`, `accrual`, `autoRoom`, the typed boxes), never to a difference. `accrual().at`'s `add` is the step from the day before. `.pchip` is a size container: its word (`.pw`) goes and its minus (`.pm`) shows where the characters (`.l8` to `.l12`) do not fit. `.sugs` has no scroller at 900px and under.

**v2.0.y (chat 90, PTO-048).** `#calc-tl` opens `#tlwin`. `tlDraw` builds the year `TL.y` from `segments()`, `bankAt`, `at()`, `preRuns()`, `S.mand.list`, `PART` and `accrual()`, and writes no state; `TL.a` to `TL.b` are the days drawn, `TL.P` the pixels a day (11; 9 on a phone), `TL.X(i)` a day's left edge. `tlLanes` places cards and flags from the year's end back, so no stem runs through a card. `tlRead` maps the scroll to a date (left end January 1, right end December 31) and writes `#tl-read`; `tlTo(i)` is its inverse (the small year `#tl-map`, today at opening). Hills take the height left (`hill`, 56 to 190px); `.tlv.tall` scrolls down only where even that does not fit, and the wheel then turns down, not sideways. Items enter by an `IntersectionObserver` (`.in`).

**v2.0.z (chat 90, PTO-038).** `S.useBy` (`{ m, d }` or null; saved as `useBy` only when set). `balance()[y]`: `gross` (available less used), `exp` (the carried days the date is about, `useCarry`), `by` (PTO on or before `day`), `lost`, `left` (gross less lost: what every over-the-balance test reads) and `rem` (the Remaining on screen). `netWith(b, all, by)` is the balance after a change, `byDay` the part of a change on or before the date. `#ubrow` (`#ub-in`, `#ub-say`) shares `.hubr` with `#hrow`; in Hours `#ub-say` is hidden and its figures are in the calendar's band and hover. `.day.useby` shows the `.pchip`; `#lg-useby` in the Legend while a year has one.

**v2.0.z (chat 90, PTO-048; replaces v2.0.y's note).** `tlData(y)` reads one plan's year, `tlTrack(D, W, X, top, hill, rowsUp, rowsDn)` draws it as one track, `tlDraw(still)` the window (`still`: no entrance, used on a zoom). `TL.view` is `"3"`, `"y"` or `""` between (then `TL.P`, pixels a day, between `tlMin()` and `tlMax()`); `tlZoom(k or view, px)` keeps the day at `px` in place. `tlPlace` gives labels their rows (several widths tried, the best kept; then a cut one moves where it has more room, then all widen); rows are reserved for the worst of the year and the current zoom, so the window's height holds. `tlShape(x, w, b, h, brk)` is the one place a break's shape is drawn. `TL.r` is the day of the reading line: the mouse (`TL.mx`), the arrow keys, a tap, the small year, or the scroll's share of the year on a swipe (`TL.swipe`).

**v2.0.27 (chat 90, PTO-038, PTO-048).** `#carryg` heads `#accf`'s drop: each year's `#mcc<year>` and its caption `#mhc<year>`, then `#ub-l`, `#ubrow` (`#ub-in`) and `#ub-say`. `placeCarry()` moves a start year's box back into its `#mg<year>` (`.c4`). `.hubr` is gone; `renderUse` writes `#accf-l`. The `.mstep` listener is on `#p-days`. `scnLoad` turns every stored plan to Days. Timeline: `tlBars` replaces `tlShape`; `D.over(i)` is a PTO or part day whose `accrual().at` balance is below zero, `x.od` a break's such days; `x.title` is its holidays where `brkTitle` is the bare month.

**v2.0.28 (chat 91, PTO-038, PTO-048, PTO-430).** `#carryg` holds a `.mgrp#cg<year>` a year: `#mcc<year>` (the entry), `#ubb<year>` with `#ub-in<year>` (each edits the one `S.useBy`), `#cub<year>` with `#cu<year>` (used of it). `#cryl<year>`, `#cryb<year>`, `#cry<year>` are the read-only Carryover of the balance row (`renderMeter`; `.c4` while shown): `carryOf(y)` less `gross - rem`. `placeCarry`, `#ub-in`, `#ubrow` and `#ub-say` are gone. `#accf-l` holds two `.fs` (`.on` green).
Timeline: `#tlwin` is gone; `#tlsec` sits in `.main`. `setView(tl)` sets `TLON`, `body.tlon`, the toggle `#vtog` (`#vw-cal`, `#vw-tl`), the `#calc-tl` pill and the phone tab's word. `ptoChanged` ends in `tlSync()`, which draws once in the next frame (`tlAgain` where it stands, `tlShow` when the year changed) and then brings `TL.go` to the middle; `see()` turns a calendar day asked for into `TL.go` while `TLON`. Heights come from `#tl-view`: month names (`TL_MO`), the plan's line `#tl-p` (`.tlp`, sticky at the left; its height is measured first, `TL.ph`), the months' totals (`.tlmt`), then the track. `TL.vw` is the width of the last draw, so a resize keeps the day in the middle. The band's narrow form is a container query on `.tlv` (640px). An async named case is allowed in `tools/tests/page.js`.

**v2.0.29 (chat 91, PTO-038, PTO-048).** `S.co` (true, false, or null: not pressed; saved as `co` only when set) and `carryOn()`; `balIn(y, "carry")` and `startVal("bal")` are 0 while off, and take a last argument `raw` for the figure kept, which the boxes show. `#co-t` and `#ac-t` are the switches, `#accf-l` the line. `S.useBy` null is the default `USE_DEF` (`META.defaults.useBy`); `useBy()` is the date in use; 12/31 typed is stored as null. `balance()[y].end`: the date is December 31, so `netWith` takes nothing off; `lost` is then for the words only. `#calc-tl`, `#tl-map` and its frame are gone; `.tlv` always keeps its 6px bar (`overflow: scroll hidden`), so a zoom does not change the height. Headless Chrome needs `ignoreDefaultArgs: ["--hide-scrollbars"]` to show it.

**v2.0.30 (chat 91, PTO-038, PTO-048).** `.subt` is plain text left of its rule. `.tlv` takes `scrollbar-width: thin` and 4px below the year (`TL_PB`, out of every height read from `clientHeight`); `onBar(e)` is the pointer over that space or the bar: `.onbar` hides `#tl-now`, and a press there does not drag the year.

**v2.0.31 (chat 91, PTO-038).** `loseSays(b)` (with the date) and `loseAmt(b)` (without) are the notice's words for a year of `balance()`, "" while nothing goes unused. `renderMeter` writes `#ubn<year>`, or `#hr-ubn` in the Hours per day row in Hours with one year shown (the box is a fixed 144px with no line to spare), and `.lose` on `#cryb<year>` and `#cub<year>`; `refreshYear` writes `#ubm<month>` and the day's `.lose`; `tlDraw` draws `.tlub` and `.tlubl` and leaves out a month's totals under it. The day band's figure is an `<i>` too, so it takes the size of the word. `#accf-l` holds two `.fs`, the state also in `.sro` for a screen reader.

**v2.0.32 (chat 92, PTO-038, PTO-048).** `.ubn`, `#ubn<year>`, `#hr-ubn` and `.sro` are gone; `.lose` on `#cryb<year>` and `#cub<year>` colors the figure `--warn`. `#accf-l` reads "Carryover On|Accruals Off"; `#co-t` and `#ac-t` hold the name alone and `aria-pressed`. Timeline: `TL.a` and `TL.b` are January 1 and December 31 (a break over the year's end is cut in `tlTrack` and `tlUps`). `#tl-date` in `.tlh` holds the day, `#tl-read` the day's figures in the one line `#tl-p`. `.tlmh` (the month names, `.tlmn`) is sticky at the top, `.tlmo` the columns behind; z-index: `.tlub` 1, `.tlmh` 2, `.tlnow` 3, `.tlp` 4. `.tlv` is `overflow: scroll` both ways; `.tall` while the tracks are higher than the pane; `onBar` covers the right bar too, and a drag moves the pane down as well as along. A break's label is `TL_LAB` (22px) in rows of `TL_ROW` (27px); `.nd` drops its dates where they do not fit.

**v2.0.33 (chat 92, PTO-038, PTO-048, PTO-438).** `.ubm`, `#ubm<month>`, `.tlub`, `.tld`, `tlFlags`, `tlDowns` and `TL_FLAG` are gone. `tlMarks(y0, y1)` gives a map of day to `{ l: [{ cls, n, ic }], m }`: the names for `#tl-names` (`.tldn`, in the plan's line) and the half mark (`ev`, `pers`); `D.sel(i)` is a day in a break, `.un` its opposite. `.tlq` groups `#tl-read` and `#tl-names`; it takes a second line at 1080px of pane and under, where the names' line is always kept. `TL.ub` is the day carryover expires and its words, written to `#tl-exp` (`.tlh`) while the line is within 3px. `dayPick(i, gh)` is the calendar's click; `tlPick()` calls it for `TL.r` (a mouse click that was no drag, Enter or Space, a tap within 10px of the line; a tap elsewhere moves the line). A drag starts after 4px. `.sro` is back, for the list of dates a screen reader gets.

**v2.0.34 (chat 92, PTO-431, PTO-433, PTO-040, PTO-048).** `SCN.on` (a set, stored as `on`) holds the plans that are on, `SCN.cur` the one the page works on, always in it. `scnFlip(k)` turns one on or off, `scnShow(k)` shows one alone, `scnMany()` is several on while the Timeline shows, `scnMulti()` paints what is off (`body.multi`, `inert`) and redraws the cards when it ends. `applyScenario` is `scnApply` (the state, nothing drawn) and the drawing. `tlPlans(y)` reads the other plans through `scnApply` and puts the page's own back from `snapshot()`, in one go, and keeps each in `TLC` by its stored text and the year (23 ms for three plans, 1 ms after). `tlData` therefore returns everything a track needs (`cls`, `fr`, `cum`, `pm`, `ub`, `show`): `tlTrack`, `tlBars`, `tlDay` read no live state. Each plan is a `section[data-k]` in `#tl-c`; `#tl-p`, `#tl-sum`, `#tl-read` are the first one's. `tlEven` sets the figures in columns. `#tl-names` is in `.tlh`; `.tldot` (one a plan) and `.tlnow` follow `--tx`. A file or a browser's store of three plans opens with Plan D empty.

**v2.0.35 (chat 93, PTO-048).** `x.c` is a break's PTO in the unit of the balance (`dayCost`); `tlDay` ends in "PTO in break" ("PTO hours in break" in Hours), a dash outside one, and `tlUps`' `sub` is the dates alone. The plan's line keeps one row from 975px of pane (tighter gaps to 1080px). `.tlr.h` (Hours) is two columns on a phone, where the four figures ran past the window.

**v2.0.36 (chat 93, PTO-038, PTO-442 to PTO-446).** `#cof`, `#accf`, `#hrf` in `.folds3`; labels `#cof-l`, `#acf-l`, `#hrf-l`; switches `#co-off` `#co-on`, `#ac-off` `#ac-on`, `#u-days` `#u-hours` (moved from the title). `#co-t`, `#ac-t`, `#accf-l`, `.subl`, `.subt` are gone. `#hrow` is in `#hrf`, its fields disabled in Days. `CLK` is the clock; `#cryl<year>` takes `.by` and the date while `loseAmt(b)` and the date is ahead. `payRun(y)` gives `{ cum, s, all, n, off }`: `accrual()`, `autoRoom()`, `startEst`, the rate boxes and their `change` all divide by its `s` (`startPays` is gone); `#pin-sus<year>` and `#pin-susn` show while `off`. State: `stTake` only adds; `STNEW` is what it ticked, `stSet` takes that out, `bankTake` and `stRead` (after a plan is read) set it; `stRow` leaves Federal holidays out; `STPREV`, `bankSnap`, `bankBack` are gone. `tlData`'s title ends in Break where a part of it is a month. `TL.hold` `{ d, x, y }` is the day and the mouse's place at the first turn of the wheel: `tlZoom(k, px, d)` keeps that day, `pointermove` within 3px leaves it, any other, a sideways scroll or leaving the pane ends it; a click meanwhile takes the day the line is on (PTO-438).

**v2.0.37 (chat 93, PTO-442, PTO-443, PTO-447 to PTO-449).** `S.co` is gone: `carryOn()` is any live year's `carryOf(y) > 0`; a plan saved with `co: false` loses its carryover when read. `#co-*`, `#ac-*`, `#u-*`, `#hrow`, `#sp-week`, `#pin-susn` are gone. `#hrf`'s summary has its own click (no native toggle). `foldSay(e, name, word, on)` writes every fold's label: `#cof-l`, `#acf-l`, `#hrf-l`, `#osh-l`, `#hl-l<year>`. `listOwn(y)` is Custom. `pickSched("week")` from a 9/80 keeps the week with the fewer days off. `placeDrops()` also sets `--tx` and `--tw`, and runs on a box's own scroll.

**v2.0.39 (chat 93, PTO-440, PTO-451).** `tlBand` draws five `.st` (the second, `.dy`, is PTO Left and follows the line: `TL.rd`); `tlTag` the words in `.tltag` (`TL.tg`; `.lf` at the line's left). `tlDay`, `.tlr`, `#tl-read` are gone; `D.rem` and `D.ob` are the year's Remaining and what is over it. Every `pin-` id and class reads `acr-` (`#acr-first` First Payday, `#acr-rate<year>`), because LastPass took the rate field for a PIN; older notes here use the old names, and `S.pin` in a saved plan is unchanged.

**v2.0.40 (chat 94, PTO-440, PTO-441, PTO-428, PTO-341).** `tlBand` draws four `.st`: Total PTO Available (`D.tot`, Remaining plus Used), PTO Used (`D.used`, pre-approved counted), PTO Remaining (`.ov` below 0), Breaks; `D.ob`, `TL.rd` and the `.st.dy` figure are gone. `#tl-pl` holds a choice pill a plan (`data-k`), a click is `scnFlip`. `#tl-names` holds a `button.dn[data-g]` for a holiday with a listed card while one plan is on; `tlCard(g)` opens the left pane on Planner and marks the card `.seek` for 1.8s. Year: `#vw-yr` in `#vtog`; `YRON`, `YR` ({ y, f: the keyboard's day, q, top: the calendar's scroll }); `setYr(on)`, `yrOff()`, `paintVtog()` (the toggle and the phone tab's word, for all three views); `setView(true)` ends Year first. `#yrsec` (`.tl.yr`) in `.main`: `.tlh` with `#yr-yp`, `#yr-nm`, `#yr-sum`; `#yr-v` (keys) holds `#yr-c`, a grid of `--yc` columns of `.yrm` (`.yrmt` the month's name, a button; `.yrg` the days, `.yd[data-i]` with `pto`, `legal`, `off`, `pre`, `leave`, `part`, `ov`, `str`, `mk ev|pers`, `past`, `today`, `kf`), cells `--ych` high (18 to 40px, set to fit the pane). `ptoChanged` ends in `yrSync()`; `see()` does nothing while Year shows.

**v2.0.41 (chat 94, PTO-440, PTO-441, PTO-452, PTO-454 to PTO-457).** `SCN_NAMES` read Plan 1 to Plan 4. `#tl-yp` is gone: `tlYear()` is the first live year of `YS`, `tlYearOk(y)` a live year in `YS`, and `tlSync` keys on `YS` (`TL.ys`). `.tltag` stands at `TL.ph + 3` on `--bg`. `placeDrops` measures `--tx` from the drop's own left edge and sets `.tabft` and `--lb` (the label's foot to the line's foot) while the tab is at the box's foot; the tab's `::before` stops 8px over the line and its `::after` draws the two 8px quarter rings. `build/scripts/plainzero.py` took the dot out of Plex Mono's zero (run once; the woff2 files are committed).

**v2.0.42 (chat 94, PTO-434, PTO-341, PTO-453, PTO-455).** Basic: `BASIC`, `setMode(basic, keep)`, `paintMode()`, `advUsed()` (the snapshot against `SCN_DEFAULT` on the keys in `ADV`), `BAS` (the years and `YF` put back on leaving), `MODE_KEY` in localStorage; `body.basic`; `#mtog` (`#md-b`, `#md-a`), `#adv-n` in `.brand`; `#b-auto` in `#p-days` takes `#au-strat` while Basic. `paintPanes` sets `xp` in Basic. The page test's `install` puts the page in Advanced; case B1 is Basic. `#vw-yr` is gone: `#calh` (`.tlh.calh`) over `#year` and Year's head hold `.calv` (Months | Year, `data-v`), one click handler on the document; `YR.want` is the span Calendar comes back on. Tabs: `.tabfl`, `.tabfr`, `--el`, `--er`, `--jl`, `--jr`.

**v2.0.43 (chat 94, PTO-455, PTO-453, PTO-434).** `tabDraw(t)` draws `svg#tabo` (fixed, z 41) from placeDrops' `tabPath` `{ d, q, tl, tr, fl, fr }`; points rounded to `devicePixelRatio`. While `.tabft`, the label's `::before` and the drop's top line are off, and `#strip > .panel.tabft` has no foot line. The toggle event closing a fold calls placeDrops too. `.tabfl`, `.tabfr`, `--el`, `--er`, `--lb`, `--jl`, `--jr` are gone. `#adv-n` is a `span` (role status). `.vtog.mtog` is a two-column grid.

**v2.0.44 (chat 94, PTO-434, PTO-341, PTO-458).** `#b-auto` and `#calh` are gone. `#p-amx` (Basic only) holds `#amx-b`, which takes `#au-strat` in Basic. `#fspan` (`.vtog.calv.fspan`) sits in `.kfr` with `#key-b` in `#keyfab`; `.calv` covers it and Year's head pair. `.year` puts 1 to 3 months across by width (`--mw` 418px for both formats). `sdots()` writes `#sdots` (after `#strip`) on the strip's scroll, a resize and a mode change.

**v2.0.45 to v2.0.46 (chat 94, PTO-434, PTO-341, PTO-459).** `#p-amx` follows `#p-legal`. xp cells: `aspect-ratio: 1 / 1`, `max-height: 96px`; `.month` is container `mo` (under 600px one name, two lines; `.day:has(.mon)` one line). In Year `#keyfab` is absolute (right 4px, bottom 12px) and `.main` keeps its gutter and 4px, `.keyfab` is sticky at bottom -20px, so both spans put it on the same spot; `.yrv` leaves 56px at its foot. `tlFig(D)` writes the four figures for `tlBand` and `yrDraw`; `tlU(D, v)` is Day(s) or Hour(s).

**v2.0.47 (chat 95, PTO-437).** `tlCand()` draws `candDays` in the worked plan's `.tlcand` group (last in its track's svg): one dashed rect a run of days, 5px wide at least; called by a card's `cand` and at the end of `tlDraw`.

**v2.0.48 (chat 95, PTO-461).** `tlBars` classes: `p` PTO, `v` past the balance, `o` a day off (gray), `h` a holiday in a break, `e` pre-approved, `l` leave, `f` a long weekend with no PTO (gray, faint); gradients `#tl-gp`, `-go`, `-gh`, `-ge`, `-gl`, `-gf`.

**v2.0.49 (chat 95, PTO-451, PTO-462).** `noFill(i)` and `NOFILL` put `autocomplete="off"` and the marks of LastPass, 1Password, Bitwarden and Dashlane on every text field (the template's carry them in the markup): a new field needs them too, and case S4 says so. A rate field is `rateId(y)`, `#acr-each0` (first year) and on, class `.mnum`, as the Hours fields are; `#acr-sus<year>` has its words only while it shows. LastPass's own roots are `display: none`. `mandChanged(k)`: the set differs from `mandPreset(k)`, so a clear asks. A Blackout row's date change reads both of its fields.

**v2.0.50 (chat 95, PTO-463, PTO-464).** `autoSeek(y, left, unused)`: the carried days Auto Maxxer is to use by their date. `autoSolve`'s `o.run(c, y, before)` carries the year's count over the date: after it at least `F[y]` counts as used, so the budget (`left` + `autoSeek`) keeps L3 with no more state; `autoRoom(F)` reads accrual the same way. Balanced's half pass has no `run`: half is the weeks' own share. `plan(keep, {})` is the plan of old, taken only where Days to Use falls short. Hours: `#hr-off`, `#hr-on`, `#hrg` (`.c2` without a short day), `.mstep[data-h]`; the fold is a plain details.

**v2.0.51 (chat 95, PTO-460 first part, PTO-465 to 467).** `floorI()` is the first day shown: today, or `ST`. `RSETS` lists the ranges as steps from `Y0()`, this year; the pick is kept in `RNG_KEY`, not in the plan. `viewYears()` hides the months gone by, `refreshYear()` marks a day gone `.gone` (blank) or `.gonew` (its whole week, no room taken). `tlData(y, z)` runs over the range; `D.yrs` holds each year's figures, `TL.fy` the year the pane shows (the reading line's). The left pane has no Advanced tab: `#p-special` and `#p-pers` are drops of `#bof` and `#ref`, `#au-strat` and `#au-ns` stand in `#p-amx`.
**v2.0.52 (chat 95, PTO-460 second part, PTO-254, PTO-340, PTO-260, PTO-259).** The ledger runs on PTO years: `pys()` (the page's years, with `YEAR - 1` in front where `S.renew` is set), `pyOf(i)`, `pyA(y)` and `pyB(y)` (first day, and the day after the last), `pyLive()` (not over by the starting date), `pyOn()` (those shown), `pyName(y)`. With 01/01 `pyOf` is `yearOf`. Never sum PTO by `yearOf`: `pyDays(y, days)` also leaves out what lies before the anchor. Prorate: `S.pro` (the day ticked), `proI()` (the anchor), `proY()`, `grantOf(y)` (what the year brings; `balIn` is what was typed), `inHand(y)`, `S.hand`; `carryOf(y)` is either. `startBal`, `startPer` and `startScaled` are gone; `startOld()` reads a plan that has them. Boxes are built for `PYS`, every PTO year there can be, and hidden.
Storage: `SCN_KEY` is `pto-planner.plans.v2`, with no year in it. In memory a plan's days are still numbers from 01/01 of `YEAR`; `scnOut()` writes dates and `scnIn()` reads them, and the old kind (`SCN_OLD`, left in the browser as it was). A new field that holds a day goes in `scnDays()`. `movedSay()` is the one line.

**v2.0.53 (chat 96, PTO-460, PTO-468 to 470).** `showI()` is the first day drawn: January 1 of the starting date's year, or today; `floorI()` stays the first day that can be planned. `.day.bef` is a day before the starting date (greyed). The `ctx` and `yx` classes had been dead since PTO-332 (v1.0.d: the code followed a comment on its line); that remainder is out, their CSS stays. `tlData` takes the first day as its third argument, so every plan on the Timeline starts where the worked one does. `tlShow` and `startShow` bring the starting date to the middle. `#vtog` and `#fspan` are in `#views` (`#p-max`), painted by `paintVtog`, and `scnMulti` leaves `#views` live. The settings row is five equal columns, 320px each under 1200px.

**v2.0.54 (chat 96, PTO-460, PTO-471 to 475).** `S.start` is `{ d, e }`; `EN` is the last day (null: the end of the last year shown), `outR(i)` a day outside the range, `isPast` includes it. `S.pro` and `S.renew` read null without a starting date; `PYK` holds what was set, and the snapshot saves that. The picker is `PK` and the `pk*` functions, `startAsk(iso, years, end, keep)` applies it. `#pro-row` is in `#p-days`; `.strip.cr` is the taller row. `foldSay(e, name, on)`; `foldFit` measures with every On showing (`.mea`) and puts `n1` or `n2` on `#strip`. `persValid` gives `{ m, d, y }`, y null where no year was typed. `#aureset` is `autoUndo()`. `#pers-go` is hidden and still there: without a submit button Enter does not submit a form of two fields.

**v2.0.55 (chat 96, PTO-460, PTO-471, PTO-473, PTO-474, PTO-476).** `S.pro` and `S.renew` also read null while accrued, so `inHand`, `S.hand` and the accrued branch of `grantOf` are never reached; they stand, for plans that hold them. `PK.on` shows the picker, `PK.w` is the field in hand ("a" or "b"), `pkAim(w)` moves it; `pkPlace()` places the menu and builds the months. Custom Range is applied at once, today to the end of next year. `askReset(id, what, go)` is the Reset that asks. `.lw` is the part of a fold's name that goes (`.lg` is the Legend's swatch: do not reuse it). `#hrg` sets its own columns, for `.yrs .mgrp` would give it a year column.

**v2.0.56 (chat 97, PTO-477 to 479, 481 to 483).** `#mp-leave`, `leaveClick`, `leavePaint` (from `renderMand` and `renderPre`), `LEAVE`: the entry row's `SXD.name`. `.tlmh` is the last child of `#tl-c` before `#tl-now` (`.tlc` a flex column, `margin-top: auto`, sticky at the bottom); `.tlp` sticks at top 0; `.tlmt` at `TL.ph + 6`. `ST_WORD` reads Planner for Major. `#p-max`'s summary is hidden (`#h-max` kept); `#adef` is in `#views` (flex), inert while several plans are on. `#dd-prev`, `#dd-next` (`.ddch`) in `.ddstep` round `#detail-date`: `ddStep(d)`, `ddOk(i)` (drawn: in `CELLS`, a year of `YS`, from `showI()`, not `outR`), `ddPaint()` from `renderDetail`. `scnMulti` leaves `.pane[data-p='events']` live.

**v2.0.57 (chat 97, PTO-477, PTO-484).** `#mp-leave` is the first pill. `tlMax()` is one month (pane width / 31); `tl3()` the 3 Months pill's (/ 92, / 62 on a phone). `TL.view`: `y`, `3`, `m` (the month, the closest), `""` between; `tlZoom` snaps to `3` within 2%.

**v2.0.58 (chat 97, PTO-477, PTO-485).** `leaveOn()`: the entry row's name is Leave; `leaveClick` toggles it, `mandClick` clears it. Timeline pills `#tl-1` Month (`tlZoom("m")`), `#tl-3` Quarter (`tl3()`, 92 days at every width), `#tl-12` Year.

**v2.0.59 (chat 97, PTO-477, PTO-485).** `MSETS` (`leave`, `teacher`, `manu`), `MNAME`; `mandClick(k)` serves all three; `mandOn("leave")` is a `leave` row or `SXD.lv` (on before any break). A break added while `SXD.lv` carries `t: "leave"`. `leaveClick`, `leaveOn`, `leavePaint` are gone. A line comment ends a line: v2.0.58's comment after `#tl-1`'s listener cut off those of Year, + and - (page test Z1; Z1 sets Quarter and the scroll back for the cases after it).

**v2.0.60 (chat 97, PTO-486).** `.day` carries `--bw` (2px on `leave`, `pre`, `part`) and `box-shadow: var(--ins), var(--ring)`: `.pers`, `.ahead`, `.lose` set `--ins`, `.sel` sets `--ring` (no outline but under `forced-colors`); `.day.strj:not(.sel)` is z-index 2. `.day .dots` has a 4px foot margin. A new inset mark on a day sets `--ins`, not `box-shadow`.

**v2.1.b (chat 102, PTO-212, PTO-213, PTO-239).** `SELD` (the selection), `LASTI` (the day a Shift+click runs from), `SELMODE` (Select Days), `DS` (the open Day Status), `MACK`, declared beside `selDay`. `pickable(i)`, `blkAt(i)`, `runOf(a, b)`, `shiftPick`, `selFlip`, `dsOf`, `dsOpen`, `dsShut`, `dsApply(k, days)` sit after the hours window; `#year` `contextmenu` and the 500ms touch hold open `#dsmenu` (the hours window opens from its Hours entry, `#ds-hrs`, in Hours). `CO` (day numbers) holds Company Holidays with no US holiday; `offBuild` puts them in `OFFEV` as `coEv(i)` (`{ id: "co"+i, n: "Company Holiday", co: true }`); saved as `cal.co`, cleared by the Company Holidays Reset. The Timeline's `contextmenu` opens Day Status for the day under the pointer. PTO-239: `#namepop`, a document-level 500ms hold on `.evs li .en` or `.sel-list.in-tree .en` when cut; the click that ends the hold is swallowed.

**v2.1.d (chat 103, PTO-312).** Month: `MO` (`on`, the span; `id`, the section shown), `moOn()`, `setSpan(v)` ("1" Month, "m" Months, "y" Year; `.calv` buttons in `#fspan` and Basic's `#bspan`), `moPaint` (from `paintVtog`: `body.mon1`, `#mohd`), `moShow`, `moFit` (`--moh`, the weeks share the pane's height, 64px at least; a ResizeObserver on `.main`), `moGo` (the arrows take the month's first day). `see()` and the calendar's arrow keys turn the month to the day's. `setMode(true)` sets `MO.on` (Basic opens on Month). The `.dow` cells carry `data-d` (Sun ... Sat), shown only in Month. Theme: `ART` (`id`, `t`), `ART_KEY` (`pto-planner.theme-art.v1`), `artOn()` (a theme and not dark), `paintArt` (the tokens `--paper`, `--bg`, `--surface`, `--line`, `--field`, `--muted`, `--off`, `--off-hatch`, `--pick`, `--art`, `--artpos` on the body), `setArt`; the theme toggle and the device's change call `paintArt`. `META.themes` (taxonomy.py, from `themes.tsv`; the picture `source/theme-hiroshige.webp`, 18% over paper, inlined as a data URI); the frozen test data has none (`META.themes || []`). The Theme pane is `#menu-theme-p` in `PANES`; About's `#about-art` credits each picture. Not in the Save file: the theme is kept in this browser.

**v2.1.e (chat 103, PTO-312).** `MO` is `{ on }`; `moShow`, `moGo`, the arrows and `#mohd` are gone. `moFit` sets `--mow` on `#year` (six weeks of 4:3 days and 104px of heading in the pane's height); `body.mon1` makes `#year` one column of that width with y-proximity snap. The month heading is `.mt` (name and `.my`, the year) and `.mm`; `--artcap` (the theme's caption) shows after it in Month. `#bspan` stands beside `#mtog` in Basic. `setArt` sets `ROOT.dataset.theme` to the theme's `mode` (themes.tsv), on a choice and at load. themes.tsv gains `mode` and `panel`; the picture is 15.5% over paper (29 KB).

**v2.1.f (chat 103, PTO-312).** The span reads 1 | 2 | 12 (aria-labels One month, Months, Year; `data-w="12"` holds the widths). `body.basic.mon1 #year` is one column the pane's width; Advanced keeps `--mow`. `body.xp`'s 96px cap on a cell is lifted in Month. The print is 13% over paper (24 KB).

**v2.1.g (chat 104, PTO-312).** `#bspan` moved into `#mreg` after `#rbox` (Basic: Country, the span, then the menu), 38px tall; its pills read `1m` and the count Months would show across (`bsLbl`, from `#year`'s content width: 3 from 1,282px, 2 from 850px; run by the ResizeObserver on `.main`). Month: Basic no longer takes the pane's width; `#year` has 14px 24px 24px of room above 900px and `moFit` takes 38px more off the height. Theme: `body.art :is(...)` puts `--panel` and `--fiber` under `.views`, the settings drops, `.win`, `.menu`, `.mpane`, `.rmenu`, `.clist`, `.results`, `.keypop`, `#hovtip`, `.hrpop`, `.namepop`, `#p-cats > summary`, `.tree-fix`, `.node.open`, `.multin`.

**v2.1.h (chat 104, PTO-312, PTO-525, PTO-527, PTO-529, PTO-530, PTO-531).** The span pills are gone (`#fspan`, `#bspan`, `.calv`, `bsLbl`): the calendar's zoom is `#czw` (a sticky band of no height, first in `.main`; absolute in Year) holding `#calz` (`#cz-out`, `#cz-in`), the Timeline's 26px circles at the same spot; `czSteps()` (`1`, `m`, `y`; Basic `1`, `m`), `czAt()`, `czPaint()` from `paintVtog`; hidden on the Timeline (`body.tlon`) and on a phone in Basic. Timeline: `#tl-1`, `#tl-3`, `#tl-12` are gone; `tlMo()` is a month across, `tlMax()` a week; `TL.view` `w` joins `m`, `3`, `y`; `tlStep(dir)` serves `-`, `+` and the keys; the wheel and a pinch still zoom freely. `tlDraw` gives every track `most` label rows (PTO-531; page test Z1). `.mstep` centers its glyph (PTO-525). Theme tiles show the name alone; Hiroshige's caption is the print's title and its `surface` #f8f3e9 (themes.tsv).

**v2.1.i (chat 104, PTO-528).** `themes.tsv` column `full` (the print at full strength, `build/source/theme-hiroshige-full.webp`, 900px WebP q35, 39 KB; 56 KB inlined), inlined by taxonomy.py as `img` is. `#art-b` (Artwork, in `.kfr` before Legend; shown only with `body.art`), `#artv` (`#artv-i`, `#artv-t`, `#artv-c`, `#artv-x`) fixed over `.main`'s box; `artOpen`, `artShut` (a click, Esc, scroll, resize, or `paintArt` without a theme).

**v2.1.j (chat 105, PTO-532, PTO-533, PTO-534).** Themes are data (`docs/themes.md`). `artOn()` is a theme whose `mode` is the page's; `ART_TOK` gains `ink`, `ART_MIX` (`a_day`, `a_hol`, `a_pto`, `a_off`, `a_hatch`, `a_tlp` -> `--a-day` ... the CSS's `var(--a-*, default)`), `fiberOf(t.fiber)` sets `--fiber` (empty keeps the CSS washi); an empty column (taxonomy.py drops it) keeps the page's value. `THEME_DIR` ("themes/"; assemble.py writes "/themes/" with PTO_SITE=1) names `img` and `full`, which are files (assemble.py copies them to `build/themes/`; publish-prep to `$PTO_OUT/themes/`, tools/deploy to `site/themes/`); `thumb` is a data URI in META; the tile's CSS filter is gone (Hiroshige's thumbnail carries it). `#theme-dk` names the theme and its mode; `#theme-src` names `location.host`. themes.tsv adds `thumb`, `ink`, `fiber`, `a_*`; `theme_prep.tsv` holds each picture's prep; `tools/theme-prep` (prep, derive, check; `pto check` runs check). Merian (light) and Cosmic Cliffs (dark) join Hiroshige. data-pass.js checks every theme.

**v2.1.k (chat 105, PTO-535).** `caption` is the artwork's title alone. About's theme credits are `ul#about-art` in `details#artf` (Theme Licenses, `.attrf`, closed), after Attributions. `#theme-g` is Default, then `.divlab.thm` labels Light and Dark over each mode's tiles; `paintArt` marks `#theme-g button`s only. `#theme-v` reads Default with no theme.

**v2.1.j (chat 106, PTO-536, PTO-537, PTO-538).** Timeline: `MO` in `tlDraw` is the month row's height (`TL_MO` + 13 for one plan); a month's totals are `.tlmt` inside its `.tlmn` (the `.tlmt` layer under the plan's figures is gone). `TL.dn` (Month or closer) draws `.tldw` (a `<text>` a cell, in `tlTrack`) and `.tlmo.wk` (Sundays). `tlKind(D, i)` is the tag's second line; `tlTag` returns two spans and `.lf` measures the wider. Page test TL2.

**v2.1.m (chat 105, PTO-539, PTO-540, PTO-541).** themes.tsv gains `title` (Artwork's bold line); `caption` is short, and `capFit()` (from `moFit`) sets `#year`'s `--capw` to 130% of a hidden "December 2027" `.mt`, the caption's `::after` cut there by `padding-right` and an ellipsis. The calendar's zoom is `czSteps()` = 1, 2, 3 (from `czW()` >= 1,282px), y, in Basic and Advanced; `MO.n` (2 or 3) is the months span, `body.mo2` gives `.year` two columns at most; the ResizeObserver on `.main` repaints the zoom. `#theme-g` is Light and Dark, each led by a Default button (`data-m`); choosing it clears the theme and clicks `#theme` when the mode differs.

**v2.1.n (chat 106, PTO-536, PTO-538, PTO-542, PTO-522).** The month totals are gone (`.tlmt`, `MO`); the month row is `TL_MO` again. `tlTag` is one line; `tlKind` fills `.tltag.tlk` (`TL.tk`, one a plan), its top the middle of the bars (`base - hill / 2 - 7`), beside the line by `--hp` (half a day) + 4px, 7px at least. `.tlhill` has no `<title>`. `#menu-faq` shares Blog's listener.

**v2.1.o (chat 106, PTO-547 to 550, 552 to 554).** `setMode` sets Basic's span after `body.basic` (two months where two fit, else Month). A document Escape shuts the menu (`#mnav`). The wheel's zoom anchors `floor(TL.hold.d) + .5`. `tlMoC()` pads each `.tlmn` to center its name in view (scroll and `tlDraw`). Over 1200px `.mast` is flex and `.mreg`, `.mright` are `display: contents` (orders: `#rbox`, `#cmp-b`, `#ctbox`, `#mnav`). `MODE_ONLY` (`pto-planner.light-dark.v1`) is read by `scnLoad` when no plans are kept; the Blog and FAQ write it, or the plans' `theme`. The Blog and FAQ carry `.top` (title, `#menu-b`, `#theme`, `#smenu`).

**v2.1.p (chat 106, PTO-546, 550, 551, 555 to 557, 559, 560).** PTO Maxxer's year rows: `.sugfold > summary.yrow` (`.ypill` `#h-sug<year>`, `.yrst` `#adef<year>`); no `#adef`. `T.clear` presses every shown year's Reset. Under 700px `tlDraw` has `phone` (hill 22px at least; `most` 1 and `top` +2 where room is under 240px; tall: `overflow-y: hidden`, scrolled to its foot); a touch tap takes the tapped day. The Blog and FAQ load Familjen Grotesk 700 and Public Sans 400/700 from `/fonts` (the site's copies).

**v2.1.q (chat 107, PTO-546, 500, 550, 551, 558, 561).** PTO Maxxer's year folds as before v2.1.p (`.sugfold > .divlab`, the first year's summary hidden); no `#adef`, no `.yrow`, `.ypill`, `.yrst`. `T.clear` presses PTO Balance's Reset (`#pdef`). `#p-max` is a plain `div.pmax` (a `details.panel` until v2.1.q), holding `#views` and `#sugscroll`, the cards' own scroll area (the folds are appended there); `.views` is not sticky. From 901px `.left[data-tab="max"]` does not scroll (overflow hidden) and `#p-max` is a flex column; under 901px `.pane[data-p="max"]` does the same. `see()` scrolls `.sugscroll` on a phone. The gutter's line is transparent at rest. Blog and FAQ preload their three faces, `font-display: block`; `_headers` keeps `/fonts/*` a year. `build/scripts/pages.py` writes `static/about.html` and `static/privacy.html` (untracked) from the template's panes; `_redirects` lives in `build/static`.

**v2.1.r (chat 107, PTO-551, 561, 562, 564, 565).** From 901px `.left` and `.main` take the header boxes' hover/focus outline (PTO-396). The menu's About (`#menu-about`, the version in `#about-ver`) and Privacy (`#menu-priv`) are `data-href` links like Blog and FAQ; `PANES` is Theme alone; no `#menu-about-p`, `#menu-priv-p`, `#attrf`, `#attr`, `#about-art`, no `pvGo`. Their text: `build/pages/about.html`, `privacy.html` (read by `pages.py`). `modeTo(t)` sets light or dark and redraws the theme (`paintArt`); every mode read from storage goes through it, and `pageshow` (back-forward cache) reads it again. `#calz` margin 9px 13px. The Blog: `static/blog.html` the list, a post at `static/blog/<slug>.html`; `tools/deploy` copies static with `-r`.

**v2.1.s (chat 107, PTO-551, 561, 562, 563, 565, 566, 567).** Outlines on `:hover` or `:has(:focus-visible)` (no `:focus-within`). In the calendar (`body:not(.tlon):not(.yron)`) `.main` has no edge or padding and `#year .month` takes the outline (inset ring); Timeline and Year keep the pane's. `::-webkit-scrollbar-track { margin-block: 10px }` on `.left`, `.main`, `.sugscroll`. `czMark()` (ResizeObserver and MutationObserver on `#year`) puts `.zc` on the top-right month, whose `h3` keeps 74px for the zoom. Menu groups split by `.msep` (role separator). `.nbtn` outer corners round. Same-tab menu links leave the menu open; `pageshow` shuts it. Blog: `main.grid`, `ol.posts` of six `li` (`.empty` for none), the header line's `.nm-h`.

**v2.1.t (chat 109, PTO-569, 570, 571).** FAQ: `main.grid` > `.boxes` > `section` (h2, `hr`, answer), the header line `h1.nm-h` with `.nm.sect`; no `header`, no `footer`. `pages.py` `shell(title, desc, path, name, body)` takes the FAQ's head up to `<main`, swaps the `.sect` link for the page's, and writes `.boxes` sections (each `<h2>` then `<hr>`; Privacy's first box `h2` Privacy Policy and `.byline` Last updated). Blog `.posts` gap 28px, `main.grid` 20px on top. `.nbtn:last-of-type` (was `:last-child`, which the menu after `#theme` defeated) on all six pages. No `.cchev`; `#ctry` padding 0 9px, `.rngb` 0 12px.

**v2.1.w (chat 109, PTO-575, PTO-568).** No `.strip .divlab > span::after` (the chevron). `.strip :is(.spills, .mpills) button:not([data-arm])` and `.strip .aunr :is(.auny, output)` in row 11's box; `.mpills button.swap` centered with `align-content`. `#artv`: `.on` fades it (opacity, 1s); `artShut` drops `.on` and hides it after 1s (0 under reduced motion); the image is `ART.t.full`, `object-fit: cover` at `--artpos`; Escape tests `.on`, not `hidden`.

**v2.1.x (chat 109, PTO-575).** `.ypills:not(.calz) button` in row 11's box; `:is(.sdef, .plist .rep, .plist .ptoadd, .mlist .ptoadd, .stp, .node .st, .node .clr, .sel-list .chg, .sel-list.in-tree .row, .tag, .evs li)` take `--r`. `.strip #legal .lfold > .divlab` and `.strip #auf > .divlab`: no `::before`/`::after`, centered.

**v2.1.y (chat 110, PTO-543).** `#menu-print` toggles `#menu-print-s` (`.msub`, row 42): `data-k` hr, me open `openReq(k)`; `data-span` 1, 2, 3, 12 set `PRN.span` and open `openReq("cal")`; the menu's `open` shuts the submenu. `planCanvas(ys, { span, m0, img })`: span 12 is the year page as before; below 12 a page holds `span` months in one column (CW 156; CH 140, 86, 58), its own breaks, no year figures, holiday names in the cells at 1 and 2. `img` (from `artImage()`, the theme's `img` file, dropped if the canvas could not read it back) draws the picture cover at the theme's `position` in the body's tokens with the `--a-*` mixes, the heading and breaks on an 82% paper band. `printPages()`, `calPdf()` (pages with the picture as JPEG .82, without it PNG "FAST": the year page was 24.6 MB until now), `calFileOf()` (Save and Share: PNG at 12, the PDF below). `#req-cal-h` names the span; `#req-art-cal` (Artwork, `aria-pressed`, shown only with `artOn()`, on by default) flips `PRN.art` and redraws.

**v2.1.28 (chat 111, PTO-543).** `#menu-print-s` holds Detailed Plan and the four calendar spans (HR Request prints from PTO Results). `prnLand(span)`: 2 and 3 are landscape. `planCanvas`: W 1600 landscape, 1200 portrait; P 28; CW 156, 104, 68, 48 at 1, 2, 3, 12; CH 36 at 12, below it at least 170, 96, 84 and grown down the sheet to 1.3 CW; below 12 the months stand side by side; the canvas is widened or lengthened to Letter (`WC`, `HC`) and the drawing centered on it (`ox`, `oy`), paper, picture and bands to the edges; the heading is the page name and the plan name; no PTO Maxxer, no ptomaxxer.com. `calPdf` takes the orientation and puts each page on the whole sheet. `prnPage(k)` writes `#prn-page` at print (`@page` margin 0 for the calendar, sized by span, `--prn-h`; 0.5in for the texts) and `printOff` removes it; in print the calendar section has no top margin (it pushed the first sheet to a second page). The texts' PDF: 0.5in margins (1in until v2.1.27).

**v2.1.30 (chat 111, PTO-583).** `#req-art-cal` and `PRN.art` are gone: `artImage` gives the picture whenever `artOn()`, and `planCanvas` always reads the body's tokens, so the print is the page's look (Default dark prints dark).

**v2.1.32 (chat 111, PTO-150).** The Detailed Plan prints as pages: `docItems()` (the breaks with their holidays, Official days, reminders, Blackout and pre-approved days, accrual warnings; pre-approved, leave and part days outside a break as cards of their own), `docPages()` (canvases 816 by 1056 at 2.5x, light tokens; a year starts a page; a card that would pass the legend goes to a new page under the same title; month label repeated there), `fillDoc()` (`#req-me-img` in the Print window; `#req-me` stays, hidden, for Copy; the copy fallback shows it), `docPdf()` (each page the whole sheet, `pto-plan-<years>.pdf`), `prnPage("me")` margin 0. Print hides `.rqh`, `.sumline` and `#req-me` for `me`.

**v2.1.33 (chat 111, PTO-585).** `#adv-n` is inside `#mtog` (absolute, under `#md-a`, reads Settings In Use); `paintMode` toggles `#mtog.used`, which fills `#md-a` yellow. `#mtog` has `overflow: visible`, its halves their own corners. The narrow layout's `#adv-n` grid rule is gone.

**v2.1.34 (chat 111).** PTO-585: `#adv-n` inside `#md-a` (column flex when `#mtog.used`, 35% yellow). PTO-586: `#reqwin [data-s="me"] .sumline` hidden. PTO-587: `#req-copy-me` gone (`renderSum` disables `#req-print-me` alone; the copy handler is HR only). PTO-588: `.main` padding 2px top and left in the calendar view. PTO-589: `.sugrun` margin 12px 0 0, padding 8px 10px 10px.

**v2.1.41 (chat 114, PTO-592).** Several plans on the calendar, v2.1.39's code back with: `calMany()`, `CAL_MP`, `paintCmp` (`#cmph`), `calTip` as then; the lanes in each cell are gone. `calLines(green, MP, LN)`, called at the end of `refreshYear`, writes `.clines` (display: contents) into each month's `.grid`: an `<i>` a run a week's row, `.brkl` (green) and `.planl` (a plan, `--lc`, `--x`), absolute in its grid area (`--k` the days), over the cells (z 3, the grid isolated), no pointer events; `.bef` before a starting date. The row counts from `showI()`, as `.cut` hides the weeks gone by. `--capw` (96px in the large format, not in Month) and `--slack` end a line at its last cell's edge where a cell is narrower than its column; one plan's green line had 10px gaps there. `offDays(D)`: where a plan's own green line runs. `.day.str` is only the selected ring's clip; `strj`, `strl` are gone. `.dots` stands in `.top` (`btn._dots`); a cell's children are top, lbl, badge, pchip. `.day.pln`: a day with a plan's line (two names at most). With several on a day is 66px at least, 82px at three across.

**v2.1.42 (chat 114, PTO-592, PTO-595).** Several plans on: no `.brkl`, `.month .mm` hidden, `#year[data-pn]` the plans on, `.day.ln1` to `.ln4` the highest line on a day (the names shown go by it). `calFit()` (after `calLines`, and a ResizeObserver on `#year`) measures a day and sets `--ln`, `--lg`, `--lb` and `data-f1` to `-f4` (how many names clear a line at that height) on `#year`. A day is one size with one plan or several: large cells fill their column and are square (no 96px cap; `--slack` and `.grid`'s `--capw` are gone), small cells and their empty days are 4:3, 54px at least. The month's count stands beside its name (`.mm:not(:empty)::before` the dot).

**v2.1.43 (chat 114, PTO-598, PTO-599).** The header's Range reads Year (`.rngb .rl`), its width its text's. `CRNG` (`ys`, `d`, `e`): what stood before Custom Range was pressed in the open window; a second press restores it when no date was picked, else shuts; `rngShut` clears it. Timeline: `.tlv` is `overflow: scroll hidden`, `.tall` alone gives `overflow-y: scroll`; the drag sets `scrollLeft` only and `.pan` is for a year wider than the window; in `tlDraw`, `one` (several plans, one label row, `top` +12, `foot` 6) where two rows would overflow and one would not.

**v2.1.44 (chat 114, PTO-597).** The Option row, `#optbar` over `<main>`: `rowPlace()` moves the one set of controls (`#vtog`, the Timeline's `#tl-date`, `#tl-names`, `#tl-exp`, `#calz`, `#tlz`) into it in Advanced on a wide screen and back in Basic or on a phone; `body.optrow` hides the places they left. `rowPlans()` draws the chips (`#pr-pl`). `dayNames()` and `dayTitle()` give both views the same names; `rowDay()` writes the calendar's day: the one under the pointer or the keyboard's focus, else the selected one. `SCN_NAMES` read Option A to Option D, and `scnTake` drops a stored name equal to its old default ("Plan 1" on the first), so it takes the new one. Several on: `setYr` refuses, `czSteps` has no "y", and `scnMulti` leaves Year; it also puts the reason in the `title` of `#strip` and `#p-max` (`#multi-n` is gone; `#multi-p` stays for a phone). The classes are not `prow`: that is the prorate row's.

**v2.1.45 (chat 115, PTO-600 to PTO-604).** The names read Cal A to Cal D (`SCN_NAMES`; `SCN_WAS` holds the defaults of old, which `scnTake` drops). One set of chips, `#pr-pl` (with `#scn-copy` and `#pr-s`, the line that says what Copy to waits for): `rowPlace()`, now called by `setView` too, puts it in `#pr-w` (the Cal row), `#cal-pl` (over the months) or `#tl-pl` (the Timeline's head); the chips of `#cmph` and the Timeline's own are gone, and so are `#cmpwin`, `SCN_BTN` and `paintTabs` (`scnMulti` paints). A chip's wrapper is `.calw`, not `.pw`: that is the payday badge's. `scnRename` lays its field over the chip. `#openwin` holds Open's question and messages, which stay until it is shut. `#czw` follows `#cmph`, so the zoom stays in the months' corner with several on. Timeline: `.tltag` at `base - 25` (PTO left) and `base - 11` (the kind; its baseline is the bars' foot), both clear of the day's bar; the room kept at the top for the old tag is gone (`top` 10 with one plan, 2 with several), so the bars stand up to 14px higher; `.tlmh` is over the tags. `.zbox` is both zooms' look.

**v2.1.46 (chat 115, PTO-608 to PTO-610).** `applyScenario(d, stay)`: with `stay` a start date is not brought into view. `scnGo` passes it while the Timeline shows and sets `TL.stay`, so the next `tlSync` draws in place (`tlAgain`) though the range changed (`tlShow` before, and `startShow` scrolled to the start date). Reset All applies the defaults with the plan's own `start` and leaves `YS` alone. `#h-calc` is fixed text. The Timeline's right click goes to the Cal of the track pressed before Day Status opens.

**v2.1.47 (chat 115, PTO-611).** The box PTO Results reads Maxxed Out (`#h-calc`, `#p-calc` unchanged).

**v2.1.48 (chat 115, PTO-613).** Reset All Plans: `#menu-rall`, `#rallwin`, `scnResetAll()`; it writes the store itself, as `openTake` does, since `scnWrite` takes the other plans back from storage.

**v2.1.49 (chat 116, PTO-410, PTO-614).** `addDays(a, b, has)` is the days off PTO adds to a run and `boost(add, pto)` its percent; they replace `mult` and `multTxt` everywhere. In `autoPlan`, `offer`'s `gain` counts the same way against the days off as they stand, `AUTO_WK` charges a week-length break for its PTO days and `AUTO_LEN` breaks a tie for the longer break. `AUTO_BAL` stays 3000: under a day off, weeks stood 5 days apart. `#h-calc` reads PTO Boost. The test's `boost` field replaces `ratio`; I3 counts it from the calendar as drawn.

**v2.1.50 (chat 116, PTO-616).** `foldSay` keeps the label it last wrote (`e._h`) and writes only a change: rewriting it on a box's blur replaced the label between the press and the release, and Chrome sent no click.

**v2.1.51 (chat 117, PTO-617 to PTO-619, PTO-621).** `HLB` is the outlined break, `[first, last]`: `hlTo` sets it from a title (`cardTo`, `.ttl`), `calLines` draws it (`.hlb`), `ptoChanged`, `dayPick` and Escape clear it. `hlMid` picks the day to scroll to by the outline's height on screen, so a break across two months shows whole. `card._run` holds the days a card reads. A curation `date` row takes `also=yes` for a second date in a year. `unacc` strips accents from the search and its keys.

**v2.1.52 (chat 117, PTO-619, PTO-620, PTO-622).** The card filter: `FLT` (on), `FLT0` (what a plan opens on; the page test sets all three), `cardKinds`, `fltUse` (run by `ptoChanged` after `holdSync`: compares `FLU` with the plan and turns kinds on), `renderFlt`, `fltPick`; nothing is stored. `calLines` draws the outlined break a piece a day, each with the edges no other day of the break is beyond (`.hlb.t.b.l.r`). `#pro-c` is a button with `aria-pressed`; `#pro-t` and `#pro-l` are gone.

**v2.1.53 (chat 117, PTO-620, PTO-623).** `AWAY` is the list of released Hand cards, `{ d: days, a: placed by Auto Maxxer }`; `awayPrune` (in `holdSync`) drops what no longer holds, `computeSugs` adds a unit for each (`G.away`), `takeBack` gives the kind of a day taken back, and the snapshot keeps them as `away` rows `[day, group, a]`. `gapStep` splits a partly held chevron where the rest of it crosses such a card. A centre click moves `#sugscroll` by what its card moved and keeps the focus on it. The All pill is gone.

**v2.1.55 (PTO-410).** `S.auto` is `{ k: the strategy running or null, s: the strategy set, w: [first month, months], n }`. `autoGo(k)` generates, `autoLive()` is a thermometer's step (it plans again after 40 ms while `S.auto.k` is set), `autoHas()` tells whether Auto Maxxer's days are in the plan. `autoPlan(next)`: `next` true for Generate or a strategy pill, false for a live step. `AUTOSEEN` holds the versions shown (`l`), the offers and settings they belong to (`sig`) and the best plan's figures (`top`); it is not stored, and `applyScenario` clears it, so a page test starts at the best plan after `T.reset` or `T.load`. `settle(r)` plans, counts the breaks and plans again for the even spread; `r` is what a day already shown loses. The timeframe's slider is `buildFrame`, `frameSet`, `frameShow`. `#aureset` is the Generate / Reset pill; `#au-strat` shows in Basic, `#au-th` in Advanced.

**v2.1.56 (PTO-626, PTO-620, PTO-622).** `renderSugs` groups `SUGS` into breaks (a card at rest joins the break it touches) and `breakCard(x, segs, B, y)` draws one `.bk` a break; `cardSteps(G, B, tell)` is what is left of `sugCard`: the chevrons and the figures of one of the rules' cards. `CARDS` maps a `SUGS` key to `{ el, m }`, the card on screen and those steps; only the first and last steps of a break are put on screen, and the page test reads the rest there. `cardDay(i, G)` is a press on a day: it pushes a one-day entry on `AWAY`, or on `GIVEN` where the day carries an event or a reminder (not stored). `IMP` is the Important Dates switch (not stored; page-lib sets it on), `cardMine` what is listed without it. `FLT` and its functions are gone. `calLines` gives each `.brkl` piece `.cl`, `.cr`, `.free`, `data-n` and `--lx`; `refreshYear` puts `.free` on the days of a break with no PTO. `#pro-row` is a fold (`.oshift`) and `#pro-c` a switch (`aria-checked`). `ART.pal` is the color theme (`META.colors`), `ROOT.dataset.pal` turns it on.

**v2.1.57 (PTO-410).** The thermometers are CSS bars: `--fr` (0 to 1) on `.aunt` draws the fill, `.nil` leaves it out at 0 days, `--fk` is the strength of the break color in it. The range thumb and `.ywh` are 16px wide and not drawn, so the mapping of a press to a value is as it was. `aunTicks` and `.aunk` are gone.

**v2.1.58 (PTO-628, PTO-047).** `#menu-plan` is in `PANES`; each `li` of `#menu-plan-p` carries its rows in `data-row` and leaves the list when they are built. `#req-share-cal` shows only where the pointer is coarse with no hover and `canShare` takes a file; a share the browser refuses as no longer asked for (`NotAllowedError`) keeps the file in `kept`, and the next tap sends it.

**v2.1.59 (PTO-410, PTO-626).** `.ttl` on a break card holds the name (its first text node) and the length (`b`). `.bk.auto` is a card with a day Auto Maxxer placed. `autoFit()` places a thermometer's two words between its handles (`.auh`, `.ywh`); it runs with `renderAuto`, on a resize and when the fonts are in. A handle is 14px, so a value sits at 7px + (100% - 14px) of it, in the CSS and in `buildFrame`.

**v2.1.62 (PTO-629).** `tools/tests/ui.js` holds the page's look and words on the states of `ui-states.js`; `look.js` draws them (docs/ui-review.md). `foldFit` puts `.ab` (Carry, Remind) on the one box whose names do not fit; `.n2` is gone. `th.className = "frm"` is a no-PTO card's source. `moFit` gives `--mow` to `#czw` too, so the zoom stays in the month's corner up to 900px. On a phone `setMode` ends with `calTop()`, and `#cal-pl` shows over the Year view. `#pers-go` shows once a date is typed. The Default theme's tiles are `.thc.th0`, their colors written in the style.

**v2.1.65 (PTO-626).** The click that shows a break on the calendar is on the card (`breakCard`), not on `.ttl`; a control added to a card is a `button`, `input`, `select`, `label` or `a`, or it would do both. `ui-states.js` can `{ hover }` (`ui-lib.js`; skipped on a phone).

**v2.1.80 (PTO-614).** `offIn(l, ok)` counts the days of breaks that pass `ok`; `offOf(l)` those shown (`inShown`, not `outR`). `planSum().c` holds each break's days off by year, read by `sumShown`; a plan saved before has none and reads `b` until it is next saved.

**v2.1.79 (PTO-614).** `#sumpop` has Days Off, `offOf(l)`, before Boost; two-line heads keep the panel to its box. `boost()` multiplies before it divides, so an exact half rounds up (51/40 read 127%).

**v2.1.75 (PTO-630).** `scnClear()` is what both Resets run: the defaults, the Year box on `Y0()` (`RNG_KEY` too) and the years kept for Advanced (`BAS`); the view moves only where the dates shown change. `start` in `ADV` reads Custom Range.

**v2.1.74 (PTO-626).** `#optbar` keeps to one line (50px) from 901px up, down to a pane of 420px: container queries at 960, 860 (the `em` "Cal " goes), 800, 700, 620 (a renamed Cal by its `data-l`; above it a long name, `.calw.nmd`, gives way), 560 (no day) and 470. `dayHead()` writes `#tl-date`, the year in an `em`. While Copy to waits (`body.arming`), `#pr-s` floats under the row up to 960px.

**v2.1.72 (PTO-626).** The two tabs are drawn as `.prv .vtog` (180px wide; the box's width since v2.1.73); they stay `role="tab"` with `aria-selected`, since they switch panes. The Cal row's height until v2.1.74: 50px at 1440, 80px from 1200 to 1366, 120px at 1024 and 1100.

**v2.1.71 (PTO-626).** From 901px the tab's `.pane` has the edge and scrolls, not `.left`; `.left` and `.center` share the two rows of `.desk` by subgrid (`body.optrow`), so `#ltabs` is as tall as `#optbar` with no script, also where it wraps. A test of the Events tab's scroll reads `.pane[data-p="events"]`. In the calendar `.main` starts 3px higher, the room for a hovered month's outline.

**v2.1.70 (PTO-614).** `boost(off, pto)` takes the days off, not the days added; `offOf(l)` sums them. `addDays` is Auto Maxxer's alone (its `add`). `sumFigs` and `sumStat` are gone.

**v2.1.69 (PTO-614).** `sumFigs(l, pto)` gives a row's figures, for the box and `#sumpop`: used, gained, already off, off, boost. A part day is in no break: its row reads 0.5, −0.5, 0, 0, so the totals still add up.

**v2.1.68 (PTO-626, PTO-614, PTO-410).** `IMP` has no control any more: only the page tests set it, to read every card. `cardMine` counts a turned-off holiday (`e.bank`, tier On Planner, no `holAt`) as an important date. `autoSays()` writes the count in Auto Maxxer's title. `aunHeld(y)` gives [Auto Maxxer's days, the user's] of a PTO year; Days to Use reads "2 Auto, 17 Yours" when nothing but Auto Maxxer's own days could still be used and the user has days of their own. `#sumpop` is filled by `sumPopFill`, also from `renderSum` while open. UI states: boost-open, boost-over, auto-and-hand.

**v2.1.67 (PTO-626).** `.bkw` is a card's band: its `b` has `.aut` only where Auto Maxxer placed a day; `.free`, `.blk` and `.rem` on `.bk` set `--band`. `renderImp(l)` takes the breaks the switch would add. `cardSeek(g)` brings a card into view with the outline (`tlCard` and the switch). `--fk`, the share of the break color in Auto Maxxer's green, is on `:root`. The knobs' travel is 11px in from each end of a bar (`frameShow`, `at`, `.auh`, the range's 22px thumb).

**v2.1.76 (PTO-410).** `AUTO_K` is the order of the strategies, for the pills and the thermometer (`AUTO_SL` follows it). Keys kept with a plan: `long`, `week`, `bal`, `two` (new), `ext` (2+ Weeks; Extended until v2.1.75), so an older plan opens on the same strategy. `META.auto.twoWeeks` and `bands.two` come from settings.tsv.

**v2.1.77 (PTO-410).** The label of `ext` is Extended again; 2+ Weeks is in the old names of `ui.js`.

**v2.1.78 (PTO-410).** The strategies are the bands `META.auto.bands` (days off; 0 is no limit), read by `inBand` and by the hovers. `auto_long_pto` is gone: a long weekend is a break of the `long` band. `buy(list)` in `autoPlan` takes as many of a list as the days allow and keeps what earlier ones took.

**v2.1.81 (PTO-614, PTO-629).** The hero value (`.sumline .n`) is in `--f-body`; IBM Plex Mono's percent sign has a broken bar at 44px. `.sumpop` has a 2px `--focus` outline at -1px, flush with the outline of the box over it. The band of a Company Holiday card has no `.off`.

**v2.1.82 (PTO-614).** No percent sign is in `--f-data`: `.cmph .fig em`, the totals on the calendar picture (`planImage`) and the totals and breaks of the Detailed Plan's pages are in `--f-body`, the whole row of figures with the sign. Canvas text is not seen by rule R13 of `ui.js`.

**v2.1.83 (PTO-626).** `breakCard`: `remP` is a card that is a reminder's with PTO on it (HOLD `r`, or `c` beside it, no `h`). `cardMine` no longer lists a break held by Blackout alone; page tests (`IMP`) still read those cards. `.bk.own`, tokens `--b-rem`, `--b-own`, `--bk`; `.bk.blk` and `.bkw .off` are gone.

**v2.1.84 (PTO-622, PTO-634, PTO-635, PTO-636).** `S.renew` reads null only without a Custom Range; `S.pro` still also while accrued. `#pro-w` is Prorate's row in PTO Year, hidden while accrued. `PRT` is the prorated mark, `.v.prt` its figure. `mdOn(input)` puts the slash in an mm/dd field (Use by, Fiscal Start, `#pers-date`); `persValid` is gone, `useParse` reads all three.

**v2.1.85 (PTO-637).** `#artv` is a child of the body, over everything (z-index 210). `artOpen` waits for the print (`decode`; `#art-b` is `aria-busy` meanwhile), then `artFit` sizes `#artv-i` to cover the window at the theme's position. `ui.js` takes `#artv.on` as the top layer, as an open dialog; the state is `image`.

**v2.1.86 (PTO-638, PTO-639).** The wheel listener is on `.rpk` (the range picker), not passive: 80px of `deltaY` is a month, `pkTo` holds the ends, the page behind never moves. `sdef` empties `PERS`, `S.mand`, `SXD`, `PRE` and `PRENAME` before `schedDefault()`; `pdef` puts `S.pin`, `S.pro` and `S.renew` back.

**v2.1.87 (PTO-637).** `artShut` hides `#artv` at once; only the fade in is a transition. A saved theme id that `themes.tsv` no longer holds (Danger Noodle, `noodle`) opens on Default.

**v2.1.88 (PTO-640, PTO-641).** `#sumbrk` is a row's breaks: `sumBrk(tr)` shows them, `sumBrk(null)` hides them, `sumBrkAt` places them, `SUMBRK` holds the rows of the last `sumPopFill`. A mouse has 200ms to cross into the list; touch toggles by `click`. `#sumpop` is last in the page, so Tab is led from `#sumpd` into its rows and back out. A submenu closes on a `pointerdown` outside its own `details`, its box included; the focused field is blurred first so that its value is taken, and `LOPEN` is emptied at once, since the same press may redraw Company Holidays before `toggle` fires.

**v2.1.89 (PTO-643 to PTO-645).** `#aureset` is Generate or Regenerate, `#auclr` is Reset (Advanced, with a plan), `autoOff` takes Auto Maxxer's days away. `setMode` calls `renderAuto`, since the button differs by mode. The Strategy range sets `S.auto.k` with no plan too. `autoSays` and `#au-says` are gone.

**v2.1.90 (PTO-299).** `#menu-help-p` is Help, its text in the template; `details name="help"` keeps one topic open. `.ms` and `.fg` hold the word for a mouse and the word for a finger, by `pointer: coarse`. `#help-key` leaves the Timeline and Year, brings a phone to Calendar and opens `#keypop` with `#lmk` (Other Marks) open. `fit()` caps the Legend by the height of `.main`. A change to a control that Help names changes Help's words too.

**v2.1.91 (PTO-299).** `#hs-b` is the ? of the header, `#hs` its search. `HELPS` in `script.js` is the index: a name as the page writes it, the other words it is found by, its answer, `adv` where it is only in Advanced, and `go()`, which opens the control and returns the element to outline. `take(name)` closes Help, goes there and gives it `.hslit` until the next press; Escape after it returns to `#hs-b`. A new or renamed control gets a line in `HELPS`. `data-go` on a button of `#menu-help-p` holds a name in `HELPS`. Its answers and the pane's questions are separate texts: change both.

**v2.1.92 (PTO-299, PTO-645).** `#auclr` is always drawn and only disabled. The ? key and `#hs-ev` (search Events) are gone.

**v2.2.a (PTO-646).** A row of `S.mand.list` with `w: true` is Working, No PTO; a row without it is Off, so older plans read as they were. `mandBuild` puts those dates in `WRK`, not `MAND`; `wrkAt(i)` is a workday in it, `mandOff(r)` an Off row. `isWork` means a workday that can take PTO. `kind()` in `renderPre` draws the two halves (`#bo-off`, `#bo-work` on the entry row). In `tlData`, `wk` holds the days; their `cls` stays `w`, since `offDays` counts any other as off. The printed key now lists Blackout (it read a Map as its days).

**v2.2.b, v2.2.d (PTO-642).** Write a hover text as `title` (or `data-tip`) as before: the page draws it in `#hovtip`, placed by `tipPlace(el, w, h, at)`. While the pointer is on the element its `title` is `""` and the text is held; it is put back on leaving, and a new `title` set meanwhile is taken up. So read a title in a test with the pointer elsewhere. `TIPCTL` lists what counts as a control, `TIPBOX` the boxes. `ui.js` R14 checks, for every hover text of a state and three places of the pointer, the distance, the overlap, the window's edge and the length; the states `tip-*` show them.

**v2.2.c (PTO-646).** `#bo-go` reads Add and is disabled until `SXD.a` holds something (`ready()` in `renderPre`).

**v2.2.e (PTO-646).** `SXD.pto`, `pill()` and `#bo-pto` are gone. `PRE` and `PRENAME` fill only from a saved plan (`scnApply`); in a test, `T.pre(a, b)` puts days there. `kind(w, what, set)` takes `null` for a row of `PRE`, so neither half is pressed. `#lg-pre` shows while `PRE` holds a day.

**v2.2.f (PTO-633).** `runNames(x)` finds the names, `runTitle` (D8) and `cardTitle` (A13, the Planner's cards) word them; `ttlFit()` swaps two names that do not fit for `data-short`. In a card: `.ttl` (its first child is the name), `.bkn` days, `.bkc` PTO, `.bks` source (`.l` long, `.s` short); `.bkh`, `.bkf`, `.bkt` are gone. `.bkd .mo` is a month, `.hm` its day, so a day's number is the cell's last child. `anchorDays` holds no event on a regular day off. `ST_WORD(t, e)` takes the event: Important or PTO by `evHeld(e)`. `evLost` changes no state. In a test, `T.toTier(id, i, 2)` steps through Important to PTO.

v2.2.g: Chrome sends no matchMedia "change" where a script reads `.matches` after a new width and before Chrome's own report. The page's resize handlers do so when it is in a frame whose host reads the frame's size at once. What must follow the 900px line listens to `resize` too (`fit()`, by `setTab`; `paintPanes`). `framed()` in `ui-lib.js` reproduces it.

**v2.2.h (PTO-654, PTO-655).** `SELA` is the day last clicked plainly (`dayPick`), taken in by the first `selFlip` and then null. `selDraw()` draws the selection in all three views; `.day.sel` is not drawn while `SELD` holds a day. `yrClick` gives Year the calendar's modifiers, and `#yr-c` its Day Status, without Hours (the hours window sits at a calendar cell). `impEvs(i)` lists what Important can take on a day, `impAt(i)` whether one is there.

**v2.2.j (PTO-647).** `PF.on` holds the six filters (`PFK`), `pfPaint()` applies them at the end of `renderSugs`: a card is `hidden`, not left out, so a test that counts cards still finds all of them; add `:not([hidden])` for those seen, and `:not(.slim)` for cards without the lines. A click on the selected Planner tab opens the menu: a test that wants the pane uses `goPane("max")`. `PF.had` is the days of the render before; a new one turns its kind on.

**v2.2.k (PTO-656).** `ctrlPick(i, run)` is every Ctrl+click; `selFlip` stays the selection's. `BR` is the state being given: `a` its first day, `k` as `dsOf`, `w` At Work, `did` a map from a day set to what it had, for `brUndo`. `SELA` is set by a plain click, by a Day Status entry and by a Shift run that ends on PTO; `applyScenario` and Escape empty both. `dsApply(k, days, work)`: `work` given means a Blackout day joins a plain Blackout row beside it.

**v2.2.m (PTO-660).** `moSpan()` sets Basic's span from the pane (3, 2 or 1); `MO.fit` is on from entering Basic until `setSpan`, and the pane's ResizeObserver fits again through `moRefit()`, which keeps the month at the top (`MO.top`, noted on scroll while the pane is `MO.w` wide). The span is not saved, so every load fits.

**v2.2.n (PTO-658).** `nameEdit({ at, title, value, placeholder, max, save, back })` is the one name window and knows nothing of what it names; `nameShut(keep, key)` closes it. `namesAt(i)` lists what can be renamed on a day, `{ key, kind, when, value, placeholder, max, save }`: a new kind of named day is pushed there and Day Status has its entry. `nameFor(x, at, back)` opens the window for one of them, `namePen` puts the pencil on a card. A break's own name is `BRKNAME`'s record with `user: true`; `syncTitles` gives it to both parts of a break that is split.

**PTO-655, PTO-633 (v2.2.o).** `impNamed(days)` is its record for the name window, `impRun(i)` the days named as one. `impDay(i)` makes the user's own Important date: an `Ent` with id `OWN0 + i` in `BY_ID`, `DAYS_OF` and `at(i)`, Off until `setEv`; `IMPD` holds its name, `impNameSet` sets it, `cal.im` saves it, `impDrop` takes all of them out (`scnApply`). `runNames(x, true)`, for a card, leaves out Important names while `PF.on.imp` is false: a test that reads them sets it and calls `renderSugs()`. `impShow()` is called by what the user presses, not by `setEv`.

**v2.2.q (PTO-662 to PTO-667).** `pfLines()` lists reminders (`k: "rem"`, `r` the PERS row) beside Blackout and Important; its `names` feed the hover text (`impList`). `cardMine` no longer keeps a reminder at rest, but where a day was given back in its card (`GIVEN`). `PF.lines` and `PF.day` tell a line just added from one whose card has gone. `legY(h)` is the list a holiday stands in.

**PTO-668, PTO-669.** `GRP` holds the days set together by Shift+click, Ctrl+click or a Day Status entry; `inSel(i)` and `selAll()` read it with `SELD`, which is still the days only selected. One day in `GRP` is no selection. `clrSays(days)` words what Clear takes from several days, empty where nothing goes; `dsArm(on)` turns the entry to Confirm. `dsApply("clr", days)` with two days or more leaves the holidays. `namesAt` and the menu's Rename are gone: `namePen` (a card) and `.ren` in `renderDetail` open the name window; `T.names(i)` in the page tests lists what a day holds.

**v2.2.u (PTO-673, PTO-674).** In `pfLines()` a Blackout line's `r` is the list of its rows, and a reminder's dates are read from its days (`ps` in `pfLine`). `PF.lines` holds one key a day, so joining or parting lines is not taken for a new date.

**v2.2.w (PTO-677).** `ttlFit()` gives a line whose name would be cut the class `two` (its figures on a second row); a `ResizeObserver` on `#sugscroll` runs it again when the list gets a width.

**PTO-670, PTO-676.** `dayEvs(i)` is a day's events (`vis` on the calendar, `hid` not, in Day details' order), for `renderDetail` and the hover text. In the `#hovtip` block: `dayIn(el)` gives the day and N of a `.day`, a `.yd` (`data-n`: the names its title has) or `#tl-view` (`TL.r`); `near(q)` holds the text while the pointer is on it or on its way (`toward`, from the last point on the day); `more(focus)` opens it, `shut(back)` closes it. `tipKeep(ev)` stops the Timeline's `pointermove`, so its line keeps the day. `pr` is the last press of the mouse: a view drawn again under a still mouse shows no text. In a test press the line with a move in steps, as a hand does; one jump from the day to a far line is not on its way. `ddOff(i)` lists what Day details' Reset would change, `ddReset(i)` does it.

**PTO-633 (Reminders take the place of Important and On Calendar).** `T_REM` (2) was `T_MAJOR`; `US_IMP`, `IMPD` and the `imp...` functions are gone, and `evName` was `impName`. `isRem(e)`: a
typed reminder, or an event or US holiday at `T_REM`; `remEvs(i)`, `remAny(i)`, and `remDay(i)` (the pink ring: not an event's day with PTO on it). `remCand(i)`: what Reminder in Day Status promotes. `evRems(lo, hi)`: the runs the Planner's lines and
`persEvs` (the Reminders list) draw; `evRemOff` is their x. `EVERY` (was `IMP`) makes `renderSugs` draw every card, for the page tests. An old plan is read in `scnApply`: `cal.im` becomes typed reminders, `cal.ui` is not read. `clrTo(e)`: where Clear and an x put an event. `PF.drawn`: the Reminders filter the card names were made with; `pfPaint` draws the cards again where it has changed. `PF.rems`: the days with a Reminder, to see a new one.

**PTO-682, PTO-683.** `#aureset` is Reset alone (`#auclr` is gone): it clears `S.auto` to its defaults, `autoOff()`, and forgets `AUTOSEEN`; `autoPlain()` is true with nothing to reset. A press on a shape is `autoGo(k)`, after `autoUndo()` where its plan is on, so days given back (`AWAY`) stay out. `AUTO_SH` holds the blocks of each shape (px). `#au-strat`'s buttons follow `AUTO_K` and have no text: their name is `aria-label`; `aria-pressed` is the strategy set (`S.auto.s`), a plan or none; whether a plan is on is `autoHas()`. `renderAuto` gives `#au-strat` the class `pkgs` in Basic and `aunt` in Advanced, and the hover to `#au-sk` or to each shape. `autoName()` writes `#au-nm`, Basic's line, from `AUTOAT`, the shape pointed at. `#au-s`, `#au-sv` and `AUTO_SL` are gone. `T.undo` in the page tests calls `autoUndo()`.

## Days that move (v2.2.36)

- **Holidays (PTO-706, PTO-701).** `OBS` pairs a holiday with its Observed row. `bankPlace` dates the Observed rows by the schedule (`schedOff`) and fills `ONDAY`, the holidays kept on their own date; `pkgMap` reads it.
  `schedChanged` and `scnApply` call it. `bankFollow` moves the ticks with it, a holiday at a time, where they are as the package had them (`pkgNear`). `S.pk` is the package last on, kept in a plan as `hol`; a plan
  without `hol` is one of v2.2.35 or before and is read by `pkgWas`. Paydays keep the bank's own dates (`BANKDAYS`).
- **Celestial events (PTO-703).** `astro.json` (computed) and `sky.tsv` (`utc`, where known) give the moment; `state_zones.tsv` the states with a date of their own. `skyPlace` puts the events on the day, on load and when
  the state changes. The id of an event is made with its Pacific date, which never changes. Meteor showers keep the night in their name. Other countries: PTO-704.
- `evMove` moves an entry, `allSync` brings the search's list along.

## The day selected at the start (v2.2.39)

`openDay()` is `TODAY_I` where the calendar shows it (a cell, or a gray one, of a month that is not hidden, and not outside a Custom Range), else null. The load, `viewChanged`, `startSet` and `applyScenario` set
`selDay` to it. `homeDay()` still says where the calendar opens. The page tests' clock stands before the first day, so there no day is selected; the case "PTO-691 today" opens the page on five dates.

## Observed dates by package, and a state's events (v2.2.40)

- **PTO-706.** `sched` marks Federal and Bank. `OBSC`: the rows are dated by the schedule, as `S.pk` is such a package; `bankPlace` sets it, and `bankTake`, the Reset and `scnApply` call that. `ONDAY` is always the schedule's; `pkgMap`
  reads it only for a marked package. `OBSM`: a date moves, so a package of the other kind cannot be the one that fits by hand (`pillOf`).
- **PTO-707.** Every day a state's offices close is tied to an event with the state's tag (`state_days_added.tsv`, tags on Election Day - President), Company Holidays rows and the Confederate days (dropped, Lief, chat 34) apart.
  The data pass checks it. A kept tick (`cal.sd`) is read by its date alone, since the event it is tied to can change.
- **PTO-709.** `plKey`: what the search reads for places. A national event is found by a state's name only where State and Local lists it.
- **PTO-711.** `SXD.open`: the new entry is drawn; `SXNONE` empties it, `sxBlank()` is one with nothing typed. `#bo-new` is Add Blackout, `#bo-x` the new entry's x; `#bo-name`, `#bo-a`, `#bo-b`, `#bo-kind` and `#bo-go` exist only while it is open.
  `sxFocus` names the control to focus after a redraw, `sxKey` false after a mouse (class `byp`, no outline). Leave opens the entry, named Leave, unless it brings back breaks it kept.
- **PTO-713.** The yellow outline on Available is CSS alone (template.html, `--cue`), always on from v2.2.44. **PTO-711.** `LEAVE` is "Personal Leave"; rows saved as "Leave" keep that name, and `blkName` treats both as no name of the user's.
- **PTO-715, PTO-716.** `pfLine`: a Blackout line counts by `dayOff` (`offBy` takes the test), not `isOff`, which leaves out MANDLONG; class `ow` is an Off Work line. **PTO-717.** `rallSay()`, painted by `paintMode`.

## Compare (v2.2.45)

- **PTO-653.** `setMode("basic" | "adv" | "cmp", keep)`; `BASIC`, `CMP`, body class `cmp`. `MODE_KEY` (v2) keeps `{ m, cur, on, off }`, `MODE_OLD` is the mode alone until then. `CMPAT` is `{ cur, on }`, the Cals Compare had on, while another mode shows:
  to enter it on given Cals, set `CMPAT` and call `setMode("cmp")`. `modeInit` opens plans kept before. `moreCals`, `stayNote`, `paintMore`, `rallSay`, `calcSay`, `cmpSay` are the words. A plan file's format is unchanged.
- **PTO-605.** `autoMany` paints the box for several Cals; `eachCal(ks, f)` puts each Cal on the page in turn with the drawing held (`QUIET`), runs `f` and keeps it. `AMOFF`, `amKept(k)`: a plan opened from a link and kept as a Cal, which Auto Maxxer leaves (a switch a Cal until v2.2.46); `kept` in `MODE_KEY`. A `tlPlans` entry has `.am` (`amRead`).
  A drag on a thermometer paints the box (`amLive`) and reaches the Cals at its end (`amFlush`). About 0.1 s a press with one Cal, 0.5 s with two, 0.75 s with four.
- **PTO-607.** `SHON`: shown. `shOff`, `shRuns`, `shOffers`, `shMarks` read the plans `tlPlans` gives (`CAL_MP`, or `SHDS` in the Timeline); `paintMany` draws `#shr`, `shCards` its cards, `shTake` takes and gives back. The branch `pto-607-v2` is the first version, superseded.
- **Tests.** A state for Compare is `"c"` in `ui-states.js`; `T.opened` in `page-lib.js` is the mode and Cals as the page opened. Cases C1 (with ten plans kept from before), C2, C3.

## Share (v2.2.46)

PTO-036: `shareLink` writes a plan link, `shareRead` reads one, `shareShow`, `shareLeave` and `shareTo` show, leave and keep it; `SHV` is not null while a shared plan is on screen, and `rngKeep`, `scnKeep` and `scnWrite` then store nothing. `node tools/tests/share.js` (half a minute) checks the round trip, names left out, that viewing stores nothing, and damaged and hostile links: run it by hand when Share, `snapshot` or `scnApply` changes. `shareTo` enters Compare through `CMPAT` and adds the Cal to `AMOFF`. CSS classes are `.sv*`; `.sh*` are Compare's. The link's format `v: 1` is read for as long as links live.
- **PTO-718.** `pcList(Ds)` gives the cards of the Cals that are on: each is a copy of what `renderSugs` draws for that Cal, kept in `PCC` until its plan, the years or the filters change.
  `pcDo` finds the card a copy came from, with its Cal on the page (`eachCal`), and clicks the same button. `body.mcl`: the cards show, not the shared breaks.
- **PTO-718, the filter.** `PCOFF` holds the Cals left out; `pcalTidy` drops one that is turned off. `#pcal-b` is in the tablist's grid, over the Planner tab, so `TABS` takes `[role=tab]` only.
- **PTO-216, PTO-521.** `META.remIcons` (`reminder_icons.tsv`, in the order tried; the row with no id is taken out of the name first). `remMatch(name)` gives an id or ""; `remIcon(p)` is `p.ic` if chosen ("" is No Icon), else the match; `p.ic` is saved only when chosen. `ricOpen(o)` is the chooser, `RIC.ic` the icon chosen in the entry field, `RIC.out` the chooser that the present press closes. `icoOf(e)` draws an event's icon. The frozen test data carries a copy of the rows.
- **PTO-733 (v2.2.62).** `NMED.key`: the last click came from the keyboard; where it did not, `nameShut` puts `.byp` on the pencil the focus returns to.
- **PTO-733, 737, 721, 741 (v2.2.61).** `persCheck(text, own)` reads a typed reminder date, for the entry row and the pencil's window; `persMove(p, v)` moves it. `nameEdit` takes `date: { value, check, save }`. `blkParse(text, from, roll)`, `blkShow(iso)` and `blkFmt()` are Blackout's dates. The glow counts a click as use only if `snapshot()` differs after it, so a control that changes a setting must do so at once, in its own click, input or change. `aunName(y, hours)` names Auto Maxxer's last thermometer.


## The first visit's glow (PTO-721)

`data-glow` on the root names the box (`days`, `week`, `hpkg`, `strat`, `boost`); the block after `shareOpen()` sets it and the style does the rest. Nothing is stored: it starts only where no plans are kept (`SCN_KEY`, `SCN_OLD`) and
the address holds no plan. A switch of light or dark keeps plans, so the next visit has no glow. `node tools/tests/glow.js` checks the order and what ends it: run it by hand.
Since v2.2.60: `arm()` starts the pause (`GLOWT`) after each use, `next()` moves on unless `busy()` (a submenu open), `press()` compares the plan before and after a click and calls `use()` where a setting changed (v2.2.61); a `MutationObserver` on `#sumpd` sees a plan come or go, from wherever.
- **PTO-718, names.** `namePen` leaves what can be renamed on the card (`_nm`); `pcName` opens the field beside the copy and saves through `pcAs`, which puts the Cal on the page and takes the card's own `_nm`, never the copy's: that one's `save` holds another moment's state.

## A reminder's card opened from its line (PTO-726)

`PEEK` holds the days of the reminder whose card is open with no PTO; `cardMine` and `pfLines` read it as they read `GIVEN`, and nothing stores it. `peekTo` opens, `peekShut` closes. The listener on `window` reads the click before the
page does and closes after it (`setTimeout`), since closing draws the list again. `PEEKHL` is the outline that came with the card, taken off with it. In `breakCard`, `hols` names the break's holidays, `rmd` its Reminder days, and `det` (the text of Detach) says that the x parts the two.
- **PTO-727.** `CMPAT` is gone: `SCN.cur` is the same Cal in every mode, and several on are always in Compare (`modeInit`, `setMode`). `calNow()` is the name under Compare, `calNamed()` whether pages and files name the Cal, `modeHeld()` what waits; `cmpSay(t, on)` shows why while `on()` holds. Playwright's click waits for ever on `aria-disabled`: press such a button with `.click()` in the page. Since v2.2.60 `resetHeld()` is the menu's alone; PTO Boost's reset (`calcSay()`, `.calcnm`) waits on `modeHeld()`.
- **PTO-728 (a trial, in a commit of its own that reverts alone).** `CFIRST`: the first time in Compare, `body.cfirst`; `CSEEN`, kept as `seen` in MODE_KEY, that it is over. `cFirst(on)` starts and ends it; only a press of Compare, a shared plan put beside one's own, or a reload in the middle starts it, so `setMode("cmp")` alone (the tests) does not.


## Bank and a state's own days (PTO-729)

`STWH` holds the dates Bank took out (`cal.sw` in a plan). `stBank()`, called first in `bankTake`, takes them out or puts them back by `S.pk`, so `S.pk` is set before `bankTake`. `ofBank()`: Bank is the package and a state with days of its own is added.
`why()` in `renderSchedule` grays the rows; `stSee()` opens the year's list at the state's first day. Page tests' frozen data has no `none` package, so Bank turned off is checked by hand.

## The year from January 1 (PTO-731) and today's disc (PTO-732)

`showI()` is January 1 of the year of `floorI()`, always; `floorI()` stays the first day that can be planned. `.gone`, `.gonew` and `.month.cut` went: a day before `floorI()` is `.bef`. `moToday()` is today's month, where `calTop()` brings the calendar; the
Timeline opens on `floorI()`. To see the page on another day: `PTO_NOW=2027-06-15T12:00:00 node tools/tests/look.js ...`. Today's number was set by the day's kind (`.str`, `.off`, `.ctx`, `.part`, `.leave`, `.pre` rules after the disc's), white on white in a break.
