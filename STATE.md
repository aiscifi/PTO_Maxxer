# STATE — PTO Planner

The one state file, maintained by Claude at the close of each session. Procedure is in `README.md`;
style is in `docs/working-agreement.md`. Rows, statuses and the current version are not restated here:
run `python3 tools/pto orient`. History is in git, not in this file.
Last updated: 11/22/2026 (chat 35: tiers 0 to 4, US Holidays row, category moves; v0.7.k live; chat 35 closed).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.k**, version id `1795398330-103c`, sha256 `85918da6...cd83d01641fb386f` (checked against
  `list_files` after the publish, chat 35). The next publish label is **v0.7.l**; Lief, chat 32: past .z a label takes a suffix (v0.6.z.1) (labels carry the backlog version being worked). Labels carry the backlog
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

1. **PTO-166 first** (his word). One search per tier 1 to 3 event for the share of Americans who take part. He approved the
   approach; the proposed setup, which he has not yet confirmed in so many words, is three Haiku subagents of about ten events
   each, in parallel (he asked for subagents on the least capable model to limit context burn). Each returns one line per event:
   share, survey year, source name and URL, the survey's question wording, or "none found". Skip the 15 full moons and the 2
   clock changes; about 8 events already have NRF / Prosper figures (`decisions/PTO-163.md`). Claude re-checks only figures
   that would move a tier, adds the shares to `docs/data-sources/tier-review.md`, and lists the events whose figure disagrees
   with their tier. Tier changes are Lief's decisions.
2. **Then the sports candidates (PTO-162)**, deferred from chat 35: a second tier for sporting events (Super Bowl major,
   Preakness not) and one event per competition.
3. Owed later, by his word: a review of every event. PTO-090 now also carries calendar icons for the seven tier 2 religious
   and cultural days. PTO-168 (v0.9) is the scroll bar that cannot be grabbed.

**The tagging process (PTO-163).** Three passes: (1) tiers 1 to 3, judgment, Claude proposes and Lief approves; (2) day-off markers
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

**Waiting on Lief:** nothing. Chat 36 opens with PTO-166, above.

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
