"""Moon phases, equinoxes/solstices and supermoons -> astro.json: [Pacific date, name, Pacific time, UTC time], for every page year (pip install ephem).
Run from a folder holding astro_names.tsv and settings.tsv. Supermoon (Nolle's rule, as used by EarthSky and Star Walk): a full moon at or
beyond settings supermoon_pct percent of the way from that lunation's apogee to its perigee (searched ±14 days).
The Pacific date is what an event's id is made with, so it stays. The page dates each event by the UTC time (PTO-703)."""
import ephem, json, datetime, sys, os
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv, settings
SET = settings()
YEARS = [int(y) for y in SET['years'].split(',')]
SUPER = float(SET['supermoon_pct']) / 100
names = tsv('astro_names.tsv')
PHASE = [(getattr(ephem, r['key']), r['label']) for r in names if r['kind'] == 'phase']
FULL = {r['key']: r['label'] for r in names if r['kind'] == 'full_moon'}
SEASON = {int(r['key']): r['label'] for r in names if r['kind'] == 'season'}
FULL_LABEL = next(l for f, l in PHASE if f is ephem.next_full_moon)
tz = ZoneInfo('America/Los_Angeles'); utc = datetime.timezone.utc
loc = lambda d: d.datetime().replace(tzinfo=utc).astimezone(tz); iso = lambda t: t.astimezone(utc).strftime('%Y-%m-%dT%H:%MZ')
km = lambda d: ephem.Moon(ephem.Date(d)).earth_distance * ephem.meters_per_au / 1000
def is_super(d):
    xs = [km(d + h / 24) for h in range(-14 * 24, 14 * 24)]
    per, apo = min(xs), max(xs)
    return (apo - km(d)) / (apo - per) >= SUPER
out = []
for YEAR in YEARS:
    rows = []
    for fn, name in PHASE:
        d = ephem.Date(f'{YEAR - 1}/12/25')
        while True:
            d = fn(d); t = loc(d)
            if t.year > YEAR: break
            if t.year == YEAR: rows.append([t.date().isoformat(), name, t.strftime('%-I:%M %p'), fn is ephem.next_full_moon and is_super(d), iso(t)])
            d = ephem.Date(d + 1)
    for fn in (ephem.next_equinox, ephem.next_solstice):
        d = ephem.Date(f'{YEAR}/1/1')
        for _ in range(2):
            d = fn(d); t = loc(d); rows.append([t.date().isoformat(), SEASON[t.month], t.strftime('%-I:%M %p'), None, iso(t)]); d = ephem.Date(d + 1)
    rows.sort(); seen = {}
    for o in rows:
        if o[1] == FULL_LABEL:
            m = int(o[0][5:7]); seen[m] = seen.get(m, 0) + 1
            nm = FULL[str(m)] if seen[m] == 1 else FULL['blue']
            o[1] = f"{FULL_LABEL} ({nm}{' & ' + FULL['super'] if o[3] else ''})"
    out += [r[:3] + r[4:] for r in rows]
json.dump(out, open('astro.json', 'w'))
