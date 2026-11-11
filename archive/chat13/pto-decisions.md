# PTO Planner — decision record

One section per backlog ID, for items that need iteration rather than a single line.
The worksheet (`claude/pto-planner-backlog.xlsx`) stays the index and the status of record;
this file carries the options considered, what was chosen, and what was rejected and why.

Convention: newest entry last within a section, each dated and attributed.
Nothing is recorded here that is not also reflected on the worksheet.

**Chat numbering, corrected 2026-11-10.** Earlier entries in this file count up to "chat 17".
Lief: *"The last chat was 9. This chat is 10."* The historic labels are left exactly as written so
cross-references still resolve; entries from the chat-10 second session are tagged **chat 10 (session 2)**, then **chat 11**, **chat 12**, and entries from the current session **chat 13**.

---

## PTO-004 — Your PTO and Day details (right column)
**UX · 0.2 · Done (v0.2.1)**

### 2026-11-07 (chat 8) — Lief's input, Claude's evaluation, Lief's decisions

**What Lief reported.**
- Title: "Your PTO" is wrong for what the panel is; the year tally is noise.
- Summary box: the arrow icon is meaningless; "PTO" renders with a zero rather than a letter O; the "across X breaks, counting the weekends and holidays they connect" subhead is redundant.
- Break list: the data is all present but the formatting is neither intuitive nor consistent. Each break is titled by the requested day or days, which is faithful to the calendar selection but unwieldy once several selections connect. He considered giving each break a name but does not want to force that input on a user. The PTO-day count in the right-hand box does not read as a PTO-day count. The number of days off and the contiguous span both deserve more prominence than they get.
- Day details: it is pushed out of sight as PTO segments accumulate. The PTO pill and the "4-day break" pill read as if they belong to the PTO request above, as does the timing subtext. Those parts describe the day and have conceptual value, but their representation is unclear and their existence is in question. The empty state should be empty, not a sentence. A day deselected on the calendar leaves the panel showing stale content. He was leaning toward deleting the section entirely and giving the whole right panel to PTO, with day information surfaced through the calendar instead — noting that a hover focus works on desktop but not on mobile.

**Claude's evaluation.**
1. *Break-card hierarchy is inverted.* The card leads with the input (which PTO dates were requested) and buries the output (how many days off that buys, and over what span). The output is what the user is optimising for.
2. *Naming can be derived rather than demanded.* The ~10,000-event observance layer is already built and already knows what falls inside any span. The anchor observance names the break — "MLK weekend", "Thanksgiving week", "July 4th week" — with a month fallback where there is no anchor. Optional click-to-rename preserves user control without ever requiring input. No competitor can do this, because none of them carry an observance layer.
3. *The vocabulary collides.* "4-day break", "days off" and a bare numeral all appear for related but distinct quantities. One noun per concept: **days off** for the result, **PTO days** for the cost.
4. *Day details is doing two jobs.* (a) what this calendar day *is* — observances, links; (b) what this day *does in the plan* — the PTO pill, the break pill, the timing subtext. (b) restates the break list, which is the source of the confusion Lief described. (a) is the differentiator.
5. *Deleting it is defensible but costly.* The observance layer is already classified as future scope, so the panel competes for space while serving future work. But deleting discards the one thing that distinguishes the tool from four competitors. Demoting is reversible; deleting is not, and it contradicts the standing "remove nothing already built" rule.
6. *Calendar-surfaced day information is a dead end for now.* A click already means "select this PTO day". Adding inspect-on-tap requires a second gesture, which is worse on touch than a panel.

**Decisions (Lief, 2026-11-07).**
| # | Decision |
|---|---|
| 1 | Title "Your PTO" → **"PTO Request"**. Year tally removed. |
| 2 | Summary box reads `9 PTO days` / `22 days off` / `4 Breaks`. Arrow icon removed. "PTO" set with a letter O, not a zero. The "across X breaks…" subhead removed. |
| 3 | Break cards re-tiered: **primary** = days off + contiguous span; **secondary** = "N PTO days", labelled, not a bare numeral; **tertiary** = the PTO dates themselves, muted. |
| 4 | Break titles derived from the anchor observance, with optional click-to-rename. Never a forced input, never a prompt. |
| 5 | One-noun vocabulary adopted throughout: "days off" for output, "PTO days" for cost. |
| 6 | Day details keeps only what-this-day-is content. All plan-state pills and the timing subtext are stripped. |
| 7 | Day details demoted to a collapsible panel, default collapsed. **Not deleted.** The sticky bottom strip alternative was explicitly rejected. |
| 8 | Empty-state text removed — the panel is simply empty. The panel clears when its day is deselected. |

**Rejected.** Deleting the Day details section outright; a sticky fixed-height day strip at the foot of the right column; surfacing day information through hover or a second calendar gesture.

**Follow-on.** The new collapsible panel and the click-to-rename control both need keyboard and screen-reader checks in PTO-023.

### 2026-11-08 (chat 9) — coded, built and published in v0.2.0
All eight decisions implemented and verified headless. Notes on how each was resolved in code:
- **#2** The three values are set with the number in the mono face and the label in the body face, which is what puts a letter O in "PTO days" rather than a mono zero.
- **#4** Anchor resolution is: a checked Federal Reserve holiday inside the off-run first; otherwise the first observance in the `common/Popular days` leaf inside the run; otherwise `<Month> break`. The suffix is "week" at 6+ days off and "weekend" below that. A first pass that accepted any Common calendar day produced "New moon weekend" — moon phases live in `common/Moon phases`, so the leaf restriction is load-bearing, not cosmetic.
- Verified titles: "MLK weekend", "Thanksgiving week", "Christmas weekend", "March break".
- **#4 rename** Click the title to get an inline input; Enter or blur commits, Escape cancels, an emptied field reverts to the derived name. Names are keyed to the break's first day off and are cleared by Clear all.
- **#8** The panel is empty whenever `selDay` is null, and Clear all now sets `selDay` to null. *Assumption:* there is no explicit "deselect a day" gesture in the page, so "clears when its day is deselected" was implemented as "clears whenever nothing is selected". If Lief meant something narrower, this is the line to revisit.
- *Assumption:* clicking a calendar day does **not** auto-open the collapsed Day details panel. Auto-opening would undo decision 7. The panel updates live once the user opens it.

### 2026-11-08 (chat 10) — Lief's review of the shipped panel
Both assumptions above confirmed appropriate. One further change: the title becomes **"PTO Requests"** (plural). Two things Lief raised in the same review were large enough for rows of their own rather than amendments here — reminder-derived break titles (**PTO-062**) and break outlining with calendar centring (**PTO-064**).

### 2026-11-10 (chat 10, session 2) — two of these decisions have now been reversed
Recorded here rather than only on the newer rows, because this is the section a future reader will
look in first.

- **Decision 3 is partly reversed by PTO-093.** The card no longer carries the tertiary line listing
  which days are PTO, and the order is inverted: it now reads `N PTO days → M days off` with the span
  below. Lief's reason was that "1 PTO day" beside "2 days off" read as a contradiction until the two
  were linked. The cost-then-result order here is deliberate and it is **not** the order the PTO Maxxer
  cards use, which **PTO-098** now asks about.
- **Decision 7 is reversed.** Day details opens by default as of v0.3.a, at Lief's instruction. The
  panel is unchanged otherwise; only its initial state differs.
- Decision 5's one-noun rule has held throughout and is the reason PTO-089 removed the duplicate
  group tally and PTO-093 was worth doing at all.

### 2026-11-10 (chat 11) — decision 3 is reopened again, as a tracking row
**PTO-102** asks whether the days-off figure and the span inside a break card are the right content at
all. That is the third visit to decision 3. Nothing is decided; the row exists so the question is not
carried in chat. Filed at 0.4 beside PTO-097, because both are "the blocks in this column should read
as one kind of object" and settling them separately risks two passes over the same cards.

---

## PTO-006 — "Days in your selection" (left column)
**UX · 0.7 · Open — evaluation delivered chat 9, moved to 0.7 chat 10**

### 2026-11-07 (chat 8) — status
Built in chat 2, kept because the function is needed, but recorded then as disliked and "for further iteration". Lief asked for detail before deciding.

### 2026-11-08 (chat 9) — evaluation, from the code on disk

**What the panel actually is.** Despite its title it has nothing to do with the user's PTO
selection. It renders one row per *observance* that passes the "Show on calendar" category
filter, across the whole 2027–2028 window, grouped under month headings, paginated 300 at a
time. Each row is date · category swatch · event name · source tag · leaf path, and clicking
one selects that day and scrolls the calendar to it. "Your selection" means the category
checkboxes, not the selected days.

**Measured at defaults** (Common calendar days only, nothing else checked):

| | |
|---|---|
| Rows listed | 170 |
| Distinct calendar days behind them | 162 |
| Counter printed beside the title | "170 days" |
| Counter printed beside "Show on calendar" | "170 shown" |
| Rows if every category is checked | 10,015 |

**Three findings.**

1. *The counter is wrong, and it is wrong in the user's favour by accident.* It counts events
   and calls them days. At defaults it overstates by 8; with more categories checked the gap
   widens, because the whole point of the dedup work is that many observances share a date.
2. *The counter duplicates one two panels above it.* `#sel-count` and `#vis-count` print the
   same number from the same filter. One of them is redundant.
3. *The title collides with the masthead.* The header's third box is **Selected**, meaning
   selected PTO days. "Days in your selection" sits in the same viewport meaning selected
   categories. Two different "selections" on one screen.

**On whether it still earns its place.** It does not overlap PTO Request. PTO-004 settled the
plan side; this panel is entirely the observance side, and it is the only place the ~10k-event
layer is browsable as a list rather than hunted for on a grid or through search. The overlap
that probably drove the original dislike is with **Show on calendar** directly above it — that
panel sets the filter and already reports the count, and this one lists the result. They are one
feature split across two panels.

**Claude's proposal, for Lief to accept, amend or reject.** Not coded.

| # | Proposal |
|---|---|
| 1 | Rename to **"Days on the calendar"**. Removes the collision with the masthead's Selected box and describes what the list holds. |
| 2 | Fix the counter to count distinct days, or relabel it to count observances ("170 observances"). Counting days is the more useful number and matches the new title. |
| 3 | Drop one of the two duplicate counters. `#vis-count` on Show on calendar is the better place to keep it, since that is where the filter is set. |
| 4 | Adopt the PTO-004 one-noun rule: this panel says "days" about calendar days only, never about PTO. |
| 5 | Consider nesting it inside Show on calendar as a disclosure rather than a sibling panel, since it is that panel's output. Reversible, and it reclaims a left-column slot. |

**Deliberately not proposed.** Deleting it (the standing rule is remove nothing already built, and
it is the only list view of the observance layer); any change to what it lists or how it filters,
which is calendar-display scope and therefore future work.

### 2026-11-08 (chat 10) — Lief's decision: deferred to 0.7
> "I now understand the work effort. No changes this round. Move to 0.7."

**Moved from 0.2 to 0.7.** No code written. The five proposals stand exactly as recorded above and
are not re-opened by this move. 0.7 is where the other calendar-display items already sit — the
category review (PTO-017) and the novelty-bucket cleanup (PTO-018) — which is coherent, because the
evaluation found the panel is part of the observance layer rather than part of the planner.

---

## PTO-008 — Request output format (Copy and PDF)
**Export · 0.2 · Done (closed chat 17)**

### 2026-11-07 (chat 7) — format supplied by Lief, implemented
Flat chronological list, no month groupings, no "Total:" lines. Absorbs PTO-007.

### 2026-11-07 (chat 8) — two assumptions
Both Claude's, and the single-year output is verbatim to Lief's spec in either case.

**(a) Multi-year output.** Lief's spec covers one balance sentence:
> I should have 10 days of PTO available, and this request is for 9 PTO days.

When the selection spans 2027 and 2028, Claude replaced that with one sentence per year ("For 2027 I should have … and this request is for …"). The alternative is a single combined sentence across both years, which risks reading as one pooled balance when the balances are separate.

**(b) Where X comes from.** The X in "I should have X days of PTO available" reads the **Available** box, not the PTO-days grant entry. The two are identical today. They diverge once PTO-011 (pre-booked days) lands, and the divergence is larger under the accrual models catalogued in PTO-057 — where Available may be what has been *earned to date* rather than what has been *granted for the year*. Those are materially different claims to put in writing to an employer.

### 2026-11-08 (chat 10) — Lief adds future context
Once the tool supports non-US geographies, the Copy/PDF date format should follow the user's country
or region rather than the US `Mon D, YYYY (Weekday)` form. Recorded as its own row, **PTO-065** at 2.0.

### 2026-11-09 (chat 17) — closed by Lief
(a) stands as implemented and is now recorded behaviour. (b) stays with **PTO-057**.

### 2026-11-10 (chat 10, session 2) — (b) is now answered in substance
Lief's PTO Calculator specification (**PTO-095**) defines Available for the first time: under
*Granted* it is the year's grant plus carryover; under *Accrued* it is what the projection says has
been earned. **That makes assumption (b) a real choice rather than a theoretical one** — under the
accrued model, a request text saying "I should have 14 days available" when only 6 have accrued is a
materially different claim. Recommendation unchanged: settle it with PTO-095/PTO-057, not before.

### 2026-11-10 (chat 11) — where (b) now lives
PTO-057 is closed as Merged into **PTO-095**, so assumption (b) travels with it. PTO-095 is now the
single row that settles what the request text's X reads from.

---

## PTO-057 — What the Available box means
**Planner · 0.4 · Merged into PTO-095 (chat 11)**

### 2026-11-07 (chat 8) — origin
Claude proposed removing the Available box in 0.2 as redundant to the PTO Days value. **Lief reversed that.** The box stays in the display for now; the question of what it means becomes its own item at 0.4.

**Lief's context.** Employers do not share one model. Some grant the full year's PTO up front. Others require it to be earned on a per-pay-period or per-hour-worked basis before it can be consumed, and many advance it on approval. This is a complicated area of HR planning and he does not want the tool to try to anticipate every scenario.

