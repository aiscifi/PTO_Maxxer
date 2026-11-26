# Tiers and states (PTO-172; Lief, chat 37)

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
| PTO Maxxer card | One for its block of days off | On a regular day off: one for its block, unless a holiday already anchors it. On a workday: only once that day is PTO | None | None |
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

**Major and PTO (Lief, chat 38, v0.7.x).** Stepping an event to Major requests PTO on each of its dates that is a workday (in the
window, not past, not pre-approved). Leaving Major by a step, None or Reset takes back only the days that step added (`MAJPTO`,
saved with the plan as `cal.mp`). Cards and break names then follow the one naming rule.

**Event, card and PTO are linked (Lief, chat 38, v0.7.30).** A step to Major requests PTO only on the event's dates in the years
the Events pills show (from Day details: the day that is open). The card of a Major event on a workday shows as taken. Its centre
gives the PTO back and nothing else (v0.7.31): the PTO Requests card goes, the PTO Maxxer card stays, untaken, and the event stays
On Planner; a second click takes it again. When the PTO a promotion placed is given back another way (the calendar, Reset in PTO
Requests) and none of it is left, the event steps down to On Calendar.

**Official for any event (PTO-190; Lief, chat 40; built v0.7.42).** An event stepped to Official is an employer's paid day off: its
day is a day off (shaded as a holiday, no PTO, counted in streaks and by the engine), it anchors a PTO Maxxer card and names a break
with the holidays, and it is listed in Employer Holidays on the Inputs tab in date order. Only the first day of each run of its dates
is the day off (`OFFEV`); Special PTO covers more. Unticking its row in Employer Holidays steps it down to On Planner with no PTO and the row goes. No row pill sets Official: All leaves it alone, None takes it off, Default
returns the event to how it loads. PTO placed by hand on the day comes back when the event leaves Official (`OFFKEPT`, session memory).
