<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Build
From `build/`: `./build.sh` → `pto-planner.html`. Python 3 only. About a second. Data refreshes
(network; run inside a copy of source/): `NODE_PATH=<dir>/node_modules node scripts/gen.js` →
world.json; `… node scripts/regional.js` → regional.json (npm i date-holidays@3.38.0);
`python3 scripts/astro.py` → astro.json (pip install ephem).
- Scripts: `tables.py`, `rules.py`, `build.py` (→ caldata.json), `taxonomy.py` (→ data2.js, runs
  `dedup.py`), `assemble.py`.
- `assemble.py` in full: `template.html` with `/*SCRIPT*/` → `script.js`, then `/*DATA*/` →
  `work/data2.js`. Two string substitutions.
- **v.13 was the last build by a real `./build.sh` run** (chat 6). Everything since has been page-code
  edits published straight to the artifact.
- **Writing files back is cheap:** `project_write` with `local_path` uploads without putting the
  contents in context.

### The two verification harnesses (chat 12) — neither needs the real data
Both are quick to rebuild and are the reason v0.3.j could be verified without the 411 KB block.

1. **Engine harness (Node).** *Since chat 15 this is `tools/tests/run` (PTO-111), run by the
   pre-commit hook; fixtures in `tools/tests/fixtures.json`. The description below is how it works.*
   `script.js` carries the suggestion engine between the markers
   `// >>> ENGINE` and `// <<< ENGINE`. The harness slices that text out, `eval`s it inside a closure
   that defines `isWork`, `regOff`, `inRange`, `isPast`, `runAround`, `range`, `MINI`, `MAXI`,
   `NDAYS` (no `S` since PTO-117; it returns `ladderFor` and `breakAt`) over a hand-built 2027 calendar with the eleven Federal
   (OPM) holidays, then
   prints the cards for each settled scenario. **Keep the markers.** Note `eval` in a function scope
   does not leak `const`, so return the functions you need from the closure.
2. **Page smoke test (headless Chrome).** Generate a small synthetic `META` / `PATHS` / `EV` block
   (two years, the eleven holidays per year with their observed rows, a dozen events), substitute it
   for `/*DATA*/`, substitute `script.js` for `/*SCRIPT*/` in `template.html`, wrap in
   `<!doctype html><html><head><meta charset="utf-8">…</body></html>` and load it with playwright
   (`NODE_PATH=$(npm root -g)`, `/usr/bin/google-chrome`). Listen for `pageerror`. This is what caught
   a stray expression left behind by a bad edit, which the engine harness could not see. Exercise the
   real paths: open a panel, pick a card, add a reminder, press its PTO pill, cycle Recurring, delete
   it, and check the balance returns to where it started.
- **Headless gotchas:** most left panels start collapsed, so click the `summary` first; the package
  control is a visually-hidden radio, so click `label[for="pk-fed"]`; `#p-detail > summary` must use
  the child selector; in the sandbox Google Fonts is blocked by the egress proxy, so filter those
  console errors. Selectors: cells `.day[data-i=…]`, month boxes `#m0…#m23`, year line `#y2028`,
  header `#grant`/`#avail`/`#used`/`#left`, right column `#sumline`, `.brk`, `.brk .bt`, `#p-detail`,
  `#detail`, left column `#hpkg`, `#legal`, `.sugs`, `.sughead`, `.sug`, `#sug-count`, `.plist li`,
  `.ptoadd`, `.rep`.
- **New year (e.g. 2029):** add to `years`; add bank_holidays, added, sports, sky rows; capture calendarr
  moves; months_years rows; rerun gen.js, regional.js, astro.py. The 2029 inauguration rows are already
  in added.tsv.
