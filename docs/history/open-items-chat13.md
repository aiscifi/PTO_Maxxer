<!-- Deprecated in chat 42 (11/26/2026, Lief). Dates from chat 13; kept as history only. Current behavior: docs/tiers.md, docs/pto-rules.md, docs/page-notes.md. Open work: backlog.tsv. -->

<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Open items

### The backlog worksheet is authoritative
**The backlog is the single authoritative list of features** (chat 6). Its source is
`build/backlog/*.py` in the project and the deliverable is `pto-planner-backlog.xlsx`, rebuilt and
sent whenever a row changes. **The project's copy is well ahead of Lief's. Syncing is a replace, not
a merge.**

**Recording rule (Lief, chat 6): every feature added, changed or deleted is recorded on that worksheet
first, with every field filled in.** No feature work starts from a note in chat or a line in this file.

- **ID** — `PTO-001` upward, permanent. ID order does not imply priority; **Version** does.
- **Category** — UX · Planner · Calendar · Export · Release · Maintenance · Research.
- **Version** — 0.2 … 3.0. 1.0 is the public launch.
- **Status** — Open · In progress · Done · Rejected · Merged.
- **Closing a row — BATCH RULE (Lief, chat 17).** Closed rows stay on the Backlog tab until the version
  they belong to is finished, so the whole current effort stays visible in one place. When a version
  closes they all move in one pass. That is why PTO-057 sits on the Backlog tab marked Merged, and why
  the six 0.3 rows closed in chat 12 are marked Done there rather than moved.
- **As of chat 12: `rows_backlog_b.py` holds 25 rows — 17 Open, 7 Done, 1 Merged.** `rows_backlog_a.py`
  is unchanged. The Closed tab holds 52. **Confirm the totals when the workbook is next rebuilt.**
- **The worksheet stays plain ASCII.** Excel reads a UTF-8 file as Latin-1 and produced mojibake. Write
  `-` for a dash, `->` for an arrow, `~` for approximately, no smart quotes. The generator enforces
  this. **This applies to the worksheet only** — STATE.md and the decisions file are Markdown and keep
  their typography. One more trap: the row files are Python and some note strings are single-quoted,
  so **an apostrophe inside a single-quoted note ends the string**. Use a double-quoted string, or
  write "the Lief ruling" rather than "Lief's ruling".
- **Narrative detail:** `claude/pto-decisions.md`, ~100 KB, one `## PTO-XXX` section per item under
  active iteration. **Do not read it speculatively** — read the section you need.

### Where 0.3 stands
**v0.3.a–h in chat 10 (session 2); v0.3.i in chat 11; v0.3.j in chat 12.**

| version | what shipped |
|---|---|
| v0.3.a | PTO-091 (per-reminder PTO pill) · PTO-024 (light/dark toggle) · left-pane titles left justified · collapsed-panel vertical centring fixed · Day details open by default |
| v0.3.b | PTO-053 part 1 (Employer Holidays as a dropdown) · PTO-010(a) first attempt · "Employer holiday" vs "Federal holiday" in Day details |
| v0.3.c | PTO-053 part 2 — dropdown → segmented control, notes removed, Observed rows as peers, date order, Dec 24 duplicate resolved, package list cut to four |
| v0.3.d | PTO-093 (break card format) · "Break" capitalised · bridge → 6 · All ticks every row · Recurring keeps PTO · PTO pill moves the highlighted day · reminder deletion cascades · chosen card fills |
| v0.3.e | PTO-010(a) rewritten — walks across days off, cost ladder, per-occurrence group keys |
| v0.3.f | PTO-058 (over-allocation shown, nothing disabled) · group-swap accounting · panel tally · day-off reminders anchor groups |
| v0.3.g | tally wording `N over` · PTO pill before Recurring pill |
| v0.3.h | PTO-096 (the three ladder rules; gap → 7) · PTO-098 (cards lead with days off) |
| v0.3.i | PTO-100 (panel swap) · PTO-101 (PTO Inputs placeholder) · PTO-103 first form · PTO-105 (right-pane titles) |
| v0.3.j | PTO-104 + PTO-107 (one engine, named moves) · PTO-103 final (boxed tallies, sized) · PTO-109 (reminder cascade fixed) |
| v0.3.k | PTO-110 part 1 — a two-week break option: cost ceiling off the named moves, a span-bounded sixth move, tie dedup |
| **v0.3.l** | **PTO-110 part 2 — marginal gain removed, the DANGLE RULE restored. The Sat/Sun week-before card is back** |

