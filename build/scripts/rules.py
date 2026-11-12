"""Rule engine for rules.tsv / patterns.tsv / first_names.txt. Holds no data itself."""
import re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from tables import tsv, items

class Rules:
    def __init__(self, base='.'):
        self.pat = {r['name']: r['regex'] for r in tsv('patterns.tsv', base)}
        self.pat['FIRST'] = '|'.join(items('first_names.txt', base))
        self.special = {}
        self.stages = {}
        for r in tsv('rules.tsv', base):
            c = lambda s: re.compile(self.expand(s)) if s and not s.startswith('@') else s
            self.stages.setdefault(r['stage'], []).append((r['class'], c(r['match']), c(r['also']), c(r['exclude']), r['path']))

    def expand(self, s):
        return re.sub(r'\{([A-Z_]+)\}', lambda m: '(?:' + self.pat[m.group(1)] + ')', s)

    def pattern(self, name):
        return re.compile(self.expand('{' + name + '}'))

    def route(self, stage, name, cls=''):
        s = name.lower().replace('’', "'")
        for rc, m, a, x, path in self.stages[stage]:
            if rc and rc != cls: continue
            if m and not self._test(m, s, name): continue
            if a and not self._test(a, s, name): continue
            if x and self._test(x, s, name): continue
            if path.startswith('@'): return self.route(path[1:], name, cls)
            return path
        raise ValueError(f'no rule in stage {stage} for {name!r}')

    def _test(self, rx, s, name):
        return bool(self.special[rx](name)) if isinstance(rx, str) else bool(rx.search(s))
