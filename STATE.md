# STATE — PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/24/2026 (chat 38 open: v0.7.31 live).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.31**, version id `1795530270-042c`, sha256 `de6d8bd6...931d342062` (checked against
  `list_files` after the publish, chat 38). The next publish label is **v0.7.32** (numbers after .z; Lief, chat 38); past .z a label takes a suffix (v0.6.z.1).
  Labels carry the backlog version being worked (Lief, chat 28).
- Every publish, with its commit and version id, is in `publishes.tsv`. `v0.4.a` is the last page with
  the named-move cards and is the fallback.
- How to publish: `docs/publishing.md`.

## 0.7: event data and event cleanup (current)

Order and scope decided by Lief in chat 33 (11/21/2026); the Order column holds it. Reference: `docs/data-sources/`.
Live is **v0.7.f** (chat 34): the event structure is built (PTO-155). `events.tsv` holds 4,853 events with permanent
ids, `curation.tsv` holds Lief's decisions (124 rows), place tags and dates are computed each build, and the page reads
`EVT` and `DT`. How it works: `docs/data-tables.md`; names in the page: `docs/page-notes.md`. A change to any event is a
new row in `curation.tsv`, never an edit to a source or to `events.tsv`.

**The event is the anchor (v0.7.d, Lief, chat 34).** One home category, other lists, a tier (1 shown by default, 2 notable,
3 the rest), place tags that carry the day-off standing, and a scope computed from the tags. An event shows when any of its
lists is checked and is drawn and counted once. Show on calendar shows count ranges; Days in your selection the exact count.
State & provincial is gone: US events are in State & local, Canada under Public holidays abroad, election days in Civic &
government. A review decision is now one of: home (`move`), `list`, `tier`, `tag`, `merge`, `rename`, `drop`, `date`.

**v0.7.e (chat 34):** one Popular days list (tiers 1 and 2 stay distinct in the data), a fixed US Holidays row in Show on
calendar, Days in your selection in two lines with year pills, count upper bounds, Shopping & commerce folded into Family &
seasonal, a Parades & events list under Sporting events. PTO-162 holds the sporting tiers (candidates await Lief).
**v0.7.f (close of chat 34):** tallies in the title's type; K-9 Veterans Day and USMC Day merged into their twins.

### Chat 35 (v0.7.g): his opening items, answered and built

Built on his approval: tier definitions and tiers 0 to 4 (PTO-163; `docs/data-tables.md` has the wording and the rules), the
retier (9 at tier 1, 5 at tier 2, 22 at tier 3), the US Holidays row as a checkbox listing every federal holiday (PTO-164),
Family & seasonal emptied into Popular days, the parades and a new Macy's parade in Arts & entertainment, Film, TV & pop culture,
Parades & events gone from Sports (PTO-155). His verbatim items are in `decisions/PTO-163.md`.

**v0.7.h:** tier cue built (PTO-165, option A, tier 1 underlined); Mardi Gras (Fat Tuesday) one event, other names dropped; new and
quarter moons in the Seasons leaf, full moons and clock changes in Popular days at tier 3; four days untiered and rehomed.

**v0.7.i (11/22):** tier review decided and applied (8 at tier 1, 14 at tier 2, 32 at tier 3); seven religious and cultural days
at tier 2; `solemn` mark on Patriot Day and Pearl Harbor Remembrance Day; federal rows outlined in Days in your selection; the
leaf is Seasons and Sky.

**v0.7.j (11/22):** solemn is a ribbon icon (five days carry it); calendar icons follow the name in Days in your selection;
Show on calendar's count is the list's count; Payday tag in Day details; Lunar New Year one event on 02/06/2027.

**v0.7.k (11/22):** every category title reads "and" (respelled as the page data is written; source paths keep "&");
icons right-justified at 14px in Days in your selection. v0.7.j approved; PTO-167 closed.

**Chat 35 closed 11/22/2026.** v0.7.g to v0.7.k all approved by Lief. PTO-167 closed. Nothing waits on him.

### Chat 36 opens here

**Chat 37 (11/23/2026), v0.7.o to v0.7.q.** Built on his decisions: Tier 1 is Official; a Major event anchors a card by the reminder
rule and names a break; names come from the highest tier present, one or two shown, else the month; a federal holiday outside the
Employer Holidays set reads Important; icons follow the default tier; every sport event is tier 5 except the Super Bowl (tier 3,
football icon). Tier benefits: `docs/data-tables.md`.

**v0.7.r (his review of v0.7.o to v0.7.q):** held sports dates admitted (status `reported`), a federal holiday outside the
Employer Holidays set is Major, caveat line in Sources and Notes. His review is recorded in `decisions/PTO-172.md`, `PTO-139.md`,
`PTO-162.md`, and two new rows: PTO-175 (Popular Calendar Days as shortcuts, Spiritual, Seasons and Sky) and PTO-176 (regional tag).

**v0.7.t (his "Build it"):** four states (Official, Major, On calendar, Off; `docs/tiers.md` tables every behavior); click-through
rows with no checkbox or pill; Popular Calendar Days as a pointer list; Spiritual; Seasons and Sky as a category; one naming rule
for cards and breaks; US More sports (`regions.tsv`). v0.7.s before it added 83 projected and found sports dates.

