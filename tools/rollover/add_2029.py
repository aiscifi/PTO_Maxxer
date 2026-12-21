#!/usr/bin/env python3
"""PTO-253: the rows for 2029, added once (chat 95). Kept as the record of how each date was made; the next year copies it.
Run from build/source. Rule dates are computed here; harvested dates name their source in the row."""
import datetime as D, re
Y = 2029
WD = 'Mon Tue Wed Thu Fri Sat Sun'.split()
def nth(m, w, n):                       # n-th weekday w of month m; n < 0 from the end
    w = WD.index(w)
    if n > 0:
        d = D.date(Y, m, 1); return d + D.timedelta((w - d.weekday()) % 7 + 7 * (n - 1))
    d = D.date(Y + (m == 12), m % 12 + 1, 1) - D.timedelta(1)
    return d - D.timedelta((d.weekday() - w) % 7 + 7 * (-n - 1))
def day(m, d): return D.date(Y, m, d)
def plus(d, n): return d + D.timedelta(n)
def add(path, rows, after=None):
    t = open(path, encoding='utf-8').read().rstrip('\n')
    open(path, 'w', encoding='utf-8').write(t + '\n' + '\n'.join('\t'.join(map(str, r)) for r in rows) + '\n')
def rows(path):
    L = [l.rstrip('\n').split('\t') for l in open(path, encoding='utf-8') if not l.startswith('#')]
    return [dict(zip(L[0], r + [''] * (len(L[0]) - len(r)))) for r in L[1:] if r != ['']]
def sub(path, a, b, n=1):
    t = open(path, encoding='utf-8').read(); assert t.count(a) == n, (path, a, t.count(a)); open(path, 'w', encoding='utf-8').write(t.replace(a, b))

# --- settings, holidays, Advent, the employer's breaks
sub('settings.tsv', 'years\t2027,2028', 'years\t2027,2028,2029'); sub('settings.tsv', 'lead_out_days\t6', 'lead_out_days\t5')
add('bank_holidays.tsv', [r.split('|') for r in """mlk29|2029-01-15|Martin Luther King Jr. Day|on|||
pres29|2029-02-19|Presidents' Day|on|||
mem29|2029-05-28|Memorial Day|on|||solemn
jun29|2029-06-19|Juneteenth|on|||
ind29|2029-07-04|Independence Day|on||Fourth of July|
lab29|2029-09-03|Labor Day|on|||
ipd29|2029-10-08|Indigenous Peoples' Day|on|||
vet29|2029-11-11|Veterans Day|on|||
vet29-o|2029-11-12|Veterans Day|on|vet29||
thx29|2029-11-22|Thanksgiving Day|on|||
xmas29|2029-12-25|Christmas Day|on|||
ny30|2030-01-01|New Year's Day|on|||""".split('\n')])
add('months_years.tsv', [['Advent', Y, '12-02', '12-24', '']])
add('mandated.tsv', [['teacher', 'Spring break', '2029-03-12', '2029-03-16'], ['teacher', 'Summer', '2029-06-11', '2029-08-17'], ['teacher', 'Winter break', '2029-12-26', '2029-12-31'],
                     ['manu', 'Summer shutdown', '2029-07-05', '2029-07-15'], ['manu', 'Winter shutdown', '2029-12-24', '2029-12-30']])

# --- state days written out per year
for a, b in {'2027-05-23 2028-05-21': '2029-05-27', '2027-09-05 2028-09-10': '2029-09-09', '2027-02-09': '2029-02-13', '2027-06-27 2028-07-02': '2029-07-01',
             '2027-04-25 2028-04-30': '2029-04-29', '2027-04-11 2028-04-16': '2029-04-15', '2027-07-25 2028-07-23': '2029-07-22', '2027-04-11 2028-04-09': '2029-04-15',
             '2027-05-09 2028-05-14': '2029-05-13', '2027-11-14 2028-11-12': '2029-11-11', '2027-09-12 2028-09-10': '2029-09-09'}.items():
    sub('state_days_added.tsv', f'on {a}\t', f'on {a} {b}\t')
