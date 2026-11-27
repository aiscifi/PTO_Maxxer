# PTO rules: who holds each PTO day (PTO-195)

The single source for how PTO days, PTO Maxxer cards, events, reminders and Auto-plan act on one another.
Written in chat 42 (11/26/2026) from the page as it stands at v0.7.46 and from the decisions already on record.
**Status: proposed. Nothing here is built.** The page is rebuilt to this file and tested against it; where the
page and this file disagree after that build, this file wins or is corrected in the same commit.

Lief reviews this file for direction, not case by case (chat 42). The cases are generated and checked by the
test in section 8, not read by a person. Section 9 lists the six points where this file changes a behavior he
has seen or settled; everything else restates what is already built and approved.

Event states (Official, On Planner, On Calendar, Off) and what each shows are in `docs/tiers.md` and are not
repeated here. The card ladder (which days each chevron reaches) is the engine tested by `tools/tests/engine.js`
and is not changed by this file, except for rule C1.

## 1. What a day is

Every day in the window is exactly one of these. Kinds 1 to 5 are "days off"; a card never buys one.

| # | Kind | Set by | Uses PTO balance |
|---|---|---|---|
| 1 | Schedule day off | Your Schedule | No |
| 2 | Holiday | A US holiday that is on in Employer Holidays | No |
| 3 | Official event day | An event stepped to Official (first day of each run) | No |
| 4 | Leave/Shutdown | Special PTO | No |
| 5 | Pre-approved | Special PTO | Yes |
| 6 | PTO day | Anything in section 2 | Yes |
| 7 | Workday | None of the above | - |

Past days and days before the Starting Date are outside every rule: nothing is placed on them.

## 2. Who holds a PTO day

Every PTO day has exactly one holder, recorded when the day is placed. This one record replaces the page's
separate lists (`MAJPTO`, `MAJHELD`, `AUTO`, `SUGPICK`, `SUGHELD`, and the reminder-day special case).

| Holder | The day was placed by | Auto tag |
|---|---|---|
| Hand | A click on the calendar | never |
| Card (a named card) | A chevron or the centre of that PTO Maxxer card; or Auto-plan taking a step of that card | yes, when Auto-plan placed it |
| Event (a named event) | Stepping the event, or a US holiday, to On Planner | never |
| Reminder (a named reminder) | The reminder's own day taken as PTO | never |
| Auto | An Auto-plan long weekend that is no card's step | always |

Anchor holders are Event and Reminder: the day is the reason its card exists.

## 3. Holder rules

| # | Rule |
|---|---|
| H1 | One holder per PTO day. A day that stops being PTO has no holder. |
| H2 | A holder changes only by H3, H4, H5 or A4. |
| H3 | **Promotion takes the day over.** Stepping an event to On Planner, or taking a reminder's day, makes that day Event or Reminder held even if Hand, a Card or Auto held it. The earlier holder is remembered. |
| H4 | **Demotion returns it.** When the event or reminder lets the day go by a step in the Events lists, the day returns to the remembered holder if there was one, and otherwise stops being PTO. |
| H5 | **Adoption.** After any change, if the Hand days in one break are exactly a step of a card whose block that break covers, and that card holds nothing, the card takes those days as its holder. The bars then stand at that step. |
| H6 | A day that becomes a day off (kind 1 to 5) stops being PTO. PTO placed by hand on a day an event later makes Official comes back as Hand when the event leaves Official (as built, v0.7.42). |

## 4. Card rules

