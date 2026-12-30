# PTO rules: event states, Maxxer Days and cards (PTO-172, PTO-195)

The single source for how PTO days, PTO Maxxer cards, events, reminders and Auto-plan act on one another, as the live page behaves.
**It is the Maxxer Day model: every anchor has a card, cards never merge, and the cards of one break sit in a box.** This file holds the current rules
only. Who decided each rule, when, and what it replaced is in `decisions/PTO-195.md`.

The page is tested against this file by `tools/tests/page.js`. The test takes its expected results from the cases in section 8 as
written here, never from what the page does. Where the page and this file disagree, this file wins or is corrected in the same commit.

Section 0 holds the event states. Sections 1 to 7 are the rules. Section 8 is the cases, click by click. Section 9 lists the
readings Claude took where the decisions were silent.

## 0. Event states (built and approved, chats 37 to 41)

A tier is the state of an event for this user. There are four. An icon and the solemn mark are attributes of the event, not of
its tier. Numbers are the values in `events.tsv`, `curation.tsv` and the page (`T_MAJOR` 2, `T_ON` 3, `T_OFF` 4).

| Behavior | 1 Official | 2 Major | 3 On calendar | 4 Off |
|---|---|---|---|---|
| How an event gets it | A US holiday: in Employer Holidays (PTO Inputs set, or a row switched on). Any event: the user steps it there (PTO-190) | Loads so (six events), or the user clicks it or its subcategory; a federal holiday outside the Employer Holidays set | Loads so (the Popular Calendar Days), or the user clicks it | The default for every other event |
| User can set it by click | Yes, on the event, never by a row pill and not in Observance months (PTO-190) | Yes, on the event, except in Observance months (Seasons and Sky allowed since v0.7.43) | Yes | Yes |
| Calendar: day-off shading | Yes | No | No | No |
| Calendar: name and icon in the cell | Yes | Yes | Yes | No |
| Counts as a day off (streaks, balance, engine) | Yes | No | No | No |
| Days in your selection | Listed, bold | Listed, bold | Listed, regular | Not listed |
| Day details | Main list, "Holiday" | Main list, "Planner" where PTO is used on it, else "Important" (PTO-633) | Main list, "Calendar" | Under "Not on calendar", "Off" |
| Show on calendar event row look | Bold, outlined (no underline, v0.7.w: it read as a link) | Bold | Regular | Faint, hollow swatch |
| PTO Maxxer card | In the card of its block of days off | On a regular day off: in the card of its block of days off. On a workday: always; active while the day is PTO, at rest while it is not (section 2, D4) | None | None |
| Names a card and a break | Yes, first | Yes, after Official | No | No |
| Auto-plan | Builds on its card | Builds on its card while the card is active | Not used | Not used |
| Search | Found | Found | Found | Found |
| Saved with a plan | Employer Holidays rows; an event's click | The user's clicks | The user's clicks | The user's clicks |
| Reset | Inputs tab | The row pill's Default step returns it to its default | Same | Same |

Rules that sit beside the table:

1. **Names (Lief, chat 45, v0.7.51 and v0.7.54).** A run's names are its holidays first (an Employer Holiday or an event at
   Official), then its Maxxer cards: a reminder, an On Planner event, and a run of Hand days, whose name is its month; each in date
   order and once. One name: that name. Two: both ("New Year's + Birthday", "New Year's + January"). Three or more: the month.
   See D8.
2. **Clicks (PTO-177, chat 38).** Only an event holds a state. It steps Off, On calendar, Major, Official, Off (Off, On calendar, Off in Observance months: no card, no Official; Lief, chat 41) from any list in Show on calendar and from Day details; in Day details a click anywhere on its row steps it, the state pill included; a new-tab mark in a column of its own right of the pill, where it has an outside page (links.tsv, else the page that attests it), opens that page and does not step (PTO-381, v1.1.m; was PTO-261 option 1, the pill alone, v1.0.f). In a list (the Event Catalog) an event row is a Day details row: a click anywhere on it steps
   it and brings the calendar to its day, Day details is not opened and the list does not move; the state pill and the new-tab mark as in
   Day details; on a holiday's day (the row's own) Off, Calendar, Off (PTO-382, v1.1.o; was the first click marks the row, v0.7.w). An open row carries one pill that reads the row's state, Default, All, None or Custom, and a click steps to the next (v0.7.33). A change by hand under a row makes it Custom; stepping away keeps those selections for the session and the Custom step restores them. The Current List row (was Events Shown) shows its pill open or closed (v0.7.35).
   All puts what is Off on the calendar and leaves Major alone; None takes everything off. A category or subcategory row only opens and closes; it reads
   regular while anything under it is on and faint when nothing is. While open it carries the state pill, whose Default step returns what it holds to
   its defaults. A plan saved with a subcategory state is read into event states.
3. **US Holidays (two-way since v0.7.28, Lief, chat 38).** A federal holiday steps Official (on in Employer Holidays: a day
   off), Off (unlabeled, a workday), On Calendar (labeled, a workday, no card; `US_CAL`, v0.7.42), On Planner (labeled, a workday, its PTO day requested), Official. Events and Inputs show the same thing: a step,
   None or Default in Events changes Employer Holidays and so the PTO Maxxer cards; a tick in Inputs changes the row in
   Events. Default returns Employer Holidays to the set last made in Inputs (v0.7.32); the US Holidays and Current List rows have no All. An observed alternate follows its holiday. The day before the
   window is label only.

**Words on the page (PTO-376, Lief, chat 80).** Day details, the marked row and the list hover text name the four states Holiday
(Official), Important (Major with no PTO on it, since v2.2.f, PTO-633: it names the break it is in), Planner (Major with PTO on it; "Planner" again since v2.2.g, Lief, 12/30/2026; "PTO" from v2.1.37, PTO-594; "Planner" from v2.0.55, PTO-479; "Maxxer" before), Calendar (On calendar) and Off. The record and the code keep "Official" and "Major".

**Day details holds its order (PTO-376, Lief, chat 80).** The order of a day's rows and which of them sit under "Not on calendar" (a
rule above it) are taken when the day opens; a step changes a row's pill and nothing moves (ux-invariants 4). They are taken again the
next time a day opens.

**A holiday's day (PTO-376, Lief, chat 80).** On a day that is already a holiday (a US holiday that is on, or another event at
Official), an event steps Off, Calendar, Off, in Day details and in a list: none steps to Planner or Holiday. An event already at Planner
or Holiday there keeps it until stepped, and its next step is Off. US holidays step as rule 3 says.

**Official for any event (PTO-190; Lief, chat 40; built v0.7.42).** An event stepped to Official is an employer's paid day off: its
day is a day off (shaded as a holiday, no PTO, counted in streaks and by the engine), it anchors a PTO Maxxer card and names a break
with the holidays, and it is listed in Employer Holidays on the Inputs tab in date order. Only the first day of each run of its dates
is the day off (`OFFEV`); Blackout covers more. Unticking its row in Employer Holidays steps it down to On Planner with no PTO and the row goes. No row pill sets Official: All leaves it alone, None takes it off, Default
returns the event to how it loads. PTO placed by hand on the day comes back when the event leaves Official (`OFFKEPT`, session memory).

**A state's days off (PTO-185, PTO-221, PTO-418; PTO-444, Lief, chat 93, v2.0.36).** Company Holidays takes one state, none by default. **Picking it adds the state's own days, ticked, to whatever Company Holidays
holds and unticks nothing**: the package stays picked, and a federal holiday the state's offices stay open on keeps its tick (the list's preview says so). Its own days are those the preview lists: the holiday rows
that only the state gives (Day after Thanksgiving in Nevada) and its other added days; no federal holiday is among them. The source is the closings of the state's own offices (`state_closings.tsv`, read from
InCorp's state closings page): only what the state recognizes statewide as a full day. A ticked state day is a day off on that date only (`STD`, by day); it is in `OFFEV`, so everything above about an
Official event's day holds for it, and the event on it, where there is one, reads Official. Stepping that event in Events or Day details, or None on its row, lets the state's ticks on it go. Choosing
another package, or turning one off, keeps the state's days as they are ticked. The field's x, or another state, takes out only what the state ticked; a day the package holds too stays. The state and its
ticked days are saved with the plan; a plan saved before v2.0.36 keeps the ticks it has. Case S1 pins this on four states and four packages. **A year's holidays label says On, in green,** (Custom until v2.0.53, Default otherwise; PTO-471) (PTO-448, Lief, chat 93) where its days are not those of a package: a holiday ticked or unticked by hand, or an event made a holiday in Events. The state's own days, ticked or not, leave it Default, and no package at all is Default too (case S3). (A state's whole schedule took the package's place until v2.0.35.)

