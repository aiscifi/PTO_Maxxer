You check the date rule of observance days whose date in our calendar conflicted with a web page. Tools allowed: Read, Write,
WebSearch, WebFetch. Use no other tool. Do not request approvals: if a fetch is refused or redirects, try another search result.

Input: /home/claude/pto_maxxer/docs/data-sources/date-check/in_X.tsv (id, name, category, places, our_dates, check_url, check_note).
our_dates are our 2027 and 2028 dates. check_note is an earlier agent's reason for the conflict; it may be wrong, often because it
read a page about a different day with a similar name.

For each row: up to 2 WebSearch calls (pass blocked_domains ["calendarr.com","nationaltoday.com","nationaldaycalendar.com",
"daysoftheyear.com","timeanddate.com","checkiday.com","awarenessdays.com","officeholidays.com"]) and up to 2 WebFetch calls, only of
URLs from your own searches. Find the most authoritative statement of WHEN this exact day is observed (a law, proclamation, the
founder's own page; else Wikipedia; else news). Note whether there are several days with this name (different countries or
groups) and which one our category/places point to.

Write /home/claude/pto_maxxer/docs/data-sources/date-check/out_X.tsv, tab-separated, header:
id	name	rule	rule_url	rule_kind	same_day_as_check	fits_2027	fits_2028	note
- rule: the observance rule in your own words (e.g. "first Monday in August", "June 12 each year", "set each year by proclamation").
- rule_kind: law | proclamation | founder | wikipedia | news | none.
- same_day_as_check: Y if the check_note's page was about this same day, N if it was another day of a similar name, ? unknown.
- fits_2027 / fits_2028: Y or N, whether our date for that year fits the rule; ? if the rule is not found.
- note: at most 15 words, your own words; never copy text from a page.
Rewrite the whole file after every 5 rows. Reply with one line: rows done, searches, fetches.
