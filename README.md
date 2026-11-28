# PTO Planner — how this repository is managed

This repository is the single home of the project: page code, source tables, the backlog and
every decision. It replaced the claude.ai project docs in chat 14 (11/10/2026). The page code followed in chat 15 and the
source tables and build scripts in chat 16; nothing remains only in the project. Git is the memory;
no fact about the project should exist only in a chat.

## The record

| file | holds | changed by |
|---|---|---|
| `backlog.tsv` | one line per feature row: ID, category, version, order of work, status, tab, item, short note | `tools/pto` only, never by hand |
| `decisions/PTO-NNN.md` | the why for that row: options, decision, what was rejected. Dated entries, newest last | `tools/pto log`, or an edit for a correction |
| `decisions/_general/` | reasoning that belongs to no single row | edit |
| `docs/` | reference: layout, UX invariants, build, publishing, release notes | edit |
| `docs/pto-rules.md` | the one source for behavior: the four event states and what each shows, and how PTO days, cards, events, reminders and Auto-plan act on one another (PTO-172, PTO-195); read before changing any of them | edit, with the code it governs |
| `docs/rollover.md` | how to move the page to a new year. Read this first after a long gap | edit |
| `publishes.tsv` | one line per publish: label, commit, artifact version id, date. Replaces git tags | `tools/pto tag` only |
| `LICENSE` | MIT | - |
| `mockups/` | standalone design mockups for review; never part of the page or the build | edit |
| `STATE.md` | the one state file: live artifact ids, where the current version stands, what waits on Lief, open gaps | edit, at session close |
| `docs/data-sources/` | reference for the 0.7 event data (PTO-122, PTO-123): site registry, reuse assessment, origin test | edit |
| `docs/page-notes.md` | what each version built, with the names in the code and the page-test notes; read before changing or testing the page | edit, when a build adds names |
| `docs/patterns.md` | the controls the page already uses; checked before drawing anything new (PTO-108) | edit, when the page changes under it |
| `docs/working-agreement.md` | Lief's standing rules and the working style. Short; read it once per session | edit |
| `out/pto-planner-backlog.xlsx` | Lief's readable view. Generated, not tracked, never edited | `tools/pto report` |
| `archive/` | the three documents as they stood at the close of chat 13, and the migration proof | never |

**One fact, one home.** Status and version live only in `backlog.tsv`. Reasoning lives only in
`decisions/`. Behaviour lives in the code. The workbook is a view and is never read back.

## The rules git enforces

Hooks in `tools/hooks` refuse a commit that breaks any of these. They are not advisory.

1. **Every commit names what it is.** The subject is one of:
   - `PTO-NNN add: ...` / `PTO-NNN update: ...` / `PTO-NNN remove: ...` — a feature added to,
     changed in, or removed from the page. Several rows: `PTO-104,PTO-107 update: ...`
   - `PTO-NNN record: ...` — the record changed and the page did not (a decision, a status, a new row)
   - `chore: ...` — tooling and reference docs only
2. **A feature commit must change `build/` and must carry its reasoning.** `decisions/PTO-NNN.md`
   for every cited row has to be in the same commit. Code cannot change without its record.
3. **A record or chore commit may not change `build/`.** A chore may not change the record either.
4. **A decisions file may only change in a commit that cites its row.**
5. **Every cited ID must already be a row.** `pto new` comes first.
6. **The record must pass `pto check`** — unique IDs, allowed categories and statuses, a decisions
   file for every row whose first line matches the row, plain ASCII, sorted.
7. **If `tools/tests/run` exists it must pass.** It runs the engine and Auto-plan tests on every commit, and the named cases of the
   headless page test (`tools/tests/page.js`, PTO-195; seconds) when the commit changes `build/page/`, `build/source/`, `build/scripts/`
   or `tools/tests/`. The page test needs node, playwright and Chrome, which the cloud workspace has. The generated sweep
   (`tools/tests/run --page` for a sample, `--full` for all of it) is not run on each change or before each publish while the card
   functions are being iterated (Lief, chat 45): run it only when he asks.

`git commit --no-verify` bypasses all of this and is never used.

## What that buys

- **Features added, updated or removed** between any two points: `tools/pto report --since v0.3.l`,
  or the Changes tab of the workbook. It is read from history, not from anyone's memory.
- **Why**, for any row: `decisions/PTO-NNN.md`, and `git log -- decisions/PTO-NNN.md` for how it moved.
- **Rollback and diff:** every publish is a line in `publishes.tsv` naming its commit (`tools/pto tag v0.3.m`);
  `git checkout <that commit>` restores it.
- **A session cannot lose work** that was committed and pushed; GitHub holds it.

## What it does not buy

The hooks guarantee that a record exists, is consistent, and travels with the code. They cannot
judge whether an entry is well written or whether the code is right. That is still review.

## Where the repository lives (since chat 20, 11/13/2026)

**GitHub is the record:** `github.com/aiscifi/PTO_Maxxer`, private, branch `main`. Each session works in
a fresh clone in Claude's cloud workspace and pushes through the GitHub link on Lief's Claude account.
Nothing runs on Lief's computer, so no folder is attached and no delete permission is asked for.
`Downloads\PTO_Maxxer` on his disk is a read-only mirror (next section). It is never the source.

