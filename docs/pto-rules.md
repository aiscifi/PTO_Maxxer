# PTO rules: event states, and who holds each PTO day (PTO-172, PTO-195)

The single source for how PTO days, PTO Maxxer cards, events, reminders and Auto-plan act on one another.
Written in chat 42 (11/26/2026) from the page as it stands at v0.7.46 and from the decisions already on record.
**Notice, 11/27/2026: sections 1 to 8 are to be rewritten to the Maxxer Day model (one card per break), decided by Lief in chat 43 after
P1 failed on v0.7.47. The model is `decisions/PTO-195.md`, entry of 11/27/2026 (M1 to M9, open points O1 to O4). Until the rewrite this
file describes what v0.7.47 does, not what is wanted.**

**Status: built at v0.7.47 (chat 43, 11/26/2026), on the defaults of section 9 (Lief, chat 42: build on the defaults, subject to
iteration, testing and confirmation).** The page is tested against this file by `tools/tests/page.js`; where the page and this
file disagree, this file wins or is corrected in the same commit. Section 11 lists what the build settled that this file had
left open, each for his review.

Lief reviews this file for direction, not case by case (chat 42). The cases are generated and checked by the
test in section 8, not read by a person. Section 9 lists the six points where this file changes a behavior he
has seen or settled; everything else restates what is already built and approved.

Section 0 holds the event states and everything each one shows (moved here whole from the former `docs/tiers.md`, which this file
replaces). The card ladder (which days each chevron reaches) is the engine tested by `tools/tests/engine.js` and is not
changed by this file, except for rule C1. In the page the holder record is `HOLD`, with `GIVEN` for a day given back from a
card's centre; `holdSync()` settles the rules after every change. Names are in `docs/page-notes.md`, v0.7.47.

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
| PTO Maxxer card | One for its block of days off | On a regular day off: one for its block, unless a holiday already anchors it. On a workday: only while that day is its own PTO day (H3), or was given back from the card's centre | None | None |
| Names a card and a break | Yes, first | Yes, after Official | No | No |
| Auto-plan | Builds on its card | Builds on its card when one exists | Not used | Not used |
| Search | Found | Found | Found | Found |
| Saved with a plan | Employer Holidays rows; an event's click | The user's clicks | The user's clicks | The user's clicks |
| Reset | Inputs tab | The row pill's Default step returns it to its default | Same | Same |

Rules that sit beside the table:

1. **Names.** Rank by tier, then date; the first two are shown ("Juneteenth + Father's Day"). Three or more Official names give
   the month. A break with no Official or Major day takes its start month.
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

How a step to or from On Planner moves PTO days is in sections 3 to 6 (H3, H4, C4, K5, E1 to E5), which restate what was built in v0.7.30, v0.7.31 and v0.7.44.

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

Every PTO day has exactly one holder, recorded when the day is placed. This one record replaced the page's
separate lists (`MAJPTO`, `MAJHELD`, `AUTO`, `SUGPICK`, `SUGHELD`, and the reminder-day special case) at v0.7.47.

| Holder | The day was placed by | Auto tag |
|---|---|---|
| Hand | A click on the calendar | never |
| Card (a named card) | A chevron or the centre of that PTO Maxxer card; or Auto-plan taking a step of that card | yes, when Auto-plan placed it |
| Event (a named event) | Stepping the event, or a US holiday, to On Planner; or a calendar click on the workday of an event that is On Planner | never |
| Reminder (a named reminder) | The reminder's own day taken as PTO: its PTO button, or a calendar click on its workday | never |
| Auto | An Auto-plan long weekend that is no card's step | always |

Anchor holders are Event and Reminder: the day is the reason its card exists.

## 3. Holder rules

| # | Rule |
|---|---|
| H1 | One holder per PTO day. A day that stops being PTO has no holder. |
| H2 | A holder changes only by H3, H4, H5 or A4. |
| H3 | **Promotion takes the day over.** Stepping an event to On Planner, or taking a reminder's day, makes that day Event or Reminder held even if Hand, a Card or Auto held it. The earlier holder is remembered. A card or Auto-plan that buys a run across the workday of a reminder not taken, or of an event that is On Planner without its day, holds that day itself: nothing is promoted by being bought through. |
| H4 | **Demotion returns it.** When the event or reminder lets the day go by a step in the Events lists, the day returns to the remembered holder if there was one, and otherwise stops being PTO. |
| H5 | **Adoption.** After any change, if the Hand days in one break are exactly a step of a card whose block that break covers, and that card holds nothing, the card takes those days as its holder. The bars then stand at that step. Adoption is worked out afresh after every change from the hand-made days, so the order of the clicks does not matter; cards are tried in date order and the first that fits takes the break. The days become the card's own for good once one of its chevrons is clicked or Auto-plan builds on it. |
| H6 | A day that becomes a day off (kind 1 to 5) stops being PTO. The holder of a day an event later makes Official is kept and comes back when the event leaves Official (as built for hand days, v0.7.42; every holder since v0.7.47). |

