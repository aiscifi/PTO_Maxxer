"""page/template.html + page/script.js + work/data2.js -> pto-planner.html. PTO_LABEL (the publish label) is written in for /*LABEL*/; without it the page reads "dev"."""
import os, sys
t = open('page/template.html').read(); s = open('page/script.js').read(); d = open('work/data2.js').read()
page = t.replace('/*SCRIPT*/', s).replace('/*DATA*/', d.replace('</', '<\\/'))   # PTO-250: a name with </script> cannot close the tag
label = os.environ.get('PTO_LABEL', '').strip()
if label: page = page.replace('/*LABEL*/', label)
open('pto-planner.html', 'w').write(page)
print('wrote pto-planner.html')