**Scope.** This item decides what Available *asserts*. It does not build an accrual engine — that is PTO-048 (accrual timeline) and PTO-050 (hours-based planner).

**Claude's additions to the context.**
- Available is currently equal to the PTO-days grant and carries no independent meaning. That is why removal looked right, and it is the symptom this item exists to fix.
- PTO-011 (pre-booked days / company closures) and PTO-054 (Reserved counter) are the first features that make Available diverge from the grant. Both sit at 0.3, i.e. **before** this item's scheduled version. Either that ordering is accepted and 0.3 defines Available by implementation, or this item moves earlier.
- PTO-020 slot (a) — store the balance internally in a divisible unit and display days — is the structural dependency. An accrued balance is rarely a whole number of days, so the grant-up-front model is the only one that survives an integer balance.
- PTO-008 assumption (b) reads X from this box, so the meaning of the request text sent to an employer changes with this decision.
- PTO-038 (use-it-or-lose-it) and PTO-055 (reset-balance-annually) both assume a year-boundary rule, which the accrual model determines.
- Observation, not a recommendation: a single "how do you get your PTO?" control with two or three settings — granted up front, accrued per period, accrued with advances allowed — would cover the common cases without modelling any employer's policy in detail. Whether even that much is warranted is the question this item answers.

### 2026-11-10 (chat 10, session 2) — Lief supplies the model, and it is close to the observation above
He did not ask for the evaluation; he answered the question. **The user chooses Granted or Accrued.**
That is the "how do you get your PTO?" control, with two settings rather than three — advances on
approval are not modelled, which is consistent with his instruction not to anticipate every scenario.

The full specification is recorded once, under **PTO-095**. What it settles for *this* row:

| | Available asserts |
|---|---|
| **Granted** | the year's grant plus carryover from the previous year |
| **Accrued** | what the projection says has been earned by the date in question |

### 2026-11-10 (chat 10, session 2, reconciliation) — this row becomes the umbrella, and the dependency reverses
> "PTO-011 and 054 should be merged into PTO-057 and closed. Mark them as Merged and will be
> implemented in 0.4." · "PTO-095 moves to 0.4."

**The ordering problem recorded in chat 8 is resolved, and not the way either of us first wrote it.**
Rather than 0.3 defining Available by implementation, Lief moved the whole question to 0.4 and made
this row the umbrella:

| row | now |
|---|---|
| **PTO-057** (this row) | **what the balance means, and what feeds it** — absorbs PTO-011 (pre-booked days, company closures) and PTO-054 (the Reserved counter), both closed as Merged |
| **PTO-095** | **the panel that implements it** — also 0.4 |

An earlier note in this file said PTO-057 merged *into* PTO-095. **That is superseded: the dependency
runs the other way.**

### 2026-11-10 (chat 11) — reversed again, and deliberately, as bookkeeping
> "The PTO-057/095 discrepancy is harmless. Use 095 as the master." · "Stated again — this is a
> tracking mechanism only — form, not substance."

**PTO-095 is the master row.** This row closes as **Merged → PTO-095** and stays on the Backlog tab
until 0.4 closes, per the batch rule. Lief's point is that which of the two carries the ID is
bookkeeping: the model, the panel and the open questions are one piece of work either way.

**Nothing is lost in the merge.** The three questions that had to be settled here move verbatim into
PTO-095 and are listed there:
1. **PTO-008 assumption (b)** — whether the request text's X reads Available or the grant. Under the
   accrued model those are materially different claims to put to an employer.
2. **Where rounding happens.** Lief's spec says the projection displays to the nearest whole day. If
   the panel rounds for display but Remaining subtracts whole days from a fractional balance, the two
   will disagree by up to a day at most points in the year. Round in one place.
3. **What Available is as of.** An accrued balance is a function of *when*. The box asserts a single
   number with no as-of date; "today" and "end of year" differ by most of the entitlement in January.

**Side effect worth recording.** Two rows carried notes saying "PTO-057 is now folded into PTO-095",
written before the chat-10 reconciliation reversed the direction and never corrected — PTO-020 and
PTO-048. Lief's ruling makes those notes accurate again rather than requiring a correction.

---

## PTO-058 — Over-allocation warning
**UX · 0.3 · Done (v0.3.f) — closed in the chat 10 (session 2) reconciliation**

### 2026-11-07 (chat 8) — Lief's requirement
Some warning should be issued when more days are selected than remain. It must not interrupt the user, but it should provide real-time awareness beyond the existing negative value in the Remaining box.

**Constraints on record.** No modal. No blocked selection — the user may deliberately over-select while planning. The warning is awareness, not enforcement.

**Dependency.** "Remaining" is only meaningful once Available is meaningful, so the wording follows PTO-057's direction even though this ships at 0.3. If the two conflict, the wording changes, not the behaviour.

### 2026-11-10 (chat 10, session 2) — built, and the row's own constraint turned out to be violated already

Lief asked for "some kind of very clean visual cue to the user as to why those PTO Maxxer options have
become unselectable", and offered two routes: turn Remaining red, or allow the selection and shade it
red instead of green. He also noticed that reminder-anchored suggestions seemed exempt.

**Two things were wrong before anything was built, and the second explains his observation.**

| | |
|---|---|
| Over-budget PTO Maxxer cards were `disabled` | **a blocked selection**, which this row's own constraint from chat 8 forbids. The only explanation was a hover tooltip. |
| The per-reminder PTO pill (PTO-091) had **no balance check at all** | reproduced: 3 PTO days created against a grant of 1. The anchor *cards* were disabled correctly — it was the pill that was exempt, not the group. |

So the two halves of his report had different causes, and the fix for the first makes the second
consistent rather than needing its own check.

**What shipped.** Nothing is disabled any more: at a grant of 1, **0 of 78 cards** are blocked where
**19** were before. Over-allocation is shown instead.

| surface | treatment |
|---|---|
| suggestion card, not yet picked | red outline, red detail figure; title says what it uses and what is left |
| suggestion card, picked | **fills red instead of green** — same fill language as a chosen card, different colour |
| Remaining box | red when negative (pre-existing, unchanged) |
| PTO Maxxer title line | tally: `N left` green, or `N over` red |
| PTO Requests | red line — "4 PTO days over your 2027 balance" — and a red hairline round the summary |
| reminder PTO pill | tooltip says when an add goes over |

**One refinement Lief asked for in the next round, and it was a real defect.** Switching within a
holiday group drops the current pick first, so its days are not spent twice — but the over-budget test
did not know that, so an alternative that would bring the year *back under* budget still showed red.
Verified after the fix: grant 1, the 5-PTO-day New Year's option picked (Remaining −4), and the
1-PTO-day alternative in the same group shows **no** red outline; clicking it returns Remaining to 0.

**The tally is one figure for the panel, and it is signed.** Lief's two sentences for it pointed at
different numbers — "the # of PTO days selected" cannot go negative, while "red if negative" needs a
signed quantity. Claude chose **remaining**, summed across years, with red if any single year is over
(summing the shortfall rather than the net, so a year over is over whatever another year has spare).
Flagged to Lief as a choice, with the selected-count variant available as a one-line change.

**Colour note for PTO-019.** `var(--warn)` now carries two meanings — the Clear-all confirm state and
over-allocation. Both read as "careful", so it holds, but it brushes the one-concept-one-colour rule.

### 2026-11-10 (chat 11) — the tally as shipped was wrong, and the cross-year sum is why
Lief: *"The PTO Maxxer tally is wrong. Doesn't show a tally at all at start and showing 19 instead of
9 when one PTO selected on a starting balance of 10."*

**Both symptoms are the design recorded above, not new defects.** "Hidden when nothing is selected"
produces the first; "sums remaining across years" produces the second — 10 + 10 − 1 = 19, while the
header's balance row is **2027 only** and therefore reads 9. One number, two scopes, in one viewport.

**Lief's ruling: two tallies, 2027 and 2028.** That is neither of the two variants offered in chat 10
and it is better than both, because it is the first thing in the product to make 2028's balance
visible at all — STATE.md has recorded since chat 9 that 2028 is tracked internally and displayed
nowhere. The change itself is carried by **PTO-103**; this section records why the chat-10 tally was
wrong. The colour rule is unchanged per year: green `N left`, red `N over`.

**What this does to PTO-020.** Making 2028 visible here is a partial answer to the "2028 header"
third of PTO-020, and it sets a precedent for how a second year is displayed. Noted on that row.

---

## PTO-062 — Break titles derived from a personal reminder
**Planner · 0.2 · Done (v0.2.1)**

### 2026-11-08 (chat 10) — Lief's requirement, and one implementation problem worth recording

**What Lief asked for.** A personal reminder sitting on a selected PTO day names that break — the
reminder's own text, or "Personal Reminder break" where the user typed none. The field stays editable.
And a freeze rule: *if a break already exists and has a title, adding a reminder to one of its dates
must not rewrite that title; only removing the break re-derives it.*

**The problem a first pass created.** The obvious reading is "freeze the title once the break appears",
and that is what Claude built first. It satisfies the rule, and it quietly broke PTO-004: a break is
created on the first click, so building Thanksgiving week up one day at a time produced

| clicks so far | break | title under a blanket freeze |
|---|---|---|
| Nov 22 | Nov 20–22, no holiday inside | `November break` |
| + Nov 23, 24, 26 | Nov 20–28, Thanksgiving inside | `November break` — frozen, never improves |

The observance title is the whole point of PTO-004 decision 4, and a blanket freeze throws it away in
the most common way of building a break.

**What the freeze is actually protecting.** Lief's rule is about *reminders* overwriting a title the
user has already seen. It says nothing about a break growing. So the freeze was narrowed to exactly
that, on three tiers:

| the break | what happens on every re-render |
|---|---|
| brand new (no prior record) | a reminder on one of its PTO days names it; otherwise the observance anchor does |
| already on screen, no user rename | **re-derives from the observance anchor** — so it improves as the break grows, and a reminder added later is ignored |
| renamed by the user | the user's name, permanently |

Breaks are matched across growth and shrinkage by **any shared PTO day**, not by their first day off,
so a rename survives the break being extended at either end. A break that disappears entirely loses
its record, which is what makes "remove it and it re-derives" work.

**Verified, six cases:** grown break improves to `Thanksgiving week`; reminder added to an existing
break leaves `May break` untouched; removing and remaking that break yields `Mom birthday`; an unnamed
reminder yields `Personal Reminder break`; a user rename survives growth; clearing the name reverts to
the derived one.

### 2026-11-08 (chat 13) — "this behavior used to exist and was removed"
Lief reported that a user-entered reminder naming a break had been removed. **It had not.** Tested
before changing anything:

| sequence | result |
|---|---|
| add reminder "Mom birthday" on 05/14, then select 14 May as PTO | **"Mom birthday"** |
| add an unnamed reminder on 09/10, then select 10 Sep | **"Personal Reminder break"** |
| break already exists with a title, *then* add a reminder to one of its dates | title unchanged |

The third row is the only order where it does not apply, and it is the rule Lief set himself in chat 10.
**Nothing was changed**, because reversing it would overturn a rule he gave explicitly.

### 2026-11-10 (chat 10, session 2) — the suffix is now capitalised
`Mom birthday Break`, `Personal Reminder Break`. Lief asked for the word "Break" to appear on
reminder-derived titles, which previously carried the reminder's text alone. See PTO-093.

---

## PTO-064 — Break outlining and calendar centring
**UX · 0.2 · Done (v0.2.1)**

### 2026-11-08 (chat 10) — Lief's requirement, and two interpretations

(a) Selecting a PTO day on the calendar outlines the resulting break in PTO Requests.
(b) Clicking a break in PTO Requests outlines it and centres the calendar on the week the break starts.

**Interpretation 1 — what "horizontally centered to the week of the first day" means.** Implemented as
centring the first day's cell in the calendar's scroll viewport, which puts its week row in the middle.
Worth noting the scroll container is not fixed: above 1320px it is `.main`, below it is `.center`.
Verified at 0px offset from centre at both 1600px and 1200px. (A first measurement appeared to fail;
the measurement was reading `.main` at a width where `.center` was the scroller. The behaviour was
correct throughout — recorded because the same trap will catch the next person measuring scroll.)

**Interpretation 2 — when the outline appears.** Lief specified it for PTO-day selection. Implemented
slightly wider: the outline follows whatever break the clicked day lands inside, and clears when the
click lands outside every break. The strict reading would leave a stale outline on screen after
clicking elsewhere, which reads as a bug.

---

## PTO-066 — Occasion names in break titles
**UX · 0.2 · Done (v0.2.2)**

### 2026-11-08 (chat 11) — Lief's corrections, and where this list belongs

Lief reported three faults in the v0.2.1 titles: "Mothers weekend" for Mother's Day; "Thanksgiving Day"
would be wrong if the "Day" were kept, because it implies the single day; and a solo PTO day was being
called a "weekend". He also ruled that **"weekend" is retired in favour of "break"** — days off vary by
schedule and are not always weekends.

**What was wrong.** v0.2.1 stripped a trailing " Day" from every occasion name. That is right for
Thanksgiving and Christmas and wrong for most of the rest:

| keeps "Day" | drops it |
|---|---|
| Presidents' Day · Memorial Day · Independence Day · Labor Day · Indigenous Peoples' Day · Veterans Day · Mother's Day · Father's Day · Valentine's Day · Saint Patrick's Day | Thanksgiving Day · Christmas Day · New Year's Day · Easter Sunday |

**So the default is inverted:** the occasion keeps its own name, and only an explicit short list loses
its trailing word. MLK keeps its separate shortening. The suffix is now always " break", for every
span — both "weekend" and "week" are gone.

**Where the list belongs — flagged for Lief.** `DROP_TAIL` currently sits in `page/script.js`. The
project rule is that all data lives in tables. **Recommend moving it to a table at 0.7.**

### 2026-11-10 (chat 10, session 2) — still in page code, and no longer alone
The suffix is now a capital " Break" (PTO-093). `DROP_TAIL` has not moved, and the page-code data
debt has grown from two exceptions to **six** — see the closing section of this file.

