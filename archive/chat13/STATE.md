# STATE — PTO Planner

Last updated: 2026-11-10, **at the close of chat 13**. 0.3 is built and published through **v0.3.l**.
Eight of 0.3's nine rows are Done; **PTO-009 (save this scenario) is the only one left, and Lief has
now settled its shape** — see the decisions file. Maintained by
Claude; one file, no per-chat handoffs.

**CHAT 12 SHIPPED v0.3.j, and it had to rebuild work that chat 11 had already done.** Chat 11 ended
with three things built, verified and *not published*; its working tree did not survive the session,
so they were lost. Chat 12 rebuilt them from this file and the decisions file, which is exactly the
scenario those documents exist for, and it cost most of a session. **The lesson is now a rule: publish
before the session ends, or treat the work as not done.**

**CHAT NUMBERING.** Earlier revisions counted up to "chat 17". Lief: *"The last chat was 9. This chat
is 10."* The historic labels inside the sections below are left exactly as written, because every
cross-reference in the worksheet and the decisions file points at them; the chat-10 second session is
tagged **chat 10 (session 2)**, then **chat 11**, and this session **chat 12**. Do not renumber the
history. Lief's Claude Code instruction is tied to **version 0.7**, not to a chat number — *"I meant
0.7 — my own context rot."*

**Version notation.** The iteration within a version is a **letter**: `v0.3.a`, `v0.3.b` … Lief's
reason: a number gives only nine clean iterations, because `v0.2.10` reads too much like `v0.2.1`.
The 0.2 labels already published keep their numeric form (`v0.2.0` … `v0.2.i`).
**The next publish is `v0.3.m`.** Nothing in the page displays a version.

**The worksheet is an .xlsx, and the CSV is gone (Lief, chat 11).** *"The CSV file is not easily read
in the chat sessions. An XLS file is. Prepare it in that format from now on."* Then, once the mirror
was explained: *"Unless it is used for Claude's internal purposes, only publish the PTO planner backlog
in XLSX format and abandon the CSV format."*

**How that works, given that a claude.ai project cannot store a binary file.** The workbook itself
cannot live in the project, so the **source** lives there instead and the workbook is generated from it:

| in the project | `build/backlog/rows_backlog_a.py`, `rows_backlog_b.py`, `rows_closed_a.py`, `rows_closed_b.py`, `howto.py`, `build_backlog.py` |
|---|---|
| **delivered to Lief** | `pto-planner-backlog.xlsx`, rebuilt and sent whenever a row changes |
| **gone** | `claude/pto-planner-backlog.csv`, deleted chat 11 |

`python3 build_backlog.py` from that directory writes the workbook. It refuses to write if any field
is non-ASCII (Excel reads a UTF-8 file as Latin-1 and produces mojibake), if an ID is duplicated, or
if a Status or Category is outside the allowed set.

**⚠ DO NOT REGENERATE THE WORKBOOK FROM THE `.py` SOURCE. Lief, chat 13:** *"Stop trying to rebuild the
backlog worksheet with python. ~20 minutes over the past two chats have been lost to that approach.
Use the workbook that I uploaded at the beginning of the chat and update it with the changes made
since the start of this chat. That's it."*

**The procedure is now: Lief attaches the .xlsx, Claude edits that file in place with openpyxl and
sends it back.** The `build/backlog/*.py` files still exist but are no longer the working route; do not
fetch them. **Two standing rules for every workbook change:**
1. **Sort by version, current version first** (0.3, then 0.4, 0.5 … 3.0), ID order within a version.
2. **Notes are short.** One line plus a pointer to `pto-decisions.md`. Lief, chat 13: *"the backlog
   worksheet should be a set of one-line items with categorizations and brief explanations for
   tracking purposes only. The meat can live in an .md file with a cross reference."* The long Notes
   fields on the older rows are legacy and get shortened as each row is next touched.

## The four files, and the rule that keeps them coherent (settled chat 13)

| file | holds | written |
|---|---|---|
| **the workbook** | the index — one line per row: ID, category, version, status, item, pointer | whenever a row is added or changes status |
| **`claude/pto-decisions.md`** | the why — one section per row, dated entries, newest last | whenever a decision is made or reversed |
| **`claude/STATE.md`** | the operating sheet — build and publish procedure, artifact ids, invariants, next steps | at session close |
| **`build/page/PATCH-*.md`** | transient — only the edits the project's `script.js` is missing | only when a publish outruns the project copy; **delete once applied** |

**ONE FACT, ONE HOME.** Status lives only in the workbook. Reasoning lives only in the decisions file.
Current version, ids and procedure live only here. Behaviour lives in the code. **The moment a fact
exists in two files, one of them is already wrong** — that is exactly how PTO-107's worksheet note came
to say marginal gain was the surviving rule after v0.3.l had replaced it with the dangle rule.

**Two violations remain and are the agreed next cleanup:** this file's *Decisions (keep unless Lief
changes them)* section is a third copy of the decisions file, and the workbook's long Notes fields are
a second copy.

**PROPOSED, AWAITING LIEF'S GO-AHEAD — the split.** The root problem is that project docs here have no
diff and no patch: every edit is a full rewrite, so files grow (pruning costs the same as adding) and
updates get deferred to session close, which is how chats 11 and 12 lost work. The fix is not a better
format but **making each unit of record small enough that rewriting it is free**:
- one file per row, `claude/decisions/PTO-110.md`, 2–4 KB each — the filename is the cross-reference;
- workbook rows become one line plus a pointer;
- this file shrinks to one page: build, publish, ids, invariants, next steps.

Expected effect: `pto-decisions.md` 122 KB in one file becomes ~37 files averaging 3 KB, and orientation
drops from ~25k tokens to ~5k. **Lief has not yet authorised this.** Offered for now or at 0.3 close.

## OPENING PROCEDURE — run this, in this order

**This is the procedure that has now carried four sessions.** The cost of a session is almost entirely
its first few reads.

1. **Read `claude/STATE.md`, then the .xlsx Lief attaches.** That is the orientation. **Do not fetch
   `build/backlog/*.py`** — see the rule above. **Read `claude/pto-decisions.md` only when an item
   under discussion has a section there — it is ~122k and reading it speculatively costs a quarter of
   the session for nothing.** (Chat 12 did exactly that by mistake.)
