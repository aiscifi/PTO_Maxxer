"""PTO-155: the event structure. Turns the merged day rows into four tables and the page data.
  Events   one row per event, with a permanent id (events.tsv keeps the ids; the build only ever appends).
  Places   event + place (US-MA, CA-ON, DE), with the day-off marker (yes / optional / blank) and an optional city.
  Dates    event + day, with the places that keep that date when they differ, and a 'substitute' mark.
  Curation Lief's decisions as rows (curation.tsv), applied after the sources are read, so a re-import cannot undo one.
Identity: a key of top category, country and name. Place sections fold by name inside a country (region) or stay
per country (world, until the Abroad review). No data lives in this file."""
import sys, os, datetime
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv

SUB, NOT_STAT = ' (substitute day)', ' (not statutory)'
SCOPES = ['general', 'national', 'state', 'abroad']
OFF = {'': 0, 'yes': 1, 'optional': 2}
TYPE_TOP = {'relig': 'religious', 'celeb': 'novelty', 'sport': 'sport', 'months': 'month'}   # a topic class; it gates nothing
SKY = ('common/Moon phases', 'common/Seasons & clock changes')
CFG = {}          # from settings.tsv, set by taxonomy.py: home (country), national_tops, place_lists, tier_from {source category: tier}, tier_default, tier_lists {tier: list path}
subs = lambda e: {p for p in e.places if '-' in p}           # the states and provinces among an event's place tags

class Ev:
    def __init__(s, key, name, cat, src):
        s.key, s.name, s.cat, s.src = key, name, cat, src
        s.marks = set()                                      # behavior marks set by curation: solemn
        s.al, s.places, s.dates, s.names, s.lists = [], {}, {}, Counter(), []   # places: code -> [off, city]; dates: doy -> [set|None, as]
        top = cat.split('/')[0]
        s.type = 'sky' if cat in SKY else TYPE_TOP.get(top, 'observance')
        s.tier = CFG['tier_from'].get(cat, CFG['tier_default'])   # PTO-172, chat 37: 2 Major, 3 On calendar, 4 Off (1: Official, the federal and employer holidays)
        if top in CFG['national_tops'] and cat not in CFG['place_lists']: s.places[CFG['home']] = ['', '']   # a national day: tagged with the country
    @property
    def scope(s):                                            # computed from the place tags, never stored (PTO-155, chat 34)
        c = {p for p in s.places if '-' not in p}
        return 'abroad' if c - {CFG['home']} else 'national' if c else 'state' if s.places else 'general'
    def alias(s, n):
        if n and n.lower() != s.name.lower() and n not in s.al: s.al.append(n)

def identify(rows, opt, nooff, country_code):
    """rows: [doy, name, path, popular, src, aliases]. opt: {(doy, name, path)} of optional (not statutory) region rows;
    nooff: those a state designates without a day off (PTO-219). A place keeps the strongest marker any of its rows gives."""
    E = {}
    for doy, name, path, pop, src, al in rows:
        parts = path.split('/'); top = parts[0]; place = None; as_ = ''
        if top == 'region':                                  # region/<country>/<country>-<subdivision>
            if name.endswith(SUB): name, as_ = name[:-len(SUB)], 'substitute'
            key, cat, place = f'region|{parts[1]}|{name.lower()}', f'region/{parts[1]}', parts[2]
            if key in CFG.get('split', ()): key += f'|{place}'   # PTO-378: one event per state
        elif top == 'world':
            place = country_code[parts[2]]; key, cat = f'world|{place}|{name}', path
        else:
            key, cat = f'{top}||{name}', path
            if key in CFG.get('split_date', ()): key += f"|{CFG['base'] + datetime.timedelta(doy):%Y-%m-%d}"   # PTO-383: one event per date
        e = E.get(key) or E.setdefault(key, Ev(key, name, cat, src))
        if e.cat != cat: raise SystemExit(f'events: {name!r} is read into two categories of one section: {e.cat} and {cat}')
        e.names[name] += 1
        for a in al: e.alias(a)
        d = e.dates.setdefault(doy, [set() if top == 'region' else None, as_])
        if place:
            if d[0] is not None: d[0].add(place)
            k3 = (doy, name + (SUB if as_ else ''), path)
            o = 'optional' if k3 in opt else '' if k3 in nooff else 'yes'
            cur = e.places.get(place)
            e.places[place] = [o if cur is None or cur[0] == o or not cur[0] else cur[0] if not o else 'yes', '']
    for e in E.values():
        if e.cat.startswith('region/'): e.name = sorted(e.names.items(), key=lambda t: (-t[1], t[0]))[0][0]
        for d in e.dates.values():
            if d[0] is not None and d[0] == subs(e): d[0] = None            # None: every state the event is tagged with
    return E

