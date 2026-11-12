"""page/template.html + page/script.js + work/data2.js -> pto-planner.html"""
import sys
t = open('page/template.html').read(); s = open('page/script.js').read(); d = open('work/data2.js').read()
open('pto-planner.html', 'w').write(t.replace('/*SCRIPT*/', s).replace('/*DATA*/', d))
print('wrote pto-planner.html')
