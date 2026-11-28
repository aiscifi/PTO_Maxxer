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
| Day details | Main list, "Official" | Main list, "Major" | Main list, "On calendar" | Under "more, not on the calendar", "Off" |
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
2. **Clicks (PTO-177, chat 38).** Only an event holds a state. It steps Off, On calendar, Major, Official, Off (Off, On calendar, Off in Observance months: no card, no Official; Lief, chat 41) from any list in Show on calendar and from Day details. In a list the first click marks the row (day into view, Day
   details shown); a click on the marked row steps it (v0.7.w). An open row carries one pill that reads the row's state, Default, All, None or Custom, and a click steps to the next (v0.7.33). A change by hand under a row makes it Custom; stepping away keeps those selections for the session and the Custom step restores them. The Current List row (was Events Shown) shows its pill open or closed (v0.7.35).
   All puts what is Off on the calendar and leaves Major alone; None takes everything off. A category or subcategory row only opens and closes; it reads
   regular while anything under it is on and faint when nothing is. While open it carries the state pill, whose Default step returns what it holds to
   its defaults. A plan saved with a subcategory state is read into event states.
3. **US Holidays (two-way since v0.7.28, Lief, chat 38).** A federal holiday steps Official (on in Employer Holidays: a day
   off), Off (unlabeled, a workday), On Calendar (labeled, a workday, no card; `US_CAL`, v0.7.42), On Planner (labeled, a workday, its PTO day requested), Official. Events and Inputs show the same thing: a step,
   None or Default in Events changes Employer Holidays and so the PTO Maxxer cards; a tick in Inputs changes the row in
   Events. Default returns Employer Holidays to the set last made in Inputs (v0.7.32); the US Holidays and Current List rows have no All. An observed alternate follows its holiday. The day before the
   window is label only.

**Words on the page (Lief, chat 38, v0.7.x).** Day details and the list hover text name the four states Official, On Planner (Major),
On Calendar, and Off (not on the calendar). The record and the code keep "Major".

**Official for any event (PTO-190; Lief, chat 40; built v0.7.42).** An event stepped to Official is an employer's paid day off: its
day is a day off (shaded as a holiday, no PTO, counted in streaks and by the engine), it anchors a PTO Maxxer card and names a break
with the holidays, and it is listed in Employer Holidays on the Inputs tab in date order. Only the first day of each run of its dates
is the day off (`OFFEV`); Special PTO covers more. Unticking its row in Employer Holidays steps it down to On Planner with no PTO and the row goes. No row pill sets Official: All leaves it alone, None takes it off, Default
returns the event to how it loads. PTO placed by hand on the day comes back when the event leaves Official (`OFFKEPT`, session memory).

How a step to or from On Planner moves PTO days is in section 6 (E1 to E8).

**On Planner without its PTO day (Lief, chat 44).** An event that is On Planner on a workday, with no PTO on that day, is in the state between On Calendar and On Planner: its PTO Maxxer card exists at rest, no PTO is reserved, and Day details and the Events lists read On Calendar. It is the same construct as a reminder with no PTO. The record and the code keep such an event at Major.

## 1. What a day is

Every day in the window is exactly one of these. Kinds 1 to 6 are "days off".

| # | Kind | Set by | Uses PTO balance |
|---|---|---|---|
| 1 | Schedule day off | Your Schedule | No |
| 2 | Holiday | A US holiday that is on in Employer Holidays | No |
| 3 | Official event day | An event stepped to Official (first day of each run) | No |
| 4 | Leave/Shutdown | Special PTO | No |
| 5 | Pre-approved | Special PTO | Yes |
| 6 | PTO day | A Maxxer Day or a chevron day (section 2) | Yes |
| 7 | Workday | None of the above | - |

Past days and days before the Starting Date are outside every rule: nothing is placed on them.

## 2. Maxxer Days, breaks, cards and the box