**0.3's rows, as they stand at the close of chat 12:**

| row | what | state |
|---|---|---|
| PTO-009 | save this scenario | **the only row left**; shape to settle first |
| PTO-100 | swap Personal Reminders and PTO Maxxer | Done, v0.3.i |
| PTO-101 | PTO Inputs placeholder panel | Done, v0.3.i |
| PTO-103 | two PTO Maxxer tallies, one per year | Done, v0.3.j |
| PTO-104 | one holiday grouping engine | Done, v0.3.j |
| PTO-105 | right-pane panel titles left justified | Done, v0.3.i |
| PTO-107 | named moves instead of a cost ladder | Done, v0.3.j — **moved 0.4 → 0.3** |
| PTO-109 | reminder PTO cascade stopped firing | Done, v0.3.j — found and fixed in chat 12 |
| PTO-110 | a two-week break option; dangle rule restored | Done, v0.3.k + v0.3.l |

**Rulings that produced no row:** the Observed-row explanation stays absent and the row labels carry
it (PTO-087, PTO-053); `var(--warn)`'s double meaning stays until the 0.7 colour pass (PTO-019);
Claude Code stays at version 0.7, PTO-009 accepted as a minor risk; PTO-057/PTO-095 is form rather
than substance, with PTO-095 as the master.

**Still a proposal, not built: PTO-107's process half** — a graded scenario table. Claude generates
every distinct anchor **shape** (Monday holiday, Friday holiday, mid-week holiday, two holidays in one
block, reminder on a workday, reminder on a day off) against each schedule shape, as a worksheet; Lief
marks keep / drop / missing **once**; the generator is fitted to reproduce the sheet, and the sheet
then runs as a regression on every later change. **The cost is one grading pass, perhaps twenty
minutes, and it is his.** Chat 12 built the Node harness that would run it.

**0.4 is four rows.** **PTO-095, retitled *PTO Inputs panel*, is the master row for the balance
question** — PTO-057 is closed as Merged into it, having itself absorbed PTO-011 (pre-booked days and
company closures) and PTO-054 (the Reserved counter). **Three questions must be settled before PTO-095
is coded, and none of them mid-build:**
- **Where rounding happens.** If the panel rounds to whole days for display but Remaining subtracts
  whole days from a fractional balance, the two will disagree by up to a day at most points in the year.
- **What "Available" is as of.** An accrued balance is a function of *when*; the box currently asserts
  one number with no as-of date. "Today" and "end of year" differ by most of the entitlement in January.
- **PTO-008 assumption (b).** Whether the request text's X reads Available or the grant.

Also at 0.4 (all closed by chat 26; PTO-012 Done at v0.4.r - see docs/behavior.md): PTO-012 (work-schedule types), PTO-097 (Personal Reminder rows as blocks) and PTO-102
(break card content). **PTO-097 and PTO-102 are the same question about two sets of blocks** and should
settle in one pass — and PTO-100 has moved the two panels concerned next to each other.

**0.5 is three rows:** **PTO-106** (no scroll inside a scroll — confirmed by Lief as all three panels,
PTO Maxxer at 520px, Employer Holidays at 460px and Days in your selection at 480px), **PTO-108** (a
pattern inventory, checked before drawing anything new) and **PTO-019**, the colour pass.

### C. Recorded features and work, awaiting reprioritization
1. **Time-period selector + 2028 header + display-period PTO calculator** (one feature, three parts;
   version 0.8, PTO-020). Selector in `#mast-tools`. **The calendar-horizon decision is made here.**
   Two slots to reserve while the header is open: **(a)** store the balance in a divisible unit and
   display days — **PTO-095 makes this structural, not optional**; **(b)** reserve a slot for carryover.
   **PTO-095 also takes the PTO-days entry out of the header**, and PTO-101 has reserved the left-pane
   slot it moves into. **2028 is no longer invisible** — PTO-103's second tally is the first place it
   surfaces, so decide here whether the header duplicates it, replaces it, or leaves it in the panel.
2. **Pre-booked days / company closures** (PTO-011) — **now PTO-095's Advanced mode.**
3. **Save this scenario** (PTO-009, 0.3) — three browser slots; the only exception to nothing-persists;
   needs a one-line privacy note.
4. **Holidays by Country / State / Region** (PTO-037, 2.0) — held because non-US use is non-trivial.
   **PTO-053 has shipped most of the US side of the related PTO-086.**
