"""PTO-122 (chat 74): the provenance of every event, one row per events.tsv id, written to provenance.tsv. Run from source/.
Reads the research where it exists (origin.tsv, for calendarr events) and each source's own table for the rest (state cites,
sports and sky sources, links.tsv). The page does not read provenance.tsv yet (PTO-261). No data lives in this file;
the values it writes are named in provenance.tsv's own header."""
import sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv, items

ev = tsv('events.tsv')
src = {r['id']: r for r in tsv('sources.tsv')}
orig = {r['event']: r for r in tsv('origin.tsv')}
chk = {r['event']: r for r in tsv('attest.tsv')} if os.path.exists('attest.tsv') else {}
REGISTRY = ('national day calendar', 'national today', 'national day archives', 'holidaycalendar', 'days of the year', 'wellcat')
AGG = re.compile(r'//(www\.)?(calendarr|nationaltoday|nationaldaycalendar|daysoftheyear|dayspedia|awarenessdays|awareness-days|checkiday|'
                 r'officeholidays|timeanddate|anydayguide|brownielocks|holidayinsights|holidayscalendar|nationaldates|whatnationaldayisit|'
                 r'obscureholidaycalendar|infodatanews|observanceguide|holidaytoday|careourearth|eduvast|nationaldaytoday)\.')
KIND = {'government-act': 'act', 'un-resolution': 'act', 'government-page': 'official', 'founder': 'founder', 'wikipedia': 'wikipedia',
        'wikipedia-footnote': 'wikipedia', 'news': 'news', 'institution': 'institution', 'aggregator': 'aggregator', 'none': 'none', '': 'none'}
link = {r['key']: r for r in tsv('links.tsv')}
fix = {}
for r in tsv('provenance_fix.tsv'): fix.setdefault(r['id'], []).append(r)   # PTO-122 (Lief, chat 77): date verdicts, home-page links
LIC = tsv('licenses.tsv')
def license_of(attest):
    """The group of the attesting source (licenses.tsv): the longest domain match on a URL, a word match on a citation."""
    m = re.match(r'https?://([^/]+)', attest)
    if m:
        host = m.group(1).lower().split(':')[0]
        hits = [r for r in LIC if not r['match'].startswith(('word:', '*')) and (host == r['match'].lstrip('.') or host.endswith('.' + r['match'].lstrip('.')) or (r['match'].startswith('.') and host.endswith(r['match'])))]
        return max(hits, key=lambda r: len(r['match']))['group'] if hits else next(r['group'] for r in LIC if r['match'] == '*')
    return next((r['group'] for r in LIC if r['match'].startswith('word:') and r['match'][5:] in attest), '')
status = {}
for r in tsv('curation.tsv'):
    if r['action'] == 'merge': status.setdefault(r['event'], 'merged ' + r['to'])
    elif r['action'] == 'drop' and not r['event'].startswith('cat:'): status.setdefault(r['event'], 'dropped')

def by_name(rows, key='name'):
    out = {}
    for r in rows: out.setdefault(r[key].lower(), []).append(r)
    return out
state = by_name(tsv('state_days.tsv') + tsv('state_days_added.tsv'))
sports, sky, added = by_name(tsv('sports.tsv')), by_name(tsv('sky.tsv')), by_name(tsv('added.tsv'))
months = by_name(tsv('months.tsv'))
for r in tsv('months_years.tsv'):
    if r.get('new_name'): months.setdefault(r['new_name'].lower(), months.get(r['name'].lower(), []))

def tier(kind, origin):
    """A government or IGO act; B the founding organization's page; C Wikipedia, a data set built from it, news, or an
    official page that does not show who founded the day;
    D an aggregator only; E unattested (schema-proposal.md, approved chat 74)."""
    if kind in ('statute', 'act', 'computed'): return 'A'
    if kind == 'official': return 'A' if origin in ('government', 'un') else 'C' if origin == 'unknown' else 'B'
    if kind == 'founder': return 'B'
    if kind in ('wikipedia', 'news', 'data set', 'institution'): return 'C'
    if kind == 'aggregator': return 'D'
    return 'E'

