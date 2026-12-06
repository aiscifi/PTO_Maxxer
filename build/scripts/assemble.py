"""page/template.html + page/script.js + work/data2.js -> pto-planner.html. PTO_LABEL (the publish label) is written in for /*LABEL*/; without it the page reads "dev"."""
import base64, os, sys
t = open('page/template.html').read(); s = open('page/script.js').read(); d = open('work/data2.js').read()
# PTO-032: the typefaces (latin and latin-ext woff2, as Google Fonts served them) and jsPDF are written into the page.
LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
FONTS = [('Familjen Grotesk', 'familjen-grotesk', (500, 700)), ('Public Sans', 'public-sans', (400, 500, 600, 700)), ('IBM Plex Mono', 'ibm-plex-mono', (400, 500, 600))]
def font_css():
    out = []
    for fam, stem, weights in FONTS:
        for w in weights:
            for sub, rng in (('latin', LATIN), ('latin-ext', LATIN_EXT)):
                b = base64.b64encode(open(f'vendor/fonts/{stem}-{sub}-{w}-normal.woff2', 'rb').read()).decode()
                out.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{rng}}}")
    return '\n'.join(out)
pdf = open('vendor/jspdf.umd.min.js').read()
assert '</script' not in pdf.lower() and '<!--' not in pdf, 'jsPDF would close its script tag'
page = t.replace('/*FONTS*/', font_css()).replace('/*JSPDF*/', pdf).replace('/*SCRIPT*/', s).replace('/*DATA*/', d.replace('</', '<\\/'))   # PTO-250: a name with </script> cannot close the tag
label = os.environ.get('PTO_LABEL', '').strip()
if label: page = page.replace('/*LABEL*/', label)
open('pto-planner.html', 'w').write(page)
print('wrote pto-planner.html')
