# Mobile speed check before 1.0 (PTO-033)

Chat 76, 12/06/2026, on the page as built for v1.0.a. Analysis only: nothing in `build/` changed for it. Lighthouse 12.8.2,
mobile (a mid phone: 4x slower CPU, slow 4G, 412px), three runs, headless Chrome, the page served from this session with gzip
and the site's own response headers. The taps were timed in the same Chrome at 390px under 4x and 6x CPU slowdown, each from
the click to the next frame. Not measured: a real phone, Safari. The generated sweep was not run.

## Lighthouse

| | Run 1 | Run 2 | Run 3 | Good is |
|---|---|---|---|---|
| Performance | 53 | 58 | 59 | 90 or more |
| First paint with content | 3.8 s | 3.6 s | 3.8 s | 1.8 s or less |
| Largest paint | 4.4 s | 4.2 s | 4.2 s | 2.5 s or less |
| Time blocked before it answers a tap | 1,110 ms | 840 ms | 780 ms | 200 ms or less |
| Layout shift | 0 | 0 | 0 | 0.1 or less |
| Accessibility | 95 | 95 | 95 | |
| Best practices | 96 | 96 | 96 | |
| SEO | 92 | 92 | 92 | |

What sits under the scores:

- **Weight.** One document, 591 KiB over the wire (1.56 MB unpacked). Nothing paints until all of it has arrived, and on slow
  4G that is most of the 3.6 s. The typefaces are about 310 KB of it and do not compress; Lighthouse counts 121 KiB of them
  unused at load.
- **Main thread, 2.8 to 3.2 s:** style and layout 0.87 s, script 0.70 s, reading the HTML and CSS 0.67 s. The page holds
  10,208 elements; 8,869 of them are the calendar (735 day cells).
- **Accessibility 95:** the "more, not on the calendar" heading in Day details is an h4 under an h2; the chevrons are 26px
  wide where 24px clear of a neighbor is asked. The 26px is PTO-286's decision (four a side on a 390px phone).
- **Best practices 96:** `/favicon.ico` is not found (PTO-331 ends that); no source map, which does not apply.
- **SEO 92 is a false failure.** Lighthouse reads `robots.txt` from inside the page, and the site's policy (`connect-src
  'none'`, PTO-029) refuses it; the same run without that header scores 100 with the file valid. PageSpeed Insights will
  show the same on ptomaxxer.com. A search engine fetches the file itself and is not affected.

## Taps

Median, click to next frame, 390px:

| | Desktop speed | 4x slower (a mid phone) | 6x slower (a low phone) |
|---|---|---|---|
| A day click | 62 ms | 187 ms | 311 ms |
| A chevron | 71 ms | 162 to 186 ms | 279 to 310 ms |
| Auto-plan | 113 ms | 245 to 296 ms | 456 to 513 ms |
| Page ready after the file arrives | 0.3 to 0.5 s | 1.2 to 1.7 s | 1.6 to 2.2 s |

100 ms is the usual ceiling for a tap to feel immediate; 200 ms is where Google's own measure of a tap turns from good to
needs work. A day click at 4x: 97 ms in the page's code (the calendar repaint 52, settling the cards 30, drawing the cards
12), then about 90 ms of the browser laying the page out again.

Why: `refreshYear` rewrites the inside of all 735 day cells on every change, whether a cell changed or not, so the browser
lays the whole calendar out again for one tapped day.

## Lazy-rendering the months does not help

The row's own remedy was tried on a copy: months off screen left undrawn by the browser (`content-visibility: auto`).
A day click at 4x went from 165 ms to 163 ms, and to 154 ms with the cards and event rows included: inside the noise. The
time goes to rewriting the cells, not to drawing them.

## What does help

1. **Cells written only when they changed.** Tried on a copy: seven lines of `refreshYear` keep the last text written to
   each cell and skip a write that would repeat it. The calendar came out identical (every cell compared), and a day click
   went 187 to 130 ms at 4x and 311 to 202 ms at 6x; a chevron 186 to 143 ms and 310 to 210 ms. No rule, card or Auto-plan
   result changes. Not built.
2. **The typefaces and jsPDF as files of the same host** (PTO-330, open at 1.0): 610 KB down to 255 KB gzipped for the
   first paint, which is what the 3.6 s is made of. "The page loads nothing from anyone else" stays true.
3. Left alone: the 10,208 elements. Cutting them means a different calendar (a month at a time), which is a design change.

Estimate, not measured: with 1 and 2 a mid phone paints in roughly half the time and answers a day tap in about 130 ms.
Lighthouse's 90 stays out of reach for one document that builds two years of calendar before it answers.
