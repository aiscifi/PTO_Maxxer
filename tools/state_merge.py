#!/usr/bin/env python3
"""PTO-219: turn the PTO-157 harvest (synthesized.tsv) into the build's source table.

Reads  docs/data-sources/state-harvest/synthesized.tsv
       build/work/final_events.tsv, final_dates.tsv   (a build run before the merge: what the tool already holds)
Writes build/source/state_days.tsv                    (one row per state day the tool does not hold; rule in the build's grammar)
       docs/data-sources/state-harvest/_merge.tsv     (what happened to every harvest row)
Prints the curation rows (state day-off tags on events the tool already holds) to add to curation.tsv.

A harvest row is an event the tool already holds only when the names match AND the date in the first page year is the same.
Federal holidays are not events. Rows tagged confederacy stay out of the page (chat 34 rule; display is PTO-217, 2.0).
To rerun: build once with state_days.tsv cut to its header and the PTO-219 curation rows removed, then give that build/work folder (or a copy) as the argument.
"""
import csv, datetime, os, re, sys, unicodedata

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
H = os.path.join(ROOT, 'docs', 'data-sources', 'state-harvest')
sys.path.insert(0, os.path.join(ROOT, 'build', 'scripts'))
from states import dates_for          # the build's own rule reader, so the tool and the build agree

MON = {m: i + 1 for i, m in enumerate('january february march april may june july august september october november december'.split())}
DOW = {d: i for i, d in enumerate('sunday monday tuesday wednesday thursday friday saturday'.split())}
ORD = {'first': 1, '1st': 1, 'second': 2, '2nd': 2, 'third': 3, '3rd': 3, 'fourth': 4, '4th': 4, 'fifth': 5, 'last': 9, 'final': 9}
m_ = '(' + '|'.join(MON) + ')'; d_ = '(' + '|'.join(DOW) + ')'; o_ = '(' + '|'.join(ORD) + ')'
NTH = {'thanksgiving': (11, 4, 4), "mother's day": (5, 0, 2), 'memorial day': (5, 1, 9), 'labor day': (9, 1, 1)}
YEARS = (2027, 2028)
D = datetime.date


def rule_of(text, span):
    """The harvest's date wording as a rule of build/scripts/states.py, or None."""
    t = re.sub(r'\s+', ' ', text.lower().replace('complete', 'full')).strip()
    if (x := re.fullmatch(rf'{m_} (\d+)-(\d+) \(floating {d_}\)', t)):          # a weekday inside seven dates
        a, b = int(x[2]), int(x[3])
        if b - a != 6: return None
        if (a - 1) % 7 == 0: return f'nth {MON[x[1]]} {DOW[x[4]]} {(a - 1) // 7 + 1} 0'
        return f'nth {MON[x[1]]} {DOW[x[4]]} 9 0' if D(2027, MON[x[1]], b) + datetime.timedelta(days=1) == D(2027, MON[x[1]] % 12 + 1, 1) or MON[x[1]] == 12 and b == 31 else None
    t = re.sub(r' \((floating|year-specific)[^)]*\)$', '', t)
    t = re.sub(r'(\d)(st|nd|rd|th)\b', r'\1', t).replace(' through ', ' to ').replace('immediately following', 'following')
    t = re.sub(r'thanksgiving day( in november)?', 'thanksgiving', t); t = re.sub(r', sunday to saturday$', '', t)
    t = re.sub(r'^(calendar )?week (in which|that includes) (.*?)( falls| occurs)?$', r'week including \3', t)
    t = re.sub(r'^(\w+ \w+day) to \w+ \w+day (in \w+)$', r'\1 \2', t)
    if (x := re.fullmatch(r"week (?:including|beginning with) (labor day|mother's day|memorial day|thanksgiving)", t)):
        mo, wd, k = NTH[x[1]]; return f'nth {mo} {wd} {k} 0'
    f = lambda p: re.fullmatch(p, t)
    if (x := f(rf'(?:month of )?{m_}')): return f'date {MON[x[1]]} 1'
    if (x := f(rf'{m_} (\d+)(?:,? when it falls on a \w+)?')): return f'date {MON[x[1]]} {x[2]}'
    if (x := f(rf'{o_} {d_} (?:in|of) {m_}')): return f'nth {MON[x[3]]} {DOW[x[2]]} {ORD[x[1]]} 0'
    if (x := f(rf'(?:week of |week \(\w+ to \w+\) containing |week including |week containing |week beginning )?{m_} (\d+)(?: ?(?:to|-) ?(?:{m_} )?\d+)?')):
        return f'date {MON[x[1]]} {x[2]}'
    if (x := f(rf'{o_} (full )?(?:week|seven days|weekend) (?:of|in) {m_}')): return f'week {MON[x[3]]} {ORD[x[1]]} {1 if x[2] else 0}'
    if (x := f(rf'(?:week (?:beginning|beginning with|including|in which the|ending with the) )?(?:the )?{o_} {d_} (?:in|of) {m_}(?: falls)?')):
        return f'nth {MON[x[3]]} {DOW[x[2]]} {ORD[x[1]]} 0'
    if (x := f(rf'{d_} of (?:the )?{o_} week (?:in|of) {m_}')): return f'nth {MON[x[3]]} {DOW[x[1]]} {ORD[x[2]]} 0'
    if (x := f(rf'{o_} day (?:in|of) {m_}')): return f'date {MON[x[2]]} {ORD[x[1]]}'
    if (x := f(rf'(?:{o_} )?{d_} (after|following|before|prior to|preceding|immediately preceding) (?:the )?{o_} {d_} (?:in|of) {m_}')):
        return rel(MON[x[6]], DOW[x[5]], ORD[x[4]], DOW[x[2]], x[3], ORD.get(x[1], 1))
    if (x := f(rf'(?:{o_} )?(?:{d_}|day) (after|following|before|prior to|preceding|immediately preceding) (thanksgiving|mother\'s day|memorial day|labor day)')):
        mo, wd, k = NTH[x[4]]
        return rel(mo, wd, k, DOW[x[2]] if x[2] else None, x[3], ORD.get(x[1], 1))
    if t == 'good friday': return 'easter -2'
    if t in ('shrove tuesday', 'mardi gras'): return 'easter -47'
    if t.startswith('first sunday after first full moon'): return 'easter 0'
    return None


