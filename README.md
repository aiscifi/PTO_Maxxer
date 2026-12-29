# PTO Maxxer

PTO Maxxer is a free PTO planner: it turns paid time off into the longest breaks it can, by planning around weekends,
holidays and an employer's days off. It runs entirely in the browser, with no account, and nothing a person enters is sent
anywhere. Use it at **https://ptomaxxer.com**.

**License.** The code is under the PolyForm Noncommercial License 1.0.0 (`LICENSE`); the event text and data are under
CC BY-NC 4.0, except where a source's own license applies (`LICENSE-DATA.md`). Anyone may use, study, share and change PTO
Maxxer for a noncommercial purpose. No one may sell it or run it for profit.

**A pledge.** PTO Maxxer is free and will stay free. Its author takes no income from it beyond the optional "Buy me a Coffee"
link (https://ko-fi.com/ptomaxxer): no ads, no paid tier, no sale of data, and no data to sell.

**Contact.** Questions, corrections to an event, or suggestions: ptomaxxer@gmail.com.

The rest of this file is for a reader of the repository: how it is built and managed.

---

# How this repository is managed

For a reader: what each file is and what the commit hooks enforce. It holds no instructions for a session; those are in
`CLAUDE.md` and the three skills, and nowhere else (PTO-222, chat 54).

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
| `LICENSE` | PolyForm Noncommercial 1.0.0, the code (PTO-506) | - |
| `LICENSE-DATA.md` | CC BY-NC 4.0, the event text and data, with the sources' own licenses kept (PTO-506) | edit |
| `mockups/` | standalone design mockups for review; never part of the page or the build | edit |
| `STATE.md` | what `pto orient` cannot show: the order of page work, holds, the artifact's address, known gaps. No rules, no history (PTO-627) | edit, when one of those changes |
| `CLAUDE.md` | the one instruction file: the start, where to look, what Lief decides, parallel threads, constraints, publish and deploy, reports. Loaded by itself in every session | edit, by the project's coordinator or a thread it asks (Lief, 12/27/2026) |
| `.claude/skills/` | `pto-publish`, `pto-deploy` and `pto-close`: the steps of each | edit |
| `tools/publish-prep` | builds the page for a publish with its label written in, and prints the sha256 to prove it | edit |
| `docs/data-sources/` | reference for the 0.7 event data (PTO-122, PTO-123): site registry, reuse assessment, origin test | edit |
| `docs/page-notes.md` | what each version built, with the names in the code and the page-test notes; read before changing or testing the page | edit, when a build adds names |
| `docs/patterns.md` | the controls the page already uses; checked before drawing anything new (PTO-108) | edit, when the page changes under it |
| `docs/data-sources/harvest-notes.md` | what was learned running web harvests and agents, and where the state tables came from | edit |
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
4. **A decisions file, or a row of `backlog.tsv`, may only change in a commit that cites its row.**
5. **Every cited ID must already be a row.** `pto new` comes first, and a new row's decisions file is in the commit that adds it.
6. **The record must pass `pto check`** — unique IDs, allowed categories and statuses, a decisions
   file for every row whose first line matches the row, plain ASCII, sorted. It also holds the instruction files to their
   shape: `CLAUDE.md` at most 100 lines, `STATE.md` at most 4,000 bytes, and no `docs/working-agreement.md`. It fails when the sha256 of
   `site/index.html` is not the last line of `deploys.tsv` (PTO-487).
7. **If `tools/tests/run` exists it must pass.** It runs the engine and Auto-plan tests on every commit, and the cases named in `PTO_CASES` of the
   headless page test (`tools/tests/page.js`, PTO-195; seconds) when the commit changes `build/page/`, `build/source/`, `build/scripts/`
   or `tools/tests/`. It reads the frozen 2027-2028 data block `tools/tests/data-2027-2028.js` (PTO-252; `PTO_DATA=source`
   builds the block from `build/source` instead). The page test needs node, playwright and Chrome, which the cloud workspace has. The generated sweep is
   `tools/tests/run --page` for a sample and `--full` for all of it; no commit runs it.
   A page change names the states and cases it touches and runs only those (`docs/ui-review.md`); the whole set is `--all`, by hand.
   A commit that changes the page also runs ESLint on `script.js` (`tools/tests/eslint.config.mjs`, under a second; PTO-495).
   A commit that changes `build/source` or `build/scripts` also loads the page once on the tables as built and checks the
   Federal schedule against the statute (`tools/tests/data-pass.js`, seconds; PTO-494).
8. **`site/` is production** (Cloudflare deploys a push that changes it). It and `deploys.tsv` change only in a
   `chore: deploy <label>` commit made by `tools/deploy`: nothing else in it, its label the last line of `deploys.tsv`, and the
   staged page the one that line records (PTO-487). A clone without hooks is not stopped: the guard is local.

`git commit --no-verify` bypasses all of this and is never used. A clone without `pto install` has no hooks at all;
`pto orient` says so on its second line.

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

**GitHub is the record:** `github.com/aiscifi/PTO_Maxxer`, public, branch `main`. Each session works in
a fresh clone in Claude's cloud workspace and pushes through the GitHub link on Lief's Claude account.
Nothing runs on Lief's computer, so no folder is attached and no delete permission is asked for.
`Downloads\PTO_Maxxer` on his disk is a read-only mirror (next section). It is never the source.

The cloud clone does not outlive the session. **A commit that is not pushed is lost.**

Tags cannot be pushed from the cloud workspace (HTTP 403), so a publish is a line in `publishes.tsv`,
not a git tag. The tags up to `v0.4.g` still exist on Lief's disk and are all in the ledger.

## The offline mirror

`Downloads\PTO_Maxxer` is kept level by a Windows scheduled task, "PTO_Maxxer mirror pull", which runs
`mirror.cmd pull` every hour through `hidden.vbs` (no window). It fast-forwards only, never
prompts, and writes its last result to `out\mirror.log` on that disk. A session never touches the mirror.
Set up by double-clicking `tools\mirror\mirror.cmd`: it copies the two files to `%LOCALAPPDATA%\PTO_Maxxer_mirror`
and points the task at the copies (PTO-488), so a commit to either file runs on that computer only after install is run
again by hand. `mirror.cmd remove` deletes the task.

## Threads

Since 12/27/2026 the work runs in a claude.ai project: a coordinator starts threads, and several may work in this repository at once.
How they share it is in `CLAUDE.md`, "Parallel threads". The numbered chats (1 to 120) that decisions and comments cite came before.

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
python3 tools/pto install        # once per clone
```

Fields: Category is UX, Planner, Calendar, Export, Release, Maintenance or Research. Status is
Open, In progress, Built (live, waiting on Lief's check), Done, Rejected or Merged. Version is N.N, N.N and a capital letter for a set of rows inside N.N (2.2A, 2.2F; they sort after N.N, by letter; R is remediation, P is promotion), or `-` for a row never scheduled.
Order is Lief's order of work inside a version (`pto set PTO-016 order=1`; `order=` clears it); rows sort by it,
then by ID.
Tab is `v2_3_features` (the workbook's V2 sheet), `v3` or `closed` (Lief, chat 104; the Backlog tab is gone). An open row at 3.0
or later lives on `v3`, every other open row on `v2_3_features`; `pto new`, `pto set version=` and `pto set status=` put a row on its
tab, a Done, Rejected or Merged row on `closed`. Group, Prelim Value and Prelim Effort (`group=`, `prelim_value=`, `prelim_effort=`) are
the chat 78 triage of the 2.0 and 3.0 rows (`docs/reviews/triage-2.0-3.0.md`). IDs are permanent and never reused.
