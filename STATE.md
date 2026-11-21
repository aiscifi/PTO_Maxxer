# STATE — PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/21/2026 (chat 34: event structure built, the event as anchor; v0.7.f live; chat 34 closed).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.f**, version id `1795298056-94e4`, sha256 `649d8a98...038bd730e59c4a69` (checked against
  `list_files` after the publish, chat 34). The next publish label is **v0.7.g**; Lief, chat 32: past .z a label takes a suffix (v0.6.z.1) (labels carry the backlog version being worked). Labels carry the backlog
  version being worked (Lief, chat 28); v0.4.y and v0.5.a are the same page.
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

### Chat 35 opens here: Lief's items, verbatim, none built

Answer the questions and comment first, propose, and build only on his word. Rows: PTO-163 (tagging pass and tier
definitions), PTO-164 (US Holidays row), PTO-165 (tier cue), PTO-162 (sports; it is the item he asks to confirm), and
PTO-155 for the category moves and the Macy's parade (curation rows; the parade is a new event, so it goes in `added.tsv`).

* US Holidays: Make this item de-selectable for now as it impedes my evaluation of events.
* Confirm there is an item to find the missing major sports items.
* Move the events in Family & Seasonal to Popular. Make them Tier 2 or 3.
* I think the US Holidays row should show every Federal Holiday - not just those switched on, but can be convinced otherwise. Comment.
* Rephrase the Tier 1, 2, and 3 items for consistency. Ensure they can map using "rules" to the database template defined.
* Confirm there are 3 categories of events in addition to the US Holidays?
* Tier 1 = "Much" of the US celebrates these days as an annual custom - regardless of origin (religion, politics, sports, etc.). Examples: Easter, Mother's Day, Father's Day, Election Day, Superbowl
* Tier 2 = "Known national celebrations" that have transcended individual origins. Examples: Valentine's Day, Halloween
* Tier 3 = "Known but not celebrated everywhere". Examples: Boss' Day, Tax Day, April Fool's Day, St. Patrick's Day, Cinco de Mayo, Mardi Gras, Grandparent's Day.
* Borderline Examples: Good Friday, Kwanzaa, many others

New:

* Create a visual cue or difference between the Tiers events events in Days in your Selection.
* Move Schwenkfelder Thanksgiving (never heard of it until now) to Religious -> Other Cultural
* Move Sweetest Day to Fun & Novelty -> People & Appreciation
* Move the Rose Parade and Mummers to Fun & Novelty -> Arts & Entertainment
* Add the Macy's Thanksgiving Day parade to Arts & Entertainment. It is, as expected, held on  Thanksgiving Day.
* Remove Parades & events from Sports.

**The tagging process (PTO-163), as described to Lief in chat 34.** The structure is built; tier 3 with no tags is the
default, so about 300 of the 4,800 events need a decision. Three passes: (1) tier 1 and 2, roughly 60 to 80 notable days
including the major religious holidays: judgment, Claude proposes a list and Lief approves it, not for a smaller model;
(2) day-off markers from the state statutes (PTO-157): mechanical lookups against official sources, suited to a smaller
model with a spot check; (3) homes and lists, which fall out of the category reviews. His tier definitions above replace
the working ones (1 shown by default, 2 notable, 3 the rest) once rephrased; note his examples put Mother's Day and the
Super Bowl in tier 1 and Tax Day, Mardi Gras and Grandparents' Day in tier 3, which differs from today's data.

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

**Waiting on Lief:** nothing. Chat 35 opens with his recorded items above.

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
