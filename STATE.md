# STATE — PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/26/2026 (chat 41 closed: v0.7.46 live).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.46**, version id `1795745459-12f3`, sha256 `00d6d784...b46d01ba5ffd` (checked against
  `list_files` after the publish, chat 41 close). The next publish label is **v0.7.47**: after `.z` a label is the count of publishes in that version (Lief, chat 38).
  Labels carry the backlog version being worked (Lief, chat 28).
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## 0.7: event data and event cleanup (current)

Reference: `docs/data-sources/`, `docs/data-tables.md` (the event tables), `docs/tiers.md` (states and every behavior),
`docs/page-notes.md` (names in the page, version by version). A change to any event is a new row in `curation.tsv`, never an
edit to a source or to `events.tsv`. A subcategory name comes from its source (`sports.tsv` for sports, `names.tsv` paths).

**Where the page stands (v0.7.35, close of chat 39).**
- **States.** An event is Official, Major (the page says "On Planner"), On Calendar or Off. Only events hold a state.
- **Events tab (PTO-177, PTO-178, PTO-180).** Fixed header: search bar, the title line Events (folds the panel), 2027 / 2028
  pills, the Current List row (was Events Shown: title, pill, count, all 13px, spaced evenly, no dot, pill always shown), a
  divider. Below it, category and subcategory rows open and close on a click of the title, one per level, and hold their place
  while their list scrolls. An open row carries a pill that reads Default, All, None or Custom and steps on a click; a change by
  hand makes the row Custom, and the Custom step restores those selections (session memory, not saved). No All on Current List
  or US Holidays. No explainer text under any category. Days are listed in two-line rows by month; the first click marks a row,
  a click on the marked row steps it, and the marked row shows a chip with its state.
- **US Holidays and Employer Holidays share one state** (v0.7.28): Official, Off, On Planner. Default returns the set last made
  in Inputs (`INBANK`, v0.7.32).
- **Major, card and PTO are linked** (v0.7.x, v0.7.30, v0.7.31): a step to Major requests PTO on the event's workdays in the
  years the pills show; the card reads taken; the card's centre gives back only the PTO; Reset in PTO Requests or the
  calendar steps the event down to On Calendar.
- **PTO Maxxer pane (PTO-179, PTO-154).** A year heading folds its cards; Auto-plan sits under a dividing line and an Auto-plan
  heading that folds it, open by default. Neither fold is saved.
- **Data in chat 39:** MLB World Series Game 1 (10/22/2027, 10/20/2028, projected) and the Summer Olympics open and close
  (07/14 and 07/30/2028) are tier 3, On Calendar, level with the Super Bowl (curation rows 353-355 over 350-352).

**Chat 39 closed 11/24/2026.** v0.7.32 to v0.7.35 all confirmed by Lief. v0.7.32's stepping row title was tried and reversed on
his testing (a click-through on a menu row is unexpected). Closed on his word: PTO-154, PTO-178, PTO-179, PTO-180. PTO-145 stays
open until 0.9 or until he collects more data: twice in chat 39 the right pane went dead until a calendar click, and a PTO
Maxxer card click opened the collapsed right pane over the calendar; neither reproduced headless. If it recurs, ask for the
Ctrl+Alt+D report taken while it is dead and his window width.

### Chat 42 opens here

Chat 41 (11/25-11/26/2026) published v0.7.42 to v0.7.46. Lief validated all of it through v0.7.45; **v0.7.46 is not yet reviewed**
(selectable pills take the Default pill's border on every year pill; the Events row's Default pill is the width of the 2028 pill).

