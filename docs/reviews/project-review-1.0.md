# Project review before 1.0: code, UI/UX, competitors

Chat 75, 12/06/2026, at commit `e7a6467` (live page v0.8.71). Report only: nothing in `build/`, the backlog or the page
changed. Every experiment ran on a copy outside the clone, in headless Chrome (playwright), on the page as `build.sh`
assembles it. The generated sweep was not run. Proposals are Lief's to rule on; none is built.

Read in full: `build/page/script.js`, the body of `build/page/template.html`, `build/build.sh`, `build/scripts/assemble.py`,
`tools/publish-prep`, `tools/tests/run`, `tools/hooks/*`, `tools/mirror/*`, and the four earlier reviews in this folder.
`tools/pto` and the other build scripts were read as changed since the chat 56 code review (24 lines), not again in full.

Baseline: the build takes 1.0 s; engine 23, Auto-plan 19 and the 25 named page cases pass (23 s); `pto check` is consistent.

## Summary

| Part | High | Medium | Low | Notes |
|---|---|---|---|---|
| Code | 0 | 4 | 8 | No wrong-result defect found in the planner itself. The Mediums are data loss on Open, phone speed, and two print paths |
| Release | 0 | 1 | 0 | The order of PTO-122 (1.1) against the public page (1.0) |
| UI/UX | 0 | 6 | 10 | Three follow recorded decisions that have aged; they are reported, with the reversal offered |
| Competitors | - | - | - | Eight features seen elsewhere that are on no row; three appear to belong to the core |

Of the chat 56 code review's findings, the eleven re-read in the code or re-run here (CR-01, 03, 04, 05, 06, 08, 09, 10, 11,
16, 21) are fixed as recorded. The hook and `pto` findings (CR-07, 12 to 14) were not tested again.

## 1. Code review

### Findings

| id | Sev | Status | Where | What |
|---|---|---|---|---|
| C1 | Medium | Confirmed | `script.js` 2549-2560 | Open replaces all three plans at once: no confirm, no way back |
| C2 | Medium | Measured | `ptoChanged` 2304; `refreshYear` 1184 | Phone speed: 110 to 355 ms a day click under a phone-class CPU (the data for PTO-033) |
| C3 | Medium | Confirmed | `printPdf` 2034-2045 | The PDF fallback garbles every character outside Latin-1 |
| C4 | Medium | Unverified | Print handler 1997-2006 | The print-only class is removed 400 ms after `window.print()`; a browser whose print returns at once may print the whole page |
| C5 | Low | Confirmed | 2553 | A plans file whose `years` is not a list: an uncaught error, no message |
| C6 | Low | Confirmed | `renderSugs` 1460 | After 12/31/2028 the page reads "No bridges next to your holidays in 2027" and nothing says the calendar has ended |
| C7 | Low | Confirmed | `calFile` 2062 | .ics lines are folded at 74 characters, not 75 octets: 78 octets with a curly apostrophe |
| C8 | Low | Confirmed | `ascii` 2051 | The CSV files drop non-ASCII letters without a word ("Zoë's 日本 trip" becomes "Zoe's  trip") |
| C9 | Low | Confirmed | `build/scripts/build.py` | A bad date in a source table stops the build with a Python traceback that names neither file nor row (an extra cell is named) |
| C10 | Low | Confirmed | `script.js`, `template.html` | Dead code and stale comments (list below) |
| C11 | Low | Confirmed | `backlog.tsv` | PTO-041 (.ics export) is Open at 2.0; Export has written .ics since PTO-113 |
| C12 | Low | Confirmed | hosting, for PTO-029 | No Content-Security-Policy, though the page runs under the strictest one; no favicon, so every visit asks the host for `/favicon.ico` |

### Details

