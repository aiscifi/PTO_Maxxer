"""Give every day a category path and write data2.js for the page.
Data: names.tsv (exact names), rules.tsv (keyword rules), drop.txt, countries.tsv, subdivisions.tsv, categories.tsv,
bank_holidays.tsv, sources.tsv, settings.tsv, dedup.tsv. No data lives in this file.
Day numbers count from Jan 1 of the first page year. astro.json gives each event's Pacific date, which its id is made with, and its UTC time (meta sky, PTO-703).
Same-day duplicates are merged (dedup.py); a kept row carries the merged names as a sixth element."""
import json, datetime, sys, os
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv, items, settings
from rules import Rules
from dedup import merge
import events

SET = settings()
D = json.load(open('caldata.json'))
R = Rules()
YEARS = [int(y) for y in SET['years'].split(',')]
base = datetime.date(YEARS[0], 1, 1)
doy = lambda s: (datetime.date.fromisoformat(s[:10]) - base).days
NAMES = {r['name']: r for r in tsv('names.tsv')}
DROP = set(items('drop.txt'))
SRC = [r['id'] for r in tsv('sources.tsv')]
COUNTRY = {r['code']: r for r in tsv('countries.tsv')}
SUBDIV = {(r['country'], r['code']): r for r in tsv('subdivisions.tsv')}
STAGE_FOR_CLASS = {'usobs': 'usobs', 'relig': 'relig', 'un': 'un'}

def path_for(n, c, fixed=None):
    if fixed: return fixed, n
    if n in NAMES: return NAMES[n]['path'], NAMES[n]['new_name'] or n
    try: return R.route('pre', n, c), n
    except ValueError: pass
    return R.route(STAGE_FOR_CLASS.get(c, 'serious'), n, c), n

rows = []  # [doy, name, path, popular, src]
for d, n, _time, _utc in D['astro']:
    rows.append([doy(d), n, R.route('astro', n), 1, SRC.index('astro')])
for e in D['entries']:
    if e['n'].lower() in DROP: continue
    path, name = path_for(e['n'], e['c'], e.get('path'))  # names.tsv, then rules (name only, so every year classifies alike)
    if path == '-': continue
    rows.append([doy(e['d']), name, path, e['p'], SRC.index(e['s'])])
for w in D['world']:
    c = COUNTRY[w['c']]
    rows.append([doy(w['d']), w['n'], f"world/{c['region']}/{c['name']}", 1, SRC.index('world')])
OPT, NOOFF = set(), set()
for r in D['regional']:
    s = SUBDIV[(r['c'], r['s'])]
    row = [doy(r['d']), r['n'], f"region/{r['c']}/{r['c']}-{r['s']}", 1, SRC.index(r.get('src') or ('added' if r.get('added') else 'regional'))]
    if r['opt']: OPT.add(tuple(row[:3]))               # not statutory: the optional day-off marker on the place tag (PTO-155)
    if r.get('off') == 'no': NOOFF.add(tuple(row[:3])) # PTO-219: a day the state designates and does not give off
    rows.append(row)

BANK = tsv('bank_holidays.tsv')
rows, merged, dropped = merge(rows, [(doy(b['date']), b['name']) for b in BANK])
print('dedup: merged', merged, 'dropped as Federal Reserve duplicates', dropped)
# PTO-155: events, place tags and dates; then Lief's decisions (curation.tsv)
events.CFG.update(home=SET['home_country'], national_tops=SET['national_tops'].split(','), place_lists=SET['place_lists'].split('|'),
                  tier_lists={int(k[10:]): v for k, v in SET.items() if k.startswith('tier_list_')},
                  tier_from={v: int(k[10:]) for k, v in SET.items() if k.startswith('tier_from_')}, tier_default=int(SET['tier_default']), tier_list_except=SET.get('tier_unlisted', '').split(','), split={k for k in SET.get('split_by_state', '').split(',') if k}, split_date={k for k in SET.get('split_by_date', '').split(',') if k}, base=base)
