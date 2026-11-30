# STATE - PTO Planner

The one state file, rewritten by Claude at the close of each session (skill `pto-close`). Procedure: `CLAUDE.md`. What each file
is: `README.md`. Standing rules and style: `docs/working-agreement.md`. Rows and statuses: `python3 tools/pto orient`.
Last updated: 11/29/2026 (chat 53, in progress: the undated rows are in, Flag Day in New York is off the default calendar; published v0.7.68).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.68**, version id `1795997189-d7da`. The next publish label is **v0.7.69**.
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

1. Unverified rows (307) carry no label on the page; explained to him again in chat 53, no decision yet.
2. MT American Indian Heritage Day: MCA 1-1-228 says the last Friday of September (in the page), MCA 20-1-306(1)(f) the fourth
   Friday; they differ in 2028 (09/29 and 09/22). NJ Juneteenth: the state holiday is the third Friday of June, N.J. Stat. 36:2-80
   names the third Saturday; neither is in the page (Juneteenth is a federal holiday there). Put to him in chat 53.
3. PTO-185 starts next on his word: a state selector in Employer Holidays and a state filter in Events (`decisions/PTO-185.md`).
4. Chat 53 (PTO-219): `build/source/state_days_added.tsv` holds his 49 reviewed rows; `_undated_review.tsv` lists all 56.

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
