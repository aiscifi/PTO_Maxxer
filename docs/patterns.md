# Pattern inventory (PTO-108)

The controls and layouts the page already uses, read off `build/page/template.html` at v0.4.x
(11/18/2026, chat 28). **Before drawing anything new, find it here.** A new element either reuses a
row below, or the reason it cannot is stated in the row's `decisions/` file, and the new pattern is
added here in the same commit.

This is a list of what exists, not a style guide. The compact style guide is PTO-134 (0.9) and starts
from "Divergences" at the foot of this file. Correct a row when the page changes under it.

## Structure

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 1 | Panel | A block of the left or right pane | open, closed. The whole title row is the control; no open/close mark | The seven left panels, Day details. PTO Requests is the same card, never closed | `details.panel`, `.ph`, `.pht` |
| 2 | Panel subhead | One muted line that says what the block is for | plain, warning | Your Schedule, PTO Inputs, Mandated days off, Personal Reminders | `.pnote` (`.warn`) |
| 3 | Title count | A count that belongs to the whole panel | - | Show on calendar ("170 shown"), Days in your selection | `.ph small` |
| 4 | Label over box | A named figure. Small uppercase label ABOVE a bordered box, figure alone inside | plain, total (ink fill), over (red figure) | Masthead balance row; PTO Maxxer per-year tallies (miniature); PTO Inputs column heads | `.mh` + `.cell`; `.ty` + `.tb`; `.pin-h` |
| 5 | Sub-section | A part of a panel that opens on its own | open, closed, with a mark and a count at right | Mandated days off | `details.mand`, `.mcount` |
| 6 | Year heading | A list or grid that runs across years | - | Calendar (30px, rule after); PTO Maxxer (18px, rule above); Employer Holidays (14px mono, rule above) | `.ybreak`, `.sugyear`, `.lyear` |
| 7 | Group heading | A small uppercase title over a group of rows | - | PTO Maxxer holiday name; Days in your selection; Day details links; weekday row | `.sughead`, `.sel-list h4`, `.links h4`, `.dow` |
| 8 | Summary line | Two or three large figures with their labels and one line under | plain, over | PTO Requests | `.sumline` |
| 9 | Legend | Key to the calendar marks | - | Calendar toolbar | `.legend`, `.lg` |
| 10 | Boundary line | The edge of a pane: always drawn, drag to resize | rest (line color), hover and drag (blue) | Between the three columns | `.gutter` |
| 38 | Pane handle | Collapse a pane and bring it back. A small upright tab on the boundary line at its vertical centre; the chevron points the way the pane will move (v0.5.b, PTO-135) | open, collapsed (chevron reversed); hover = ink | Left and right boundary lines | `.phandle` |

## Choosing

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 37 | Tabs | Switch a whole pane between groups of panels. Added v0.5.a at Lief's direction ("tabs, not pills"); a segmented control changes what one panel lists, tabs change which panels show | selected = ink text and a 2px ink underline; others muted | Left pane: Inputs / PTO Maxxer / Events (>=901px) | `.ltabs` |
| 11 | Segmented control | One of a few, all visible, the choice changes what the panel lists | selected = ink fill | Employer Holidays packages (real radios); scenario tabs (two lines, renames in place) | `.pkgs`, `.scn` |
| 12 | Choice pill | One of a set of presets or modes; on the year pills more than one may be on | selected = ink border and text, no fill | Schedule type; Granted / Accrued; pay cycle; year pills in Employer Holidays and PTO Maxxer (v0.5.a) | `.spills button`, `.ypills button` |
| 13 | Preset pill with confirm | A preset that would overwrite what the user typed | rest, selected, armed (red, reads "Confirm") | Mandated days off: Custom, Teacher, Manufacturer | `.mpills button.swap` |
| 14 | Cycling pill | One control that steps through three or more states | every state looks set; a year is tinted pink | Reminder: Recurring / year | `.plist .rep` |
| 15 | Toggle pill | On or off | on = the PTO fill | Reminder: PTO | `.plist .ptoadd` |
| 16 | Day toggle | A weekday that is on or off | off = crossed out; first day of a rotation = amber outline | Your Schedule week rows | `.week button` |
| 17 | Checkbox row | A long list of things to include | checked, unchecked | Employer Holidays (box, name, date); Show on calendar tree (expander, box, swatch, name, count) | `.legal label`, `.node` |

## Acting

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 18 | Button | An action on the plan or the calendar | plain, primary (ink fill), disabled | Copy request, Print (PDF), Close panel | `.btn` |
| 19 | Tool button | A page-level tool in the masthead | rest, hover | Theme toggle, Copy to..., Reset | `.tbtn` |
| 20 | Confirm click | An action that destroys work. The label swaps to "Confirm" in place and the button keeps its width | rest, armed (red) | Clear all; scenario Reset; Mandated pills. Copy to... arms in ink: it picks a target, it does not destroy | `.swap`, `[data-arm]` |
| 21 | Action pill | A small reset beside the thing it resets | rest, hover | Your Schedule Reset; reminder Clear | `.sdef`, `.plist .clr` |
| 22 | Icon button | One glyph, one action | rest, hover | Swap the two weeks | `.swapwk` |
| 23 | Text button | A low-weight action in link color | - | "+ Add a break"; "Show N more" | `.madd`, `.more-btn` |
| 24 | Remove mark | Delete one row or card | rest, hover | Mandated row, reminder box, break card | `.mdel`, `.plist .x`, `.brk .bx` |
| 25 | Link | Go to a day or an outside page | underlined, thicker on hover | Day details, sources | `.links a`, `.evs a`, `.sources a` |