sub('state_closings.tsv', 'on 2027-12-23 2028-12-26\t', 'on 2027-12-23 2028-12-26 2029-12-24\t')
sub('state_closings.tsv', 'on 2027-12-27 2028-12-27\t', 'on 2027-12-27 2028-12-27 2029-12-26\t')
sub('state_closings.tsv', 'on 2027-12-28 2028-12-26\t', 'on 2027-12-28 2028-12-26 2029-12-26\t')

# --- added.tsv: each 2028 row's day in 2029. A name not listed here keeps its month-day.
USC, HEB = 'USC Office of Religious and Spiritual Life holy days calendar, read 2026-12-21', 'hebcal.com/holidays, diaspora, daytime date, read 2026-12-21'
DRIK, UQ = 'drikpanchang.com, read 2026-12-21', 'Umm al-Qura calendar, which gives the USC dates of 2028; approx: moon sighting may move it a day'
BAH = "Baha'i calendar by its rule from Naw-Ruz 2029-03-20 and the eighth new moon after it (2029-11-06); USC lists none yet"
M = {'Makar Sankranti (approx.)': ('01-14', DRIK), 'Chinese New Year (Spring Festival)': ('02-13', USC), 'Maha Shivaratri (approx.)': ('02-11', USC),
     'Mothering Sunday (UK)': ('03-11', '4th Sunday of Lent'), 'Purim (begins at sundown 3/11)': ('03-01', HEB, 'Purim (begins at sundown 2/28)'), 'Ram Navami (approx.)': ('04-23', DRIK),
     'Orthodox Easter': ('04-08', 'computed (Julian Easter)'), 'Lag BaOmer': ('05-03', HEB), 'Mid-Autumn Festival': ('09-22', '15th day of the 8th lunar month (full moon)'),
     'Navratri begins (approx.)': ('10-08', DRIK), 'Thanksgiving (Canada)': ('10-08', 'second Monday of October'), 'Simchat Torah (diaspora)': ('10-02', HEB),
     'Remembrance Sunday (UK)': ('11-11', 'second Sunday of November'), 'Hanukkah begins (first candle at sundown 12/12)': ('12-02', HEB, 'Hanukkah begins (first candle at sundown 12/1)'),
     'Native American Heritage Day': ('11-23', None), "Macy's Thanksgiving Day Parade": ('11-22', None),
     'Ayyám-i-Há begins': ('02-25', USC), 'Nineteen-Day Fast begins': ('03-01', USC), "Naw-Rúz (Bahá'í New Year)": ('03-20', USC), 'Ninth Day of Ridván': ('04-28', 'first day of Ridván plus eight; ' + USC),
     'Birth of the Báb': ('11-07', BAH), "Birth of Bahá'u'lláh": ('11-08', BAH), 'Day of the Covenant': ('11-25', BAH), "Ascension of 'Abdu'l-Bahá": ('11-27', BAH),
     "Isra and Mi'raj (Laylat al-Mi'raj)": ('12-03', UQ), "Mid-Sha'ban (Laylat al-Bara'ah)": ('12-21', UQ), 'Martyrdom of Imam Ali': ('02-05', 'approx: moon sighting may move it a day; ' + USC),
     'Laylat al-Qadr (Night of Power)': ('02-11', 'approx: moon sighting may move it a day; ' + USC), 'Eid al-Ghadir': ('05-02', 'approx: moon sighting may move it a day; ' + USC),
     "Arba'een": ('07-02', UQ), 'Birth of Imam Ali': ('11-19', UQ), 'Guru Gobind Singh Gurpurab': ('01-05', 'Nanakshahi; ' + USC), 'Hola Mohalla': ('03-01', USC),
     'Bandi Chhor Divas': ('11-05', DRIK + ' (Diwali)'), 'Guru Nanak Gurpurab': ('11-21', DRIK + ' (Kartika Purnima)'),
     'Fast of Esther': ('02-28', HEB), 'Shushan Purim': ('03-02', HEB), 'Passover ends': ('04-07', HEB), 'Yom HaShoah': ('04-12', HEB), 'Yom HaZikaron': ('04-18', HEB), "Yom HaAtzma'ut": ('04-19', HEB),
     'Pesach Sheni': ('04-29', HEB), 'Fast of Tammuz': ('07-01', HEB), "Tu B'Av": ('07-27', HEB), 'Fast of Gedaliah': ('09-12', HEB), "Tenth of Tevet (Asara B'Tevet)": ('12-16', HEB),
     'Raksha Bandhan': ('08-23', DRIK), 'Losar (Tibetan New Year)': ('02-14', USC), 'Magha Puja (Sangha Day)': ('02-27', USC),
     'Asalha Puja (Dhamma Day)': ('07-25', 'the full moon of the eighth month, two after Vesak 05/27; USC prints 07/11, a new moon'),
     'Mahavir Jayanti': ('04-26', 'Jain; ' + USC), 'Paryushana begins': ('09-04', 'Jain; seven days before Samvatsari'), 'Samvatsari (Day of Forgiveness)': ('09-11', 'Jain; approx: Bhadrapada Shukla Chaturthi, ' + DRIK),
     'Jain New Year': ('11-06', 'Jain; the day after Diwali, ' + DRIK), 'Ostara': ('03-20', None), 'Litha': ('06-20', None)}
