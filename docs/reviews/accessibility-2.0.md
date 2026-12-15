# PTO-023 accessibility review, second pass, WCAG 2.1 AA

Chat 83 (12/14/2026), against `main` after PTO-047 and PTO-255 (v1.1.y plus those two). The first pass is
`accessibility-0.9.md` (chat 70, v0.8.63); its A1 to A4, A6 and A8 to A12 were built at v0.8.64.

## Method

- The page as the page test assembles it, headless Chrome, the network blocked.
- axe-core 4.x (wcag2a, wcag2aa, wcag21a, wcag21aa) in 38 states: 1440px light and dark on Setup (Advanced open), Planner and
  Events (Event Catalog open, a category open), a day selected, the menu, Privacy, About, Export, Print, the Legend; 390px
  light and dark on Setup, Planner, Calendar and Events. A plan from Auto Maxxer (Balanced) in every state.
- Keyboard by script: Tab from the Menu button to the first calendar day on each tab, the focus style read at each stop;
  the menu (Enter, arrows, Escape, the Privacy pane), the Export window.
- Not done: a real screen reader, real touch, 200% zoom, print.

## Passes

- Contrast (1.4.3, 1.4.11): no axe failure in any state, either theme, the new Export section included.
- Every Tab stop shows focus (the card chevrons draw it as the chevron's edge, not an outline).
- Menu: Enter opens on Save As, arrows cycle the seven entries, Escape closes and returns to Menu. Export: focus on Close;
  Escape returns to Menu. The Event Catalog and Day details rows step from their state button, which a keyboard reaches.

## Findings

| # | Finding | WCAG | Kind | Status |
|---|---|---|---|---|
| B1 | The Privacy and About panes (PTO-374, v1.1) sat inside `role="menu"`, which may hold only menu items; a screen reader in menu mode skips their text | 4.1.2, 1.3.1 | mechanical | Built: the entries are a `role="menu"` list inside the box; the panes sit beside it. Tab from an open entry goes into its pane. Pixel-identical in both themes |
| B2 | Payday days: axe reads the visible "15" and "10 left" as one string ("1510 left") that no name can hold | 2.5.3 | none | Left: the name leads with the label ("Jan 15, 2027, ... Payday: 10 left"). As chat 70 found |
| B3 | Reset buttons inside panel summaries (Your Schedule, Employer Holidays, PTO Days, Auto Maxxer) | 4.1.2 | judgment | Kept as is (A5, Lief, chat 70) |
| B4 | Tab stops before the first calendar day: Setup 32, Events 21, Planner 219 (the card chevrons); 367 more across the calendar | 2.4.1, usability | built on Lief's word (chat 83) | Built: "Skip to calendar" first on the page and after the left pane's tabs, seen only when a keyboard focuses it; the calendar one Tab stop (arrows a day or a week, Home and End, Page Up and Page Down a month). Pixel-identical at rest, light and dark, 1500px and 390px; on a phone the link opens the Calendar pane |
| B5 | Descriptions held only in `title` | 3.3.2 advisory | judgment | PTO-239 (after PTO-213) |
| B6 | Type under 11px in the calendar day; phone targets under 24px | AAA / 2.2 | advisory | Waits on a decision to aim at WCAG 2.2 |
