# External review and proposed 0.8 order

Chat 58, 11/30/2026, against v0.8.a. A proposal: nothing here is built or ordered until Lief says so. It adds an outside
view to `ui-review-0.8.md` (chat 56), which measured the page against its own rules. Six screenshots were taken (1440 light
and dark, 1100, 390, Inputs, Events); five web searches. Not done: a real phone, real users, a paid research library
(Baymard's findings sit behind a subscription), or a visit to each competitor's live page.

## 1. What outside practice says about this page

The page appears to be a strong expert tool with no beginner's entrance. The six points below are in order of expected payoff.

**E1. No stated first step.** The page opens on 28 chevron cards, eight header figures, three plans and a legend. The one
sentence that says what to do is in the right pane's empty box. Vacation Tracker's planner, the closest live competitor,
states three steps: place, number of days, get the plan (https://vacationtracker.io/tools/pto-planner/). Holiday Optimizer
asks the same three things. PTO Maxxer already holds the equivalent (Days, Auto-plan), but as the second block of the second
tab. Outside practice for an empty first screen is one primary next action, with a sample to explore where starting from
nothing is hard (https://kompassify.com/blog/empty-states-guide). Proposal: the empty state of PTO Requests carries the action
itself ("You have 10 days. Auto-plan them" beside "or pick days on the calendar"), and the three plan tabs stop reading
"Empty" three times. This moves where Auto-plan is offered; it changes nothing Auto-plan does. Rows: PTO-128, PTO-056 (0.9).

**E2. Too much is on screen before it is needed.** Nielsen Norman Group's rule for a feature-rich application is to open
with the few options most people need and put the rest one step away (https://www.nngroup.com/articles/progressive-disclosure/).
The left pane already does this (five folded panels). The header does not: Carry, Plan B, Plan C, Copy to and Reset are all
present before a first day is picked. Proposal: Days and Carryover are typed in PTO Inputs only and the header shows results
(Used, Left); Plan B, Plan C and Copy to appear once Plan A holds a day, or sit behind one "Compare plans" control. Rows:
PTO-204, PTO-188, PTO-144, PTO-113 (one mockup).

**E3. The result is not always in view.** Booking calendars (flights, lodging) keep the running total and the main action
fixed on screen while the dates scroll. Here the total is in view only at 1321px and wider. On a laptop it is 4,000 to
9,000px down; on a phone it is below 24 months. Proposal: at laptop widths the right pane stays beside the calendar
(PTO-230); on a phone a fixed bottom bar reads "5 PTO · 10 off · View" (PTO-114). This appears to be the largest single
gain for a first-time user after E1.

**E4. Finding a month.** Two years is 24 month grids in one scroll. HEY and BusyCal each ship a whole-year view for planning,
BusyCal with a banner mode and a heat mode (https://world.hey.com/michelleharjani/building-hey-calendar-s-year-view-2e08d77d,
https://www.busymac.com/docs/busycal/70590-year-view/). Proposal: a fixed month rail in the calendar toolbar (J F M ... D,
2027 | 2028) that jumps to a month and marks the months holding PTO. It answers PTO-125 (the year break), gives PTO-084 its
purpose, and is a cheaper first form of PTO-014 (density) than shading 738 cells.

**E5. A range should read as one shape.** Every booking calendar draws a chosen range as one continuous band with closed
ends. Days off here are separate cells joined by a green underline that breaks at each cell gap. PTO-131 is the same
finding; outside practice supports building it early.

**E6. Marks without words.** The legend names eight fills. The day icons (about 40 kinds), the six chevrons of a card and
the "3d" chip are explained only by hover titles, which a phone cannot show. The chevron card has no precedent on other
sites; that is its character, and the card functions are final, so the proposal is not a redesign: one line of help under
the PTO Maxxer title ("Each arrow adds days to the break") and a "What the marks mean" fold under the legend. Rows: PTO-239 (0.9).

**On templates and design systems.** Adopting a template (a calendar kit, a dashboard theme) is not recommended. The page's
tokens, mono pills, ink boxes and hatch are coherent and distinct, and chat 56 found token discipline good. What the
published systems would add is not a look but floors: 44px touch targets, 3:1 contrast on control borders (now 1.25 to
1.48:1), one filled primary button per view, one case rule. Those are already rows (PTO-023, 233, 234, 238). The gap to a
professional page appears to be structure and entrance (E1 to E3), not finish.

## 2. Proposed order for the 39 open 0.8 rows

| Step | Rows | Kind | Why here |
|---|---|---|---|
| 1 | PTO-228, 229, 235, 206, 220, 231, 207, 245, 249, 131, 208, 234 | Mechanical, one publish | A rule or a string each; no decision needed |
| 2 | PTO-255 | Planner fix on his chat 56 ruling | A wrong reading on two real dates; not UI |
| 3 | PTO-238, 232, 233, 236, 237, 256, 146, 211 | One answer each, then mechanical | Questions in section 3 |
| 4 | PTO-204, 188, 144, 113 | Judgment, one mockup | One header strip; E2 |
| 5 | PTO-230 | Judgment | Needs the header's new height; E3 |
| 6 | PTO-084, 125 | Judgment, one mockup | Calendar toolbar and month rail; E4 |
| 7 | PTO-128, 152 | Judgment, one mockup | Left pane and first step; E1 |
| 8 | PTO-006, 156, 261 | Judgment | Events tab rows, then sources and origin |
| 9 | PTO-210, 200 | His direction | Cards; kept out of UI batches |
| 10 | PTO-019, 014 | Judgment | Palette, then density (may be met by step 6) |
| 11 | PTO-114 | Several rounds | Mobile, on settled layouts; bottom bar from E3 |
| 12 | PTO-122 | His word, chat 58 | Toward the end of 0.8 |

## 3. Answers needed for step 3 (a recommendation each)

1. PTO-238: Title Case for tabs, panel titles and pills; sentence case with a period for sentences.
2. PTO-232: `Jan 23 – Feb 15`; no year on a date under a year heading, a year on every date elsewhere.
3. PTO-233: the ink outline on every pill set (finish chat 41's change).
4. PTO-236: the entry border takes a darker amber of its own; selection keeps `--sel`.
5. PTO-237: "Auto-plan placed: 7 breaks, 34 days off for 10 PTO days".
6. PTO-256: the card takes the holiday's name ("New Year's Break"), never the lead-in day's.
7. PTO-146: reuse the Start on field's calendar mark.
8. PTO-211: one box, under the year the break starts in.