SKIP = {'Election Day (presidential election)'}
FIXED = 'same date every year; as the 2028 row'
out = [[f'{Y}-11-06', 'Election Day (state & local elections)', 'usobs']]
for r in rows('added.tsv'):
    if not r['date'].startswith('2028') or r['name'] in SKIP: continue
    m = M.pop(r['name'], None)
    if m: md, note, name = m[0], m[1], (m[2] if len(m) > 2 else r['name'])
    else: md, note, name = r['date'][5:], None, r['name']
    out.append([f'{Y}-{md}', name, r['class'], r['region'], r['note'] if note is None else note, r['path']])
assert not M, M
add('added.tsv', [[c for c in r] if any(r[3:]) else r[:3] for r in out])

# --- sky.tsv
A = 'relig/Astronomical Events'
add('sky.tsv', [[f'{Y}-{d}', n, A, s] for d, n, s in [
    ('01-02', 'Quadrantid meteor shower peak (night of Jan 2–3)', 'Cambridge 2029 calendar: Jan 3 16h UT'),
    ('01-14', 'Partial solar eclipse (visible from much of the US)', 'timeanddate.com US list; NASA: greatest Jan 14 17:13 UT'),
    ('03-25', 'Mars at opposition (brightest of the year)', 'Cambridge 2029 calendar'),
    ('04-11', 'Jupiter at opposition (brightest of the year)', 'Cambridge 2029 calendar'),
    ('04-22', 'Lyrid meteor shower peak (night of Apr 22–23)', 'computed (solar longitude 32.32): max Apr 22 14h UT; provisional until IMO publishes 2029'),
    ('05-05', 'Eta Aquariid meteor shower peak (night of May 5–6)', 'computed (solar longitude 45.5): max May 6 03h UT; provisional until IMO publishes 2029'),
    ('06-11', 'Partial solar eclipse (Alaska; not the rest of the US)', 'timeanddate.com US list; NASA: Jun 12 04h UT'),
    ('06-25', 'Total lunar eclipse (visible from the US)', 'timeanddate.com US list; NASA: greatest Jun 26 03:22 UT'),
    ('08-12', 'Perseid meteor shower peak (night of Aug 12–13)', 'Cambridge 2029 calendar: Aug 12 21h UT'),
    ('10-20', 'Orionid meteor shower peak (night of Oct 20–21)', 'computed (solar longitude 208): max Oct 21 12h UT; provisional until IMO publishes 2029'),
    ('11-12', 'Saturn at opposition (brightest of the year)', 'Cambridge 2029 calendar'),
    ('11-17', 'Leonid meteor shower peak (night of Nov 17–18)', 'computed (solar longitude 235.27): max Nov 17 18h UT; provisional until IMO publishes 2029'),
    ('12-13', 'Geminid meteor shower peak (night of Dec 13–14)', 'Cambridge 2029 calendar: Dec 14 08h UT'),
    ('12-20', 'Total lunar eclipse (visible from parts of the US)', 'timeanddate.com US list; NASA Eclipses During 2029')]])