---

## PTO-067 — Which anchor names a break when there is more than one
**Planner · 0.7 · Open — reading settled chat 12, build deferred to the table migration**

### 2026-11-08 (chat 11) — Lief's question, measured against the real data

> "I believe that if there are two dates in close proximity, the more important date should be selected
> as the title (this declaration needs use-case review and suggestions)."

**Current behaviour.** Two tiers: a checked Federal holiday wins over a Popular day. *Within* a tier it
is **earliest wins**, not most important.

**How often this actually matters.** Every break reachable by taking 1–5 consecutive workdays across
2027–2028 was enumerated; the ones containing more than one anchor candidate are these and no others:

| collision | breaks affected | earliest-wins picks | better |
|---|---|---|---|
| Good Friday + Easter Sunday | 5 | Good Friday | **Easter** |
| Good Friday + Tax Day + Easter Sunday | 5 | Good Friday | **Easter** |
| Halloween + Election Day | 4 | Halloween | Halloween — already right |
| Cinco de Mayo + Mother's Day | 3 | Cinco de Mayo | **Mother's Day**, probably |
| Tax Day + Easter Sunday + Admin Professionals Day | 3 | Tax Day | **Easter** — clearly wrong today |
| Easter Sunday + April Fool's Day | 2 | Easter | right by luck |
| Tax Day + Easter Sunday | 2 | Tax Day | **Easter** |
| Christmas Day + New Year's Day | 1 | Christmas | Christmas, or a combined title |

So the real problem is **34 breaks over two years, concentrated almost entirely on Easter**.

**Options considered.**

| | approach | verdict |
|---|---|---|
| A | Rank from a new weight column in the source tables | **Right long-term**, needs a real build |
| B | Rank by the existing popularity field `p` | **Dead.** `p` is 1 for all 39 Popular days and for 9,825 of 10,015 events |
| C | Nearest-to-the-PTO-day wins instead of earliest | Cheap, but still picks Tax Day over Easter for some selections |
| D | A short explicit precedence list in display copy, beside `DROP_TAIL` | Covers every measured collision, ships immediately |
| E | Combine two major names: "Christmas & New Year break" | Reads well for one case; a second rule for a single occurrence |

**Recommendation: D now, A at 0.7.**

### 2026-11-08 (chat 12) — Lief answers, and adds the case that makes this hard
> "In that case Easter would be the anchor as it is the basis for Good Friday (and others)."

**The reading is settled: a title names the occasion someone took the time off *for*.** Moved 0.3 → 0.7
at Lief's instruction, to be built with the table migration.

**The second case he added is the harder one.** A break containing both Christmas and Kwanzaa titles
itself "Christmas break" today, purely because Christmas sorts earlier. A ranked precedence list does
not fix this; it *formalises* it, by writing down that one tradition outranks another in the product's
own source.

**Suggestion for the 0.7 pass, not a decision:** make precedence resolve collisions only *within* a
tradition or where one occasion derives from another, and fall back to a neutral span title whenever
two occasions of different traditions share a break.

### 2026-11-10 (chat 10, session 2) — the collision set has grown; re-measure before building
Two changes since the enumeration above, both of which add candidates:
- **PTO-053's All package** makes Good Friday and Easter Sunday *checkable employer holidays*. They are
  no longer one holiday and one observance — both can be ticked holidays inside the same break, which
  puts them in the same tier and makes earliest-wins decide between them directly.
- **PTO-010(a)** added reminder-named anchors, which take precedence over observances. A reminder
  inside an Easter break names the break instead, so the user can already override the collision by
  accident.

The 34-break figure is therefore a floor, not a count. Re-enumerate at 0.7.

---

## PTO-072 — The selection ring needs its own colour
**UX · 0.2 · Done (v0.2.3)**

### 2026-11-08 (chat 12) — one token fixes two complaints

Lief raised these separately and they turned out to be the same bug:
1. A personal date, once added, showed "both an inside and outside pink ring separated by a white
   selection line" — the chat 11 fix had recoloured the blue selection outline pink so it would not
   read as a Federal holiday, which then collided with the pink inset ring that *marks* a personal date.
2. "When a PTO day is selected and then deselected it leaves a Blue outline… should be a neutral white
   or a yellow (or something) to avoid confusion with Federal Holidays."

**Both come from the selection outline having no colour of its own.** It borrowed `--focus`, a blue
close enough to the `--c-legal` slate of a Federal holiday to be misread.

**Fix: a `--sel` token, amber — `#C99A06` light, `#E2B52C` dark.** Amber collides with nothing else on
the grid: not the slate of a holiday, the pink of a personal date, the green of a break streak, or the
inverted fill of a PTO day. Keyboard `:focus-visible` stays blue.

*Minor note:* amber sits near `--c-region`, the State-and-provincial dot colour. A 2px ring and a 6px
dot read differently enough, but if region holidays ever get a stronger treatment this is the pair to
re-check.

---

## PTO-068 — The PTO marker and day icons
**UX · 0.2 · Done (v0.2.3)**

### 2026-11-08 (chat 12) — why padding could not work

The chat 11 fix reserved 26px of right padding on `.day.pto .top`. Lief's second screenshot showed the
icon still touching the marker, so it was measured rather than re-guessed:

| | |
|---|---|
| compact cell | 56px wide |
| cell padding | 4px each side |
| content left for `.top` | ~46px |
| reserved for the marker | 26px |
| actual content: date + gap + icon | ~28px |

28 into 20 does not go. Neither flex item shrinks, so the row simply overflowed its own padding.
More padding would have made the overflow worse, not better.

**Fix: on a compact PTO cell the marker owns the corner and the icons stand down.** Expanded cells are
96px+ and get both back. Verified: 56px compact, icons hidden; 168px expanded, icons shown.

---

## PTO-071 — Where Expand calendar, Search and the Legend belong
**UX · 0.2 · Done (v0.2.4)**

### 2026-11-08 (chat 11) — the five options Lief floated, and a recommendation

All three controls sit in one `.toolbar` above the month grids, and all three scroll out of sight as
the calendar scrolls. **That is the actual complaint; their placement is a symptom.**

| Lief's option | assessment |
|---|---|
| Pin Expand to the top of the right pane | Poor. In Expand mode the right pane *becomes a drawer* and slides off screen |
| Move Expand to the header | Workable, but `#mast-tools` is reserved for the time-period selector at 0.8 |
| Move Search into Show on calendar / Days in your selection | Half right. Search's second job — jumping the calendar to a day — belongs with the calendar |
| Merge Show on calendar + Days in your selection, Search at top | **Already PTO-006 proposal 5**, at 0.7 |
| Keep all three at the top of the calendar pane and pin them | **Recommended** |

**Two caveats.** Below 901px the whole page scrolls as one, so the sticky rule should be scoped to the
wide layout. And if the Legend grows it should wrap below the other two rather than compress search.

### 2026-11-08 (chat 13) — approved and built
`.toolbar` is `position: sticky; top: 0` inside `@media (min-width: 901px)`. Verified: scrolling the
calendar 2,000px leaves the toolbar fixed. **Done in v0.2.4.** Chat 14 removed the forced legend wrap
at Lief's request, added a real bottom border, and fixed the Expand button's width.

---

## PTO-076 — Removing the +/− affordance
**UX · 0.2 · Done (v0.2.5) — centring reversed chat 10 (session 2) and chat 11**

### 2026-11-08 (chat 13) — Lief's question answers itself

> "Can/should the +/- iconography of expand/collapse be removed? Clicking on the pill itself performs
> that action … and **how would a user know to do so.** If it can be removed, the Titles of each
> section should be centered."

**Can it? Yes** — `<details>`/`<summary>` carries the semantics on its own. **Should it? No** — with no
mark at all, a sighted first-time visitor has nothing telling them the header is clickable, and as of
PTO-074 all six start collapsed. A rotating chevron was built instead, and the titles centred.

### 2026-11-09 (chat 14) — Lief removes it anyway, and supplies the substitute
> "Remove the +/- chevron. The user is drawn to that symbol and believes that precision is necessary
> in order to click it open. Instead, change the mouse cursor to be a hand when hovering."

The cursor was already `pointer` across the whole summary, so no change was needed there. What is lost
is the visual cue for a sighted first-time visitor, which **PTO-074** then partly covered by leaving
Your Schedule open at load.

### 2026-11-10 (chat 10, session 2) — the centring is reversed, and a second defect found
> "Reversing previous decisions - Left justify all of the left pane section titles and their subtext."

Done, and **scoped to the left pane as he worded it** — the right pane's PTO Requests and Day details
are still centred. Flagged to him, since the two panes now differ.

**He also asked a question that turned out to be a real measurement.** *"I can't visually tell, but it
appears that those titles aren't vertically centered in their respective section pills. Check and
update or comment."* They were not: a collapsed panel measured **15px above the title and 13px below**.
The cause was a `margin-bottom: -2px` pull on `details.panel:not([open]) > summary`, added when the
chevron was removed in chat 14 and never re-measured. Removed; now 15/15.

Worth recording as method: he could not see the 2px, but he could see that something was off. The
right response was to measure rather than to agree or disagree.

### 2026-11-10 (chat 11) — the right pane follows, so the exception is closed
Lief: *"Left justify the titles."* The right pane's two summaries now match the left, which ends the
split flagged above. Carried by **PTO-105**. Centred panel titles are now gone from the page entirely.

---

## PTO-078 — Best uses: the whole card is the control
**UX · 0.2 · Done (v0.2.4) — disabled state removed chat 10 (session 2)**

### 2026-11-08 (chat 13)

> "I like the idea of removing the Add/Remove buttons in favor of just making the whole box selectable
> / de-selectable."

The obvious implementation — leave the `<div>` and put a click handler on it — would have thrown away
what the inner `<button>` provided for free: keyboard focus, Enter/Space, the `disabled` state, and the
pressed state announced to a screen reader. So the card **is** the button now (`<button class="sug">`).

### 2026-11-10 (chat 10, session 2) — two consequences, both from later rows
- **The `disabled` state is gone.** PTO-058 established that a disabled card is a blocked selection,
  which that row's own constraint forbids. Over-budget cards are now selectable and shaded red.
- **The ADDED label went through two more shapes.** It became an Add/Added pill, which Lief reversed:
  *"Need a better UX than the 'Add' / 'Added' pills… Perhaps fill the entire PTO Maxxer entry?"* The
  chosen card now fills — a green tint with a bolded title, red when it puts the year over budget.
  **The pill could never have been a control of its own:** the card is already a `<button>`, and a
  button cannot contain another one. Recorded because it will look like an obvious thing to try again.

---

## PTO-085 — Federal holiday icons, and a second piece of data in page code
**Calendar · 0.2 · Done (v0.2.6)**

### 2026-11-09 (chat 15)

**Measured first.** `icons.tsv` carries 40 rules and not one of them names a Federal holiday, and
`iconFor()` only consulted the table for events in the `common` top category — so holidays never got an
icon. The one apparent exception, Indigenous Peoples' Day, was borrowing a leaf from the coincident
Canada Thanksgiving entry.

| holiday | icon | | holiday | icon |
|---|---|---|---|---|
| New Year's Day | star\* | | Labor Day | briefcase\* |
| MLK Day | dove | | Indigenous Peoples' Day | feather |
| Presidents' Day | column | | Veterans Day | medal |
| Memorial Day | wreath | | Thanksgiving | leaf\* |
| Juneteenth | burst | | Christmas | tree\* |
| Independence Day | flag\* | | | |

\* already in the sprite; six new symbols drawn for the rest.

**Two passes were needed.** At 11px the first dove read as a smudge and the first wreath read as a
letter Q — its bow was sub-pixel. At this size only bold shapes survive, so detail is not just wasted
but actively harmful.

**Data debt, flagged.** `BANK_ICON` lives in `page/script.js`, not in `icons.tsv`. **This is the
second such exception after `DROP_TAIL`.** Two is a pattern worth watching.

### 2026-11-10 (chat 10, session 2) — five more holidays, no icons
PTO-053 added Good Friday, Easter Sunday, Day after Thanksgiving, Christmas Eve and New Year's Eve as
checkable employer holidays. None has an icon, so a day that reads as a holiday on the grid may carry
no symbol at all. **PTO-090's review now covers sixteen rows, not eleven.**

---

## PTO-087 — Removing the tooltips
**UX · 0.2 · Done (v0.2.6)**

### 2026-11-09 (chat 15)

> "Remove all tooltips. They obscure the items below it and add little user input value. That will also
> solve for the mobile device issue."

All three are gone, with their CSS. Three consequences, two of them good:

1. **It resolves the former R4 inside PTO-023 ahead of the accessibility review.**
2. **It was the root cause of PTO-076's missing hand pointer** — those three headings were the only ones
   wrapped in `.ht[data-tip]`, which set `cursor: help` and overrode the summary's `pointer`.
3. **One tooltip was load-bearing and had to be replaced** — the Federal Holidays one was the only place
   stating which schedule is in force and what the Observed rows do. It became a visible subhead.

### 2026-11-10 (chat 10, session 2) — the replacement subhead is gone too
Lief asked for PTO-053's package notes to be removed, and that line was one of them. The segmented
control now names the schedule in force directly, which is arguably better than a sentence about it —
**but the Observed-row explanation is no longer stated anywhere in the UI.** Flagged rather than
restored, because restoring it would reinstate exactly the note he asked to remove.

### 2026-11-10 (chat 11) — two corrections to this row's own wording, and Lief's ruling

**Correction 1 — "all tooltips are gone" was never literally true, and is less true now.** What
PTO-087 removed was the three custom `.ht[data-tip]` tooltips and their CSS. Native `title` and
`aria-label` text stayed, and three surfaces have since acquired more of it: the light/dark toggle
(PTO-024), whose `title` is the only place stating what a click will do; the per-reminder PTO pill
(PTO-091), whose entire explanation and its over-budget warning live there; and the disabled pill's
reason. STATE.md asserted "No tooltips anywhere" alongside three descriptions of tooltip behaviour.
The accurate statement is: **no custom hover tooltips; native `title`/`aria-label` text remains on
three controls, and PTO-023 has to resolve it** — it is the same hover-only trap R4 was about.

