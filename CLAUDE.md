# PTO Maxxer

A free PTO planner that runs entirely in the browser (ptomaxxer.com). Lief directs it; Claude builds it, in a project where a
coordinator starts threads that work in parallel. This repository (public, branch `main`) is the record: whatever another thread
would need is pushed here, and it wins over project memory where the two disagree.

## Start

```
git fetch --unshallow origin main        # if the clone is shallow; pto report reads all history
python3 tools/pto install                # the hooks, and Lief's name and GitHub address on every commit
python3 tools/pto orient                 # labels, open rows, what is in progress; then read STATE.md
```

## Where to look

These are long. Search them for the part in hand; do not read them whole.

- `docs/pto-rules.md`: how PTO days, cards, events, reminders and Auto Maxxer behave. The authority on behavior.
- `docs/patterns.md`, `docs/ux-invariants.md`: every control on the page and its look.
- `docs/page-notes.md`: names in the code and page-test notes, by version.
- `decisions/PTO-NNN.md`: why a row is as it is. Check it before asking Lief about the row or reversing it.
- `docs/themes.md`, `docs/rollover.md`, `docs/data-sources/harvest-notes.md`: themes, a new year, web harvests.

## What Lief decides

- Design, scope and anything on hold are his: propose, then build on his word. His word is his own message, not a coordinator's or
  another thread's account of it. "Analyze" or "comment" means build nothing.
- Everything else is Claude's. Take the most reversible default, finish, and list the assumptions. Do not stop for a procedural
  question, a settled point or a fact a web search finds.
- Record a decision when he makes it: `pto log` on its row, his words quoted with the date, marked decided or proposed, and pushed.
- Behavior that matches a recorded decision is not a bug. Report it and offer the reversal.
- The card functions are final: change them on his report, not on Claude's initiative. Nothing built is removed unless he asks.

## Parallel threads

- One thread at a time changes `build/page/` or publishes: nearly every change meets in the same two files and one label sequence.
  To take the page, pull, see that `orient` shows no page row in progress, set your row to `In progress` and push. Setting it to
  `Built`, or back to `Open`, releases it. Data, research, promotion and mockups run beside it.
- Pull with rebase before a commit, push right after, never force. An unpushed commit is lost with the thread's machine.
  The owner's offline mirror is overwritten by an hourly task: never commit, push or delete there.
- History was rewritten on 12/30/2026 so that commits carry Lief's GitHub address (PTO-689): every commit ID changed. An older clone is
  cloned afresh, never merged, rebased or pushed. `docs/old-commit-ids.tsv` gives the new ID for one cited in an older note.
- Each new ask from Lief gets a row of its own when it arrives, however small, not a note inside another row; the reply names its number,
  and says when the row is closed.
- Rows change only through `tools/pto`. If `backlog.tsv` conflicts, take the remote's copy and run your `pto` commands again.
  `Built` is live and waiting on his check; `Done` is his to give.
- After rows change, run `tools/pto report` and copy `out/pto-planner-backlog.xlsx` to the project files, `backlog/`.
- `STATE.md` changes only when a hold, the order of page work, the artifact or a known gap does.

## Constraints that the code does not show

- Nothing a visitor enters leaves the browser unless they share it (PTO-036). That is the product's promise and the privacy page states it.
- Data lives in tables (`build/source/`), so a new year or a correction needs no code. Exceptions: `docs/data-debt.md`.
- The hooks enforce the commit format and run the tests. Fix what they refuse; do not bypass them.
- The commit's tests, plus real clicks on what changed, are enough. The generated sweep takes about an hour and runs only when he
  asks.
- Checks are targeted: name what a page change touches, `PTO_STATES=<states> PTO_CASES=<cases or none>`, before the commit and
  `tools/publish-prep` (`docs/ui-review.md`). The full set (`tools/tests/run --all`) runs only when Lief asks (12/27/2026: "Stop running
  the full check"), not for a publish or a deploy.
- A visual change is checked against `docs/patterns.md`, which is updated with it.
- **Finding small flaws is not Lief's work.** Before he is asked to look, a page change passes both steps of `docs/ui-review.md`: the
  rules (`tools/tests/ui.js`, run by the commit), and a review of its rendered pictures, light, dark and phone, by a new subagent that did
  not build it. A new control or state is added to `tools/tests/ui-states.js` in the same commit.

## Publish and deploy

- "Build" and "implement" include publishing to the preview artifact (skill `pto-publish`).
- "Deploy" changes the public site and happens only when he says deploy (skill `pto-deploy`).
- When he accepts a thread's work or closes it, skill `pto-close`. A skill the session does not list is read from `.claude/skills/`.

## Reports

Lead with the result: the label, what changed, the assumptions, what still feels rough and what could not be checked. Show a
judgment call as a rendered picture. US spelling, dates and units. Other work worth doing is named at the end, not done.