2. **Decide whether a build is needed.** If the session is discussion or planning only, stop here.
3. **If building, fetch exactly two files and no others:** `build/page/template.html` and
   `build/page/script.js`, via `project_read`. They carry the **published** code.
   **Never `project_read` a file from `build/source/`.** `regional.json` alone is ~14k tokens and the
   full set is 150–250k.
4. **Edit those two files on disk, then publish the change to the artifact with
   `edit_version` string replacements. Do not fetch the data block at all.** See *Publishing* below.
   This replaces the chat 9–11 artifact-lift route and is strictly cheaper: the ~411 KB data block
   never enters the session, there is no split, no reassembly and no byte-compare to do.
5. **Verify before publishing**, with the two harnesses described under *Build*: a Node harness that
   runs the suggestion engine against a hand-built 2027 calendar, and a headless-Chrome smoke test of
   the whole page against a small synthetic data block. Neither needs the real data.
6. **Write the two page files back** with `project_write` + `local_path` — that costs no context, and
   it is what makes the published page recoverable next session.
7. **Keep going in the same session.** Batch every review round here. Before presenting any visual
   change, check it against the **UX invariants** below and screenshot it.

**The one stop condition:** if a `build/source/` table must change, none of this applies. That needs
the full fetch and a real `./build.sh`. **Eight items are waiting there at 0.7.**

## Publishing — the chat-12 route, and the one trap in it

```
mcp__claude-artifacts__edit_version(slug, base_version, label, edits=[{old_text, new_text}, ...])
```

- **The slug is the canonical UUID `f9b4d44b-479c-48c8-a86d-7fb37a307b26`**, not the short link id
  `XqRHkaFR2WitFYTwmHpVJ5` from the URL. `get_artifact` accepts either and returns the canonical one.
- `base_version` must be the live version id. Every call returns the new one; chain them.
- Each `old_text` must occur **exactly once** in the whole document, data block included. Code with
  punctuation is safe; a bare word is not.
- **If any edit in a call fails to match, nothing is published.** That is a safe failure mode: fix the
  string and resend. It also means you can send ten edits and get one atomic publish.
- **Keep edits small and split a long replacement into several.** The error names the failing index,
  which is the only way to find a transcription slip in a 90-line block. Chat 12 lost four rounds to
  one long edit before splitting it.
- **THE TRAP — a literal `·` in the source cannot be matched.** The page code writes the middot
  separator as the escape `·` inside template literals. Every attempt to put that sequence into
  an `old_text` failed, whatever the escaping; the backslash does not survive the call. **Work around
  it by splitting the edit either side of the escape** so the six characters never appear in an
  `old_text`. Two residue comment lines in `script.js` exist only because of this and are deliberate:
  one at the end of `computeSugs`'s reminder loop and one after the tally block in `renderSugs`, each
  ending in a trailing `·`. **They are harmless, they are in the project copy too, and they must
  stay in step.** Anything new should use the character directly rather than the escape.
- To read part of the published page without pulling the data block into context, use
  `read_file(slug, path: "index.html", offset, limit)` — the offsets are **lines**. The data block is
  only **2 lines**, but they are ~411 KB, so never read a range that includes them. The script starts at
  published line 572, and published line = local `script.js` line + 571 **for v0.3.j**; v0.3.k added 20
  lines inside `movesFor`, so anything below the engine is shifted. The `// >>> ENGINE` marker sits at
  published line 1030 in v0.3.k.

## READ THIS FIRST — the context problem and the route around it

### 1. The build tree cannot be fetched by a subagent
Subagents in this environment do **not** have the `Projects` tool and cannot retrieve it via ToolSearch;
the project docs are not mounted on disk either. Only the **main session** can call `project_read`, and
every call lands in the main chat's context. Confirmed independently three times.

### 2. The route is now page-code edits published in place
Lief sanctioned the page-code-only route in chat 10 — *"No sanctions required."* Chat 12 replaced its
mechanics: the published page is edited with `edit_version` rather than rebuilt from a lifted data
block. **The constraint is unchanged: the route is only valid while no data table has changed.** The
moment a table is edited, a real `./build.sh` is required and the full fetch problem returns.

### 3. What the route costs, and the debt it accumulates
**Watch the erosion.** Six exceptions to "all data lives in tables" now sit in page code; they are
listed under *Page-code data debt*. **Chat 11 declined a seventh and chat 12 declined an eighth** —
PTO-104's marginal-gain threshold is expressed in terms of the existing gap limit rather than as a new
tuned constant, and the named-move set is structure rather than data. Invariant 11 has held twice.

### 4. The durable fix is still on the table, and it is dated
**Lief, chat 11 — "Stay the course: Claude code will [be] implemented at 0.7 — PTO-009 is a minor
risk."** That settles it: the move happens at version 0.7, and PTO-009 is accepted as a risk rather
than a reason to move early.

**The forces in play, recorded because context-window relief is no longer the only one.**
1. **The data-debt ratchet is self-reinforcing.** Each exception can only be migrated by a real
   `./build.sh`, and each addition makes the 0.7 session larger.
2. **Defects that trace to a table are unfixable in-session.** PTO-099 and PTO-067 sit at 0.7 for that
   reason, not because they are low value. That quietly biases the work toward whatever is page code.
3. **There is no rollback point and no diff.** The artifact keeps a version list and nothing else.
   Recovery from a bad publish is re-reading and re-editing.
4. **Orientation costs ~25k tokens before any work**, and the documents keep growing because they are
   compensating for the absence of a repository. The documents are doing a repo's job.
5. **Subagents cannot reach project files**, so parallelism is available only for research.
6. **Chat 12 added a sixth: a session's work is lost if it is not published.** A repo would have held
   chat 11's engine; this file could only describe it.

**Standing recommendation, unchanged:** move `build/` to a real git repository and run the mechanical
half of this project in Claude Code at 0.7. **No worksheet row exists for this** — it is process and
tooling rather than a product feature, though PTO-044 (GitHub repo + license + rollover README) is its
deliverable half.

**What is on disk for the next chat: nothing.** A working tree does not survive the session.
**The project's `build/page/script.js` carries v0.3.j and is ONE VERSION BEHIND the artifact**, which
carries v0.3.k. Rather than re-emit a 64 KB file to close a 20-line gap, chat 13 recorded the exact
edits in **`build/page/PATCH-v0.3.k.md`**: fetch `script.js`, apply that patch, and the project copy is
current again. Do it in the next session that fetches the file anyway. Still missing from any session:
every file in `build/source/`.

