# Tiers and states (PTO-172; Lief, chat 37)

A tier is the state of an event for this user. There are four. An icon and the solemn mark are attributes of the event, not of
its tier. Numbers are the values in `events.tsv`, `curation.tsv` and the page (`T_MAJOR` 2, `T_ON` 3, `T_OFF` 4).

| Behavior | 1 Official | 2 Major | 3 On calendar | 4 Off |
|---|---|---|---|---|
| How an event gets it | In Employer Holidays (PTO Inputs set, or a row switched on) | Loads so (six events), or the user clicks it or its subcategory; a federal holiday outside the Employer Holidays set | Loads so (the Popular Calendar Days), or the user clicks it | The default for every other event |
| User can set it by click | No | Yes, except Seasons and Sky, Observance months, and a subcategory above `major_max` events | Yes | Yes |
| Calendar: day-off shading | Yes | No | No | No |
| Calendar: name and icon in the cell | Yes | Yes | Yes | No |
| Counts as a day off (streaks, balance, engine) | Yes | No | No | No |
| Days in your selection | Listed, bold and underlined | Listed, bold | Listed, regular | Not listed |
| Day details | Main list, "Official" | Main list, "Major" | Main list, "On calendar" | Under "more, not on the calendar", "Off" |
| Show on calendar row look | Bold, underlined (US Holidays only) | Bold, shaded pill | Regular, filled swatch | Faint, hollow swatch |
| PTO Maxxer card | One for its block of days off | On a regular day off: one for its block, unless a holiday already anchors it. On a workday: only once that day is PTO | None | None |
| Names a card and a break | Yes, first | Yes, after Official | No | No |
| Auto-plan | Builds on its card | Builds on its card when one exists | Not used | Not used |
| Search | Found | Found | Found | Found |
| Saved with a plan | Employer Holidays rows | The user's clicks | The user's clicks | The user's clicks |
| Reset | Inputs tab | Category Reset returns it to its default | Same | Same |

Rules that sit beside the table:

1. **Names.** Rank by tier, then date; the first two are shown ("Juneteenth + Father's Day"). Three or more Official names give
   the month. A break with no Official or Major day takes its start month.
2. **Clicks.** A subcategory row steps Off, On calendar, Major, Off (Off, On where Major is not allowed). One event steps the same
   way from Popular Calendar Days and from Day details. An event's own click wins over its subcategory's; a later subcategory
   click clears them. On calendar never lowers an event that loads Major.
3. **US Holidays row.** Shows or hides the federal labels. It never changes days off.
4. **Popular Calendar Days.** A pointer list, not a category: every event that loads On or Major, one row per name. Each event
   lives in a category below it.
5. **Personal Reminders** are not tiered: always shown, and they anchor a card by the rule Major uses.
