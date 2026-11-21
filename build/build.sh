#!/usr/bin/env bash
# Rebuild pto-planner.html from source/ tables for every year in settings.tsv `years`. Run from this build/ folder. Needs python3 only.
# Optional data refreshes (network packages: npm i date-holidays@3.38.0 ; pip install ephem). Run them inside a copy of source/:
#   NODE_PATH=<npm dir>/node_modules node scripts/gen.js -> world.json ; … node scripts/regional.js -> regional.json ; python3 scripts/astro.py -> astro.json
set -e
rm -rf work && mkdir work && cp source/* work/
(cd work && python3 ../scripts/build.py > /dev/null && python3 ../scripts/taxonomy.py | tail -1)
cp work/events.tsv source/events.tsv   # PTO-155: the id registry is kept
python3 scripts/assemble.py