**a. PTO-195 first: the holder model and the matrix test.** Lief asked for a systemic review in place of spot fixes and said to
record the proposal for action in chat 42. `decisions/PTO-195.md` holds the proposal and the table. He has **not** yet decided
the one thing it turns on: it replaces the chat 32 rule "the calendar decides, whoever placed the days" (a hand-made break that is
not exactly a card step would no longer light the card). Put that to him, then build on his word. Reviewed with it, none to be
implemented before he says so:
- PTO-197: two cards sharing one break show different PTO counts (New Year's 2, War Orphans 3, both 6 days off).
- PTO-198: three connected cards show 9 / 10 / 9 PTO days for 01/01-01/18 (his screenshot, described in the row).
- PTO-199: Auto-plan ignores a break joining a holiday card and a promoted event; it should find 01/07 and 01/08.
- PTO-196: Long weekends redefined as the most contiguous days off using up to two PTO days.
- Extended: he reviews it in chat 42. His run (11/08-11/12 and five single days) was not reproduced; ask for the Auto-plan
  message line, the Days value and the year pills when he sees it.
- Reminders: card centre on when the reminder's day is PTO; Weeks does not find a reminder with PTO.
The test case throughout: World Day of War Orphans, Wed 01/06/2027, promoted to On Planner, beside New Year's.

**b. PTO-200:** a PTO Maxxer card for Leif Erikson Day with no PTO day (his unique exception) and a calendar icon; three candidates
as mockups first (Viking helmet with horns, axe, longship). 10/09/2027 is a Saturday; 10/09/2028 is Columbus Day.

**c. Built in chat 41, in `docs/tiers.md` and `docs/page-notes.md`:** PTO-190 (Official for any event; a US holiday gains On
Calendar; Seasons and Sky takes cards; Observance months stop at On Calendar; a recurring event's click moves every instance),
PTO-193 (a promoted event's PTO day is a block edge to other cards; Auto-plan builds on it), PTO-191 (dates as titles), PTO-180
(the "70 Events" pill), PTO-192 (cycle arrow on row pills, pill borders), eight Jewish holidays re-dated, Leif Erikson Day on by
default. PTO-190 to PTO-193 are In progress: close them on his word.

**d. Still waiting, in his order:** PTO-185 (State and local rule, multi-state tag, state filter) decided, not built; PTO-157 saved
for it. Not started: the Spiritual pre-screen proper and the remaining category reviews (PTO-017); the list-length count for his
sub-subcategory review. On hold: PTO-173, PTO-157. 0.8: PTO-187, PTO-188. 2.0: PTO-182, PTO-194.

**e. PTO-145:** his report shows the dead controls under a bare absolute div the page does not make (the viewer's layer or a browser
extension). Ctrl+Alt+D now describes that element; ask for the new report when it recurs.

What chat 40 published, all approved except v0.7.41: v0.7.36 (PTO-181, the marked event outlined in Day details); v0.7.37
(PTO-183 search opens the event's category and follows the year pills; PTO-184 header Days and Carryover inputs, four boxes a year
in fixed places, PTO Maxxer totals removed); v0.7.38 (PTO-139, a US holiday's On Planner step requests PTO; Other and interfaith
renamed and placed); v0.7.39 (PTO-186 one-line rows, date then name, no month headings; PTO-189 what is on the calendar listed
first); v0.7.40 and v0.7.41 (PTO-017 Spiritual additions, 61 events in all, from the USC holy days calendars, hebcal and his
pagan list). Kept on his word: a Major event on a day off gets a card and no PTO request; card centre versus card x stay different.

Working note: a Sonnet agent held to search results returned nothing (titles without dates). Page fetches from the main session
worked once he authorized them in the chat; a fetch of a URL that came from another fetch needs his approval.

### Chat 40 opened here

No item is owed to him. He said in chat 38 he will review, within 0.7, whether the long lists need sub-subcategories. Category
reviews (PTO-017) are next in the 0.7 order, starting with the Spiritual pre-screen; not started. Left as he confirmed it, in
case he returns to them: personal reminder cards keep their own rule (the reminder's PTO day stays when its card is given
back); Reset in PTO Requests and un-clicking the day still step a promoted event down.

**Held on his word:** PTO-173 (subcategory iconography) and PTO-157 (state holidays). PTO-176 (regional tag) is 2.0.
**He cannot answer a permission prompt raised by an agent Claude starts:** tell agents to work from search results, not fetches.

**The rest of 0.7, in the order he set (chat 33; the Order column holds it):**
1. **Category reviews** (PTO-017): Claude pre-screens a category (same name in several paths, near-duplicate names on a day,
   a missing year, national and state overlap, eve-dated Jewish holidays), Lief reads it, decisions become curation rows.
   Order: Spiritual, US observances, Sports, Months, UN, Awareness, then Fun and novelty by rule. Before telling him two
   entries are one event, search the other names for the day (K-9 / K9, USMC / Marine Corps).
2. **PTO-157** (held), then **PTO-159** (asking the user's state so state day-off holidays reach Employer Holidays or cards).
3. **PTO-156,** attribution list by source in Sources and Notes.
4. **PTO-006,** then **PTO-090** (icons; also the seven spiritual days that were tier 2). He reviews both.
5. **PTO-122, last:** origin search, unknown-origin days, claimed-rights screen, license review. Lief, chat 33: provenance is
   'likely a non-issue'; function first. Until it runs, every event in the tables is assumed used.

Later versions, his word: a review of the look of the states in the lists (0.8); PTO-168 scroll bar (0.9); PTO-161 search bar
and PTO-145 dead controls (0.9, neither reproduced).

**Rules that carry over.** Names and dates only are taken from any source; no descriptions are copied. Aggregators are
finding aids and link targets, never the attesting source. Data file license CC BY-SA 4.0; non-commercial sources are link
targets only. Unattended fetching (Lief, chat 25): fetch only URLs returned by a search, linked from a fetched page, or
pasted by Lief; if a fetch is denied, prompts or times out, record the entry as unread and carry on. "This tool will not
promote celebrations rooted in slavery nor the confederacy. Observations are appropriate" (Lief, chat 34).

**Waiting on Lief:** nothing.

## The page

What each version built, with its element ids, state and function names, and the page-test notes, is in
`docs/page-notes.md`. Read it before changing or testing the page. New visual work starts from `docs/patterns.md`.
PTO-145 (controls go dead until a refresh; 0.9) is open: Ctrl+Alt+D on the page writes a state report; ask Lief for
it if it recurs. Lief reviews on the real page, so publish early and expect rounds.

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
