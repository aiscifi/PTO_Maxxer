"""Build the mockup: the published page (out/index.html, as publish-prep makes it) with t.css and t.js added. Usage: build.py <page> <out file>"""
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); s = open(sys.argv[1]).read()
s = re.sub(r'<link rel="canonical"[^>]*>\n?|<meta (?:property="og:|name="twitter:)[^>]*>\n?', '', s)
s = re.sub(r'<title>[^<]*</title>', '<title>Auto Maxxer thermometer looks</title><meta name="robots" content="noindex"><meta name="claude:search" content="A working mockup of the PTO Maxxer planner with four looks for the Auto Maxxer sliders, picked from a bar at the top: line, bar, cells and thermometer.">', s, count=1)
i = s.rindex('</style>') + 8; s = s[:i] + '\n<style>' + open(H + '/t.css').read() + '</style>' + s[i:]
j = s.rindex('</script>') + 9; s = s[:j] + '\n<script>' + open(H + '/t.js').read() + '</script>' + s[j:]
open(sys.argv[2], 'w').write(s); print(len(s))