| # | Rule |
|---|---|
| D1 | **A PTO day is a Maxxer Day or a chevron day.** A Maxxer Day is a PTO day that is a Reminder day (it carries a reminder), an Event day (it carries an event that is On Planner), or a Hand day (clicked on the calendar, or placed by Auto-plan as a long weekend). A chevron day is a workday a chevron bought. |
| D2 | **PTO on a reminder's or an On Planner event's workday is that Maxxer Day however it got there** (M8): a calendar click, the reminder's PTO button, a step in Day details or Events, a chevron of any card, Auto-plan. |
| D3 | **A break is a run of days off in a row. Every anchor in it has its own card** (Lief, chat 45). An **anchor** is: a block of regular days off that holds a holiday, an Official day, a short Leave/Shutdown or Pre-approved run, or a reminder or On Planner event on a regular day off (one card for the block); a Reminder day; an Event day; a run of Hand days with only plain days off between them. A chevron day is no anchor. A break with no anchor has no card. No card inside a long Leave/Shutdown. |
| D4 | **A card at rest** has no PTO reserved. There are two kinds, each its own card: a reminder on a workday with no PTO, and an On Planner event on a workday with no PTO (section 0). There is no Hand card at rest: a Hand card exists exactly while its days are PTO. A card at rest marks nothing on the calendar, has no PTO request, is not a stop to any chevron, and is not used by Auto-plan. |
| D5 | **PTO landing on the day of a card at rest makes that card active** (D2). |
| D6 | **A chevron day belongs to one card, and keeps the side it was bought from** (chat 47, R18): a forward chevron's day belongs to the card before it, a back chevron's to the card after it. A chevron day that an unbroken run of its card's days no longer reaches, or whose card is gone or at rest, becomes a Hand day (M7), so it has a card. |
| D7 | **Cards never merge** (Lief, chat 47; this replaces the mirrors of chat 45). A card holds its own days and no other: its anchor's days and its chevron days. A chevron that reaches another card stops beside it (C4) and takes nothing from it. Hand days become one card only by standing next to each other on the calendar (D3, R16). Every PTO day belongs to exactly one card, so every card on the calendar has its one card in the pane. |
| D8 | **Names.** A card is always named for its own anchor: the holiday, the reminder, the event, or for Hand days the month of the first one (January Break). A card at rest adds its date. A break with more than one card has one title, on its box (D10) and in PTO Requests, named again whenever the break changes (R15): a holiday is primary, so it comes first. A name the user typed in PTO Requests stays. |
| D9 | The cards are worked out from the calendar after every change. One thing is kept and saved: the side each chevron day was bought from (D6). |
| D10 | **The box** (Lief, chat 47). The cards of a break that has more than one card sit in one box in the pane, in date order, "indicating they are one long break". The box carries the break's title (D8) and the break's figures: days off, first and last day, PTO days, days off per PTO day. They equal its PTO request and the sum of its cards (C6). The box has no control of its own. A card alone in its break has no box (R21). Its look is a tinted band in the break green (look C of `mockups/pto-209-superset.png`; Lief, chat 47). |

## 3. The centre and the chevrons

