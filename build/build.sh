#!/usr/bin/env bash
# Rebuild pto-planner.html from source/ tables for every year in settings.tsv `years`. Run from this build/ folder. Needs python3 only.
# Optional data refreshes (network packages: npm i date-holidays@3.38.0 ; pip install ephem==4.2.1). Run them inside a copy of source/:
#   NODE_PATH=<npm dir>/node_modules node scripts/gen.js -> world.json ; … node scripts/regional.js -> regional.json ; python3 scripts/astro.py -> astro.json
cd "$(dirname "$0")"   # PTO-250: runs from any folder
set -eo pipefail   # PTO-246: a failed step stops the build before the id registry is copied back to source/events.tsv
mkdir -p work && find work -mindepth 1 ! -name data2.js -delete && cp source/* work/   # data2.js (tracked) stays until the build replaces it
(cd work && python3 ../scripts/build.py > /dev/null)
cp work/events.tsv source/events.tsv   # PTO-155: the id registry is kept
(cd source && python3 ../scripts/provenance.py)   # PTO-122: provenance.tsv, one row per event; PTO-261: About's Attributions read it
(cd work && python3 ../scripts/taxonomy.py | tail -1)
cp work/events.tsv source/events.tsv   # PTO-378: the ids taxonomy.py assigns are kept too (the copy above keeps the last build's; provenance.tsv takes new ids one build later)
python3 scripts/assemble.py
python3 scripts/pages.py   # PTO-561: /about and /privacy from the planner's About and Privacy panes
