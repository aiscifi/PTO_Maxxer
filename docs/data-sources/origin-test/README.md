# Origin test - who originated the calendarr days? (PTO-122)

Chat 25, 11/13/2026. Lief's theory: aggregators such as calendarr originated few or none of the days they
list. Test: 150 names drawn at random (seed 20261113) from the 4,484 distinct names in `build/source/cal_q*.tsv`,
each searched once by three agents, plus a screen of the whole list against Wellcat's own page.

Files: `sample.tsv` (the draw), `results.tsv` (one row per name), `wellcat.txt` and `wellcat-screen.tsv`
(Wellcat's 85 days against the list), `calendarr-names.txt` (the 4,484 names).

## Result

| origin | names | share |
|---|---|---|
| unknown | 54 | 36% |
| non-profit or association | 26 | 17% |
| government or intergovernmental act | 21 | 14% |
| named individual | 17 | 11% |
| company or trade marketing | 16 | 11% |
| traditional | 10 | 7% |
| registry (5 Wellcat, 1 National Day Calendar) | 6 | 4% |

- No name traced to calendarr. The theory holds for this sample.
- Rights claimed or paid registration: 14 of 150 (9%). Wellcat 5, paid registry 6 (National Day Calendar where
  named), one registry-originated day, one individual copyright claim (Pay a Compliment Day), one trademark
  with licensing fees (Make the First Move Day). At 150 names the true share is likely between 5% and 15%.
- Best evidence: primary 40, Wikipedia or independent reference 32, aggregator pages only 42, none 25, unread 11.
  So about half the names have no attestation better than an aggregator.
- Wellcat screen: 76 of its 85 days are in the list, 66 by exact name, 10 under a variant.
- Several unknowns look like aggregator filler, relabels or garbled copies of real days; see the notes column.

## Caveats

- One search and usually one page per name. "unknown" means not found at that depth, not that no origin exists.
- Agent output, not re-checked row by row. Rows 7, 17 and 32 were corrected by Claude from the Wellcat page.
- Some years and bodies rest on background knowledge; the notes say where.
- nationaldaycalendar.com returned a client error on every fetch (7 of the 11 unread), so its founded-day
  pages are unread and its share is a floor.

## Running unattended

Search returned titles and links only, so nearly every name needed a fetch: 152 searches, about 140 fetches,
11 failed (2 denied, 9 site errors), none waited on Lief. Each batch of 50 took about five minutes.
Not legal advice.
