## 0.3 — reconciled down to one row, then reopened to six
**2026-11-10 (chat 10, session 2; amended chat 11)**

Eight publishes, v0.3.a to v0.3.h, on one build-tree fetch. Lief then reconciled the backlog:

| | rows |
|---|---|
| **Done and closed** | PTO-024 · PTO-053 · PTO-058 · PTO-091 · PTO-093 · PTO-096 · PTO-098 |
| **Merged and closed** | PTO-010 → PTO-096 · PTO-011 → PTO-057 · PTO-054 → PTO-057 |
| **Rejected and closed** | PTO-094 · PTO-X07 · PTO-X08 |
| **Moved to 0.4** | PTO-095 · PTO-057 |
| **Moved to 0.8** | PTO-082 |

**PTO-094 was closed as a ghost**, at Lief's reading and Claude's agreement — neither could reproduce
it, and `PTO` is a `Set`, so a duplicated day is not reachable in state. If it recurs it needs a new row
with the exact click sequence, because the state is in memory only and cannot be recovered after a
reload.

**One call Claude made that Lief did not name.** PTO-024 was the only Done row left on an otherwise
forward-looking Backlog tab, and it was still filed at 0.9 although it shipped in 0.3. Its Version was
corrected and it moved with the rest. **Chat 11: Lief confirmed — "The PTO-024 move is correct."**

**What the session says about method.** Three times Lief reported a defect and the measured cause was
not the one either of us expected — the bridge value was irrelevant to his missing suggestions, the
"exempt" reminder cards were not exempt (the pill was), and the lost backward reach was a tie-break
rather than a search limit. Measuring before implementing the stated fix was faster in all three. That
is now UX invariant 14.

### Chat 11 — 0.3 reopens to six rows
Two reported defects and four instructions, all of which are 0.3 work:

| row | what |
|---|---|
| PTO-009 | save this scenario — the one row 0.3 was reduced to |
| PTO-100 | swap Personal Reminders and PTO Maxxer |
| PTO-101 | PTO Inputs placeholder panel; PTO-095 retitled |
| PTO-103 | two PTO Maxxer tallies, one per year |
| PTO-104 | one holiday grouping engine |
| PTO-105 | right-pane panel titles left justified |

**Rulings that produced no row**, recorded where they belong rather than as work: the Observed-row
explanation stays absent and the row labels carry it (PTO-087); `var(--warn)`'s double meaning stays
until the 0.7 colour pass (PTO-019); Claude Code stays at 0.7, PTO-009 accepted as a minor risk.

**Chat numbering, for the record.** Lief: *"I meant 0.7 — my own context rot."* The Claude Code
decision is tied to **version 0.7**, not to a chat number. This is the second numbering correction in
two sessions and the reason both files now carry the correction notice at the top.
