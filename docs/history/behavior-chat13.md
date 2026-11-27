<!-- Deprecated in chat 42 (11/26/2026, Lief). Dates from chat 13; kept as history only. Current behavior: docs/tiers.md, docs/pto-rules.md, docs/page-notes.md. Open work: backlog.tsv. -->

<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Decisions (keep unless Lief changes them)
- **Defaults:** only "Common calendar days" checked; **the Federal (OPM) holiday package**; PTO days 10
  per year; bridge 7; Sat/Sun off.
- **Employer Holidays — the package selector (PTO-053).** Panel retitled from "Federal Holidays". A
  **segmented control** of four radios styled as one row, not a dropdown — Lief: *"I don't like drop
  downs. They are persnickety."* Segments: **Federal** (the eleven, OPM rule, **the default**) ·
  **Bank** (the eleven, Fed K.8 rule) · **Essential** (the near-universal six) · **All** (every row).
  Ticking a row by hand lights **no** segment, which is truthful. *Heritage* and *Most Common* were
  specified then withdrawn: Heritage as defined was arithmetically identical to Bank.
- **The holiday table has two kinds of Observed row and they are not interchangeable.** Sunday→Monday
  rows are **on** by default and belong to every schedule; Saturday→Friday rows are **off** by default
  and are exactly the OPM rule. `h.def` separates them. Federal ticks the Friday alternate *and*
  unticks the Saturday it replaces, so it is 11 holidays, not 13. **Christmas Day 2027 is correctly
  not a Federal holiday** — it falls on a Saturday and is observed on Friday 24 December.
- **Holiday list presentation:** Observed rows are **peers** carrying their own name, not indented
  subentries; **plain date order**, even where an observed date precedes its own holiday; year titles
  **left justified** with the Fed hyperlink **removed** (retiring PTO-063 item d).
- **Five employer holidays are computed, not tabled:** Good Friday and Easter Sunday by the anonymous
  Gregorian computus, Day after Thanksgiving as the fourth Thursday + 1, Christmas Eve, New Year's Eve.
  **An extra day is not created where a table row already holds that date** — Dec 24 2027 and Dec 31
  2027 carry Saturday alternates, so All ticks those instead. See PTO-099.
- **PTO Maxxer since v0.4.b (PTO-117): one card per anchor, driven by an additive two-sided ladder.**
  Three bars, the break (days off / first day - last day / PTO days), three bars (dots in v0.4.b, bars since
  v0.4.c: fill means taken, a tap takes). The entries in this file on
  named moves, the bridge limit of 7, the 16-day ceiling and the card's two text lines describe v0.3 and are
  superseded. The model, the card rules and the build notes are in `decisions/PTO-117.md`; the settled ladders
  are in `tools/tests/fixtures.json`. Still true below: one taken break per group, held in `SUGPICK`; the
  chosen card fills; the two tallies; a reminder's anchor day survives giving its break back.
- **PTO Maxxer — one active suggestion per group (PTO-080).** The pick is held explicitly in `SUGPICK`
  rather than derived from the calendar. **Derived state cascades; held state does not.**
- **PTO Maxxer cards lead with the result (PTO-098).** `N days off · span` on the title line, with the
  days-off figure in the mono face and the streak colour, then `N PTO days: dates` below.
  **Deliberately the opposite order to the PTO Requests break card (PTO-093).** Lief named the
  mismatch himself and approved it: the two panes answer different questions — PTO Maxxer is "what
  could I get?", PTO Requests is "what have I spent?".
- **PTO Maxxer — the chosen card fills.** A green tint with a bolded title and a brightened detail
  line, keeping its left bar. This replaced an Add/Added pill, which Lief reversed. **The pill could
  never have been a control of its own:** the card is already a `<button>` (PTO-078).
- **PTO Maxxer — two tallies on the title line, one per year (PTO-103).** Two boxes side by side, the
  year label **above** the box, the number alone and signed — no "left"/"over" tail — green at or
  above zero, red below. It is the masthead balance row in miniature, which is the pattern it should
  have copied from the start (PTO-108). **Chat 12 sized the box rather than shrink-wrapping it:**
  `min-width: 4.5ch`, `padding: 2px 8px`, 15px mono, tabular figures — 41px for one or two digits,
  45px for `-12` or `100`, 87px for the pair at the default 320px column. **Always visible.** These
  report the **balance**, so they cannot shift the list, which is the distinction PTO-089 drew.