**Chat 38 (11/23/2026), v0.7.u.** Built on his opening message: Popular Calendar Days rows by month (PTO-175); Preakness rows
checked and kept, 2028 Belmont moved to a projected 06/10, African Games added 08/27 to 09/10/2027 as reported (PTO-162; reasons in
`decisions/PTO-162.md`). He approved it all.
**v0.7.v (his UX notes, PTO-177):** Show on calendar reworked: Days in your selection is its first row, rows open on a click and hold
no state, events step in the selection style, one count, year pills. PTO-174, PTO-139, PTO-162 and PTO-175 closed on his word.
**v0.7.w:** his review of v0.7.v built (All / None pill, mark-then-step clicks, breadcrumb outline, renames, tags).
**v0.7.x:** a step to Major requests PTO on the event's workdays and leaving Major clears it; state words Official, On Planner,
On Calendar; Events Shown; bare count; More sports last. 'Reset' stays.
**v0.7.y:** hint chip on the marked row, one row open per level, "More Sports ...".
**v0.7.z:** Reset clears the chip; divider and hint on Events Shown; Running and Athletics; X Games summer in More Sports ...
**v0.7.27:** fixed header in the Events tab (search bar, title and count, year pills, Events Shown, divider).
**v0.7.28:** one click-through pill (All, None, Reset); a federal holiday's state is shared by Events and Employer Holidays;
the Events Shown hint is gone.
**v0.7.29:** open category and subcategory rows hold their place under the Events Shown divider.
**v0.7.30:** an On Planner event, its card and its PTO are linked both ways (three anomalies he reported).
**v0.7.31:** an event card's centre gives back only its PTO; the card and the On Planner state stay. Nothing open with him.
PTO-173 and PTO-157 stay held. He cannot answer a permission prompt raised by an agent Claude starts: tell agents to work from
search results, not fetches.

1. **Chat 36 (11/22/2026), v0.7.l.** PTO-166 closed unrun; tiers 0 to 3 approved as recorded; PTO-164, PTO-165 and PTO-163 Done;
   PTO-018 and the homes and lists pass merged into PTO-017. Built: Memorial Day solemn (a `marks` column in `bank_holidays.tsv`),
   full moons to Seasons and Sky at tier 4, Days in your selection opens on 2027 only (PTO-169). Awaiting his review of v0.7.l.
   Answered, not built: PTO-139 reduced to a tier pin by subcategory (his reading; Claude's comment in the chat), and an agent
   process for PTO-157 and PTO-162.
2. **v0.7.n (chat 36).** Tiers are 1 to 5: Official / Employer, Major, Important, Common, All others (PTO-172, Done; every tier
   number written before this line is one lower). EXTRA_DEF and PKGS are tables (PTO-170, Done). PTO-171 merged into PTO-006.
   PTO-139: breaks are named by tier 1 to 3 of what is shown; subcategory rows have On calendar and Major events pills.
   PTO-162: 91 sporting entries, all Common and kept out of Popular days by `tier_unlisted` (Super Bowl Major, listed by row).
   **PTO-157 is held** on Lief's word. For his review: the two-line subcategory rows, the clock changes and long December
   titles under the naming rule, the two projected sports rows, Super Bowl as one event.
3. Owed later, by his word: a review of every event. PTO-090 now also carries calendar icons for the seven tier 2 religious
   and cultural days. PTO-168 (v0.9) is the scroll bar that cannot be grabbed.

**The tagging process (PTO-163, Done).** Three passes: (1) tiers 1 to 3, judgment, Claude proposes and Lief approves; (2) day-off markers
from the state statutes (PTO-157), mechanical, suited to a smaller model with a spot check; (3) homes and lists, from the category reviews.

**Lesson from chat 34:** before telling Lief two entries are one event, search the other names for the day (K-9 / K9,
USMC / Marine Corps). Near-duplicate names in one category on one day are the next pre-screen for every category.

**Carried to later rows:** break naming by tier, the Important control, the default tier 1 set and federal holidays as
events (PTO-139); per-event selection for state holidays (PTO-159); icons and links by event id (PTO-090). 16 Popular
days still have Common as their home; hand-added State & local tags have no day-off marker until PTO-157. PTO-161 (search
bar) is held for the 0.9 bug review: neither Lief nor Claude can reproduce it.

Then, in order:
1. **Category reviews** (PTO-017, PTO-018): Claude pre-screens a category (same name in several paths,
   near-duplicate names on a day, a missing year, national and state overlap, eve-dated Jewish holidays),
   Lief reads it, decisions become curation rows. Order: Religious, Common, US observances, Sports,
   Months, UN, Awareness, then Fun & novelty by rule. The Abroad review (the 19 countries already on the page)
   moved to PTO-123 and PTO-160 (2.0) on Lief's word in chat 34. State & provincial and State & local are done.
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
`DROP_TAIL` moved to `short_names.tsv` at v0.7.b.

**Rules that carry over.** Names and dates only are taken from any source; no descriptions are copied.
Aggregators are finding aids and link targets, never the attesting source. Unattended fetching (Lief,
chat 25): fetch only URLs returned by a search, linked from a fetched page, or pasted by Lief; if a
fetch is denied, prompts or times out, record the entry as unread and carry on.

**Waiting on Lief:** his review of v0.7.31.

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
