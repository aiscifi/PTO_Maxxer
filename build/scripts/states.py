"""PTO-219: the state days (state_days.tsv) as dated rows for every page year. No data lives in this file.
rule: date <month> <day> | nth <month> <weekday 0-6, Sunday 0> <which, 9 = last> <days after>
      | week <month> <which, 9 = last> <1 = full week, from its Sunday> | easter <days after>
      | on <YYYY-MM-DD> ... (the dates themselves; state_days_added.tsv)."""
import datetime
D = datetime.date

def easter(y):                                               # Gregorian, anonymous algorithm
    a, b, c = y % 19, y // 100, y % 100
    d, e = b // 4, b % 4
    g = (8 * b + 13) // 25
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 19 * l) // 433
    mo = (h + l - 7 * m + 90) // 25
    return D(y, mo, (h + l - 7 * m + 33 * mo + 19) % 32)

def nth(y, mo, wd, k):                                       # wd: Sunday 0
    if k == 9:
        d = D(y + (mo == 12), mo % 12 + 1, 1) - datetime.timedelta(days=1)
        return d - datetime.timedelta(days=(d.isoweekday() % 7 - wd) % 7)
    d = D(y, mo, 1)
    d += datetime.timedelta(days=(wd - d.isoweekday() % 7) % 7 + 7 * (k - 1))
    return d if d.month == mo else None

def dates_for(rule, y):
    """The rule's date in year y, or None when the year has none (February 29, a fifth weekday)."""
    kind, *n = rule.split()
    if kind == 'on': return next((D.fromisoformat(x) for x in n if x.startswith(f'{y}-')), None)
    n = [int(x) for x in n]
    try:
        if kind == 'date': return D(y, n[0], n[1])
        if kind == 'easter': return easter(y) + datetime.timedelta(days=n[0])
        if kind == 'nth':
            d = nth(y, n[0], n[1], n[2])
            return d and d + datetime.timedelta(days=n[3])
        if kind == 'week':
            if n[2]: return nth(y, n[0], 0, n[1]) if n[1] != 9 else nth(y, n[0], 6, 9) - datetime.timedelta(days=6)
            if n[1] == 9: return D(y + (n[0] == 12), n[0] % 12 + 1, 1) - datetime.timedelta(days=7)
            return D(y, n[0], 1 + 7 * (n[1] - 1))
    except ValueError:
        return None
    raise SystemExit(f'states: unknown rule {rule!r}')

def rows(table, years):
    """Regional rows for build.py: one per state and year. off: yes, or no for a day the state only designates."""
    out = []
    for r in table:
        off = set(r['dayoff'].split())
        for y in years:
            d = dates_for(r['rule'], y)
            if not d: continue
            for s in r['states'].split():
                out.append({'c': 'US', 's': s, 'd': d.isoformat(), 'n': r['name'], 'opt': False, 'off': 'yes' if s in off else 'no', 'src': r['src']})
    return out