- **Year pills (PTO-106, v0.5.a).** Employer Holidays and PTO Maxxer each carry one pill per year of
  the window, directly under the title, in equal columns. A list shows the years whose pills are on;
  it opens on the first year; more than one may be on; the last one on cannot be switched off. The two
  panels filter independently. It is a view only: a holiday's tick and a taken break are kept while
  their year is not listed, and nothing about it is saved in a scenario. Built from `YEARS`, so a
  longer window gets more pills (PTO-013 carries the rolling-window version).
- **PTO Inputs (PTO-095, v0.4.t to v0.4.x).** Granted or Accrued. Each year keeps its own ledger:
  Days per year (the first year from `settings.tsv`, a later year the same as the year before, with a
  note saying so) and Carryover (Starting balance when accrued), 0 until entered. Available is
  carryover plus days, rounded once, in `balance()`, to the nearest whole day. Nothing names a year.
  Pay cycle: Semi-monthly (default; the 15th and the last day), Bi-weekly, Weekly, Monthly.
  Semi-monthly and monthly paydays move back to the business day before a weekend or Federal holiday
  and show a read-only Starting payday; weekly and bi-weekly take one (default the first Friday).
- **Paydays on the calendar (PTO-095).** In both modes a payday carries a gold money bag by the date
  and a band across the middle of the day reading 'N left', or 'N short' in red: the header's
  Remaining as of that day. When accrued, a year's days are spread evenly over its paydays. On a
  compact day the bag takes the place of the event icons and of the PTO label; the expanded calendar
  shows all of them.
- **Ahead of accrual (PTO-095).** Accrued only. A PTO day that takes the rounded balance below zero
  gets a red outline; PTO Requests counts them in the summary and on each break card that holds
  them. The request sentence reads 'I accrue N days of PTO in YYYY' and claims nothing on hand.
- **Mandated days off opens on Custom with one blank row (PTO-130);** it is never empty.
- **Over-allocation is shown, never blocked (PTO-058).** Nothing is disabled. An over-budget card is
  red-outlined and fills red when picked; Remaining stays red when negative; PTO Requests carries a
  red line and a red hairline; the reminder pill's `title` warns. **Switching within a group accounts
  for the days the swap frees.**
- **Bridge is 7** (page code; `settings.tsv default_bridge` still says 5). **As of v0.3.k it bounds
  `The longest break` only** — PTO-110 took it off the named moves, and the two-week move is bounded by
  `S.maxSpan = 16` days instead. Measured caveat from
  chat 10: raising it alone changed nothing under the old engine, because what blocked those
  schedules was the search model, not the gap.
- **Your Schedule:** title "Your Schedule"; week runs S M T W T F S, Sunday-first (PTO-075); subheader
  "Select the days you don't work", left justified. Days off are drawn with faded text and a soft X
  from two linear-gradients, arms stopping short of the border; the border is identical to a workday's
  (PTO-002 / PTO-059).
- **Your Schedule since v0.4.r (PTO-012, Done; whole-day schedules only, hours are for Version 2).**
  Subheader "Select only your days off", with a **Reset** button that restores the schedule the page
  loads with. Six pills in one row: **Weekly** · **9/80** · **2-2-3** · **4/4** · **24/48** · **48/96**.
  - Weekly and 9/80 are the day toggles: one week row, or two rows (the top is always the week that
    holds today) with a swap control. The last four are **rotations**: a stored cycle and one first day
    on. Picking one takes tomorrow as the first day on; it is ringed in gold; clicking any day in the two
    rows makes that day the first day on. A shift is the calendar day it starts on (24/48 is 1 on, 2 off;
    48/96 is 2 on, 4 off). Weekly or 9/80 puts the weeks back as they were left.
  - **Mandated days off**, an expanding section under the pills: days the employer closes, costing no
    PTO. Pills **Teacher**, **Manufacturer**, **Custom**; each break is a row (name, first day, last day,
    as mm/dd/yy). Teacher and Manufacturer fill in dated breaks from `build/source/mandated.tsv`, whose
    header holds Lief's rules for the dates. Custom starts an empty list. A second click on the chosen
    pill clears the list. A first day after the last day is refused. Once the list differs from what its
    pill filled in, a pill asks for a **Confirm** click, prompted in the section's own note line.
  - **A mandated break longer than a week is a wall** (`mandated_long_days` in settings.tsv, 7): no
    break counts its days, no PTO Maxxer step reaches into or across it, and a holiday or reminder
    inside it anchors no card. A break of a week or less is ordinary days off. These are rules; the
    page code names no holiday, pill or break.
  - On schedules whose own pattern has single workdays, a lone workday is not stranded, and the second
    and third chevron steps buy at least two workdays.
