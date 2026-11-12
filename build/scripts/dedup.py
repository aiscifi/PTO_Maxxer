"""Merge same-day duplicates. Rules and word lists come from dedup.tsv; this file holds none.
rows: [day, name, path, popular, src]. bank: [(day, name)] (Federal Reserve holidays always win).
Returns rows, each with a sixth element: the list of merged-away names (aliases)."""
import re, unicodedata, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv

def load(base='.'):
    T = tsv('dedup.tsv', base)
    one = lambda k: next(r['value'] for r in T if r['kind'] == k)
    return {'stop': re.compile(r'\b(' + one('stop') + r')\b'), 'rank': one('rank').split('|'), 'place': set(one('place').split('|')),
            'same': {r['key']: r['value'] for r in T if r['kind'] == 'same'}}

def key(name, C):
    n = C['same'].get(name, name)
    n = unicodedata.normalize('NFKD', n).encode('ascii', 'ignore').decode().lower()
    n = re.sub(r"[’'`\"]", '', n)
    n = re.sub(r'\s+(19|20)\d\d\b', ' ', n)
    n = C['stop'].sub(' ', n)
    return re.sub(r'[^a-z0-9]+', ' ', n).strip()

def merge(rows, bank, base='.'):
    C = load(base)
    top = lambda p: p.split('/')[0]
    rank = lambda p: C['rank'].index(top(p)) if top(p) in C['rank'] else len(C['rank'])
    banned = {(d, key(n, C)) for d, n in bank}
    groups, out = {}, []
    for r in rows:
        k = key(r[1], C)
        if top(r[2]) in C['place']:
            g = (r[0], k, r[2])                     # per place: only exact same path merges
        else:
            if (r[0], k) in banned: continue          # a Federal Reserve holiday already covers it
            g = (r[0], k, '')
        groups.setdefault(g, []).append(r)
    for g, rs in groups.items():
        rs.sort(key=lambda r: (rank(r[2]), -r[3], len(r[1])))
        keep = list(rs[0]) + [sorted({x[1] for x in rs[1:]} - {rs[0][1]})]
        out.append(keep)
    return out, sum(len(v) - 1 for v in groups.values()), len(rows) - sum(len(v) for v in groups.values())