# --- sports.tsv: official dates first, then the pattern each projected 2028 row states
C, R = 'confirmed', 'reported'
derby, ld = nth(5, 'Sat', 1), nth(9, 'Mon', 1)
mdw = plus(nth(5, 'Mon', -1), -1)                       # Sunday of Memorial Day weekend
S = [(day(1, 22), 'College Football Playoff National Championship', 'Football', C, 'https://collegefootballplayoff.com/news/2025/10/29/tampabay-29.aspx'),
     (day(4, 1), "NCAA Women's championship game (San Antonio)", 'Basketball', C, 'https://goutsa.com/news/2022/11/21/ncaa-womens-final-four-to-return-to-san-antonio-in-2029'),
     (day(4, 2), "NCAA Men's championship game (Indianapolis)", 'Basketball', C, 'https://www.lucasoilstadium.com/event/2029-ncaa-final-four/'),
     (day(6, 17), 'U.S. Open (golf) final round', 'Golf', C, 'https://golftoday.co.uk/us-open-2029-dates-pinehurst-confirmed/'),
     (day(9, 8), 'World Athletics Championships begin (Nairobi)', 'Running & Athletics', C, 'https://worldathletics.org/news/press-release/baku-host-2028-world-u20-championships-243-council-meeting'),
     (day(9, 16), 'World Athletics Championships end (Nairobi)', 'Running & Athletics', C, 'https://worldathletics.org/news/press-release/baku-host-2028-world-u20-championships-243-council-meeting'),
     (day(10, 7), 'Chicago Marathon', 'Running & Athletics', C, 'https://www.chicagomarathon.com/runners/runner-information/future-event-dates/'),
     (day(2, 11), 'Super Bowl LXIII (Las Vegas)', 'Football', R, 'https://fbschedules.com/super-bowl-lxiii-to-be-played-at-allegiant-stadium-in-las-vegas/ (tentative; the NFL has set no date)'),
     (day(4, 8), 'Masters Tournament final round', 'Golf', R, 'https://www.golfcompendium.com/2026/04/2029-masters-tournament.html (third-party page)'),
     (day(5, 20), 'PGA Championship final round', 'Golf', R, 'https://www.golfcompendium.com/2026/04/2029-pga-championship.html (third-party page)'),
     (day(5, 11), "IIHF Men's World Championship begins (Slovakia)", 'Hockey', R, 'https://en.wikipedia.org/wiki/2029_IIHF_World_Championship'),
     (day(5, 27), "IIHF Men's World Championship final day (Slovakia)", 'Hockey', R, 'https://en.wikipedia.org/wiki/2029_IIHF_World_Championship'),
     (day(10, 9), "ICC Men's Champions Trophy begins (India)", 'Cricket', R, 'https://www.wisden.com/cricket-news/icc-mens-tournament-calendar-2035-key-takeaways'),
     (day(10, 28), "ICC Men's Champions Trophy ends (India)", 'Cricket', R, 'https://www.wisden.com/cricket-news/icc-mens-tournament-calendar-2035-key-takeaways')]