- **Personal Reminders (PTO-060):** visible line *"Reminders only. Click PTO to add that day to your
  request."* Row order is swatch · date · name · **PTO pill · Recurring pill** · remove.
- **Personal Reminders — the PTO pill (PTO-091).** Acts on **every** occurrence the reminder resolves
  to, skipping any that is not a workday; disabled with a reason when none is workable; clicking an
  active pill removes those days. Selecting PTO **moves the highlighted day** to the reminder's date.
  **Deleting a reminder takes its PTO days and any bridge picked from its own group with it**, and
  switching the pill off cascades the same way — *a reminder's PTO days, and any bridge taken from its
  own group, live and die with the anchor.* **That cascade was silently dead from v0.3.e to v0.3.i and
  was fixed in v0.3.j — see PTO-109.** **A reminder can create PTO past the balance**; the `title`
  warns and nothing stops it, consistent with the cards.
- **The Recurring pill, final shape (PTO-061).** Three states; the first year is never named, because
  entering a date already says 2027. *off* — reads "Recurring", unfilled, first year only; *rec* —
  reads "Recurring", filled, every year shown; then each **later** year in turn — "2028 Only", filled.
  `MODES` is built from `META.years`. **Cycling it after PTO is selected keeps PTO on and extends it
  to the new year's occurrence**; a dropped occurrence takes its PTO day with it. **Standing concern:**
  at three or more years a cycling pill becomes tedious and should probably become a small select.
- **Selection colour (PTO-072):** a selected day carries an amber outline from `--sel`. Keyboard
  `:focus-visible` stays blue.
- **`var(--warn)` carries two meanings** — the Clear-all confirm state and over-allocation. **Chat 11
  ruled: no change now.** The clean fix is a second token, which is a palette decision; it waits for
  PTO-019's colour pass at 0.7. Mitigating fact: over-allocation is not colour-only.
- **Day details lists every day (PTO-143, v0.6.d; Lief, chat 29).** The days in categories not shown on the
  calendar follow the shown ones under "N more in other categories", in full with no click. Order there:
  astronomical (the leaves in `SKY`), then Religious & cultural, then the other categories in table
  order, Fun & novelty last. The holiday tag reads "Holiday" for every holiday, as the legend does.
- **Multiplier (PTO-015, v0.6.c; Lief, chat 29).** Days off divided by PTO days, one decimal, `2.5×`, a
  reference figure only. On the PTO Maxxer card's cost line, the break card's first line and the PTO
  Requests summary (`per PTO day`). It goes in the user's text (PTO-137), never in the HR request.
- **Right pane tabs (PTO-141, v0.6.c).** PTO Requests and Day details, in the left pane's tab pattern, wide
  screens only. A click that selects a day without changing PTO shows Day details; a click that adds or
  removes a PTO day leaves the tab alone. The tab names the panel, so the panel titles are hidden.
- **One bar across the three panes (PTO-142, v0.6.c).** Both sets of tabs and the calendar toolbar share
  `--bar` (50px) and a 2px line, so the line runs level. The search box is 32px tall (v0.6.d), 8px clear
  of the bar's edges. A legend that wraps makes the toolbar taller.
  The legend reads "Holiday", not "Federal holiday".
