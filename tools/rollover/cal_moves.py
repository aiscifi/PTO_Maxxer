#!/usr/bin/env python3
"""Compare two years of calendarr.com's observances pages: the rows of build/source/cal_moves_<new>.tsv on stdout.

  curl -o A.html https://www.calendarr.com/united-states/observances-<base>/   (and <new> to B.html)
  python3 tools/rollover/cal_moves.py A.html B.html <base> <new> > build/source/cal_moves_<new>.tsv

Only names the base list (cal_q1-4.tsv) holds are written. What does not pair (a name on one page alone, or listed a different
number of times) goes to stderr, for a decision by hand."""
import glob, html, os, re, sys
from collections import defaultdict

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../build/source')
MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split()

def key(n): return re.sub(r'\s+', ' ', n.replace('\u200b', '').replace('’', "'")).strip().lower()

def page(path):
    t = open(path, encoding='utf-8').read()
    out, seen, mon = defaultdict(list), {}, 0
    for m in re.finditer(r'id="to-(\w{3})"|<span class="list-holiday-dayweek-wrapper[^"]*">\s*(\d+)\s+\w+\s*</span>.*?class="holiday-name"[^>]*>(.*?)</(?:a|span)>', t, re.S):
        if m[1] is not None:
            if m[1] in MON: mon = MON.index(m[1]) + 1
            continue
        if not mon: continue
        n = html.unescape(re.sub(r'<[^>]+>', '', m[3])).strip()
        d = f'{mon:02d}-{int(m[2]):02d}'
        if d not in out[key(n)]: out[key(n)].append(d)
        seen.setdefault(key(n), n)
    return out, seen

if __name__ == '__main__':
    a, an = page(sys.argv[1]); b, bn = page(sys.argv[2]); y0, y1 = sys.argv[3:5]
    ours, order = defaultdict(list), {}
    for f in sorted(glob.glob(SRC + '/cal_q*.tsv')):
        for line in open(f, encoding='utf-8'):
            md, names = line.rstrip('\n').split('\t'); m, d = map(int, md.split('-'))
            for raw in names.split('|'):
                n = raw.lstrip('!^*'); ours[key(n)].append(f'{m:02d}-{d:02d}'); order.setdefault(key(n), n.replace('\u200b', '').strip())
    print(f'# calendarr {y1} = calendarr {y0} (cal_q1–4.tsv) with these entries moved. Every other entry keeps its {y0} month-day.')
    print(f'# Written by tools/rollover/cal_moves.py from the two observances pages. dates: comma-separated MM-DD, in order; the k-th {y0} date becomes the k-th {y1} date.')
    print(f'name\tdates_{y0}\tdates_{y1}')
    n = same = 0
    for k, name in order.items():
        o, x, y = sorted(ours[k]), sorted(a.get(k, [])), sorted(b.get(k, []))
        if x != o or len(x) != len(y): print('BY HAND', name, 'ours', o, y0, x, y1, y, file=sys.stderr); continue
        if x == y: same += 1; continue
        n += 1; print(name, ','.join(x), ','.join(y), sep='\t')
    for k in b:
        if k not in order: print('NEW NAME', bn[k], b[k], file=sys.stderr)
    print(f'{n} moved, {same} the same', file=sys.stderr)
