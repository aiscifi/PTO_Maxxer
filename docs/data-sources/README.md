# Data sources - reference for the 0.7 event data (PTO-122, PTO-123)

`site-registry.tsv` is the scouting record for the 0.7 data effort: every website, dataset and official
body looked at as a possible source for calendar entries, with what its terms say about reuse.
First pass: chat 20, 11/13/2026 (phases 0.5 and 1). 281 rows, 212 distinct domains.
Second pass: chat 24, 11/13/2026, batches 1 to 4; rows it touched carry "Second pass" in `notes`.
Batch 3 added 70 country rows (`batch` country-pass-2), read by agents and not re-checked by Claude.

Columns: batch, site, url, segment, language, country_scope, operator, type, license_or_terms,
terms_url, evidence, originator_signals, value, notes, verified.

- `verified` is Y only where the page was fetched and read in that pass. N means search results or
  prior knowledge only; treat an N row as a lead, not a finding.
- `batch` english-observance-sites was N throughout after the first pass; the second pass read 56 of its 59.
- Read the file by splitting each line on tabs; quote characters in a field are literal.
- `license_or_terms` on US-federal rows reading "public domain (17 USC 105)" is a characterization;
  those pages do not state a license themselves.
- Nothing here is legal advice. It records what each site says, not what a court would hold.
- Names and dates only are ever taken from a source. No descriptions are copied.


Status, what waits on Lief and what is still to do are in `backlog.tsv` and `decisions/PTO-122.md`, not here. The parallel
data thread that built this folder (chats 20 to 25) was merged into the one thread on 11/21/2026.

## Files in this folder

- `site-registry.tsv` - every site, dataset and official body looked at, with its terms.
- `schema-proposal.md` - the per-entry fields, tiers and entry-model additions proposed for phase 2; not approved.
- `reuse-assessment.md` - what the licenses and the origin test allow for a non-commercial public page.
- `origin-test/` - the 150-name sample, its results, the Wellcat list and screen, and the 4,484 names.

## How fetching works

A URL returned by a search, linked from a fetched page, or pasted into the chat by Lief fetches without
his approval, mostly; a URL read out of a repo file prompts and times out if he is away. So work
search-led. Chat 25 ran 152 searches and about 140 fetches unattended: 11 failed (2 denied, 9 site
errors), none waited. Search returns titles and links only, so nearly every name needs a fetch; a batch
of 50 takes about five minutes and about 166,000 tokens. A `settings.json` on Lief's computer or in the
repo does not change this: cloud sessions in a project read neither for permission rules.
Agents share one search allowance per turn; three agents at about 50 searches each ran without running out.

## Gaps in the registry

- Batch 1 leftovers: Foodimentary and the Cute Calendar imprint disallow automated fetching; Days.to and
  the National Day Calendar terms page fail at the site; the Hallmark holiday article came back garbled.
- Chase's Calendar of Events: no publisher page found; a library copy is the way to read it.
- Batch 2 failures at the site, not fixable by approval: congress.gov and giornata-mondiale.it (robots);
  UNRIC Italia, DagjeWeg, dallyeok.com (client errors); the French school-calendar dataset (server error);
  calendrier.api.gouv.fr (script-rendered); data.govt.nz (bot protection); the Bundestag PDF (gone).
  Lief opening a page and pasting its text is the only way to read these.
- New Zealand has no machine-readable public-holiday feed; MBIE has declined to make one.
- Batch 3 thin spots: no reuse terms read for lovdata.no, regjeringen.no, retsinformation.dk, althingi.is,
  dopt.gov.in or gov.cn; belgium.be CC0 rests on a search title (captcha); no Egyptian government page;
  KOGL type for law.go.kr and the KASI dataset unconfirmed; Mexico LFT art. 74 full text unread; no
  official consolidated list of observance days for IN or CN; Arabic and Hindi unofficial-day sites weak.
- Batch 4 read the Federal Reserve, NYSE, ECB TARGET, IRS, NBA and PGA Tour pages. Not reached: Nasdaq,
  Bank of England, the four tennis Grand Slams, the NHL, and each golf major's own organizer page.
