# STATE - PTO Planner

The one state file, rewritten by Claude at the close of each session (skill `pto-close`). Procedure: `CLAUDE.md`. What each file
is: `README.md`. Standing rules and style: `docs/working-agreement.md`. Rows and statuses: `python3 tools/pto orient`.
Last updated: 11/29/2026 (chat 50: the state harvest ran for all 50 states and DC; a synthesized list exists; nothing built).

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.7.66**, version id `1795942346-cd6d`. The next publish label is **v0.7.67**.
- The page shows its label under its title. Every publish is in `publishes.tsv`. `v0.4.a` is the fallback page.

## Chat 50: PTO-157, the harvest (nothing entered `build/`)

All files are in the repository, so the next chat has them after the clone:

- `docs/data-sources/state-harvest/synthesized.tsv`: 1,922 dated rows, one per name and date, with its states, kind, the
  national event it matches (or `federal`) and tags. `undated.tsv`: the 70 names still without a date. `federal-rule.tsv`.
- The inputs: `XX.tsv` (first pass), `XX.obs.tsv` (observances rerun), `XX.fix*.tsv` (repairs and dates), `_base-dayoff.tsv`
  (national day-off tables), `admission-dates.tsv` and `harvest.tsv` in `state-harvest-test/` (the six test states; 50 dates).
- `python3 tools/state_synth.py` rebuilds the three output files from the inputs. Read `decisions/PTO-157.md`, chat 50.

His decisions, all recorded there: everything a state designates is harvested; everything gets a date (a month or a week
needs only its month or week); national takes precedence and carries no state tag, unless states give the day off and it is not
a federal holiday; every item needs tags and, eventually, a URL; unnamed is identified or dropped; unverified is kept and
tagged; Confederate days are in the data and their display is PTO-217 (2.0); the dedupe pass comes after the harvest is
complete enough; the merge into the events comes after that, on his word. New 2.0 rows: PTO-216, PTO-217.

## Next chat opens here

1. **Finish the 70 undated names without asking and without a large run.** His words: he grows impatient with being asked
   about, or quoted 250k tokens for, dates "findable with the most basic of web searches"; "fantastically unreasonable". So:
   one search a name from the main session or one small agent, the first plausible source, tagged unverified if it is not
   official. MO 19, KY 18, TN 13, GA 6, FL 5, MA 3, one each CO DC DE KS MD OH. Take the defaults below; do not ask.
2. **The dedupe pass** on `synthesized.tsv` (variant names and date wordings of one day still sit apart; 1,922 overstates).
3. Show him the deduplicated list; then the merge into the events (a new source table through the build; ids permanent).

## Outstanding questions (defaults Claude takes unless he says otherwise)

1. Days with no fixed date by design (FL court and local days, Shrove Tuesday, election days; DC university holidays; DE
   floating holidays; CO and TN days of fasting): default, keep those with a rule (Easter-linked, election day) and drop the rest.
2. Michigan: its observances are governor proclamations, not statute. Default: holidays only; proclamations not harvested.
3. Colorado: 24 observances from his 109 resolution titles. Default: treat as recurring; the three that vary by year are tagged.
4. New Hampshire, Louisiana, Nebraska: thin (no list found, one section, one day). Default: one more search each, then leave.
5. Rows from dated copies or copies of refused official pages (CA 2010, MT 2005, HI 2017, AR 2016, MN 2018, IL 2021, CT and
   WI 2023, WV 2015, SD unofficial): default, keep and tag; recheck West Virginia when its site returns.
6. Alaska: days off come from the national tables only; his link https://doa.alaska.gov/calendar/ is unread (he pasted it in
   chat 50, so it must be reached by a search or pasted again). Conflicts to settle in the dedupe: MT American Indian Heritage
   Day (two rules), NJ Juneteenth (two rules).
7. After PTO-157: PTO-017, PTO-122, PTO-185, in his order. PTO-185 (the state filter) matters more now: about 1,500 state-only rows.

## How the harvest runs (learned in chat 50)

- A fetch is allowed without a prompt only for a link he typed in the same chat, a search result, or a link on a fetched page.
  A link from a repository file prompts; in an agent nobody can answer, so it fails. Agents search first.
- One Haiku agent costs about 70k tokens to start and about 20k more a state; 7 or 8 states an agent; 8 agents side by side
  took 3 to 6 minutes and about 900k tokens, which moved his 5-hour meter about 6 points and the week about 1.
- Agents write files and return a few lines; the main session only runs `state_synth.py`. Extracts are a small model's reading.
- Agents make stray calls to tools outside their task (device shell, schedule, artifact). Name the allowed tools in the prompt.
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