## 4. Card rules

| # | Rule |
|---|---|
| C1 | **Edges.** To a card, every day off and every PTO day it does not hold is an edge. A chevron stops at an edge and never buys it; the next chevron continues on the far side. |
| C2 | A card buys only workdays. The days it buys are held by that card. |
| C3 | **Taken.** A card reads as taken when it holds at least one day; an Event or Reminder card also when its anchor day is PTO. No other break lights a card. What a card holds is always one of its steps: when a change leaves it holding days that are no step (K3, a new edge inside its run), those days pass to Hand and the card is at rest; H5 may then adopt them. |
| C4 | **Giving back.** The centre, or stepping a chevron down, releases only days that card holds. On an Event or Reminder card the centre also gives back the anchor day; the card stays, untaken, and the event stays On Planner. A second click takes the same break again. |
| C5 | **Figures.** A card shows the whole break its block sits in: first and last day off, total days off, every PTO day in it whoever holds it, and the ratio of the two. Every card in one break shows the same figures, taken or not. A card whose block is in no break shows the whole break its first paid step would make; a chevron under the pointer shows the whole break that step would make. |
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
| K5 | Click an Event day | It stops being PTO and the event steps down to On Calendar (as built). The card goes with it; what the card held passes to Hand. A US holiday does the same (E5; until v0.7.46 it stayed On Planner). |
| K6 | Click a Reminder day | It stops being PTO. The reminder's card goes, as a workday reminder without PTO has none (as built); what the card held passes to Hand. The reminder's own PTO button, Clear and removal take the card's days with the day (Lief, chat 10, unchanged). |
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
| A1 | A run first removes every Auto-tagged day, then plans. It never moves or removes any other day. Undo ("Remove Auto-plan's days") removes every Auto-tagged day: the page is as it was before Auto-plan placed anything. |
| A2 | **What it builds on.** Event and Reminder days, Pre-approved days, and any card that is already taken: it may take that card's further chevrons. Among plans that use the same number of days, one that places a break on an Event or Reminder day is preferred, ahead of the strategy's own length (P8). |
| A3 | **What it plans around.** Hand days: it offers nothing that would join a break holding a Hand day or leave one workday beside it. |
| A4 | A card step it takes is held by that card with the Auto tag; a long weekend that is no card's step is held by Auto. |
| A5 | **Long weekend** (PTO-196): for a block of days off, the most contiguous days off that up to two PTO days can make, on either side or one each side. Fewer PTO days wins a tie, then the earlier date (so an ordinary weekend takes the Thursday and Friday before it). Where that costs two days the best one-day long weekend of the block is on offer too, so an odd day left over is still used (A6). An Event, Reminder or pre-approved day against the block counts as part of it; a long weekend never joins a break a card holds. |
| A6 | Every available day in the years shown is used, up to Days to Use/Year, unless A3, C9 or accrual prevents it; the message line says how many were not placed and why (as built). |
| A7 | On Accrued, nothing is placed ahead of accrual (as built). |
| A8 | The four strategies differ only in which break lengths they prefer (`settings.tsv`). All four see the same offers. |
| A9 | The result depends only on what is on the page when Run is clicked, never on earlier runs or their order. |

## 8. The test (replaces spot checks)

