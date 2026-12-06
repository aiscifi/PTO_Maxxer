# PTO-023 accessibility review, WCAG 2.1 AA

Review only, chat 70 (12/06/2026), against v0.8.63 (`ebfced6`). Nothing in `build/` changed. Line numbers are
`build/page/template.html` (T) and `build/page/script.js` (S).

## Method

- The page as `build/build.sh` assembles it, served to headless Chrome (playwright), the network blocked (fallback fonts).
- axe-core 4 (tags wcag2a, wcag2aa, wcag21a, wcag21aa) in 12 states: 1440px light and dark on each left tab (PTO Maxxer,
  Config, Events), the menu open, the Legend open, a day selected; 390px light and dark.
- A measured contrast pass over every visible text element in both themes and all three tabs (fg composited over the
  stacked backgrounds and opacity), and the color tokens against `--surface`.
- Keyboard by script: 60 Tab stops with the focus style read at each, the menu, the Print window, the Legend, the left tabs,
  the Employer Holidays radios, a calendar day; the tab-stop count; 320px reflow; touch targets at 390px.
- Not done: a real screen reader (NVDA, VoiceOver), real touch, 200% browser zoom on a desktop, print.

## Passes

- Text contrast (1.4.3): no failure in either theme outside the items below; axe found none. The text tokens on `--surface`:
  muted 6.0 light / 6.7 dark, every category color 3.9 to 8.8 (light `--c-un` 4.04 and `--c-celeb` 3.91 are under 4.5:1
  where used as text; they serve as marks, 3:1 suffices).
- Calendar day buttons carry their state in the name ("Jan 21, 2027, workday", PTO, pre-approved, holiday, leave), so the
  day colors are not the only cue for a screen reader (1.4.1). Arrow keys move between days.
- Menu: Enter opens on the first item, arrows move, Escape closes and returns focus to Menu. Left tabs: arrow keys.
  Legend: Escape closes and returns focus. Print window is a modal `<dialog>`, focus lands on Close.
- Reflow (1.4.10): no sideways scroll at 320px. Landmarks: one header, main, aside; one h1.
- Theme button names the theme in force and the action (S2171): the chat 10 concern is settled.

## Findings

| # | Finding | WCAG | Severity | Kind | Fix |
|---|---|---|---|---|---|
| A1 | `<html>` has no `lang` (T2) | 3.1.1 | Serious | mechanical | `lang="en"` (also on PTO-028's list) |
| A2 | Employer Holidays radios: an arrow key picks the next package and focus drops to the page body (the group re-renders) | 2.4.3, 2.1.1 | Serious | mechanical | Put focus back on the checked radio after the render |
| A3 | Closing the Print window (measured; the other menu windows not tested) leaves focus on the page body; the opener was a menu item now hidden | 2.4.3 | Moderate | mechanical | Return focus to the Menu button on close |
| A4 | The left gutter `#g-left` (T1100) is a focusable `role="separator"` with no `aria-valuenow`, and holds the collapse button inside it | 4.1.2 | Serious | mechanical | Give it `aria-valuenow/min/max` (the column width) and make the handle its sibling, placed as now |
| A5 | Panel headings: a `<summary>` holds a Reset button (Your Schedule, Employer Holidays, PTO Days, Auto Maxxer, PTO Maxxer, 3 to 5 per view) | 4.1.2 | Serious | judgment | A summary is read as one button; the Reset inside can be skipped by screen readers. Move Reset out of the summary, kept where it sits by CSS |
| A6 | Calendar month-first days: visible "1 JAN", name "Jan 1, 2027, ..." | 2.5.3 | Minor | mechanical | Lead the name with the visible order on those days ("1 Jan 2027, ...") |
| A7 | 735 calendar day buttons are all Tab stops (495 other stops); no skip link | 2.4.1 passes (landmarks); usability | Moderate | judgment | One Tab stop for the calendar (roving tabindex; arrows already move), and a "Skip to calendar" link |
| A8 | Your Schedule: a day-off weekday's text is 60 % alpha, 2.58:1 (the cross carries the state) | 1.4.3 | Minor | judgment (look) | Full muted text under the cross |
| A9 | Days outside the window or before the start date at 60 % opacity: 2.58:1 | 1.4.3 (inactive content may be exempt) | Minor | judgment (look) | Leave, or 75 % (about 4:1) |
| A10 | Field and control outlines in `--line`: 1.38 light / 1.35 dark on the surface; the Day Off fill `--off` 1.34 / 1.25 | 1.4.11 | Moderate | judgment (look) | The usual reading: a text field's boundary needs 3:1. A darker `--line` for field borders only, or leave; Day Off has the hatch as a second cue |
| A11 | Selection amber `--sel` in light: 2.59:1 on the surface (dark 8.85) | 1.4.11 | Moderate | judgment (look) | Where it is the only mark of the selected day, a darker amber in light |
| A12 | Balance entry boxes (Days, Carryover) show focus as a 35 % bronze glow, no ring (T102-103) | 2.4.7 visible; 1.4.11 weak | Minor | judgment (look) | The page's 2px focus ring on the box |
| A13 | 24 controls hold a description only in `title` (schedule pills, Reset buttons, Compare); 484 visible elements carry a title | 1.3.1 / 3.3.2 advisory | Moderate | judgment | PTO-239 is this item; keyboard and touch users never see a title |
| A14 | Type under 11px: calendar chips 8.5px ("10 left"), month tag 8px, 89 texts at 10px | none in AA | Advisory | judgment | `patterns.md` held the calendar sizes for this review: 9px floor, or leave |
| A15 | Phone: two rate fields 22px high, the Auto Maxxer slider 14px | 2.5.8 is WCAG 2.2 AA, not 2.1 | Advisory | judgment | 24px if 2.2 becomes the target |

Severity follows axe where axe found it. 2.5.5 (44px targets) is AAA in 2.1 and is not counted.

## Order of fixes

Mechanical, one publish: A1, A2, A3, A4, A6. Judgment, shown before building: A5, A7, then the look items A8 to A12.
A13 is PTO-239. A14 and A15 wait on a decision to aim at WCAG 2.2.