E = events.identify(rows, OPT, NOOFF, {c['name']: c['code'] for c in COUNTRY.values()})
for e in E.values(): e.srcid = SRC[e.src]; e.key_cat = e.cat
B = events.assign_ids(E)
iso = lambda d: (base + datetime.timedelta(days=d)).isoformat()
year_doy = lambda y: (doy(f'{y}-01-01'), doy(f'{y + 1}-01-01')) if isinstance(y, int) else doy(y)
for n, act, k in events.curate(B, year_doy, years=YEARS): print(f'curation {n}: {act} x{k}')
place_name = lambda p: SUBDIV[tuple(p.split('-'))]['name'] if '-' in p else SET['home_country_name'] if p == SET['home_country'] else COUNTRY[p]['name']
paths, places, evt, dt, live = events.page_data(B, place_name, SRC.index, lambda d: (base + datetime.timedelta(days=d)).year)
events.write_tables(live, iso)
cnt = Counter(paths[evt[r[1]][2]] for r in dt)   # by home category
for p in paths: print(f'{cnt[p]:5d}  {p}')
meta = {
    'years': YEARS,
    'leadIn': {'i': doy(SET['lead_in_date']), 'name': SET['lead_in_name']},
    'leadOut': int(SET['lead_out_days']),
    'defaults': {'grant': int(SET['default_grant']), 'carry': int(SET['default_carryover']), 'useBy': SET['default_use_by'], 'mandLong': int(SET['mandated_long_days']),
                 'weekOff': SET['default_week_off'].split(',')},
    'auto': {'gap': int(SET['auto_gap_days']), 'gapW': float(SET['auto_gap_weight']), 'summer': [int(m) for m in SET['auto_summer_months'].split(',')], 'summerPct': int(SET['auto_summer_pct']),
             'bands': {k: [int(v) for v in SET['auto_band_' + k].split(',')] for k in ('long', 'week', 'two', 'ext')},
             'hol': [g.split(',') for g in SET['auto_holiday_order'].split(';')], 'balWeek': int(SET['auto_bal_week_pto']), 'extWeeks': int(SET['auto_ext_weeks']), 'twoWeeks': int(SET['auto_two_weeks'])},
    'bank': [{'id': b['id'], 'i': doy(b['date']), 'name': b['name'], 'def': b['default'] == 'on', 'obs': bool(b['observed_of']), **({'al': b['aliases']} if b.get('aliases') else {}), **({'sol': 1} if 'solemn' in (b.get('marks') or '') else {})}
             for b in BANK],
    'cats': [{'id': c['id'], 'name': c['name'], 'c': c['color']} for c in tsv('categories.tsv')],
    'src': [{'tag': s['tag']} for s in tsv('sources.tsv')],
    'links': [{'key': l['key'], 'label': l['label'], 'url': l['url']} for l in tsv('links.tsv')],
    'groups': {g['name']: g['under'] for g in tsv('search_groups.tsv')},   # PTO-378
    'remIcons': [[i['icon'], i['label'], int(i['place'] or 0), i['words']] for i in tsv('reminder_icons.tsv')],   # PTO-216, PTO-521
    'icons': [{'match': i['match'], 'text': i['text'], 'icon': i['icon']} for i in tsv('icons.tsv')],
    'mandated': [{'set': m['set'], 'name': m['name'], 'a': m['from'], 'b': m['to']} for m in tsv('mandated.tsv')],
    'short': {r['name']: r['short'] for r in tsv('short_names.tsv')},
    'placeLists': SET['place_lists'].split('|'),
    'extra': [{'k': r['id'], 'name': r['name'], 'rule': [r['rule'].split()[0]] + [int(x) for x in r['rule'].split()[1:]]} for r in tsv('employer_days.tsv')],   # PTO-170
    'pkgs': [{'k': r['id'], 'name': r['name'], 'set': r['days'].split(','), **({'opm': True} if r['opm'] == 'yes' else {}), **({'every': True} if r['every'] == 'yes' else {}), **({'sched': True} if r['sched'] == 'yes' else {})} for r in tsv('packages.tsv')],
    'noMajorTops': SET['no_major_tops'].split(','),   # PTO-139, chat 37
    'countries': [{'code': r['code'], 'name': r['name']} for r in tsv('countries.tsv')],   # PTO-386 (chat 85): the Country field's list, after the United States
}
# PTO-221: each state's closings, dated for every page year: {place: {open: [holiday ids], sat: 1 where a Saturday holiday moves to Friday, add: [[name, [days]]]}}
def closings():
    import states
    out = {}
    for r in tsv('state_closings.tsv'):
        c = out.setdefault('US-' + r['state'], {'open': [], 'sat': 1, 'add': []})
        if r['kind'] == 'open': c['open'].append(r['rule'])
        elif r['kind'] == 'sat': c['sat'] = 0
        elif r['kind'] == 'add':
            days = []
            for y in YEARS:
                d = None if r['years'] == 'even' and y % 2 else states.dates_for(r['rule'], y)
                if not d: continue
                wd = d.isoweekday()   # Saturday 6, Sunday 7
                if wd == 6: d += datetime.timedelta(days={'fm': -1, 'mm': 2}.get(r['shift'], 0))
                elif wd == 7: d += datetime.timedelta(days=1 if r['shift'] in ('fm', 'm', 'mm') else 0)
                days.append(doy(d.isoformat()))
            c['add'].append([r['name'], days])
    return out