**Correction 2 — the Observed-row explanation stays absent, by ruling.** Lief: *"Rely on the row
labels — no UI change — no disclaimer needed since every item is selectable."*

His reason closes the question rather than deferring it, and it is a better reason than the four
options offered. The rows are **peers carrying their own names** in plain date order (PTO-053), so
Dec 24 2027 reads "Christmas Day (observed)" on its own line, and **every row is independently
tickable** — so a user who disagrees with what a package did does not need the rule explained, because
nothing is locked. An explanation would be describing a constraint that does not exist.

**Consequence for PTO-027.** The 1.0 disclaimer line is unaffected and still wanted; it covers
"your employer's schedule may differ", which is a different claim from "here is what Observed means".

---

## PTO-061 — the reminder pill, five revisions
**UX · 0.2 · Done (v0.2.8)**

### 2026-11-09 (chat 17) — Lief's spec, and the insight that ended five rounds

> "When data is first entered it is de-facto 2027 only. No need to display it in any cycle of the pill
> as it is self-evident by the action of user entry of the event."

**That is what the previous four attempts were missing.** Every one of them tried to make a three-way
control legible — Recurring, 2027 Only, 2028 Only — when one of the three never needed naming.

| click | label | filled | applies to |
|---|---|---|---|
| default | Recurring | no | first year only |
| 1 | Recurring | yes | every year shown |
| 2 | 2028 Only | yes | that year alone |
| 3 | Recurring | no | back to first year only |

`MODES` is `["off", "rec", ...YEARS.slice(1)]`, built from `META.years`, so no year appears in code.

**Worth recording as method, not just outcome.** Five passes went into styling a control whose state
*set* was wrong. When a control resists its third restyle, the question is the states, not the styling.

### 2026-11-10 (chat 10, session 2) — two behaviour changes, no restyling
- **Cycling the pill after PTO is selected keeps PTO selected** and extends it to the new year's
  occurrence. Before, the pill went dark because `persOn` requires every workable occurrence to be PTO
  and the newly-added 2028 day was not. Lief: *"Selecting PTO and then subsequently selecting Recurring
  should keep PTO selected and add the second PTO entry in the future year(s)."* A dropped occurrence
  still takes its PTO day with it.
- **The pill moved to second position**, after the new PTO pill.

The standing concern is unchanged: at three or more years a cycling pill becomes tedious and should
probably become a small select. It is now the sixth thing to have touched this one chip.

---

## PTO-073, PTO-074, PTO-079, PTO-080, PTO-082, PTO-083, PTO-086, PTO-089, PTO-090 — earlier records
These sections are unchanged in substance and are summarised on the worksheet. The material points
that later work depends on:

- **PTO-073** — the Federal list never had its own scrollbar; the left column's was present and
  working. It was given `max-height: 460px` for consistency with the other two long panels. One line
  to revert if that was not what Lief meant.
- **PTO-074** — all six panels collapsed at load (chat 12), then Your Schedule reopened (chat 14) as
  the first-run cue. **Chat 10 (session 2): Lief has now confirmed this is the intended direction for
  PTO-056 — guidance through the left pane, not overlays.**
- **PTO-079** — the Fed-versus-OPM analysis. Its recommendation was *keep Fed as default, offer OPM as
  a selectable preset*, and PTO-053 built exactly that. **Lief then made OPM the default**, reversing
  chat 15. Carried to PTO-086.
- **PTO-080** — holiday groups are single-choice, with the pick held in `SUGPICK` rather than derived
  from the calendar. The lesson — *derived state cascades, held state does not* — was needed twice more
  in chat 10 (session 2) when the same mechanism was extended to reminder groups.
- **PTO-082** — two causes for the Expand button moving; only the label-swap one is fixable by sizing.
  **Moved 0.3 → 0.8** in chat 10 (session 2) at Lief's agreement.
- **PTO-083** — the legend's centring and single-row requests conflicted; single row won, then Lief
  settled it as left-justified. **Chat 10 (session 2): the "Federal holiday" swatch label is now only
  sometimes accurate**, since employer-only days take the same fill. Noted for PTO-084.
- **PTO-086** — the multi-calendar selector, and the direction note that Lief's employer should not
  shape the tool. PTO-053 has now shipped most of the US side of it.
- **PTO-089** — the per-group tally removed entirely rather than perfected. *"Two rounds were spent
  perfecting a line that should not have existed."* A panel-level tally returned in chat 10
  (session 2), in the title line and reporting the balance — which is the distinction Lief drew.
  **Chat 11: that tally became two, one per year (PTO-103).** The distinction still holds: these
  report the *balance*, not a per-group total, so they cannot shift the list.
- **PTO-090** — the iconography review, filed at 0.7 to coincide with the `BANK_ICON` migration.

---

## PTO-091 — Creating a PTO day from a Personal Reminder
**Planner · 0.3 · Done (v0.3.a, refined through v0.3.g) — closed in the chat 10 (session 2) reconciliation**

### 2026-11-10 (chat 10, session 2) — Lief's request, and the four design points it raised

> "Add a function to the Personal Reminders to 'Create a PTO day' for each entry."

Four things had to be decided before building, all flagged on the row rather than assumed:

| question | answer as built |
|---|---|
| A reminder can resolve to one year or to every year shown (PTO-061). Which occurrence? | **All of them.** The pill already states the years, so the control follows the pill rather than asking again. |
| A weekend, a regular day off, a Federal holiday or a past day is not a workday. | Those occurrences are **skipped**; if none is workable the control is **disabled with a reason**, rather than silently doing nothing. |
| The subhead read "Does not create a PTO day request", which this contradicts. | Reworded: *"Reminders only. Click PTO to add that day to your request."* |
| A PTO day created this way joins a break and picks up a title. | PTO-062 already handles it — a brand-new break takes the reminder's name. |

**Shape.** A `PTO` pill on each reminder row. Active state uses the `--pto` fill, the same token the
calendar marks a PTO day with. Clicking an active pill removes those days.

**Verified:** 01/04/2027 (a Monday) creates, break derives as "Mom birthday", meter and totals update,
second click removes; 01/02 (a Saturday) is disabled with the reason in its tooltip.

### Refinements across v0.3.d–g, each from Lief's review

| | change | why |
|---|---|---|
| 1 | Selecting PTO **moves the highlighted day** to the reminder's date | it previously left the selection wherever it was |
| 2 | Cycling Recurring **keeps PTO on** and extends it to the new year | see PTO-061 |
| 3 | Deleting a reminder **takes its PTO days** — and any bridge picked from its own group — with it | Lief: *"If I delete the Reminder, the PTO request remains in tact. I don't think it should do that."* |
| 4 | Switching the pill off **cascades to the group's bridge** | same reasoning as 3; Lief had flagged the leftover days as a "double take" |
| 5 | The pill sits **before** the Recurring pill | Lief's ordering |
| 6 | The balance check — see PTO-058 | the pill had none at all |

**Item 4 was a genuine fork and Lief offered the alternatives himself**: *"remove them after a warning
and user permission (yuk - it disrupts user flow) -or- other?"* Cascading was chosen because it is the
same rule as deleting the reminder, which he had already approved in item 3, and it needs no prompt.
One sentence states it: **a reminder's PTO days, and any bridge taken from its own group, live and die
with the anchor.**

**One behaviour deliberately left alone.** Lief noted that a reminder deleted after its PTO day was
created used to leave the PTO day standing, and that this "makes logical sense, but may not be a clean
user experience". Item 3 changed it. But the inverse — silently deleting a day the user has put in a
request — was the thing being weighed, and it is why this was raised as a question rather than fixed
immediately.

**Closed PTO-035's flag clause.** The "per-entry want-this-day-off flag" inside PTO-035 (2.0) is the
same idea expressed as a preference rather than an action. It was struck from that row.


### 2026-11-10 (chat 12) — the cascade in items 3 and 4 had been dead for four versions
Found while rebuilding the engine, not reported. The cascade looked its pick up under `"p:" + p.id`,
but v0.3.e had changed group keys to per occurrence, `"p:<id>:<day>"`, so it never matched and the
bridge days were left behind. Fixed in v0.3.j; full record under **PTO-109**.

---

## PTO-010 — Personal dates: bridges, request mention, reminders
**Planner · 0.3 · Merged into PTO-096 (a built; b and c rejected)**

**Closed in the chat 10 (session 2) reconciliation.** Lief: *"PTO-010 should be merged into PTO-096."*
The search built here and the rules that filter it are one piece of work; the record of how the search
was arrived at stays below, and PTO-096 carries the item.

### 2026-11-10 (chat 10, session 2) — one row, three unrelated features

Claude broke the row into its parts before building, because they do not share a design or a version:

| part | what it was | outcome |
|---|---|---|
| (a) | Bridges around personal dates | **Built** |
| (b) | Optional mention in the request text | **Rejected by Lief** → PTO-X07 |
| (c) | Reminders N weeks ahead so the request goes in on time | **Rejected by Lief** → PTO-X08 |

**(c) was unbuildable as described in any case**, and that was flagged before he ruled: nothing
persists, there are no accounts and no network calls, so the page cannot notify anyone. The most it
could have done was *display* a submit-by date. The rejection makes it moot, but the reasoning is worth
keeping — any future "remind me" feature hits the same wall.

### (a) — three attempts at the search, and what each got wrong

Lief's instruction: *"If a personal reminder is created and added as PTO date, then it should become an
anchor in PTO Maxxer and dates displayed in a group in that section."*

**Attempt 1 — reuse the holiday suggester's run model.** The holiday suggester looks only *inside* one
unbroken run of workdays. Lief's worked example exposed this: with Wed and Sat off, the run containing
Friday 11 June 2027 is only **Thu 10 – Fri 11**, bounded by Wed 9 off and Sat 12 off. The days he
expected to be offered — Mon 7 and Tue 8 — are in a *different* run, across the Wednesday, and were
unreachable at any bridge value. He had proposed raising the bridge from 6 to 7; measured, that changes
nothing at all:

| schedule | bridge 5 | bridge 6 | best span |
|---|---|---|---|
| Sat/Sun off | 42 suggestions | 42 | 10 days |
| Sunday only | 9 | 9 | 4 days |

**Fix:** a personal anchor walks outward **across** days off, and charges the gap limit in PTO days
rather than calendar days. Bridge stays 6; his example needs 4.

**Attempt 2 — rank by size, cap at four.** Produced 11-day options and buried the cheap ones.
**Attempt 3 — rank by ratio.** Buried the long ones.

**What shipped: a cost ladder.** At each number of PTO days, the best break reaching backward and the
best reaching forward. Lief's April 11 example (Wed/Sun off) then produced all three of his predicted
options, including the deep backward reach at 5 PTO days.

**One subtlety that cost a round.** Judging "which side" by the span's first day is wrong: a span
starting one day before the anchor also "starts before" it, so the real backward reach lost its slot to
a near-mirror. Direction is now decided by **lean** — which side the span spends more days on.

**Chat 11 note.** The sentence above — *"the holiday suggester looks only inside one unbroken run of
workdays"* — was written as a description of the thing being replaced for reminders. It stayed true of
holiday groups for four more versions, and it is the defect **PTO-104** now fixes by making this the
only search in the page.

### (a) — reminders on a non-working day
Lief asked whether letting a non-working reminder take PTO "breaks a function or UX practice or policy".
**It does.** `prune()` deletes any PTO day that is a regular day off, so it would vanish on the next
schedule change; `isWork()` excludes it everywhere; and it buys nothing, because the day is already off.

**But the feature behind the question is sound**, so the group was decoupled from the PTO day: a
reminder on a non-working day **anchors a group without being PTO itself**, labelled "(day off)", and
suggests the workdays around it. Such a group has no anchor day to protect, so unpicking returns every
day. The pill stays disabled, which is the honest state.

### (a) — two bugs the group mechanism produced, both the PTO-080 lesson again
1. **A card deleted itself.** The filter for "do not suggest what is already taken" tested against the
   raw `PTO` set, so the moment a card was picked its own days made it look already-taken and it was
   dropped — taking the group with it. It now ignores the days this group itself placed.
2. **Both years shared one group.** The key was the reminder id alone, so a recurring reminder's 2027
   and 2028 candidates landed in one group, labelled and placed by whichever was found first. Keyed per
   occurrence now.

Both are the same shape as PTO-080: **derived state cascades, held state does not.**

---

## PTO-053 — Employer Holidays
**Planner · 0.3 · Done (v0.3.b–d) — closed in the chat 10 (session 2) reconciliation**

### 2026-11-10 (chat 10, session 2) — the research, and why it is not what shipped

Lief's brief: *"Identify the most common set of employer offered holidays… I would rename this section
to 'Employer Holidays' and then have a selector (of some kind) at the top of the section that allows
the user to select their employer's holiday package offering. I would default to the Federal Holidays
already shown."*

An agent gathered the survey evidence first. **The most important finding is a gap, not a figure: the
BLS per-holiday fact sheets are discontinued.** The only federal per-holiday percentages are March
2017/2018 and will not be refreshed. Everything more recent is small regional association surveys with
skewed samples. Any "% of employers observe X" figure in this product must carry its year.

| | private sector | source |
|---|---|---|
| average paid holidays | **8** | BLS, March 2017 |
| manufacturing / financial activities | 9 | same |
| leisure and hospitality | 6 | same |

Six days are near-universal among workers who get paid holidays (90%+): New Year's, Memorial,
Independence, Labor, Thanksgiving, Christmas. The add-ons rank:

| add-on | BLS 2017/18, private | regional surveys 2025–26 |
|---|---|---|
| Day after Thanksgiving | 39% | 64–85% |
| Christmas Eve | 26% | 68% |
| Good Friday | 19% | 53–54% |
| New Year's Eve | 14% | 35% |
| winter shutdown (full week) | — | ~11% |

