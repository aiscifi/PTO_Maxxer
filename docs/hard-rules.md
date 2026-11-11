<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Hard rules from Lief
- **All data lives in tables** (`build/source/*.tsv|txt|json`). **Seven exceptions exist** — see
  *Page-code data debt*. Add or change data by editing a table wherever a build is affordable.
- **Nothing leaves the browser.** (Was "Nothing persists" until v0.3.m.) PTO-009 keeps three scenarios
  and the theme in the browser's localStorage and a reload comes back to them. Column widths, open
  panels and the calendar categories still reset. Nothing is sent anywhere.
- **Direction (chat 3):** pause adding features until the core PTO functions are finalized. Remove
  nothing already built unless Lief asks. **Get Lief's go-ahead before starting work.**
- **Calendar-display scope is a future feature (chat 5):** the month grids' observance layer is future
  work even though it is built; core PTO functions come first. *(That line is porous: PTO-004's break
  titles and PTO-010's reminder anchors both feed the planner from the observance layer.)*
- **STATE.md rewrites (chat 5):** when restructuring this file, diff every feature list against the
  previous version before saving — an early rewrite silently dropped six recorded items.
- **Narrative detail lives in the decisions file (chat 8):** `claude/pto-decisions.md`, one
  `## PTO-XXX` section per item under active iteration. The worksheet stays the index and the status
  of record; this file points there.
- **Every feature added, changed or deleted is recorded on the worksheet first** (chat 6), with every
  field filled in. No feature work starts from a note in chat or a line in this file.
