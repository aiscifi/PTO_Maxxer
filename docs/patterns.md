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
| 1 | Panel | A block of the left pane (the right pane is gone since v0.8.g) | open, closed. The whole title row is the control; no open/close mark | The left panels, Day details (Events tab), Plans (Save tab, Outputs until v0.8.n; first since v0.8.h). PTO Requests (Save tab, under Plans) is the same card, never closed | `details.panel`, `.ph`, `.pht` |
| 2 | Panel subhead | One muted line that says what the block is for | plain, warning | Your Schedule, Mandated days off, Personal Reminders (the Accruals fold's note is gone since v0.8.u, PTO-289) | `.pnote` (`.warn`) |
| 3 | Title count | A count that belongs to the whole panel | - | Show on calendar ("170 shown"), Days in your selection | `.ph small` |
| 4 | Label over box | A named figure. Small uppercase label ABOVE a bordered box, figure alone inside | plain, total (ink fill), over (red figure) | Balance boxes in the PTO Days panel (first in the PTO Maxxer tab since v0.8.42, PTO-303; Basic tab before), one group per year shown, each under its year (v0.8.j, PTO-272; under the card year headings at v0.8.i, at the head of the PTO Maxxer tab from v0.8.e, the masthead balance row before); PTO Maxxer per-year tallies (miniature) | `.mh` + `.cell`; `.ty` + `.tb` |
| 5 | Sub-section | A part of a panel that opens on its own | open, closed, with a mark and a count at right | Unused since v0.6.q: Mandated days off became the Leave/Shutdown block of Special PTO, reached by a pill (PTO-149). Other Shifts in Your Schedule (v0.8.k, PTO-274) and Accruals in PTO Days (in the PTO Accruals panel, first in Advanced, since v0.8.42, PTO-303; gone at v0.8.43, PTO-304: an Off/On pill, row 12, took its place) (v0.8.n, PTO-281: open is Accrued, closed is Granted; reads Accrual Mode Off, and Accrual Mode On in the break green while open, v0.8.o, PTO-282; renamed v0.8.t, PTO-288) are folds of this kind drawn as a hairline with its name in the middle, muted while closed ; Days to Use in Auto Maxxer, each year's list and Your State in Employer Holidays, all closed at first (v0.8.v, PTO-290; since v0.8.w the lists read <year> Holidays and the state fold State specific holidays, Days to Use is no fold, and Auto Maxxer and each <year> Maxxer are open folds of the one PTO Maxxer panel, PTO-291) . The calendar's year break (v0.8.35, PTO-125, `.yrule`) is this rule with the year in the middle, made prominent: 28px bold data font and a 4px rule, both in `--c-legal`; not a fold | `details.mand`, `.mcount`; `.oshift`, `.divlab` |
| 6 | Year heading | A list or grid that runs across years | - | Employer Holidays until v0.8.u (since v0.8.v each year is a fold, row 5, PTO-290). The calendar's year heading is gone since v0.8.j: each month title carries its year (PTO-273). PTO Maxxer's became the panel titles PTO Maxxer - <year> (PTO-272) | `.ybreak`, `.sugyear`, `.lyear` |
| 7 | Group heading | A small uppercase title over a group of rows | - | PTO Maxxer holiday name; Days in your selection; Day details links; weekday row; months in every Show on calendar list (v0.7.v) | `.sughead`, `.sel-list h4`, `.links h4`, `.dow` |
| 8 | Summary line | Two or three large figures with their labels and one line under | plain, over | The head of PTO Request Details (My Plan until v0.8.50) in the Print window (PTO Requests until v0.8.41) | `.sumline` |
| 9 | Legend | Key to the calendar marks | - | The Legend button's drop (row 45), two columns, since v0.8.62 (PTO-324); a Calendar Legend panel in the Events tab v0.8.w to v0.8.61 (PTO-291; the Basic tab from v0.8.j, PTO-272; the calendar toolbar before) | `.legend`, `.lg` |
| 10 | Boundary line | The edge of a pane: always drawn, drag to resize | rest (line color), hover and drag (blue) | Between the three columns | `.gutter` |
| 38 | Pane handle | Collapse a pane and bring it back. A small upright tab on the boundary line at its vertical centre; the chevron points the way the pane will move (v0.5.b, PTO-135) | open, collapsed (chevron reversed); hover = ink. While the right pane shows as a drawer its handle rides the drawer's edge and shuts it (v0.5.c) | The left boundary line (the right pane and its drawer are gone since v0.8.g) | `.phandle` |
| 39 | Window | Something to read and take away that does not belong in a pane. A modal over a dimmed page: title row with a close mark and the 2px line under it, a body that scrolls, a foot with buttons (row 18) and a status line (row 36). Closes on the mark, Escape or a click outside. Small uppercase headings (row 7) over text in Arial at 13px, since it is text to paste elsewhere, not page data (v0.6.f, PTO-138) | open, closed | The Print window (the request window until v0.8.41): no title row since v0.8.41 (PTO-113); HR Request and PTO Request Details (My Plan until v0.8.50; the summary line, row 8, over the text) side by side, stacked under 700px (PTO Requests, the break cards of row 32, was the third section until v0.8.49); each text's heading at 18px with Copy and Print at its right in the Compare look (row 43); the foot holds the status line and Close. Export, Compare, Event configuration and Sources and Notes keep the title row | `dialog.win`, `.win-h`, `.win-b`, `.win-f`; `.win.rq`, `.rqh`, `.rqt` |
| 40 | Build label | Which publish is on screen. One muted line in the data font at 10px under the page title; no control, hidden in print (v0.7.56, PTO-205) | - | Masthead, under the title | `.ver` in `.brand` |
| 41 | Break band | Cards that stand in one break. A tinted band in the break green (12% over the surface, 6px radius) round the cards, with one line of title (13px bold) and one of figures (12px, the days off in green) above them; no control of its own. It reaches 6px past the cards each side so they keep their width (v0.7.57, PTO-209) | shown only while a break holds more than one card | PTO Maxxer | `.sugrun`, `.runh` |

## Choosing

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 37 | Tabs | Switch a whole pane between groups of panels. Added v0.5.a at Lief's direction ("tabs, not pills"); a segmented control changes what one panel lists, tabs change which panels show | selected = ink text and a 2px ink underline; others muted | Left pane: Basic / Advanced / Events / Save (>=901px; Save, titled Outputs until v0.8.n, since v0.8.g, PTO-267; Basic, was PTO Maxxer, first and Advanced, was Inputs, since v0.8.i, PTO-270). The right pane's PTO Requests / Day details tabs are gone with the pane Below 901px (PTO-114, v0.8.61) the tabs show over the swiped panes, four of them: PTO Maxxer, Calendar, Config, Events | `.ltabs` |
| 11 | Segmented control | One of a few, all visible, the choice changes what the panel lists | selected = the selected look (see below) | Employer Holidays packages (real radios; separate boxes 6px apart in the PTO Days cells' shape, radius 6px, 28px high, since v1.1.y, PTO-385); plan tabs (two lines, renames in place; in Plans on the Save tab since v0.8.g, full width) | `.pkgs`, `.scn` |
| 12 | Choice pill | One of a set of presets or modes; on the year pills more than one may be on | rest = 1px ink outline, muted text (PTO-233, v0.8.53; the year pills since chat 41); selected = the selected look (see below); hover = the `--pick` tint, ink text | Schedule type; pay cycle (PTO Accruals): the four pills are the switch, none picked while accrual is off; the picked one is filled in the break green, a second click on it turns accrual off (v0.8.55, PTO-314; an Off/On toggle pill on the title line v0.8.43 to v0.8.54, PTO-304, 307); the year pills and Specific Date in Calendar View (v0.8.c, PTO-204: one pill a year, more than one may be on since v0.8.d, all off while Specific Date is on, the year after the window inactive; the year pills of Employer Holidays, PTO Maxxer and Events are gone); Full Year / Specific Date in Calendar View until v0.8.b, titled Starting Date until v0.6.r (v0.6.i); Pre-approved / Leave/Shutdown in Special PTO, each with its count, choosing which entry block the panel shows (v0.6.q) | `.spills button`, `.ypills button` |
| 13 | Preset pill with confirm | A preset that would overwrite what the user typed | rest, selected (the selected look), armed (red, reads "Confirm") | Special PTO, Leave/Shutdown: Custom, Teacher, Manufacturer, under a small uppercase label (row 4's `.pin-h`, "Template") so the row does not read as part of the pills over it (v0.6.q) | `.mpills button.swap` |
| 14 | Cycling pill | One control that steps through three or more states | every state looks set; a year is tinted pink | Reminder: Recurring on / off since v0.8.c (PTO-204; it stepped through the years before); an event's state word in Day details since v1.0.f (PTO-261), in the event name's font since v1.1.p (PTO-382: bold at Maxxer, bold and 1pt larger at Holiday since v1.1.t, faint at Off), centered in a 13px 4.6em box | `.plist .rep`, `.evs button.stw` |
| 15 | Toggle pill | On or off | on = the PTO fill | Reminder: PTO | `.plist .ptoadd` |
| 16 | Day toggle | A weekday that is on or off | off = crossed out; first day of a rotation = amber outline | Your Schedule week rows (the PTO Days cells' shape since v1.1.y: radius 6px, 28px high, 6px apart) | `.week button` |
| 17 | Checkbox row | A long list of things to include | checked, unchecked | Employer Holidays (box, name, date). Show on calendar left this pattern at v0.7.v: its rows open on a click (`.node`: swatch at the top level only, name, Reset at the right while open) and the days under a row use the Days in your selection row (`.sel-list.in-tree`), which steps the event | `.legal label` |

## Acting

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 18 | Button | An action on the plan or the calendar | plain, disabled. The primary (ink fill) look is unused since v0.6.f: it read as selected | The three calendar files in Export, sharing the window's width evenly (v0.8.41; View and Reset stood there until then, PTO-113); Copy to..., Compare (disabled until 2.0) and Reset under the plan tabs in the Compare window (Save Settings until v0.8.39, PTO-300), the same way (Save as and Open are menu entries since v0.8.40); Save to disk opens the system Save dialog where the browser allows it, else the browser download (v0.8.g; v0.8.38, PTO-113); Close at the foot of the Print window | `.btn` |
| 19 | Tool button | A page-level tool in the masthead | rest, hover | Unused since v0.8.g: the theme toggle moved to row 43 at v0.8.f, Copy to... and Reset to Plans as buttons (row 18) at v0.8.g; its CSS removed (PTO-250) | - |
| 42 | Menu | Page-level entries that do not need to be on screen. Drops below its button, right aligned, on the search results' surface (line border, 6px radius, soft shadow); one entry a line, 14px, its state or version at the right in the data font; a greyed entry is not yet built. Closes on a second click, Escape, a click outside or a live entry; arrow keys move (v0.8.f, PTO-266) | closed, open; entry rest, hover (the selected fill), greyed | Header: Save as, Open (the system dialogs), Print, Export (a window), then Buy me a Coffee (Tip Jar until v1.1.g; opens https://ko-fi.com/ptomaxxer in a new tab, Ko-fi and the new-tab mark `#i-ext` at the right; v1.1.c, PTO-045, PTO-375), Privacy and About (each opens beside the menu, to its left, on the menu's surface, 480px wide and scrolling; below the menu under 760px; one at a time; the entry keeps the focus and closes it; headings 17px bold; v1.1.g, PTO-375. In the menu v1.1.f; windows until v1.1.e; Contact & Privacy until v1.1.g, the address now in About; About holds Sources and Notes since v0.8.66, PTO-326; Event Configuration left for the Events tab as the Event Catalog panel at v0.8.67, PTO-327) (v0.8.40, PTO-113; Dark Mode left at v0.8.41: the toggle carries it; Account removed v0.8.65, PTO-302) | `.menu` |
| 43 | Icon pair | Two page-level icons that belong together: one bordered box, a hairline between, 36px squares with 20px glyphs, near the title's size (v0.8.f, PTO-266) | rest, hover and open (ink glyph, page fill) | Header, right: menu and theme toggle. Compare stands left of the pair in a box of its own drawn the same way, a word in place of a glyph, 14px semibold, muted; it opens the Compare window (v0.8.39, PTO-300, look A of `mockups/pto-300-compare-header-*.png`). The same look serves Copy and Print at the right of each text's heading in the Print window (v0.8.41, PTO-113) | `.mnav`, `.nbtn`, `.cmpb` |
| 45 | Corner key | Reference that is needed now and then, kept off the screen at rest. The Compare box (row 43) in the ink fill (row 18's primary look, to be seen over the calendar, v0.8.63, PTO-084) with a soft shadow, sticky at the lower right of the calendar as it scrolls, resting under the last month at the end; a click opens the Menu's surface (row 42) upward with a title and the content. Closes on a second click, Escape or a click outside (v0.8.62, PTO-324) | closed, open | Calendar, lower right: Legend (Key at v0.8.62), the Calendar Legend (row 9) | `.keyfab`, `#key-b`, `.keypop` |
| 20 | Confirm click | An action that destroys work. The label swaps to "Confirm" in place and the button keeps its width | rest, armed (red) | scenario Reset (PTO Requests Reset, "Clear all" until v0.6.e, is gone since v0.8.41); Mandated pills. Copy to... arms in ink: it picks a target, it does not destroy | `.swap`, `[data-arm]` |
| 21 | Action pill | A small reset beside the thing it resets | rest, hover | Your Schedule Reset (on its title line since v0.8.k); Employer Holidays Reset, and one PTO Maxxer Reset that keeps the Confirm step of row 20, in place of the Auto Maxxer and per-year ones (v0.8.w, PTO-291); Auto Maxxer Reset, the same button, and Your Maxxer's never drawn faded (v0.8.v, PTO-290); PTO Days Reset on its title line (v0.8.t, PTO-288; split in two at v0.8.42, PTO-303; both gone at v0.8.46, PTO-306); Auto-plan Reset on its title line (v0.8.l, PTO-278; removed at v0.8.p, PTO-284: the picked strategy pill, clicked again, resets); reminder Clear; Reset (Clear until v0.8.l) on the title line of Your Maxxer - <year> (PTO Maxxer - <year> until v0.8.m), the size of the other Resets at rest and reading Confirm while armed, a confirm click (row 20) that is disabled while the year holds no PTO (v0.8.k, PTO-275) | `.sdef`, `.plist .clr` |
| 22 | Icon button | One glyph, one action | rest, hover | Swap the two weeks | `.swapwk` |
| 23 | Text button | A low-weight action in link color | - | "+ Add a break"; "Show N more" | `.madd`, `.more-btn` |
| 24 | Remove mark | Delete one row or card | rest, hover | Mandated row, reminder box, the state field's clear mark (inside the field while it holds text, v1.1.y), the title row of a reminder's or an event's PTO Maxxer card (v0.8.51, PTO-210, the reminder box's look); break card until v0.8.49 | `.mdel`, `.plist .x`, `.sughead .x` |
| 25 | Link | Go to a day or an outside page | underlined, thicker on hover; in Day details the new-tab mark (#i-ext) in a fixed column right of the state pill, muted, ink on hover, 24px target on a phone (v1.1.m, PTO-381; the name was the link until then) | Day details, sources | `.evs a.ext`, `.sources a` |

## Entering

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 26 | Number entry | A figure of the user's that drives the balance | yellow fill, 2px bronze border (`--entry-line`, its own color since v0.8.41, PTO-236; the selection amber until then); focus ring on the box | Days and Carryover in the PTO Days boxes, the only place since v0.8.n (the PTO Inputs grid is gone, PTO-281); with a starting date the start year's boxes hold Future PTO days and Carryover (v0.6.k). A box for a year before the start is disabled | `.cell.entry` (`.pin-grid input` until v0.8.n; in the PTO Maxxer balance boxes is the same look, 1px border; Days and Carryover are typed there too) |
| 27 | Text entry | A date or a name | white, 1px border; invalid = red border | Reminder date and name; Mandated rows; First payday (Starting payday until v0.8.t) and the accrual rate boxes; Starting Date's "Start on" (the reminder field's size, with a calendar mark attached at its right edge that fills in today, v0.6.l); Pre-existing PTO's First day and Last day (optional), each with a small uppercase label over it; mm/dd/yy fields put the slashes in as you type, keep the caret where it was put, and overwrite in a full field (v0.6.n); search | `.padd input`, `.mrow input`, `.search input` |
| 28 | Derived value | A value the page worked out, shown where an entry would be | no border, muted; a small note says where it came from | Unused since v0.8.t: First payday on semi-monthly and monthly keeps the text entry's look, read-only, so it matches the rate boxes (PTO-288) | `input[readonly]` |
| 44 | Slider | A share of a known whole, chosen by dragging | at All (right end), below it (the figure), nothing to share (disabled) | Days to Use in Auto Maxxer, one a year, 0 to All, one length whatever the count (v0.8.w, PTO-291). Added because no entry fits a figure bounded by what is left. Since v0.8.x (PTO-292) drawn by the page: 2px ink track, 14px ink thumb ringed in the surface color, ticks under it at a step of 1, 2, 5, 10 or 20 days (20 or fewer), 0 and All taller; the year sets 0 and the figure sets All on a click | `.aunr`, `.aunt input[type=range]`, `.aunk`, `output` |
| 29 | Search with results | Find a day by name | list opens under the field | Head of the Events tab: a magnifier at the left and the Button's 1.5px ink outline (v0.8.45, PTO-305; the calendar toolbar until v0.8.j) | `.search`, `.sq`, `.results` |

## Cards and rows

| # | Pattern | Use when | States | Where | Class |
|---|---|---|---|---|---|
| 30 | Step card | An offer that grows by steps on either side | on offer (outline), taken (green fill), over budget (red), untaken with every first step beyond the balance or at rest beyond it (faint red outline, PTO-203); a step: available (light green tint), beyond balance (light red tint), lit (green, red on an over-budget card), no step (faint gray) | PTO Maxxer | `.sug`, `.sugc`, `.pip`. Four steps a side since v0.8.r (PTO-286; three before); the centre holds min-width 112px so its widest line ("May 25 – May 25", 104.3px) is never cut; steps 30px wide, 26px under 900px, 22px under 390px |
| 31 | Item box | One user-made item with its own controls. The card shell with a colored left edge | rest, hover | Personal Reminders; Pre-approved PTO in Special PTO, one row per run of days with a teal left edge (v0.6.m) | `.plist li`, `.prelist li` |
| 32 | Break card | A result the user can rename and remove | rest, current (blue), with a warning line; special (thin, greyed, dashed border; two lines: an editable title with its day count, then the dates; teal left edge for pre-approved PTO, grey for leave/shutdown), in date order among the breaks and outside the totals; card and entry mirror each other (v0.6.q, PTO-149) | Unused since v0.8.49 (PTO-113, Lief, chat 67): PTO Requests, the third section of the Print window from v0.8.41, is gone with its CSS | was `.brk`, `.brk.pre`, `.brk.pre.mand` |
| 33 | Swatch row | Date, category swatch, name; click goes to the day. Event Catalog and Day details rows (PTO-382, v1.1.o): the catalog header's pill (999px, 3px 10px 3px 6px, 13px), the color dot (Day details only since v1.1.u; a category's dot at the same x, 39), then the icon in a 14px slot before the text, the state word and the new-tab mark in the name's font (v1.1.p), no outline; a row is 25px at every state, a Holiday row's name and word bold and 13px + 1pt (v1.1.t); a click steps; catalog dates without the year, hover text the row's tags only; category and subcategory title pills the same size (13px, 25px high); a subcategory's at its events' left edge, a category's at the row's (v1.1.u); their Default/All/None/Custom pill in the category's font, 13px Public Sans regular, 77px (v1.1.u). In Days in your selection the name carries the tier (PTO-165): federal and tier 1 bold (no underline since v1.1.t: a link's mark), a federal row outlined too, tier 2 semibold, tier 3 regular, untiered muted; the day's calendar icon and the solemn ribbon sit at the right of the title line, 14px | rest, current; hover in the Event Catalog and Day details = a 1px ink outline inside the row, no fill (v1.1.k, PTO-380; pointer screens only) | Days in your selection, search results, Day details events | `.sel-list button`, `.results button`, `.evs li`, `.sw` |
| 34 | Tag | A status word on a day | holiday (blue), PTO (ink), break (green outline) | Day details until v0.8.45 (PTO-305: gone, the date on the panel's title line); the Auto mark on a card | `.tag` |
| 35 | Source chip | A tiny boxed code beside a name; a list of states or provinces wraps (`.src.pl`, PTO-155) | - | Day details | `.src` |
| 35a | Count range | A category's size as an upper bound (≤100, ≤500, ≤1,000, ≤2,500, >2,500), never the number; the exact count is on Days in your selection (Lief, chat 34) | - | Show on calendar | `.node .cnt`, `countRange` |
| 36 | Status line | The result of an action, or an error | green, red | Export's toast; the Print window's foot; reminder error; Mandated warning | `.toast`, `.perr`, `.pnote.warn` |

## The calendar day

One cell, many marks. Each mark has one meaning and one place (UX invariant 3).

| Mark | Means | Class |
|---|---|---|
| Hatched fill | Day off on the schedule | `.day.off` |
| Blue fill | Employer holiday | `.day.legal` |
| Ink fill, "PTO" top right | PTO day | `.day.pto` |
| Teal outline and teal tint (`--pre`, a colour no other mark uses), "PTO" top right | Pre-approved PTO ("Pre-existing" until v0.6.q): already approved, not part of the request (v0.6.m) | `.day.pre` |
| Green stripe, bottom edge; one line across the gaps between days of the same break in the same week, flush with the cell's bottom edge, only its leftmost and rightmost ends swept up (PTO-131, PTO-277) | Part of a break | `.day.str`, `.day.strj`, `.day.strl` |
| Green badge, bottom left ("3d") | First day of a break, with its length | `.badge` |
| Dashed green outline; on the selected day the amber is drawn as a ring round it (v0.8.b, PTO-207) | A break on offer, under the pointer | `.day.cand` |
| Amber outline | The selected day | `.day.sel` |
| Ink disc behind the date (surface disc on a PTO or holiday fill; PTO-332, v1.0.e) | Today | `.day.today` |
| Pink inset ring | Personal reminder | `.day.pers` |
| Red inset ring | PTO ahead of accrual | `.day.ahead` |
| Money bag, and a one-line band across the middle | Payday, and the balance on it | `.pbag`, `.pchip` |
| Dots, icons, name lines | Events on the day | `.dots`, `.ics`, `.lbl` |

The bottom of the cell is reserved for the break marks. The middle is the payday band.

## The selected look (PTO-136, v0.5.c)

One look for anything chosen from a set, pill or segment: **the tinted fill `--pick`, an ink outline two
pixels strong, ink text in bold.** At rest a choice pill has a one-pixel ink outline and muted text; hover adds
the tint and ink text, in normal weight (PTO-233, v0.8.53). A tab is a place, not a
choice from a set, and keeps its underline. Two exceptions carry a color with its own meaning: the
reminder's PTO pill (the PTO fill) and an armed Confirm (red).

## The scale (PTO-136, v0.5.c)

- **Type, 8 sizes:** 10, 11, 12, 13, 15 (body), 18, 24, 30px. The calendar day keeps its own small sizes
  (8, 8.5, 9, 9.5px) until the accessibility review, PTO-023.
- **Radii, 4:** 4px controls, fields and cards; 6px (`--r`) panels and boxes; full pill; circle.
- **Pills, 1 size:** 11px data font, weight 600, 4px above and below.

## Tokens in use

Colors are all named tokens in `:root`, light and dark: `--ink`, `--muted`, `--line`, `--surface`,
`--bg`; `--field` (a text field's outline, 3:1 on the surface, PTO-023); `--pto`; `--streak` (break green); `--warn`; `--focus` (links, focus); `--sel` (selection
amber); `--entry`; `--c-legal`; `--c-personal`; and one `--c-*` per event category.
Three fonts: display (Familjen Grotesk), body (Public Sans), data (IBM Plex Mono).

## Divergences (measured 11/18/2026; input to PTO-134)

Recorded, not fixed. PTO-136 (v0.5.c) settled the first four of the original list: font sizes, radii,
pill sizes and the selected look. What is left:

1. **Two entry looks:** yellow with a 2px border for balance figures, white with a 1px border for
   everything else. The rule (yellow = a number that drives the balance) is unwritten until now.
2. **Three year headings** (row 6) in three sizes and two fonts.
3. **Small uppercase labels** in three sizes (11px, 10px, and 11px in the holiday blue).
   Letter spacing is .08em in all but the tag (.06em).
4. **Open/close marks:** a panel has none (Lief, chat 15); the Mandated sub-section and the category
   tree each have one, drawn differently.
5. **Three remove marks** with three hover treatments.
6. **Button borders:** `.btn` is 1.5px ink; every other control is 1px in the line color.
7. **The confirm click is written twice** (`.btn.swap`, `.mpills button.swap`; `.tbtn.swap` removed, PTO-250).
   Same behavior; one definition would do.
8. ~~Two identical chips~~: `.links .k` was unused and is removed (PTO-250); `.src` is the one chip.
9. **One color outside the tokens:** `#FF8A80`, the over-budget figure on the ink box. It appears to exist because
    `--warn` is too dark to read on the ink box in the light theme.
10. **`--warn` carries two meanings** (over budget, and destructive confirm). Already recorded as UX
    invariant 3's standing exception, held for PTO-019.

v0.6.r (PTO-151): leave/shutdown days carry the pre-approved calendar mark in violet (`--leave`, `.day.leave`, `.lg.leave`), and the leave card's left edge matches. The legend spreads its items across the toolbar. Search heads the Events tab (`.left > .search`); the page's notes are the Sources and Notes panel there (`#p-notes`). Masthead tool buttons stand as tall as the plan boxes.

v0.6.u (PTO-129, PTO-148): PTO Inputs, Accrued: one accrual rate box per year (`#pin-rates`, row 4's small entry box) over a one-line payday count. A PTO Maxxer card that counts pre-approved days carries a fourth, small line (`.sugc .pnote2`).

v0.6.v (PTO-022, PTO-021): Auto-plan sits under the PTO Maxxer year pills (`#auto`) and adds no pattern: small uppercase labels (row 4's `.pin-h`) over choice pills (row 12; Strategy is one of four, Timing is two that toggle), a text entry (row 27, `#au-n`) beside a button (row 18, `#au-go`), a status line (row 36, `#au-msg`) and a text button (row 23, `#au-undo`). A break Auto-plan placed carries the Tag (row 34) reading "Auto", outlined in the text color at 10px: on the step card's centre and in the break card's title row (`.tag.auto`).

v0.6.x (PTO-022, PTO-021, PTO-153): the Timing pills are gone from `#auto`; the entry is labelled Days to Use/Year. The step card (row 30) has a further state: taken with no bar lit, when a break on the calendar covers the card's days off but is not one of its steps; the centre shows that break and gives it back, a bar swaps it for that step. The masthead's Available and Selected include pre-approved days.


v0.7.n (PTO-139): a subcategory row in the Show on calendar tree has no checkbox. Its name and count range sit on one line and two choice pills (row 12, the selected look) on a second: On calendar, and Major events (the pin). Parent rows keep the checkbox row (row 17).

v0.7.33 (PTO-178): an open row in the Show on calendar tree carries a cycling pill (row 14) at its right that reads the row's state: Default, All, None, Custom (`.node .clr`, ink outline, width held). The title only opens and closes (v0.7.32's stepping title was reversed). PTO Maxxer (PTO-179, PTO-154): a year heading and the Auto-plan heading fold what is under them on a click of the whole line, with no open/close mark, as the panels; folded, the heading is muted (`.sugyear button`, `details.auto`).

v0.7.35 (PTO-180): the Events panel has a title line (Events) that folds it. Under the year pills, the Current List row carries its title, the state pill (always shown) and the count, spaced evenly, all at the pill's 13px, with no dot. The state pill on every row is the size of the row's own pill (13px, 3px 10px). (v0.7.34 had no title line and an 18px row; reversed.)

v0.7.70 (PTO-185): no new pattern. Employer Holidays: a text entry (row 27, 13px, `.stsel input`) with a remove mark (row 24, `.mdel`) between the year pills and the schedules; it fills in as the user types. The chosen state's schedule is one more segment of row 11 (`.pkgs label.st`; a long name is cut, the four schedules keep their width) and its days are checkbox rows (row 17). Events, State and local: the same text entry (`.stf input`) under the rule, with a choice pill in the selected look (row 12, `.stp`) for each state taken; a click removes it. Day details and the lists: the source chip (row 35) reads "Multi-state" above two states, the names in its tooltip.

v0.8.b (chat 58): no new pattern. The summary line (row 8) is two rows of two at one height (PTO-231). The over-balance figure reads `--over-ink`, which closes divergence 9 (PTO-229). Text entries stand at three heights: 27px in rows, 33px standard, 42px for a date, a name or search; 4px radius on all (PTO-234). The break card (row 32) has a further state, marked: the look of current, while the pointer is over its PTO Maxxer card (`.brk.hl`, PTO-208). A place label in a list is at most 7em wide (PTO-220).

v0.8.c (PTO-204): no new pattern. Calendar View's pills are row 12, one a year plus Specific Date; the year after the window is an inactive pill (opacity .35, `.start-mode button:disabled`). The calendar shows one year under its year heading (row 6, now also before the first year); the day before and the day after the year are calendar cells greyed as the lead-in day is (`.day.yx` over `.day.ctx`), whatever they hold. The header shows the year shown only (`.mgrp.gone` is `display: none`).

v0.8.d (PTO-204): no new pattern. The year heading (row 6) is centered between two 1px `--line` hairlines, 22px, weight 500, letter-spaced .24em (`.ybreak`); it was 30px bold, left, with a 2px ink rule. Calendar View has no subhead.

v0.8.y (PTO-293): no new pattern. Employer Holidays, State specific holidays: the Reset pill (row 21, `.sdef.stadd`, 52px held) after the field and its remove mark reads Add, then Clear; inactive (opacity .35) with no state or a state with nothing of its own. Under it the state's own days in the Employer Holidays row's look without the box (`.stlist .sr`), a muted year line when two years show (`.sy`) and muted notes (`.sn`).

v0.8.z (PTO-294): no new pattern. Employer Holidays rows (row 17) read box, date, name; the date column is the Events lists' (46px, 88px in a list with a date of the other year, `.lfold.yr`), `monDay` ("Jan 1"). The state field has no remove mark; its list's dates start under the field's first letter (10px).

v0.8.27 (PTO-295): no new pattern. The left pane's tabs are Basic, PTO Maxxer, Events, Save. Basic ends with a fold divider (row of `.divlab`, `#advf`) titled Advanced over Calendar View, Special PTO and Personal Reminders (`.advb`, 14px apart). Event configuration and Sources and Notes are windows (row 39, `.win.wn`, 480px, one column) opened by the first two menu entries (row 42); Event configuration's lists' head sticks to the window's top.

v0.8.28 (PTO-296): no new pattern. Save (the plans) and Export (the request totals and breaks, View opening the PTO Summary window over it) are windows (row 39, `.win.wn`) from the menu's first two entries. Three tabs: Basic, PTO Maxxer, Events.

v0.8.53 (PTO-233): no new pattern. Every choice pill (row 12: `.spills`, `.ypills`, `#pc-on`, the Events row pill `.node.sel-row .st`; row 13: `.mpills`) rests in the 1px ink outline; hover is the `--pick` tint with ink text. An inactive year pill keeps the line outline and takes no hover.

v0.8.55 (PTO-314, PTO-315): no new pattern. The pay cycle is row 12 with a color of its own meaning when picked (the break green, as the On pill was), a third exception to the selected look. The PTO Maxxer year dividers (`.sugfold > .divlab`) are row 5 drawn as the calendar's year break (`.yrule`) at a smaller scale: data font 18px, 800, `--c-legal`, a 3px rule in `--c-legal`; muted, with the line-color rule, while folded.

v0.8.56 (PTO-316, PTO-315, PTO-211): no new pattern. The box of a break with more than one card (`.sugrun`, D10, look C) is tinted 24% in the break green (was 12%) with a 2px break-green outline. Auto Maxxer's divider (`.auto > .divlab`) takes the year dividers' look. A break of more than one card is listed once, under the year of its first day.

v0.8.57 (PTO-315): no new pattern. Auto Maxxer and PTO Maxxer are panels (row 2), each with a Reset on its title line (row 21; PTO Maxxer's keeps the confirm click of row 20). In PTO Maxxer the first year's cards have no divider; a later year's fold divider (`.sugfold > .divlab`) reads the year alone.

v0.8.58 (PTO-317, PTO-318): no new pattern. The Days to use slider: at most five ticks, across the 2px line, the line centered in its row. PTO Days has its Reset again (row 21).

v0.8.59 (PTO-238, PTO-319, PTO-320, PTO-321): no new pattern. Title Case for titles, tabs, pills, menu items and labels; sentences end with a period. Auto Maxxer has no result line. PTO Days ends with the summary box of PTO Request Details (`.sumline`, as a button `.sumbtn`: a 1px line border, ink on hover) that opens the Print window there. PTO Days is sticky under the tabs at 901px and up.

v0.8.61 (PTO-114): no new pattern. Below 901px the Tabs (row 37) head four panes one screen wide, swiped sideways (CSS scroll snap); Calendar is a tab there alone.

v0.8.62 (PTO-324): new pattern Corner key (row 45); the Calendar Legend panel is gone from the Events tab, its legend in the Key drop.

v0.8.63 (PTO-084): no new pattern. The Corner key (row 45) takes the ink fill and reads Legend.

v0.8.64 (PTO-025): no new pattern. Contact & Privacy is a menu window (row 39); its reading text (`.pol`) is the body size, 13px, in ink, under the window's small caps headings, the menu item replacing the greyed Privacy Policy. PTO-023: `--field` outlines the white text fields.

v0.8.69 (PTO-250): no new pattern. Unused CSS removed (`.tbtn`, `.op`, `.ybreak`, `.sugyear`, `.hint`, `.mcount`, `.pht .tals`, `.tree-hint`, `.sel-list .tx`/`.tl`, `.links`, `.preh`, `.aurow .btn`, `.btn.primary`) and the unused symbols `#i-expand`, `#i-collapse`, `#i-feather`. Nothing on screen changes.

v1.0.a (PTO-328, PTO-031): no new pattern. Open's Confirm in the Compare window is Starting Date's ask line (`.start-ask`: the sentence in `--warn`, a `--warn` Confirm button at its right), under the plans. The FAQ (`build/static/faq.html`, served at /faq) is a page of its own: the page's tokens, the window reading text at 15px, each question a card shell (row 31 without the colored edge).

v1.0.b (PTO-338, PTO-331): no new pattern. Blackout Dates (Special PTO until v1.0.a) is one list (`.mlist`): a line a break of two kinds of text entry (row 27: name, first day, last day), the reminder's PTO pill (`.ptoadd`, the PTO fill when the break uses PTO) and a remove mark (row 24); the last line is the entry row, its mark the Enter glyph. A 3px left edge carries the day's calendar color (teal uses PTO, violet costs none), as the item box does (row 31). Row 13 is two pills, Teacher and Manufacturer: selected while their rows are in the list, armed (red, Confirm) on the press that would take them out. No subheader, no label. The app icon is option A (`build/static/favicon.svg`): ink ground, the break green centre, a white chevron each side.

v1.0.c (PTO-349, PTO-348): no new pattern. PTO Days' Reset (row 21) takes the confirm click of row 20, as PTO Maxxer's does; only one of the two is armed at a time. Auto Maxxer's title line has no Reset. Below 901px the page opens on the Calendar pane (row 37).

v1.1.d (PTO-370): no new pattern. About's section headings (`.pol.about h3`) take the panel title's bold (row 1) at 15px in ink, not row 7's small caps; the sources are a muted 12px list (`.srcl`); the version is a muted data-font line at the foot (`.ver`).
v2.0.b (PTO-047): one new pattern, a menu entry that opens its entries under it, set in 26px at weight 500 (Print: HR Request, Event Plan, Calendar), the open entry on the selected fill as Privacy and About. The Print window shows the one section asked for, one column, 720px. The Calendar picture draws the calendar day's marks (ink PTO fill, holiday blue, the hatch for a day off, teal and violet outlines, the green stripe along a break's days) with the light tokens, a page to print; months 3 across and 4 down, the summary's figures and the breaks (the box's green edge) under them.
v2.0.b (PTO-023, A7): one new pattern, the skip link: no space and nothing drawn until a keyboard focuses it, then a fixed ink chip 8px from the top and 16px from the left, the page's focus ring around it. Nothing on the page at rest fits a control that is seen only on focus.
v2.0.c (PTO-388): two new patterns. **Settings row**: the panels PTO Days, Your Schedule, Employer Holidays and PTO Calculations in one row of equal boxes under the header, across both panes, each one height (124px) and scrolling its own content (a second year shows only its divider line and year), titles 15px, not folding; below 1200px the row scrolls sideways a box at a time. No pattern fit: a panel (row 1) folds and lives in a pane. **Drop under a box**: a fold (row 5) in a settings box opens its content under the box, the box's width, on the menu's surface (row 42), over the panes; one at a time; Escape or a click outside closes. The header's Country is a select drawn as a text entry (row 27, 33px); the state field (row 27) moved there with its Add / Clear pill (row 21), its days drop under it on the same surface while it has the focus. PTO Calculations is the summary line (row 8) three across, each label under its figure.
v2.0.d (PTO-389 to 394): no new pattern. PTO Days' boxes take the shape of Your Schedule's days (28px, radius 6px, 6px apart, figure 15px), each label under its box (row 4 with the label below). PTO Accruals is a fold of PTO Days (row 5) that drops under the box (the settings row's drop), its panel's rows unchanged; the panel left Advanced. Employer Holidays has a fifth package, None (row 11, `packages.tsv`); a package pill keeps an open holiday list open. PTO Calculations carries Reset All on its title line (row 21 with the confirm click of row 20, its width held). The slider (row 44): its ends are choice pills (row 12), None and the figure or All, each in the selected look while the slider stands there; the track is a 12px pill in a 1.5px ink outline, filled to the thumb (ink at 32% over the surface) and cut by 1px lines at the tick steps; a 16px thumb; the note under each slider names its year when two are shown.
v2.0.g (PTO-386, PTO-389, PTO-397): one new pattern, the **typed or clicked field** (Country and State / Province in the header): a 33px text field in the field border, 200px, with a chevron (Country) or the clear mark (row 24); focused, a list drops under it (the surface, the line border, the drop shadow of the state's days drop), 13px rows, the hovered or arrowed row in --pick, the chosen one bold, a 1px line between groups. Typing narrows the list to what starts with it; Up and Down move; a click or Enter takes a row; Escape empties the field. No pattern fit: the select could not be typed into, and the state field took no click. Employer Holidays: the chosen package is the --pick fill inside the 1px line outline (no 2px ink outline in the settings row); the state's pill takes a row of its own; All / None is one pill that clicks through (selected look on None and on All); it reads All at rest (v2.0.h).
v2.0.i (PTO-386, PTO-397): the typed or clicked field may carry a **preview** beside its list (the state field: 300px to the left of the states, above them on a phone): the hovered or arrowed row's detail, the chosen row's while none is. A row added by a choice made elsewhere carries a **source tag** before its name: the code (CA), 10px bold, muted, in a 1px line outline, radius 4px. All / None's third click lights no pill while the holidays stand as it left them.
v2.0.j (PTO-386, PTO-392, PTO-397): Employer Holidays' pills are **on/off**: one on at a time, a click on the one that is on turns it off, and off is None (no pill for None, no All / None click-through). The typed or clicked field: Escape empties it and closes its list; the preview opens by itself when typing leaves one row.
v2.0.l (PTO-395, PTO-396): two new patterns. **Group outline**: a 2px `--muted` line, radius 10px, 8px inside, round the settings row, the left pane and the calendar (901px and up); the panes scroll inside theirs; 12px under the panes. No pattern fit: a panel's 1px line border marks one block, not a group of them; no hue is free (invariant 3), so the line is neutral. **First-load cue**: removed at v2.0.o (PTO-396). PTO Calculations' summary takes 4px at its sides (8px before) so its note keeps two lines from 1420px. v2.0.n (PTO-395, PTO-400): **Open drop frame**: while a settings-row drop is open, its box and the drop share one 2px `--focus` outline (the box's 1px line in `--focus` with a 1px ring; the drop 1px wider each side, hung from the box's foot, no top line, foot radius `--r`), at every width. The settings row's pills are one look: a `<button>` in `.pkgs` takes the package label's look (PTO Calculations' HR Request and Event Plan). v2.0.o (PTO-396): **Box hover**: a settings-row box, Auto Maxxer or PTO Maxxer takes the open drop frame's 2px `--focus` outline while the pointer is over it or it holds the focus. **Hover tip** (`#hovtip`): what to do in a box, on a hover of its title only (help cursor), after 250ms; one fixed tip under the title on the menu's surface (line border, 6px radius, soft shadow), 13px, at most 300px wide; it goes on leaving the title, a scroll or a press. No pattern fit: the page had only native titles, which wait about a second and cannot be styled.

