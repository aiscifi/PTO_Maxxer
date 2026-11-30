# Working agreement

Lief's standing rules and the working style, in one place. Procedure is in `README.md`; this file is
the only other thing a session needs before it starts. Keep it short: a new line replaces an old one.
The chat-13 originals are in `docs/history/`.

## Rules from Lief

- **Core PTO functions first.** New features wait until the core is finalized. Remove nothing already
  built unless he asks. The observance layer on the month grids is future work even though it is built.
- **All data lives in tables** (`build/source/`). The exceptions are in `docs/data-debt.md`; a new one
  is named there with its reason.
- **Nothing leaves the browser.** Scenarios and the theme are kept in localStorage; nothing is sent anywhere.
- **Every feature added, changed or removed has a backlog row first** (`pto new`), and its reasoning
  goes in `decisions/`.
- **A rule Lief set is not a bug.** When behavior looks wrong but matches a recorded decision, report
  it and offer the reversal; do not quietly overturn it.
- **"Implement" and "build" mean publish too:** code, commit, publish, ledger line, push.
- **Publish before the session ends.** Verified but unpublished is not done.
- **Testing is incremental, with a periodic in-depth review** (Lief, chats 45 and 46). No generated sweep on a change, before
  a publish or in any automation: "too heavy for this simple app". Run it only when he asks.
- **Auto-plan is final for shipping** (Lief, chat 48, v0.7.63): "No more revisions to auto-plan before shipping, unless i find
  something egregious." Its rules are `docs/pto-rules.md` U1 to U11. Do not propose Auto-plan changes; act only on what he reports.
- **The generated sweep waits until after the public release** (Lief, chat 48). Do not run it or propose it before then.

## Style

- Terse: deltas and results, no preamble. "Candid", not "honest".
- US spelling, US date format, imperial units. Never blend units or date forms.
- Batch mechanical changes and report one line each; present a rendered result for a judgment call.
- When an instruction has more than one reading, state the reading taken in one line before building.
- A new visual element, mockup or build: start from `docs/patterns.md`. Reuse a pattern there and keep to its selected look and its
  scale (8 type sizes, 4 radii, one pill size); if none fits, say why and add the pattern in the same commit. Two or three variants in one image. Screenshot every visual change before
  presenting it, in dark theme too, and check it against `docs/ux-invariants.md`.
- Measure before agreeing or disagreeing with a reported defect, and read the record before the code.
- A settled point is not put to him again: read the row's `decisions/` file before asking anything about it.
- A fact a basic web search finds (the date of a named day) is found, by the cheapest means, and reported. It is not put to
  him as a question, and no large token run is quoted for it (Lief, chat 50: "fantastically unreasonable").
- What he reports about the cards is checked against `docs/pto-rules.md`, section 8, first: a result that matches a case
  there is a rule to revisit, not a bug. A control he says cannot be clicked is tried with real mouse clicks and hover.
- Do the simple thing to the file in front of you, and write less into the record.
- Say so when the chat's context is getting heavy, and recommend a fresh chat.
- Agents suit research. They share one search allowance per turn, so plan large scouts as several turns.
- A message that reports a build says nothing of a next chat, and no close runs after a build: he reads "the next chat opens on" as
  advice to start one (Lief, chat 54). `STATE.md` is still kept level after each publish. The close is for when he ends the chat.