## What it is
Interactive 2027–2028 calendar for planning PTO. Shows a selectable employer holiday schedule, ~10,000
observances in filterable categories, personal reminders, suggests bridge days, and builds a PTO request.

- **Live page (artifact, private):** https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5 — **now
  v0.3.l**, version id `1794367055-4bf5`. **Canonical slug for publishing:
  `f9b4d44b-479c-48c8-a86d-7fb37a307b26`.** (v0.3.k `1794360363-9fdd`; v0.3.j `1794355568-10a2`; v0.3.i `1794338942-35af`; v0.3.h `1794332348-b78c`;
  v0.3.g `1794329398-5c1e`; v0.3.f `1794323868-0cb6`; v0.3.e `1794321890-12dc`; v0.3.d `1794319908-51c4`;
  v0.3.c `1794281276-e5a5`; v0.3.b `1794274141-3761`; v0.3.a `1794252742-414a`; v0.2.i `1794246248-6359`;
  v.14 `1794083570-bef0`.) Declares the `downloads` capability; contract 0.2.96 — both carried forward
  unchanged on every publish. **Live subscription is not supported from a remote session**, so this
  session is never notified of a republish or a comment; the artifact must be re-read on demand.
- **Source + build:** `build/` in this project. The artifact HTML is generated, never hand-edited.
  `build/page/template.html` and `build/page/script.js` carry the **published** v0.3.j code.
- **Scope:** years in settings.tsv `years` (2027,2028). Dec 31, 2026 is a view-only lead-in day;
  Jan 1–6, 2029 finish the last week.
- **Page facts (v0.3.j, measured):** ~532 KB published; data block **411,370 chars on 2 lines, still
  byte-identical to v.14**; `script.js` is 880 lines / ~64 KB (was ~58 KB at v0.3.h — the engine
  rewrite is net +6 KB), `template.html` 571 lines. 10,015 events, 738 day cells, 24 month grids.
  36 rows in the holiday table (28 from `bank_holidays.tsv`, 8 computed). External requests: Google
  Fonts and jsPDF from cdnjs. No localStorage, no fetch.

## Hard rules from Lief
- **All data lives in tables** (`build/source/*.tsv|txt|json`). **Seven exceptions exist** — see
  *Page-code data debt*. Add or change data by editing a table wherever a build is affordable.
- **Nothing persists.** Every page load resets to the defaults. The theme choice (PTO-024) resets too,
  until PTO-009 lands.
- **Direction (chat 3):** pause adding features until the core PTO functions are finalized. Remove
  nothing already built unless Lief asks. **Get Lief's go-ahead before starting work.**