## Entering

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 26 | Number entry | A figure of the user's that drives the balance | yellow fill, 2px amber border; focus ring on the box | PTO Inputs days and carryover | `.pin-grid input` (`.cell.entry` in the masthead is the same look, now unused for entry) |
| 27 | Text entry | A date or a name | white, 1px border; invalid = red border | Reminder date and name; Mandated rows; Starting payday; search | `.padd input`, `.mrow input`, `.search input` |
| 28 | Derived value | A value the page worked out, shown where an entry would be | no border, muted; a small note says where it came from | Starting payday on semi-monthly and monthly; "same as 2027" | `input[readonly]`, `.pin-n` |
| 29 | Search with results | Find a day by name | list opens under the field | Calendar toolbar | `.search`, `.results` |

## Cards and rows

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 30 | Step card | An offer that grows by steps on either side | on offer (outline), taken (green fill), over budget (red), step beyond balance (dimmed), no step (faint) | PTO Maxxer | `.sug`, `.sugc`, `.pip` |
| 31 | Item box | One user-made item with its own controls. The card shell with a colored left edge | rest, hover | Personal Reminders | `.plist li` |
| 32 | Break card | A result the user can rename and remove | rest, current (blue), with a warning line | PTO Requests | `.brk` |
| 33 | Swatch row | Date, category swatch, name; click goes to the day | rest, current | Days in your selection, search results, Day details events | `.sel-list button`, `.results button`, `.evs li`, `.sw` |
| 34 | Tag | A status word on a day | holiday (blue), PTO (ink), break (green outline) | Day details | `.tag` |
| 35 | Source chip | A tiny boxed code beside a name | - | Day details | `.src`, `.links .k` |
| 36 | Status line | The result of an action, or an error | green, red | PTO Requests toast; reminder error; Mandated warning | `.toast`, `.perr`, `.pnote.warn` |

## The calendar day

One cell, many marks. Each mark has one meaning and one place (UX invariant 3).

| Mark | Means | Class |
|---|---|---|
| Hatched fill | Day off on the schedule | `.day.off` |
| Blue fill | Employer holiday | `.day.legal` |
| Ink fill, "PTO" top right | PTO day | `.day.pto` |
| Green stripe, bottom edge | Part of a break | `.day.str` |
| Green badge, bottom left ("3d") | First day of a break, with its length | `.badge` |
| Dashed green outline | A break on offer, under the pointer | `.day.cand` |
| Amber outline | The selected day | `.day.sel` |
| Pink inset ring | Personal reminder | `.day.pers` |
| Red inset ring | PTO ahead of accrual | `.day.ahead` |
| Money bag, and a one-line band across the middle | Payday, and the balance on it | `.pbag`, `.pchip` |
| Dots, icons, name lines | Events on the day | `.dots`, `.ics`, `.lbl` |

The bottom of the cell is reserved for the break marks. The middle is the payday band.

## Tokens in use

Colors are all named tokens in `:root`, light and dark: `--ink`, `--muted`, `--line`, `--surface`,
`--bg`; `--pto`; `--streak` (break green); `--warn`; `--focus` (links, focus); `--sel` (selection
amber); `--entry`; `--c-legal`; `--c-personal`; and one `--c-*` per event category.
Three fonts: display (Familjen Grotesk), body (Public Sans), data (IBM Plex Mono).

## Divergences (measured 11/18/2026; input to PTO-134)

Recorded, not fixed. Each is a candidate for the style guide to settle.

1. **19 fixed font sizes**, plus the fluid page title. By count of rules: 12px (23), 13px (15),
   11px (13), 10.5px (7), 10px (6), 11.5px (6), 15px (6), 14px (4), 9.5px (3), 12.5px (3), 16px (3),
   17px (3), 18px (3), 30px (3), 8px (2), 13.5px (2), 24px (2), 8.5px (1), 9px (1). Seven sizes sit
   within 10px to 13px in half-pixel steps. Four are under 10px, mostly on the calendar day.
2. **Six corner radii:** 4px (20 rules), 6px as `--r` (9), full pill (7), 3px (7), circle (3), 2px (1).
   Panels and masthead boxes use 6px; cards and fields use 4px; 3px has no stated role.
3. **Pills come in three sizes** for the same job: 11px (schedule, pay cycle, Mandated, Reset),
   10.5px (reminder pills as defined), 12.5px (reminder pills as shown, overridden in the box).
4. **Selected looks different by control:** a segmented control fills with ink; a choice pill only
   darkens its border; a toggle pill fills. A choice pill's selected state is its hover state.
5. **Two entry looks:** yellow with a 2px border for balance figures, white with a 1px border for
   everything else. The rule (yellow = a number that drives the balance) is unwritten until now.
6. **Three year headings** (row 6) in three sizes and two fonts.
7. **Small uppercase labels** in four sizes: 11px, 10.5px, 10px and 9.5px; one of them in the holiday blue.
   Letter spacing is .08em in all but the tag (.06em).
8. **Open/close marks:** a panel has none (Lief, chat 15); the Mandated sub-section and the category
   tree each have one, drawn differently.
9. **Three remove marks** at 15px, 16px and 15px, with three hover treatments.
10. **Button borders:** `.btn` is 1.5px ink; every other control is 1px in the line color.
11. **The confirm click is written three times** (`.tbtn.swap`, `.btn.swap`, `.mpills button.swap`).
    Same behavior; one definition would do.
12. **Two identical chips:** `.src` and `.links .k`.
13. **One color outside the tokens:** `#FF8A80`, the over-budget figure on the ink box. It appears to exist because
    `--warn` is too dark to read on the ink box in the light theme.
14. **`--warn` carries two meanings** (over budget, and destructive confirm). Already recorded as UX
    invariant 3's standing exception, held for PTO-019.