| # | Rule |
|---|---|
| C1 | **Edges.** To a card, every day off and every PTO day it does not hold is an edge. A chevron stops at an edge and never buys it; the next chevron continues on the far side. |
| C2 | A card buys only workdays. The days it buys are held by that card. |
| C3 | **Taken.** A card reads as taken when it holds at least one day; an Event or Reminder card also when its anchor day is PTO. No other break lights a card. |
| C4 | **Giving back.** The centre, or stepping a chevron down, releases only days that card holds. On an Event or Reminder card the centre also gives back the anchor day; the card stays, untaken, and the event stays On Planner. A second click takes it again. |
| C5 | **Figures.** A card shows the whole break its block sits in: first and last day off, total days off, every PTO day in it whoever holds it, and the ratio of the two. Every card in one break shows the same figures. |
| C6 | The balance warning on a chevron counts only the days that chevron would add. |
| C7 | **Which cards exist** (as built): one per block of days off that holds a holiday or Official day; one per short Leave/Shutdown or Pre-approved run with no holiday in its block; one per reminder (on a day off: its block; on a workday: only while its day is PTO or was given back from its centre); one per On Planner event on the same terms as a reminder. No card inside a long Leave/Shutdown. |
| C8 | **Names** (as built): Official names first, then On Planner, by date; the first two; three or more Official give the month. |
| C9 | No step strands a single workday, except one the schedule itself leaves alone (as built). |

## 5. Calendar and PTO Requests rules