- **Calendar-display scope is a future feature (chat 5):** the month grids' observance layer is future
  work even though it is built; core PTO functions come first. *(That line is porous: PTO-004's break
  titles and PTO-010's reminder anchors both feed the planner from the observance layer.)*
- **STATE.md rewrites (chat 5):** when restructuring this file, diff every feature list against the
  previous version before saving — an early rewrite silently dropped six recorded items.
- **Narrative detail lives in the decisions file (chat 8):** `claude/pto-decisions.md`, one
  `## PTO-XXX` section per item under active iteration. The worksheet stays the index and the status
  of record; this file points there.
- **Every feature added, changed or deleted is recorded on the worksheet first** (chat 6), with every
  field filled in. No feature work starts from a note in chat or a line in this file.

## Layout (v0.3.j as published)
- **Header** (fixed on screens ≥901px): three-part grid — title "PTO Planner" · balance centered ·
  `#mast-tools` on the right, which holds the light/dark toggle (PTO-024) and is still the reserved
  slot for the time-period selector (PTO-020) and possibly Expand (PTO-082). Three claimants.
  Balance is one row of four boxes: **PTO days** (entry) · **Available** · Selected · Remaining, for
  2027 only. **Available still equals PTO days; PTO-095 is where it acquires a meaning, and PTO-095
  also moves the PTO-days entry out of the header into the PTO Inputs panel.** 2028's balance is
  surfaced in PTO-103's second tally, which is a partial answer to PTO-020's 2028-header third.
  ≤560px: short labels PTO / Avail / Used / Left.
- **Light/dark toggle (PTO-024, v0.3.a):** a sun/moon button in `#mast-tools` setting `data-theme` on
  `<html>`. **The icon shows the theme in force, not the action.** With no explicit choice the page
  follows the device, and a device change is picked up live. Resets on reload.
- **All panel titles are left justified, in both panes** (PTO-076, PTO-105). 18px in the left pane.
  Centred panel titles are gone from the page entirely.
- **Collapsed panels are vertically centred, 15px above and below the title.**
- **Panel titles never wrap** — `.pht > span { white-space: nowrap }` — and **`.pht` now wraps**, so
  the tally pair drops to a second line at a narrow column rather than shrinking the type.
- **No custom hover tooltips (PTO-087) — but native `title`/`aria-label` text remains on three
  controls**: the theme toggle, whose `title` is the only place stating what a click does; the
  per-reminder PTO pill, whose whole explanation and over-budget warning live there; and the disabled
  pill's reason. **PTO-023 owns this** — treat "no information may live only in a `title` attribute"
  as that pass's test. The Observed-row explanation is stated nowhere in the UI and **chat 11 ruled
  that it stays that way**: *"Rely on the row labels — no UI change — no disclaimer needed since every
  item is selectable."*
- **Your Schedule starts open; the others are collapsed (PTO-074).** Their contents still render at
  load, so opening one is instant. The one open panel is the first-run cue, which Lief has confirmed
  is the intended direction for PTO-056 — guidance through the left pane, never an overlay.
- **Panel headings carry no open/close mark at all (PTO-076).** The whole summary is the control and
  the pointer turns to a hand over it. `details`/`summary` still carries the semantics.
- **Scrollbar gutters are reserved** (`scrollbar-gutter: stable`) on the three columns, the `.center`
  wrapper and the two inner scrollers (PTO-001).
- **Columns scroll independently** on screens ≥901px. 901–1320px: left column + one scrolling centre
  column. ≤900px: single-page scroll.
- **Left pane order — seven panels** (PTO-088 as amended by PTO-100 and PTO-101):
  Your Schedule → **PTO Inputs** → Employer Holidays → **Personal Reminders → PTO Maxxer** → Show on
  calendar → Days in your selection. All are `<details class="panel">` + `<summary>`.
  **The swap is not only a preference:** PTO-010(a) made a reminder an *anchor* for suggestions, so
  Personal Reminders is an input to PTO Maxxer and was sitting downstream of its own consumer.
- **Centre:** legend + Expand + search in a toolbar pinned to the top of the column above 901px
  (PTO-071), on one row with a 1px bottom border; legend left justified, reading **Day off · PTO ·
  Federal holiday · Break · Reminders** (PTO-083). **The "Federal holiday" swatch is only sometimes
  accurate** — employer-only days take the same slate fill. Noted for PTO-084 at 0.8. Then 24 month
  grids, and a full-width "2028" line between Dec 2027 and Jan 2028.
- **Right:** **PTO Requests** (summary, break cards, Copy request, Print (PDF), Clear all) → **Day
  details**, a collapsible panel **open by default** (chat 10 session 2 — reversing PTO-004 decision 7).
- Adjustable column widths (240–520px left, 260–560px right); Expand calendar drawer — unchanged.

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
- **Break titles.** An occasion keeps its own name; only an explicit short list — Thanksgiving Day,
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
  Multi-year selections get one balance sentence per year. **Where the X comes from — the Available
  box rather than the grant — is settled with PTO-095.** PDF named `pto-request-<years>.pdf`.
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

## Page-code data debt — seven exceptions
The rule is that all data lives in `build/source/*`. Seven exceptions sit in `page/script.js`, each
added because a table could not be rebuilt in a page-code-only session:

| # | what | row | added |
|---|---|---|---|
| 1 | `DROP_TAIL` — occasion names that lose their trailing word | PTO-066 | chat 11 (first numbering) |
| 2 | `BANK_ICON` — holiday-to-icon map | PTO-085 | chat 15 (first numbering) |
| 3 | `EXTRA_DEF` — five computed employer holidays | PTO-053 | chat 10 (s2) |
| 4 | `PKGS` — the four package day-sets | PTO-053 | chat 10 (s2) |
| 5 | bridge override — `settings.tsv` says 5, page code uses 7 | PTO-096 | chat 10 (s2) |
| 6 | the gap limit's use as the suggestion cost ceiling | PTO-096 | chat 10 (s2) |
| 7 | `maxSpan` — the 16-day span ceiling on the two-week move | PTO-110 | chat 13 |

**Chat 17 said a third should be resisted; four more arrived in one session. Chat 11 declined a
seventh and chat 12 declined an eighth** — the named-move set is structure, not tuned data, and the
marginal-gain threshold is a plain `> 1`, not a constant. **Chat 13 then took the seventh**, with its
reason recorded rather than argued away: "about two weeks" is a human unit and has no structural
expression, so `maxSpan` is a tuned number like `maxGap` and sits beside it. All seven migrate at 0.7.

## Open items

### The backlog worksheet is authoritative
**The backlog is the single authoritative list of features** (chat 6). Its source is
`build/backlog/*.py` in the project and the deliverable is `pto-planner-backlog.xlsx`, rebuilt and
sent whenever a row changes. **The project's copy is well ahead of Lief's. Syncing is a replace, not
a merge.**

**Recording rule (Lief, chat 6): every feature added, changed or deleted is recorded on that worksheet
first, with every field filled in.** No feature work starts from a note in chat or a line in this file.

- **ID** — `PTO-001` upward, permanent. ID order does not imply priority; **Version** does.
- **Category** — UX · Planner · Calendar · Export · Release · Maintenance · Research.
- **Version** — 0.2 … 3.0. 1.0 is the public launch.
- **Status** — Open · In progress · Done · Rejected · Merged.
- **Closing a row — BATCH RULE (Lief, chat 17).** Closed rows stay on the Backlog tab until the version
  they belong to is finished, so the whole current effort stays visible in one place. When a version
  closes they all move in one pass. That is why PTO-057 sits on the Backlog tab marked Merged, and why
  the six 0.3 rows closed in chat 12 are marked Done there rather than moved.
- **As of chat 12: `rows_backlog_b.py` holds 25 rows — 17 Open, 7 Done, 1 Merged.** `rows_backlog_a.py`
  is unchanged. The Closed tab holds 52. **Confirm the totals when the workbook is next rebuilt.**
- **The worksheet stays plain ASCII.** Excel reads a UTF-8 file as Latin-1 and produced mojibake. Write
  `-` for a dash, `->` for an arrow, `~` for approximately, no smart quotes. The generator enforces
  this. **This applies to the worksheet only** — STATE.md and the decisions file are Markdown and keep
  their typography. One more trap: the row files are Python and some note strings are single-quoted,
  so **an apostrophe inside a single-quoted note ends the string**. Use a double-quoted string, or
  write "the Lief ruling" rather than "Lief's ruling".
- **Narrative detail:** `claude/pto-decisions.md`, ~100 KB, one `## PTO-XXX` section per item under
  active iteration. **Do not read it speculatively** — read the section you need.

### Where 0.3 stands
**v0.3.a–h in chat 10 (session 2); v0.3.i in chat 11; v0.3.j in chat 12.**

| version | what shipped |
|---|---|
| v0.3.a | PTO-091 (per-reminder PTO pill) · PTO-024 (light/dark toggle) · left-pane titles left justified · collapsed-panel vertical centring fixed · Day details open by default |
| v0.3.b | PTO-053 part 1 (Employer Holidays as a dropdown) · PTO-010(a) first attempt · "Employer holiday" vs "Federal holiday" in Day details |
| v0.3.c | PTO-053 part 2 — dropdown → segmented control, notes removed, Observed rows as peers, date order, Dec 24 duplicate resolved, package list cut to four |
| v0.3.d | PTO-093 (break card format) · "Break" capitalised · bridge → 6 · All ticks every row · Recurring keeps PTO · PTO pill moves the highlighted day · reminder deletion cascades · chosen card fills |
| v0.3.e | PTO-010(a) rewritten — walks across days off, cost ladder, per-occurrence group keys |
| v0.3.f | PTO-058 (over-allocation shown, nothing disabled) · group-swap accounting · panel tally · day-off reminders anchor groups |
| v0.3.g | tally wording `N over` · PTO pill before Recurring pill |
| v0.3.h | PTO-096 (the three ladder rules; gap → 7) · PTO-098 (cards lead with days off) |
| v0.3.i | PTO-100 (panel swap) · PTO-101 (PTO Inputs placeholder) · PTO-103 first form · PTO-105 (right-pane titles) |
| v0.3.j | PTO-104 + PTO-107 (one engine, named moves) · PTO-103 final (boxed tallies, sized) · PTO-109 (reminder cascade fixed) |
| v0.3.k | PTO-110 part 1 — a two-week break option: cost ceiling off the named moves, a span-bounded sixth move, tie dedup |
| **v0.3.l** | **PTO-110 part 2 — marginal gain removed, the DANGLE RULE restored. The Sat/Sun week-before card is back** |

**0.3's rows, as they stand at the close of chat 12:**

| row | what | state |
|---|---|---|
| PTO-009 | save this scenario | **the only row left**; shape to settle first |
| PTO-100 | swap Personal Reminders and PTO Maxxer | Done, v0.3.i |
| PTO-101 | PTO Inputs placeholder panel | Done, v0.3.i |
| PTO-103 | two PTO Maxxer tallies, one per year | Done, v0.3.j |
| PTO-104 | one holiday grouping engine | Done, v0.3.j |
| PTO-105 | right-pane panel titles left justified | Done, v0.3.i |
| PTO-107 | named moves instead of a cost ladder | Done, v0.3.j — **moved 0.4 → 0.3** |
| PTO-109 | reminder PTO cascade stopped firing | Done, v0.3.j — found and fixed in chat 12 |
| PTO-110 | a two-week break option; dangle rule restored | Done, v0.3.k + v0.3.l |

**Rulings that produced no row:** the Observed-row explanation stays absent and the row labels carry
it (PTO-087, PTO-053); `var(--warn)`'s double meaning stays until the 0.7 colour pass (PTO-019);
Claude Code stays at version 0.7, PTO-009 accepted as a minor risk; PTO-057/PTO-095 is form rather
than substance, with PTO-095 as the master.

**Still a proposal, not built: PTO-107's process half** — a graded scenario table. Claude generates
every distinct anchor **shape** (Monday holiday, Friday holiday, mid-week holiday, two holidays in one
block, reminder on a workday, reminder on a day off) against each schedule shape, as a worksheet; Lief
marks keep / drop / missing **once**; the generator is fitted to reproduce the sheet, and the sheet
then runs as a regression on every later change. **The cost is one grading pass, perhaps twenty
minutes, and it is his.** Chat 12 built the Node harness that would run it.

**0.4 is four rows.** **PTO-095, retitled *PTO Inputs panel*, is the master row for the balance
question** — PTO-057 is closed as Merged into it, having itself absorbed PTO-011 (pre-booked days and
company closures) and PTO-054 (the Reserved counter). **Three questions must be settled before PTO-095
is coded, and none of them mid-build:**
- **Where rounding happens.** If the panel rounds to whole days for display but Remaining subtracts
  whole days from a fractional balance, the two will disagree by up to a day at most points in the year.
- **What "Available" is as of.** An accrued balance is a function of *when*; the box currently asserts
  one number with no as-of date. "Today" and "end of year" differ by most of the entitlement in January.
- **PTO-008 assumption (b).** Whether the request text's X reads Available or the grant.

Also at 0.4: PTO-012 (work-schedule types), PTO-097 (Personal Reminder rows as blocks) and PTO-102
(break card content). **PTO-097 and PTO-102 are the same question about two sets of blocks** and should
settle in one pass — and PTO-100 has moved the two panels concerned next to each other.

**0.5 is three rows:** **PTO-106** (no scroll inside a scroll — confirmed by Lief as all three panels,
PTO Maxxer at 520px, Employer Holidays at 460px and Days in your selection at 480px), **PTO-108** (a
pattern inventory, checked before drawing anything new) and **PTO-019**, the colour pass.

### C. Recorded features and work, awaiting reprioritization
1. **Time-period selector + 2028 header + display-period PTO calculator** (one feature, three parts;
   version 0.8, PTO-020). Selector in `#mast-tools`. **The calendar-horizon decision is made here.**
   Two slots to reserve while the header is open: **(a)** store the balance in a divisible unit and
   display days — **PTO-095 makes this structural, not optional**; **(b)** reserve a slot for carryover.
   **PTO-095 also takes the PTO-days entry out of the header**, and PTO-101 has reserved the left-pane
   slot it moves into. **2028 is no longer invisible** — PTO-103's second tally is the first place it
   surfaces, so decide here whether the header duplicates it, replaces it, or leaves it in the panel.
2. **Pre-booked days / company closures** (PTO-011) — **now PTO-095's Advanced mode.**
3. **Save this scenario** (PTO-009, 0.3) — three browser slots; the only exception to nothing-persists;
   needs a one-line privacy note.
4. **Holidays by Country / State / Region** (PTO-037, 2.0) — held because non-US use is non-trivial.
   **PTO-053 has shipped most of the US side of the related PTO-086.**
5. **Work-schedule types** (PTO-012, 0.4) — compressed/flexible (9/80, 4×10), teachers, rotations.
   Likely 2–3 configurable patterns. Needs a design pass. **The named-move engine handles scattered
   days off natively**, which removes most of the suggestion-quality risk from this row and leaves it
   as a schedule-entry problem.
6. **Best uses year toggle** (PTO-013, 0.5).
7. **Strategy presets** (PTO-021, 0.8) — would filter or re-rank candidates. **After PTO-107 this row
   re-ranks one small named set rather than two differently-generated ladders**, which makes it
   cheaper than it was.
8. **Auto-plan button** (PTO-022, 0.8) — candidates stay the default.
9. **Efficiency display** (PTO-015, 0.6) — **partly pre-empted**; what is left is the explicit `×`
   multiplier and plan-level totals. **If it ever shows a multiplier it should show the marginal one**,
   or it will contradict what the suggester ranks by.
10. **Merged multi-holiday breaks** (PTO-016, 0.6) — mainly Christmas + New Year. **Partly pre-empted
    too:** holiday groups are now keyed by off-block, so two holidays in one block are already one
    group with a joined label.
11. **Past dates view-only** — **shipped**, v0.2.0.
12. **Personal dates: bridges / mention / reminders** (PTO-010) — **bridges shipped; the other two
    rejected.**
13. **Ideation proposals:** use-it-or-lose-it (2.0), event-aware breaks (2.0), accrual timeline (3.0),
    plan comparison (2.0). **Three of the four now have a home in PTO-095's Advanced mode.**
14. **Export:** .ics (PTO-041), share link (PTO-036), share image (PTO-047). **PTO-009 has to enumerate
    the plan payload in order to save it, so build the share link from that rather than deriving the
    list twice.**
15. **Additional languages** (PTO-049).
16. **Monthly scheduled check for updated dates** (PTO-042, 2.0). Candidates: projected sports dates;
    the IMO meteor calendar; announced dates for any newly-in-scope year. **The BLS per-holiday fact
    sheets are discontinued, so PTO-053's package evidence cannot be refreshed from the federal source
    and will go stale silently.** The horizon decision is made at 0.8 with PTO-020.
17. **Category review** by Lief (PTO-017, 0.7).
18. **Calendar-display features** (PTO-043) — local school tables, more month sources, per-holiday
    static pages as a search asset.
19. **Head metadata** (PTO-028) — `lang="en"`, meta description, Open Graph, canonical. Blocks indexing.

### S. Found by the chat 1–5 sweep, not previously recorded
- **S1 Hours-based PTO planner** (PTO-050, 3.0). Its cost turns on the 0.8 decision to store the
  balance in a divisible unit — **which PTO-095 now forces anyway**.
- **S2 Personal-date types and styling** (PTO-035, 2.0) — birthday / anniversary / remembrance / other.
  **The want-this-day-off clause was struck; PTO-091 shipped it.**
- **S3 Rework "Days in your selection"** (PTO-006, 0.7) — evaluation delivered; five proposals recorded.
- **S5 Regional holidays beyond US and Canada** (PTO-046, 2.0).
- **S6 Density / heat shading** (PTO-014, 0.5).
- **S8 Open colour questions** (PTO-019, 0.7) — **plus the `--warn` collision, ruled to wait here.**
- **S10 Share image of the plan** (PTO-047, 2.0).

### Rejected and merged (do not re-propose)
On the worksheet's Closed and rejected tab: import from Google Contacts/Calendar; CSV download of the
request; usefulness test with coworkers; busy-week flags; background-tab link opening; tooltips readable
on touch (merged into PTO-023); PTO-007 (merged into PTO-008); PTO-079 (merged into PTO-086);
**PTO-X07 — personal dates mentioned in the request text**; **PTO-X08 — reminders N weeks ahead**.

Rejected inside items rather than as rows: deleting the Day details section; a sticky day strip;
surfacing day information through hover; removing the Available box at 0.2; deleting the "Days in your
selection" panel; **a manufacturing holiday package** (Lief: pre-planned days carry that load);
**PTO on a non-working day** (prune deletes it and it buys nothing); **a warning-and-confirm prompt
before cascading a reminder's PTO days** (Lief: "yuk - it disrupts user flow"); **deleting the PTO
Maxxer panel tally** (offered in chat 11; Lief chose to split it per year instead); **restoring a
subhead that explains the Observed rows** (chat 11 ruling); **the cost ladder itself** (chat 12 — a
cost ladder picks the best span at each price, named moves pick one span per question, and the two
cannot both hold).

## Competitor comparison (chat 5; agent research, 2026-11-07)
Sites: holiday-optimizer.com (free indie, GitHub 513★ archived Jul 2026, now closed; ~2K visits/mo) ·
calamari.io/maximize-vacation-days (lead-magnet for Calamari HR SaaS) · stretchmytimeoff.com (free, MIT,
225★; very low traffic) · vacationtracker.io/tools/pto-planner (lead-magnet; 2027 only; 107 countries +
states; break-style slider; .ics, share link, share image, print; 9 languages; busy-week shading from
booking data). Traffic figures are rough third-party estimates.
- **They have, we lack:** country/state selection (3 of 4); strategy selector; .ics + share link;
  multilingual; 12-months-from-any-month period; busy-week data; one ranked whole-year plan.
- **We have, none/few have:** a **selectable employer holiday schedule** with the Fed K.8 and OPM
  Saturday rules both expressed (PTO-053) · 2027 + 2028 side by side · running
  PTO/Available/Selected/Remaining · HR-ready request text with Copy/PDF · personal reminders that can
  **become PTO days and anchor their own bridge suggestions** (PTO-091 + PTO-010a) · zero network
  calls · the ~10k observance context layer, which is what lets a break name itself · **and now a
  suggester that answers in named moves rather than a price list.**
- **Market read:** two of four are marketing funnels; the one serious open-source tool just closed. A
  free, open, privacy-clean planner has a vacant slot. **Revised by Lief, chat 15:** his employer should
  not shape the tool, so the bank niche is a launch audience rather than the product.

### Fifth competitor: ptomaximizer.com (PTO-051, chat 7)
**Not a live competitor.** A client-side React SPA branded "PTO Max", free, no business model, and
partially broken — "Generate Plan" does nothing and the console logs two `402 Payment Required`
failures, so the AI core appears to be an unpaid server-side model call. No sitemap, no robots.txt,
empty body to crawlers, zero search presence. Reads as an unlaunched or abandoned side project.
- **Harvested →** PTO-053 (**shipped**), PTO-054 (**merged into PTO-095 via PTO-057**), PTO-055
  (**placeholder in PTO-095 Advanced**), PTO-056 (**confirmed, but narrowed to left-pane cueing**).
- **Do NOT copy:** the AI framing and server dependency — it is precisely what broke; the single imposed
  plan; the 9-step gate before any output; the empty-to-crawlers SPA shell.

## Public release (chat 5 evaluation; recorded, not implemented)
- **Deployment:** one static file → Cloudflare Pages / GitHub Pages / Netlify. GitHub Actions can run
  `build.sh` on table changes. Required first: head metadata (PTO-028). Recommended: self-host the fonts
  and jsPDF so "no third-party requests" is literally true.
- **Name:** "PTO Planner" is also Vacation Tracker's page title. **Lief's candidates: ptomaxxer or
  ptomaxxing** (PTO-052, 0.9). The left panel is already titled "PTO Maxxer".
- **Findability:** the artifact URL is private and the content is JS-rendered; AI crawlers generally do
  not execute JS. Needed: own domain; `lang`; keyword title; meta description; OG/Twitter; canonical;
  `robots.txt` + `sitemap.xml`; JSON-LD `WebApplication`; a static-HTML "How it works / FAQ" block;
  `llms.txt`. Later asset: static per-holiday pages.
- **Usefulness measurement:** cookie-free counter if deployed (GoatCounter, Plausible, Cloudflare).
- **Mobile / iPad:** layout responds to 560px. Unmeasured: 24 grids × ~10k events on a mid-range phone —
  run Lighthouse mobile before deciding; lazy-render months if slow. Path to "app": web manifest +
  service worker → installable PWA; Play Store via TWA. Native rewrite not warranted.
- **Donations:** Ko-fi (0% fee) or GitHub Sponsors. Plain footer link, not the embed widget.
- **GitHub + license:** publish the whole `build/` tree + generated page; README = the "New year"
  procedure, since yearly rollover is the survival question (holiday-optimizer died by archive). MIT for
  code, CC0 for Lief's own tables. **A local git repo is also the recommended fix for the context
  problem — the two reasons point the same way, and PTO-044 is the row.**
- **Data provenance (resolve before any public repo):** `cal_q1–4.tsv` (4,489 rows) are scraped from
  calendarr.com; facts are not copyrightable in the US but a copied compilation is a gray area. Check
  their terms; add `DATA-SOURCES.md`; decide whether that layer ships at all.
  **Provenance note:** PTO-053's package evidence comes from BLS March 2017/18 (per-holiday fact sheets
  now **discontinued**) plus small regional association surveys. Any "% of employers observe X" claim in
  the product must carry its year.
