"""page/template.html + page/script.js + work/data2.js -> pto-planner.html. PTO_LABEL (the publish label) is written in for /*LABEL*/; without it the page reads "dev".
PTO_SITE=1 (tools/deploy, PTO-330): the typefaces and jsPDF are files of the same host (/fonts/, /jspdf.umd.min.js), not written into the page.
PTO-532: the themes' pictures and prints are files beside the page in both builds, copied to build/themes/ (the artifact serves them at
themes/, ptomaxxer.com at /themes/); the page names their folder in THEME_DIR."""
import base64, csv, os, shutil, sys
t = open('page/template.html').read(); s = open('page/script.js').read(); d = open('work/data2.js').read()
# PTO-032: the typefaces (latin and latin-ext woff2, as Google Fonts served them) and jsPDF are written into the page.
LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
SITE = os.environ.get('PTO_SITE') == '1'
FONTS = [('Familjen Grotesk', 'familjen-grotesk', (500, 700)), ('Public Sans', 'public-sans', (400, 500, 600, 700)), ('IBM Plex Mono', 'ibm-plex-mono', (400, 500, 600))]
def font_css():
    out = []
    for fam, stem, weights in FONTS:
        for w in weights:
            for sub, rng in (('latin', LATIN), ('latin-ext', LATIN_EXT)):
                f = f'{stem}-{sub}-{w}-normal.woff2'
                src = f'/fonts/{f}' if SITE else 'data:font/woff2;base64,' + base64.b64encode(open(f'vendor/fonts/{f}', 'rb').read()).decode()
                out.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;src:url({src}) format('woff2');unicode-range:{rng}}}")
    return '\n'.join(out)
pdf = open('vendor/jspdf.umd.min.js').read()
assert '</script' not in pdf.lower() and '<!--' not in pdf, 'jsPDF would close its script tag'
JS_TAG = '<script type="text/plain" id="lib-jspdf">/*JSPDF*/</script>'
assert JS_TAG in t, 'the jsPDF tag moved'
if SITE: t = t.replace(JS_TAG, '<script type="text/plain" id="lib-jspdf" data-src="/jspdf.umd.min.js"></script>')
page = t.replace('/*FONTS*/', font_css()).replace('/*JSPDF*/', pdf).replace('/*SCRIPT*/', s).replace('/*DATA*/', d.replace('</', '<\\/'))   # PTO-250: a name with </script> cannot close the tag
page = page.replace('const THEME_DIR = "themes/"', 'const THEME_DIR = "/themes/"') if SITE else page
shutil.rmtree('themes', ignore_errors=True); os.makedirs('themes')
with open('source/themes.tsv', encoding='utf-8', newline='') as f:
    for r in csv.DictReader(f, delimiter='\t'):
        for k in ('img', 'full', 'pimg', 'thumb'):   # PTO-579: and the portrait picture, when the theme has one; PTO-692: and the tile's thumbnail
            if r.get(k): shutil.copy(os.path.join('source', r[k]), 'themes')
label = os.environ.get('PTO_LABEL', '').strip()
if label: page = page.replace('/*LABEL*/', label)
open('pto-planner.html', 'w').write(page)
print('wrote pto-planner.html')