def assign_ids(E, path='events.tsv'):
    """Permanent ids. A key already in events.tsv keeps its id; a new key takes the next number; nothing is reused."""
    old = tsv(path) if os.path.exists(path) else []
    ids = {r['key']: r['id'] for r in old}
    nxt = max([int(i[1:]) for i in ids.values()] or [0]) + 1
    for k in sorted(E):
        if k not in ids: ids[k] = f'E{nxt:05d}'; nxt += 1
    for k, e in E.items(): e.id = ids[k]
    gone = {r['key']: r for r in old if r['key'] not in E}
    head = ['id', 'key', 'name', 'category', 'type', 'scope', 'tier', 'source', 'aliases', 'live']
    lines = {e.id: [e.id, e.key, e.name, e.cat, e.type, e.scope, str(e.tier), e.srcid, '|'.join(e.al), 'yes'] for e in E.values()}
    for k, r in gone.items(): lines[r['id']] = [r.get(h, '') for h in head[:-1]] + ['no']
    with open(path, 'w', encoding='utf-8') as f:
        f.write('# PTO-155: one row per event as the sources give it, before curation.tsv is applied. Written by the build (scripts/events.py).\n'
                '# id is permanent: the build appends and never renumbers or reuses. key is what a re-import is matched on. live no: the sources\n'
                '# no longer carry it. Never edit by hand: a change to an event is a row in curation.tsv.\n')
        f.write('\t'.join(head) + '\n')
        for i in sorted(lines): f.write('\t'.join(lines[i]) + '\n')
    return {e.id: e for e in E.values()}

def curate(B, year_doy, path='curation.tsv', years=None, registry='events.tsv'):
    """Apply Lief's decisions in order. event: an id, or cat:<category prefix> for every event read into it.
    PTO-251: a row for an event the sources no longer carry (live no in the registry), and a date or undate row for a year
    outside the window, are skipped and named on stderr; any other row that does not apply stops the build."""
    done = []
    gone = {r['id'] for r in tsv(registry) if r.get('live') == 'no'} if os.path.exists(registry) else set()
    skip = lambda n, why: print(f'curation row {n}: skipped, {why}', file=sys.stderr)
    def get(i, n):
        if i not in B: raise SystemExit(f'curation row {n}: no event {i} (dropped or merged by an earlier row?)')
        return B[i]
    for r in tsv(path):
        n, act, to = r['n'], r['action'], r['to']
        if not r['event'].startswith('cat:') and r['event'] not in B and r['event'] in gone: skip(n, f"{r['event']} is no longer in the sources"); continue
        if act in ('date', 'undate') and years and int(to[:4]) not in years: skip(n, f'{to} is outside the years {years[0]} to {years[-1]}'); continue
        val = dict(x.split('=', 1) for x in r['value'].split(';') if x)
        sel = [e for e in B.values() if e.key_cat.startswith(r['event'][4:])] if r['event'].startswith('cat:') else [get(r['event'], n)]
        if not r['event'].startswith('cat:') and r['name'] and sel[0].name != r['name'] and r['name'] not in sel[0].al:
            raise SystemExit(f"curation row {n}: {r['event']} is {sel[0].name!r}, the row says {r['name']!r}")
        for e in sel:
            if act == 'move': e.cat = to
            elif act == 'rescope':                            # national: tagged with the home country; anything else: not
                if to == 'national': e.places.setdefault(CFG['home'], ['', ''])
                else: e.places.pop(CFG['home'], None)
            elif act == 'tier':
                if to not in ('2', '3', '4'): raise SystemExit(f'curation row {n}: tier is 2 Major, 3 On calendar or 4 Off (1 is Official, from Employer Holidays; chat 37)')
                e.tier = int(to)
            elif act == 'list':
                if to != e.cat and to not in e.lists: e.lists.append(to)
            elif act == 'rename':                             # the old name stays as an alias unless value says alias=no
                old = e.name; e.name = to
                if val.get('alias') != 'no': e.alias(old)
                e.al = [a for a in e.al if a.lower() != to.lower()]
            elif act == 'mark':
                if to != 'solemn': raise SystemExit(f'curation row {n}: the only mark is solemn')
                e.marks.add(to)
            elif act == 'unalias': e.al = [] if to == '*' else [a for a in e.al if a != to]
            elif act == 'undate': e.dates.pop(year_doy(to))   # to: YYYY-MM-DD, one date the event no longer keeps
            elif act == 'drop': del B[e.id]
            elif act == 'tag': e.places[to] = [val.get('day_off', ''), val.get('city', '')]
            elif act == 'untag':                              # PTO-262: to: a place code the event no longer has; a date kept only there goes too
                if to not in e.places: raise SystemExit(f'curation row {n}: {e.id} has no place {to}')
                e.places.pop(to)
                for d in [d for d, v in e.dates.items() if v[0] is not None and to in v[0]]:
                    e.dates[d][0].discard(to)
                    if not e.dates[d][0]: del e.dates[d]
            elif act == 'date':                               # to: YYYY-MM-DD, the event's own date that year
                y = int(to[:4]); lo, hi = year_doy(y)
                if val.get('also') != 'yes':                  # PTO-621: also=yes keeps the year's other dates (a day held on two)
                    for d in [d for d, v in e.dates.items() if lo <= d < hi and v[0] is None]: del e.dates[d]
                e.dates[year_doy(to)] = [None, '']
            elif act == 'merge':
                b = get(to, n)
                if subs(b) and b.scope == 'state':          # a state event's own dates stay its own places only
                    for d, v in b.dates.items():
                        if v[0] is None and d not in e.dates: v[0] = set(b.places)
                for d, v in e.dates.items():
                    pl = v[0] if v[0] is not None else (subs(e) or None)
                    if d in b.dates:
                        if b.dates[d][0] is not None: b.dates[d][0] = None if pl is None else b.dates[d][0] | pl
                    else: b.dates[d] = [pl, v[1]]
                for p, t in e.places.items():
                    if p not in b.places or (t[0] == 'yes' and b.places[p][0] != 'yes'): b.places[p] = [t[0], b.places.get(p, t)[1] or t[1]]
                b.alias(e.name)
                for a in e.al: b.alias(a)
                b.tier = min(b.tier, e.tier); b.lists += [l for l in e.lists if l not in b.lists and l != b.cat]; del B[e.id]
            else: raise SystemExit(f'curation row {n}: unknown action {act!r}')
        done.append((n, act, len(sel)))
    for e in B.values():
        for v in e.dates.values():
            if v[0] is not None and v[0] == subs(e) and e.scope == 'state': v[0] = None
    return done