meta['closings'] = closings()
# PTO-703: the celestial events whose time is known: [day in the tables, name, minutes from the first page day at 0:00 UTC], and the states whose own date is used
utcmin = lambda s: int((datetime.datetime.strptime(s, '%Y-%m-%dT%H:%MZ') - datetime.datetime(YEARS[0], 1, 1)).total_seconds() // 60)
meta['sky'] = [[doy(d), n, utcmin(u)] for d, n, _t, u in D['astro']] + [[doy(r['date']), r['name'], utcmin(r['utc'])] for r in tsv('sky.tsv') if r['utc']]
meta['zones'] = {'US-' + r['state']: r['zone'] for r in tsv('state_zones.tsv')}
# PTO-312 (Lief, chat 103): themes.tsv, a faded picture behind the calendar and the Timeline and the page's neutral colors warmed to it.
# PTO-532 (Lief, chat 105): the picture (img) and the print (full) are files beside the page, loaded only when the theme is chosen
# (assemble.py copies them to build/themes/), and from PTO-692 the tile's thumbnail with them: nothing of a theme's pictures travels inside the page. An empty column keeps the page's own value.
import base64
meta['themes'] = [{k: v for k, v in r.items() if v != ''} for r in tsv('themes.tsv')]   # PTO-692: the tile's thumbnail is a file too
# PTO-626 (Lief, 12/27/2026): colors.tsv, the themes that are colors alone: a light and a dark row each, a column a token of the page (docs/themes.md).
meta['colors'] = tsv('colors.tsv')
# PTO-261 (Lief, chat 77): About's Attributions, the sites whose pages attest an event (provenance.tsv: live, a URL, not an
# aggregator), by kind of source and then by count. Tier A is laws, governments and the UN; B an originator's own page; the rest C.
PROV = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'source', 'provenance.tsv')   # PTO-261: read from source/, wherever the build runs
PROV_ROWS = tsv(PROV) if os.path.exists(PROV) else []
def attributions():
    import re, collections
    G = {k: collections.Counter() for k in 'ABC'}
    for r in PROV_ROWS:
        if r['status'] == 'live' and r['attest'].startswith('http') and r['kind'] not in ('', 'none', 'aggregator'):
            G[r['tier'] if r['tier'] in 'AB' else 'C'][re.sub(r'^https?://(www\.)?([^/]+).*', r'\2', r['attest']).lower()] += 1
    return [[k, sorted(G[k].items(), key=lambda x: (-x[1], x[0]))] for k in 'ABC']
meta['attr'] = attributions()
# PTO-261 (Lief, chat 77, option 1): an event's name in Day details links to its attesting page (the same rows as Attributions)
meta['att'] = {str(int(r['id'][1:])): r['attest'] for r in PROV_ROWS
               if r['status'] == 'live' and r['attest'].startswith('http') and r['kind'] not in ('', 'none', 'aggregator')}
for b in meta['bank']:
    b['of'] = next((r['observed_of'] for r in BANK if r['id'] == b['id']), '') or b['id']
dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
# Lief, chat 35 (11/22): every section and subsection title reads 'and', not '&'. The source tables keep '&' in their paths
# (rules, curation, settings, the registry); the titles are respelled here, once, as the page data is written.
ttl = lambda s: s.replace(' & ', ' and ')
for c in meta['cats']: c['name'] = ttl(c['name'])
meta['placeLists'] = [ttl(p) for p in meta['placeLists']]
js = ('const PATHS=' + json.dumps([ttl(p) for p in paths], ensure_ascii=False) + ';\nconst PLACES=' + dump(places) + ';\nconst EVT=' + dump(evt)
      + ';\nconst DT=' + dump(dt) + ';\nconst META=' + json.dumps(meta, ensure_ascii=False) + ';')
open('data2.js', 'w').write(js)
print(len(js), len(evt), len(dt))