| # | Rule |
|---|---|
| C1 | **The centre is the card's anchor**: the anchor and the regular days off that touch it; for a Hand card, its Hand days and the plain days off between and beside them. The PTO days inside the centre are the card's Maxxer Days. |
| C2 | **A holiday card with nothing bought reads its block with 0 PTO days** ("3 days off, 0 PTO days"), centre selected, no chevron lit. No centre and no first chevron is ever taken for the user. |
| C3 | **Chevrons count outward from the two ends of the centre**, up to three a side. A chevron buys the whole run of workdays beyond the edge and rests on the far end of the next days off. It does not rest beside a single workday: it buys that day too. The second and third chevron buy at least two workdays. This is the ladder as built (`tools/tests/engine.js`). A single workday beside the centre is the first chevron of its side. **A chevron takes days on its own side only** (Lief, chat 45, v0.7.55). (Auto-plan's own ladder is unchanged and still takes such a day with either side.) |
| C4 | **Stops** (M2; Lief, chats 45 and 47). A stop is the next holiday, Official day, Leave/Shutdown or Pre-approved run, anchor on a regular day off, or PTO day of another card, back or forward. **A side offers chevrons only as far as the first stop, and none past it**: the chevron that reaches the stop is the last of its side ("there is no crossing a Maxxer Day at this time"). A card standing against another card has no chevron on that side. A plain run of regular days off is not a stop. **When a chevron reaches a stop the two cards are in one break and share a box (D10); neither card changes the other** ("it stops and does not absorb the card"). A card at rest is not a stop (D4, R23): a chevron buys across its day, which wakes that card (D5), and the days bought beyond it are that card's (D6). |
| C5 | **Lit.** The chevrons of a side are lit as far as the card holds chevron days on that side. A chevron that holds fewer days than its full step is lit and reads the days it holds (M7): it is never partly lit and never folded into the centre. |
| C7 | **Every card offers both sides**, each as far as its first stop (C4). (The outside-chevrons-only rule of v0.7.50 went with the mirrors.) |
| C6 | **Figures.** A card reads only the days it holds (Lief, chat 47, v0.7.58): from its first own day to its last, its days off, its PTO days and days off per PTO day. Plain days off after its last day are its own, up to the next card; plain days off before its first day are its own only when no card stands before them. Another card's PTO day or block of days off is never counted, so **the cards of a band add up to the band** (D10). A card at rest reads what its centre would hold. A chevron under the pointer reads what its card would read after that click. The balance warning on a chevron counts only the days that chevron would add. |

## 4. Clicks in the PTO Maxxer pane

A click on a card changes that card's days and no other card's (Lief, chat 47).

| # | Click | Result |
|---|---|---|
| A1 | A chevron that is not lit | The card takes every chevron up to that one on that side, as its chevron days. The other side stays as it is. On a card at rest the centre's own day is taken too ("clicking a chevron will always activate a center and relative chevrons"). |
| A2 | The outermost lit chevron of a side | That side steps down one chevron; its days are released. A step down never takes a day. |
| A3 | The centre of a card that holds PTO days | **Every PTO day of that card is released, and no other card's** (Lief, chat 47, v0.7.58: "the center of a break should release the PTO days of that break"): its chevron days and its own Maxxer Days. A reminder or event card stays, at rest (the event reads On Calendar). **A Hand card has then no days and leaves the pane**, as on a calendar click (K2). A holiday card releases its chevron days and stays. |
| A4 | The centre of a card at rest | Its own day is taken, and nothing else ("clicking a center will never activate a chevron"). |
| A5 | The centre of a holiday card with no chevron days | Nothing. A holiday is never unselected, here or on the calendar. |
| A6 | Any click in this pane | **No card is removed from the pane by a click in it**, a chevron that reaches another card included, **except a Hand card by its own centre** (A3). A card leaves only by the calendar, PTO Requests, Day details, the Events tab or Inputs. |

## 5. Clicks on the calendar and in PTO Requests

Workdays only. A day off, a holiday and a past day do nothing.

| # | Click | Result |
|---|---|---|
| K1 | A free workday | It becomes PTO: a Hand day, or by D2 the reminder's or the On Planner event's own day. It has a card, a calendar mark and a PTO request. If the day belongs to a card at rest, that card is active again (D5). |
| K2 | A Hand day | Released. A Hand card goes with its last Hand day; it is not kept at rest. Any chevron days the card held follow D6. |
| K3 | A Reminder day | Released. The reminder stays on the calendar, its PTO box in Inputs is unchecked, and its card stays, at rest. Two states only. |
| K4 | An Event day | Released. The event steps down to On Calendar and its card goes. It cannot be selected again as the event from the calendar, only from Day details or the Events tab: a new calendar click makes a Hand day. If the event still holds another PTO day (a second year), it stays On Planner and the clicked day's card stays at rest. |
| K5 | A chevron day | Only that day is released (M7). Days nearer the card stay as that chevron, now shorter (C5). Days beyond it are cut off from their card and become Hand days with a card of their own (D6). |
| K6 | An Auto-tagged day | As above for its kind, and the rest of that break loses its Auto tag (a break changed by hand is the user's). |
| K7 | Reset in PTO Requests | Every PTO day is cleared as if clicked (K2 to K5). Pre-approved and Leave/Shutdown stay. |
| K8 | Remove one PTO Requests card | The PTO days of that break are cleared as if clicked. |

## 6. Day details, the Events tab and Inputs

| # | Rule |
|---|---|
| E1 | **To On Planner.** The event gains a PTO Maxxer card (selected), its day on the calendar and a PTO request, and uses a PTO day: on its workdays in the years the Events pills show, or from Day details the open day. If the day touches another break, its card shares that break's box (D10). |
| E2 | On a regular day off an On Planner event needs no PTO; it is an anchor of its break's card. |
| E3 | **To Holiday (Official).** The event gains a ticked line in Employer Holidays, its day becomes a day off and anchors a card. It uses no PTO day and has no PTO request; the PTO day it held at On Planner is released. |
| E4 | **Stepping down in Day details or Events is the reverse.** From On Planner: the card, the day and the request go. From Holiday: the Employer Holidays line and the day off go. PTO placed by hand on a day before the event became a Holiday comes back when it leaves (as built, v0.7.42). |
| E5 | **On Planner with no PTO day** (section 0, D4): reached by the card's centre (A3), by unticking the event's line in Employer Holidays (as built), and by an event that loads On Planner on a workday. It reads On Calendar; its card is at rest. The next step in Day details or Events, the card's centre, or PTO landing on the day makes it On Planner. |
| E6 | A recurring event's step moves every instance. None and Default on a row pill act as a step down for what they demote. |
| E7 | A US holiday steps Official, Off, On Calendar, On Planner, Official, and at On Planner it is an event like any other (E1, E5, K4). At Official it is a holiday (kind 2). |
| E8 | **Reminders.** The PTO button in Inputs is the calendar click on the reminder's workdays (K1, K3). A reminder cleared, switched to another year or removed releases its own PTO day and its card goes; the other days of that break stay and follow D6. |

## 7. Auto-plan

The algorithm is not changed by this file (Lief, chat 43: no Auto-plan change until the card functions are final; his review is
PTO-201). What changes is what it sees, by M9.

| # | Rule |
|---|---|
| U1 | A run first removes every Auto-tagged day, then plans. It never moves or removes any other day. Undo ("Remove Auto-plan's days") removes every Auto-tagged day: the page is as it was before Auto-plan placed anything. |
| U2 | **It builds on Maxxer Days, Hand days included** (M9): it may take the chevrons of every card that is not at rest, from where the card stands outward. Among plans that use the same number of days, one that extends a break holding a Maxxer Day is preferred. |
| U3 | It does not use a card at rest, and it never places PTO on a day of a card at rest unless a chevron buys across it (D2, D5). |
| U4 | A chevron it takes is a chevron day with the Auto tag, and belongs to the card on its side (D6). A long weekend that is no card's chevron is a pair of Hand days with the Auto tag, and so has a card. |
| U5 | **Long weekend** (PTO-196): for a block of days off, the most days off in a row that up to two PTO days can make, on either side or one each side. Fewer PTO days wins a tie, then the earlier date. Where that costs two days the best one-day long weekend is on offer too. A long weekend is never offered against a break that has a card: that card's chevrons are the offer there. |
| U6 | Every available day in the years shown is used, up to Days to Use/Year, unless no-stranding or accrual prevents it; the message line says how many were not placed and why. On Accrued, nothing is placed ahead of accrual. |
| U7 | The four strategies differ only in which break lengths they prefer (`settings.tsv`). The result depends only on what is on the page when Run is clicked. |

## 8. The cases

`tools/tests/page.js` drives the real page in headless Chrome through its own controls, with the clock held at 11/26/2026.
Every case starts from Reset and a reload, on the defaults: Mon-Fri, Federal holidays, 2027 and 2028 cards listed, the Events
pills on 2027. Each row is one click and what must be true after it. "Reads" is the card's three lines. The New Year's card is
the card of Fri 01/01/2027 to Sun 01/03/2027. Dates are 2027.

**Checked after every click of every case, and after every action of the generated sweep:**

| # | Invariant |
|---|---|
| I1 | No PTO on a day off, a past day or a day outside the window. The calendar draws exactly the PTO days. |
| I2 | Every PTO day belongs to exactly one card: a Maxxer Day to its own card, a chevron day to the card it was bought from (D6). No card holds another card's day. The cards of a break with more than one card are in one box, and no other card is in a box (D10). After every click in the PTO Maxxer pane, every card that was listed is still listed (A6). |
| I3 | Every card with PTO days reads the days it holds as a direct count (C6). Every band reads its break as a direct count on the calendar as drawn (days off, PTO days, ratio), equals its PTO request, and equals the sum of its cards. An active card's centre is selected. |
| I4 | A card at rest has no PTO on its days and its centre is not selected (D4). |
| I5 | Header Selected equals PTO plus Pre-approved for the year. PTO Requests cards hold every PTO day exactly once. |
| I6 | A reminder's PTO box is on exactly when its workdays are PTO. An event on a workday reads On Planner exactly when it is On Planner and its day is PTO (E5). |
| I7 | No chevron click and no Auto-plan result leaves a single workday alone beside the break it made (C3). One exception (C4): a chevron ends at a stop, so a single workday on the far side of the stop it reached is left to the joined cards, whose first chevron it is. |
| I8 | An Auto-plan run leaves every untagged day as it was; Undo leaves the page as it was; two runs in a row give the same plan. |
| I9 | Save and reload returns the page as it was. |

### P1 (PTO-193). An event promoted on Wed 01/06 (Lief's sequence 3)

| # | Click | Expected |
|---|---|---|
| 0 | Start | New Year's card reads 3 days off, Jan 1 - Jan 3, 0 PTO days; centre selected; no chevron lit. No card for 01/06. No box. |
| 1 | Day details of 01/06: World Day of War Orphans, once | It reads On Calendar. No PTO, no card. |
| 2 | The same row again | It reads On Planner. 01/06 is PTO. Selected 1. PTO Requests: one card, 1 PTO day. A new card reads 1 day off, Jan 6 - Jan 6, 1 PTO day, centre selected. New Year's card as at 0, and it offers one forward chevron: Jan 1 - Jan 5, 5 days off, 2 PTO days. No box. |
| 3 | New Year's card, first forward chevron | PTO: 01/04, 01/05, 01/06. New Year's card reads 5 days off, Jan 1 - Jan 5, 2 PTO days, 2.5x; first forward chevron lit, and no other forward chevron. The event's card is unchanged: 1 day off, Jan 6 - Jan 6, 1 PTO day; no back chevron; two forward chevrons. One box holds both cards: New Year's + World Day of War Orphans Break, 6 days off, Jan 1 - Jan 6, 3 PTO days, 2x. PTO Requests: one card, 3 PTO days, the same title. |
| 4 | The event's card, first forward chevron | PTO: 01/04 to 01/08. The event's card reads 5 days off, Jan 6 - Jan 10, 3 PTO days, 1.7x; first forward chevron lit. New Year's card as after 3. The box reads 10 days off, Jan 1 - Jan 10, 5 PTO days, 2x. PTO Requests: one card, 5 PTO days. |
| 5 | The New Year's card's centre | Its chevron days go: 01/04, 01/05. PTO: 01/06, 01/07, 01/08. New Year's card as at 0. The event's card as after 4, and it now offers one back chevron. No box. The event reads On Planner. |
| 6 | The event's card's centre | No PTO days. Selected 0. PTO Requests empty. The event's card is listed, at rest, reading 1 day off, Jan 6 - Jan 6, 1 PTO day. Day details reads On Calendar for the event. |
| 7 | The event's card's centre | PTO: 01/06 only. The event reads On Planner. As after 2. |
| 8 | Calendar, 01/06 | No PTO days. The event reads On Calendar. Its card is gone. |
| 9 | Calendar, 01/06 | PTO: 01/06, a Hand day with a card. The event still reads On Calendar. |

### P2 (PTO-195). A day clicked on the calendar, Wed 01/06 (Lief's sequence 1)

| # | Click | Expected |
|---|---|---|
| 1 | Calendar, 01/06 | 01/06 is PTO. Selected 1. PTO Requests: one card, 1 PTO day. A new card, January Break, reads 1 day off, Jan 6 - Jan 6, 1 PTO day, centre selected. New Year's card reads 3 days off, 0 PTO days, and offers one forward chevron. |
| 2 | New Year's card, first forward chevron | PTO: 01/04, 01/05, 01/06. New Year's card reads 5 days off, Jan 1 - Jan 5, 2 PTO days, 2.5x; first forward chevron lit. The Hand card is unchanged, with no back chevron. One box: New Year's + January Break, 6 days off, Jan 1 - Jan 6, 3 PTO days, 2x. |
| 3 | The Hand card, first forward chevron | PTO: 01/04 to 01/08. The Hand card reads 5 days off, Jan 6 - Jan 10, 3 PTO days, 1.7x; first forward chevron lit. The box reads 10 days off, Jan 1 - Jan 10, 5 PTO days, 2x. |
| 4 | The Hand card's centre | Its days go: 01/06, 01/07, 01/08. PTO: 01/04, 01/05. The Hand card is gone, nothing at rest. New Year's card as after 2. No box. PTO Requests: one card, 2 PTO days. |
| 5 | Calendar, 01/06 | PTO: 01/04, 01/05, 01/06. The Hand card is back: 1 day off, 1 PTO day. The box as after 2. |
| 6 | The New Year's card's centre | 01/04 and 01/05 go. PTO: 01/06 only. No box. |
| 7 | New Year's first forward chevron, the Hand card's first forward chevron, then calendar, 01/06 | PTO: 01/04, 01/05, 01/07, 01/08. New Year's card reads 5 days off, Jan 1 - Jan 5, 2 PTO days, 2.5x; first forward chevron lit. 01/07 and 01/08 are Hand days now (D6): one Hand card reads 4 days off, Jan 7 - Jan 10, 2 PTO days, 2x. No box. |

### P3 (PTO-195). A reminder on Wed 01/06 (Lief's sequence 2, and his test of v0.7.48)

| # | Click | Expected |
|---|---|---|
| 0 | Inputs: add the reminder Birthday on 01/06 | No PTO. The reminder shows on 01/06. Its card is listed, at rest, reading 1 day off, Jan 6 - Jan 6, 1 PTO day. Its PTO box is off. |
| 1 | Calendar, 01/06 | 01/06 is PTO. The PTO box is on. PTO Requests: one card, 1 PTO day. The Birthday card's centre is selected. The New Year's card offers one forward chevron: Jan 1 - Jan 5, 5 days off, 2 PTO days. |
| 2 | New Year's card, first forward chevron | PTO: 01/04, 01/05, 01/06. New Year's card reads 5 days off, Jan 1 - Jan 5, 2 PTO days. The Birthday card is unchanged. One box: New Year's + Birthday Break, 6 days off, Jan 1 - Jan 6, 3 PTO days, 2x. |
| 3 | The Birthday card, first forward chevron | PTO: 01/04 to 01/08. The Birthday card reads 5 days off, Jan 6 - Jan 10, 3 PTO days, 1.7x; first forward chevron lit. The box reads 10 days off, Jan 1 - Jan 10, 5 PTO days, 2x. |
| 4 | The New Year's card's centre | PTO: 01/06, 01/07, 01/08. The PTO box is on. New Year's card reads 3 days off, 0 PTO days. The Birthday card as after 3. No box. |
| 5 | The Birthday card's centre | No PTO days. The PTO box is off. The reminder still shows on 01/06. The Birthday card is listed, at rest. |
| 6 | The Birthday card's centre | PTO: 01/06 only. The PTO box is on. |
| 7 | New Year's first forward chevron, then the Birthday card's first forward chevron | As after 3. |
| 8 | Calendar, 01/06 | PTO: 01/04, 01/05, 01/07, 01/08. The PTO box is off. The Birthday card stays, at rest. New Year's card reads 5 days off, Jan 1 - Jan 5, 2 PTO days, 2.5x; first forward chevron lit. 01/07 and 01/08 are Hand days with a card: 4 days off, Jan 7 - Jan 10, 2 PTO days, 2x. |

Also (M8, R23), from step 0 with the reminder at rest: **the New Year's card's first forward chevron** buys the whole week, 01/04 to
01/08 (a card at rest is not a stop). 01/06 is the reminder's day: the PTO box is on and the Birthday card is active. 01/04 and 01/05
are the New Year's card's (5 days off, Jan 1 - Jan 5, 2 PTO days, first forward chevron lit); 01/07 and 01/08 are the Birthday card's
(5 days off, Jan 6 - Jan 10, 3 PTO days, first forward chevron lit). The box reads 10 days off, Jan 1 - Jan 10, 5 PTO days, 2x.

### P4 (PTO-193). The centre of each card of a boxed break

From P1 after click 3. **The event's card's centre** releases 01/06 only (the card has no chevron days): 01/04 and 01/05 stay the
New Year's card's, which reads 5 days off, 2 PTO days; the event's card stays, at rest, the event reads On Calendar, and there is no
box. The event's card's centre then takes 01/06 only. **The New Year's card's centre**, from the same start, releases 01/04 and 01/05
only: 01/06 stays, the event's card reads 1 day off, 1 PTO day, and the event reads On Planner. A second click on the New Year's
card's centre does nothing (A5).

### P5 (PTO-197). One break, one set of figures

A card reads its own days and the box reads the break. P1 after click 4: the cards read 5 days off, 2 PTO days and 5 days off, 3 PTO
days; the box and the PTO request both read 10 days off, 5 PTO days. A box and its PTO request cannot differ (I3).

### P6 (PTO-198). New Year's, the event and MLK in one break

| # | Click | Expected |
|---|---|---|
| 1 | P1 through click 4 | The event's card offers two forward chevrons, the first lit, the second reaching MLK Day, and no third. The MLK card reads 3 days off, Jan 16 - Jan 18, 0 PTO days. |
| 2 | The event's card, second forward chevron | PTO: 01/04 to 01/08 and 01/11 to 01/15. New Year's card: 5 days off, Jan 1 - Jan 5, 2 PTO days. The event's card: 10 days off, Jan 6 - Jan 15, 8 PTO days, both forward chevrons lit. The MLK card: 3 days off, Jan 16 - Jan 18, 0 PTO days, no back chevron. One box holds the three: January Break, 18 days off, Jan 1 - Jan 18, 10 PTO days, 1.8x: the sum of its cards. |

### P7 (PTO-199). Auto-plan from P5

From P1 after click 3, each of the four strategies has 01/07 and 01/08 on offer as the event's card's first forward chevron, and takes
them: Auto-plan still reads the break as a whole, and a day it takes goes to the card on its side (D6). 01/04, 01/05 and 01/06 are unchanged.

### P8. Auto-plan builds on a reminder day

With a reminder taken as PTO on 01/06, on 08/11 or on 10/20, every strategy places at least one day in the reminder's break,
and the reminder's day is unchanged.

### P10 (PTO-201). A strategy prefers its own lengths all year

2027 only, War Orphans On Planner, a reminder taken as PTO on 05/12. With 10 days, Weeks takes 01/04, 01/05, 01/07, 01/08 and
05/10, 05/11, 05/13, 05/14 (two weeks; Lief, chat 43: the optimal set). With 15 days, every break Weeks builds is 6 to 11 days
off and every break Long weekends builds is 3 to 5 (U7). Found broken on v0.7.57 and v0.7.58, fixed at v0.7.59.

### P9. The engine and Auto-plan cases

The 22 engine cases and the 17 Auto-plan cases pass unchanged: the ladder itself is not changed. The page asks the ladder for a
centre with nothing bought (C2), so a single workday beside a holiday is the first chevron and no longer part of the centre.

### More cases

| Case | Clicks | Expected |
|---|---|---|
| N1 (M7) A chevron day clicked off | New Year's first forward chevron; calendar 01/06 | First: 10 days off, Jan 1 - Jan 10, 5 PTO days, 2x; first forward chevron lit. Then: only 01/06 is released; New Year's reads 5 days off, Jan 1 - Jan 5, 2 PTO days, 2.5x, first forward chevron lit; 01/07 and 01/08 are Hand days with a card reading 4 days off, Jan 7 - Jan 10, 2 PTO days, 2x. Then New Year's first forward chevron (the outermost lit) releases 01/04 and 01/05. |
| N2 (A3) A Hand card's centre | Calendar 01/06; its card's centre; reload; calendar 01/06 | After the centre: no PTO, no card for 01/06, nothing kept at rest. After the reload: the same. After the calendar click: PTO, a card. |
| N3 (K7) Reset | Calendar 01/06; its card's centre; calendar 02/03; Reset in PTO Requests | No PTO days and no Hand card. |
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
day and the click back, Reset, a PTO Requests card removed, each Auto-plan strategy twice and Undo, save and reload. I1 to I9 are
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
| R9 | The ladder keeps three chevrons a side. Where a single workday sits beside the centre it is the first chevron of its side (C3). (Reversed in part by Lief at v0.7.55: a chevron on the other side does not take that workday.) |
| R10 | "The first stop is the next Maxxer day (holiday or other) or non-working day" (Lief, chat 45): a chevron ends at the next non-working day or Maxxer Day, as the ladder already did; a side's ladder ends at the first holiday or Maxxer Day. A plain weekend ends one chevron and is not the end of the side, so New Year's still reaches MLK Day in two chevrons. |
| R12 | A regular day off that holds an anchor (a reminder or an On Planner event on a weekend) has a card, so it is a stop (M2: "any block that has its own card"). |
| R13 | A chevron ends at a stop even where that leaves a single workday on the far side of the stop (I7's exception). A step down never takes a day (A2). |
| R15 | In a break's title (the box and PTO Requests) the holidays come first, then the named Maxxer cards and the runs of Hand days (each the month of its first day), in date order; three names or more read as the month. Days bought by a chevron add no name. |
| R16 | "Calendar cards can be merged with other adjacent calendar created cards" (Lief, chat 47) is read as D3: Hand days that stand next to each other on the calendar are one card. Two Hand cards joined by a chevron's days stay two cards in one box: a chevron merges nothing. |
| R17 | A card's centre releases every PTO day of that card, however each day was taken (A3). Lief, chat 47, on v0.7.57: "the center of a break should release the PTO days of that break"; the calendar cards' centres "need to be re-enabled". Read as v0.7.54: the Hand card then leaves the pane. |
| R18 | Which card holds a chevron day is kept as the side it was bought from (D6), since two cards can each buy the days between them. It is saved with the plan. The alternative, nothing kept and the days lit on both facing cards, is a small mirror. |
| R19 | Reset and a PTO Requests card's x still clear every PTO day of the break, calendar days included (K7, K8). |
| R20 | A long weekend Auto-plan places is a pair of Hand days (U4): its card's centre releases them, as any Hand card's. |
| R21 | A card alone in its break has no box (D10). |
| R22 | Plain days off between two cards are counted by the earlier card (C6), so every day off of a break is counted once. A chevron under the pointer reads its card after the click, so a chevron that reaches a holiday does not count the holiday's days: the band does. |
| R23 | A card at rest is still not a stop (D4; M8, Lief, chat 43). A chevron that buys across it wakes it, and the days bought beyond it are that card's (D6). The reversal, a card at rest as a stop, is one line. |

## 10. Not covered here

PTO-200 (a card with no PTO day for Leif Erikson Day) is its own exception and is recorded when it is built. PTO-201 is Lief's
Auto-plan review. PTO-202 is the 2028 calendar staying on screen.
