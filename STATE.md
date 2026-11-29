# STATE - PTO Planner

The one state file, rewritten by Claude at the close of each session (skill `pto-close`). Procedure: `CLAUDE.md`. What each file
is: `README.md`. Standing rules and style: `docs/working-agreement.md`. Rows and statuses: `python3 tools/pto orient`.
Last updated: 11/29/2026 (chat 52: PTO-219 done, the state days are in the page; published v0.7.67).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.67**, version id `1795992239-7773`. The next publish label is **v0.7.68**.
- The page shows its label under its title. Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## The state days (PTO-219, chat 52)

- `build/source/state_days.tsv`: 1,690 rows, dated by rule in the build for every page year. 1,612 new events, home State and
  local, tier Off. 96 day-off tags on events already held (curation 423 to 552). `decisions/PTO-219.md` holds every choice.
- `docs/data-sources/state-harvest/_merge.tsv` says what became of each of the 2,214 harvest rows; `_same.tsv` is the name map.
- `python3 tools/state_merge.py <folder of a build without state days>` rewrites the table. It is not part of the build.
- Lief opened this chat as chat 51; the record already closed a chat 51, so the record calls this one 52.

## Next chat opens here

1. Lief reviews v0.7.67 and answers the questions below.
2. Then PTO-017, PTO-122, PTO-185 in his order. All three wait on his decisions; nothing in 0.7 can be built without him.
3. PTO-218 (2.0): the scheduled pull. A one-time task rechecks West Virginia on 12/06/2026.

## Outstanding questions

1. Membership (PTO-185, chat 40) says State and local holds a state's legal holidays and days one state uniquely keeps. The
   merge put all 1,690 there: 61 with a day off, 1,505 kept by one state with no day off (months, weeks, awareness days), and
   124 kept by two or more states with no day off, which meet neither test. Keep all there until the filter, or move the 124
   (and the months and weeks) to topical homes under PTO-017?
2. Flag Day in New York (second Sunday of June) is the one new entry on the default calendar. Keep it or tier it Off?
3. Unverified rows (307, mostly Michigan proclamations of 2026) carry no label on the page: the label crowded the list row.
   Show it somewhere (0.8), or leave it to the source line?
4. A state row's name is cut short in the Events list by its state label (a UI point, so a 0.8 row on his word).
5. 111 harvest rows have no usable date rule and are not in the page (`_merge.tsv`). Leave them out?
6. Carried: MT American Indian Heritage Day and NJ Juneteenth each have two rules; rows from dated copies are kept and tagged.

## How the harvest runs (learned in chat 50)

- A fetch is allowed without a prompt only for a link he typed in the same chat, a search result, or a link on a fetched page.
  A link from a repository file prompts; in an agent nobody can answer, so it fails. Agents search first.
- One Haiku agent costs about 70k tokens to start and about 20k more a state; 7 or 8 states an agent; 8 agents side by side
  took 3 to 6 minutes and about 900k tokens, which moved his 5-hour meter about 6 points and the week about 1.
- Agents write files and return a few lines; the main session only runs `state_synth.py`. Extracts are a small model's reading.
- Agents make stray calls to tools outside their task (device shell, schedule, artifact). Name the allowed tools in the prompt.
- Pages filled by script (Michigan proclamations) or by a form (Louisiana bill search) need the built-in browser; a fetch
  or an agent sees nothing. Reading the page there works; calling the site's search service with its token is refused.
- Official statute sites that refuse robots: app.leg.wa.gov, cga.ct.gov, docs.legis.wisconsin.gov; malegislature.gov works.

## The course (Lief, chat 42)

1. All UI/UX work is 0.8: a UI observation made during 0.7 becomes a backlog row, not a build, unless he orders it.
2. An anomaly he reports (cards or Auto-plan): reproduce it (cards: real mouse clicks), check it against `docs/pto-rules.md`,
   state the rule and what would change, build on his word. Auto-plan and the card functions are final for shipping.
3. PTO-145: do not ask. The generated sweep waits until after the release. v0.7.46 is unreviewed (PTO-192).

## Open gaps

1. The page test covers PTO days, cards, events, reminders and Auto-plan (23 named cases); nothing tests the Events lists' look,
   the icons, the Inputs panel, accrual, the request texts or the layout. The generated sweep waits for after the release.
2. `docs/layout.md`, `public-release.md`, `build.md`, `data-tables.md`, `what-it-is.md` and `competitors.md` date from chat 13;
   correct one when it is next touched. `data-tables.md` lists neither the `auto_*` settings nor the `holiday` rows of `icons.tsv`.
3. `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is untested.
4. `#i-feather` is in the page and unused. A comment above `BANK_ICON` in `build/page/script.js` still says the map lives there.
5. Carried from chat 49: PTO-158 he may still review; the two-icon cell on 10/11/2027 is cut at the edge, left on his word.
