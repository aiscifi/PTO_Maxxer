# PTO Planner — how this repository is managed

This repository is the single home of the project: page code, source tables, the backlog and
every decision. It replaced the claude.ai project docs in chat 14 (11/10/2026). The page code followed in chat 15 and the
source tables and build scripts in chat 16; nothing remains only in the project. Git is the memory;
no fact about the project should exist only in a chat.

## The record

| file | holds | changed by |
|---|---|---|
| `backlog.tsv` | one line per feature row: ID, category, version, status, tab, item, short note | `tools/pto` only, never by hand |
| `decisions/PTO-NNN.md` | the why for that row: options, decision, what was rejected. Dated entries, newest last | `tools/pto log`, or an edit for a correction |
| `decisions/_general/` | reasoning that belongs to no single row | edit |
| `docs/` | reference: layout, behavior, UX invariants, build, publishing, release notes | edit |
| `docs/rollover.md` | how to move the page to a new year. Read this first after a long gap | edit |
| `LICENSE` | MIT | - |
| `mockups/` | standalone design mockups for review; never part of the page or the build | edit |
| `STATE.md` | one page: live artifact ids, known gaps, next steps | edit, at session close |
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
7. **If `tools/tests/run` exists it must pass.**

`git commit --no-verify` bypasses all of this and is never used.

## What that buys

- **Features added, updated or removed** between any two points: `tools/pto report --since v0.3.l`,
  or the Changes tab of the workbook. It is read from history, not from anyone's memory.
- **Why**, for any row: `decisions/PTO-NNN.md`, and `git log -- decisions/PTO-NNN.md` for how it moved.
- **Rollback and diff:** every publish is a tag (`tools/pto tag v0.3.m`).
- **A session cannot lose work** that was committed; the working tree is on Lief's disk.

## What it does not buy

The hooks guarantee that a record exists, is consistent, and travels with the code. They cannot
judge whether an entry is well written or whether the code is right. That is still review.

## Remote

A private copy is at `github.com/aiscifi/PTO_Maxxer` (`origin`, branch `main`). The shell pushes with a
fine-grained token kept in `.git/github-token.txt`; it is never printed and never committed. If a push
fails with "Invalid username or token", the token has expired: Lief creates a new one and overwrites that file.

## Session procedure

**Open.** The folder must be attached to the chat. Run every command in the shell on Lief's computer (`$HOME/mnt/PTO_Maxxer`), never in the cloud workspace, which is a different disk. Git needs delete permission in it (one prompt).
Then `python3 tools/pto orient`, then `STATE.md`. Read a `decisions/` file only for the row under
discussion. If git reports a stale `.git/index.lock`, a previous session was interrupted: remove it.

**Work.** New row: `pto new`. Decision or reversal: `pto log`. Status or version: `pto set`.
Commit each finished piece as it lands; do not accumulate.

**Publish.** Build, verify, publish to the artifact, commit, then `pto tag <label> --artifact <id>`.
Then `git push origin main --tags`.

**Close.** Everything committed, `pto check` passes, `pto report` regenerates the workbook,
`STATE.md` next steps updated, working tree clean. Then `git push origin main --tags`; `git status -sb` shows no "ahead".

## Commands

```
python3 tools/pto orient
python3 tools/pto check
python3 tools/pto new --cat UX --ver 0.4 --item "One line" [--use Medium] [--effort Low] [--note "short"]
python3 tools/pto set PTO-009 status=Done
python3 tools/pto log PTO-009 "Entry title" --body "What was decided and why"
python3 tools/pto close-version 0.3
python3 tools/pto session 15
python3 tools/pto report [--since v0.3.l]
python3 tools/pto tag v0.3.m --artifact <version id>
python3 tools/pto install        # once per clone
```

Fields: Category is UX, Planner, Calendar, Export, Release, Maintenance or Research. Status is
Open, In progress, Done, Rejected or Merged. Version is N.N, or `-` for a row never scheduled.
Tab is `backlog` or `closed`; finished rows stay on `backlog` until `pto close-version` moves them
(the batch rule). IDs are permanent and never reused.
