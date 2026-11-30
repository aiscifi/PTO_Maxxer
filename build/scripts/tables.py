"""Read the TSV / list tables in source/. Lines starting with # are comments; the first other line is the header."""
import os

def _lines(path):
    with open(path, encoding='utf-8') as f:
        for line in f:
            line = line.rstrip('\n')
            if line and not line.startswith('#'):
                yield line

def tsv(name, base='.'):
    rows = _lines(os.path.join(base, name))
    head = next(rows).split('\t')
    out = []
    for line in rows:
        cells = line.split('\t')
        if any(cells[len(head):]):                     # PTO-246: a cell past the header is a mistyped row, not data to drop
            raise SystemExit(f'{name}: a row has {len(cells)} cells, the header {len(head)}: {line[:80]!r}')
        cells += [''] * (len(head) - len(cells))
        out.append(dict(zip(head, cells)))
    return out

def items(name, base='.'):
    return list(_lines(os.path.join(base, name)))

def settings(base='.'):
    return {r['key']: r['value'] for r in tsv('settings.tsv', base)}
