# PTO-626: settings row mockup

A mockup for review, not part of the page or the build. **Nothing in it is approved.** What Lief said, and which items are
decided or proposed: `decisions/PTO-626.md`.

| Private artifact (opens for Lief only) | What it is | Version id |
|---|---|---|
| https://claude.ai/artifact/B4dUTzWg5UHQizhDdP4A6D | This mockup: a working copy of v2.1.54 with the row redrawn | `1798383328-10d1` |
| https://claude.ai/artifact/7dhTzRt6Nni46KXSG8wy3R | The earlier Impeccable study: Current, Daylight, Pool, Park. Its source is not in this repository | `1798375381-f3db` |

## Files

- `mk.css`: the look. `mk.js`: moves the page's own controls into the three zones and reads its state; it changes no plan rule.
- `build.py <out folder> [site folder]`: adds both to the live page. The default is `site/`, which must hold v2.1.54 (commit
  `a2e1578` has it); a later page may need changes. Rebuilt from here, `index.html` is byte for byte the artifact's source.
- `compare.py <live url> <mockup url>`: clicks the same 64 steps (18 Basic, 46 Advanced) on both and lists any difference in
  days, totals or cards. Serve each folder first (`python3 -m http.server`). Needs Playwright and Chrome (`CHROME` sets its path).
  Result, 12/27/2026: 0 differences, no page errors.

## Known limits

- At 390px wide Basic's settings take about 285px of height (about 170px live).
- `mk.js` replaces page functions at run time (`ptoChanged`, `autoPlan`, `placeDrops` and others). That suits a mockup; a build
  would go in `template.html` and `script.js`.
- At 360px wide the Reset Plan label is slightly wider than its space.
- Not checked: Safari, Firefox, a screen reader, a real phone. Save, Export and Print do not work inside the artifact.