**The sharpest finding:** manufacturing observes nearly every major day at ~100% **but 0% on MLK,
Presidents' Day and Juneteenth**; state and local government observes those at 57–86%. The sector split
is real and large. One correction to the research as delivered: it reported the Fed and OPM lists as
identical. They are not — OPM moves a Saturday holiday to the preceding Friday and uses different names
for two holidays. That is the PTO-079 distinction.

**Lief then specified the packages himself, and his list is what shipped**, not the research tiers.
He also declined a manufacturing package: *"Do not implement a separate manufacturing flavor. The
pre-planned days will carry that load"* — i.e. a plant shutdown is pre-booked time, which is PTO-095's
Advanced mode, not a holiday set.

### The control: three shapes in three versions

| version | control | why it changed |
|---|---|---|
| v0.3.b | `<select>` dropdown | Lief: *"I don't like drop downs. They are persnickety."* |
| v0.3.c | **segmented control** — four radios styled as one row | nothing to open, nothing to mis-click, and the choice is readable without interacting |

Real radios underneath, so arrow keys and screen readers work. **Custom was dropped** along with the
notes: ticking a row by hand now lights no segment, which is the truthful reading — there is no package
to point at.

### The packages as shipped

| segment | days | note |
|---|---|---|
| **Federal** | the eleven, OPM rule | **the default**, at Lief's instruction |
| **Bank** | the eleven, Fed K.8 rule | Saturday not moved |
| **Essential** | New Year's, Memorial, Independence, Labor, Thanksgiving, Christmas | the near-universal six |
| **All** | every row in the table | includes both Saturday alternates and their own dates |

**Withdrawn after specification.** *Heritage* as Lief defined it (Most Common + Juneteenth + MLK) is
arithmetically identical to the federal eleven, so it produced the same state as Bank and the control
could not distinguish them; he removed it along with *Most Common*.

### Two things the table taught us mid-build

**1. There are two kinds of Observed row and they are not interchangeable.** The first implementation
conflated them and the page loaded reading "Custom".

| row | default | meaning |
|---|---|---|
| Sunday → Monday | **on** | the Fed's own observance; part of every schedule |
| Saturday → Friday | **off** | exactly the OPM rule |

`h.def` is what separates them. Federal (OPM) ticks the Friday alternate *and* unticks the Saturday it
replaces — so it is 11 holidays, not 13. Confirmed to Lief: **Christmas Day 2027 is correctly not a
Federal holiday**, because it falls on a Saturday and is observed on Friday 24 December.

**2. A date can already be occupied.** Lief reported a duplicate line on 24 December. `bank_holidays.tsv`
already carries the Saturday alternate for Christmas on Dec 24 2027, and for New Year's on Dec 31 2027 —
exactly the dates All wanted to add Christmas Eve and New Year's Eve to. The extra day is therefore not
created where a table row exists, and All ticks the existing row instead. **Consequence, recorded as
PTO-099:** under All, Dec 24 2027 reads "Christmas Day (observed)" while Dec 24 2028 reads "Christmas
Eve". Both accurate; they do not match. Fix belongs at 0.7 in the table.

### List changes in the same pass, all Lief's
- Observed rows are **peers** carrying their own name, not indented "Observed" subentries.
- **Plain date order**, even where an observed date precedes its own holiday — so Dec 31 2027 sits
  under the 2028 heading, which is correct and looks odd until you read the year on the row.
- Year titles **left justified**, with the Fed hyperlink **removed**. That retires item (d) of PTO-063.

### Data debt
Five days are not in any table: Good Friday, Easter Sunday, Day after Thanksgiving, Christmas Eve and
New Year's Eve. They are **computed** in page code — Easter by the anonymous Gregorian computus,
Thanksgiving as the fourth Thursday — so later years need no edit, but they are still data in code.
The four package day-sets are too. Both logged for 0.7.

**Note for PTO-086.** Lief: *"these labels/days will change if/when foreign countries are introduced."*
The package names and their sets are US constructions, and the five computed days are specific to the
US and the Christian calendar.

**Easter Sunday is inert under most schedules** — it is a Sunday, so with Sunday off it changes nothing
but the cell's appearance. Lief kept it deliberately: *"Easter is not inert for those who do not have
Sundays off."*

### 2026-11-10 (chat 11) — the row labels are now the Observed explanation, by ruling
Lief closed the question PTO-087 left open: *"Rely on the row labels — no UI change — no disclaimer
needed since every item is selectable."* The two list changes above are what make that work — peer rows
carrying their own names, in plain date order — and every row stays independently tickable, so no rule
needs stating. Recorded in full under PTO-087.

---

## PTO-093 — The break card format
**UX · 0.3 · Done (v0.3.d) — closed in the chat 10 (session 2) reconciliation**

### 2026-11-10 (chat 10, session 2)

> "When a PTO day is selected, the request is displayed as follows: B-day / 2 days off · Aug 14 – Aug 15
> / 1 PTO day / Aug 14. This is not intuitive. The user has only requested 1 PTO day. That has yielded
> 2 consecutive days off, but my first instinct was to double take on the mismatch."

**The numbers were never wrong.** The card simply never said the two were related, so they read as a
contradiction. Three forms were offered:

| | form |
|---|---|
| A | `1 PTO day → 2 days off` — cost first, arrow makes it causal |
| B | `2 days off for 1 PTO day` — keeps days-off primary, as PTO-004 decision 3 had it |
| C | keep the tiers, add the PTO-015 ratio: `2 days off · 2.0×` |

Lief chose A and specified the exact three lines:

```
New Year's Break
1 PTO day → 2 days off
Jan 1 to Jan 3
```

Built as specified, with the span collapsing to a single date for a one-day break, and the suffix
capitalised to "Break" throughout — which also reached the reminder-derived titles in PTO-062.

**Consequence, flagged and accepted: the card no longer says *which* days are PTO.** That was tier 3 of
PTO-004 decision 3. For a break with PTO either side of a holiday the card now reads
`3 PTO days → 9 days off / Dec 23 to Dec 31` without naming the three. The dates remain in the Copy and
PDF output, which is where a request is actually read.

**And it opens PTO-098.** This card leads with cost; the PTO Maxxer cards lead with cost too, and Lief
now thinks the Maxxer ones should lead with the *result*. He named the mismatch himself.

### 2026-11-10 (chat 11) — reopened as a question, not a change
**PTO-102** asks whether the days-off figure and the span belong inside the card at all, or belong in a
more efficient form. Lief: *"Consider removing or creating a more efficient display of the # of days
off and dates inside the PTO requests blocks."* Filed at 0.4. Nothing is decided and this card is
unchanged. Note for whoever takes it: this is the **third** visit to PTO-004 decision 3, and the row
should name which of the two lines is in question before any form is drawn.

---

## PTO-095 — The PTO Inputs panel (was "PTO Calculator")
**Planner · 0.4 · Open — specification complete, three questions open, placeholder shipped chat 11**

**Moved 0.3 → 0.4** in the chat 10 (session 2) reconciliation, with PTO-057. **As of chat 11 this row
is the master** for the whole balance question: PTO-057 is closed as Merged into it, carrying its three
open questions here. Lief: *"Use 095 as the master… this is a tracking mechanism only — form, not
substance."*

**Retitled, chat 11.** Lief's own note on the working title was *"not sure I like the word Calculator,
but OK for now."* The panel is now **PTO Inputs**, named when its placeholder was built. The name
describes what the panel takes rather than what it does with it, which also survives Advanced mode
holding pre-booked dates and closures — neither of which is a calculation.

### 2026-11-10 (chat 10, session 2) — Lief merges four rows and supplies the design

> "PTO-011, 054, 057, and 058 are now combined."

**PTO-058 was split back out and shipped early** (over-allocation display, v0.3.f), because it is a
display concern that does not depend on the accrual model. The rest is this row.

A new **left-pane** panel with **Basic** and **Advanced** modes.

### Basic mode

The user chooses **Granted** or **Accrued**.

| | inputs | output |
|---|---|---|
| **Granted** | granted days per year; carryover from the previous year | — |
| **Accrued** | days entitled for the year (**moved out of the header into this panel**); monthly *or* per pay period; pay frequency (weekly, bi-weekly, monthly) | days accrued per period, and a projection of PTO available across the year, **rounded to the nearest whole day** |

**The projection has to appear in four places**, which Lief listed:
1. in the panel;
2. **on the calendar** — his suggestion, and still open: *"perhaps display the pay period increments on
   the calendar and the calculated value?"*;
3. in the non-interruptive over-allocation warning — **this is PTO-058 and is already built**, so what
   remains is pointing it at an accrued balance rather than a flat grant;
4. as a warning indicator in the **PTO Requests** pane.

### Advanced mode

Expands the panel to take:
- **pre-booked PTO dates** — the original PTO-011;
- **known company closures** — Lief's examples are additional employer holidays and a manufacturing
  plant shutdown in the week between Christmas and New Year. This is also why he declined a
  manufacturing holiday package in PTO-053: *"the pre-planned days will carry that load."*

It is also the **placeholder home** for three rows that stay at their own versions:
**PTO-038** (use-it-or-lose-it), **PTO-048** (accrual timeline), **PTO-055** (reset balance annually).

### The three open questions, inherited from PTO-057
**None should be answered mid-build.**
1. **Where rounding happens.** If the panel rounds to whole days for display but the Remaining box
   subtracts whole days from a fractional balance, the two will disagree by up to a day at most points
   in the year. Decide once where rounding happens and apply it in one place.
2. **What Available is as of.** An accrued balance is a function of *when*; the current box asserts a
   single number with no as-of date. Either it means "today" or it means "end of year", and those
   differ by most of the entitlement in January.
3. **PTO-008 assumption (b)** — whether the request text's X reads Available or the grant. Under the
   accrued model, "I should have 14 days available" when 6 have accrued is a materially different claim
   to put to an employer.

### What this settles, and what it breaks

| | |
|---|---|
| **Settles** | what Available asserts — the PTO-057 question, answered rather than evaluated |
| **Settles** | PTO-092 reading (a); the PTO-days entry moves to a left-pane panel, which is this one. Do not build it twice |
| **Makes structural** | PTO-020 slot (a) — store the balance in a divisible unit. An accrued per-period figure is **not** a whole number of days, and Lief's own spec says the *display* rounds, which only works if the underlying value does not |
| **Changes** | what PTO-020's header work has to lay out, since the PTO-days box leaves the header |
| **Absorbs** | **PTO-057**, closed as Merged chat 11, with the model, the pre-booked days (ex-PTO-011), the Reserved counter (ex-PTO-054) and the three questions above |

### Claude's notes for the build, not decisions
- **Rounding is a trap.** See question 1; it is the one most likely to produce a defect that looks like
  an arithmetic bug and is actually a display decision.
- **The four surfaces in Basic mode are the expensive part**, not the arithmetic. Three of them already
  exist and would have to start reading a different source of truth.
- **Chat 11 added a fourth surface** without meaning to: PTO-103's two per-year tallies also read the
  balance, so there are now five places a changed balance model has to reach.

### 2026-11-10 (chat 11) — the placeholder, and what it decides
Lief: *"Implement a placeholder section for the PTO Calculator and change its title to PTO inputs (or
similar)."* Carried by **PTO-101**. It settles two things that were open and costs nothing:
- **The panel exists and has a position** — the question STATE.md recorded as "its position is not yet
  decided". It sits directly after Your Schedule, because it defines the budget that everything
  downstream spends, and because PTO-056's left-pane sequence is now input-then-output throughout.
- **The name.** "PTO Inputs", replacing the working title.

The placeholder holds no controls. Deliberately: Basic mode cannot be drawn before the rounding and
as-of questions are answered, and a half-built control would invite exactly the mid-build answer those
questions should not get.

---

## PTO-096 — Filtering the PTO Maxxer suggestion ladder
**Planner · 0.3 · Done (v0.3.h) — absorbs PTO-010; its three rules retired by PTO-107, see the chat-12 entry below**

### 2026-11-10 (chat 10, session 2) — Lief grades every rung of a worked example

The ladder shipped in v0.3.f offers up to two cards per PTO cost — the best break reaching backward and
the best reaching forward — which is 10 to 12 cards for a single reminder. Lief walked **06/11/2027 with
Wed and Sun off** and judged each rung. His verdicts, and what shipped against them:

| cost | what shipped | Lief's judgement |
|---|---|---|
| 2 PTO | two options, both 3 days off | *"generally folks would strongly lean towards the 06/12 option because it makes it the long weekend… ideally only the second one is shown"* — and he could not formalise why |
| 3 PTO | 5 days off, and 4 days off | the 4 is *"strongly inferior and should be suppressed"* |
| 4 PTO | two options, both 6 days off | *"neither are powerful maximizers… both leave a dangling end"* — suppress both, but *"open to being convinced otherwise"* |
| 5 PTO | two options, both 8 days off | the backward one is stronger; the forward one *"leaves a dangled end"* |
| 6 PTO | two options | *"Neither of these are great options as they leave a dangled day"* — suppress both, and show instead the 7-PTO-day option yielding 12 days |

**Three rules, measured against that exact scenario.**

| rule | what it does |
|---|---|
| **1. Dominance** | drop an option another option matches or beats at equal or lower cost. Kills the 3-PTO inferior |
| **2. One per cost** | choose by **fewest dangling ends**, then by whether the run **ends** on a day off, then by backward lean. A *dangle* is a lone workday between the run and another day off — one more PTO day would buy two more days. Picks the 06/12 option at 2 PTO, and the backward option at 5 |
| **3. Marginal gain** | drop a rung that buys **no more than one extra day off per extra PTO day**. Kills the 4-PTO and 6-PTO rungs |

**Measured result on his scenario** — from 12 cards to four:

| cost | days off | span |
|---|---|---|
| 2 | 3 | Jun 11 – 13 |
| 3 | 5 | Jun 9 – 13 |
| 5 | 8 | Jun 6 – 13 |
| 7 | 12 | Jun 9 – 20 |

