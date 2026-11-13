# EVENT DATA STATE - 0.7 event data thread (PTO-122, PTO-123)

The data thread's one page. The root `STATE.md` belongs to the main thread and carries one pointer line
to this file. Maintained by Claude at the close of each data-thread session. Last updated: 11/13/2026.

## Rules of this thread

Procedure, what this thread owns, pull-and-push and the permissions-versus-decisions rule are in
`README.md` (Two threads, Session procedure). Read this file in place of the root `STATE.md`.
Specific to this thread:

- Names and dates only are taken from any source. No descriptions are copied. Aggregators are
  finding aids and link targets, never the attesting source.
- Recommendations are evaluated before work starts: propose first and build on Lief's word.

## Next session starts here

Phase 2: propose the per-entry schema and the tier rubric, then source a 50-row pilot drawn from the
calendarr entries (a spread across celeb, aware, usobs, relig and un), and stop for Lief's review.
Deliver the pilot as a table under this folder plus a readable spreadsheet sent in the chat.
Learned in chat 20: agents share one search allowance per turn (it ran out at about 200 searches across five agents), and
an agent may only fetch a URL that a search returned; plan second passes as smaller, separate turns.

## Where things stand

| phase | what | status |
|---|---|---|
| 0 | count entries per source | Done. Figures in `decisions/PTO-122.md` |
| 0.5 | scout about 100 sites | Done, first pass. `site-registry.tsv`, 281 rows, 212 domains |
| 1 | license and terms audit | Done, first pass. Same file; 183 rows read, 98 not |
| 2 | schema, tier rubric, 50-row pilot on calendarr entries | Next. Ends in Lief's review |
| 3 | bulk sourcing, default-visible days first | Not started |
| 4 | country registry (PTO-123), US first | Not started |
| 5 | category review (PTO-017, PTO-018) on the cleaned set | Not started |
| 6 | display strategy (PTO-006) | Not started |

The one figure that sets the size of the job: 8,726 of 10,015 rows (4,361 distinct names) came from
calendarr, which cites no source for any day.

## Files in this folder

- `site-registry.tsv` - every site, dataset and official body looked at, with its terms. `verified`
  Y means the page was fetched and read; N is a lead only.
- `README.md` - column meanings and caveats for the registry.

## Gaps in the registry, for a second pass

- The english-observance-sites batch (59 rows) is unverified throughout: page fetches were refused.
- National Day Calendar and Chase's Calendar of Events are from prior knowledge only.
- Not covered: Belgium, Denmark, Arabic-language, Hindi. Thin: Korea, China, Norway, Iceland, Italy,
  Mexico, Brazil. No official URL located for NO, DK, FI, IS, MX, BR.
- Not reached: financial calendars (ECB, Bank of England, IRS), tennis, golf, NBA, NHL.
- License pages not read for several official sites; listed per row in `notes`.

## Proposed, not yet approved by Lief

- Per-entry fields: found_via, attested_by, read_more, license, origin, tier, verified date.
- Tiers: A government or IGO act; B founding organization; C Wikipedia or Wikidata; D aggregator
  only; E unattested. D and E are the review queue.
- Wikidata (CC0) as the ID spine for dedup and for English labels on foreign holidays.
- The country registry as status columns on `countries.tsv`.

## Open questions for Lief

- date-holidays data is CC BY-SA 3.0, so attribution and share-alike already apply to the world and
  regional rows the page ships. What license the project gives its own data file is undecided.
- Whether to run the registry second pass before or after the phase 2 pilot. Claude recommends after.

## Ingest checklist for the 0.7 session (grows as phases land)

Nothing to ingest yet. When there is: which file here maps to which table in `build/source/`, the
schema changes `build/scripts/` needs, and the single feature commit against PTO-122 that carries it.