- **Accessibility:** the custom tooltips are gone, which closes the oldest defect **for the three panel
  headings only**. **Items for PTO-023:** the segmented radio group's arrow-key navigation and focus
  ring; **native `title`/`aria-label` text on the theme toggle, the reminder PTO pill and the disabled
  pill — the same hover-only trap R4 was about, reopened on controls rather than headings**; the theme
  toggle's aria-label in both states; and over-allocation, which must be legible without colour.
  **PTO-103's signed tally helps there** — the sign carries the meaning without the colour. The test
  for the pass: no information may live only in a `title` attribute.
- **Disclaimer:** "Your employer's holiday schedule may differ; confirm before submitting" (PTO-027).
  **Still wanted after the chat-11 ruling** — that ruling was about whether the *list's own behaviour*
  needs explaining, which is a different claim from whether the list matches the user's employer.
- **Footer sections:** privacy policy plus the other sections a public site carries (PTO-025).
  **PTO-009 is the first feature to persist anything, so its privacy note is the seed of this.**

## Data tables (`build/source/`)
- **Per year:** `bank_holidays.tsv`, `added.tsv`, `sports.tsv`, `sky.tsv`; `months_years.tsv`;
  `cal_moves_<year>.tsv`.
- **calendarr:** `cal_q1–4.tsv` = 2027 list. 2028 = the same 4,489 entries with 281 moved per
  `cal_moves_2028.tsv`.
