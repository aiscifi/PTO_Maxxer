# PTO Maxxer UI/UX review for 0.8

Review only, 11/30/2026, against the working tree at v0.7.74. Nothing in the repository was changed.
Line numbers are `build/page/template.html` (T) and `build/page/script.js` (S). Screenshots are in `shots/`,
named `<width>-<theme>-<nn>-<state>.png` (`d1440`, `l1100`, `t768`, `p390`).

## 1. Method

- Rendered: the page assembled by `tools/tests/page-lib.js` from a scratch copy, in headless Chrome through playwright, clock fixed at 11/26/2026. 216 screenshots: about 25 states x light and dark x 1440, 1100, 768, 390px. Measurements by script (`measure.js`, `m2.js`) at 1440, 1280, 1100, 901, 900, 768, 390, 360px.
- Not rendered: the three web fonts (the harness blocks the network, so text is in the fallback fonts; widths of text are within a few px of the real page, not exact). Print, the PDF fallback, real touch input, a real iPhone, and the pane-drawer were not exercised. Events tab at 768 and 390 was shot in a second pass (`-17-`, `-20-`, `-20b-`).
- Static read of all 796 CSS lines and the render code behind each finding. Every finding below was checked against a screenshot or a measurement unless marked "unverified".

## 2. Consistency findings

**Token discipline (good).** Outside the token block (T9-32) the CSS has 1 hard-coded screen color (`#FF8A80`, T81), 5 hard-coded `rgba(0,0,0,..)` shadows and backdrops (T486, T567, T750, T751, T763), and 5 `#fff`/`#000` in print rules (T766-772). No named colors. 26 `color-mix()` calls derive tints from tokens. The dark palette is written twice in full (T20-25 and T26-31): 2 copies to keep level.

**Scale (good, with exceptions).** Computed type sizes on the page outside the calendar: 10, 11, 12, 13, 15, 18, 20, 24, 40px. Off the 8-size scale of `patterns.md`: 20px (header figures below 1500px wide, T98) and the title at `clamp(26px, 3.4vw, 40px)` (T65; 40px at 1440, 37.4px at 1100, 30.6px at 901). Radii computed: 4px (851), 6px (56), full (62), circle (22); 3 one-sided radii in CSS (T515, T584 `0 4px 4px 0`; T652 `0 3px 3px 0`). Letter spacing on small uppercase labels: `.08em` x10, `.06em` x4.