**C1. Open replaces three plans.** The handler empties the list, reads the file, draws the plan and writes storage. A valid
file with an empty `list` was opened over a Plan A of 10 PTO days: all three tabs read Empty, with "Opened empty-list.json."
(`exp/e3.js`). Reset and Copy to both ask for a second click; the comment at 2313 ("the only action that overwrites
another scenario is Copy to") is no longer true. The menu tooltip does say "they replace the three plans here", and PTO-113
built it so. Smallest change: when any plan holds data, the Compare window's line asks for a Confirm before the file is
taken; or the three plans as they stood are kept in memory for one Undo.

**C2. Phone speed.** One page, three CPU settings (`exp/e5.js`; Chrome's throttle, 390px):

| | To interactive | A day click | Auto-plan | Both years on |
|---|---|---|---|---|
| Desktop | 0.35 s | 33-36 ms | 74 ms | 67 ms |
| 4x slower (a mid phone) | 1.6 s | 110-170 ms | 256 ms | 316 ms |
| 6x slower (a low phone) | 2.2 s | 255-355 ms | 533 ms | 446 ms |

Every change runs `ptoChanged`, which repaints all 735 day cells, the cards, the lists and the figures. 100 ms is the usual
ceiling for a tap to feel immediate. Weight: 1.56 MB, 610 KB gzipped (the base64 typefaces do not compress). Served as
files of the same host, the typefaces and jsPDF leave the page at 879 KB, 255 KB gzipped; the browser loaded 7 of the 18
faces for the opening page and an Auto-plan, and the nine latin-ext faces (141 KB) serve one event name (Jāņi) and
whatever a user types in those letters. "The page loads nothing from anyone else" stays
true either way. No change is proposed to what the cards or Auto-plan do.

**C3. PDF fallback.** A reminder named `Zoë's 日本 trip – Jāņi` on a PTO day prints as `Zoë's eåg, trip – JFi`
(`exp/e4.js`, read back with pdftotext). jsPDF's built-in Helvetica holds Latin-1 only. It is reached only where the print
dialog does not open (the Claude viewer); on ptomaxxer.com the dialog prints the page's own text. Smallest fix: pass each
line through a Latin-1 form of `ascii` before `doc.text`.

**C4. Print timing.** The handler adds `printreq`, calls `window.print()`, waits 400 ms and removes the class. Desktop
Chrome holds the script until the dialog closes, so the class outlasts the print. iOS Safari is believed to return at
once, which would leave the dialog previewing the whole page. Not testable here. Smallest fix: remove the class on
`afterprint`. It belongs on PTO-301's device list with Save and Open, and so does a .ics download on iOS Safari.

**C6. After the window.** With the clock at 01/03/2029 the page loads without error, every day is view only, and both
Maxxer lists show the empty-setting sentence. The rollover rows (PTO-253 to 260) are at 2.0 and the 2029 pill reads "not
available yet"; the date that matters is when people begin to plan 2029, about October 2027.

**C10. Hygiene.** `autoBreak` (1663) is never called. `autoPlan` still builds its result sentence (1777-1782) and
`renderAuto` blanks it (1823, PTO-319). `holKind` (72) returns a constant. `modeLabel` (1040) ignores its argument.
`renderStart` writes `#st-note` and hides it on every call (2242). Line 1198 ends in a comment that holds live-looking code
(`if (streakFirst.has(i)) cls.push("first")`). `#au-msg` has CSS and no element. The comment at 2313 (C1).

**C12. Hosting.** The built page was served with `default-src 'none'; script-src 'unsafe-inline'; style-src
'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors
'none'`: typefaces, Auto-plan, the PDF library and a .ics download all worked, no console error (`exp/e8.js`). On
Cloudflare that header turns "nothing is sent anywhere" from a statement into something the browser enforces.

### Checked, no finding

- No request leaves the page at load at 1100, 1440 and 1920px, light and dark, or through Auto-plan, the three tabs, the
  menu, Print, Compare, Export and the Legend. No console error in any of them.
- A plans file carrying script in a plan name, a reminder name, a break name, a pre-approved title and the state code:
  nothing ran, no element was created.
- No duplicate id. `</script` cannot close the data block or the jsPDF block (`assemble.py`).
- A bad date and an extra cell in `added.tsv` both stop the build before `events.tsv` is written back.
- With the clock at 06/15/2027: no error; Auto-plan places only from 06/17 on.
- `STATE.md` item 6 records one sweep result that was not traced (I7, chevrons on 2-2-3). It stands as recorded.

## 2. Release order

**R1 (Medium). PTO-122 is at 1.1; the page goes public at 1.0.** Three things in the record meet here.

1. `decisions/PTO-122.md` (chat 71) carries PTO-026's note: "a legal gate on any public repo", so the row "stands before the
   repository is made public". Chat 73 moved the row to 1.1 for its cost in agent runs.
2. The About window links `github.com/aiscifi/PTO_Maxxer` and its `LICENSE`. The repository is private, so on the public
   page both links fail for a visitor, unless the repository is opened at 1.0, which is what the note gates.
3. `docs/data-sources/reuse-assessment.md`: share-alike "applies now" to the date-holidays rows in the page (exposure 4;
   its open question 2 answers with a license for the data file apart from the MIT code), and the attribution list by
   source is the third of its three conditions. About does credit date-holidays and names its license; it calls the whole
   tool MIT, and the list is not on the page.

This is not legal advice. Offered: his ruling on whether the repository opens at 1.0; if it does not, the two About links
wait; and the data-license sentence, with the attribution list for the sources already attested in `origin.tsv`, comes
into 1.0 while the remaining provenance runs stay at 1.1.

## 3. UI/UX review

Screens: 1100, 1440 and 1920px light, 1440 dark, 390px phone (four panes and Print), each empty and with a Balanced plan;
axe-core 4.x (WCAG 2.1 A and AA) in 18 states. PTO-023's A5, A7 and A13 to A15 are open at 2.0 and are not repeated.

| id | Sev | Status | What |
|---|---|---|---|
| U1 | Medium | Confirmed | One plan, two totals: PTO Days and Print read "34 days off"; the plan's tab in Compare reads "32 off" |
| U2 | Medium | Confirmed; follows PTO-306 | No mark for today. On 06/15/2027 the page opens on January 2027 with Jan 1 selected |
| U3 | Medium | Confirmed; follows PTO-095 | Paydays are drawn on the calendar (48 cells, "10 left") with accrual off and no pay cycle picked |
| U4 | Medium | Measured | Text on a break's band is under 4.5:1: 3.75 to 4.3 light, 4.04 dark |
| U5 | Medium | Seen | No stated first step (PTO-056, PTO-299 at 2.0); every competitor read opens on a result or three steps |
| U6 | Medium | Confirmed | App icon and share image: none of favicon, apple-touch-icon, manifest, theme-color, og:image |
| U7 | Low | Measured | Payday cells show "9 left" and are named "9 days left"; the plan tabs likewise (label in name, 2.5.3) |
| U8 | Low | Seen | The years are chosen in Config, Advanced, Calendar View (closed at load): three opens to plan 2028 |
| U9 | Low | Seen | One name per thing (list below) |
| U10 | Low | Confirmed | `patterns.md` divergences 1, 5, 6 and 7 stand; 2 and 3 in part |
| U11 | Low | Confirmed; follows PTO-300 | Compare opens a window titled Compare whose own Compare button is greyed |
| U12 | Low | Counted | 929 `title` attributes carry text a touch user never sees (1,078 at chat 56; PTO-239) |
| U13 | Low | Counted | Phone: 22 controls under 24px (fold dividers 16px high, holiday checkboxes 18 by 13); 241 of 631 under 44px |
| U14 | Low | Seen | 1100px: one month a row, about a month and a half a screen; no view of the whole year (F3) |
| U15 | Low | Seen | Three Resets on the PTO Maxxer tab: PTO Days and Auto Maxxer act at once, PTO Maxxer asks for Confirm |
| U16 | Low | Seen | The Legend button rides over the lower-right day cells (PTO-324, his pick) |

**U1.** The Balanced plan's last break runs 12/24/2027 to 01/02/2028. The summary counts a break whole when it holds a PTO
day of the year shown (34); the tab counts each day in its own year (PTO-204: 32 in 2027, 2 in 2028). Each rule is
recorded; together they show two figures for one plan, one click apart. Offered: the tab reads the summary's figure.

**U2.** PTO-306 was ruled while today stood before the window. From 01/01/2027 a returning user lands on greyed past
months each visit and must find the present by scrolling: today's cell carries no class of its own (`day pay` on
06/15/2027). Offered: today marked (it needs a pattern: none fits), and the page opening on today's month while today is
in the year shown; 01/01 otherwise, as now.

**U3.** PTO-095 (v0.4.u) shows paydays while Granted. Since PTO-314 no pay cycle reads picked at load, so the calendar
shows semi-monthly paydays that no control on the page claims, and "10 left" repeats the Remaining figure 24 times a
year. Offered: paydays drawn only while a pay cycle is picked.

**U4.** `.runh > span` #5a6377 on #c9dfd5 4.3; its green "4 days off" 3.75; a card heading on the band 4.07; dark 4.04.

**U5.** Auto Maxxer already gives a whole plan in one click; nothing on the page says so. The smallest piece of PTO-056:
the PTO Days empty box names it ("Pick a strategy in Auto Maxxer, or pick workdays on the calendar").

**U6.** What each needs: a 32px and an SVG favicon; a 180px apple-touch-icon; 192 and 512px for PTO-034; a 1200 by 630
share image, after which `twitter:card` becomes `summary_large_image` (PTO-028). The drawing is his to pick; two or
three rendered options would be the next step.

**U9. Names.** The same thing under more than one name, as the page stands:

| Thing | Names on the page |
|---|---|
| The second event state | "On Planner" (row title, Day details), "Maxxer" (the row's chip), "the planner" (a card's x) |
| The third event state | "On Calendar", "Cal" |
| PTO days in the plan | "Selected" (PTO Days), "PTO days" (summary), "used in this plan" (Request Details), "10 PTO" (plan tab) |
| What is left | "Remaining" (PTO Days), "left" (calendar chip, card tips), "remaining" (Request Details) |
| PTO Maxxer | the product, a tab, and a panel inside that tab |
| The request texts | reached by "Print"; the window holds Copy as well, and has no title |

## 4. Competitive review

Read on 12/06/2026: Vacation Tracker's planner (https://vacationtracker.io/tools/pto-planner/), TimeTrex's USA PTO
Maximizer (https://www.timetrex.com/?p=73647), the PTO Optimizer at pto-planner-9ek.pages.dev, and the store or launch
pages of Leave Hacker, HolidayStack, Vacation Maximizer, Long Weekends and WannDay. Pages were read, not used: a feature
is listed as its own page describes it.

### On no row, and they appear to belong

| id | Feature | Seen at | Why it belongs | Suggested |
|---|---|---|---|---|
| F1 | Blackout dates: ranges where PTO may not be taken; Auto-plan and the chevrons stay out, a hand pick is flagged | TimeTrex; Calamari's guide names blackout periods as a common rule | Core: a plan HR will refuse is not a plan. The page has days that cost no PTO and days already approved, and nothing for days that cannot be had | 1.x |
| F2 | A PTO year that does not start in January (fiscal year, hire anniversary) | Leave Hacker ("leave years that start in any month") | Core: the balance resets on that date. Specific Date starts a plan mid-year once; it does not move the reset | 2.0, with PTO-038 |
| F3 | The whole year on one screen: twelve small months showing the breaks | Vacation Tracker, the pages.dev optimizer, TimeTrex | The answer to "where did my days go" at a glance; also the base of PTO-047 and PTO-150 | 2.0 |
| F4 | Check a trip: type a first and last day, read its PTO cost and days off, take it | TimeTrex | The reverse question the cards do not answer: "I want these dates" | 2.0, with PTO-212 |
| F5 | A second person's plan shown under one's own (a plans file opened as an overlay) | Leave Hacker (group planning), HolidayStack (share with a partner) | Fits Save As and Open as built; nothing leaves the browser | 2.0, with PTO-036 |
| F6 | School breaks as ranges to plan toward | Leave Hacker, Vacation Maximizer | For parents the target is the school break, not the holiday | 2.0, with PTO-039 |
| F7 | .ics: each PTO day as its own event, beside the break events | TimeTrex | A work calendar wants the PTO days; the break event marks weekends and holidays out of office too | 1.x, small |
| F8 | A longer horizon | TimeTrex 2026 to 2035; Long Weekends to 2030 | Covered in part by PTO-042 and PTO-253; the weight is competitive: see C6 | with PTO-253 |

### Seen, and already on a row

Country and region (PTO-037, 046, 123, 160); share link (036); share image (047); hours and half days (050); languages
(049); a guided start (056, 299); installable app (034); a printed plan with the calendar (150); two plans side by
side (040).

### Seen, and already rejected

Busy-week shading (X04); reminders to submit the request ahead (X08); a CSV of the request (X02); an accrual cap (PTO-133).

### Seen, not recommended

A cap on PTO days a break and a minimum break length (TimeTrex): the four strategies cover the intent, and Auto-plan is
final. Social share buttons: they load other sites' code. A payout calculator and trip prices: outside what the tool is.

### What the page has that none of those read has

Employer schedules with the Federal Reserve and OPM Saturday rules and each state's office closings; accrual by payday with
days ahead of accrual flagged (TimeTrex's page says accrual and rotating rosters are not supported); two years with
carryover; three plans kept and saved to a file; the chevron cards; reminders that anchor a break; the event catalog; the
HR request beside the planner's own details.

## Proposed backlog rows

| Area | Version | Title | From |
|---|---|---|---|
| Planner | 1.0 | Open asks for a Confirm before it replaces plans that hold data, and refuses a file whose years is not a list | C1, C5 |
| Export | 1.0 | Print and the PDF fallback: the print class leaves on afterprint; the PDF's lines in Latin-1; with PTO-301's device test | C3, C4 |
| Release | 1.0 | Host headers: the Content-Security-Policy tested in chat 75; typefaces and jsPDF as files of the same host (with PTO-029, PTO-033) | C2, C12 |
| Release | 1.0 | About: the repository links (public at 1.0 or not), the data's license apart from the code's, the attribution list by source (from PTO-122) | R1 |
| Release | 1.0 | App icon and share image: rendered options, then favicon, apple-touch-icon, og:image | U6 |
| UX | 1.0 | Today on the calendar: a mark, and the page opens on today's month while today is in the year shown | U2 |
| UX | 1.0 | Paydays drawn only while a pay cycle is picked | U3 |
| UX | 1.0 | The plan tab's days off match the summary's; band text to 4.5:1; payday cells named as they read | U1, U4, U7 |
| UX | 1.0 | The PTO Days empty box names Auto Maxxer as the first step | U5 |
| UX | 1.1 | One name per thing: the event states, the PTO-day figures, Remaining and left | U9 |
| Maintenance | 1.1 | Hygiene: dead Auto-plan sentence, autoBreak, holKind, st-note, the folded .ics line; PTO-041 closed as built | C7, C10, C11 |
| Planner | 1.x | Blackout dates | F1 |
| Export | 1.x | .ics: PTO days as their own events | F7 |
| Planner | 2.0 | A PTO year that starts in another month | F2 |
| Calendar | 2.0 | The whole year on one screen | F3, U14 |
| Planner | 2.0 | Check a trip: a typed range, its cost, one click to take it | F4 |
| Planner | 2.0 | A second person's plan as an overlay | F5 |
| Planner | 2.0 | School breaks as ranges to plan toward | F6 |

## What was not done

- No real phone, no Safari or Firefox, no screen reader. C4 rests on that gap.
- The competitor pages were read through a fetch, not operated; a feature behind a click may be missing from the lists.
- `patterns.md` divergences were checked in the CSS, not re-measured on screen.
- The experiment scripts (`h.js`, `e1.js` to `e9.js`, `s1.js` to `s3.js`) and screenshots were in the session's scratch
  folder and are not kept.