- **Break titles (PTO-067, v0.6.a; Lief, chat 29).** A break is named for every Employer Holiday and every
  Important day it holds, in date order, joined with ` + ` (`Juneteenth + Independence Day Break`); a break
  that holds none shows its month (`October Break`). Popular days no longer name a break. The Important
  set is `build/source/important.tsv`, empty since v0.6.b (the test with Easter and the Jewish leaf was
  reverted), so only Employer Holidays and personal reminders name a break until PTO-139. The
  title wraps. What follows on reminders and renames still holds. An occasion keeps its own name; only an explicit short list — Thanksgiving Day,
  Christmas Day, New Year's Day, Easter Sunday — loses its trailing word, and MLK keeps its own
  shortening (PTO-066). **Every span is a "Break", capitalised.** A personal reminder on one of a
  break's own PTO days names that break ahead of the observance anchor, and a title already on screen
  is never rewritten by a reminder added later (PTO-062). Three tiers: a brand-new break may take a
  reminder's name; a break already on screen keeps following its observance anchor as it grows; a user
  rename is permanent.
- **Break card format (PTO-093).** Three lines: title / `N PTO days → M days off` / span, the span
  collapsing to a single date for a one-day break. **This partly reverses PTO-004 decision 3** — the
  card no longer lists which days are PTO. The dates remain in Copy and PDF. **PTO-102 reopens the
  content of this card as a question at 0.4** — third visit to that decision.
- **Break outlining and centring (PTO-064).** Selecting a PTO day outlines its break in PTO Requests
  and scrolls that card into view; clicking a break outlines it and centres the calendar on the week
  it starts in. **Every "take me to this day" action centres the calendar.**
- **PTO Maxxer suggestion logic — ONE engine, generating NAMED MOVES (PTO-104 + PTO-107, v0.3.j).**
  This replaces both earlier searches and the cost ladder that filtered them.
  - **Anchors.** A **free anchor** is a holiday off-block, or a reminder occurrence landing on a day
    off. A **workday anchor** is a reminder occurrence the user has turned into a PTO day. Holiday
    groups are keyed by **off-block**, so two checked holidays in one block are one group with a
    joined label (`Good Friday + Easter Sunday`). Reminder groups are keyed per **occurrence**.
  - **The moves.** For a free anchor: **Add a day** (the last workday before the block), **The days
    before** (the whole workday run before it), **The days after**, **Before and after**, **The
    longest break** (the largest combination of whole runs inside the **PTO-cost** limit, `S.maxGap`
    = 7) and **About two weeks** (PTO-110 — the largest combination inside a **span** limit,
    `S.maxSpan` = 16 days, grown evenly either side of the anchor). For a workday anchor the first
    card is **This day** — the anchor plus whatever is left of its own run going forward, because the
    span has to reach the next day off.
  - **No PTO-cost ceiling applies to the named moves** (PTO-110). It was silently discarding
    `Before and after` wherever it cost more than the gap limit.
  - **Two structural facts replace three rules.** A span always ends on a run of days off, and whole
    workday runs are bought, never a partial stub. So *ends on a day off* is no longer a filter, and
    the **dangle rule**, the **dominance rule**, the **one-per-cost rule** and the **ratio gate** are
    all gone.
  - **The four named moves are never dropped for being dominated** — they are different answers, not
    competing prices. The two extras are dropped when a named move costs no more and buys strictly
    more (the 1-PTO Wednesday before Thanksgiving, 2 days off, against the 1-PTO Friday after it, 4).
  - **One ranking rule: THE DANGLE RULE (PTO-096, restored in PTO-110/v0.3.l).** A **dangle** is a
    **lone workday** between the span and the next day off — one more PTO day would buy two or more
    extra days, so the card reads as a near miss. **Structural, not arithmetic:** it measures the
    unbought run at each end rather than comparing prices, which is why it separates two moves that
    are algebraically identical. The cheapest move and the largest break are always kept.
    **Marginal gain is gone.** It was introduced in chat 12 and could not distinguish Lief's two
    cases, because both are +1 day off per +1 PTO day. **Do not reintroduce it.**
  - **Suggestions whose first PTO day is in the past are filtered out (PTO-005).**
  - **Verified at v0.3.l**, Node harness, Federal package, 2027: Sat/Sun MLK → 4 / 9 / 10 / 16 ·
    Wed/Sun MLK → 4 / 8 / 12 / 15 · Sat/Sun New Year's → 10, one card · Wed/Sat New Year's → 6 / 9 / 16 ·
    Sat/Sun 06/11 reminder → 3 / 9 / 10 / 16 · Wed/Sun 06/11 reminder → 3 / 5 / 12 / 15.
  - **Card counts, Federal package, 2027:** Sat/Sun 11 groups / 41 cards, four distinct named cards
    per group; Wed/Sat 11 groups / 43 cards.
  - **Known deviation from a chat-12 ruling, accepted and recorded:** Wed/Sun 06/11 loses its 8-day
    card as well as the 6, because that span dangles beside the Juneteenth observed holiday. No
    structural rule keeps the 8 and drops the 6. See PTO-110.
