"""Collect every day from the source tables into caldata.json, each with a first-pass class, for every year in settings `years`.
Sources: state_days.tsv (PTO-219), cal_q*.tsv (calendarr, first year) + cal_moves_<year>.tsv (later years), un_days.txt, added.tsv, world.json, regional.json,
astro.json, months.tsv + months_years.tsv, sports.tsv, sky.tsv. Rules: rules.tsv stage "class". No data lives in this file; see source/*.tsv."""
import json, re, glob, os, sys, datetime, unicodedata
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv, items, settings
from rules import Rules
import states

YEARS = [int(y) for y in settings()['years'].split(',')]
R = Rules()

def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r"[’'`\"®™]", '', s)
    s = re.sub(r'\b(national|international|world|global|day|the|of|and|for|united nations|un|s)\b', ' ', s)
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()

def same_name(s):  # matching calendarr names across years: case, spacing and a stray year suffix do not matter
    return re.sub(r'\s+', ' ', re.sub(r'\(\s+', '(', re.sub(r'\s+(19|20)\d\d\b', '', s))).strip().lower()

def iso(y, md):
    try: return datetime.date(y, int(md[:2]), int(md[3:5])).isoformat()
    except ValueError:
        if md[:5] == '02-29': return None          # Feb 29 in a common year
        raise SystemExit(f'build: {md!r} is not a date (year {y})')   # PTO-246: any other bad month-day stops the build

UN = {}
for line in items('un_days.txt'):
    d, n = line.split('|', 1)
    UN[norm(n)] = (d, n)

def is_un(name):
    k = norm(name)
    if k in UN: return True
    for uk in UN:
        if len(uk) > 8 and (uk == k or (uk in k and len(k) - len(uk) < 8) or (k in uk and len(uk) - len(k) < 8 and len(k) > 8)):
            return True
    return False
R.special['@un_list'] = is_un

# calendarr: the first year's list, moved per later year
base = []                                              # (MM-DD, name, tag)
for f in sorted(glob.glob('cal_q*.tsv')):
    for line in open(f, encoding='utf-8'):
        md, names = line.rstrip('\n').split('\t')
        m, d = map(int, md.split('-'))
        for raw in names.split('|'):
            tag = raw[0] if raw[0] in '!^*' else ''
            base.append((f'{m:02d}-{d:02d}', (raw[1:] if tag else raw).replace('​', '').strip(), tag))
entries = []
for y in YEARS:
    moves = {}
    if y != YEARS[0]:
        for r in tsv(f'cal_moves_{y}.tsv'):
            moves[same_name(r['name'])] = dict(zip(r['dates_2027'.replace('2027', str(YEARS[0]))].split(','), r[f'dates_{y}'].split(',')))
    for md, n, tag in base:
        if tag == '!': continue                        # federal holidays come from bank_holidays.tsv
        md = moves.get(same_name(n), {}).get(md, md)
        if (dt := iso(y, md)):
            entries.append({'d': dt, 'n': n, 'c': R.route('class', n), 'p': 1 if tag in '*^' else 0, 's': 'calendarr'})

# UN days calendarr lacks (same month-day every year)
cal = {norm(n) for _, n, _ in base}
skip = R.pattern('UN_GAP_SKIP')
for k, (md, n) in UN.items():
    if any(k == c or (len(k) > 8 and (k in c or c in k) and abs(len(k) - len(c)) < 10) for c in cal): continue
    if skip.search(n): continue
    for y in YEARS:
        if (dt := iso(y, md)): entries.append({'d': dt, 'n': n, 'c': 'un', 'p': 0, 's': 'UN'})

# Month-long observances (every year, with per-year changes), sporting and sky events (dated rows) carry their own path
month_names = set()
over = {(r['name'], int(r['year'])): r for r in tsv('months_years.tsv')}
for m in tsv('months.tsv'):
    month_names.add(m['name']); month_names.update(x for x in m['aliases'].split('|') if x)
    for y in YEARS:
        o = over.get((m['name'], y), {})
        if (dt := iso(y, o.get('start') or m['start'])):
            entries.append({'d': dt, 'n': o.get('new_name') or m['name'], 'c': 'months', 'p': 1 if m['tier'].startswith('Federally') else 0,
                            's': 'months', 'path': f"months/{m['tier']}/{m['theme']}"})
entries = [e for e in entries if not (e['s'] == 'calendarr' and e['n'] in month_names)]
MORE = {r['subcategory'] for r in tsv('regions.tsv') if r['region'] == 'US' and r['place'] == 'more'}   # PTO-176: US placement only
for x in tsv('sports.tsv'):
    entries.append({'d': x['date'], 'n': x['name'], 'c': 'sport', 'p': 1, 's': 'sports', 'path': 'sport/More Sports ...' if x['sport'] in MORE else f"sport/{x['sport']}"})
for x in tsv('sky.tsv'):
    entries.append({'d': x['date'], 'n': x['name'], 'c': 'relig', 'p': 1, 's': 'sky', 'path': x['category']})

regional = json.load(open('regional.json'))
for a in tsv('added.tsv'):
    if a['region']:
        c, s = a['region'].split('-')
        regional.append({'c': c, 's': s, 'd': a['date'], 'n': a['name'], 'opt': False, 'added': True})
    else:
        e = {'d': a['date'], 'n': a['name'], 'c': a['class'], 'p': 1, 's': 'added'}
        if a.get('path'): e['path'] = a['path']
        entries.append(e)

regional += states.rows(tsv('state_days.tsv') + tsv('state_days_added.tsv'), YEARS)   # PTO-219: the state days, one row per state and year

# PTO-259: a year of the window with no dates of its own in a dated table shows fewer days, or shows movable days on another year's date, and nothing on the page says so
def missing(y):
    out = [t for t, rows, k in [(f, tsv(f + '.tsv'), k) for f, k in (('bank_holidays', 'date'), ('added', 'date'), ('sports', 'date'), ('sky', 'date'), ('mandated', 'from'))]
           + [(f, json.load(open(f + '.json')), 'd') for f in ('world', 'regional')] if not any(str(r[k]).startswith(str(y)) for r in rows)]
    if str(y) not in open('astro.json', encoding='utf-8').read(): out.append('astro')
    if y != YEARS[0]:
        if not tsv(f'cal_moves_{y}.tsv'): out.append(f'cal_moves_{y}')
        if ('Advent', y) not in over: out.append('months_years')
    cur = [r for r in tsv('curation.tsv') if r['action'] == 'date']; had = {r['event'] for r in cur if r['to'].startswith(str(y - 1))}; gone = had - {r['event'] for r in cur if r['to'].startswith(str(y))}
    if y != YEARS[0] and len(gone) > len(had) / 4: out.append(f'curation ({len(gone)} events dated by hand in {y - 1} only)')
    return out
for y in YEARS:
    for t in missing(y): print(f'WARNING: {y} has no dates in {t} (docs/rollover.md)', file=sys.stderr)

json.dump({'entries': entries, 'world': json.load(open('world.json')), 'regional': regional, 'astro': json.load(open('astro.json'))},
          open('caldata.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('entries', len(entries), dict(Counter(e['c'] for e in entries)))