HEAD = ['id', 'name', 'source', 'status', 'origin', 'originator', 'year', 'attest', 'kind', 'tier', 'license', 'verified', 'conf', 'flag']
rows = []
for e in ev:
    s, n = e['source'], e['name'].lower()
    r = dict.fromkeys(HEAD, '')
    r.update(id=e['id'], name=e['name'], source=s, verified='no',
             status='gone' if e['live'] == 'no' else status.get(e['id'], 'live'), license=src.get(s, {}).get('license', ''))
    flags = []
    if s == 'calendarr':
        r['license'] = ''                                   # calendarr finds a day; it never attests one
        o = orig.get(e['id'])
        if not o:
            r['origin'] = 'unknown'; flags.append('not in origin.tsv')
        elif o['search'] == 'searched':
            r.update(origin=o['type'], originator=o['originator'], year=o['year'], attest=o['url'], kind=o['kind'] or 'none', conf=o['conf'])
            if o['type'] == 'unknown': flags.append('origin unknown')
        else:
            r['origin'] = o['second'] or o['guess']; flags.append('not researched' if o['search'] == 'not researched' else o['search'])
            r['conf'] = 'guess'
        c = chk.get(e['id'])
        if c:                                               # the chat-74 check: a page opened and read
            k = 'aggregator' if AGG.search(c['url']) else KIND.get(c['kind'], 'none')
            if k != 'none' and c['url']:
                orgn = r['origin']
                if c['kind'] == 'un-resolution': orgn = 'un'
                elif c['kind'] in ('government-act', 'government-page'): orgn = 'government'
                elif c['kind'] == 'founder' and orgn == 'unknown': orgn = 'organization'
                r.update(origin=orgn, attest=c['url'], kind=k, conf='')
                if c['originator'] not in ('', 'unknown'): r.update(originator=c['originator'], year=c['year'])
                flags = [f for f in flags if f != 'origin unknown'] + (['origin unknown'] if r['originator'] in ('', 'unknown') else [])
                if c['names_day'] == 'Y' and k != 'aggregator': r['verified'] = c['checked']
                else: flags.append('page does not name the day')
            else: flags.append('no page found on check')
            if c['date_match'] == 'N': flags.append('date conflict')
            claim = c['rights'] if c['rights'] in ('copyright', 'trademark', 'paid-registry') else ''
            if claim or any(x in c['originator'].lower() for x in REGISTRY):
                r['license'] = 'G'; flags.append('rights claimed: ' + (claim or 'paid-registry'))
    elif s in ('state', 'state_unv'):
        st = [x for x in state.get(n, []) if x['src'] == s] or state.get(n, [])
        cites = sorted({x['cite'] for x in st if x['cite']})
        places = sorted({p for x in st for p in x['states'].split()})
        r.update(origin='government', originator='State: ' + ' '.join(places) if places else 'State',
                 attest=' | '.join(cites), kind='statute' if s == 'state' else 'act')
        if not cites: r['kind'] = 'none'; flags.append('no citation')
        if s == 'state_unv': flags.append('one-year act or another state\'s date')
    elif s in ('world', 'regional'):
        place = e['key'].split('|')[1]
        r.update(origin='government', originator=place, attest=src[s]['label'], kind='data set', conf='')
    elif s == 'UN':
        r.update(origin='un', originator='UN General Assembly', attest='https://www.un.org/en/observances/list-days-weeks', kind='official')
        flags.append('resolution not recorded')
    elif s == 'sports':
        x = (sports.get(n) or [{}])[0]
        url = re.search(r'https?://\S+', x.get('source', ''))
        r.update(origin='organization', attest=url.group(0).rstrip(');,') if url else x.get('source', ''),
                 kind='official' if url else 'none')
        if x.get('status') in ('projected', 'reported'): flags.append(x['status'] + ' date')
        if 'third-party' in x.get('source', '') or 'local news' in x.get('source', ''): r['kind'] = 'aggregator' if 'third-party' in x['source'] else 'news'
    elif s == 'sky':
        x = (sky.get(n) or [{}])[0]
        r.update(origin='natural', attest=x.get('source', ''), kind='official' if x.get('source') else 'none')
    elif s == 'astro':
        r.update(origin='natural', attest=src[s]['label'], kind='computed')
    elif s == 'months':
        note = (months.get(n) or [{}])[0].get('note', '')
        r.update(origin='government' if re.search(r'federal law|[Pp]roclaim', note) else 'unknown', attest=src[s]['label'], kind='wikipedia')
    elif s == 'added':
        r['origin'] = 'traditional' if (added.get(n) or [{}])[0].get('class') == 'relig' else 'unknown'
        flags.append('added by hand, source not recorded')
    for x in fix.get(e['id'], []):
        if x['kind'] == 'date':
            flags = [f for f in flags if f != 'date conflict'] + (['provisional date'] if x['value'] == 'provisional' else [])
        elif x['kind'] == 'home':
            r.update(attest=x['value'], kind='official', origin=r['origin'] if r['origin'] not in ('', 'unknown') else 'government', conf='')
            flags = [f for f in flags if f not in ('no page found on check', 'page does not name the day')] + ['home page link']
    lk = link.get(e['name'])
    if lk and (not r['attest'] or r['kind'] in ('none', 'aggregator', '')):
        r.update(attest=lk['url'], kind='official' if lk['kind'] == 'official' else 'wikipedia')
        flags = [f for f in flags if not f.startswith('added by hand')]
    if not r['license'] and r['attest'] and r['kind'] not in ('none', ''): r['license'] = license_of(r['attest'])
    r['tier'] = tier(r['kind'], r['origin'])
    if r['tier'] == 'D': flags.append('aggregator only')
    r['flag'] = '; '.join(flags)
    rows.append(r)

