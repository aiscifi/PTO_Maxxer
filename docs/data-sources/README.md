# Data sources - site registry (PTO-122, PTO-123)

`site-registry.tsv` is the scouting record for the 0.7 data effort: every website, dataset and official
body looked at as a possible source for calendar entries, with what its terms say about reuse.
First pass: chat 20, 11/13/2026 (phases 0.5 and 1). 281 rows, 212 distinct domains.
Second pass: chat 24, 11/13/2026, batches 1 to 3 of 4; rows it touched carry "Second pass" in `notes`.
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

Gaps to close on the next pass are listed in `decisions/PTO-122.md`.
