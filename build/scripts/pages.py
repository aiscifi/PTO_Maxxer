"""PTO-561 (Lief, chat 107): the site's About and Privacy pages, /about and /privacy, written into static/ by build.sh.
Their text is pages/about.html and pages/privacy.html (the planner's About and Privacy panes until v2.1.q; the menu now opens these pages);
the shell (head, the header row with the name, the menu and light/dark, the styles) is the FAQ's (static/faq.html, PTO-550).
About adds what the pane builds when it opens: the attesting sites (META.attr) and the themes' licenses (META.themes), read from
work/data2.js, and the version (PTO_LABEL, as the page has it). Run from build/ after assemble.py. The two files are not tracked."""
import html, json, os, re

faq = open('static/faq.html', encoding='utf-8').read()
d = open('work/data2.js', encoding='utf-8').read()

def pane(pid):
    """The page's text: pages/about.html or pages/privacy.html (the planner's About and Privacy panes until v2.1.q), less its first comment."""
    s = open({'menu-about-p': 'pages/about.html', 'menu-priv-p': 'pages/privacy.html'}[pid], encoding='utf-8').read()
    return re.sub(r'^<!--.*?-->\n', '', s, count=1, flags=re.S).strip()

def meta():
    i = d.index('const META=') + len('const META=')
    return json.JSONDecoder().raw_decode(d, i)[0]

def sections(s):
    """The pane's <h3> heads become the page's sections, each with an <h2>, as the FAQ's questions are."""
    s = re.sub(r'\s*<!--.*?-->', '', s, flags=re.S)
    parts = re.split(r'<h3>(.*?)</h3>', s)
    out = [f'  <section><h2>{parts[i]}</h2><hr>{parts[i + 1].strip()}</section>' for i in range(1, len(parts), 2)]   # PTO-569: the rule under the title, as the Blog's boxes
    return parts[0].strip(), out

def shell(title, desc, path, name, body):
    """PTO-569 (Lief, chat 107): the FAQ's shell in the Blog's style: the page's name after PTO Maxxer on the header line, the sections as
    boxes three across, no title block or footer (an h1 over a lead line and a footer of links until v2.1.t)."""
    head = faq[:faq.index('<main')]
    head = re.sub(r'<!-- PTO-031.*?-->\n', '', head, flags=re.S)
    head = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', head)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', head)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="https://ptomaxxer.com/{path}">', head)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{title}">', head)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="https://ptomaxxer.com/{path}">', head)
    head = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', head, flags=re.S)
    head = head.replace('<a class="nm sect" href="https://ptomaxxer.com/faq" aria-current="page">FAQ</a>', f'<a class="nm sect" href="https://ptomaxxer.com/{path}">{name}</a>')
    head = head.replace(' aria-current="page"', '').replace(f'href="https://ptomaxxer.com/{path}"', f'href="https://ptomaxxer.com/{path}" aria-current="page"')
    head = head.replace('</style>', 'section h3 { font-family: "Familjen Grotesk", "Helvetica Neue", Arial, sans-serif; font-size: 15px; margin: 12px 0 0; }\n'
                        'section ul { margin: 6px 0 0; padding-left: 20px; } section li { margin: 3px 0; } details summary { cursor: pointer; font-weight: 700; margin-top: 8px; }\n</style>', 1)
    return head + '<main class="grid">\n<div class="boxes">\n' + '\n'.join(body) + '\n</div>\n</main>\n</body>\n</html>\n'

M = meta()
ATTR_T = {'A': "Laws, governments and the UN", 'B': "Founders' and organizations' own pages", 'C': "Reference works and news"}
e = html.escape

# About: the pane's sections, then Attributions (its fold opened) and Theme Licenses
_, about = sections(pane('menu-about-p').split('<details class="attrf" id="attrf">')[0])
label = os.environ.get('PTO_LABEL', '').strip()
about = [s.replace('<p id="about-ver"></p>', f'<p>{e(label)}</p>' if label else '<p>The version is in the planner&rsquo;s About.</p>') for s in about]
src = re.search(r'<p class="srcp">.*?</ul>', pane('menu-about-p'), re.S).group(0)
src = src.replace(' class="srcp"', '').replace(' class="srcl"', '')
A = M.get('attr') or []
n = sum(c for _, hs in A for _, c in hs); k = sum(len(hs) for _, hs in A)
sites = ''.join(f'<details><summary>{ATTR_T[g]} &middot; {len(hs)} sites, {sum(c for _, c in hs)} events</summary><ul>'
                + ''.join(f'<li><a href="https://{e(h)}/" rel="noopener noreferrer">{e(h)}</a> ({c})</li>' for h, c in hs) + '</ul></details>'
                for g, hs in A if hs)
about.append(f'  <section><h2>Attributions</h2><hr>{src}<p>The pages that attest an event come from these sites: {n:,} events, {k} sites, by kind of source.</p>{sites}</section>')
themes = M.get('themes') or []
if themes:
    about.append('  <section><h2>Theme Licenses</h2><hr><ul>' + ''.join(
        f'<li><b>{e(x["name"])}</b>: {e(x["credit"])} (<a href="{e(x["source"])}" rel="noopener">{e(re.sub(r"^https?://", "", x["source"]))}</a>), {e(x["license"])}.</li>'
        for x in themes) + '</ul></section>')
open('static/about.html', 'w', encoding='utf-8').write(shell(
    'About PTO Maxxer', 'What PTO Maxxer is, its license and credits, how to reach its maker, and where its holiday and event data come from.',
    'about', 'About', about))

# Privacy: the pane's policy, its first <h3> the page's title
p = pane('menu-priv-p'); p = p[p.index('</h3>') + 5:]
first, rest = sections(p)
first = re.sub(r'\s+', ' ', first)
dated = re.search(r'<p>(Last updated:[^<]*)</p>', first).group(1)
first = first.replace(f'<p>{dated}</p>', '').strip()
open('static/privacy.html', 'w', encoding='utf-8').write(shell(
    'PTO Maxxer: Privacy Policy', 'The PTO Maxxer planner collects no personal data: no account, no cookies, no analytics or advertising. Plans stay in your browser.',
    'privacy', 'Privacy', [f'  <section><h2>Privacy Policy</h2><p class="byline">{dated}</p><hr>{first}</section>'] + rest))
print('wrote static/about.html, static/privacy.html')