5. **Work-schedule types** (PTO-012, 0.4) — **Done at v0.4.r, chat 26.** As first written: compressed/flexible (9/80, 4×10), teachers, rotations.
   Likely 2–3 configurable patterns. Needs a design pass. **The named-move engine handles scattered
   days off natively**, which removes most of the suggestion-quality risk from this row and leaves it
   as a schedule-entry problem.
6. **Best uses year toggle** (PTO-013, 0.5).
7. **Strategy presets** (PTO-021, 0.8) — would filter or re-rank candidates. **After PTO-107 this row
   re-ranks one small named set rather than two differently-generated ladders**, which makes it
   cheaper than it was.
8. **Auto-plan button** (PTO-022, 0.8) — candidates stay the default.
9. **Efficiency display** (PTO-015, 0.6) — **partly pre-empted**; what is left is the explicit `×`
   multiplier and plan-level totals. **If it ever shows a multiplier it should show the marginal one**,
   or it will contradict what the suggester ranks by.
10. **Merged multi-holiday breaks** (PTO-016, 0.6) — mainly Christmas + New Year. **Partly pre-empted
    too:** holiday groups are now keyed by off-block, so two holidays in one block are already one
    group with a joined label.
11. **Past dates view-only** — **shipped**, v0.2.0.
12. **Personal dates: bridges / mention / reminders** (PTO-010) — **bridges shipped; the other two
    rejected.**
13. **Ideation proposals:** use-it-or-lose-it (2.0), event-aware breaks (2.0), accrual timeline (3.0),
    plan comparison (2.0). **Three of the four now have a home in PTO-095's Advanced mode.**
14. **Export:** .ics (PTO-041), share link (PTO-036), share image (PTO-047). **PTO-009 has to enumerate
    the plan payload in order to save it, so build the share link from that rather than deriving the
    list twice.**
15. **Additional languages** (PTO-049).
16. **Monthly scheduled check for updated dates** (PTO-042, 2.0). Candidates: projected sports dates;
    the IMO meteor calendar; announced dates for any newly-in-scope year. **The BLS per-holiday fact
    sheets are discontinued, so PTO-053's package evidence cannot be refreshed from the federal source
    and will go stale silently.** The horizon decision is made at 0.8 with PTO-020.
17. **Category review** by Lief (PTO-017, 0.7).
18. **Calendar-display features** (PTO-043) — local school tables, more month sources, per-holiday
    static pages as a search asset.
19. **Head metadata** (PTO-028) — `lang="en"`, meta description, Open Graph, canonical. Blocks indexing.

### S. Found by the chat 1–5 sweep, not previously recorded
- **S1 Hours-based PTO planner** (PTO-050, 3.0). Its cost turns on the 0.8 decision to store the
  balance in a divisible unit — **which PTO-095 now forces anyway**.
- **S2 Personal-date types and styling** (PTO-035, 2.0) — birthday / anniversary / remembrance / other.
  **The want-this-day-off clause was struck; PTO-091 shipped it.**
- **S3 Rework "Days in your selection"** (PTO-006, 0.7) — evaluation delivered; five proposals recorded.
- **S5 Regional holidays beyond US and Canada** (PTO-046, 2.0).
- **S6 Density / heat shading** (PTO-014, 0.5).
- **S8 Open colour questions** (PTO-019, 0.7) — **plus the `--warn` collision, ruled to wait here.**
- **S10 Share image of the plan** (PTO-047, 2.0).

### Rejected and merged (do not re-propose)
On the worksheet's Closed and rejected tab: import from Google Contacts/Calendar; CSV download of the
request; usefulness test with coworkers; busy-week flags; background-tab link opening; tooltips readable
on touch (merged into PTO-023); PTO-007 (merged into PTO-008); PTO-079 (merged into PTO-086);
**PTO-X07 — personal dates mentioned in the request text**; **PTO-X08 — reminders N weeks ahead**.

Rejected inside items rather than as rows: deleting the Day details section; a sticky day strip;
surfacing day information through hover; removing the Available box at 0.2; deleting the "Days in your
selection" panel; **a manufacturing holiday package** (Lief: pre-planned days carry that load);
**PTO on a non-working day** (prune deletes it and it buys nothing); **a warning-and-confirm prompt
before cascading a reminder's PTO days** (Lief: "yuk - it disrupts user flow"); **deleting the PTO
Maxxer panel tally** (offered in chat 11; Lief chose to split it per year instead); **restoring a
subhead that explains the Observed rows** (chat 11 ruling); **the cost ladder itself** (chat 12 — a
cost ladder picks the best span at each price, named moves pick one span per question, and the two
cannot both hold).