def rel(mo, wd, k, want, how, n):
    """<n-th> <want weekday> after or before the k-th <wd> of <mo>, as days after it."""
    if want is None: off = 1 if how in ('after', 'following') else -1
    elif how in ('after', 'following'): off = ((want - wd - 1) % 7) + 1 + 7 * (n - 1)
    else: off = -(((wd - want - 1) % 7) + 1) - 7 * (n - 1)
    return f'nth {mo} {wd} {k} {off}'


def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r"[’'`\"]", '', s); s = re.sub(r'\(.*?\)', ' ', s)
    s = re.sub(r'\b(national|international|world|day|the|of|and|for|state|in|s)\b', ' ', s)
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def fold(out, state_names, log):
    """One row for the same day under name variants (Women Veterans Day, Women's Veterans Day): same rule, same span, and names
    that agree once state names and filler words are dropped, or nearly so. The name most states use stays; the states join."""
    import difflib
    sn = '|'.join(sorted((x.lower() for x in state_names), key=len, reverse=True))
    def key(n):
        n = re.sub(rf'\b({sn})\b', ' ', norm(n))
        n = re.sub(r'\b(awareness|recognition|appreciation|american|us|united states|u s)\b', ' ', n)
        return ' '.join(w[:-1] if w.endswith('s') and len(w) > 3 else w for w in n.split())
    groups = {}
    for o in out: groups.setdefault((o[1], o[2]), []).append(o)
    res = []
    for g in groups.values():
        sets = []
        for o in g:
            k = key(o[0])
            for st in sets:
                if any(k == k2 or (k and k2 and difflib.SequenceMatcher(None, k, k2).ratio() > 0.85) for k2 in st[0]): st[0].add(k); st[1].append(o); break
            else: sets.append([{k}, [o]])
        for _, rows in sets:
            rows.sort(key=lambda o: (-len(o[3].split()), any(x.lower() in o[0].lower() for x in state_names), len(o[0])))
            keep = list(rows[0])
            for o in rows[1:]:
                keep[3] = ' '.join(sorted(set(keep[3].split()) | set(o[3].split()))); keep[4] = ' '.join(sorted(set(keep[4].split()) | set(o[4].split())))
                if o[5] == 'state': keep[5] = 'state'
                log.append((o[0], o[6], 'state day, under the name ' + keep[0], o[3]))
            if len(rows) > 1:                                # a joined row does not carry one state's name
                for x in state_names:
                    keep[0] = re.sub(rf'^{x} (state )?| in {x}$', '', keep[0])
                keep[0] = keep[0][0].upper() + keep[0][1:]
            res.append(keep)
    return res


def table(path):
    return list(csv.DictReader((l for l in open(path, encoding='utf-8') if not l.startswith('#')), delimiter='\t', quoting=csv.QUOTE_NONE))