- **Every year alike:** `months.tsv`, `un_days.txt`. Generated per year: `world.json`, `regional.json`
  (date-holidays 3.38.0), `astro.json` (ephem 4.2.1).
- `dedup.tsv`, `drop.txt`, `icons.tsv`, `links.tsv`, `categories.tsv`, `settings.tsv`
  (`years`, `lead_out_days`, `supermoon_pct`, `default_bridge`, `default_grant`), `sources.tsv`.
- **Classification:** `names.tsv`, `rules.tsv`, `patterns.tsv`, `first_names.txt`. A names.tsv path of
  `-` drops that exact name from every year.
- **added.tsv rows outside the displayed window are inert** — used for the 2029 inauguration rows.
- Caveats: calendarr lists Jewish holidays on eve dates and some odd names; date-holidays regional data
  is incomplete.

**Note (still open): `build/source/sports.tsv` is in the project's doc index but was not among the 40
paths chat 6's procedure named, and no chat since has fetched it. Confirm before any `./build.sh`.**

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

1. **Engine harness (Node).** `script.js` carries the suggestion engine between the markers
   `// >>> ENGINE` and `// <<< ENGINE`. The harness slices that text out, `eval`s it inside a closure
   that defines `isWork`, `regOff`, `inRange`, `isPast`, `runAround`, `range`, `MINI`, `MAXI`,
   `NDAYS` and `S` (now `{ maxGap, maxSpan }`) over a hand-built 2027 calendar with the eleven Federal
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

