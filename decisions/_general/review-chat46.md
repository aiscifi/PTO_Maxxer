# Project review, chat 46 (11/28/2026)

Lief asked for a review of the whole project at v0.7.55. This is its record: what was measured, what was found, and what he
ordered. Nothing here is a decision about the page unless it says so.

## Measured at v0.7.55

- 11/10 to 11/28/2026: 45 chats, 472 commits, 113 publishes (55 in v0.7). 115 commits change the page; 354 are record or chore.
- Five card models: ratio search, named moves, the ladder, holders per card, Maxxer Days with mirrors.
- Tests: 22 engine, 17 Auto-plan and 21 named page cases pass (9 seconds). The fast engine test covers the ladder only; the
  Maxxer Day model (`computeSugs`, `holdSync`, `stopLad`, `unitsOf`, the clicks in `sugCard`) is reached only through Chrome.
- A card session read about 475 KB of text before changing a line.
- Page 675 KB, 53% event data (5,128 events). A click redraws in 22 to 34 ms.
- Function complexity (cyclomatic, ESLint): `applyScenario` 97, `renderInputs` 53, `paint` 44, `refreshYear` 38; 11 of 122
  functions above 25. Much of `applyScenario` is one default per saved field, which the count overstates.

## Findings

1. The rebuilds came mostly from the loop, not the code: card rules were found by use, each finding cost a full publish, and
   three changes were readings Claude took where a decision was silent (the C4 "past a stop" clause, R9, R15).
2. Usability: no first-run path; the page opens on 28 filled cards with nothing chosen (UX invariant 2); what a chevron does
   is in hover text only; mirror cards show one break as several identical cards (a grouped block would keep "no card
   removed"); heavy vocabulary.
3. UI: light and dark consistent, contrast passes an automated scan. Phone at 390 px: PTO Maxxer starts 8,488 px down, under
   24 months. 938 tab stops and no arrow keys in the calendar. A one-day card reads "Jan 6 - Jan 6".
4. Record: card behavior had five homes; project memory had become a chat log; no `CLAUDE.md`.
5. Code: one 205 KB script, little dead code. Cards and Auto-plan run on different ladders (`stopLad` against `BRKS`), so
   Auto-plan can place days no chevron click can make.
6. For an open website: the built file has no doctype, charset, viewport or `lang`, and it calls Google Fonts on load and
   cdnjs (jsPDF) on export. Inside the artifact viewer the frame is said to refuse `window.print` (the artifact guide); the
   artifact declares a downloads capability. Neither the print nor the PDF button was checked there.
7. Most of chats 20 to 41 went to the event catalog. Whether its long tail ships in v1 is open, with provenance (PTO-122).

## Lief's answers (chat 46)

| Proposed | His word |
|---|---|
| 1. The card model as a pure module with a fast test | Asked for details. Not ordered |
| 2. A real-click acceptance run before each handover | Asked what it needs. Not ordered beyond the headless run already in `CLAUDE.md` |
| 3. `CLAUDE.md` and skills, rules file trimmed, memory condensed | "Implement these changes in this chat." Done |
| 4. Hygiene batch | "Implement these changes in this chat." Built as v0.7.56 (PTO-205) |
| 5. A GitHub Action for tests and a nightly sweep | "Abandon this strategy. Running 150K sweeps is too heavy for this simple app. Incremental testing is appropriate with a periodic in-depth review." |
| 6. Auto-plan defined as legal clicks before PTO-201 | "Auto-plan will be tuned/rebuilt after the core functionality is finalized." |

The observations in findings 2, 3, 6 and 7 have no backlog rows: a row is opened when he orders one.
