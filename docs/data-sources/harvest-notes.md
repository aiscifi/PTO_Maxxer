# Harvest notes

Reference for a web harvest or a run of agents. Moved out of `STATE.md` in chat 54 (PTO-222): it is knowledge, not state.

## How a harvest runs (learned in chat 50)

- A fetch is allowed without a prompt only for a link Lief typed in the same chat, a search result, or a link on a fetched
  page. A link from a repository file prompts; in an agent nobody can answer, so it fails. Agents search first.
- Agents suit research. They share one search allowance per turn, so plan large scouts as several turns.
- One Haiku agent costs about 70k tokens to start and about 20k more a state; 7 or 8 states an agent; 8 agents side by side
  took 3 to 6 minutes and about 900k tokens, which moved his 5-hour meter about 6 points and the week about 1.
- Agents write files and return a few lines; the main session only runs `state_synth.py`. Extracts are a small model's reading.
- Web search is capped at 200 calls a turn of the main session, shared by every agent launched in it: one wave of 4 agents of 48
  searches a turn (chat 55). A new turn starts with a message from Lief or a `send_later` reminder. After about 1,000 searches in
  half an hour every call was refused with HTTP 429 for at least ten minutes. Tell agents to write only searched rows.
- Agents make stray calls to tools outside their task (device shell, schedule, artifact). Name the allowed tools in the prompt.
- Pages filled by script (Michigan proclamations) or by a form (Louisiana bill search) need the built-in browser; a fetch
  or an agent sees nothing. Reading the page there works; calling the site's search service with its token is refused.
- Official statute sites that refuse robots: app.leg.wa.gov, cga.ct.gov, docs.legis.wisconsin.gov; malegislature.gov works.
- Provenance pilot (chat 74, PTO-122): 50 events, 2 Haiku agents of 25, 54 searches, 81 fetches, 289k tokens, 6 and 11 minutes.
  Search with blocked_domains (list in `provenance-pilot/README.md`); two aggregators still leaked through. congress.gov refuses fetches (robots).
- One page for many states (InCorp's closings page, chat 54) needs no agents: five fetches of ten states each read it.

## The state days (PTO-219, chat 52)

- `build/source/state_days.tsv`: 1,690 rows, dated by rule in the build for every page year. 1,612 new events, home State and
  local, tier Off. 96 day-off tags on events already held (curation 423 to 552). `decisions/PTO-219.md` holds every choice.
- `state-harvest/_merge.tsv` says what became of each of the 2,214 harvest rows; `_same.tsv` is the name map.
- `tools/state_merge.py` wrote the table; it was retired (PTO-248, chat 72). The table is kept by hand.
- Lief opened that chat as chat 51; the record already closed a chat 51, so the record calls it 52.

## The state closings (PTO-221, chat 54)

- `build/source/state_closings.tsv`: each state's office closings, from https://www.incorp.com/state-holidays-closings. It
  alone feeds a state's schedule in Employer Holidays; the day-off marks of the state days above do not.
