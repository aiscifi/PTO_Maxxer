<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Data tables (`build/source/`)
- **Per year:** `bank_holidays.tsv`, `added.tsv`, `sports.tsv`, `sky.tsv`; `months_years.tsv`;
  `cal_moves_<year>.tsv`.
- **calendarr:** `cal_q1–4.tsv` = 2027 list. 2028 = the same 4,489 entries with 281 moved per
  `cal_moves_2028.tsv`.
- **Every year alike:** `months.tsv`, `un_days.txt`. Generated per year: `world.json`, `regional.json`
  (date-holidays 3.38.0), `astro.json` (ephem 4.2.1).
- `dedup.tsv`, `drop.txt`, `icons.tsv`, `links.tsv`, `categories.tsv`, `settings.tsv`
  (`years`, `lead_out_days`, `supermoon_pct`, `default_bridge`, `default_grant`), `sources.tsv`.
- **Classification:** `names.tsv`, `rules.tsv`, `patterns.tsv`, `first_names.txt`. A names.tsv path of
  `-` drops that exact name from every year.
- **added.tsv rows outside the displayed window are inert** — used for the 2029 inauguration rows.
- Caveats: calendarr lists Jewish holidays on eve dates and some odd names; date-holidays regional data
  is incomplete.

**Note (still open): `build/source/sports.tsv` is in the project's doc index but was not among the 40
paths chat 6's procedure named, and no chat since has fetched it. Confirm before any `./build.sh`.**