- **Request output (PTO-008):** one flat chronological list, no month groupings, no "Total:" lines:
  ```
  I am requesting the following PTO days:

  * Jan 2, 2027 (Saturday)
  * Jan 19, 2027 (Tuesday)

  I should have 10 days of PTO available, and this request is for 9 PTO days.

  Thank you,
  ```
  Multi-year selections get one balance sentence per year. The X is Available. In Accrued mode (PTO-095)
  the sentence reads 'I accrue N days of PTO in YYYY' and makes no claim about days on hand. PDF named `pto-request-<years>.pdf`.
- **Past dates (PTO-005):** `TODAY_I` is computed at load; `viewOnly()` and `isWork()` exclude past
  days, so past cells render with the lead-in treatment and cannot be clicked. `prune()` keeps a past
  day the user already picked. Entirely inert until 1 Jan 2027.
- **Break cards carry a delete control (PTO-069);** Clear all can be backed out of with Escape or an
  outside click, 6s timeout (PTO-070).
- **PTO marker vs day icons (PTO-068):** on a compact cell the marker owns the top-right corner and
  icons stand down; expanded cells (96px+) show both.
- **Federal holiday icons (PTO-085):** eleven assignments, six new sprite symbols. **The five employer
  holidays added by PTO-053 have no icons**, so PTO-090's review covers sixteen rows.
- **Print (PDF) outside Claude:** `offer()` tries `dl.save()` when the downloads capability exists and
  otherwise falls back to a Blob + `<a download>`. This unblocks public deployment.
- CSS gotcha: avoid generic class names shared between panels and cells (`.legal`, `.main`).
- **National Pug Day:** Oct 15 each year via added.tsv → Fun & novelty › Animals & nature › Dogs & cats.
- **Inauguration days:** calendarr's bogus Jan 20 entry is dropped for every year; replaced by two
  added.tsv entries, *Presidential Inauguration Day* (next 2029-01-20, out of window, inert) and
  *House and Senate Inauguration Day* (Jan 3 every two years).
- **Astronomy:** dates only. "Full moon (Wolf)"; supermoons by Nolle's rule. Equinoxes and solstices.
- **Astronomical events:** sky.tsv → Religious & cultural › Astronomical events. US-visible eclipses,
  total solar eclipses abroad as travel events, oppositions, major meteor peaks. Dates are Pacific.
  2028 meteor peaks remain provisional — IMO's 2028 calendar is unpublished; astropixels (Espenak) is
  the interim source, and the Eta Aquariid discrepancy is recorded in the row's source column.
- **Dedup (v.10):** same-day duplicates merged at build; winner by section rank, then popular, then
  shorter name. Merged names stay searchable. 80 merged per year.
- **Links:** one per item, on the name in Day details. Wikipedia links carry night-mode parameters
  matching the page's theme.
- Top categories (categories.tsv): Common calendar days · US observances & history · State & provincial
  holidays · Sporting events · Religious & cultural · Awareness & remembrance · UN international days ·
  Fun & novelty days · Observance months · Public holidays abroad.
- **Common calendar days has four leaves:** `Popular days`, `More popular days`, `Moon phases`,
  `Seasons & clock changes`. PTO-004's title derivation depends on this split — `Popular days` only.
