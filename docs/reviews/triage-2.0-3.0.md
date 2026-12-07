# Triage of the 2.0 and 3.0 rows (chat 78, 12/06/2026)

Preliminary, Claude's: not Lief's decision and not written to `backlog.tsv`. Lief, chat 78: "Evaluate all V2.0 and V3.0
items and assign them preliminary designations of grouping, effort and value." 54 open rows (52 at 2.0, 2 at 3.0).

Scale for both columns is the backlog's own: Low, Low-Med, Medium, Med-High, High. Value is for the public release's
user (a US worker planning PTO), not for the bank. Effort counts code, data, testing and records in this repository.
"Was" is the row's present Usefulness / Effort where one is set.

## G1 Localization (non-US and geography)

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-086 | Multi-holiday-calendar selector | High | Med-High | High / High | The frame the rest of G1 plugs into; PTO-053 already did much of the US side (Fed, OPM, NYSE) |
| PTO-037 | Holidays by country / state / region | Medium | Medium | Med-High public / Medium | Overlaps 086 + 123 + 160; merge candidate into 086 |
| PTO-123 | Canada and Mexico | Medium | High | Medium / High | Official sources in the local language, registry |
| PTO-160 | Outside North America | Low-Med | High | Medium / High | Open-ended, per country |
| PTO-046 | Regional holidays beyond US and Canada | Low | Medium | Low / Medium | Overlaps 160; merge candidate |
| PTO-176 | Regional tag on events and subcategories | Medium | Med-High | Medium / High | Tagging the catalog is the bulk |
| PTO-065 | Date format by geography | Low-Med | Low | Medium / Low-Med | `Intl.DateTimeFormat`; worth it only once non-US ships |
| PTO-077 | Week start by geography | Low-Med | Low-Med | Low-Med / Low-Med | Grids and Your Schedule buttons |
| PTO-049 | Additional languages (3.0) | Low | High | Low / High | Every string; stays 3.0 |

## G2 Planner model

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-342 | Check a trip | Med-High | Low-Med | - | Typed range into the existing selection; quick win |
| PTO-038 | Use-it-or-lose-it | Med-High | Medium | Medium / Medium | Common employer rule; the slot exists (PTO-101) |
| PTO-340 | PTO year not starting in January | Medium | Med-High | - | Year assumptions run through the engine; pair with 038 |
| PTO-048 | Accrual timeline (3.0) | Medium | Low-Med | Medium / Medium | Accrual Mode already computes it; promote-to-2.0 candidate |
| PTO-050 | Hours-based PTO | Med-High | High | Medium / High | Unit change through engine, cards and Auto-plan (final for shipping) |
| PTO-225 | Partial state closings | Low | Medium | - | After 050 |
| PTO-344 | School breaks as ranges | Medium | Medium | - | Assumes user-typed ranges; harvested district data would be High |
| PTO-039 | Event-aware breaks | Medium | Med-High | Med-High / Medium | An option layer over Auto-plan, not a change to it |
| PTO-147 | Truncate a plan at a date (evaluate) | Low | High | Low / High | Lief: "might never be used"; candidate to close after its evaluation |

## G3 Sharing and output

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-341 | Whole year on one screen | Med-High | Medium | - | Base of 047 and 150 |
| PTO-036 | Share link encoding the plan | Medium | Medium | Medium / Medium | URL fragment keeps nothing leaving the browser; reuse the Save as payload; base of 040, 343 |
| PTO-150 | Formatted plan PDF | Medium | Medium | Medium / High | After 341; jsPDF is in the page |
| PTO-343 | Second person's plan as an overlay | Medium | Med-High | - | Can open a plans file without 036 |
| PTO-047 | Share image | Low-Med | Low-Med | Low-Med / Medium | After 341: render it to PNG |
| PTO-040 | Plan comparison side by side | Low-Med | High | Low-Med / High | 343 covers most of the need |

