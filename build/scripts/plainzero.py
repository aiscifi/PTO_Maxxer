"""Chat 94 (Lief, 12/20/2026): IBM Plex Mono draws its zero with a dot inside. This takes the dot (the zero's smallest contour) out of the zero
glyphs of the Plex Mono files in build/vendor/fonts, so the data font's 0 is a plain one. Run once from build/: python3 scripts/plainzero.py.
It changes a file only while its zero still has three contours, so a second run does nothing. Needs fontTools and brotli. The OFL allows the
change; the copy names no Reserved Font Name, and the note at the head of OFL-ibm-plex-mono.txt says what was changed."""
import glob
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import ttProgram
for p in sorted(glob.glob('vendor/fonts/ibm-plex-mono-*.woff2')):
    f = TTFont(p); gl = f['glyf']; done = []
    for n in ('zero', 'zero.numr', 'zero.dnom'):
        if n not in gl.keys(): continue
        g = gl[n]
        if g.isComposite() or g.numberOfContours != 3: continue
        co, _, fl = g.getCoordinates(gl); s = 0; parts = []
        for e in g.endPtsOfContours: pts = co[s:e + 1]; xs = [q[0] for q in pts]; ys = [q[1] for q in pts]; parts.append(((max(xs) - min(xs)) * (max(ys) - min(ys)), s, e)); s = e + 1
        _, a, b = min(parts)   # the dot
        keep = [k for k in range(len(co)) if not a <= k <= b]
        g.coordinates = type(co)([co[k] for k in keep]); g.flags = type(fl)([fl[k] for k in keep])
        ends, s = [], 0
        for _, x, y in parts:
            if x == a: continue
            s += y - x + 1; ends.append(s - 1)
        g.endPtsOfContours = ends; g.numberOfContours = len(ends); g.recalcBounds(gl)
        g.program = ttProgram.Program(); g.program.fromBytecode(b'')   # its hints named the dot's points; the zero is drawn unhinted
        done.append(n)
    if done: f.flavor = 'woff2'; f.save(p); print(p, 'plain:', ', '.join(done))
