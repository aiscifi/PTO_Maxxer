# PTO-425: the longer text, for Lief's review

Drafted in chat 100 (12/22/2026). The title is approved and built (v2.0.64). Nothing below is built until he approves it.
Each line goes in `build/page/template.html`; the FAQ and llms.txt drafts are beside this file.

| Field | Where it shows | Draft |
|---|---|---|
| `<title>` (built) | browser tab, search result headline | PTO Maxxer: Free PTO Planner, Private, No Account |
| meta description (about 155 characters) | the snippet under a search result | Free PTO planner that works from your employer's holidays, your work schedule and your accruals. 6,700+ events. No account; nothing leaves your browser. |
| og:title / twitter:title | the headline of a shared link | PTO Maxxer: the free PTO planner |
| og:description / twitter:description | the line under a shared link | Plan your time off around your employer's holidays, your 9/80 or shift schedule and your PTO accruals. Free, no account, and nothing leaves your browser. |
| og:image:alt | screen readers, on shared links | unchanged: "PTO Maxxer: turn your PTO into longer breaks. A week of 4 PTO days that gives 9 days off." |
| JSON-LD `description` | search engines and AI | PTO Maxxer is a free PTO planner that turns paid time off into the longest breaks it can, by planning around weekends, holidays and an employer's days off, including bank and state holiday schedules, 9/80 and shift schedules, and PTO accruals. It runs entirely in the browser; nothing entered is sent anywhere. |

JSON-LD `featureList`, replacing the current eight lines:

1. One-click plans from four strategies: Balanced, Weekends, Weeks and Extended
2. Holiday break cards that show the days off gained for each PTO day
3. Federal, bank and state office holiday schedules for 2027 to 2029, and any day an employer gives off
4. Weekly, 9/80, 2-2-3, 4/4, 24/48 and 48/96 work schedules
5. PTO in days or hours, accrual by pay cycle and carryover
6. Days already approved, and leave or shutdown days that cost no PTO
7. Four plans compared on one timeline, saved to a file
8. HR request text, iCalendar and Google Calendar export
9. An event catalog of 6,700+ holidays, observances, sporting and astronomical events
10. No account; nothing entered is sent anywhere

Search evidence behind the wording (Google Trends, US, measured 12/22/2026): "pto planner" is searched far less than
"best days to take off" or "pto calculator", and "federal holidays 2027" is searched several times as often as "best days to
take off". The title names the product plainly; the search traffic will come from the Blog pages (PTO-503), whose titles
should carry "best days to take off 2027" and "federal holidays 2027" / "bank holidays 2027".
