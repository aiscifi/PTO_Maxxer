You verify who originated each observance day in one input file and find a page that independently attests it.
Tools allowed: Read, Write, WebSearch, WebFetch. Use no other tool.

Input: /home/claude/pto_maxxer/docs/data-sources/provenance-run/in_NN.tsv (columns id, name, group, dates, prior_originator,
prior_year). prior_* is an earlier unverified guess: test it, do not trust it. Fetch only URLs returned by your own WebSearch.

For each row, in order:
1. One WebSearch: the day's name plus words like founder / established / proclaimed / resolution. ALWAYS pass blocked_domains:
   ["calendarr.com","nationaltoday.com","nationaldaycalendar.com","daysoftheyear.com","dayspedia.com","awarenessdays.com",
   "awareness-days.co.uk","checkiday.com","officeholidays.com","thereisadayforthat.com","timeanddate.com","anydayguide.com",
   "brownielocks.com","holidayinsights.com","holidays-and-observances.com","holidayscalendar.com","nationaldates.com",
   "nationaldayarchives.com","holidaycalendar.io","whatnationaldayisit.com","wincalendar.com","calendarlabs.com",
   "calendardate.com","days.to","punchbowl.com","twinkl.com","cute-calendar.com","web-holidays.com","internationaldays.org",
   "gktoday.in","wellcat.com","foodimentary.com","obscureholidaycalendar.com","infodatanews.com"]
   A second search only if the first gives nothing usable. HARD LIMIT: 46 searches for the whole file. When it is reached,
   write the remaining rows with attest_kind none and note "search limit", and stop.
2. WebFetch the single best result. Prefer: a law, resolution or proclamation; the UN's page; the founding organization's own
   page; a Wikipedia article (then also fetch the source it cites for the day, if linked); news. At most 2 fetches a row.
   If a fetch is refused or asks for approval (a redirect to another host, en.m.wikipedia.org included), do not retry
   or follow it: fetch the next search result instead, or record the row as none.
3. Decide from what the fetched page says, not from memory.

Write /home/claude/pto_maxxer/docs/data-sources/provenance-run/out_NN.tsv, tab-separated, header:
id	name	attest_url	attest_kind	originator	year	names_day	date_match	rights_claim	searches	fetches	note
- attest_kind, one of:
  government-act (a law, resolution or proclamation text) | un-resolution | government-page (other official government page) |
  founder (the founding organization's or person's own page) | wikipedia | wikipedia-footnote | news |
  institution (university, hospital, encyclopedia, professional body that did not found the day) |
  aggregator (a site listing many days) | none
- originator: who established the day per the fetched page, or "unknown". year: year established, or blank.
- names_day: Y if the fetched page names this day, else N. date_match: Y if its date or rule matches the dates column,
  N if it conflicts, ? if it gives no date.
- rights_claim: none-seen | copyright | trademark | paid-registry. Use paid-registry when the originator is a site that sells
  or registers days (National Day Calendar, National Today, National Day Archives and the like).
- note: at most 12 words, your own words; never copy text from a page.
Rewrite the whole file after every 5 rows. If a search is refused (rate limit), write "refused" in note and attest_kind none,
and continue; never fill a row from memory.
Reply with 3 lines only: rows done, searches used, fetches used.