def main():
    W = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'build', 'work')
    if any(r['source'].startswith('state') for r in table(os.path.join(W, 'final_events.tsv'))):
        raise SystemExit('state_merge: this build already holds the state days. Give the folder of a build made with state_days.tsv cut to its header.')
    held = {}                                             # (first-year date, normalized name) -> event id
    ev = {r['id']: r for r in table(os.path.join(W, 'final_events.tsv'))}
    for r in table(os.path.join(W, 'final_dates.tsv')):
        e = ev[r['event']]
        if r['year'] != str(YEARS[0]) or e['category'].split('/')[0] in ('world', 'sport'): continue
        for n in [e['name']] + [a for a in e['aliases'].split('|') if a]:
            held.setdefault((r['date'], norm(n)), e['id'])
    SAME = {r['name']: r['event'] for r in table(os.path.join(H, '_same.tsv'))}
    on = {(r['date'], r['event']) for r in table(os.path.join(W, 'final_dates.tsv'))}
    tagged = {}                                           # normalized name -> the states an event of that name is already tagged with
    for r in table(os.path.join(W, 'final_places.tsv')):
        e = ev[r['event']]
        for n in [e['name']] + [a for a in e['aliases'].split('|') if a]:
            tagged.setdefault(norm(n), set()).add(r['place'][3:])
    SUB = {r['code']: r['name'] for r in table(os.path.join(ROOT, 'build', 'source', 'subdivisions.tsv')) if r['country'] == 'US'}
    GENERIC = {r['name'] for r in table(os.path.join(ROOT, 'build', 'source', 'state_generic.tsv'))}
    out, log, tags = [], [], []
    for r in table(os.path.join(H, 'synthesized.tsv')):
        tg = r['tags'].split(); name = r['name'].strip()
        if r['national'] == 'federal': log.append((name, r['date_rule'], 'federal holiday, not an event', '')); continue
        if 'confederacy' in tg: log.append((name, r['date_rule'], 'left out: confederacy (chat 34 rule; PTO-217)', '')); continue
        rule = rule_of(r['date_rule'], r['span'])
        if not rule and r['national'] in ev:               # a day on a religious or lunar calendar: the harvest's own match stands
            off = r['dayoff_states'].split(); hit = r['national']
            log.append((name, r['date_rule'], 'held: ' + hit + ' ' + ev[hit]['name'], ' '.join(off)))
            tags += [(hit, ev[hit]['name'], s) for s in off]; continue
        if not rule: log.append((name, r['date_rule'], 'left out: no rule for this date wording', '')); continue
        d0 = dates_for(rule, YEARS[0])
        if not d0: log.append((name, r['date_rule'], 'left out: no date in ' + str(YEARS[0]), '')); continue
        one = SUB[r['states']] if ' ' not in r['states'] else None
        hit = held.get((d0.isoformat(), norm(name))) or (one and (held.get((d0.isoformat(), norm(f'{name} {one}'))) or held.get((d0.isoformat(), norm(f'{one} {name}')))))
        if name in SAME and (SAME[name] == 'federal' or (d0.isoformat(), SAME[name]) in on): hit = SAME[name]
        if hit == 'federal': log.append((name, r['date_rule'], 'federal holiday, not an event', '')); continue
        if hit:
            off = r['dayoff_states'].split()
            log.append((name, r['date_rule'], 'held: ' + hit + ' ' + ev[hit]['name'], ' '.join(off)))
            tags += [(hit, ev[hit]['name'], s) for s in off]
            continue
        st = [x for x in r['states'].split() if x not in tagged.get(norm(name), ())]
        if not st: log.append((name, r['date_rule'], 'left out: the tool holds this day for the state under another date', r['states'])); continue
        r['states'] = ' '.join(st); r['dayoff_states'] = ' '.join(x for x in r['dayoff_states'].split() if x in st)
        if name in GENERIC:                                  # a name every state could use: it takes its state
            if len(st) > 1: raise SystemExit(f'{name}: a generic name with more than one state')
            name = f'{name} in {SUB[st[0]]}'
        src = 'state_unv' if 'unverified' in tg else 'state'
        out.append([name, rule, r['span'], r['states'], r['dayoff_states'], src, r['date_rule'], r['cite']])
        log.append((name, r['date_rule'], 'state day', r['states']))
    out = fold(out, set(SUB.values()), log)
    with open(os.path.join(ROOT, 'build', 'source', 'state_days.tsv'), 'w', encoding='utf-8') as f:
        f.write('# PTO-219: days, weeks and months a state designates that the tool did not already hold (the PTO-157 harvest; tools/state_merge.py wrote it).\n'
                '# rule: date <month> <day> | nth <month> <weekday 0-6, Sunday 0> <which, 9 = last> <days after> | week <month> <which, 9 = last> <1 = full week, from its Sunday>\n'
                '#   | easter <days after>. A week or a month is one entry on its first day (span). states: postal codes; dayoff: the states that give the day off.\n'
                '# src: state, or state_unv (unverified: a proclamation or resolution of one year, or a date taken from another state). wording: the date as harvested.\n')
        f.write('\t'.join(['name', 'rule', 'span', 'states', 'dayoff', 'src', 'wording', 'cite']) + '\n')
        for o in sorted(out, key=lambda o: (o[0].lower(), o[1])): f.write('\t'.join(o) + '\n')
    with open(os.path.join(H, '_merge.tsv'), 'w', encoding='utf-8') as f:
        f.write('# PTO-219: what the merge did with each row of synthesized.tsv. Written by tools/state_merge.py.\n')
        f.write('name\tdate_rule\tresult\tstates\n')
        for l in log: f.write('\t'.join(l) + '\n')
    from collections import Counter
    c = Counter(l[2].split(':')[0] if not l[2].startswith('left out') else l[2] for l in log)
    for k, v in c.most_common(): print(v, k, file=sys.stderr)
    seen = set()
    for i, n, s in tags:
        if (i, s) not in seen: seen.add((i, s)); print(f'tag\t{i}\t{n}\tUS-{s}\tday_off=yes')


if __name__ == '__main__':
    main()
