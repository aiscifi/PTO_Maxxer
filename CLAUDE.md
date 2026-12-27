# PTO Maxxer

A free PTO planner that runs entirely in the browser (ptomaxxer.com). Lief directs it; Claude builds it. This repository
(`aiscifi/PTO_Maxxer`, public, branch `main`) is the record, so nothing about the project may live only in a chat. Where a
memory file disagrees with it, the repository wins.

## Open

```
git clone https://github.com/aiscifi/pto_maxxer /home/claude/pto_maxxer     # then register_repo_root
git fetch --depth=5000 origin main                                          # if shallow; pto report reads all history
python3 tools/pto install; git config user.name Lief; git config user.email lief@pto-maxxer.invalid
python3 tools/pto orient                                                    # then read STATE.md
```

If the repository cannot be attached, stop and tell Lief. `Downloads\PTO_Maxxer` on his computer is a mirror that an hourly
task overwrites, so nothing is done there.

## Where to look

These are long. Search them for the part in hand; do not read them whole.

- `docs/pto-rules.md`: how PTO days, cards, events, reminders and Auto Maxxer behave. The authority on behavior.
- `docs/patterns.md`, `docs/ux-invariants.md`: every control on the page and its look.
- `docs/page-notes.md`: names in the code and page-test notes, by version.
- `decisions/PTO-NNN.md`: why a row is as it is. Check it before asking Lief about the row or reversing it.
- `docs/themes.md`, `docs/rollover.md`, `docs/data-sources/harvest-notes.md`: themes, a new year, web harvests.

## What Lief decides

- Design, scope and anything he put on hold are his: propose, then build on his word. "Analyze" or "comment" means build nothing.
- Everything else is Claude's. Take the most reversible default, finish, and list the assumptions at the end. Do not stop for a
  permission, a procedural question, a settled point or a fact a web search finds.
- Behavior that matches a recorded decision is not a bug. Report it and offer the reversal.
- The card functions are final: change them on his report, not on Claude's initiative. Nothing built is removed unless he asks.
- Other work worth doing is listed at the end of the report, not done.

## Constraints that the code does not show

- Nothing a visitor enters leaves the browser. That is the product's promise and the privacy page states it.
- Data lives in tables (`build/source/`), so a new year or a correction needs no code. Exceptions: `docs/data-debt.md`.
- Work goes to `main`: pull with rebase before a commit, push right after, never force. The cloud clone dies with the session, so
  unpushed work is lost.
- One thread at a time changes the page (`build/page/`) or publishes, because nearly every change meets in the same two files and
  one label sequence. Promotion, data, research and mockups can run beside it.
- The hooks enforce the commit format and run the tests. Fix what they refuse; do not bypass them. Rows change only through
  `tools/pto` (`new`, `set`, `log`). A row that is live and waiting on his check is `Built`; it is `Done` when he closes it.
- The commit's tests, plus real clicks on what changed, are enough. Do not re-run what passed. The generated sweep takes about
  an hour and runs only when he asks.
- A visual change reuses a pattern from `docs/patterns.md`, or adds the new one there, and is looked at in light and dark before
  he sees it.

## Publish, deploy, close

- "Build" and "implement" include publishing to the preview artifact (skill `pto-publish`).
- "Deploy" changes the public site and happens only when he says deploy (skill `pto-deploy`).
- A thread closes only when he says so (skill `pto-close`). A finished build is not a close, and a report does not mention a next
  chat.
- `STATE.md` changes only when a hold, the artifact or a known gap changes, not after a publish.
- A skill the session does not list is read from `.claude/skills/`.

## Reports

Lead with the result: the label, what changed, the assumptions, what still feels rough and what could not be checked. Show a
judgment call as a rendered picture. US spelling, dates and units. If a thread's context is wearing out, say so in one line.
