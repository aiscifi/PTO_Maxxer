# Blog post 1 draft (PTO-512)

Drafted by Claude in chat 101 (12/22/2026) from Lief's LinkedIn post (November 2026) and `docs/launch/similar-sites.md`.
Not published until he approves it; on approval it goes into `build/static/blog.html` (noindex removed, /blog added to the
sitemap) and live with a deploy. Placeholders are in [brackets].

---

**Title:** Welcome to PTO Maxxer: how a vacation question became a planner

**Description (meta):** Why I built PTO Maxxer, a free and private PTO planner, what it does, and the people whose tools came
first.

---

Last month my wife asked me about our vacation plans for 2027. Her team shares a schedule, so every December her employer
asks everyone for next year's PTO requests and then works out a coverage plan from all of them. To turn in a good request,
we needed our own way to work it out: line up the holidays, our work schedules and the PTO we have, and find where a few days
off become the longest breaks.

There's a name for that now: PTO maxxing. Tools for it already exist, and I tried them. Some did one part well. Some were no
longer kept up, and none of them knew a bank's holiday calendar, which is the one we live by. So I built the one we needed,
and then kept going.

## How it was built

I'm not a programmer. I built PTO Maxxer with an AI assistant, which wrote the code while I made the decisions. The stories
about whole apps from a single prompt are not what happened here. The first version of the calendar took about two prompts
and it was good, and that early win carried me through the grind that followed: hundreds of hours of iterations, each new
feature tested against everything that came before it, because an AI will happily invent things, and a planner that gets
your days wrong is worse than no planner.

A few things surprised me:

- **Calendars are not simple.** Not everyone works Monday to Friday. Supporting 9/80 schedules, rotating shifts and
  teachers' long breaks, without breaking the PTO math, took far more work than the first calendar.
- **Some "national days" are copyrighted.** Filling the calendar with observances beyond the major holidays turned out to have
  legal pitfalls. Some of these days are copyrighted, and some published lists claim copyright. I built the event catalog with care and
  name a source where the catalog has one.
- **AI encourages feature drift.** The first design was a simple one-week calendar. The assistant never once suggested doing
  less. Keeping the core first was my job.

## What it does

PTO Maxxer is a free planner that runs entirely in your browser. There is no account, no ads and no tracking, and nothing you
enter leaves your device.

- **Auto Maxxer:** pick a strategy (Balanced, Weekends, Weeks or Extended) and one click places your PTO where it buys the
  most time off.
- **Plan by hand:** each holiday has a card that extends a break a workday at a time and shows what each step costs.
- **Your employer's holidays:** Federal, Bank, Core and All schedules, any of the 50 states' office closings, and any day you
  mark as a day off.
- **Your schedule:** any days off in a 40-hour week, or 9/80, 2-2-3, 4/4, 24/48 and 48/96. PTO in days or in hours, down to 15
  minutes.
- **How your PTO really works:** accrual by pay cycle, carryover, a PTO year that starts on any date, days already approved,
  leave or shutdown days that cost no PTO, and blackout dates.
- **More than one year:** this year, next year, both, or a custom range through 2029.
- **Four plans:** one for each person in the family, compared on one timeline.
- **Thousands of events:** holidays, observances, sports, astronomy and fun days, so you see what a break lands on.
- **Ready to send:** an HR request to copy or print, and your breaks as calendar events (.ics or a Google Calendar CSV).

It's free and will stay free. It isn't ad-supported; the only income is an optional Buy me a Coffee link. The source is on
GitHub for anyone to use, study and change for noncommercial purposes.

## Thank you

PTO Maxxer stands on the shoulders of people who had the idea first and shared their work. Their tools showed me what a PTO
planner could be, and several of PTO Maxxer's features began as an idea I saw in one of them:

- [Holiday Optimizer](https://holiday-optimizer.com/), an open-source planner whose choice of strategies and merged holiday
  breaks shaped my earliest design.
- [Stretch My Time Off](https://stretchmytimeoff.com/), an open-source tool that answers the question beautifully, and was
  itself an experiment in building with AI.
- [Vacation Tracker's PTO Planner](https://vacationtracker.io/tools/pto-planner/), with its whole-year view and calendar
  export.
- [Calamari's Maximize Vacation Days](https://www.calamari.io/maximize-vacation-days), whose guide reminded me that employers
  have blackout periods.
- [TimeTrex's USA PTO Maximizer](https://www.timetrex.com/?p=73647), the inspiration for blackout dates.
- Phone apps that do this well: [Long Weekends](https://apps.apple.com/us/app/id1639946640),
  [Vacation Maximizer](https://apps.apple.com/us/app/id6758438106),
  [HolidayStack](https://apps.apple.com/us/app/id6755303830) and [WannDay](https://apps.apple.com/us/app/id6504374876).

If you build in this space and I've missed you, write to me at ptomaxxer@gmail.com and I'll add you here.

## What's next

More posts will follow, starting with the best days to take off in 2027 for federal and bank calendars. Until then,
[open the planner](https://ptomaxxer.com/) and see what your PTO can do. Suggestions and corrections are welcome at
ptomaxxer@gmail.com. I'm human, and I answer every message that isn't mean.

[Lief]