How a step to or from On Planner moves PTO days is in section 6 (E1 to E8).

**On Planner without its PTO day (Lief, chat 44).** An event that is On Planner on a workday, with no PTO on that day, is in the state between On Calendar and On Planner: its PTO Maxxer card exists at rest, no PTO is reserved, and Day details and the Events lists read Important (On Calendar until v2.2.e; PTO-633). The Planner does not list that card (A11). It is the same construct as a reminder with no PTO. The record and the code keep such an event at Major.

## 1. What a day is

Every day in the window is exactly one of these. Kinds 1 to 6 are "days off".

| # | Kind | Set by | Uses PTO balance |
|---|---|---|---|
| 1 | Schedule day off | Your Schedule | No |
| 2 | Holiday | A US holiday that is on in Employer Holidays | No |
| 3 | Official event day | An event stepped to Official (first day of each run) | No |
| 4 | Leave/Shutdown | Blackout, a row set to Off Work | No |
| 5 | Pre-approved | Only from a plan saved before v2.2.e, when a Blackout row had a PTO pill | Yes |
| 6 | PTO day | A Maxxer Day or a chevron day (section 2) | Yes |
| 7 | Workday | None of the above | - |
| 8 | Workday, no PTO | Blackout, a row set to At Work | No PTO can go there |

Past days and days before the starting date are outside every rule: nothing is placed on them. **The calendar, the Timeline and Year begin today, or on the starting date where that is later, and no field takes a date before it** (PTO-460, Lief, chat 95); the Range in the header says which years follow, this year and the next two at most. A range that holds this year begins today. PTO taken earlier in the year still counts in PTO Balance, except before the day Prorate PTO starts from (section 7c). A PTO day that has passed stays in the plan
and in Selected: a click, a break's x and Reset leave it; the HR request lists today and later only; a PTO Maxxer card whose
break is wholly past is not listed (PTO-241, Lief, chat 57).

## 2. Maxxer Days, breaks, cards and the box

| # | Rule |
|---|---|
| D1 | **A PTO day is a Maxxer Day or a chevron day.** A Maxxer Day is a PTO day that is a Reminder day (it carries a reminder), an Event day (it carries an event that is On Planner), or a Hand day (clicked on the calendar, or placed by Auto-plan as a long weekend). A chevron day is a workday a chevron bought. |
| D2 | **PTO on a reminder's or an On Planner event's workday is that Maxxer Day however it got there** (M8): a calendar click, the reminder's PTO button, a step in Day details or Events, a chevron of any card, Auto-plan. |
| D3 | **A break is a run of days off in a row. Every anchor in it has its own card** (Lief, chat 45). An **anchor** is: a block of regular days off that holds a holiday, an Official day, a short Leave/Shutdown or Pre-approved run, or a reminder or On Planner event on a regular day off (one card for the block); a Reminder day; an Event day; a run of Hand days with only plain days off between them. A chevron day is no anchor. A break with no anchor has no card. No card inside a long Leave/Shutdown. |
| D4 | **A card at rest** has no PTO reserved. There are three kinds, each its own card: a reminder on a workday with no PTO, an On Planner event on a workday with no PTO (section 0), and **a day given back in its card's strip** (A3; a Hand card released by its own centre until v2.1.55; PTO-623, Lief, chat 117; none from v0.7.54 to v2.1.52). The last is saved with the plan and goes when a day of it is PTO again (it is active then, with the days that are), by Remove (A8), by a Reset (K7; Auto Maxxer's Reset for the cards it placed), or when none of its days is a free workday any more; a day of it that takes a reminder or an On Planner event is that card's. A card at rest marks nothing on the calendar, has no PTO request, is not a stop to any chevron, and is not used by Auto-plan. |
| D5 | **PTO landing on the day of a card at rest makes that card active** (D2). |
| D6 | **A chevron day belongs to one card, and keeps the side it was bought from** (chat 47, R18): a forward chevron's day belongs to the card before it, a back chevron's to the card after it. A chevron day that an unbroken run of its card's days no longer reaches, or whose card is gone or at rest, becomes a Hand day (M7), so it has a card. |
| D7 | **Cards never merge** (Lief, chat 47; this replaces the mirrors of chat 45). A card holds its own days and no other: its anchor's days and its chevron days. A chevron that reaches another card stops beside it (C4) and takes nothing from it. Hand days become one card only by standing next to each other on the calendar (D3, R16). Every PTO day belongs to exactly one card, so every card on the calendar has its one card in the pane. |
| D8 | **Names.** A card is always named for its own anchor: the holiday, the reminder, the event, or for Hand days the month of the first one (January Break). A card at rest adds its date. A break with more than one card has one title, on its box (D10), in My Plan and in the calendar files, named again whenever the break changes (R15): a holiday is primary, so it comes first. A name the user typed in PTO Requests (until v0.8.49, PTO-113) stays. A Blackout break with a name of its own keeps it as written (Spring Break), alone or after one other name; no month stands beside it, and with three names or more it stands alone (PTO-629, v2.1.63, the coordinator's call, Lief's to reverse). |
| D9 | The cards are worked out from the calendar after every change. One thing is kept and saved: the side each chevron day was bought from (D6). |
| D10 | **One card a break** (Lief, 12/27/2026; a box round several cards from chat 47 to v2.1.55). The Planner lists every break once, in date order. Its card is a strip of the break's days as the calendar draws them, the chevrons of its first and its last card (D3) at the two ends, under the break's title (D8) and figures: days off, first and last day, PTO days. They equal its PTO request and the sum of its cards (C6). A day at rest that touches a break stands in that break's strip as an outline; where it splits a break, both parts stay in one card, their lengths added (3 + 1 days). A chevron between two cards of one break is not drawn: the days are given back one by one (A3). The boost is on the length's hover. |

## 3. The centre and the chevrons