P = lambda d, n, s, why: S.append((d, n + ' (projected; date TBD)', s, 'projected', 'Pattern: ' + why))
P(day(1, 1), 'Rose Bowl Game', 'Football', 'January 1')
P(day(1, 3), 'PDC World Darts Championship final', 'Snooker & Darts', 'final held Jan 1-3 (Jan 3 in 2024-2027)')
P(nth(1, 'Sat', 2), 'Dakar Rally begins', 'Motorsport', 'second Saturday of January'); P(plus(nth(1, 'Sat', 2), 14), 'Dakar Rally ends', 'Motorsport', 'two weeks after start (Saturday)')
P(nth(1, 'Sun', -1), 'Australian Open final day', 'Tennis', 'final Sunday of January')
P(nth(2, 'Fri', 1), 'Six Nations begins', 'Rugby', 'first Friday of February'); P(plus(nth(2, 'Fri', 1), 36), 'Six Nations ends', 'Rugby', 'five rounds over six weekends, start + 36 days')
P(nth(2, 'Sat', 1), 'NHL All-Star Game', 'Hockey', 'first Saturday of February'); P(nth(2, 'Sat', 3), 'NHL Stadium Series', 'Hockey', 'third Saturday of February')
P(nth(2, 'Sun', 3), 'Daytona 500', 'Motorsport', 'third Sunday of February'); P(nth(2, 'Sun', 3), 'NBA All-Star Game', 'Basketball', 'third Sunday of February')
P(nth(3, 'Sat', 1), 'Iditarod begins', 'Winter Sports', 'first Saturday in March'); P(nth(3, 'Sun', 1), 'MotoGP season opener', 'Motorsport', 'first Sunday of March')
P(nth(3, 'Sun', 1), 'Tokyo Marathon', 'Running & Athletics', 'first Sunday in March')
P(day(3, 21), 'World Figure Skating Championships begin', 'Winter Sports', 'late-March Wed-Sun pattern'); P(day(3, 25), 'World Figure Skating Championships end', 'Winter Sports', 'late-March Wed-Sun pattern')
P(day(3, 29), 'MLB Opening Day', 'Baseball', 'Thursday of last full week of March')
P(day(4, 14), 'Grand National', 'Horse Racing', 'second Saturday of April, clear of Easter weekend (Apr 1)')
P(nth(4, 'Sat', 2), "Women's Six Nations begins", 'Rugby', 'second Saturday of April'); P(plus(nth(4, 'Sat', 2), 35), "Women's Six Nations ends", 'Rugby', 'five weekends after start')
P(nth(4, 'Mon', 3), 'Boston Marathon', 'Running & Athletics', "Patriots' Day, third Monday of April"); P(nth(4, 'Sun', 4), 'London Marathon', 'Running & Athletics', 'late-April Sunday (Apr 25, 2027; Apr 23, 2028)')
P(nth(4, 'Thu', -1), 'NFL Draft begins', 'Football', 'last Thursday of April')
P(plus(derby, -1), 'Kentucky Oaks', 'Horse Racing', 'Friday before Kentucky Derby')
P(day(5, 5), "Giro d'Italia begins", 'Cycling', 'Saturday near May 8'); P(day(5, 27), "Giro d'Italia ends", 'Cycling', 'three weeks after start (Sunday)')
P(nth(5, 'Sun', 1), 'Miami Grand Prix', 'Motorsport', 'first Sunday of May; F1 2029 calendar not out; weak')
P(nth(5, 'Thu', 2), 'PWHL Walter Cup Final begins', 'Hockey', 'mid-May')
P(day(5, 19), 'FA Cup Final', 'Soccer', 'Saturday a week before UCL final'); P(day(5, 23), 'UEFA Europa League final', 'Soccer', 'Wednesday three days before UCL final'); P(day(5, 26), 'UEFA Champions League final', 'Soccer', 'last Saturday of May')
P(day(5, 20), 'Cape Town Marathon', 'Running & Athletics', 'same Sunday as 2028 (364 days later)'); P(day(5, 26), 'MLS Cup', 'Soccer', 'late May under the new calendar')
P(mdw, 'Coca-Cola 600', 'Motorsport', 'Sunday of Memorial Day weekend'); P(mdw, 'Indianapolis 500', 'Motorsport', 'Sunday of Memorial Day weekend')
P(day(5, 28), 'Isle of Man TT begins', 'Motorsport', 'the last Monday of May (May 31, 2027; May 29, 2028)'); P(day(6, 9), 'Isle of Man TT ends', 'Motorsport', 'the Saturday twelve days after the start')
P(day(5, 31), 'NBA Finals begin', 'Basketball', 'early June, Thursday (June 3, 2027; June 1, 2028)')
P(day(6, 1), 'Stanley Cup Final begins', 'Hockey', 'early June'); P(day(5, 31), "NCAA Women's College World Series begins", 'Baseball', 'the Thursday after Memorial Day')
P(day(6, 3), "U.S. Women's Open final round", 'Golf', 'first Sunday of June'); P(nth(6, 'Sun', 1), 'Monaco Grand Prix', 'Motorsport', 'first Sunday of June; F1 2029 calendar not out')
P(day(6, 10), 'French Open final day', 'Tennis', 'Sunday five weeks before Wimbledon final'); P(nth(6, 'Sun', 2), 'Comrades Marathon', 'Running & Athletics', 'second Sunday in June')
P(day(6, 9), 'Belmont Stakes', 'Horse Racing', 'Saturday five weeks after the Kentucky Derby (05/05/2029)'); P(nth(6, 'Sat', 2), '24 Hours of Le Mans begins', 'Motorsport', 'second weekend of June, Saturday start')
P(nth(6, 'Fri', 3), "NCAA Men's College World Series begins", 'Baseball', 'third Friday of June'); P(day(6, 19), 'Royal Ascot begins', 'Horse Racing', 'Tuesday falling Jun 14-20'); P(day(6, 23), 'Royal Ascot ends', 'Horse Racing', 'Saturday after Tuesday start')
P(nth(6, 'Sun', 4), "Women's PGA Championship final round", 'Golf', 'last full-week Sunday in June')
P(day(6, 30), 'Tour de France begins', 'Cycling', 'the Saturday nearest July 1'); P(day(7, 22), 'Tour de France ends', 'Cycling', 'the Sunday three weeks after the start')
P(nth(7, 'Tue', 2), 'MLB All-Star Game', 'Baseball', 'second Tuesday of July'); P(day(7, 15), 'Wimbledon final day', 'Tennis', 'the Sunday two weeks after the first Monday of July')
P(day(7, 22), 'The Open Championship final round', 'Golf', 'back to mid-July in 2029 (R&A); host Carnoustie'); P(nth(8, 'Sun', 1), "AIG Women's Open final round", 'Golf', 'first Sunday of August')
P(nth(8, 'Wed', 3), 'Little League World Series begins', 'Baseball', 'Wednesday mid-August (third Wednesday)'); P(nth(8, 'Sat', -1), 'Travers Stakes', 'Horse Racing', 'last Saturday of August')
P(nth(8, 'Sun', -1), 'Sydney Marathon', 'Running & Athletics', 'last Sunday of August'); P(day(9, 1), 'Vuelta a España begins', 'Cycling', 'Saturday near Sep 4'); P(day(9, 23), 'Vuelta a España ends', 'Cycling', 'three weeks after start (Sunday)')
P(plus(ld, 3), 'NFL Kickoff Game', 'Football', 'Thursday after Labor Day (Sep 3)'); P(plus(ld, 6), 'U.S. Open final day', 'Tennis', 'the Sunday after Labor Day')
P(nth(9, 'Sun', -1), 'Ryder Cup final day', 'Golf', 'late-September Sunday; Hazeltine, date not announced'); P(nth(9, 'Sun', -1), 'Berlin Marathon', 'Running & Athletics', 'last Sunday of September')
P(nth(9, 'Sun', -1), 'Laver Cup final day', 'Tennis', 'last Sunday in September')
P(day(9, 23), 'UCI Road World Championships begin', 'Cycling', 'September 2029, Denmark; the last week of the month, date not announced'); P(day(9, 30), 'UCI Road World Championships end', 'Cycling', 'September 2029, Denmark; the last week of the month, date not announced')
P(day(10, 1), 'WNBA Finals begin', 'Basketball', 'early October'); P(nth(10, 'Sun', 2), 'Bathurst 1000', 'Motorsport', 'second Sunday of October'); P(nth(10, 'Sat', 2), 'Ironman World Championship', 'Running & Athletics', 'second Saturday of October (Kona)')
P(day(10, 26), 'World Series begins', 'Baseball', 'late October, a Friday'); P(day(10, 21), 'United States Grand Prix', 'Motorsport', 'Sunday around Oct 20-25 (Austin); weak')
P(nth(11, 'Sat', 1), "Breeders' Cup final day", 'Horse Racing', 'first Saturday of November; weak'); P(nth(11, 'Tue', 1), 'Melbourne Cup', 'Horse Racing', 'first Tuesday in November')
P(nth(11, 'Sun', 2), 'NASCAR Cup Series Championship', 'Motorsport', 'second Sunday of November; weak'); P(nth(11, 'Sat', 3), 'Las Vegas Grand Prix', 'Motorsport', 'Saturday of third weekend in November'); P(nth(11, 'Sat', 3), 'NWSL Championship', 'Soccer', '364 days after 2028 date')
P(nth(11, 'Sun', 3), 'ATP Finals final day', 'Tennis', 'third Sunday of November'); P(nth(11, 'Sat', -1), 'Copa Libertadores final', 'Soccer', 'last Saturday in November'); P(nth(12, 'Sat', 2), 'Army-Navy Game', 'Football', 'second Saturday of December')
add('sports.tsv', [[d.isoformat(), *r] for d, *r in S])