def page_data(B, place_name, src_index, year_of):
    """PATHS, PLACES, EVT (one row per event), DT (one row per date), in the page's day order.
    An event is in its home category, in every list a curation row names, and in the list of its tier. PTO-709 (Lief, 12/31/2026): State & Local
    (place_lists) holds state and local events only; a national event a state gives a day off for keeps the state's tag and is not listed there too."""
    live = [e for e in B.values() if e.dates]
    for e in live:
        t = None if e.cat.split('/')[0] in CFG.get('tier_list_except', ()) else CFG['tier_lists'].get(e.tier)   # PTO-162: a sporting event's tier does not list it in Popular days
        e.all_lists = [l for l in e.lists + ([t] if t else []) if l != e.cat and not (l in CFG['place_lists'] and e.scope == 'national')]
        e.all_lists = sorted(set(e.all_lists), key=e.all_lists.index)
    paths = sorted({e.cat for e in live} | {l for e in live for l in e.all_lists}); P = {p: i for i, p in enumerate(paths)}
    used = sorted({p for e in live for p in e.places}); PL = {p: i for i, p in enumerate(used)}
    live.sort(key=lambda e: e.id); X = {e.id: i for i, e in enumerate(live)}
    evt = []
    for e in live:
        row = [int(e.id[1:]), e.name, P[e.cat], e.tier, src_index(e.srcid), '|'.join(e.al), SCOPES.index(e.scope),
               [[PL[p], OFF[t[0]]] + ([t[1]] if t[1] else []) for p, t in sorted(e.places.items())] or 0, [P[l] for l in e.all_lists] or 0, int('solemn' in e.marks)]
        while len(row) > 7 and row[-1] == 0: row.pop()
        evt.append(row)
    dt = []
    for e in live:
        away = {}                                            # year -> states that keep a date of their own that year
        for d, v in e.dates.items():
            if v[0] is not None: away.setdefault(year_of(d), set()).update(v[0])
        for d, v in e.dates.items():
            soft = subs(e) - away.get(year_of(d), set()) if v[0] is None and subs(e) and away.get(year_of(d)) else None
            row = [d, X[e.id], sorted(PL[p] for p in v[0]) if v[0] is not None else 0, 1 if v[1] else 0, sorted(PL[p] for p in soft) if soft else 0]
            while len(row) > 2 and row[-1] == 0: row.pop()
            dt.append((d, P[e.cat], e.name, row))
    dt.sort(key=lambda t: t[:3])
    return paths, [[p, place_name(p)] for p in used], evt, [t[3] for t in dt], live

def write_tables(live, iso):
    """The three tables after curation, for reading (build/work, not tracked)."""
    w = lambda name, head, rows: open(name, 'w', encoding='utf-8').write('\n'.join('\t'.join(map(str, r)) for r in [head] + rows) + '\n')
    w('final_events.tsv', ['id', 'name', 'aliases', 'category', 'lists', 'type', 'scope', 'tier', 'source', 'marks'],
      [[e.id, e.name, '|'.join(e.al), e.cat, '|'.join(e.all_lists), e.type, e.scope, e.tier, e.srcid, '|'.join(sorted(e.marks))] for e in live])
    w('final_places.tsv', ['event', 'name', 'place', 'day_off', 'city'], [[e.id, e.name, p, t[0], t[1]] for e in live for p, t in sorted(e.places.items())])
    w('final_dates.tsv', ['event', 'name', 'year', 'date', 'end', 'place', 'as'],
      [[e.id, e.name, iso(d)[:4], iso(d), '', ','.join(sorted(v[0])) if v[0] is not None else '', v[1]] for e in live for d, v in sorted(e.dates.items())])
