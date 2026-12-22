# Marketing go-live (PTO-504)

The launch checklist and what was measured for it. Lief, chat 100 (12/22/2026): launch as soon as possible, at almost no cost,
and 'Record these comments as part of the "marketing" go-live.'

## Done

- Google Search Console: domain property ptomaxxer.com, verified 12/22/2026 (owner aiscifi@gmail.com; verified through the
  domain name provider), sitemap read the same day: 2 pages, Success. Search data appears after Google starts showing the site.
- Bing Webmaster Tools: set up and linked to Google Search Console by Lief.
- robots.txt allows every crawler; Cloudflare adds no AI-training block (measured 12/22/2026). Policy approved (PTO-031).
- workers.dev addresses off since chat 73 (`wrangler.jsonc`), answering 404.
- Title built (v2.0.64). License replaced (PTO-506).

## Before the first post

1. Lief reviews and approves the drafts: `docs/launch/drafts.md` (posts, press pitch), `docs/launch/review/` (descriptions,
   FAQ, llms.txt).
2. Build the approved text and deploy (deploy on his word).
3. Lief makes the repository public, after reading `decisions/` once (chat quotes are verbatim).
4. Run the press-pitch scenarios (federal vs bank calendar, 9/80, two states) so numbers are ready.

## Launch notes (Lief's "missed" list, chat 100)

- Axios ran a PTO-planning piece on 12/23 last year; if it repeats for 2027, it lands this week. That pitch goes first.
- Hacker News: Lief must be online to answer comments for the first few hours. Post on a weekday morning, Pacific time.
- Reddit: a new or low-history account is often filtered; post from an account with history, and only where a sub's rules allow.
- The claude.ai preview artifact is public and is a second copy of the page; its effect on search is likely small.
- When the Blog ships (PTO-507): add `/blog` and its pages to the sitemap, link them from the FAQ and llms.txt.
- Independent mentions (HN, AlternativeTo, press) are what AI engines weigh most; they come with time.

## Search demand (measured 12/22/2026)

Google Trends, United States:
- Five years: "best days to take off" and "pto calculator" lead; "maximize pto" and "pto tracker" are small; "pto planner" is
  near zero. "best days to take off" has risen since 2025.
- Twelve months: "federal holidays 2027" runs several times "best days to take off" now. "pto maxxing" is near zero as a
  search: a press term, not a query.
- "best days to take off" by week: peaks in early January (Jan 4 to Mar), again from mid-September to early December (the
  top week was Nov 29, 2026); low in summer and in the last two weeks of December.

Bing Webmaster Tools, Keyword Research (3 months): "pto planner", "maximize pto" and "best days to take off" are below Bing's
reporting threshold. "pto" alone is mostly the patent office, power take-off and parent-teacher groups.

Who ranks on Bing today: "pto planner": pto-planner.com, holiday-optimizer.com (back, with 2027 guides), leaveboard.com,
vacation-maximizer.com, ptocalculators.com, planmypto.app, smartpto.work. "maximize pto": USA Today (11/23/2026), Forbes,
Fortune, The Washington Post (12/09/2026), The Points Guy, holiday-optimizer.com. "best days to take off": timeanddate.com,
vacationtracker.io, holiday-optimizer.com, daymarkholidays.com, fedinfo.org.

What follows from it: the planner's name will not be searched for until people know it. Search traffic will come from Blog
pages titled for what people type: "federal holidays 2027", "bank holidays 2027", "best days to take off 2027". The news
outlets above are the press list's second wave (USA Today, The Washington Post, Forbes, The Points Guy).
