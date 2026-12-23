# PTO Maxxer: session instructions

The only instruction file. It loads by itself when the clone is registered. A rule for Claude lives here or in a skill and
nowhere else: `STATE.md` holds state, `README.md` describes the repository for a reader, `docs/` is reference. A rule is added
here only on Lief's word, and a rule he reverses is deleted, not amended beside the old one. `pto check` caps this file at 100
lines. The record is this repository (`aiscifi/PTO_Maxxer`, private, branch `main`): git is the memory, and no fact about the
project lives only in a chat.

## Open

1. `git clone https://github.com/aiscifi/pto_maxxer /home/claude/pto_maxxer`, then `register_repo_root`. If the clone came
   shallow, `git fetch --depth=5000 origin main` (`pto report` reads the whole history).
2. `python3 tools/pto install`; `git config user.name Lief`; `git config user.email lief@pto-maxxer.invalid`.
3. `python3 tools/pto orient`, then read `STATE.md`. That is the whole open.
4. The project memory files are Lief's standing direction, not a decision log. Where memory and the repository differ, the
   repository wins and the memory line is corrected.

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
| adding or changing a theme | `docs/themes.md` |
| harvesting data from the web, or running agents | `docs/data-sources/harvest-notes.md` |
| a commit the hooks refuse | `README.md`, "The rules git enforces" |

## Lief's standing rules

- Core PTO functions first. New features wait until the core is final. Remove nothing already built unless he asks.
- All data lives in tables (`build/source/`). An exception is named in `docs/data-debt.md` with its reason.
- Nothing leaves the browser: scenarios and the theme are kept in localStorage and nothing is sent anywhere.
- A rule Lief set is not a bug. When behavior looks wrong but matches a recorded decision, report it and offer the reversal.
- Auto-plan and the card functions are final for shipping. Do not propose changes to them; act only on what he reports:
  reproduce it (cards: real mouse clicks and hover), check it against `docs/pto-rules.md` (cards: section 8), state the
  rule and what would change, and build on his word.
- All UI/UX work is 0.8. A UI observation made during 0.7 becomes a backlog row, not a build, unless he orders it.
- The generated test sweep is not run or proposed before the public release; run it only when he asks. PTO-145: do not ask.

## Work

- A row first: `pto new`. A decision or reversal: `pto log`. Status or version: `pto set`. `backlog.tsv` is never edited by hand.
- `git pull --rebase origin main` before every commit and `git push origin main` right after. Never force, never `--no-verify`.
  Other chats work in this repository at the same time: pull before editing `CLAUDE.md` or `STATE.md`, change only your lines.
  The cloud clone does not outlive the session: a commit that is not pushed is lost.
- Commit subjects: `PTO-NNN add:`, `update:` or `remove:` changes `build/` and carries that row's `decisions/` file;
  `PTO-NNN record:` changes the record and not `build/`; `chore:` is tools and reference docs only.
- A decision Lief makes in a chat is committed in that chat.
- A commit runs the engine, Auto-plan and named page tests (seconds). That is the testing, with real clicks for what was built.
- A visual change starts from `docs/patterns.md`: reuse a pattern and keep its selected look and scale; if none fits, say why
  and add the pattern in the same commit. Screenshot it in light and dark and check it against `docs/ux-invariants.md`.
- Measure before agreeing or disagreeing with a reported defect, and read the record before the code.
- Do the simple thing to the file in front of you, and write less into the record.

## Who decides

Permissions never wait on Lief; decisions do. Never ask him for a folder, a permission or a procedural confirmation: take the
most reversible default, carry on, and list the assumptions in the report. Design, scope and anything he said to hold are his:
propose, and build on his word. A settled point is not put to him again. A fact a basic web search finds is found and
reported, not asked. When an instruction has more than one reading, state the reading taken in one line before building. If he
is away, write the question into `STATE.md`, publish what can be shown, and move to the next row in his order.

## Reports

- Terse: deltas and results, no preamble. "Candid", not "honest". US spelling, US dates, imperial units, never blended.
- Mechanical changes are batched and reported one line each; a judgment call is shown as a rendered result.
- A build report gives the label, what changed and the assumptions made. It says nothing of a next chat.
- When the chat's context is getting heavy, say so in one line with the symptom. He decides whether to close.

## Publish and close

- "Build" and "implement" mean publish too: code, commit, publish, ledger line, push (skill `pto-publish`). Verified but
  unpublished is not done. After every publish, bring `STATE.md` level, push, and stop there.
- "Publish" updates the preview artifact; "deploy" updates ptomaxxer.com, only on Lief's word (skill `pto-deploy`).
- Close only when Lief's message says to close, end or wrap up the chat, or to write state (skill `pto-close`). A finished
  build, a publish, or having no task pending is not a close.

If a skill is not listed in the session, read its file in `.claude/skills/` and follow it.