The cloud clone does not outlive the session. **A commit that is not pushed is lost.**

Tags cannot be pushed from the cloud workspace (HTTP 403), so a publish is a line in `publishes.tsv`,
not a git tag. The tags up to `v0.4.g` still exist on Lief's disk and are all in the ledger.

## The offline mirror

`Downloads\PTO_Maxxer` is kept level by a Windows scheduled task, "PTO_Maxxer mirror pull", which runs
`tools/mirror/mirror.cmd pull` every hour through `hidden.vbs` (no window). It fast-forwards only, never
prompts, and writes its last result to `out\mirror.log` on that disk. A session never touches the mirror.
Set up once by double-clicking `tools\mirror\mirror.cmd`; `mirror.cmd remove` deletes the task.

## One thread (since chat 33, 11/21/2026)

One chat stream works in this repository, with one `README.md` and one `STATE.md`. The parallel data
thread and its own state file (chats 20 to 25) are retired; what it produced is in `docs/data-sources/`
and `decisions/PTO-122.md`.

- **Pull before every commit, push right after:** `git pull --rebase origin main`, commit, `git push origin main`.
  If a push is refused, pull with rebase and push again; never force.
- **A new row is one step:** pull, `pto new`, commit, push.

## Session procedure

**Open.** The first message of a chat carries "Attach aiscifi/PTO_Maxxer with push access";
`add_repo` has been refused without that line.
1. `add_repo` owner `aiscifi`, repo `PTO_Maxxer`, access `push`.
2. `git clone https://github.com/aiscifi/pto_maxxer /home/claude/pto_maxxer` (full history, not shallow;
   `pto report` reads all of it), then `register_repo_root`.
3. `python3 tools/pto install`, and set `user.name Lief`, `user.email lief@pto-maxxer.invalid`.
4. `python3 tools/pto orient`, then `STATE.md` and `docs/working-agreement.md`. That is the whole open.
   Read a `decisions/` file only for the row under discussion, and `docs/page-notes.md` only before changing
   or testing the page. Project memory (Lief, chat 42): the two project memory files are a short summary of his standing direction and a pointer to
   this repository; read them at open. They are not a decision log. Where memory and the repository differ, the repository
   wins, and the memory line is corrected. A decision made in a chat is committed here in that chat.
5. **Before drawing or restyling anything on the page, read `docs/patterns.md`.** A new control, label,
   list or layout reuses a pattern listed there and follows its "The selected look" and "The scale"
   sections (sizes, radii, pill size). If none fits, say why in the row's `decisions/` file and add the
   new pattern to `docs/patterns.md` in the same commit. A mockup follows the same rule as a build.
If step 1 or 2 is refused, stop and tell Lief; do not fall back to the project docs or to his disk.

**Permissions never wait on Lief; decisions do.** Never ask him for a folder, a permission or a
procedural confirmation, at open or mid-task: take the most reversible default, carry on, and list the
assumptions in the closing message. Design, scope and anything he said to hold are his: propose, and
build on his word. In a chat he is attending that is ordinary back-and-forth. If he is away, write the
question into `STATE.md`, publish what can be shown, and move to the next row in his
order; if nothing can proceed without him, close the session cleanly and say so.

**Work.** New row: `pto new`. Decision or reversal: `pto log`. Status or version: `pto set`.
Commit each finished piece as it lands; pull before and push after, as above.

**Publish.** `cd build && bash build.sh` writes `build/pto-planner.html` (untracked; remove it and
`git checkout build/work` afterwards). Verify, publish to the artifact per `docs/publishing.md`, commit,
then `pto tag <label> --artifact <id>`, which writes the ledger line and commits it. Push.
The label carries the backlog version being worked: work on 0.5 rows publishes as `v0.5.a`, `v0.5.b`, ... (Lief, chat 28).
After `.z` the count is written as a number: the 27th publish of 0.7 is `v0.7.27`, then `v0.7.28` (Lief, chat 38; never `.aa` or `.z.1`).
"Build" and "implement" from Lief mean all of that. List the assumptions made with each publish.

**Close.** Everything committed, `pto check` passes, `STATE.md` updated, working tree clean,
pushed; `git status -sb` shows no "ahead". If a backlog row changed in the session, `pto report`
regenerates the workbook: send that file to Lief in the chat, because `out/` is not tracked.

## Commands

```
python3 tools/pto orient
python3 tools/pto check
python3 tools/pto new --cat UX --ver 0.4 --item "One line" [--use Medium] [--effort Low] [--note "short"]
python3 tools/pto set PTO-009 status=Done
python3 tools/pto log PTO-009 "Entry title" --body "What was decided and why"
python3 tools/pto close-version 0.3
python3 tools/pto report [--since v0.3.l]
python3 tools/pto tag v0.3.m --artifact <version id>
python3 tools/pto install        # once per clone, so at every session open
```

Fields: Category is UX, Planner, Calendar, Export, Release, Maintenance or Research. Status is
Open, In progress, Done, Rejected or Merged. Version is N.N, or `-` for a row never scheduled.
Order is Lief's order of work inside a version (`pto set PTO-016 order=1`; `order=` clears it); rows sort by it,
then by ID.
Tab is `backlog` or `closed`; finished rows stay on `backlog` until `pto close-version` moves them
(the batch rule). IDs are permanent and never reused.