## UX invariants
Derived from the review rounds that produced 0.2 and 0.3, each line from something that actually went
wrong. **Check a visual change against this list before presenting it.** This is not a style guide and
should not grow into one.

1. **A control shows its state without hover.** The reminder pill was restyled five times because its
   resting appearance did not say which state it was in.
2. **Fill means "the user chose this", not "this is on".** Equivalent states look alike; a default and
   an explicit choice do not.
3. **One concept, one colour.** Holiday slate, personal pink, break green, PTO fill, selection amber.
   `--warn` now carries two meanings, which is the first violation to have survived — ruled to wait for
   PTO-019.
4. **Nothing moves when state changes.** Reserve the space, fix the width, or remove the element.
   *(The tally box's `min-width` is this rule as much as it is legibility.)*
5. **Ask whether an element should exist before refining it.** Two rounds went into making the group
   tally stop shifting the list; the right answer was to delete it.
6. **When two requests conflict, say which won and why.**
7. **Check dark theme before saying it is done.** Lief reviews in dark, and will do so until the toggle
   persists.
8. **At 11px only bold silhouettes survive.** Detail reads as a smudge.
9. **Measure the box before adding space.** Padding cannot fix an overflowing flex row.
10. **Derived state cascades; held state does not.** Anything mutually exclusive must hold its choice
    rather than infer it.
11. **All data lives in tables.** Seven exceptions sit in page code. Chats 11 and 12 each resisted a
    seventh; chat 13 took it for PTO-110 and said so. The test is not "never" but "named, with its
    reason, on this list".
12. **A rule Lief set is not a bug.** When behaviour looks wrong but matches a recorded decision,
    report it and offer the reversal — do not quietly overturn it.
13. **When a control resists its third restyle, the question is the states, not the styling.**
14. **Measure before agreeing or disagreeing.** Three times a reported defect had a different cause
    than either of us expected, and measuring first was faster than implementing the stated fix.
15. **A disabled control is a blocked action.** PTO-058 forbade blocked selections from chat 8, and
    over-budget cards were disabled for five versions regardless.
16. **An ordering heuristic needs its tie-break stated.** *(Superseded in practice by 22: the right
    answer was to stop ordering a ladder and generate named answers instead.)*
17. **A near miss is worse than no option.** The dangle rule existed because an option one PTO day
    short of absorbing another day off reads as the tool having missed something. **Named moves
    deliver this structurally — whole runs only, so a near miss is never generated.**
18. **A figure must state its scope.** The PTO Maxxer tally reported both years summed while the
    header reported 2027 alone, so the same quantity read as 19 and as 9 in one viewport.
19. **When a fix applies to half the page, finish it or record the half.** The outward-walking search
    built for reminder anchors in v0.3.e was never wired to holiday groups, and four versions later
    the same defect was reported again as if it were new. **PTO-109 is the same shape in miniature:**
    group keys changed in v0.3.e and the cascade that read them was not updated, and it stayed broken
    for four versions because nothing failed loudly.
20. **Look at it; do not only measure it.** Twice in chat 11 a defect was plain in a screenshot and
    invisible in the numbers. Measurement answers a question you already thought to ask. A picture
    answers the ones you did not. Screenshot every visual change before presenting it.
21. **Reuse the page's own vocabulary before inventing.** The tally was drawn as a label inside a box
    when the masthead had been carrying a label above a box since 0.1. PTO-108 is the inventory;
    until it exists, look at an existing panel before drawing a new control. **Chat 12 did, and the
    box needed one round rather than three.**
22. **A rule that fires one scenario at a time is the wrong rule.** Three corrections to the
    suggestion ladder were each absorbed as another filter, and each one surprised a case that had
    been settled. The cause was a model mismatch — a cost ladder against a set of named moves — not a
    missing rule. **Acted on in chat 12: replacing the model removed four rules and reproduced every
    settled case.** When the third correction in a row lands on the same mechanism, stop adding rules
    and re-examine what the mechanism is modelling.
23. **Publish before the session ends.** Chat 11 left three finished pieces of work unpublished and
    all three were lost with its working tree. Verified-but-unpublished is not done.

## Working style for this project
Terse deltas; batch mechanical changes and report one-line results; present rendered results for
judgment calls; no mid-task questions (most reversible default, list assumptions at the end);
"candid" not "honest"; **US spelling, US date format and imperial units — Lief, chat 13: sentence
blending is fine, unit and date blending is not**; **get Lief's go-ahead before starting work**; flag context load and recommend a
fresh chat when warranted; update this file at session close; diff feature lists when rewriting it.

**Agents are good for research** — the ptomaximizer evaluation took 3 minutes, the employer-holiday
survey about 3.5 — **but cannot touch project files. Do not delegate file fetching.**

**What works, across four sessions.** Lief reviews after every publish and reports in numbered lists;
each round is coded, verified, published, and the two page files written back, in one turn. Where his
instruction and the measured behaviour disagree, measuring first and reporting the cause has been
faster than implementing the stated fix, every time it has come up.

**What chat 11 added.** Both reported defects turned out to be recorded design rather than new faults.
**Reading the record before measuring the code found both causes before any fetch.**

**What chat 12 added.**
1. **State the reading taken, in one line, before building.** Lief's ruling named a *card set*; the
   rule that produces it had to be inferred. Stating "this is a marginal-gain rule, measured step to
   step" up front made it correctable in a sentence rather than in a round.
2. **Verify without the data.** Two small harnesses (see *Build*) replaced the whole lift-and-reassemble
   procedure and caught a defect the measurement could not.
3. **Publish incrementally.** `edit_version` lets a session publish each piece as it lands instead of
   accumulating a working tree that dies with the session.

**Three process changes Lief asked for, in force from chat 11:** render two or three variants in one
image for any new visual element; state the reading taken when an instruction has more than one;
screenshot every visual change before presenting it. The durable half is PTO-108.

## Next steps — chat 14

**0.3 has one row left. Everything below is small.**

1. **Look at the v0.3.l PTO Maxxer cards.** The browser pane is signed in now (Lief did it in chat 13)
   and the page loads clean, but the card list has not been read on screen — the pane was too small.
   Open PTO Maxxer at the defaults (Sat/Sun, Federal, 10 days) and confirm **MLK shows 4 / 9 / 10 / 16**
   and that four cards in one group do not overflow the 520px panel. That is invariant 20 for PTO-110.
2. **Decide the file split** (the proposal above this file's OPENING PROCEDURE). Lief asked for it to be
   put to him: do it now, or at 0.3 close with the batch row migration. ~30 minutes, mechanical.
3. **PTO-009 — code it.** The shape is settled; the full record is `pto-decisions.md` PTO-009. Summary:
   three buttons, two modes each (press stores, press again restores), each with a default name and an
   inline rename like the break cards; payload is substance not form, plus the years it was saved for;
   a footer disclaimer line rather than any interrupting notice; a confirm on the overwrite path.
   **One thing is NOT settled and must be before coding:** two modes describe three situations — empty,
   stored, just-restored — so what press-3 does is open. Put it to Lief as a single question.
4. **Then 0.3 closes.** Its nine rows move to the Closed tab in one pass, per the batch rule.
5. **Bring `build/page/script.js` current** whenever it is next fetched for a build: apply
   `build/page/PATCH-v0.3.k.md`, which carries both the v0.3.k and v0.3.l edits as exact string
   replacements, then delete that patch file. The project copy is at **v0.3.j**; the artifact is at
   **v0.3.l**. Chat 13 chose the patch over re-emitting 64 KB to close a 20-line gap.

**What chat 13 added to the working style.**
1. **Do the simple thing to the file in front of you.** Twice this session Claude rebuilt generator
   machinery when the task was "add one row". Lief: *"~20 minutes over the past two chats have been
   lost to that approach."*
2. **A rule that cannot separate two cases is the wrong rule.** Marginal gain survived three sessions
   because each correction looked local. The two cases in dispute were algebraically identical, so no
   arithmetic rule could ever have worked. When a rule needs an exception per scenario, change the rule.
3. **Write less into the record.** PTO-110's first write-up was ~900 words for a 20-line change.

**The 0.7 bucket is eight items**, all wanting the same real `./build.sh`: PTO-006, PTO-017, PTO-018,
PTO-067, PTO-090, PTO-099, plus the page-code data migrations — **six** exceptions across four rows
(PTO-066, PTO-085, PTO-053 twice, PTO-096 twice). **That is the session Claude Code is scheduled for.**

**Start-of-session procedure: see OPENING PROCEDURE at the top of this file.**
