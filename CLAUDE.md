# PTO Maxxer: session instructions

This file loads by itself when the clone is registered. It is the session procedure. `README.md` says what each file of the
record is and what the commit hooks enforce. The record is this repository (`aiscifi/PTO_Maxxer`, private, branch `main`):
git is the memory, and no fact about the project lives only in a chat.

## Open

1. The clone: `git clone https://github.com/aiscifi/pto_maxxer /home/claude/pto_maxxer`, then `register_repo_root`. If the
   clone came shallow, `git fetch --depth=5000 origin main` (`pto report` reads the whole history).
2. `python3 tools/pto install`; `git config user.name Lief`; `git config user.email lief@pto-maxxer.invalid`.
3. `python3 tools/pto orient`, then read `STATE.md` and `docs/working-agreement.md`. That is the whole open.
4. The project memory files are Lief's standing direction and a pointer here, not a decision log. Where memory and the
   repository differ, the repository wins and the memory line is corrected.

If `add_repo` or the clone is refused, stop and tell Lief. Never work from the project docs or from his disk:
`Downloads\PTO_Maxxer` is a read-only mirror and a session never touches it.

## Read only when the work needs it

| Before | Read |
|---|---|
| changing how PTO days, cards, events, reminders or Auto-plan behave | `docs/pto-rules.md`, the one behavior file |
| asking Lief anything about a row, or reversing something in it | that row's `decisions/PTO-NNN.md` |
| changing or testing the page | `docs/page-notes.md` |
| drawing or restyling anything, a mockup included | `docs/patterns.md` and `docs/ux-invariants.md` |
| moving the page to a new year | `docs/rollover.md` |

## Work

- A row first: `pto new`. A decision or reversal: `pto log`. Status or version: `pto set`. `backlog.tsv` is never edited by hand.
- `git pull --rebase origin main` before every commit and `git push origin main` right after. Never force, never `--no-verify`.
  The cloud clone does not outlive the session: a commit that is not pushed is lost.
- Commit subjects, and what each kind of commit may touch: `README.md`, "The rules git enforces".
- A decision Lief makes in a chat is committed in that chat.
- Tests: a commit runs the engine, Auto-plan and named page cases (seconds). Do not run the generated sweep unless Lief asks.
- Before handing him a build that changes card behavior, run his click sequence with real mouse clicks and hover
  (playwright locators), not only the `T` helpers.

## Who decides

Permissions never wait on Lief; decisions do. Never ask him for a folder, a permission or a procedural confirmation: take the
most reversible default, carry on, and list the assumptions in the closing message. Design, scope and anything he said to hold
are his: propose, and build on his word. If he is away, write the question into `STATE.md`, publish what can be shown, and move
to the next row in his order; if nothing can proceed without him, close the session cleanly and say so.

## Publish and close

- Publish: the skill `pto-publish` (`.claude/skills/pto-publish/SKILL.md`). "Build" and "implement" from Lief mean publish too.
- Close: the skill `pto-close` (`.claude/skills/pto-close/SKILL.md`). Publish before the session ends.

If a skill is not listed in the session, read its file and follow it.