| # | Action | Result |
|---|---|---|
| K1 | Click a workday | It becomes PTO, held by Hand. Then H5. |
| K2 | Click a Hand day | It stops being PTO. |
| K3 | Click a Card day | It stops being PTO. If what the card still holds is one of its steps, the bars stand there; if not, the rest pass to Hand and the card is at rest. |
| K4 | Click an Auto-tagged day | It stops being PTO. The rest of that break loses its Auto tag (as built: a break changed by hand is the user's). |
| K5 | Click an Event day | It stops being PTO and the event steps down to On Calendar (as built). The card goes with it. |
| K6 | Click a Reminder day | It stops being PTO. The reminder's card goes, as a workday reminder without PTO has none (as built). |
| K7 | Reset in PTO Requests | Every PTO day is cleared as if clicked: K2 to K6 apply to each. Pre-approved and Leave/Shutdown stay. |
| K8 | Remove one PTO Requests card | The PTO days of that break are cleared as if clicked. |

## 6. Event rules that touch PTO (as built, restated)

| # | Rule |
|---|---|
| E1 | A step to On Planner requests PTO on the event's workdays in the years the Events pills show (from Day details: the open day). Those days are Event held (H3). |
| E2 | On a regular day off an On Planner event needs no PTO; it has a card unless a holiday already anchors that block. |
| E3 | A step from On Planner (to Official, or onward) lets the day go by H4. None and Default on a row pill do the same for what they demote. |
| E4 | A recurring event's click moves every instance. |
| E5 | A US holiday at On Planner is an Event holder like any other. At Official it is a holiday (kind 2). |

## 7. Auto-plan rules

| # | Rule |
|---|---|
| A1 | A run first removes every Auto-tagged day, then plans. It never moves or removes any other day. Undo restores the state before the run. |
| A2 | **What it builds on.** Event and Reminder days, Pre-approved days, and any card that is already taken: it may take that card's further chevrons. |
| A3 | **What it plans around.** Hand days: it offers nothing that would join a break holding a Hand day or leave one workday beside it. |
| A4 | A card step it takes is held by that card with the Auto tag; a long weekend that is no card's step is held by Auto. |
| A5 | **Long weekend** (PTO-196): for a block of days off, the most contiguous days off that up to two PTO days can make, on either side or one each side. Fewer PTO days wins a tie, then the earlier date. |
| A6 | Every available day in the years shown is used, up to Days to Use/Year, unless A3, C9 or accrual prevents it; the message line says how many were not placed and why (as built). |
| A7 | On Accrued, nothing is placed ahead of accrual (as built). |
| A8 | The four strategies differ only in which break lengths they prefer (`settings.tsv`). All four see the same offers. |
| A9 | The result depends only on what is on the page when Run is clicked, never on earlier runs or their order. |

## 8. The test (replaces spot checks)

Kept in `tools/tests` and run on every commit. It drives the real page headless. Cases are generated, not listed.

**Generated from:**
- Schedule: Mon-Fri, 4x10, 9/80, 2-2-3.
- Block: a holiday on each weekday; two holidays in one week; a holiday at a year boundary.
- A second holder (none, Hand, Event, Reminder, Auto, Pre-approved, another card) on each workday within five workdays of the block.
- Action: every chevron; centre on and off; a calendar click on every held day; Reset; every event step; each Auto-plan strategy, twice; Undo; save and reload.

**Checked after every action:**

| # | Invariant |
|---|---|
| I1 | Every PTO day has exactly one holder; no holder without a PTO day. |
| I2 | No PTO on a day off, a past day or a day outside the window. |
| I3 | A card action changes only days that card holds or buys. |
| I4 | Give back, then take again: the page is as it was. |
| I5 | All cards in one break show the same days off, PTO days and ratio, equal to a direct count on the calendar. |
| I6 | Header Selected equals PTO plus Pre-approved for the year; PTO Requests cards hold every PTO day exactly once. |
| I7 | No card step and no Auto-plan result strands a single workday (C9). |
| I8 | An Auto-plan run leaves every untagged day as it was; Undo restores the page. |
| I9 | Two Auto-plan runs in a row give the same plan; so does a run after any other strategy. |
| I10 | Save and reload returns every holder. |
| I11 | An On Planner event on a workday has its day PTO, or was given back from its card's centre; never neither. |
| I12 | **Order does not matter.** The same choices made in a different order end in the same days, holders, cards and figures. |

**Pinned cases** (his reports; each must hold by name):

| Case | Setup | Expected |
|---|---|---|
| P1 (PTO-193) | World Day of War Orphans On Planner, Wed 01/06/2027 | New Year's first future chevron takes 01/04, 01/05; the second adds 01/07, 01/08 |
| P2 (PTO-195) | Hand PTO on Wed 01/06/2027 | Same chevrons as P1 |
| P3 (PTO-195) | A reminder on Wed 01/06/2027, its day taken | Same chevrons as P1; the reminder card's centre reads on |
| P4 (PTO-193) | P1, then New Year's centre gives back | 01/06 and the event's card stay |
| P5 (PTO-197) | P1 with the first chevron taken | Both cards read 6 days off, 3 PTO days, 2x |
| P6 (PTO-198) | New Year's, the event and MLK joined, 01/01 to 01/18/2027 | All three cards read 18 days off, 10 PTO days, 1.8x |
| P7 (PTO-199) | P5 | Every strategy can take 01/07, 01/08 |
| P8 | Any strategy with a reminder day taken | The plan builds on it (Weeks included) |
| P9 | The existing 22 engine and 17 Auto-plan cases | Unchanged, apart from PTO-196 |

## 9. Where this file changes what is built

Recommended defaults. Each is one line to reverse.

| # | Today | This file | Why |
|---|---|---|---|
| D1 | Chat 32: any break with PTO over a card's block lights the card, whoever placed it | C3 and H5: a card is taken by what it holds; a hand-made break lights it only when it equals a step | One rule for edges (P1 to P3) needs days to have owners; a break that fits no step has no bar to show |
| D2 | A card counts the break's PTO less days other cards hold (2 against 3) | C5: every card in a break shows the same whole-break figures | His reading in PTO-197; the figure describes the time off, not the bookkeeping |
| D3 | A reminder's PTO day stays when its card is given back; its day is not an edge | C1, C4: reminders act exactly as On Planner events do | Removes the last special case; his P3 expectation |
| D4 | Hand PTO placed before a promotion stays the user's; the promotion does not take it | H3, H4: promotion takes the day over and demotion returns it | Needed for I12 |
| D5 | Auto-plan plans around every break the user made | A2, A3: it extends a taken card and builds on anchors; it plans around Hand days only | PTO-199 |
| D6 | Long weekend: a block of days off plus the one workday beside it | A5 | PTO-196, his definition |

## 10. Not covered here

The Extended result he saw (11/08-11/12 and five single days) was not reproduced. A9 and I9 are aimed at it;
if it recurs after the build, the Auto-plan message line, the Days value and the year pills are the evidence needed.
PTO-200 (a card with no PTO day) is its own exception and is recorded when it is built.