| # | Rule |
|---|---|
| C1 | **The centre is the card's anchor** (since v2.1.56 a term of these rules, not a control): the anchor and the regular days off that touch it; for a Hand card, its Hand days and the plain days off between and beside them. The PTO days inside the centre are the card's Maxxer Days. |
| C2 | **A holiday card with nothing bought reads its block with 0 PTO days** ("3 days off, 0 PTO days"), centre selected, no chevron lit. No centre and no first chevron is ever taken for the user. |
| C3 | **Chevrons count outward from the two ends of the centre**, up to four a side (three until v0.8.r, PTO-286). A chevron buys the whole run of workdays beyond the edge and rests on the far end of the next days off. It does not rest beside a single workday: it buys that day too. Every chevron buys just the next run (Lief, chat 62, PTO-285; PTO-012's two-workday minimum for the second and third chevron is gone, on every schedule, and Auto-plan's offers follow). This is the ladder as built (`tools/tests/engine.js`). A single workday beside the centre is the first chevron of its side. **A chevron takes days on its own side only** (Lief, chat 45, v0.7.55). (Auto-plan's own ladder is unchanged and still takes such a day with either side.) |
| C4 | **Stops** (M2; Lief, chats 45 and 47). A stop is the next holiday, Official day, Leave/Shutdown or Pre-approved run, anchor on a regular day off, or PTO day of another card, back or forward. **A side offers chevrons only as far as the first stop, and none past it**: the chevron that reaches the stop is the last of its side ("there is no crossing a Maxxer Day at this time"). A card standing against another card has no chevron on that side. A plain run of regular days off is not a stop. **When a chevron reaches a stop the two cards are in one break and share a box (D10); neither card changes the other** ("it stops and does not absorb the card"). A card at rest is not a stop (D4, R23): a chevron buys across its day, which wakes that card (D5), and the days bought beyond it are that card's (D6). |
| C5 | **Lit.** The chevrons of a side are lit as far as the card holds chevron days on that side. A chevron that holds fewer days than its full step is lit and reads the days it holds (M7): it is never partly lit and never folded into the centre. |
| C8 | **The gap a released card leaves** (PTO-623, Lief, chat 117: "the arrows would need to shift to the outer breaks"). A card on its side may hold only the near part of the chevron that now crosses the gap. The part it holds is a chevron of its own, lit; the rest, across the card at rest, is the next chevron, on offer. Taking it wakes the card at rest (D5), and the box is back. |
| C7 | **Every card offers both sides**, each as far as its first stop (C4). (The outside-chevrons-only rule of v0.7.50 went with the mirrors.) |
| C6 | **Figures.** A card reads only the days it holds (Lief, chat 47, v0.7.58): from its first own day to its last, its days off, its PTO days and days off per PTO day. Plain days off after its last day are its own, up to the next card; plain days off before its first day are its own only when no card stands before them. Another card's PTO day or block of days off is never counted, so **the cards of a band add up to the band** (D10). A card at rest reads what its centre would hold. A chevron under the pointer reads what its card would read after that click. The balance warning on a chevron counts only the days that chevron would add. |

## 4. Clicks in the PTO Maxxer pane

A click on a card changes that card's days and no other card's (Lief, chat 47).

| # | Click | Result |
|---|---|---|
| A1 | A chevron that is not lit | The card takes every chevron up to that one on that side, as its chevron days. The other side stays as it is. On a card at rest the centre's own day is taken too ("clicking a chevron will always activate a center and relative chevrons"). |
| A2 | The outermost lit chevron of a side | That side steps down one chevron; its days are released. A step down never takes a day. |
| A3 | A PTO day pressed in a card's strip | **That day is given back and stays in its place as an outline; the card stays** (Lief, 12/27/2026: "clicking one of the days does not remove the card"; PTO-623's rule for a released Hand card, now a day at a time). A reminder's or an event's day keeps its card at rest (D4). The other days stay, and chevron days cut off by it follow D6. Until v2.1.55 a card's centre released all its days at once. |
| A4 | An outlined day pressed | That day is taken, and nothing else. |
| A5 | A holiday or a plain day off in a strip | Not a control. A holiday is never unselected, here or on the calendar. |
| A9 | A day pressed in a strip (PTO-323, Lief, chat 68) | The calendar brings the day to its middle, and the selected day moves to it, one this press gives back included (PTO-618, Lief, chat 117). On a phone the Planner stays in view. |
| A10 | The title of a card or of a box (PTO-619, Lief, chat 117) | No day changes. The calendar brings the break to its middle and outlines it: a card's title the days its card reads (C6), a box's title the whole break. The selected day moves to the card's day. The outline goes with the same title again, Escape, a press on a day or any change to the plan. While it shows, the selected day has no ring of its own. A press anywhere on the card but its other controls (a day, a chevron, the x, a part day's buttons) does the same (Lief, 12/27/2026). |
| A13 | The name on a card (PTO-633, Lief, 12/29/2026: "lose the word 'Break' in the title" but for a plain month; his example "Presidents + Valentines") | The holidays in the break, then the reminders and important dates the user chose, then the default ones, then a named Blackout. An eve gives way to its day (Christmas Eve to Christmas). One name stands whole; two lose their "Day"; past two, +N counts the rest; where two do not fit, the first and +N. No month beside a name; a break with no name is its month and says Break. The hover and the screen reader have every name and the dates. HR Request, Detailed Plan, Export and the Timeline keep D8. |
| A11 | Important dates in the Planner (PTO-626, Lief, 12/27/2026: "Remove the important dates toggle (and the list of dates) from the PTO Maxxer card section") | A card that is there only for an On Planner event with no PTO is not listed. The calendar and Events show those dates, and PTO on one makes its break a card. A holiday the user has turned off is such an event too, also on a weekend. **Always listed:** every break with PTO in it, every holiday that is on, the user's reminders, part days, and a day given back in a card. An Important Dates switch listed the others from v2.1.55 to v2.1.67; three filter pills from v2.1.52 to v2.1.55. |
| A12 | What put a card there (Lief, 12/27/2026) | The card's band says it: Added by Auto Maxxer (or how many of its PTO days, where not all are), with a bolt there and on each day it placed; Your Reminder, where a reminder put it there: with no PTO, with PTO on the reminder's day, and with days the arrows added to it; Added by You, once a day is taken by hand; and, where no PTO is used, Company Holiday or Important Date; Not Taken for days given back. (Lief, 12/28/2026: 'Already Off' is gone from every band; a reminder's card is pink, the user's another color.) **Blackout alone puts no card in the Planner** (Lief, 12/28/2026), pre-approved PTO in it included; a holiday, a reminder or PTO beside it still has its card, the Blackout days in the card's strip. The PTO days Auto Maxxer placed in the years shown stand in its box's title: Auto Maxxer (17). |
| A6 | Any click in this pane | **No card is removed from the pane by a click in it**, a chevron that reaches another card included, **except by its x** (A8). A card leaves otherwise only by the calendar, Day details, the Events tab or Inputs (PTO Requests too until v0.8.49). |
| A7 | Reset in the title line of PTO Maxxer (PTO-275, Lief, chat 61; one Reset for both years since PTO-291) | A confirm click. Every PTO day of that year is cleared as if clicked (K2 to K5), Auto-plan's included; past days, Pre-approved and Leave/Shutdown stay. The one click in this pane that removes cards other than by their own centre or x (A6). Reset in the title line of PTO Days (PTO-349, Lief, chat 76) does the same for every year after a confirm click of its own, and puts Days to Use back to All and Days and Carryover back to not entered; Auto Maxxer has no Reset since. |
| A8 | The x on a card (Remove until v2.1.58) | **With PTO:** every PTO day of the break from today on is given back, its outlined days go too, and the card goes unless a holiday, a reminder or an event still has one. **With none:** the card of a reminder's or an event's day goes: a reminder is removed (E8), an event steps down to On Calendar (E4, K4), every instance (E6) (the x of PTO-210, Lief, chat 67); outlined days are taken off the list. A holiday's card with no PTO has no x. |

## 5. Clicks on the calendar

Workdays only. A day off, a holiday and a past day do nothing.