That matches his judgement at every rung he was sure about, and **rule 2's "ends on a day off" tiebreak
produces his 2-PTO preference** — the one he said he could not write logic for. The articulable
principle is that a break running *into* a day off needs no return to work mid-break.

**Two caveats.**
1. **The gap limit must rise to 7**, not be removed. His 12-day option needs 7. Removing the limit
   entirely was measured and runs away: the ladder climbs to **25 PTO days for 39 days off**. The limit
   is what bounds the ladder, so it is a parameter, not an obstacle.
2. **The 6-PTO rung survives on its own merits** under rule 3 — 8 → 10 days off for one more PTO day is
   the *best* marginal step in the ladder, so the rule he implied does not suppress it. Either the rule
   is wrong or that rung is better than it looked. Flagged for his decision.

### 2026-11-10 (chat 10, session 2) — Lief's ruling, and what shipped
> "Implement them: the gap goes to 7. The 6 PTO rung should be suppressed because of the dangling day
> rule."

**He chose the dangle rule over the marginal-gain rule**, which is the better of the two and resolves
the caveat above. Marginal gain would have *kept* the 6-PTO rung, because 8 → 10 days off for one more
PTO day is the best marginal step in that ladder; the dangle rule drops it, because its run leaves a
lone workday before another day off. **The three rules as built:**

1. **One per cost**, chosen by **fewest dangles** → then by a run that **ends** on a day off → then by
   **backward lean**.
2. **Dominance** — drop a rung another rung matches or beats at equal or lower cost.
3. **Dangle** — drop a surviving rung whose option still dangles, **except the cheapest rung and the
   largest break**, which are always kept so the ladder cannot collapse to nothing and both the entry
   option and the maximum stay visible.

That exception is what keeps his 2-PTO preference: it dangles once, like the 4-PTO and 6-PTO rungs he
wanted gone, but it is the cheapest rung and therefore protected. Without it, a dangle rule applied
uniformly would have removed the very option he asked to keep.

**`S.maxGap` is 7.** It has now been raised twice in one session, from the table's 5 to 6 and then to 7.
Both changes are page-code overrides of `settings.tsv`, logged for 0.7.

**Verified on his own scenario** (06/11/2027, Wed and Sun off) — twelve cards to four, matching his
judgement at every rung:

| PTO | days off | span |
|---|---|---|
| 2 | 3 | Jun 11 – 13 |
| 3 | 5 | Jun 9 – 13 |
| 5 | 8 | Jun 6 – 13 |
| 7 | 12 | Jun 9 – 20 |

**One thing worth knowing: the card count is data-driven, not fixed.** The same Wed/Sun schedule around
11 April yields six or seven cards, because on those dates each rung's best option is genuinely
dangle-free. The rules suppress near misses; they do not cap the list.

**This row now absorbs PTO-010.** Lief: *"PTO-010 should be merged into PTO-096."* The bridges built
under PTO-010(a) are exactly what these rules govern, so the search and its filtering are one item.
PTO-010's parts (b) and (c) were already rejected as PTO-X07 and PTO-X08.

### 2026-11-10 (chat 11) — these rules were only ever wired to half the page
**Everything above applies to reminder-anchored groups only.** Holiday groups kept the 0.2 search and
none of the three rules, which is why Lief's chat-11 report reads as a new defect and is in fact the
same defect PTO-010(a) fixed once, on the other half of the panel. **PTO-104** makes this the only
search in the page. One consequence recorded in advance: the marginal-gain rule, rejected here in
favour of dangle, has to come back for holiday groups — a holiday's off-block is **free**, so an option
must be judged on what it buys *beyond* the free baseline, and a total ratio cannot see that.


### 2026-11-10 (chat 12) — these three rules are retired, and why that is not a loss
PTO-107 replaced the cost ladder, and all three rules went with it. Recorded rather than deleted,
because the *reasoning* is what the replacement had to satisfy:

| rule | what replaced it |
|---|---|
| **One per cost** | there is no cost enumeration to collapse — each named move produces one span |
| **Dominance** | explicitly reversed: named moves are different answers, not competing prices, and dominance was the thing suppressing the before-option Lief asked for by name |
| **Dangle** | structural. Whole workday runs are bought, never a partial stub, so a near miss is never generated (invariant 17 now holds by construction) |

**Marginal gain, which Lief rejected here in favour of dangle, is the one that came back** — and the
measurement is what made it work. Against a fixed baseline it filters almost nothing. Measured **step
to step between kept cards**, with the cheapest and the largest always kept, it reproduces his
chat-10 judgement on 06/11/2027 *and* his chat-12 ruling on the same scenario.

**One thing did not survive and is worth stating:** the chat-10 ladder's 5-PTO card for 06/11 Wed+Sun
was Sun 6/6 – Sun 6/13, two runs backward. The named move at that price is Wed 6/9 – Wed 6/16, before
and after. Lief accepted the difference when he ruled on the card set.

---

## PTO-098 — Should PTO Maxxer lead with days off?
**UX · 0.3 · Done (v0.3.h)**

### 2026-11-10 (chat 10, session 2)

> "I think that the PTO Maxxer display should lead with the # of consecutive days off, and then the
> budget of PTO days to yield that result. This is different than what is displayed in the PTO Requests
> pane. I'm not sure if I like that mismatch, but my instinct tells me that is how folks would think
> about the process of conceptualizing what the value of the tool provides."

Today a suggestion leads with cost — `N PTO days: <dates>` — and reports the result on its detail line.
PTO-093 settled the same order for the PTO Requests break cards four versions earlier, deliberately.

**Claude's view, for Lief's decision.** The two panes answer different questions. PTO Maxxer is *"what
could I get?"*, where the prize should lead. PTO Requests is *"what have I spent?"*, where the cost
should lead. On that reading the mismatch is not an inconsistency, it is the two panes being about
different things — and Lief's instinct is right.

**The counter-argument** is PTO-004's one-noun-one-order discipline, which has held since chat 8 and is
why PTO-089 and PTO-093 were worth doing. Bending it needs to be a decision, not a drift — which is why
reversing PTO-093 four versions after shipping it should be explicit.

### 2026-11-10 (chat 10, session 2) — approved and built
> "PTO-098 is approved. Implement it."

A suggestion card now reads:

```
10 days off · Jun 9 – Jun 20
7 PTO days: Jun 10 – Jun 19
```

The days-off figure keeps the mono face and the streak colour it had on the old detail line, so the
prize is the first thing the eye lands on; the cost follows with the days to request. **PTO-093's break
card is unchanged and still leads with cost.** The mismatch is deliberate and is now recorded in both
sections, so a future reader does not "fix" one to match the other: **PTO Maxxer answers *what could I
get?*, PTO Requests answers *what have I spent?*** — and the dates on a Maxxer card are a proposal
while the dates on a break card are a commitment.

---

## PTO-100 — Swap Personal Reminders and PTO Maxxer
**UX · 0.3 · chat 11**

### 2026-11-10 (chat 11) — Lief's instruction, and why the new order is the right one
> "Implement now: Swap the position of Personal Reminders and PTO Maxxer."

Left-pane order becomes: Your Schedule → **PTO Inputs** (PTO-101) → Employer Holidays → **Personal
Reminders → PTO Maxxer** → Show on calendar → Days in your selection.

**This is not only a preference; the old order was stale.** PTO-088 set Maxxer-before-Reminders in
chat 15, when reminders had nothing to do with suggestions. PTO-010(a) changed that in chat 10
(session 2): a reminder now **anchors its own suggestion group**, so Personal Reminders is an *input*
to PTO Maxxer and was sitting downstream of its own consumer. The new order is input-then-output the
whole way down the pane, which is also what PTO-056 wants from the sequence.

**Three records follow it:** PTO-088 (which set the old order), PTO-056 (which treats the order as the
guided sequence), and the Layout section of STATE.md.

---

## PTO-101 — The PTO Inputs placeholder panel
**Planner · 0.3 · chat 11**

### 2026-11-10 (chat 11)
> "Implement a placeholder section for the PTO Calculator and change its title to PTO inputs (or
> similar)."

A seventh left-pane panel, titled **PTO Inputs**, positioned directly after Your Schedule, holding no
controls. It reserves the slot and settles the name; **PTO-095** fills it at 0.4.

**Why it is worth building empty.** Three things were open and this closes two of them at no cost:
the panel's position (STATE.md: "its position is not yet decided"), and the working title Lief had
already said he did not like. What it deliberately does **not** settle is Basic mode's controls, which
cannot be drawn before PTO-095's rounding and as-of questions are answered.

**One risk, flagged.** An empty panel is a promise. PTO-074 leaves only Your Schedule open at load, so
a first-run user meets PTO Inputs collapsed and finds nothing inside on opening it — which reads as
broken rather than as forthcoming. The placeholder therefore carries a single muted line saying what
will live there, which is the minimum that makes an empty panel honest.

---

## PTO-102 — The days-off figure and dates inside a break card
**UX · 0.4 · Open — tracking only**

### 2026-11-10 (chat 11)
> "Add to 0.4: Consider removing or creating a more efficient display of the # of days off and dates
> inside the PTO requests blocks."

Nothing decided; no form proposed. Three things the row should carry forward:
- It is the **third visit to PTO-004 decision 3**, after PTO-093 inverted the order and dropped the
  tertiary PTO-dates line. The row should say which of the card's two remaining lines is in question —
  `N PTO days → M days off`, or the span — before a form is drawn.
- **PTO-093's reason for the arrow is load-bearing** and should not be lost by accident: "1 PTO day"
  beside "2 days off" read as a contradiction until the arrow made them causal.
- Filed beside **PTO-097** (reminder rows as blocks) on purpose. Both are "the blocks in this column
  should read as one kind of object", and settling them separately means two passes over the same cards.

---

## PTO-103 — Two tallies in PTO Maxxer, one per year
**UX · 0.3 · Done (v0.3.j)**

### 2026-11-10 (chat 11) — Lief's ruling, and what it fixes
> "Tally: Show two tallies: 2027 and 2028"

Replaces the single cross-year figure shipped in v0.3.f. The defect it fixes and why the chat-10 design
produced it are recorded under **PTO-058**: one scope in the panel (both years summed) against another
in the header (2027 only), which read as 19 against 9.

**What is new in the product, not just fixed.** 2028's balance has been displayed nowhere since chat 9,
when PTO-004 removed the right panel's year tally — tracked internally, used to gate the 2028 cards,
invisible. These two tallies are the first place it surfaces. That makes this a partial answer to the
"2028 header" third of **PTO-020** and a precedent for how a second year gets displayed; noted there.

**Also changed: always visible.** The chat-10 tally hid itself when nothing was selected, which is why
Lief saw no tally at load. Hiding it was wrong for a figure that reports a *balance* rather than a
*selection* — at load the balance is the full grant, which is worth stating. Per-year colour is
unchanged: green `N left`, red `N over`.

**Watch item.** Two tallies on one title line is more content than that line has carried. If it does
not fit at narrow widths the answer is a second line, not smaller type — UX invariant 8.


### 2026-11-10 (chat 12) — the boxes were right, the sizing was not
Lief: *"the boxes are fine, but the numerals in the boxes are crowded. The boxes need to be large
enough to handle 2 digits plus a negative symbol."*

The chat-11 build shrink-wrapped the box to its content, so `-2` sat against its own border. The box
is now **sized rather than fitted**: `min-width: 4.5ch`, `padding: 2px 8px`, 15px mono, tabular
figures — 41px for one or two digits, 45px for `-12` or `100`, and 87px for the pair at the default
320px column. `.pht` also wraps now, so the pair drops to a second line at a narrow column rather
than shrinking the type (invariant 8), which is the answer this row's watch item asked for.

**The markup is the masthead pattern, not a new one** — `.ty` label over `.tb` box, the same shape as
`.mh` over `.cell`. That is PTO-108 applied, and it took one round rather than three.

**Shipped v0.3.j.**

---

## PTO-104 — One holiday grouping engine
**Planner · 0.3 · Done (v0.3.j)**

### 2026-11-10 (chat 11) — Lief's report, and the diagnosis before any code
> "Using the same example (Wed/Sat off) New Years shows a 3 day option, but not a 7 day option - and
> MLK Day shows a 6 day option, but not a 7 day option. The same is true for President's Day and others
> when the holiday falls on a Monday. Using a Sat/Sun calendar, a 4 day MLK option is offered that
> extends to the Tuesday after MLK day. This is not an efficient option to offer."
>
> "PTO Maxxer function: There should be one holiday grouping engine."

**Two searches existed, and only one was ever fixed.** Reminder-anchored groups were rewritten in
v0.3.e to walk outward *across* days off and charge the gap in PTO days, then filtered by PTO-096's
three rules. Holiday groups kept the 0.2 search untouched: it looks only **inside one unbroken run of
workdays**, gates on `run ≤ 6 days` and `days off ÷ PTO days ≥ 2`, and takes up to four per holiday by
best ratio.

**That accounts for both halves of his report, and they are different faults.**

| symptom | cause |
|---|---|
| no 7-day option at New Year's or MLK under Wed/Sat off | the run containing the holiday is 2–4 workdays long, bounded by the Wednesday and the Saturday. A 7-day span is unreachable **at any bridge value** — the identical wall his 11 June example hit in chat 10 |
| a 4-day MLK option under Sat/Sun off that is not worth offering | the gate measures a **total** ratio, not a marginal one. Sat + Sun + MLK is 3 days off **free**; adding Tuesday makes 4 days off for 1 PTO day, which scores 4.0 on total ratio and passes easily, while the marginal gain is 1 extra day per PTO day — which is the definition of inefficient |

**The second fault is the more interesting one and it changes PTO-096.** Lief chose the dangle rule over
marginal gain for reminder groups, and that was right there: a reminder anchor is a *workday the user
intends to take*, so there is no free baseline to measure against. A holiday's off-block **is** free.
An option must therefore be judged on what it buys beyond that baseline, which marginal gain measures
and a total ratio cannot see. **So the unified engine needs both rules, with marginal gain scoped to
the free off-block rather than to zero.**