with open('provenance.tsv', 'w', encoding='utf-8') as f:
    f.write("""# PTO-122: the provenance of every event in events.tsv, one row per id. Written by the build (scripts/provenance.py) from
#   origin.tsv (the calendarr research), sources.tsv and each source's own table. Never edit by hand: research goes in origin.tsv,
#   a source's terms in sources.tsv. The page does not read it yet (PTO-261).
# status: live, merged <id> or dropped (curation.tsv), gone (the sources no longer carry it).
# origin: government, un, organization, traditional, natural, novelty, unknown. A calendarr row with conf guess is the two passes'
#   reading of the name (chat 55), not research. originator, year: who established the day and when, where found.
# attest: the page or legal citation that attests the day (a URL, a statute, a data set). kind: statute, act (a law, proclamation
#   or resolution), official, founder, wikipedia, news, institution, data set, computed, aggregator, none. For a searched calendarr
#   event, attest.tsv (the chat-74 check) replaces origin.tsv's chat-55 link where the check found a page.
# tier: A government or IGO act, or computed; B the founding organization's (or an observatory's) page; C Wikipedia, a data set
#   built from it, news, or an official page that does not show the founder;
#   D an aggregator only (kept and flagged, Lief chat 74); E unattested. calendarr, where it found a day, is never its attest.
# license: the attesting source's group in docs/data-sources/reuse-assessment.md (A no copyright ... G rights claimed over the
#   day): the source's own (sources.tsv) or its domain's (licenses.tsv); blank = nothing attests the day. verified: the date the attest was opened and found to name the
#   day; no = not opened, or it did not name the day.
# conf: H, M, L from the search; guess. flag: what the review queue reads.
""")
    f.write('\t'.join(HEAD) + '\n')
    for r in sorted(rows, key=lambda r: r['id']): f.write('\t'.join(r[h] for h in HEAD) + '\n')
print(f'provenance: {len(rows)} events', file=sys.stderr)
