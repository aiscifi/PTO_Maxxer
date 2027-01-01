# PTO Maxxer

A free planner that turns your paid time off into the longest breaks it can.

**[Open the planner at ptomaxxer.com](https://ptomaxxer.com)**. There is nothing to install and no account to create.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/planner-dark.png">
  <img src="docs/images/planner-light.png" alt="The planner with a 2027 plan: 10 PTO days placed next to weekends and holidays, breaks listed on the left and marked on the calendar on the right">
</picture>

In this example, 10 PTO days become 32 days off in 2027.

## Why use it

Most lists of "the best days to take off" assume federal holidays and a Monday-to-Friday week. PTO Maxxer starts from your own
year: the holidays your employer gives, the days you work and the PTO you have.

- **Plan in one click.** Auto Maxxer places your PTO days for you. Choose short breaks, long ones or a mix.
- **Plan by hand.** Pick days on the calendar, or extend a break around a holiday one step at a time and see what each step costs.
- **Use your real schedule.** It handles 9/80, 2-2-3, 4/4, 24/48 and 48/96 shifts, and any days off in a standard week.
- **Match your employer.** Start from federal, bank or other holiday schedules, add your state's closings, and block out dates
  you can't take.
- **Track accruals.** See your balance on each payday, with carryover, in days or hours.
- **Compare plans.** Keep up to four calendars, for family members or for different ideas.
- **Take it with you.** Print a request for HR, or export your breaks to Apple Calendar, Outlook or Google Calendar.

## Get started

1. Open [ptomaxxer.com](https://ptomaxxer.com) and enter the PTO days you have.
2. Set the days you work and your company's holidays.
3. Choose a break style in Auto Maxxer, then change anything you like.

The planner opens in Basic. Switch to Advanced for shifts, accruals, multiple calendars and the timeline.
The [FAQ](https://ptomaxxer.com/faq) answers the common questions.

## Good to know

- **Privacy:** your plan stays in your browser. There are no cookies, analytics or ads, and nothing you enter is sent anywhere unless you share it.
  See the [privacy policy](https://ptomaxxer.com/privacy).
- **Cost:** it is free and will stay free. The only income is an optional [Buy me a Coffee](https://ko-fi.com/ptomaxxer) link.
- **Coverage:** United States holiday schedules, 2027 through 2029. Some 2029 event dates are estimates or not yet published.
- **Phones:** it works on a phone, but the layout is built for a wide screen for now.
- **Before you book:** check your employer's own holiday schedule. PTO Maxxer doesn't submit requests for you.

## Found a mistake or have an idea?

[Open an issue](https://github.com/aiscifi/PTO_Maxxer/issues) or write to ptomaxxer@gmail.com. For a wrong date, say which date
and holiday schedule you were using. [CONTRIBUTING.md](CONTRIBUTING.md) covers code changes and private security reports.

## For developers

The planner is one HTML page with plain JavaScript and no framework. Python scripts build it from tables of holidays and events.

| Folder | What's in it |
|---|---|
| [`build/page/`](build/page) | The page's source: `template.html` and `script.js` |
| [`build/source/`](build/source) | Holidays, events, schedules and themes, as tables |
| [`build/scripts/`](build/scripts) | The scripts that turn those tables into the page |
| [`site/`](site) | The finished files served at ptomaxxer.com |
| [`tools/tests/`](tools/tests) | Tests for the planning engine and the page |
| [`decisions/`](decisions) | Why each feature works the way it does |

To build the page, run `bash build/build.sh`. It needs Python 3 and writes `build/pto-planner.html`.
[How this repository is managed](docs/repository.md) explains the backlog, the commit rules and the release process.

The project is directed by one person and built with [Claude](https://claude.com/claude-code). Work in this repository began in
November 2026, and ptomaxxer.com went live on December 6, 2026.

## License

You may use, study, share and change PTO Maxxer for any noncommercial purpose. You may not sell it or run it for profit.

- Code: [PolyForm Noncommercial 1.0.0](LICENSE)
- Event text and data: [CC BY-NC 4.0](LICENSE-DATA.md), except where a source has its own license