**Scope warning, recorded before building.** This changes the card set on **every** holiday group, not
only the ones Lief named — there are 36 holiday rows across two years. Measured before/after card sets
go to Lief before the publish, per the working style.


### 2026-11-10 (chat 12) — shipped, and not as a unified cost ladder
**Chat 11's working tree did not survive the session**, so none of what it built was published. The
live page was still v0.3.i. This row was therefore rebuilt rather than published — and rebuilt on
**PTO-107's named-move model**, which Lief approved in the same instruction that settled the 06/11
card set. The unified *ladder* described above never shipped; the unified *engine* did.

**What shipped:**
- **One search for every anchor.** Holiday off-blocks, reminders on a day off, and reminders turned
  into PTO days all go through the same generator.
- **Holiday groups are keyed by off-block, not by holiday**, so two checked holidays in one block
  (Good Friday with Easter, Thanksgiving with the day after under All) are one group with a joined
  label rather than two groups offering the same cards.
- **Lead-out holidays anchor groups again.**
- **Ends-on-a-day-off is structural, not a filter.** A span is built from whole workday runs and
  always terminates on a run of days off, so the condition cannot be violated by construction.
- **Marginal gain is the only ranking rule left**, measured step to step between kept cards. The
  dangle rule, the dominance rule, one-per-cost and the ratio gate are all gone with the ladder they
  were invented to prune.

**Measured, Federal package, both years:** Sat/Sun 22 groups and 63 cards, 2–4 per group, against 78
under the 0.2 engine; best span 10 → 11 days off on Sat/Sun and 6 → 12 on Wed/Sat. Both of Lief's
chat-11 symptoms are gone: Wed/Sat New Year's offers 6 and 9 days off where it offered 3 alone, and
Sat/Sun MLK offers the Friday before rather than the Tuesday after.

**The marginal-gain note above is now the whole rule**, not a holiday-only addition — see PTO-107.

---

## Page-code data debt — now six exceptions
**2026-11-10 (chat 10, session 2; reviewed chat 11)**

The project rule is that all data lives in `build/source/*`. Six exceptions now sit in
`build/page/script.js`, every one of them added because a table could not be rebuilt in a
page-code-only session, and every one individually defensible:

| # | what | row | added |
|---|---|---|---|
| 1 | `DROP_TAIL` — occasion names that lose their trailing word | PTO-066 | chat 11 (first numbering) |
| 2 | `BANK_ICON` — holiday-to-icon map | PTO-085 | chat 15 (first numbering) |
| 3 | `EXTRA_DEF` — five computed employer holidays | PTO-053 | chat 10 (s2) |
| 4 | `PKGS` — the four package day-sets | PTO-053 | chat 10 (s2) |
| 5 | the bridge override — `settings.tsv` says 5, page code uses **7** | PTO-096 | chat 10 (s2) |
| 6 | the dangle and ladder thresholds | PTO-096 | chat 10 (s2) |

**Chat 17 recorded "two is a pattern worth watching" and said a third should be resisted. Four more
were added in one session.** They were not resisted because the alternative was to stall 0.3 behind a
150–250k-token table fetch, which is the trade the artifact-lift route exists to make. But the ratchet
only turns one way, and the 0.7 build is now carrying eight items rather than four.

