# PTO-299, mockup only: python3 mockups/pto-299-search/build.py <built index.html> <out folder>. The keys are its own, so that the visitor's plans are not touched.
import os, sys, re
d = os.path.dirname(os.path.abspath(__file__)); t = open(sys.argv[1], encoding="utf-8").read(); rd = lambda n: open(os.path.join(d, n), encoding="utf-8").read()
t = t.replace("pto-planner.", "pto-mock299."); t = re.sub(r"<title>.*?</title>", '<title>Help Search Mockup</title>\n<meta name="claude:search" content="A clickable mockup of Help search in a PTO planner. Type a question such as half day or rollover, read a short answer, and press Show Me to open and outline the control.">', t, count=1, flags=re.S)
i = t.rindex("</body>"); t = t[:i] + "<style>\n" + rd("search.css") + "</style>\n<script>\n" + rd("search.js") + "</script>\n" + t[i:]
os.makedirs(sys.argv[2], exist_ok=True); open(os.path.join(sys.argv[2], "index.html"), "w", encoding="utf-8").write(t); print(len(t))