| # | What | Where | Measured | Simplest unification |
|---|---|---|---|---|
| C1 | Choice pills rest in two outlines | `.ypills button` (year pills x3, Auto-plan strategy `#au-strat`) vs `.spills button` (Full Year/Specific Date, schedule type, Granted/Accrued, pay cycle, Pre-approved/Leave) and `.mpills` | Unselected `.ypills`: 1px `--ink` (T380). Unselected `.spills`/`.mpills`: 1px `--line` (T207, T229). `d1440-light-05` shows both in one view (2028 pill dark outline; `04b` Pre-approved light outline) | T380 is Lief's decision (chat 41, PTO-192) for the year pills. Either extend the ink outline to `.spills`/`.mpills` or record that it is for year pills only. On `.ypills` the documented hover look (1px ink) is now the resting look, so hover shows no change |
| C2 | Pill sizes: three | Standard pill 11px mono/600, `4px 0`, 26px high. Events state pill `.node .clr` 13px mono/600, `3px 10px`, 27px (T371). Category row `.node .st` 15px Public Sans/400 in a full-radius outline, 27px (T363) | `patterns.md` "Pills, 1 size: 11px" | `.clr` at 13px is a recorded decision (PTO-180, v0.7.35). Correct "The scale" in `patterns.md` to name the Events row size, or bring `.clr` to 11px |
| C3 | Year shown five ways | Header `.myr` 13px mono/600 centered over a rule; year pills 11px mono/700 (three sets: `#yp-legal`, `#yp-sug`, `#yp-sel`); PTO Maxxer `.sugyear` 18px display/700; Employer Holidays `.lyear` "2027 Calendar" 15px mono/600 muted; calendar `.ybreak h2` 30px display/700 | `patterns.md` divergence 2 lists three headings; five with the header and pills | PTO-204 removes the three pill sets. Then set `.lyear` in the `.sugyear` style (display font, 18px) |
| C4 | Collapsible headings: two weights | `.sugyear` year button 18px/700; `#auto > summary.sugyear` "Auto-plan" 18px/**400** (a `summary` does not inherit the `h4` bold) | `d1440-light-01`: "Auto-plan" light, "2027" bold | `font-weight: 700` on T122. Visual only; no decision in `PTO-154.md` on the weight |
| C5 | Text entries: six heights, three type sizes, two radii | `#mand-list input`, `#pin-pay`, rate boxes: 27px, 12px. `#usst-in` 31px, 13px. `#pin-grid input` 32px, 15px. `#au-n` 33px, 13px. `#q` 40px, 15px, **6px** radius. `#pers-date`, `#pers-name` 42px, 15px | `m1440.json` control table | Two heights (compact 27px in rows, standard 33px) and 4px radius everywhere |
| C6 | Entry look splits one kind of figure | Days and Carryover: yellow, 2px amber border (T685). Accrual rate (`#pin-rate<year>`), which rewrites the year's days: white, 1px line | `p390-light-03b` | `patterns.md` divergence 1 states the rule "yellow = a number that drives the balance"; the rate drives it. Cite PTO-134 |
| C7 | "Reset" is four controls in three looks | `#scn-reset` (`.tbtn`, 13px/600, 6px radius, resets the scenario); `#sdef` (`.sdef` pill, 11px mono, resets Your Schedule); `#clear` (`.btn`, 13px/700, 4px radius, clears PTO); Events `.clr` "Default ↻" (resets a row). Plus reminder "Clear" | At 1440 three of the four are on screen at once on the Inputs tab | PTO-113 already holds the wording of the first two; add `#clear` and the Events pill to it. Name what is reset: "Reset plan", "Reset schedule", "Clear PTO" |
| C8 | Date and range formats: six | Card: `Jan 1 – Jan 3` (en dash, S1478). Break card: `Jan 23 to Feb 15` (S1820). Band: `–` (S1408). 2028 dates carry the year and 2027 dates do not, because `fmt` drops the year only for the first year (S18-19): `Jan 23 to Feb 15` beside `Jan 14, 2028 to Jan 17, 2028` in one list (`d1440-light-15b`). Employer Holidays `Fri, Jan 1`; Day details `Mon, Jul 5, 2027`; reminder `04/12`; fields `mm/dd/yy`; summary text `Jan 25, 2027 (Monday)` and `Saturday, January 23, 2027` | Verified in screenshots 05, 12, 13, 15b | One range form (`Jan 23 – Feb 15`), year either on every date in a list or carried by a year heading. PTO-206 is the single-day case of the same string |
| C9 | Terms for one quantity | Header label "Selected" at 1500px and wider, "Used" below (S354 `data-s`); PTO Requests "PTO days"; scenario tab "25 PTO · 58 off". "Remaining" / "Left" / calendar chip "10 left". "Carryover" / "Carry" / "Starting balance" (Accrued) | S354; `p390-light-03b` | Pick the short words everywhere (Used, Left) so the label does not change with window width. Feeds PTO-188 and PTO-134 (terminology) |
| C10 | Capitalization | Title case: all nine left panel titles, "PTO Requests", "PTO Summary", "Full Year", "Specific Date", "Days to Use/Year". Sentence case: "Day details" (tab and panel), "Long weekends", "Day off", "HR request", "My plan". Categories mix both ("Popular Calendar Days", "Seasons and Sky" vs "Sporting events", "Fun and novelty days") | `d1440-light-16` | Title case for tabs, panel titles and pills; sentence case for sentences. "Day details" to "Day Details". Category names are table data (`build/source/`) |
| C11 | Swatch row drawn two ways | Search result: date, swatch, name, 52px date column, 6px padding (T487). Events list row: date, name, icon at right, no swatch, 4px padding (T399). `patterns.md` row 33 calls them one pattern | `d1440-dark-20` shows both, one over the other | PTO-006 (one result per event, tier cue) is where this is settled |
| C12 | Remove marks: five | `.mdel` 18x19, `.plist .x` 22x19, `.brk .bx` 18x17, `#usst-x`, `.win-x`; three hover treatments | `patterns.md` divergence 5 | PTO-134 |
| C13 | The 1px ink outline carries four meanings | Pill hover (`patterns.md`); resting year pill (T380); last-clicked Events row (`.node.last`, T369); an action button at rest (`.btn`, T742; View, Reset, Auto-plan) | - | Settle with C1 |
| C14 | Empty-state wording | "Pick workdays on the calendar or extend a break in PTO Maxxer. Your totals show here." / "Nothing on the calendar" (S769) / "Nothing in the years selected." (S867) / "Nothing to clear" (S1023) / scenario "Empty" | period on some, not others | Sentence with a period throughout |
| C15 | Inner scroll caps removed on wide screens only | `#sugs` `max-height: 520px` (T269) and `#legal` `460px` (T252) are lifted at 901px and up (PTO-106, T426) and still apply at 900px and below | `m2` B rows: `sugsMax` none at 901, 520px at 900 | Lift them at every width (see R4) |

**Matches a recorded decision (not defects):** no open/close mark on panel titles (PTO-076, T180; PTO-128 revisits it); "Breaks" capitalized in the summary (PTO-004, item 2); Day details and list names cut to one line with an ellipsis (PTO-177, 11/23/2026; measured `#detail .en` 520px of text in 192px; PTO-220 covers the state-row case); year pills with an ink outline at rest (PTO-192); state pill at 13px (PTO-180); count shown as a bare number (PTO-177); tabs underlined, not filled (PTO-136); `--warn` on two meanings (PTO-019, held).

## 3. Simplification candidates

Proposals for Lief to decide. Nothing is removed without his word.

| # | Proposal | Evidence |
|---|---|---|
| S1 | Year pills: three sets of two (six buttons) plus the header's two year titles do one job. PTO-204 already says so; it also removes C1's and C3's worst cases | `#yp-legal`, `#yp-sug`, `#yp-sel` |
| S2 | Right pane: the tab "PTO Requests" and the hidden `h2#h-pto` are one title (already hidden, `display: none`). The Day details panel is still a `details` with a summary under a tab of the same name; under tabs its fold has no use | T1032-1046 |
| S3 | Days and Carryover are typed in two places, header and PTO Inputs (PTO-184 mirrors them). With PTO-188 open on the Available figure, decide whether the header holds inputs or results; one of the two could be read-only | `#mcg2027`, `#pin-grid` |
| S4 | Your Schedule keeps a blank 31px row for the second week on a Weekly schedule (47px between the day row and the pills, `d1440-light-02`). It holds the pills still (invariant 4), at the cost of a gap that reads as a missing control. Options: accept, or place the pills above the day rows so nothing below moves | `#week2` 31px, 7 hidden buttons |
| S5 | Scenario summary is on the tab ("25 PTO · 58 off"), in PTO Requests and in the header: three statements of the plan's total, two scopes | `d1440-light-15b` |
| S6 | Copy to… and Reset in the header: PTO-113's open question 1. With three plans and a rename in place, both could move into the selected plan's tab or a small menu, freeing about 180px of header | `#scn-copy` 91px, `#scn-reset` 81px |
| S7 | Special PTO has two panel subheads, one under the title and one under the pills, saying nearly the same thing ("Time off that is already set..." then "PTO days already approved...") | `d1440-dark-04b` |
| S8 | `title=` attributes: 1,078 on the page. Tooltips were removed as a pattern in chat 15 (T166); these are the same thing by another route, unreadable on touch. The chevron's title is the only statement of what a step will take. Decide which carry information and give those a visible home; drop the rest. Feeds PTO-023 | `m1440.json` `titles` |
| S9 | `docs/layout.md` describes v0.3.j (chat 13): three header boxes, a Days in your selection panel, no tabs. `patterns.md` rows 3 and 18 and divergence 6 are stale ("170 shown"; `.btn` 1.5px). Retire `layout.md` or mark it historical; correct the three rows | - |
| S10 | Seven breakpoints (560, 700, 900, 1200, 1320, 1399, 1499px). PTO-114 could reduce them to three (phone, single column, desk) | T `@media` list |

## 4. Violations of `docs/ux-invariants.md`

| # | Invariant | Evidence |
|---|---|---|
| V1 | 4. "Nothing moves when state changes." | The whole page shifts up 8px at desktop widths when focus or the page's own `scrollIntoView` runs. `body` keeps the browser's 8px margin (no reset at T34) while `html, body { height: 100%; overflow: hidden }` (T153): document 908px in a 900px window. Measured: `scrollY` 0 to 8 and `.mast` top 22px to 14px after a click on a search result; same after a Tab onto a chevron (`d1440-dark-32`, title 8px higher than `d1440-dark-01`). There is no scroll bar to bring it back. The page test stubs `scrollIntoView`, so no test sees it |
| V2 | 4. "Nothing moves when state changes." | PTO Requests summary box `#sumline` is 72px empty, 102px with one break, 134px with eight: the four figures wrap from two rows to three as digits grow (`flex-wrap`, T718; `d1440-dark-09` vs `d1440-light-15b`). The break list under it jumps 32px |
| V3 | 7. "Check dark theme before saying it is done." | Over-balance figure in the header: `#FF8A80` on the ink box (T81). Light 7.60:1; dark 1.91:1, because the ink box is `#E7EBF3` in dark (`d1440-dark-09`, the "-5"). `--warn` there would be 2.34:1; it needs a dark-theme value of its own |
| V4 | 3. "One concept, one colour." | `--sel` (selection amber) and `--entry-line` (entry border) are the same value in both themes (`#C99A06`, `#E2B52C`, T11-12). A selected day and an entry box share an outline color; the first day of a rotation uses it too (T242). Besides the recorded `--warn` case (PTO-019) |
| V5 | 18. "A figure must state its scope." | PTO Requests reads "25 PTO days · 58 days off · 8 Breaks" for both years with no year, beside per-year header boxes (PTO-144, open half). Auto-plan's line reads "Balanced: 7 breaks, 34 days off for 10 PTO days" in the same view: Auto-plan's own days, unlabeled (`d1440-light-15b`). Visual wording only; no change to what Auto-plan does |
| V6 | 19. "When a fix applies to half the page, finish it or record the half." | C1 (ink outline on `.ypills` only) and C15 (inner scroll caps lifted at 901px and up only) |
| V7 | 9. "Measure the box before adding space." | PTO Maxxer card at phone width: at 900px and below the chevrons widen to 38px (T349); six of them leave the centre 69px at 390px and 39px at 360px for text that needs 79px (`.when` is `nowrap`). All 28 cards clipped (`p390-light-09`). Observed vs intended only; the card's behavior is not in question |
| V8 | 15. "A disabled control is a blocked action." | View and Reset in PTO Requests are disabled at 40% opacity while the plan is empty (S1827, T744; `d1440-light-01`). Low weight: nothing to view. Listed for Lief's reading of the rule |
| V9 | 21. "Reuse the page's own vocabulary before inventing." | C5 (six entry heights), C7 (three Reset looks) |

## 5. Responsive, mobile, accessibility pre-scan

### Responsive and mobile (feeds PTO-114)

| # | Finding | Measured |
|---|---|---|
| R1 | 901 to 1320px (most laptops: 1280, 1366): the right pane drops under the calendar in the centre column. PTO Requests starts 4,251px down at 1100px, 5,058px at 1280px, 9,683px at 901px. Taking a card or clicking a day shows no result without scrolling past 24 months; the drawer exists only at 1321px and up (T564) | `m2` B and D rows; `l1100-light-09` |
| R2 | 901 to 1199px: the header is 173px of an 800px window (22%): year groups stack, tools wrap to two rows. 90px at 1280 and up | `l1100-light-09` |
| R3 | 900px and below: one column in the order header, calendar, PTO Requests, Day details, Inputs panels, PTO Maxxer, Events. No tabs (`#ltabs` hidden). PTO Maxxer starts 6,058px down at 768px and 9,128px at 390px; total page 7,087px and 10,157px. The page's main tool is the last thing reached | `t768-light-01-load-full` |
| R4 | Phone: PTO Maxxer and Employer Holidays lists scroll inside 520px and 460px boxes inside the page scroll (C15) | `p390-light-09` |
| R5 | Phone: card centre clipped on every card (V7) | `p390-light-09` |
| R6 | Phone: header 226px before the calendar: title, eight boxes, scenario row, then Reset and theme on a row of their own. The legend wraps to three uneven rows (60px) | `p390-dark-01` |
| R7 | Phone: a search result jumps to Day details and leaves the day off screen (selected cell 8,066px above); no route back to the list but scrolling | `p390-light-20b`, `m2` C rows |
| R8 | 768px: day cells are 45x54px (not square) while 54x54 at 900px and 43x43 at 390px; months two across at 768px | `m2` B rows |
| R9 | No horizontal overflow at any width tested (document width equals window width at 360 to 1440px). The PTO Summary window stacks correctly at 390px (`p390-light-13`) | - |

Related open rows, not duplicated: PTO-161 (search focus ring cut), PTO-168 (left scroll bar), PTO-033 (mobile speed), PTO-213 (long press).

### Accessibility pre-scan (input for PTO-023 in 0.9; not 0.8 work)

Contrast, computed from the tokens (WCAG ratio; text needs 4.5, non-text 3.0):

| Pair | Light | Dark |
|---|---|---|
| `--ink` on `--surface` / `--bg` | 17.35 / 15.75 | 14.29 / 15.69 |
| `--muted` on `--surface` / `--bg` | 6.02 / 5.47 | 6.74 / 7.40 |
| `--muted` on `--off` (day-off number) | **4.50** | 5.38 |
| `--muted` on `--pick` (10px sub-line of the selected plan tab) | 4.60 | 4.72 |
| `--focus` links on `--surface` | 6.46 | 7.05 |
| `--warn` on `--surface` | 6.57 | 6.11 |
| `--streak` on `--surface`; white on `--streak` (taken card) | 5.25 | 8.68 |
| `--c-legal` heading on the break band | 4.84 | 6.16 |
| `--legal-ink` on `--c-legal` | 5.70 | 8.47 |
| `#FF8A80` on the ink box (over balance) | 7.60 | **1.91** fail |
| Non-text: `--line` control border on `--surface` / `--bg` | **1.38 / 1.25** | **1.35 / 1.48** |
| Non-text: `--sel` selected-day outline on `--surface` | **2.59** | 8.85 |
| Non-text: `--entry-line` on `--entry` | **2.39** | 7.69 |
| Non-text: `--focus` ring on `--surface` / `--bg` | 6.46 / 5.86 | 7.05 / 7.74 |

- Text pairs pass in both themes except the dark over-balance figure. Unselected pills, entry boxes and day cells are bounded only by `--line` at 1.25 to 1.48:1 (fails 1.4.11), and the light selected-day outline is 2.59:1.
- Text below 12px: calendar 8, 8.5, 9, 9.5px (74 elements with a plan placed, held for PTO-023 by `patterns.md`); 10px labels in 23 places.
- Focus: a global 2px `--focus` ring (T38). Two deliberate removals: header entry (box shadow instead, T77) and chevron (`--edge` recolor, T341; visible in `d1440-dark-32`). Focus on a chevron also previews its days on the calendar.
- Keyboard: every control seen is a `button`, `input`, `summary` or `a`, except the 17 Day details rows that step an event (`li.step`, `cursor: pointer`, no `tabindex`, no role): mouse only. All 738 calendar days are tab stops with no arrow-key movement between them (unverified by real key presses; no day handler for arrow keys found in S), so the right pane is 738 Tabs past the left one. Tabs use roving `tabindex` correctly.
- Targets at 1440px: 1,192 controls; 59 under 24x24px (15 checkboxes at 18x13, remove marks at 18x17 to 22x19, pane handles 16x48, text buttons 17px high, Day details rows 21px high, links). At 390px 1,021 of 1,049 are under 44x44px; day cells are 43x43, pills 26px high.
- Structure: 1 `h1`; `h2` panels; calendar months `h3`; card titles `h3`; `aria-label` on 1,002 elements; `aria-pressed` on pills; status lines use `role="status"`. `lang` is absent (PTO-028).

## 6. The 23 open 0.8 rows

### Themes

| Theme | Rows |
|---|---|
| A. Year scope and header | PTO-204, PTO-187, PTO-144, PTO-188, PTO-113 |
| B. Calendar chrome and day marks | PTO-084, PTO-125, PTO-131, PTO-207, PTO-019, PTO-014 |
| C. Left pane structure | PTO-128, PTO-152, PTO-146 |
| D. Events tab | PTO-006, PTO-156, PTO-220 |
| E. PTO Maxxer card presentation | PTO-206, PTO-208, PTO-210, PTO-211, PTO-200 |
| F. Small screens | PTO-114 |

### Overlaps and conflicts

- **PTO-187 vs PTO-204.** Both replace the per-section year pills with one control. PTO-187 (chat 40) is a review with no place chosen; PTO-204 (chat 45) is his later, specific direction: the header's year titles. Propose merging PTO-187 into PTO-204, as PTO-202 was. His call.
- **PTO-144, PTO-188, PTO-204, PTO-113 all rebuild the header row.** PTO-204 turns `.myr` into pills; PTO-188 changes which boxes sit under them; PTO-144 (open half) needs per-year figures in PTO Requests, which PTO-204's year switch may answer by itself; PTO-113 owns the tools at the right of the same row. Four rows, one 90px strip: design once.
- **PTO-204 changes the question in PTO-211 and PTO-125.** With one year switched off, a year-crossing break has one heading to sit under, and the calendar has no year break to miss. Both still apply with both years on.
- **PTO-128 vs PTO-152.** Both redraw the panel title line: titles as pills with step numbers, and the section's configuration on the same line. One line cannot be designed twice. PTO-076 (no open/close mark) is the standing decision both touch.
- **PTO-131, PTO-207, PTO-019, PTO-014 share the day cell.** The stripe (bottom edge), the amber outline against the green dashed preview, the palette questions, and a heat fill that competes with the hatch, holiday and PTO fills. PTO-014 cannot be chosen before PTO-019 settles the colors.
- **PTO-006, PTO-156, PTO-220** are all the Events tab's lists; PTO-006 (one result per event, group by, tier cue) sets the row that PTO-220 fixes.
- **PTO-208 and PTO-210** both add an affordance to the card. PTO-210 is an evaluation Lief asked for; PTO-208 is a hover link to the right pane. Neither changes what a card holds.
- **PTO-200** is the only 0.8 row that changes what a card is (a card with no PTO day). It is his recorded direction, not a UI change; it should not ride in a UI batch.
- **PTO-114** is recorded as last ("so it polishes settled layouts"). R1 and R2 above are laptop widths, not mobile, and are not covered by it.

### Dependencies and proposed build order

The Order column in `backlog.tsv` (113, 144/200, 084, 128, 125, 131, 014/156, 006/114) was set before PTO-204 was recorded. This order differs from it in one respect: PTO-204 first among the header rows. A proposal; the order is his.

| Step | Rows | Kind | Reason |
|---|---|---|---|
| 1 | PTO-206, PTO-220, PTO-207, PTO-131 | Mechanical, one batch | Each is a single rule or string with a recorded target; none depends on a design choice |
| 2 | PTO-208 | Mechanical, one screenshot | Reuse the break card's current look (`.brk.cur`); no new pattern |
| 3 | PTO-204 with PTO-187 merged | Judgment | It removes three pill sets and fixes what a "year" control is; every later header and pane row builds on it |
| 4 | PTO-188, then PTO-144 | Judgment | The boxes under the new year pills, then PTO Requests' per-year figures; same strip, same mockup |
| 5 | PTO-113 | Judgment | The tools share the header row; their room is known only after step 4 |
| 6 | PTO-084 with PTO-125 | Judgment | Toolbar and year break are the calendar's own chrome; the year break depends on step 3 |
| 7 | PTO-128 with PTO-152 | Judgment | One title line, two requirements; shown as one rendered option set |
| 8 | PTO-146 | Mechanical after a pick | The Start on field's calendar mark (row 27) is the pattern to reuse |
| 9 | PTO-006, then PTO-156 | Judgment | The list row first, then the attribution list that uses it |
| 10 | PTO-211, PTO-210 | Judgment (report, then build on his word) | Card presentation; PTO-211 depends on step 3; PTO-210 is an evaluation |
| 11 | PTO-200 | Judgment, his direction | A card exception by his word; kept apart from the UI batches |
| 12 | PTO-019, then PTO-014 | Judgment | Palette before a new fill; PTO-014 waits on the 0.7 event rows (PTO-017, PTO-122, PTO-227) since it shades by event data |
| 13 | PTO-114 | Judgment, several rounds | Last by his decision; starts from section 5's list |

Mechanical: PTO-206, 220, 207, 131, 208, 146. Judgment: the other 17.

## 7. Proposed new backlog rows

Only findings no open row covers. Where a row exists it is cited instead: C7 to PTO-113; C3 and S1 to PTO-204; C11 to PTO-006; C6, C9, C12 and the stale docs to PTO-134; V5 (PTO Requests) to PTO-144; R3 to R8 to PTO-114; the keyboard, target and contrast items to PTO-023.

| # | Title | Area | Version | From |
|---|---|---|---|---|
| N1 | The page shifts up 8px when a control takes focus or a search result is clicked: the body margin is not reset | UX | 0.8 | V1 |
| N2 | Header: the over-balance figure is unreadable in the dark theme (1.9:1) | UX | 0.8 | V3 |
| N3 | Laptop widths (901 to 1320px): PTO Requests and Day details sit under the whole calendar; the header is 173px tall below 1200px | UX | 0.8 | R1, R2 |
| N4 | PTO Requests: the summary box changes height as the figures grow | UX | 0.8 | V2 |
| N5 | One date and range format across cards, PTO Requests and lists; a year on every date or on none | UX | 0.8 | C8 |
| N6 | Choice pills: one resting outline for every set (the ink outline of chat 41 reaches the year and strategy pills only) | UX | 0.8 | C1, C13, V6 |
| N7 | Text entries: two heights and one radius in place of six heights | UX | 0.8 | C5 |
| N8 | PTO Maxxer: the Auto-plan heading in the weight of the year headings | UX | 0.8 | C4 |
| N9 | Selection amber and the entry border are one color: give the entry border its own | UX | 0.8, with PTO-019 | V4 |
| N10 | Auto-plan's result line names its scope (the days Auto-plan placed, not the plan) | UX | 0.8 | V5 |
| N11 | Capitalization and empty-state wording pass: one case for titles, tabs and pills | UX | 0.8 | C10, C14 |
| N12 | Hover titles: decide which of the 1,078 carry information and give those a visible home | UX | 0.9, with PTO-023 | S8 |

N1, N2, N4, N7, N8, N11 are mechanical. N3, N5, N6, N9, N10, N12 need his decision.

## 8. Top 10

Most user-visible payoff for the least work, in order.

1. **N1** Reset the body margin: one CSS line stops the 8px page shift on every Tab and search click.
2. **N2** Dark over-balance figure: one color value; the red "-5" becomes readable in the theme Lief reviews in.
3. **Phone card clip** (V7, under PTO-114): cap the chevron width so the centre keeps its text; today every card on a phone is cut.
4. **N3** Laptop widths: bring PTO Requests and Day details back beside the calendar (the drawer already exists at 1321px and up).
5. **PTO-204** with PTO-187: one year control; removes six pills and most of the year-heading variety.
6. **N5** with PTO-206: one range format; removes "Jan 23 to Feb 15" beside "Jan 14, 2028 to Jan 17, 2028".
7. **N4** Fix the summary box at a set layout (two rows of two) so the break list stops jumping.
8. **Batch** PTO-206, 220, 207, 131, 208 and N8: six small rows in one mechanical round.
9. **C7** under PTO-113: name the four Resets by what they reset.
10. **N7** and **N6**: one entry height and one pill outline; the left pane reads as one system.