# --- curation.tsv: the events corrected by hand in earlier years. A rule for each, checked on the rows for 2027 and 2028 below.
sb = day(2, 11)
T = {'Preakness Stakes': mdw, 'Malcolm X Day': day(5, 19), 'Declaration of the Bab': day(5, 23), 'Festival of Ridvan': day(4, 20), '12th Day of Ridvan': day(5, 1), "Ascension of Bahau'llah": day(5, 28), 'World Religion Day': day(1, 21),
     'Diwali': day(11, 5), 'Vijaya Dashami': day(10, 16), 'First Day of Ramadan': day(1, 16), 'Last Day of Ramadan': day(2, 13), 'Day of Arafah': day(4, 23), 'Mawlid an-Nabi (Eid-e-Milad an-Nabi)': day(7, 24), 'Ashura': day(5, 23), 'Islamic New Year': day(5, 14),
     'Tu Bishvat': day(1, 31), 'Passover': day(3, 31), 'Yom Yerushalayim': day(5, 13), 'Shavuot': day(5, 20), "Tisha B'Av": day(7, 22), 'Rosh Hashanah': day(9, 10), 'Sukkot': day(9, 24), 'Shemini Atzeret': day(10, 1),
     'Stop Food Waste Day': nth(4, 'Wed', -1), 'International Homeless Animals Day': nth(8, 'Sat', 3), 'International Noise Awareness Day': nth(4, 'Wed', -1), 'National Family Health History Day': nth(11, 'Thu', 4),
     'National Depression Screening Day': day(10, 11), 'International Day of Pink': nth(4, 'Wed', 2), 'Iditarod Trail Sled Dog Race': nth(3, 'Sat', 1), 'National Dance Day': nth(9, 'Sat', 3), 'World Tb-303 Appreciation day': day(3, 3),
     'DiscoverE Girl Day': day(2, 22), 'National Fossil Day': nth(10, 'Wed', 2), 'National Taco Day': nth(10, 'Tue', 1), 'National French Fry Day': nth(7, 'Fri', 2), 'National Pork Rind Day': sb, 'National Football Hangover Day': plus(sb, 1),
     'National Pharmacy Technician Day': nth(10, 'Tue', 3), 'Boston Tea Party Anniversary': day(12, 16), 'World Tai Chi and Qigong Day': nth(4, 'Sat', -1), 'International Surfing Day': nth(6, 'Sat', 3), 'College Colors Day': plus(ld, -3),
     'World Meditation Day': day(12, 21), 'National Defense Transportation Day': nth(5, 'Fri', 3), 'National Cancer Survivors Day': nth(6, 'Sun', 1), 'National Rural Health Day': nth(11, 'Thu', 3), 'Ombuds Day': nth(10, 'Thu', 2),
     'Ostomy Awareness Day': nth(10, 'Sat', 1), 'Shrove Tuesday / Mardi Gras': day(2, 13), 'Rare Disease Day': day(2, 28), 'Korean Thanksgiving': day(9, 22), 'John Jordan "Buck" O\'Neil Day': day(11, 13),
     'Black Marriage Day': nth(3, 'Sun', 4), 'National Employee Benefits Day': nth(4, 'Thu', 1), 'Paraprofessional Appreciation Day': nth(4, 'Wed', 1), 'National Animal Disaster Preparedness Day': nth(5, 'Sat', 2), 'National Dump the Pump Day': nth(6, 'Thu', 3),
     'Balloons Around the World Day': nth(10, 'Wed', 1), 'Get to Know Your Customers Day': nth(10, 'Thu', 3), 'Zinfandel Day': nth(11, 'Wed', 3), 'National Salesperson Day': nth(12, 'Fri', 2), 'National Re-gifting Day': day(12, 20),
     'National Girls and Women in Sports Day': nth(2, 'Wed', 1), 'Wear BLUE Day': day(6, 15), 'Administrative Professionals Day': nth(4, 'Wed', -1), 'World Maritime Day': nth(9, 'Thu', -1), 'National Voter Registration Day': nth(9, 'Tue', 3),
     'Colorado Day': nth(8, 'Mon', 1), 'Herbert Hoover Day': day(8, 12), 'National First Ladies Day': nth(4, 'Sat', -1), 'National Day of Prayer and Christian Heritage (Zambia)': day(12, 29), 'Astronomy Day': day(4, 21)}