## G4 Rollover and data upkeep (timed: needed before the first rollover, not by version)

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-253 | One rollover script | High | Medium | - | Without it the rollover is a manual, error-prone procedure |
| PTO-255 | Christmas Eve / NYE On Planner with no PTO day | Medium | Low | - | A visible defect in a 2028-2029 window; ruling settled chat 57 |
| PTO-259 | Build warns on empty moves / missing year rows | Medium | Low | - | |
| PTO-257 | Dated curation rows checked at rollover | Medium | Low | - | |
| PTO-254 | Saved scenarios across a rollover | Medium | Low-Med | - | A notice at minimum |
| PTO-258 | Advent as one event | Low | Low | - | |
| PTO-260 | Header for a three-year window | Low | Low-Med | - | Only if the window grows to three years |
| PTO-042 | Monthly scheduled check + horizon | Med-High | Medium | Med-High / Medium | Catches stale data (BLS sheets discontinued) |
| PTO-218 | State days scheduled pull | Medium | Medium | - | A check under 042 |
| PTO-215 | Periodic agent for state legislative data | Low-Med | Med-High | - | Same job as 218; merge candidate into 218 |

## G5 Event catalog content

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-217 | Days rooted in slavery or the Confederacy | Medium | Low | - | Events are dropped (curation rows 40-41), but `state_closings.tsv` adds Confederate Memorial Day to AL, MS and SC schedules today; a decision, then a filter |
| PTO-214 | Event corrections (local edit; mailto submit) | Medium | Medium | - | mailto keeps the no-send rule |
| PTO-182 | Day details: link in the name + summary | Medium | Med-High | Medium / High | Links exist for 16 keys; summary text and its rights are the cost |
| PTO-313 | Cultural grouping of events | Medium | Medium | - | Tagging work; shares a column pattern with 176 |
| PTO-173 | Icons per subcategory (Tier 4 to 3) | Low-Med | Medium | Medium / Medium | Icon design times subcategory count |
| PTO-226 | More science and space events | Low | Low-Med | - | |
| PTO-223 | On-this-day and fandom dates (evaluate) | Low | Medium | - | Licensing research first |
| PTO-043 | Calendar-display features | Low | High | Low / High | Vague; its parts sit in 182 and 313; candidate to close or rescope |

## G6 Interaction

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-212 | Modifier and right-click actions | Medium | Medium | - | Selection only; card functions untouched |
| PTO-213 | Long press and touch counterparts | Medium | Medium | - | |
| PTO-239 | Long press shows a cut-off name | Low-Med | Low | - | After 213 |
| PTO-035 | Personal-date types + styling | Low-Med | Medium | Medium / Medium | |
| PTO-216 | Preloaded reminder icons | Low-Med | Low-Med | - | Same feature as 035's types; merge candidate into 035 |
| PTO-194 | Predictive typing for Birthday / Anniversary | Low | Low | - / Low | A `datalist`; fold into 035 |

## G7 Onboarding, accessibility and look

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-023 | Full accessibility review | High | Low-Med | High / Medium | Chat 70 built most fixes; the remainder (A5, touch tooltips) is small |
| PTO-056 | Guided first-run path | Medium | Medium | Low-Med / Medium | Lief, chat 10: no pop-ups, cues in the left pane |
| PTO-299 | Brief wizard or guided intro | Medium | Medium | - | Same need as 056; merge candidate (his call on pop-ups) |
| PTO-312 | Calendar themes | Low | Low-Med | - | Theme variables exist |

## G8 Platform

| Row | Item | Value | Effort | Was | Note |
|---|---|---|---|---|---|
| PTO-034 | PWA / TWA packaging | Medium | Low-Med | Low-Med / Medium | PWA: manifest + service worker, icons exist (PTO-331); a Play Store TWA is Medium |
| PTO-302 | Account options review | Low | Low | - | Save as / Open already cover local save and restore; a login conflicts with the no-send rule; candidate to close |

## Readings

- Quick wins (value at or above effort, effort Low to Low-Med): 342, 023, 034 (PWA), 255, 259, 257, 217, 048.
- Chains: 086 before 037, 123, 160, 176, 065, 077; 341 before 047, 150; 036 before 040; 213 before 239; 050 before 225;
  038 with 340.
- Merge candidates: 037 into 086; 046 into 160; 215 into 218; 216 and 194 into 035; 299 with 056.
- Close candidates: 043, 147 (after its evaluation), 302.
- G4 has a date, not a version: it is needed before the page moves to its next window (`docs/rollover.md`).
