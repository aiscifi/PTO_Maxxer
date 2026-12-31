# Themes (PTO-312, PTO-532)

A picture theme is data: one row of `build/source/themes.tsv`, one row of `build/source/theme_prep.tsv` and three files made by
`tools/theme-prep`. No theme has code of its own. Hiroshige (chat 103) is the reference every other theme is measured against.

## What the page does with a row

- A theme shows when its `mode` is the page's: choosing it turns the page to that mode; switching mode by hand hides it and the
  Theme pane says so. The choice is kept in this browser (`pto-planner.theme-art.v1`), not in the Save file.
- Colors (`paper` `panel` `bg` `surface` `line` `field` `muted` `off` `off_hatch` `pick`, optional `ink`) are set on the body. The
  category colors (holidays, PTO, breaks) stay the mode's own.
- How much each day lets the picture through: `a_day` (plain days, 12%), `a_hol` (holidays, 80%), `a_pto` (PTO, 84%), `a_off` and
  `a_hatch` (the day-off hatch, 55% and 75%), `a_tlp` (the Timeline's figures line, 70%). Empty takes the default in brackets.
- `fiber`: the paper's noise. Empty is Hiroshige's washi; `none`; or four numbers, the noise's red, green, blue and opacity.
- `a_panel` (PTO-584, chat 112): how much of its paper a settings box, a Planner card and the two rows over the panes keep over the picture (72% where empty). PTO-637: `theme-prep panel
  [id]` sets it, one rule for all: the least paper, 50% or more, at which muted text stays at 4.6:1 over the picture's worst spot. The picture is behind the whole page
  (from v2.1.32), so the boxes let it through. `theme-prep check` reports muted text on a box over the picture's worst spot.
- `img` (the faded picture, behind the whole page on a layer fixed to the window (PTO-584; the calendar's pane and the Timeline until v2.1.31), `position` as CSS background-position) and `full` (the
  print, for Artwork) are files beside the page, loaded only when chosen (`full` only when Artwork opens): `themes/` beside the
  artifact's page, `/themes/` on ptomaxxer.com. `thumb` (the tile) is a file there too (PTO-692; until v2.2.35 it was written into the page), asked for when the Theme pane first shows. The Theme pane names the host.
- `pimg` and `pposition` (PTO-579, chat 112): an optional portrait picture (`theme-<id>-p.webp`, cut at `theme_prep.tsv`'s `pcrop`, a
  2:3 box chosen by eye, faded as the picture) and its position. The page takes it while the window is taller than wide (phones, a tall
  window; PTO-584) and on a printed page taller than wide; a theme without one crops the landscape picture.
- Image (PTO-637, Lief, 12/28/2026; over the calendar's pane until v2.1.84) shows `full` over the whole window: sized to cover it, opening at `position` (`pposition` in a
  tall window), the rest a scroll away. So `full` has no margin of its sheet or frame.
- `caption` is a short title (PTO-539), shown under each month's name in Month; it should not pass about 125% of the width of the
  heading "December 2027" (about 29 capitals; the page cuts it with an ellipsis at 130%). `title` is the full title, in bold on Artwork.
  `credit`, `source` and `license` are Artwork's line and About's Theme Licenses fold (closed at first).
- The Theme pane lists Light and Dark, each opening with its Default (no theme, that mode; PTO-541), then that mode's themes in the
  table's order.

## Color themes (PTO-626, Lief, 12/27/2026)

A theme can be colors alone: Sunset (Daylight in the mockup), Pool and Park. Each is two rows of `build/source/colors.tsv`, light and
dark, a column a token of the page (`onb` is the text on the break color; `b_rem` and `b_own`, at the share `bk`, the bands of a reminder's card and of the user's own, picked to stand apart from `streak` and `c_legal`). Unlike a picture theme it sets the PTO, holiday and break
colors too, and holds when the mode is switched. The script writes them as `:root[data-pal=...]` rules, and the choice is kept under the
same key as a picture theme's, so only one is on. `tools/tests/data-pass.js` checks every row's text at 4.5:1. The break color is a
ground, not a text color: text in it takes `--ink` under a color theme.

## Adding a theme (mechanical; one agent a theme)

1. **Source (Lief picks).** CC0 or public domain, read from the source's own record, never a third-party site: Cleveland's Open
   Access API (`share_license_status` CC0), The Met or Art Institute open access, the Rijksmuseum and the Biodiversity Heritage
   Library (Public Domain Mark on their own records; PTO-572), NASA/STScI (public domain; not ESA's CC BY copies, nor NOIRLab's CC BY).
   Landscape (wider than 1.25:1) with open space for the grid; nothing violent or graphic.
2. **Rows.** `themes.tsv`: id, name, kind, mode, caption (a short title), title (the full one), the three file names (`theme-<id>.webp`, `-full`, `-thumb`), position,
   paper, credit, source, license. `theme_prep.tsv`: the image's address, crop (x0 y0 x1 y1 in its pixels, empty for all of it),
   sat 0.75 to 0.8, fade `auto`, the same paper, 1800 and 62, 2400 and about 62 (900 and 35 to 40 until v2.1.60; `theme-prep full <id>` remakes
   Image's picture alone), thumb `full`, rebuild `yes`.
   Paper: a light theme's is near the picture's ground, lightened; a dark theme's near its darkest sky.
   Keep a dark paper near neutral: `derive` scales each color's saturation by the paper's, so a reddish near-black
   (#040000) turns the ink pink (PTO-578).
   A picture Lief attaches (not reachable from the workspace) is kept under `docs/data-sources/themes/` and `source` names that path
   (PTO-582). `pcrop`: x0 y0 x1 y1 in the source's pixels, 2:3, the source's full height; `tools/theme-prep portrait <id>` writes only the
   portrait picture.
3. `tools/theme-prep prep <id>`: fetches, crops, fades to Hiroshige's strength (fade `auto`: the same contrast between the paper
   and the picture's 1st-percentile darkness, or 99th-percentile brightness in dark), writes the three files and reports sizes.
   Afterwards, once step 4 has set the colors: `tools/theme-prep panel <id>` (PTO-637).
4. `tools/theme-prep derive <id> --write`: the colors, from the paper by the mode's reference (light: Hiroshige's row; dark: the
   page's dark palette), keeping each token's lightness step from the paper.
5. `tools/theme-prep check <id>`: text on paper, panel and surface at 4.5:1 or more (`pto check` refuses a commit under it); text
   on the picture's worst spot is reported for the screenshots.
6. Build, then screenshot Basic Month, Advanced Months, Year, the Timeline, the Theme pane, Artwork (1440px) and Basic (390px) in
   the theme's mode; `tools/tests/data-pass.js` checks every theme on a commit that touches the tables. Lief reviews the
   screenshots; the usual adjustment is `fade` (a number in place of `auto`) or `position`.

Agents return the files and rows; one chat commits them, so `themes.tsv` is not pushed from several places at once.

The queue (PTO-576): `docs/theme-queue.tsv`, one line a picture. `queued` is approved for processing, `proposed` waits on Lief's pick;
a line leaves the queue when its theme is committed. Lief's own photographs are CC0 on his word (the row names the chat).

## Hiroshige

Its picture and print were made by hand in chats 103 and 104 and are kept (`rebuild no`); its prep row records those settings
(the crop measured in chat 105 against Cleveland's file). `prep hiroshige` makes only its thumbnail, with the brightness,
contrast and saturation its tile carried in CSS until v2.1.i, so the tile looks as it did.
