# Provenance pilot (PTO-122 step 3, chat 74)

50 live calendarr events, 10 drawn at random (seed 74) from each group of `build/source/provenance.tsv`: tier A, B, C, D, and
origin unknown. `sample.tsv` holds the draw with the chat-55 reading (prior_*); `results.tsv` the agents' rows. Two Haiku agents
of 25, one search each (a second if the first gave nothing), then a fetch of the best result; decided from the fetched page.
Results are a small model's reading of pages it opened; not checked by Claude row by row. Not merged into origin.tsv.

Blocked domains passed to every search: calendarr.com, nationaltoday.com, nationaldaycalendar.com, daysoftheyear.com,
dayspedia.com, awarenessdays.com, awareness-days.co.uk, checkiday.com, officeholidays.com, thereisadayforthat.com,
timeanddate.com, anydayguide.com, brownielocks.com, holidayinsights.com, holidays-and-observances.com, holidayscalendar.com,
nationaldates.com, nationaldayarchives.com, holidaycalendar.io, whatnationaldayisit.com, wincalendar.com, calendarlabs.com,
calendardate.com, days.to, punchbowl.com, twinkl.com, cute-calendar.com, web-holidays.com, internationaldays.org, gktoday.in,
wellcat.com, foodimentary.com. Leaked through: obscureholidaycalendar.com, infodatanews.com (add both).