`tools/tests/page.js`, with its harness `tools/tests/page-lib.js`. It drives the real page in headless Chrome through the page's own
controls (calendar cells, card bars and centres, Day details rows, the reminder form, Auto-plan's buttons, Reset), with the clock
held at 11/26/2026 so every day of the window stays in the future. Cases are generated, not listed.

- **On a commit** that changes the page, the source tables or the tests, `tools/tests/run` runs the named cases and one setup in every 31 of the
  matrix (about two minutes). A commit that changes neither runs the engine and Auto-plan tests only.
- **`tools/tests/run --full`** runs the named cases and the whole matrix (about an hour). Run it before a publish that changes
  how PTO days, cards, events, reminders or Auto-plan behave.

**Generated from** (1,540 setups; the 385 where the holiday falls on the schedule's own day off do not apply, which leaves the
year boundary to Mon-Fri):
- Schedule: Mon-Fri, 4x10 (Fri to Sun off), 9/80, 2-2-3.
- Block: an employer holiday (an event stepped to Official) on each weekday of the week of 03/08/2027; two in that week (Tuesday and
  Thursday); one on 12/31/2027, a block across the year boundary. Employer Holidays are all unticked so the block stands alone.
- A second holder: none; Hand, Event, Reminder, Auto and Pre-approved on each of the five workdays either side of the block;
  another card (a reminder's card one or two runs of workdays away, on either side, bought back toward the block).
- Action: every chevron, the centre off and on again, the same chevron again (a step down); the centre from rest and back; a
  calendar click, and the click that puts it back, on every day another holder has and on the first, middle and last day of each
  card; Reset; a PTO Requests card removed; every event step on the second holder's day; each Auto-plan strategy, twice, then each
  after the others, then Undo; save and reload; the second holder and two hand days in every order, then a chevron.

**Checked after every action:**

| # | Invariant |
|---|---|
| I1 | Every PTO day has exactly one holder; no holder without a PTO day. |
| I2 | No PTO on a day off, a past day or a day outside the window. |
| I3 | A card action adds or removes only days that card holds or buys (on an Event or Reminder card, its anchor day too). A holder may change name without a day changing (H5). |
| I4 | Give back from the centre, then take again: the page is as it was. |
| I5 | All cards in one break show the same days off, PTO days and ratio, equal to a direct count on the calendar as drawn. |
| I6 | Header Selected equals PTO plus Pre-approved for the year; PTO Requests cards hold every PTO day exactly once. |
| I7 | No card step and no Auto-plan result strands a single workday (C9). |
| I8 | An Auto-plan run leaves every untagged day as it was; Undo leaves the page as it was before Auto-plan. |
| I9 | Two Auto-plan runs in a row give the same plan; so does a run after any other strategy, and a run after a reload. |
| I10 | Save and reload returns every holder (also through the browser's own storage and a real reload). |
| I11 | A workday a step to On Planner asked for (E1) is the event's PTO day, or was given back from its card's centre; never neither. An event that loads On Planner, a US holiday unticked in Inputs, and a date in a year the Events pills did not show had no day asked for. |
| I12 | **Order does not matter** for choices that name days: hand clicks, an event stepped to On Planner, a reminder's day, a pre-approved day. Made in any order they end in the same days, holders, cards and figures, and still do when a chevron follows. A chevron names a step, which depends on the edges in place when it is clicked, and an Auto tag goes for good when a hand day joins its break (K4): those are history, not choices. |

Named cases beside the pinned ones: a plan kept by v0.7.46 loads with every holder; a reminder made recurring, one year only, cleared
and removed; a US holiday through its four states; the Current List pill's Default, None and Custom; an event stepped past Official
inside a taken card.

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

P6 is checked two ways: by the New Year's card's three chevrons, and by Extended run from P5. P7 and P8 are checked on what each
strategy places from the defaults (10 days a year), not only on what it could place.

## 9. Where this file changed what was built

The six defaults, all built at v0.7.47. Each is one line to reverse.

| # | Until v0.7.46 | This file | Why |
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

## 11. Settled in the build (chat 43), for his review

Points this file had left open, or where the build found a consequence. Each is recorded in `decisions/PTO-195.md`.

| # | Point | What was built |
|---|---|---|
| S1 | A card or Auto-plan buys a run across the workday of an event that is On Planner without its day (it loads so, or it is a US holiday unticked in Inputs), or of a reminder not taken | The buyer holds the day (H3). Until v0.7.46 any PTO on such a day made the event's card and an edge to the buyer. A calendar click on the day still takes it as the anchor's own |
| S2 | A US holiday whose On Planner day is clicked away | It steps down to On Calendar like any event (K5, E5). Until v0.7.46 it stayed On Planner |
| S3 | A card left holding days that are no step, for example when a reminder's day between two of its runs is given back | The days stay PTO and pass to Hand; the card is at rest until they fit a step again (C3) |
| S4 | The figures of a card at rest | The whole break its first paid step would make, counting PTO days others hold (C5). The New Year's card reads 18 days off, 10 PTO days while the MLK card holds 01/11 to 01/15 |
| S5 | "Builds on" in Auto-plan | A plan that places a break on an Event or Reminder day wins over one that does not, among plans using the same number of days (A2); every strategy then takes it (P7, P8) |
| S6 | Ties in the long weekend | Two days before an ordinary weekend (Thursday and Friday), by "the earlier date" (A5). One line to make it one day each side |
| S7 | Undo | Removes every Auto-tagged day; with two runs in a row it does not go back to the first run's plan (A1) |
| S8 | A reminder's card when the reminder is switched off, cleared or removed | Its days go with it (Lief, chat 10, kept). An event stepped down leaves its card's days as Hand days |
| S9 | The test on every commit | The full matrix takes about an hour, so a commit runs a sample and the whole runs before a publish (section 8) |
| S10 | I11 and I12 | Narrowed to what can hold: see their rows in section 8 |

