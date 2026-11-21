"""Give every day a category path and write data2.js for the page.
Data: names.tsv (exact names), rules.tsv (keyword rules), drop.txt, countries.tsv, subdivisions.tsv, categories.tsv,
bank_holidays.tsv, sources.tsv, settings.tsv, dedup.tsv. No data lives in this file.
Day numbers count from Jan 1 of the first page year. astro.json keeps each event's Pacific time; the page shows the date only.
Same-day duplicates are merged (dedup.py); a kept row carries the merged names as a sixth element."""
import json, datetime, sys, os
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv, items, settings
from rules import Rules
from dedup import merge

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
for d, n, _time in D['astro']:
    rows.append([doy(d), n, R.route('astro', n), 1, SRC.index('astro')])
for e in D['entries']:
    if e['n'].lower() in DROP: continue
    path, name = path_for(e['n'], e['c'], e.get('path'))  # names.tsv, then rules (name only, so every year classifies alike)
    if path == '-': continue
    rows.append([doy(e['d']), name, path, e['p'], SRC.index(e['s'])])
for w in D['world']:
    c = COUNTRY[w['c']]
    rows.append([doy(w['d']), w['n'], f"world/{c['region']}/{c['name']}", 1, SRC.index('world')])
for r in D['regional']:
    s = SUBDIV[(r['c'], r['s'])]
    rows.append([doy(r['d']), r['n'] + (' (not statutory)' if r['opt'] else ''), f"region/{s['group']}/{s['name']}", 1,
                 SRC.index('added' if r.get('added') else 'regional')])

BANK = tsv('bank_holidays.tsv')
rows, merged, dropped = merge(rows, [(doy(b['date']), b['name']) for b in BANK])
print('dedup: merged', merged, 'dropped as Federal Reserve duplicates', dropped)
paths = sorted({r[2] for r in rows})
cnt = Counter(r[2] for r in rows)
for p in paths: print(f'{cnt[p]:5d}  {p}')
P = {p: i for i, p in enumerate(paths)}
out = sorted([[r[0], r[1], P[r[2]], r[3], r[4]] + (['|'.join(r[5])] if r[5] else []) for r in rows], key=lambda x: (x[0], x[2], x[1]))
meta = {
    'years': YEARS,
    'leadIn': {'i': doy(SET['lead_in_date']), 'name': SET['lead_in_name']},
    'leadOut': int(SET['lead_out_days']),
    'defaults': {'grant': int(SET['default_grant']), 'carry': int(SET['default_carryover']), 'bridge': int(SET['default_bridge']), 'mandLong': int(SET['mandated_long_days']),
                 'weekOff': SET['default_week_off'].split(',')},
    'auto': {'gap': int(SET['auto_gap_days']), 'gapW': float(SET['auto_gap_weight']), 'summer': [int(m) for m in SET['auto_summer_months'].split(',')], 'summerPct': int(SET['auto_summer_pct']),
             'bands': {k: [int(v) for v in SET['auto_band_' + k].split(',')] for k in ('long', 'week', 'ext')}},
    'bank': [{'id': b['id'], 'i': doy(b['date']), 'name': b['name'], 'def': b['default'] == 'on', 'obs': bool(b['observed_of'])}
             for b in BANK],
    'cats': [{'id': c['id'], 'name': c['name'], 'c': c['color'], 'def': c['default'] == 'on', 'hint': c['hint']} for c in tsv('categories.tsv')],
    'src': [{'id': s['id'], 'label': s['label'], 'tag': s['tag']} for s in tsv('sources.tsv')],
    'links': [{'key': l['key'], 'label': l['label'], 'url': l['url'], 'kind': l['kind']} for l in tsv('links.tsv')],
    'icons': [{'match': i['match'], 'text': i['text'], 'icon': i['icon']} for i in tsv('icons.tsv')],
    'mandated': [{'set': m['set'], 'name': m['name'], 'a': m['from'], 'b': m['to']} for m in tsv('mandated.tsv')],
    'important': {'names': [r['value'] for r in tsv('important.tsv') if r['kind'] == 'name'],
                  'leaves': [r['value'] for r in tsv('important.tsv') if r['kind'] == 'leaf']},
}
for b in meta['bank']:
    b['of'] = next((r['observed_of'] for r in BANK if r['id'] == b['id']), '') or b['id']
js = ('const PATHS=' + json.dumps(paths, ensure_ascii=False) + ';\nconst EV=' + json.dumps(out, ensure_ascii=False, separators=(',', ':'))
      + ';\nconst META=' + json.dumps(meta, ensure_ascii=False) + ';')
open('data2.js', 'w').write(js)
json.dump([[r[1], r[2]] for r in rows], open('review.json', 'w'), ensure_ascii=False)
print(len(js), len(out))