**Chat 11 added a seventh candidate and declined it.** PTO-104's marginal-gain threshold would have
been a new tuned constant in page code; it is expressed in terms of the existing dangle and ladder
thresholds (#6) instead, so the count stays at six. Invariant 11 held once.

**The 0.7 bucket:** PTO-006, PTO-017, PTO-018, PTO-067, PTO-090, PTO-099, plus these six migrations
across four rows. That is the session where Claude Code earns its keep.

---

## 0.3 — reconciled down to one row, then reopened to six
**2026-11-10 (chat 10, session 2; amended chat 11)**

Eight publishes, v0.3.a to v0.3.h, on one build-tree fetch. Lief then reconciled the backlog:

| | rows |
|---|---|
| **Done and closed** | PTO-024 · PTO-053 · PTO-058 · PTO-091 · PTO-093 · PTO-096 · PTO-098 |
| **Merged and closed** | PTO-010 → PTO-096 · PTO-011 → PTO-057 · PTO-054 → PTO-057 |
| **Rejected and closed** | PTO-094 · PTO-X07 · PTO-X08 |
| **Moved to 0.4** | PTO-095 · PTO-057 |
| **Moved to 0.8** | PTO-082 |

**PTO-094 was closed as a ghost**, at Lief's reading and Claude's agreement — neither could reproduce
it, and `PTO` is a `Set`, so a duplicated day is not reachable in state. If it recurs it needs a new row
with the exact click sequence, because the state is in memory only and cannot be recovered after a
reload.

**One call Claude made that Lief did not name.** PTO-024 was the only Done row left on an otherwise
forward-looking Backlog tab, and it was still filed at 0.9 although it shipped in 0.3. Its Version was
corrected and it moved with the rest. **Chat 11: Lief confirmed — "The PTO-024 move is correct."**

**What the session says about method.** Three times Lief reported a defect and the measured cause was
not the one either of us expected — the bridge value was irrelevant to his missing suggestions, the
"exempt" reminder cards were not exempt (the pill was), and the lost backward reach was a tie-break
rather than a search limit. Measuring before implementing the stated fix was faster in all three. That
is now UX invariant 14.

### Chat 11 — 0.3 reopens to six rows
Two reported defects and four instructions, all of which are 0.3 work:

| row | what |
|---|---|
| PTO-009 | save this scenario — the one row 0.3 was reduced to |
| PTO-100 | swap Personal Reminders and PTO Maxxer |
| PTO-101 | PTO Inputs placeholder panel; PTO-095 retitled |
| PTO-103 | two PTO Maxxer tallies, one per year |
| PTO-104 | one holiday grouping engine |
| PTO-105 | right-pane panel titles left justified |

**Rulings that produced no row**, recorded where they belong rather than as work: the Observed-row
explanation stays absent and the row labels carry it (PTO-087); `var(--warn)`'s double meaning stays
until the 0.7 colour pass (PTO-019); Claude Code stays at 0.7, PTO-009 accepted as a minor risk.

**Chat numbering, for the record.** Lief: *"I meant 0.7 — my own context rot."* The Claude Code
decision is tied to **version 0.7**, not to a chat number. This is the second numbering correction in
two sessions and the reason both files now carry the correction notice at the top.

---

## PTO-107 — Generate named moves instead of filtering a cost ladder
**Planner · 0.3 · Done (v0.3.j) — moved 0.4 → 0.3 on Lief's chat-12 ruling**

### 2026-11-10 (chat 11) — Lief names the real problem

> "Without reviewing every other config, I'm certain there will be more variants that aren't
> on-target and I feel like we're adopting rules one scenario at a time. Perhaps that is the only way
> to navigate through it. I feel like there is a faster way than me issuing instructions, work being
> performed, presenting and finding that it isn't quite right or that the new rules broke something
> else. Propose ideas."

**The diagnosis.** The engine enumerates every PTO cost from 1 to the gap limit and filters the result
with heuristics — one per cost, dominance, dangle, marginal gain. Lief does not think in costs. Every
expectation he has ever stated reads as a small set of **named moves**: the day itself, the days
before, the days after, add a day, the longest break. Each correction so far has been a heuristic bent
to approximate a named move, which is exactly why fixing one scenario keeps surprising another.

**His three chat-11 rules are the evidence.** (a) and (b) turned out to be a single rule the code
already contained — *every option must end on a day off*, PTO-096's second tie-break — and promoting it
to a hard filter satisfied both with no new logic. (c) could not be satisfied by any rule, because what
he described was not a filter but a list of three named answers.

### The specification, as prototyped and verified

**One idea underneath it: a span always ends on a run of days off, and you buy whole runs of workdays.**
Partial stubs are never generated, so the dangle rule, the dominance rule and the ratio gate all
disappear.

| move | what it takes |
|---|---|
| **Add a day** | the last workday before the anchor's own block (free anchors only) |
| **This day** | the anchor plus the rest of its own workday run, going forward (workday anchors only) |
| **The days before** | the whole workday run before the block |
| **The days after** | the whole workday run after it |
| **Before and after** | both |
| **The longest break** | the largest combination inside the gap limit |

- A **free anchor** is a holiday block, or a reminder landing on a day off. A **workday anchor** is a
  reminder the user has turned into a PTO day; its first card has to complete its own run forward,
  because the span must reach a day off.
- Anything costing more than the gap limit is dropped. The two extras — *Add a day* and *The longest
  break* — are dropped when a named move already covers them.
- **The four named moves are never dropped for being dominated.** They are different answers, not
  competing prices. This is the specific thing that was suppressing the before-option in case (c):
  "the days after" cost the same and bought one more day, so dominance removed "the days before",
  which is one of the three cards Lief asked for by name.

### Verified against every settled case

```
Sat/Sun, reminder Fri 6/11 as PTO        <- Lief specified 3 / 9 / 10
   3 days off for 1 PTO   Fri 6/11 - Sun 6/13   This day
   9 days off for 5 PTO   Sat 6/5  - Sun 6/13   The days before
  10 days off for 5 PTO   Fri 6/11 - Sun 6/20   The days after

Sat/Sun, MLK 2027 (Monday holiday)
   4 days off for 1 PTO   Fri 1/15 - Mon 1/18   Add a day
   9 days off for 4 PTO   Sat 1/16 - Sun 1/24   The days after
  10 days off for 5 PTO   Sat 1/9  - Mon 1/18   The days before

Sat/Sun, New Year's 2027 (Friday holiday)
  10 days off for 5 PTO   Fri 1/1  - Sun 1/10   The days after
```

One measurement corrected Lief's own arithmetic in case (c): he expected the forward option to cost
6 PTO days, and it costs 5, because **Juneteenth 2027 falls on a Saturday and Federal observes it on
Friday 18 June** — one of the five following weekdays is already free.

### The one open decision
**It changes the ladder Lief approved in chat 10.** For 06/11/2027 on Wed+Sun the approved set was
2/3, 3/5, 5/8, 7/12. Named moves give:

```
   3 days off for 2 PTO   Fri 6/11 - Sun 6/13   This day
   5 days off for 3 PTO   Wed 6/9  - Sun 6/13   The days before
   6 days off for 4 PTO   Fri 6/11 - Wed 6/16   The days after       <- new card
   8 days off for 5 PTO   Wed 6/9  - Wed 6/16   Before and after     <- was Sun 6/6 - Sun 6/13
  12 days off for 7 PTO   Wed 6/9  - Sun 6/20   The longest break
```

**A cost ladder picks the best span at each price; named moves pick one span per question. Both cannot
hold.** That is the ruling required before this is built.

### The process half of the same proposal
A graded scenario table. Claude generates every distinct anchor **shape** — Monday holiday, Friday
holiday, mid-week holiday, two holidays in one block, reminder on a workday, reminder on a day off —
against each schedule shape, as a worksheet. Perhaps forty rows, because shapes repeat. Lief marks
keep / drop / missing **once**. The generator is fitted to reproduce the sheet, and the sheet then runs
as a regression on every later change, so a new rule cannot silently break a settled case. That turns a
sequence of build-review round trips into one grading pass plus mechanical iteration. **The cost is
real and is his: one grading pass, perhaps twenty minutes.**


### 2026-11-10 (chat 12) — Lief rules, and the reading taken before building
> "1. The 06/11 use case *without* the 6 days off is correct. Only 3, 5, 8, and 12 day cards should
> be shown. 2. Build it."

**The reading taken, stated before any code:** his ruling names a *card set*; the rule that produces
it had to be inferred. Suppressing the 6 is a **marginal-gain** rule — a move must buy **more than
one extra day off per extra PTO day**, measured step to step against the last card kept at a lower
cost, with the cheapest move and the largest break always kept. On 06/11 Wed+Sun that drops the
4-PTO / 6-days-off card (5 → 6 days off for one more PTO day) and keeps 3, 5, 8, 12 exactly.

**Two refinements the build needed, neither of them in the chat-11 spec:**
1. **The two extras are dropped when a named move costs no more and buys strictly more.** Without
   this, Thanksgiving on Sat/Sun offered *Add a day* at 1 PTO for 2 days off beside *The days after*
   at 1 PTO for 4 — a strictly worse card at the same price. The four named moves are still never
   dropped for being dominated; only the extras are.
2. **The largest break is kept even where marginal gain would drop it.** Sat/Sun MLK keeps 5 PTO →
   10 days off against 4 PTO → 9, because the maximum must stay visible.

**Verified against every settled case**, in a Node harness over a hand-built 2027 calendar:

```
Wed+Sun, reminder Fri 6/11 as PTO    3 (This day) / 5 (before) / 8 (before and after) / 12 (longest)
Sat/Sun, reminder Fri 6/11 as PTO    3 / 9 (before) / 10 (after)
Sat/Sun, MLK 2027                    4 (Add a day, the Friday before) / 9 / 10 - no Tuesday after
Sat/Sun, New Year's 2027             10, one card
Wed/Sat, New Year's 2027             6 / 9 - the 0.2 engine gave 3 alone
```

**Moved 0.4 → 0.3 and shipped as v0.3.j**, with PTO-104, whose model it replaces.

**Still a proposal, not built: the process half** — the graded scenario table. Chat 12 built the Node
harness that would run it, so the remaining cost is one grading pass, and it is Lief's.

---

## PTO-108 — A pattern inventory, checked before drawing anything new
**UX · 0.5 · Open**

### 2026-11-10 (chat 11)
> "Separately Claude proposes very unusual UX (e.g., the 2027/2028 labels). I spend a fair amount of
> time tuning stuff like this. How can that be improved?"

**The page already contained the answer to that exact question.** The masthead balance row is a label
**above** a bordered box (`.mh` over `.cell`). The tally was drawn as a label **inside** the box.
Nothing in this project records the vocabulary the page already uses, so each new element is invented
rather than assembled — and an invented element is unfamiliar by construction.

**The row:** one page listing the existing patterns and where each is used — label-over-box (masthead
balance), segmented control (Employer Holidays packages), three-state pill (Recurring), two-state pill
(PTO), card-as-button (PTO Maxxer), card with an inline rename (break cards), muted subhead under a
panel title, swatch-plus-row (reminder list, Days in your selection), year heading with a rule above
it. A new element either reuses one of these, or the reason it cannot is stated.

**Three contributing habits, named so they are not repeated.** One finished rendering was presented
instead of options, so Lief's only move was to react. "Labels on top" had two readings and one was
taken silently. And the change was measured rather than looked at — both the wrapped panel title and
the label placement were obvious in a screenshot and invisible in the numbers.

**In force from chat 11, costing nothing:** render two or three variants in one image for any new
visual element; state the reading taken when an instruction has more than one; screenshot every visual
change before presenting it. Recorded as UX invariants 20 and 21.

---

## PTO-106 — No scroll inside a scroll
**UX · 0.5 · Open — confirmed chat 11 for all three panels**

> "Review UX of PTO Maxxer to determine if it is possible to avoid a scroll in scroll implementation."
> · "Confirmed: All three panels will be evaluated for deploying a different UX than currently exists."

**Three panels do this, not one:** PTO Maxxer (`.sugs`, max-height 520px), Employer Holidays (`#legal`,
460px) and Days in your selection (`.sel-list`, 480px). Each scrolls inside the left column, which
above 901px scrolls on its own — so a wheel over one of them scrolls the inner list until it bottoms
out and then the column.

**Why the caps exist, before anyone removes them.** Uncapped, PTO Maxxer runs to 60–100 cards across
23 groups at the Federal package, and Days in your selection can hold 10,015 rows. An uncapped panel
pushes everything below it off the screen.

**Three options, none costed:** drop the caps and let the column be the only scroller, accepting a very
long page; cap by **content** rather than pixels — show the first N and add a "show the rest" control,
which is what Days in your selection already does at 300 rows; or allow only one panel open at a time,
which bounds the column without any inner scroller at all. **Decide it once and apply it to all three.**

---

## PTO-109 — A reminder PTO cascade stopped firing when group keys changed
**Planner · 0.3 · Done (v0.3.j)**

### 2026-11-10 (chat 12) — found while rebuilding, not reported

**What the rule is.** PTO-091 items 3 and 4, both Lief's: deleting a reminder, or switching its PTO
pill off, takes its PTO days **and any bridge picked from its own PTO Maxxer group** with them.
*"If I delete the Reminder, the PTO request remains in tact. I don't think it should do that."*

**What was happening.** The cascade read `SUGPICK.get("p:" + p.id)`. **v0.3.e had changed group keys
to per occurrence** — `"p:<id>:<day>"`, so that a recurring reminder has one group per year — and the
consumer was not updated. The lookup never matched, so the bridge days were silently left behind.
Dead from v0.3.e to v0.3.i, four published versions.

**Why nobody saw it.** It only shows when a bridge is picked from a reminder's own group *and* the
reminder is then removed. Nothing failed loudly; the balance was simply wrong afterwards.

**The fix.** The cascade now scans every key with the prefix `"p:<id>:"`, which also handles the
recurring case correctly — all of that reminder's groups go, not one.

**Verified headless:** pick a holiday bridge, add a reminder, turn its PTO pill on, delete the
reminder, and the balance returns to exactly what it was before.

**Why it has its own row.** The chat-6 rule — every change is on the worksheet — and because the
cause is worth keeping: *a key format changed in one place and its consumer was not updated.* That is
invariant 19 in miniature, and the same shape as PTO-104 itself.

---

## PTO-110 — A two-week break option
**Planner · 0.3 · Done (v0.3.k)**

### 2026-11-10 (chat 13) — Lief asks for it, with two worked examples

> "Offer a ~2 week break option. Example 1: Assuming a Wed/Sun day off schedule, and MLK Holiday, the
> incremental option would include PTO for the days 01/11->01/12 - taking 9 PTO days and yielding 15
> days off. Example: Assuming a Sat/Sun day off schedule, and MLK Holiday, the incremental option
> would include PTO for the days 01/19->01/22 - also taking 9 PTO days and yielding 16 days off."

**The reading taken, stated before any code.** Both examples cost **9 PTO days**, and the engine
capped a single suggestion at **7** — `S.maxGap`, page-code data debt #6. So neither example was a
missing *idea*; both were being generated and then discarded. Measured in the Node harness against a
hand-built Jan 2027 before anything was changed.

**They are two different faults, and that matters.**

| example | what was wrong |
|---|---|
| **Sat/Sun MLK** (16 days off, 9 PTO, Jan 9-24) | a **defect**. The card is `Before and after`, one of the four named moves the model says are *never* dropped. It was generated at 9 PTO and thrown away by the cost ceiling. The ceiling was a cost-ladder leftover that PTO-107 should have removed with the rest |
| **Wed/Sun MLK** (15 days off, 9 PTO, Jan 10-24) | a **missing move**. 15 days off needs 9 PTO across four separate workday runs, which only a combination search can assemble, and that search was bounded by PTO cost |

**What shipped.**
1. **The PTO-cost ceiling is gone from the move filter.** Named moves are bounded by the runs that
   exist, which is what "never dropped" has to mean. This alone delivers Example 2 exactly.
2. **A sixth move, `About two weeks`**, bounded by **span** rather than cost: `S.maxSpan = 16`, which
   is two weeks plus the off-block a span must end on. It keeps `The longest break` beside it rather
   than replacing it, so no existing card is removed by the new move.
3. **It grows evenly either side of the anchor.** Maximising raw span alone drifts one-sided — on
   Wed/Sun MLK it returned Jan 17-31, a fortnight that never touches the holiday it is anchored to.
   Requiring `|before runs - after runs| <= 1` returns Lief's Jan 10-24 exactly. **The even-growth
   test is skipped where one side has no runs at all**, or New Year's starves: the first attempt at
   this lost the recorded Wed/Sat New Year 9-day card, which is why the rule carries that exception.
4. **Ties are now deduplicated.** The dominance test went from `>` to `>=`, so an extra that merely
   matches a named move on both cost and days off is dropped. Without it a Sat/Sun/Wed schedule drew
   two cards both reading "16 days off". Duplicate-label groups fall from 18 to 10 across six
   schedules tested.

**Verified in the Node harness over a hand-built 2027 calendar**, every settled case re-run:

```
Wed/Sun MLK     4 / 8 / 12 / 15   <- Example 1, PTO Jan 11,12,14,15,16,19,21,22,23
Sat/Sun MLK     4 / 9 / 16        <- Example 2, PTO Jan 11-15 + Jan 19-22
Wed/Sun 06/11   3 / 5 / 8 / 12 / 15   <- the chat-12 ruling set intact, plus the two-week card
Sat/Sun 06/11   3 / 9 / 10 / 16
Wed/Sat NY      6 / 9 / 16        <- both recorded cards kept
Sat/Sun NY      10, one card      <- unchanged
```

**The one regression — REVERSED LATER THE SAME SESSION, see the v0.3.l entry below.** On **Sat/Sun** (10 of 11 groups) and on a
one-day-off week (7 of 11), the middle card — `The days before`, the full week before the holiday,
5 PTO for 10 days off — **disappears**. It was never kept on merit: at +1 day off per +1 PTO day it
fails marginal gain, and it survived only under *the largest break is always kept*. Once a 16-day
card exists it is no longer the largest, and Lief's own rule removes it. Two attempts were made to
protect it; both failed for the same reason, because on Sat/Sun the 16-day card arrives as a **named**
move, so no exemption reaches it. Keeping it would mean exempting named moves from marginal gain,
which would also resurrect the 6-day 06/11 card Lief struck in chat 12. **The rule cannot have it
both ways, and the chat-12 ruling is the one on the record.** Offered for reversal.

**Card counts, Federal package, 2027 only:** Sat/Sun 11 groups / 31 cards, unchanged — one card in,
one out. Wed/Sat 38 -> 43. Wed/Sun and Wed/Sat are purely additive.

**Invariant 11 was broken here, deliberately.** `S.maxSpan` is a **seventh** page-code data exception.
Chats 11 and 12 each declined one; this one is a tuned number with no structural expression -- "about
two weeks" is a human unit, not a consequence of the calendar. It sits beside `maxGap` and migrates
with it at 0.7. Recorded as a cost, not argued away.

**Verified in the browser after Lief signed the pane in:** the page loads and renders at v0.3.l with
no error screen. The card-level visual check is still outstanding — the browser pane is too small to
read the PTO Maxxer list without several round trips. Invariant 20 is **partly** met.


### 2026-11-10 (chat 13, v0.3.l) — marginal gain is gone; the dangle rule is back

> "The engine should produce a card for the week before for the Sat/Sun option. I can't find a reason
> that logic can't be built for this scenario that also excludes the other scenario. The words
> 'marginal gain' make it seem as though the effort to identify the options has been algebraic instead
> of algorithmic - rules/scenario based. This has been an issue for about three chats and needs to be
> permanently solved now."

**He is right about the cause, and the diagnosis is short.** The two cases are **algebraically
identical** — both are one extra day off per one extra PTO day — so no arithmetic rule can keep one
and drop the other. They are **structurally** different, and the rule that sees it is the **dangle
rule**, which is Lief's own chat-10 ruling. Chat 12 retired it on the claim that buying whole runs had
made it structural; that claim was wrong, and this is the third session the mistake has cost.

**A dangle is a lone workday between the span and the next day off.** One more PTO day would buy two
or more extra days, so the card reads as a near miss.

| case | unbought run beside the span | verdict |
|---|---|---|
| Sat/Sun MLK, the week before (5 PTO, 10 days off) | four workdays after it | **kept** |
| Wed/Sun 06/11, the 4-PTO card (6 days off) | exactly one workday before it | **dropped** |

Marginal gain is removed entirely. The cheapest move and the largest break are still always kept.

**Verified, Federal package, 2027, Node harness:**

```
Sat/Sun MLK       4 / 9 / 10 / 16      the week-before card is back
Wed/Sun MLK       4 / 8 / 12 / 15
Sat/Sun New Year  10, one card
Wed/Sat New Year  6 / 9 / 16
Sat/Sun 06/11     3 / 9 / 10 / 16
Sat/Sun totals    11 groups / 41 cards      Wed/Sat  11 groups / 43 cards
```

**The v0.3.k regression is reversed:** Sat/Sun groups keep their middle card and now carry four
distinct named cards each.

**One deviation from a recorded ruling, reported not hidden.** Wed/Sun 06/11 now gives 3 / 5 / 12 / 15
— the **8 drops too**, because its span dangles at Jun 17 beside the Juneteenth observed holiday on
Jun 18, the same shape as the 6 Lief struck in chat 12. No structural rule can keep that 8 and drop
that 6. The chat-10 ladder's 5-PTO card (Jun 6–13) was dangle-free, so an 8-day card at that price
does exist; offering it means re-admitting best-span-at-this-price, which chat 12 rejected.

---

## PTO-009 — Save this scenario
**Planner · 0.3 · Open — shape settled by Lief chat 13, not coded**

### 2026-11-10 (chat 13) — Lief settles the shape; no code written

**1. Three scenarios, not slots.** Three buttons. **Two modes only, and the same two for every
button:** pressing it stores the current scenario; pressing it again restores what it stored. Each
button carries a **default name and is renameable by the user, the same affordance as the break cards
in PTO Requests** (inline rename, PTO-004 decision 4). *"A fourth button might exist later to compare
the stored scenarios. I believe that is a future PTO action"* — not this row.

**One thing to settle before coding, flagged not solved.** Two modes describe three situations: empty,
stored, and just-restored. If press-1 stores and press-2 restores, press-3 is ambiguous — store again
(overwriting what the user may have just restored) or restore again. Lief's point 4 bears on exactly
this: *"A confirmation might be useful to avoid accidentally overwriting work."* So a confirm on the
overwrite path is sanctioned; what is not yet decided is whether the button ever returns to store mode
on its own, or whether overwriting is always an explicit confirmed act.

**2. Payload — agreed as characterized.** *"Substance, not form."* So: PTO days per year, weekly
schedule, employer holiday package, individually ticked holiday rows where the package is custom,
selected PTO days, break names including user renames, reminders with their Recurring mode and PTO
flags, `SUGPICK`, and the theme. **Excluded: column widths and which panels are open** — form, and
restoring a 520px column onto a phone is a defect rather than a restoration.

**3. The privacy note is a footer disclaimer, not an interruption.** Lief: *"A disclaimer can be made
at the bottom of the screen. This website is entirely free (coffee donations only). They are free to
use it or not. It is not collecting data, but there is no obligation to interrupt UX for that
purpose."* So no dialog, no banner, no consent step — one line at the foot of the page. This is the
seed of **PTO-025**'s footer sections, and it settles that the "Nothing persists" hard rule becomes
**"nothing leaves the browser"** rather than acquiring an exception.

**4. Restore is driven by the same button.** No auto-restore on load, and no separate control. A
confirmation guards against losing current work — see the flag under 1.

**5. The year window: 2027 and 2028 now; N+4 eventually.** Lief: *"The strategy is to ultimately
support N+4 future years to allow for long-range planning for future major events as some folks plan
big trips to the Olympics or for major astronomical events... I'm not sure that will ever get used,
but I like the idea of supporting it. All of that being said, let's just get 2027 and 2028 working and
deal with future years later."*

**What that settles for this row, and it is more than it looks.** The out-of-window question is
deferred, but the *direction* is not: the window is expected to grow, so the saved payload should
**carry the years it was saved for** rather than assume the current window. That is one field, it
costs nothing now, and without it a 2027/2028 save silently misreads under a later window. Recorded as
the one forward-looking constraint on the format. **The restore-what-fits behaviour itself is not
built and not decided.**

**Consequences recorded elsewhere:** PTO-061's standing concern (a cycling Recurring pill becomes
tedious at three or more years) becomes real at N+4, not hypothetical; PTO-020's calendar-horizon
decision at 0.8 is where the window actually grows.