cur = rows('curation.tsv'); by = {}
for r in cur:
    if r['action'] == 'date': by.setdefault(r['name'], r)
miss = [n for n in T if n not in by]; assert not miss, miss
left = sorted(n for n in by if n not in T); print('dated by hand before, no 2029 row:', left)
n = max(int(r['n']) for r in cur); out = []
REN = {r['event']: r['to'] for r in cur if r['action'] == 'rename'}      # an event renamed since is named as it reads now
def cu(act, r, to, why):
    global n; n += 1; out.append([n, act, r['event'], REN.get(r['event'], r['name']), to, '', 'Lief, chat 95 (PTO-253)', why])
for nm, d in T.items(): cu('date', by[nm], d.isoformat(), 'the 2029 date, by the rule or source of the earlier years\' rows')
E = {r['name']: r for r in cur}
for nm, d in {'State Holiday': '2029-04-30', 'National Haiku Poetry Day': '2029-04-18', 'National Leon Day': '2029-11-08', 'Partisan Primary Election Day': '2029-08-14', 'Primary Election Day': '2029-09-11', 'Take Down Tobacco National Day of Action': '2029-03-20',
              'World Fish Migration Day': '2029-05-21'}.items(): cu('undate', E[nm], d, 'as the earlier years\' rows')
# calendarr's own errors in 2029, found by comparing its dates with each event's rule
for i, nm, d, why in [('E04505', 'Black Friday', '2029-11-23', 'the Friday after Thanksgiving (11/22/2029); calendarr has 11/30'), ('E00422', 'Red Nose Day (Comic Relief)', '2029-05-24', 'the Thursday before Memorial Day (05/28/2029); calendarr has 05/31')]:
    n += 1; out.append([n, 'date', i, REN.get(i, nm), d, '', 'Lief, chat 95 (PTO-253)', why])
cu('undate', E['Belmont Stakes'], '2029-06-02', 'as row 347: the year is carried by the projected row in sports.tsv (06/09)')
add('curation.tsv', out)

# The build gives a new event its id, so a row that names one is added by hand after the first build: the tier of Super Bowl LXIII (E06925).