| # | Click | Result |
|---|---|---|
| K1 | A free workday | It becomes PTO: a Hand day, or by D2 the reminder's or the On Planner event's own day. It has a card, a calendar mark and a PTO request. If the day belongs to a card at rest, that card is active again (D5). |
| K2 | A Hand day | Released. A Hand card goes with its last Hand day; the calendar keeps no card at rest, only a centre does (A3). Any chevron days the card held follow D6. |
| K3 | A Reminder day | Released. The reminder stays on the calendar, its PTO box in Inputs is unchecked, and its card stays, at rest. Two states only. |
| K4 | An Event day | Released. The event stays Important and its card leaves the list (since v2.2.f, PTO-633: a click or a Reset does not lose what the user chose; it stepped down to On Calendar until then). A new calendar click takes the day as the event's again. |
| K5 | A chevron day | Only that day is released (M7). Days nearer the card stay as that chevron, now shorter (C5). Days beyond it are cut off from their card and become Hand days with a card of their own (D6). |
| K6 | An Auto-tagged day | As above for its kind, and the rest of that break loses its Auto tag (a break changed by hand is the user's). |
| K7 | PTO Balance's Reset (PTO Maxxer had its own until v2.1.q, PTO-546, PTO-500; in PTO Requests until v0.8.41, PTO-113) | Every PTO day still to come, in every year, is cleared as if clicked (K2 to K5), with the balances (A7) and every submenu of the box: Carryover and its Use by, Accruals, Hours, PTO Year (PTO-639, Lief, 12/28/2026; Accruals and PTO Year stayed until v2.1.85). Your Schedule stays, Blackout with it. **Your Schedule's Reset** clears its own box: the days off, Shifts, every Blackout break (pre-approved PTO included) and every reminder, each with the PTO on its day (E8); other PTO days, the balances and the other Cals stay. Each asks with a second press; neither has an undo. |
| K8 | Retired v0.8.49 (PTO-113, Lief, chat 67): the PTO Requests cards and their x are gone from the Print window. | |
| K9 | Shift+click (PTO-212, Lief, chat 102) | Every workday from the day last clicked to the one Shift+clicked takes the state the clicked day takes, each as K1 to K6 would (a reminder's or an On Planner event's day by D2). If the clicked day is not a workday, the run is taken where any workday in it is free, else released. Days off are crossed and keep their kind. **The run stops before a Blackout day** (Leave/Shutdown or Pre-approved). The cards follow from the days by the usual rules. |
| K10 | Ctrl+click (Cmd+click on a Mac, where Ctrl+click is the right click; PTO-212) | The day goes into the selection, or out of it; nothing else changes. The day clicked just before is the selection's first (PTO-654, Lief, 12/30/2026), and while a selection is on, only its days are outlined; Escape forgets both. It acts the same on the calendar, 12 months and the Timeline. With Shift it adds the run from the day last clicked, under K9's limits. A Blackout day is not selected. Alt (Option) does nothing. A plain click or Escape leaves the selection. On a phone Select Days (K11) makes a tap select (PTO-213). |
| K11 | Day Status (PTO-212, PTO-213) | A right click on a day of the calendar or the Timeline (a press and hold on a phone; the menu key) opens it, for the selection when the day is in it, else for that day. Its six entries, the day's own in the selected fill: **Reminder Only**: a reminder on each day (one year, the default name) and no PTO there. **Important** (PTO-655, Lief, 12/30/2026): the events the day shows go to Important, the step of Events (E1), and PTO on the day is given back; greyed on a holiday and where no event is shown. Clear puts them, and an unticked US holiday, on Calendar. **PTO Day**: each free workday taken as K1. **Company Holiday**: a US holiday on that date ticked in Employer Holidays; else a workday made a paid day off named Company Holiday, listed in Employer Holidays (unticking it removes it). **Blackout Date**: a Blackout row for each run of the days (Leave/Shutdown, no PTO). **Clear**: each day's PTO, reminder, Company Holiday, ticked US holiday, Official event, state day and Blackout taken off (a row is cut around it). An entry no day given can take is greyed. In Hours it adds Hours, the hours window (PTO-050); on a phone, Select Days. |

## 6. Day details, the Events tab and Inputs

| # | Rule |
|---|---|
| E1 | **To On Planner.** Two steps since v2.2.f (PTO-633): Calendar to Important, which takes no PTO, gives no card and names the break the day is in; then PTO. At PTO the event gains a PTO Maxxer card (selected), its day on the calendar and a PTO request, and uses a PTO day: on its workdays in the years the Events pills show, or from Day details the open day. If the day touches another break, its card shares that break's box (D10). |
| E2 | On a regular day off an On Planner event is Important, needs no PTO and is no anchor (PTO-633, Lief, 12/29/2026; an anchor until v2.2.e): it has no card and no arrow stops at it. It names the break that holds it. |
| E3 | **To Holiday (Official).** The event gains a ticked line in Employer Holidays, its day becomes a day off and anchors a card. It uses no PTO day and has no PTO request; the PTO day it held at On Planner is released. |
| E4 | **Stepping down in Day details or Events is the reverse.** From On Planner: the card, the day and the request go. From Holiday: the Employer Holidays line and the day off go. PTO placed by hand on a day before the event became a Holiday comes back when it leaves (as built, v0.7.42). |
| E5 | **On Planner with no PTO day** (section 0, D4): reached by the card's centre (A3), by unticking the event's line in Employer Holidays (as built), and by an event that loads On Planner on a workday. It reads Important; its card is at rest and not listed. The next step in Day details or Events, the card's centre, or PTO landing on the day makes it On Planner. Only the event's workdays count: a day that a weekend or an Employer Holidays item makes a day off does not hold it On Planner, so Christmas Eve and New Year's Eve follow the Christmas and New Year's items (PTO-255). |
| E6 | A recurring event's step moves every instance. None and Default on a row pill act as a step down for what they demote. |
| E7 | A US holiday steps Official, Off, On Calendar, Important, On Planner, Official, and at On Planner it is an event like any other (E1, E5, K4). At Official it is a holiday (kind 2). |
| E8 | **Reminders.** The date typed is a month and day, no year (PTO-635, Lief, 12/28/2026): the reminder takes its next date in the years shown, and Recurring puts it in every year. The PTO button in Inputs is the calendar click on the reminder's workdays (K1, K3). A reminder cleared, switched to another year or removed releases its own PTO day and its card goes; the other days of that break stay and follow D6. |

## 7. Auto-plan

The scoring is Lief's of chat 48 (PTO-201, v0.7.60; "Build it as proposed"): U7 to U9. Before it, a break built on an Event or
Reminder day outranked everything but the days used.

| # | Rule |
|---|---|
| U1 | A run first removes every Auto-tagged day, then plans. It never moves or removes any other day. Undo (Reset at the far right of Auto Maxxer's title line, in Basic and Advanced, greyed while none of its days are in the plan, beside Regenerate since v2.1.92, PTO-645, Lief, 12/28/2026; one pill with Generate from PTO-410 until then; or clicking the picked strategy pill again in Basic since v0.8.p, PTO-284; Reset on the Auto-plan title line from v0.8.l to v1.0.b, PTO-278, and PTO Days' Reset since, PTO-349; "Remove Auto-plan's days" before) removes every Auto-tagged day: the page is as it was before Auto-plan placed anything. |
| U2 | **It builds on Maxxer Days, Hand days included** (M9): it may take the chevrons of every card that is not at rest, from where the card stands outward. A break built on an Event or Reminder day is preferred only between plans that are equal in everything above it in U8 (Lief, chat 48): a lone reminder day stays a single day when a holiday is the better buy. |
| U3 | It does not use a card at rest, and it never places PTO on a day of a card at rest unless a chevron buys across it (D2, D5). On the days of a released Hand card it places none at all (PTO-623): a run, or another strategy, plans round them. The strategy clicked off keeps those cards; Auto Maxxer's Reset removes the ones it had placed. A chevron it took on a holiday's card leaves no card when released, so that day can come back. |
| U4 | A chevron it takes is a chevron day with the Auto tag, and belongs to the card on its side (D6). A long weekend that is no card's chevron is a pair of Hand days with the Auto tag, and so has a card. |
| U5 | **Long weekend** (PTO-196): for a block of days off, the most days off in a row that up to two PTO days can make, on either side or one each side. Fewer PTO days wins a tie, then the earlier date. Where that costs two days the best one-day long weekend is on offer too. A long weekend is never offered against a break that has a card: that card's chevrons are the offer there. |
| U6 | Every available day in the years shown is used, the carried days with a use-by date included (L7), up to Days to Use for that year (one figure for each year since v0.8.v, PTO-290), unless no-stranding or accrual prevents it; the message line says how many were not placed and why. On Accrued, nothing is placed ahead of accrual. |
| U7 | **The strategies** (`settings.tsv`), bands of days off that leave no length from 3 days up out (PTO-410, Lief, 12/28/2026: "3-6, 7-11, 12-16, 17 or more"): Weekends 3 to 6, Weeks 7 to 11, 2 Weeks 12 to 16, Extended 17 or more, with no upper limit (23 days until v2.1.77). They stand on the thermometer as Weekends, Weeks, Balanced, 2 Weeks, Extended, and in Basic with Balanced first (PTO-643, Lief, 12/28/2026); the default, Balanced, is in the center. Each buys as many breaks of its band as the days allow, then of the shorter bands, then long weekends with what is left (Lief, chat 48: "buy in 3 week increments, then 2 weeks, then 1 week"); a break of the strategy inside the timeframe goes before one outside it (U13); the break that costs the fewest PTO days is taken, then the most days off. 2 Weeks takes breaks with two whole Monday-to-Friday weeks before the shorter ones of its band (Claude, 12/28/2026: otherwise 14 days off would go before 16). Extended takes breaks of three whole weeks first; in a year whose days make none, the longest one of its band (Claude, 12/28/2026: with 10 to 12 days it would otherwise be the plan of 2 Weeks). Balanced: weeks with about half the days of each year (half, rounded to a multiple of 4), then long weekends with the rest. The result depends only on what is on the page when Generate is pressed and on the versions already shown (U14). |
| U8 | **What decides between plans, in order:** the PTO days used; the breaks of the strategy's shape, counted by break and not by PTO day; the days off added (a break's length, less the longest run already off inside it; until v2.1.48 less the breaks with PTO it joins; PTO-410, Lief, chats 110 and 116), where a break as long as a week loses 3 days off for each PTO day it costs, so a plain 5-day week never goes before a 4-day holiday week; then three that weigh against each other (PTO-410, 12/27/2026; one after the other until v2.1.54, the spread last): **the even spread** (up to half a day off for a pair of breaks that stands closer than the plan's breaks would if they stood evenly in the timeframe), **the holiday order** (up to 0.3 of a day off: Christmas and Thanksgiving, then Veterans Day and Memorial Day, then the 4th of July and New Year's Day, then Presidents Day and MLK Day, then Juneteenth and Indigenous Peoples Day; half that for a break not of the strategy's shape) and **the longer break** (0.1 of a day off for each of its days); last, a break built on an Event or Reminder day (U2). |
| U12 | **The boost** (PTO-614, Lief, 12/28/2026: "the number of consecutive days joined / number of PTO days in a percentage format"): the days off of the breaks PTO joins, over the PTO days used, in whole percent, a half rounded up: 35 days off from 11 PTO days are 318%. 100% is a day off for each PTO day and nothing more. The same everywhere: a card counts the days it holds, a break its own, PTO Boost, the Timeline, the Detailed Plan and the exports the breaks shown. PTO Boost shows that one value; a press on it shows a row a length of break ("2 × 9-day"), the longest first, with PTO Used, Days Off and Boost, then part days (PTO in no break, 0 days off) where there are any, then all of them. Each boost is its row's own Days Off over its PTO Used, as shown. **A total counts the dates shown alone** (Lief, 12/28/2026: "Unless the 2-year (or more) is on, don't include Anything on January 1st of the next year (or beyond) in either calculation"): Dec 24 to Jan 4 with one year shown is 8 days off, and its January PTO is not counted; the same at the start of what is shown and at the ends of a Custom Range. So in PTO Boost, the Detailed Plan's and the printed pages' totals, a Cal's tip and the Timeline's figures of a year. A card and a break's own line in a list still say the whole break. What Auto Maxxer weighs is unchanged (U8: the days off added). From v2.1.48 to v2.1.69 the boost was the days added over the PTO days, less one. |
| U9 | An offer never lists a day twice: a day both a back and a forward step reach is one PTO day. |
| U11 | **What is on offer** (Lief, chat 48, v0.7.62). Each card's own chevrons, as the pane shows them, and the whole-break ladder for a break that runs through more than one card. Before, only the whole-break ladder was read, and where a workday stood alone beside a holiday (a Tuesday-off schedule and a Thursday holiday) the Friday could not be bought by itself. |
| U10 | **Time balance** (Lief, chat 48, v0.7.61; first raised in chat 32, PTO-021: "avoid taking everything inside about two months"). In Weeks and Balanced, two week-length breaks closer than 60 days lose score, the same at any distance inside the 60 days (v0.7.63: where two weeks must stand that close, the holiday order chooses which, so Thanksgiving is taken before Veterans Day), whatever lies between them: with a week in November or December the next falls earlier in the year. Between week-length breaks it outranks days off, up to three (v0.7.62; under v0.7.61 it ranked after days off, and on a Tuesday-off schedule two 11-day weeks stood side by side in November). The 60 days are for the whole year and shrink with the timeframe (PTO-410). Every strategy, Weekends included, also has the even spread of U8 (Lief, chat 119: "Time balance should affect weekends"), squared, so a break goes to the widest gap. |
| U13 | **The timeframe** (PTO-410, Lief, chat 119 and 12/27/2026). The months the PTO days go to, three at least, set by one slider that runs from January to December and over the year's end; all twelve at first. It applies to every year planned. A PTO day outside it is placed only when the strategy's breaks and days inside it are used up, and then in the nearest months. Its width is also the balance: the breaks spread evenly inside it (U8). |
| U14 | **Versions** (PTO-410, Lief, 12/27/2026). The first Generate gives the best plan. Regenerate (PTO-645, Lief, 12/28/2026), or Generate after a Reset, with nothing else changed, takes the days away and gives a version not shown before: it uses as many PTO days, adds at most 2 fewer days off (U8's count; Lief, chat 119), and shares as few days as it can with those shown while keeping its breaks long. With none left it starts over at the best. Nothing is random. A changed setting, another strategy or another Cal starts at the best plan again. |
| U15 | **Live** (PTO-410). While Auto Maxxer's days are in the plan, moving a thermometer (Strategy, Timeframe, Days to Use) makes the plan again at once. With none in the plan, a strategy picked makes one (a pill in Basic; the Strategy thermometer in Advanced since v2.1.89, PTO-645), and Timeframe and Days to Use wait for it or for Generate. Generate is Advanced's alone, where Balanced is set before anything is pressed; in Basic the button reads Regenerate and is greyed until there is a plan. The calendar scrolls to the first break of the first plan only. |

## 7a. Days, hours and part days (PTO-050, Lief, chat 88)

| # | Rule |
|---|---|
| H1 | PTO Balance counts in Days (the default) or Hours. **The page opens in Days**, a plan left in Hours included (Lief, chat 90); its figures stay as typed. A workday is 8 hours until typed, 1 to 24 in quarter hours; on a 9/80 it is 9, and a second field holds the short day (the workday that is off the other week), 8. |
| H2 | **The unit typed stays.** A figure typed in hours is kept in hours and one typed in days in days; the other follows the hours of a day. **In Hours every amount is rounded to the nearest quarter hour** (Lief, chat 89): a figure as it is typed, and what has accrued by a day, so the figures shown add up and a year still brings its whole amount. The accrual rate of a payday alone stays exact (3.333). In Days the balance is exact, shown to hundredths. The accrual forecast is exact too, in Days as in Hours (PTO-422, Lief, chat 89, "Keep the rule"): a day is covered by what is in hand on its own date, that date's payday included, or it is ahead of accrual (in Days the forecast rounded to whole days until v2.0.v). |
| H3 | In Hours each day costs its own hours. In Days a whole day costs 1 and a part day its share. Cards, PTO Boost and the Detailed Plan read in days in both; the balance, accrual rate, payday balances, Auto Maxxer's slider (whole-day steps) and the HR Request read in hours. |
| H4 | **A part day** is set in Hours by a right click on a workday from today on (the menu key; a press and hold on a phone), in quarter hours; reminder and event days included, pre-approved days not. A whole PTO day cut to hours is released first, as K2 to K5. |
| H5 | It is not a day off, makes no break and is no stop (C4). Its card in the pane is one row, outlined as a taken card is: the break green, or the over-balance color while its year is over (PTO-420). It draws on the balance and is in the HR Request; a calendar file holds it as its own entry, "PTO, 4 hours". |
| H6 | **It joins a break in date order**: one that touches a break is a row above or below that break's cards (the earlier break when it touches two), any other a row between the cards. **Where the break has a PTO day the row is in its box, and a break of one card gets a box for it** (PTO-421, Lief, chat 88). The box's figures list hours not filled after the PTO days ("1 PTO day + 3 hours") and count them in the days off per PTO day; they are no day off. |
| H7 | **The fill.** A calendar click, a card or Auto Maxxer that takes the day adds the rest of its hours and pays for those only. The day is then a whole PTO day in every rule, and its row has Keep and Clear. |
| H8 | A release by a centre, a chevron or Auto Maxxer (its undo, or a new run) takes the fill and leaves the hours. **Keep**: the day stays whole, as a Hand day. A calendar click's fill is the user's, so it is kept. **Clear** takes the fill of that day as K5, and the break splits there. |
| H9 | A click on a part day fills it; the next click clears the day, its hours too. The Resets clear part days; PTO Balance's puts Days back. |
| H10 | Auto Maxxer ranks and counts in whole days (U6 to U11 unchanged). Where fills or short days leave a whole day or more of the balance, it chooses again with those days added, while the plan fits. Hours short of a day stay in Remaining. |

Cases H1 to H7 of `tools/tests/page.js` pin these.

## 7b. Use it or lose it (PTO-038, Lief, chat 90)

| # | Rule |
|---|---|
| L1 | Carryover, Accruals and Hours are three folds of PTO Balance on one line, each label with its state, "Carryover Off", "Accruals On", "Hours On", green while on (PTO-442, Lief, chat 93). **Carryover is on while any year's figure is above 0**, which is its default; it has no switch. A pay cycle turns Accruals on, the same pill again turns it off. **Off / On in the Hours fold counts in Days or in Hours** (PTO-464, Lief, chat 95; the label was the switch until v2.0.49); the hours of a day beside it, with - and + by half an hour, are set while it is on. The three labels only open and close. The row, a row a year shown: Carryover, "Use by", and "Used" (what PTO has drawn of it). While a year has a carryover it also stands in the balance row, to read only, so Available + Carryover - Used = Remaining; what L4 takes out of Remaining is out of it too. "Use by" holds one date, month and day, for every year: 12/31 (`default_use_by`, settings.tsv) until another is typed, and an empty box goes back to it. A plan that starts after the date in a year has none that year. |
| L2 | **PTO on or before the date uses the carryover first**, Pre-approved and part days with it. What is left of the carryover goes the day after. |
| L3 | **What later PTO can use is the balance less the carryover that goes unused.** Beyond it the year is over its balance, and every rule and color of that applies (cards, box, Part days, Timeline). A step of a card on or before the date is paid from the carryover still unused. With 12/31 there is no later PTO in the year, so the whole balance can be used, by hand, by a card and by Auto Maxxer. |
| L4 | Remaining counts the carried days still to use until the date has gone by, then no longer; over the balance it reads the shortfall. The hover on Used says how many are still to use. |
| L5 | **Carryover not used by its date is told in three places, until PTO uses it up:** PTO Balance (a red clock before the figure of Carryover, and of Used in the fold, the figures in ink; Carryover's label reads "Use by 03/31" until the date has gone by; Used reads "2 of 5"; the hover says how many expire and when; Lief, chat 93), the calendar (the day outlined in red with "5 expire" on red, in the place of a payday's balance if it is one) and the Timeline (a red line down to the day; the pane's head says "5 carryover days expire Mar 31" while the reading line is on it). Past the date each reads "expired". Used in full, only the day's quiet "0 expire" band stays. A day's hover, the paydays and the Timeline read the balance without them from the day after. |
| L6 | **Four plans, any number on** (PTO-431, PTO-433, PTO-040, Lief, chat 92), on screen Cal A to Cal D (Lief, chat 115). A plan is turned on or off in the row over the calendar and the Timeline (Advanced; on a phone over the months and in the Timeline's head); the last one on stays, and a press on it renames it (PTO-600). The page works on one of them: the calendar, the settings row and PTO Maxxer show it. With two or more on, the Timeline stacks them on the same days, and the settings row and the left pane are off; a plan's name in its Plan header shows it alone. **The calendar shows them too (PTO-592, Lief, chat 113; Option A):** a solid line a plan, unbroken across the days, wherever that plan's own break line would run (its breaks, a holiday's long weekend, any run of three days off or more), a day PTO in every plan filled as on one calendar, no green break line and no PTO count by the month (chat 114), no balance on a payday and no band on the last day to use the carryover, the over-accrual ring and the red last-day ring where any plan has them. Above the months each plan's figures for the first year shown, its days short or remaining at the right; the hover gives each plan's balance on the day, a plan short in red. A click on a day only selects it; a plan's name above the calendar shows it alone. 12 months shows one Cal at a time: with two or more on it is off, and turning on a second one from it goes to the months (PTO-597, Lief, chat 114). A click on a track takes the day in that track's plan, a right click opens Day Status for it, and the Timeline holds its place (PTO-610). Copy to (after the last Cal; a press on it, then on the Cal that takes the copy, which it replaces) works with one plan on (PTO-604). Reset All (PTO Boost) puts the plan on screen back to its defaults, Reset All Plans (the menu, after a window that asks) all four, their names too; both put the Year box back to its first choice, a Custom Range with it, in Basic and in Advanced (PTO-630, Lief, 12/28/2026; the dates shown stayed from v2.1.46 to v2.1.74, PTO-608). Nothing of one plan changes another. Case M4 pins these. |
| L7 | **Auto Maxxer uses the carried days by their date, and the rest of the balance after it or before it** (PTO-463, Lief, chat 95; it did not seek them until v2.0.49). The days it may use are what is left plus the carried days still unused, so with 160 hours and 30 carried it places 190. It keeps L3: what it places after the date is never paid for by carried days that went unused. Not all can be used where the date leaves too few workdays, accrual or no-stranding is in the way, or less than a whole day is carried. With Days to Use below that total the carried days come first; where they cannot be placed, days that keep make up the count. Within that U8 decides as before, so a plan with 12/31 or no carryover is unchanged. |

| L8 | **No PTO accrues in Blackout that use none** (PTO-443, Lief, chat 93); those that use PTO change nothing. The year still brings its whole amount, so the other paydays bring more: 10 days on 24 paydays with July out is 0.455 a payday, not 0.417. A payday counts by the share of its pay period's workdays, by Your Schedule, outside those dates; a period wholly out brings none. With Prorate PTO, what is left of the year is shared the same way. A rate typed sets the year's days as before. "Blackout accrue no PTO" stands beside the rate while it is raised. With every period out the paydays share the year evenly. |

Cases L1 to L3 and A1 of `tools/tests/page.js` pin these. **A click on the Timeline (PTO-438, Lief, chat 92)** is a click on that day of the calendar, for the day the reading line stands on: every rule of K1 to K6 holds. A year the calendar does not show is put on it first; with a starting date the other years stay view only (case M3). The Timeline (PTO-048) marks the exact days past the balance, where a card is over with its whole year (case M1).

## 7c. The PTO year (PTO-460, PTO-340, Lief, chat 95)

| # | Rule |
|---|---|
| Y1 | **A starting date changes no figure.** It sets the first day that can be planned and removes the PTO before it; the whole year it is in stays drawn, the days before it greyed (Lief, chat 96; not drawn in v2.0.51 and v2.0.52). **A Custom Range has a last day too** (v2.0.54): the days after it are treated as those before the first: greyed, not to be taken, their PTO removed after a Confirm; the balance and the accruals of the year stay whole. (Until v2.0.51 the start year ran on two figures typed for that date: the balance, and what was still to come. A plan kept with them keeps its totals.) |
| Y2 | **Prorate PTO**, a pill in PTO Balance (a checkbox until v2.1.51, PTO-622), off until pressed. **Remaining says so** (PTO-622, Lief, 12/28/2026): a half-filled circle before the figure, both blue, in the row of the prorated year alone, and not where the range starts on the first day of its PTO year, whose share is all of it. It is offered, and counted, only while a Custom Range is on and nothing accrues (accruals bring PTO by the payday, so they need no share; Lief, chat 96); what was set is kept in the plan. What is typed is a whole year's PTO. The year the range starts in gets what is left of it from that day, by calendar days, the first included: **to a whole day in Days**, to the quarter hour in Hours. The years after it get all. PTO before the first day draws on nothing. The hover on its name says what it comes to. |
| Y3 | **In hand** (with accruals and Prorate, v2.0.52 to v2.0.54): gone, since accruals are not prorated. |
| Y4 | **Fiscal Start** (PTO renews on until v2.0.54), beside Prorate PTO, offered and counted while a Custom Range is on, 01/01 by default. **With accruals too** (PTO-634, Lief, 12/28/2026: "Remediate the accrual flaw"; not until v2.1.83): the PTO year's amount is spread over its own paydays, and accrual begins again on its first day, not on 01/01. It is the day the PTO year of a company on a fiscal year begins. A PTO year runs from that day to the day before the next and is named by both years ("2026–27"); each day's PTO draws on the PTO year it is in. PTO Balance has a row for each PTO year the range touches, the one already running on 01/01 of the page's first year included. Days to Use, Auto Maxxer, the Timeline's figures and both texts go by the PTO year. Use by is the PTO year's last day until another is typed. With 01/01 nothing differs from the calendar year. |
| Y5 | **Plans are kept by calendar date** (PTO-254). When the page's years change, the plans, reminders and theme come over; the days of a year that has gone are dropped, a new year is empty, and a year that followed the one before it keeps its figure. One line says so once. Open takes a plans file that shares a year with the page. |

**Blackout: Off Work or At Work** (PTO-646, Lief, 12/28 and 12/30/2026; Not Working and Working until v2.2.f). Each row is one or the other, stepped by one button; Off Work is the default and is kind 4. On the workdays of an At Work row the user works:

- No PTO goes there, whole, part-day or pre-approved, by a click, Day Status, a reminder, an event, an arrow or Auto Maxxer. PTO already there is given back when the row is set, as it is for Off Work.
- PTO accrues as usual (L8 is about Off Work rows only).
- They are no days off: no break holds or crosses them. A workday beside one is not a lone workday, so nothing buys it for that reason.
- Weekends, days off by the schedule and holidays inside the dates stay days off; a holiday shut in on both sides keeps its card, with no arrows. Where an Off Work row covers the same day, Off Work wins.
- Day Status makes an Off Work row, and Clear cuts a row of either kind. K9 and K10 treat the days as any Blackout day. The request texts leave At Work rows out, since nobody is away.

Blackout takes no PTO (PTO-646, Lief, 12/30/2026: "Since a company can't force a worker to take PTO for a blackout, drop the PTO option from this section"). PTO that is already approved is entered on the Calendar like any other: Auto Maxxer keeps the days picked by hand, and HR Request lists them. A row that a plan saved with PTO on before v2.2.e is not changed when it opens: its days stay pre-approved (kind 5) and on the balance, its button says how many (5 PTO). Pressing it makes the row Off Work and gives the PTO back; its name, dates and x work as before.

Cases Y1 to Y3 of `tools/tests/page.js` pin these.

## 8. The cases

### P7 (PTO-199). Auto-plan from P5

From P1 after click 3, each of the strategies has 01/07 and 01/08 on offer as the event's card's first forward chevron (U11). Whether it takes them is U8's (until v0.7.59 every strategy took them). 01/04, 01/05
and 01/06 are unchanged, and no offer lists a day twice (U9).

### P8 (PTO-201). A reminder day

With a reminder taken as PTO on 01/06, on 08/11 or on 10/20, every strategy has a chevron of the reminder's card on offer and the
reminder's day is unchanged. Until v0.7.59 every strategy placed a day in the reminder's break; by U2 it now does so only on a tie.

### P10 (PTO-201). What each strategy selects in Lief's scenario

2027 only, War Orphans On Planner, a reminder taken as PTO on 05/12. The selections are those of the build of v0.7.60 from U7 and
U8, U10 and U11 (v0.7.62), shown to Lief in chat 48; a change to one is a change of rule. Since PTO-410's even spread (12/27/2026) the days are those the case
in tools/tests/page.js lists; as of v0.7.62, 10 days: Long weekends 01/15, 02/12, 05/28,
07/02, 11/12, 11/26, 12/23, 12/30. Weeks 06/01 to 06/04, 12/27 to 12/30. Balanced 05/28, 07/02, 11/12, 11/26, 12/27 to 12/30.
Extended 12/20 to 12/23 and 12/27 to 12/30. 15 days: Extended 11/08 to 11/26 (13 days, 11/06 to 11/28). Weeks 01/04 to 01/08,
06/01 to 06/04, 12/27 to 12/30, 11/26. Balanced 01/15, 02/12, 06/01 to 06/04, 07/02, 11/12, 11/26, 12/27 to 12/30.
Long weekends: the eleven holiday weekends, then 04/09 and 08/06; no break made with more than two PTO days.

Tuesday a day off, default otherwise, 2027, 15 days (his test of v0.7.61): 11/12 and 11/26 are each on offer alone and Long weekends
takes both; Weeks builds five weeks of 9, 9, 9, 9 and 10 days off; Balanced's weeks are 01/01 to 01/10 and 11/20 to 11/30; Extended
builds one three-week break (23 off for 10), one week (10 for 3) and two long weekends. No workday is left alone that was not alone before.

### P9. The engine and Auto-plan cases

The 22 engine cases and the 19 Auto-plan cases pass (two added at v0.7.61 for U10): the ladder itself is not changed. The page asks the ladder for a
centre with nothing bought (C2), so a single workday beside a holiday is the first chevron and no longer part of the centre.

### More cases

| Case | Clicks | Expected |
|---|---|---|
| N1 (M7) A chevron day clicked off | New Year's first forward chevron; calendar 01/06 | First: 10 days off, Jan 1 - Jan 10, 5 PTO days, 2x; first forward chevron lit. Then: only 01/06 is released; New Year's reads 5 days off, Jan 1 - Jan 5, 2 PTO days, 2.5x, first forward chevron lit; 01/07 and 01/08 are Hand days with a card reading 4 days off, Jan 7 - Jan 10, 2 PTO days, 2x. Then New Year's first forward chevron (the outermost lit) releases 01/04 and 01/05. |
| N2 (A3) A Hand card's centre | Calendar 01/06; its card's centre; reload; calendar 01/06 | After the centre: no PTO, no card for 01/06, nothing kept at rest. After the reload: the same. After the calendar click: PTO, a card. |
| N3 (K7) Reset | Calendar 01/06; its card's centre; calendar 02/03; PTO Balance's Reset | No PTO days and no Hand card. |
| N4 (D8, D10, A3) Hand days, a box and its title (Lief's sequence of 11/28/2026) | Calendar 01/05, 01/07, 01/06, 01/04; the Hand card's second forward chevron; then MLK's centre; then the Hand card's centre | 01/05: a card January Break. 01/07: a second. 01/06: one card, one PTO request, 3 PTO days. 01/04: the Hand card reads 4 days off, Jan 4 - Jan 7, 4 PTO days and is titled January Break; New Year's reads 3 days off, 0 PTO days; one box, New Year's + January Break, 7 days off, Jan 1 - Jan 7, 4 PTO days. The chevron: PTO 01/04 to 01/08 and 01/11 to 01/15; the Hand card reads 12 days off, Jan 4 - Jan 15, 10 PTO days; one box of three cards titled January Break, 18 days off, Jan 1 - Jan 18, 10 PTO days. MLK's centre: nothing (A5). The Hand card's centre: no PTO days, PTO Requests empty, the Hand card gone, no box; New Year's 3 days off; MLK reads MLK Break. |
| N5 (E3, E5) Holiday and its tick box | World Day of War Orphans to On Planner, then to Holiday; untick its line in Employer Holidays | At Holiday: 01/06 is a day off, no PTO, no PTO request, a ticked line in Employer Holidays, a card reading 1 day off, 0 PTO days. Unticked: 01/06 is a workday, no PTO, the event reads On Calendar, its card is at rest. |
| N6 (E5) Events that load On Planner | Start | Each event that loads On Planner on a workday of 2027 has a card at rest, uses no PTO day and reads On Calendar. Selected 0. |
| N7 (E7) A US holiday | MLK Day stepped in Events: Off, On Calendar, On Planner; its card's centre; calendar 01/18 twice | On Planner: 01/18 is PTO with a card. Centre: no PTO, card at rest. Calendar: PTO again, card active; then released, the holiday reads On Calendar, no card. |
| N8 (E8) A reminder removed | Reminder on 01/06 taken; New Year's first forward chevron; the Birthday card's first forward chevron; remove the reminder in Inputs | 01/06 is released and the Birthday card is gone. 01/04 and 01/05 stay as the New Year's card's chevron; 01/07 and 01/08 are Hand days with a card of their own. |
| N10 (C4) Chevrons end at the first stop | Start; then a reminder on 01/06 taken; then the Birthday card's first forward chevron | Start: the New Year's card offers two forward chevrons, the second Jan 1 - Jan 15, 15 days off, 10 PTO days (it reaches MLK Day, whose three days are the MLK card's), and no third. With the reminder: New Year's offers one forward chevron (Jan 1 - Jan 5, 5 days off, 2 PTO days); the Birthday card one back (Jan 4 - Jan 6, 3 days off, 3 PTO days) and two forward, the second Jan 6 - Jan 15, 10 days off, 8 PTO days. After the Birthday chevron (PTO 01/06 to 01/08) New Year's still offers one. |
| N11 (D8, D10) A reminder's break extended to MLK Day | Reminder Birthday on 01/06 taken; the Birthday card's second forward chevron; the Birthday card's centre | Before: the card is titled Birthday Break. After the chevron: PTO 01/06 to 01/08 and 01/11 to 01/15; the Birthday card is still titled Birthday Break and reads 10 days off, Jan 6 - Jan 15, 8 PTO days; the MLK card is titled MLK Break, reads 3 days off, Jan 16 - Jan 18, 0 PTO days and has no back chevron; one box, MLK + Birthday Break, 13 days off, Jan 6 - Jan 18, 8 PTO days. Centre: no PTO days; no box; the Birthday card is at rest, titled Birthday Break with its date. |
| N12 (C3) A chevron takes days on its own side only (Lief's sequence of 11/28/2026) | Calendar 01/05, 01/06, 01/08, 01/11, 01/13, 01/14; each card's first back and first forward chevron, one at a time from that start | Three Hand cards, no box. 01/05-01/06: back takes 01/04 only (the card reads Jan 4 - Jan 6, 3 PTO days), forward takes 01/07 only (the card reads Jan 5 - Jan 7, 3 PTO days; a box with the next card reads Jan 5 - Jan 11, 5 PTO days). 01/08 and 01/11: back 01/07 only, forward 01/12 only. 01/13-01/14: back 01/12 only, forward 01/15 only (Jan 13 - Jan 15, 3 PTO days). |
| N13 (D6) Either card can buy the days between two cards | Reminder on 01/06 taken; the Birthday card's first back chevron; then the New Year's card's centre; then the Birthday card's centre | The chevron: PTO 01/04, 01/05, 01/06; the Birthday card reads 3 days off, Jan 4 - Jan 6, 3 PTO days, first back chevron lit; New Year's reads 3 days off, 0 PTO days, no chevron lit and none offered forward; the box reads 6 days off, 3 PTO days. New Year's centre: nothing. The Birthday card's centre: no PTO days. |
| N9 A plan saved by an earlier version | Load a v0.7.47 plan (a card's days, an event's day, a hand day, an Auto long weekend) and a v0.7.56 plan with two mirrored cards | Every PTO day loads. A chevron day with no side kept goes to the card before it where an unbroken run of PTO days reaches it from that card, else to the card after it. |

**The generated sweep.** For each schedule (Mon-Fri, 4x10, 9/80, 2-2-3), an employer holiday on each weekday of the week of
03/08/2027, and a second thing on each of the five workdays either side of it (nothing; a Hand day; an On Planner event; a
reminder taken; a reminder at rest; a Pre-approved day): every chevron of every card, each card's centre (releasing its own
days and no other card's, and no card but a Hand card leaving the pane), the outermost lit chevron again, a calendar click on every PTO
day and the click back, Reset, each Auto-plan strategy twice and Undo, save and reload. I1 to I9 are
checked after every action. A commit runs the cases only; the sweep is run by hand, only when Lief asks (chats 45 and 46).

## 9. Readings Claude took where the decisions were silent

Each is one line to reverse. R1, R11 and R14 went with the mirrors (chat 47); R4 and R5 with the Hand card at rest (v0.7.54). What
each version changed, and what Lief reversed, is in `decisions/PTO-195.md` and `decisions/PTO-209.md`.

| # | Reading |
|---|---|
| R2 | A reminder removed, cleared or moved releases only its own day (E8). Its chevron days follow D6. |
| R3 | K4 for an event with PTO days in two years: the event stays On Planner until its last PTO day is clicked away, so the clicked day's card stays at rest. |
| R6 | A US holiday at On Planner with no PTO reads On Calendar, as an event does (E7). |
| R7 | The Auto-plan preference of v0.7.47 for a break on an Event or Reminder day now covers a break holding any Maxxer Day (U2). |
| R8 | Clicking the outermost lit chevron steps it down even when it is shorter than its full step (A2). |
| R9 | The ladder keeps three chevrons a side (four since v0.8.r, Lief, chat 62, PTO-286). Where a single workday sits beside the centre it is the first chevron of its side (C3). (Reversed in part by Lief at v0.7.55: a chevron on the other side does not take that workday.) |
| R10 | "The first stop is the next Maxxer day (holiday or other) or non-working day" (Lief, chat 45): a chevron ends at the next non-working day or Maxxer Day, as the ladder already did; a side's ladder ends at the first holiday or Maxxer Day. A plain weekend ends one chevron and is not the end of the side, so New Year's still reaches MLK Day in two chevrons. |
| R12 | A regular day off that holds an anchor (a reminder or an On Planner event on a weekend) has a card, so it is a stop (M2: "any block that has its own card"). |
| R13 | A chevron ends at a stop even where that leaves a single workday on the far side of the stop (I7's exception). A step down never takes a day (A2). |
| R15 | In a break's title (the box, My Plan and the calendar files) the holidays come first, then the named Maxxer cards and the runs of Hand days (each the month of its first day), in date order; three names or more read as the month. Days bought by a chevron add no name. |
| R16 | "Calendar cards can be merged with other adjacent calendar created cards" (Lief, chat 47) is read as D3: Hand days that stand next to each other on the calendar are one card. Two Hand cards joined by a chevron's days stay two cards in one box: a chevron merges nothing. |
| R17 | A card's centre releases every PTO day of that card, however each day was taken (A3). Lief, chat 47, on v0.7.57: "the center of a break should release the PTO days of that break"; the calendar cards' centres "need to be re-enabled". Read as v0.7.54: the Hand card then leaves the pane. |
| R18 | Which card holds a chevron day is kept as the side it was bought from (D6), since two cards can each buy the days between them. It is saved with the plan. The alternative, nothing kept and the days lit on both facing cards, is a small mirror. |
| R19 | Reset still clears every PTO day of the break, calendar days included (K7; K8 retired v0.8.49). |
| R20 | A long weekend Auto-plan places is a pair of Hand days (U4): its card's centre releases them, as any Hand card's. |
| R21 | A card alone in its break has no box (D10). |
| R22 | Plain days off between two cards are counted by the earlier card (C6), so every day off of a break is counted once. A chevron under the pointer reads its card after the click, so a chevron that reaches a holiday does not count the holiday's days: the band does. |
| R23 | A card at rest is still not a stop (D4; M8, Lief, chat 43). A chevron that buys across it wakes it, and the days bought beyond it are that card's (D6). The reversal, a card at rest as a stop, is one line. |

## 10. Not covered here

PTO-200 (a card with no PTO day for Leif Erikson Day) is its own exception and is recorded when it is built. PTO-201 is Lief's
Auto-plan review. PTO-202 is the 2028 calendar staying on screen.
