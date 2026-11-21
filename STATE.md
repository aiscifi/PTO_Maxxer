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
