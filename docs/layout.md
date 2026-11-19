<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Layout (v0.3.j as published)
- **Header** (fixed on screens ≥901px): three-part grid — title "PTO Planner" · balance centered ·
  `#mast-tools` on the right, which holds the light/dark toggle (PTO-024) and is still the reserved
  slot for the time-period selector (PTO-020) and possibly Expand (PTO-082). Three claimants.
  Balance is one row of three boxes: **Available** · Selected · Remaining, for the first year
  (PTO-095, v0.4.t: the PTO-days entry moved to the PTO Inputs panel, which is open at load). Later
  years show in PTO-103's tallies.
  ≤560px: short labels Avail / Used / Left.
- **Light/dark toggle (PTO-024, v0.3.a):** a sun/moon button in `#mast-tools` setting `data-theme` on
  `<html>`. **The icon shows the theme in force, not the action.** With no explicit choice the page
  follows the device, and a device change is picked up live. Kept in the browser since v0.3.m (PTO-009).
- **Scenario tabs (PTO-009, v0.3.m):** in `#mast-tools`, left of the theme toggle: three tabs in the
  holiday-package segmented style, each with its name and figures, then **Copy to...** and **Reset**.
  The tabs shrink from 98px to 80px each before anything wraps; below about 1300px the two buttons and
  the toggle drop to a second line and the header is about 17px taller. Detail: `decisions/PTO-009.md`.
- **All panel titles are left justified, in both panes** (PTO-076, PTO-105). 18px in the left pane.
  Centred panel titles are gone from the page entirely.
- **Collapsed panels are vertically centred, 15px above and below the title.**
- **Panel titles never wrap** — `.pht > span { white-space: nowrap }` — and **`.pht` now wraps**, so
  the tally pair drops to a second line at a narrow column rather than shrinking the type.
- **No custom hover tooltips (PTO-087) — but native `title`/`aria-label` text remains on three
  controls**: the theme toggle, whose `title` is the only place stating what a click does; the
  per-reminder PTO pill, whose whole explanation and over-budget warning live there; and the disabled
  pill's reason. **PTO-023 owns this** — treat "no information may live only in a `title` attribute"
  as that pass's test. The Observed-row explanation is stated nowhere in the UI and **chat 11 ruled
  that it stays that way**: *"Rely on the row labels — no UI change — no disclaimer needed since every
  item is selectable."*
- **Your Schedule and PTO Inputs start open; the others are collapsed (PTO-074, amended by PTO-095).** Their contents still render at
  load, so opening one is instant. The one open panel is the first-run cue, which Lief has confirmed
  is the intended direction for PTO-056 — guidance through the left pane, never an overlay.
- **Panel headings carry no open/close mark at all (PTO-076).** The whole summary is the control and
  the pointer turns to a hand over it. `details`/`summary` still carries the semantics.
- **Scrollbar gutters are reserved** (`scrollbar-gutter: stable`) on the three columns, the `.center`
  wrapper and the two inner scrollers (PTO-001).
- **Columns scroll independently** on screens ≥901px. 901–1320px: left column + one scrolling centre
  column. ≤900px: single-page scroll.
- **Left pane order — seven panels** (PTO-088 as amended by PTO-100 and PTO-101):
  Your Schedule → **PTO Inputs** → Employer Holidays → **Personal Reminders → PTO Maxxer** → Show on
  calendar → Days in your selection. All are `<details class="panel">` + `<summary>`.
  **The swap is not only a preference:** PTO-010(a) made a reminder an *anchor* for suggestions, so
  Personal Reminders is an input to PTO Maxxer and was sitting downstream of its own consumer.
- **Left pane tabs (PTO-106, v0.5.a), screens >=901px:** Inputs (Your Schedule, PTO Inputs, Employer
  Holidays, Personal Reminders) / PTO Maxxer / Events (Show on calendar, Days in your selection). One
  group shows at a time; the strip is sticky at the top of the pane; each tab keeps its own scroll
  position; a group's main panel opens the first time its tab is shown. In memory only. No list in the
  pane has a cap or a scroll of its own: the pane is the one scroller. Scroll bars are 6px, and the
  side panes show theirs only while the pointer is in the pane. **<=900px: no tabs, all seven panels
  stacked, the three caps kept** (mobile is PTO-114).
- **Centre:** legend + search (Expand left the toolbar at v0.5.b, PTO-135) in a toolbar pinned to the top of the column above 901px
  (PTO-071), on one row with a 1px bottom border; legend left justified, reading **Day off · PTO ·
  Federal holiday · Break · Reminders** (PTO-083). **The "Federal holiday" swatch is only sometimes
  accurate** — employer-only days take the same slate fill. Noted for PTO-084 at 0.8. Then 24 month
  grids, and a full-width "2028" line between Dec 2027 and Jan 2028.
- **Right:** **PTO Requests** (summary, break cards, Copy request, Print (PDF), Clear all) → **Day
  details**, a collapsible panel **open by default** (chat 10 session 2 — reversing PTO-004 decision 7).
- Adjustable column widths (324–520px left, 260–560px right).
- **Collapsible panes (PTO-135, v0.5.b).** Each boundary line (the resize gutter) is always drawn and
  carries a chevron handle at its vertical centre: `#ph-left`, `#ph-right`. A click collapses the pane
  (`body.lc`, `body.rc`; the pane's grid column becomes 0) and the chevron turns to bring it back. In
  memory only. **Either pane collapsed puts the calendar in its large format (`body.xp`)**, which is
  what the Expand calendar button used to do for both at once; the button is gone. The month at the top
  of the calendar stays at the top across the change. With the right pane collapsed, a click on a day
  opens PTO Requests and Day details as the side drawer; its handle rides the drawer's edge and shuts it,
  as does Escape (v0.5.c; the Close panel button is gone). 901-1320px:
  the right pane sits under the calendar and has no boundary, so only the left collapses. <=900px: no
  boundaries, nothing collapses. Both panes open at load, two months side by side from about 1410px.
  Since v0.4.s: the left pane stops at 324px, where a break card's centre equals one chevron block
  (PTO-127); the right pane's default width is a clamp, 260–330px, giving up width so two months open
  side by side from a 1400px window up (PTO-126). Left default 356px. Double-click a gutter to reset.
