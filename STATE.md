# STATE — PTO Planner

Chat: 20
One page, maintained by Claude at session close. Procedure and rules are in `README.md`.
Rows, statuses and the current version are **not** restated here: run `python3 tools/pto orient`.

**0.7 event data thread (PTO-122, PTO-123), run in parallel: see `docs/data-sources/EVENT-DATA-STATE.md`. Not restated here.**

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.4.g**, version id `1794587254-fec1`, sha256 `9d194f67...80f0e64b` (checked against the
  artifact and a fresh build in chat 20). The next publish label is **v0.4.h**. Every publish with its commit
  and version id is in `publishes.tsv`. Earlier: `v0.4.f` (`1794544468-a314`, PTO-117 as confirmed), `v0.4.e` (`1794543777-7738`, approved by Lief), `v0.4.d`
  (`1794541667-9997`), `v0.4.c` (`1794540188-cecd`, bars), `v0.4.b` (`1794533563-371e`, dots); `v0.4.a`
  (`1794494934-f6c9`, the last page with the named-move cards) is the fallback tag.
  (v0.3.p was `1794491239-0cf7`, v0.3.o `1794459748-19d0`.)
- v0.3.l is tagged on the import commit; the artifact reported the same sha256 as the saved file.
- How to publish to the artifact: `docs/publishing.md` (the publish-the-file route, new in chat 15).

## The move to disk is finished (chat 16, 11/11)

Everything is in the repository: record, tooling, page code, `build/build.sh`, 9 files in
`build/scripts/`, 29 in `build/source/`. The scripts and tables came from Lief's claude.ai account data
export (`projects-000.zip`, ignored by git; it holds his other projects too and can be deleted), written
byte for byte from `projects/01a1b27f-...json`. No content passed through a chat.
**Proof:** a real `./build.sh` in a scratch copy reproduced `build/work/data2.js` exactly
(sha256 `a1f6f7de...194b956`). `baseline` is recorded in `publishes.tsv`, so `import:` commits are closed for good.
The claude.ai project docs are now dead copies. `build.sh` does `rm -rf work` and writes
`build/pto-planner.html`: run it in a scratch copy, or expect `build/work/` to be rebuilt in place.
Data items that were pinned in chats but never added to the tables are still to be caught up.

## Known gaps — read before doing page work

1. **Page code, tables and build scripts are all in** (see above). `build/page/PATCH-v0.3.k.md` is retired.
2. **`build/work/data2.js` is a build product held as source for now.** It is the 411 KB data block
   as published at v0.3.l, one of three lines about 395 KB long. Never print it. Once the tables and
   scripts land and a real `./build.sh` reproduces it, decide whether it stays tracked.
3. (closed in chat 16: tables and scripts imported.)
4. (closed in chat 16: `baseline` is tagged; `import:` commits are refused.)
5. **Lief tested v0.3.m on 11/11: "All functions operational and tested."** His review produced five
   rows, PTO-112 to PTO-116, logged with no action taken. Inside the Claude artifact viewer, browser
   storage is less dependable than on an ordinary site and can come back empty.
6. **The engine test covers the engine only.** `tools/tests/run` (PTO-111) checks eight settled
   figures on every commit. The headless page test written for PTO-009 ran in the cloud workspace and
   was not kept; the hook did not run it while the repository was on Lief's computer. Since chat 20 the session runs in the
   cloud workspace, where playwright and Chrome are, so it could be rebuilt and kept under `tools/tests`.
7. (closed in chat 17: private GitHub remote, pushed from this shell. See Next steps 3.)
8. **`docs/` is verbatim from the chat-13 STATE.md.** Where a line there conflicts with `README.md`
   (the old opening procedure, "do not regenerate the workbook", the four-files rule), `README.md`
   wins. Superseded sections are under `docs/history/`. Correct a doc when it is next touched.
9. **`Claude outputs/` is ignored by git** (added to `.gitignore` in chat 15 so the tree can close
   clean). Its contents were not read or changed.

## Next steps

**PTO-117 is Done: built in chat 18, live as v0.4.f, confirmed by Lief ('All changes and behaviors approved').**
The ladder engine (`ladderFor`, `breakAt` between the ENGINE markers, fixtures rewritten) reproduced every hand-worked
acceptance date. The card took five rounds with Lief in chat 18 (dots, bars, chevrons, chevrons clickable by shape,
then colours); every round is an entry in `decisions/PTO-117.md`. As it stands: one card per anchor; three interlocking
30px chevrons a side, clickable by their shape; FILL MEANS TAKEN; a tap takes; the outermost filled chevron steps down
and stepping below the first paid step gives the break back; the centre takes or gives back; centre and chevrons share
one colour language (half tint on hover, solid when taken); nothing is drawn as set on an untaken card; no year on the
date line; left panel default width 356px. The only card state is `SUGPICK`.
SETTLED by Lief in chat 18: v0.4.e as a whole ('All changes approved'); the third rung on Sat/Sun; over-balance steps
(nothing stops you); no card for an ordinary PTO day; keyboard focus previews; old engine picks dropped from the card
with their days kept; the Christmas / New Year's duplicate; defaults 1, 3, 5 and 7 (7 on Claude's reading that the
saved PTO days are the step positions).
Also approved with v0.4.f: on an untaken card, a first tap on a chevron takes the break up to that chevron and
nothing on the other side. Nothing in PTO-117 is open.
The page test used in chat 18 (playwright, cloud workspace, the staged `out/pto-planner.html`) was not kept; the
assemble step is two string substitutions, template `/*SCRIPT*/` then script `/*DATA*/`, and reproduces the live sha256.
`mockups/` (two files, private artifact https://claude.ai/artifact/VbCfHLKuNmJaVzEkpbHVQP, slug
`e7865b3d-7e92-4505-bd93-41387f16de7c`) predates the ladder model and is history only.

**Chat 21 starts here. 0.4 in Lief's order (set at the close of chat 18): PTO-097 first, then PTO-012, then PTO-095.**
PTO-097 (Personal Reminder rows as blocks) was built in chat 19 to Lief's own layout and is live as v0.4.g,
**awaiting his review**; see `decisions/PTO-097.md`. Chat 20 changed no page code (it moved the record to GitHub).
The next publish label is v0.4.h. Chat 18 ran five publish rounds on one row; Lief reviews
on the real page, so publish early and expect rounds. Done in chat 17: 0.3 closed; PTO-044 (remote, MIT
`LICENSE`, `docs/rollover.md`); PTO-120 (v0.4.a, a page-code change in `EXTRA_DEF`). PTO-102 merged into
PTO-117. PTO-113 and PTO-114 moved to 0.8. PTO-112 Rejected (current controls suffice).

**GitHub is the record since chat 20 (11/13).** Open, publish and close are in `README.md`. Proved in
chat 20: a cloud clone builds `pto-planner.html` and `data2.js` byte for byte (sha256 equal to Lief's
disk), the hooks and the engine test run there, and `git push origin main` is accepted. A tag push is
refused with 403, which is why publishes moved to `publishes.tsv`.
The fine-grained token in `.git/github-token.txt` on Lief's disk is no longer used; he can revoke it.

**Standing notes**
- Untested until chat 21: that `add_repo` at session open raises no prompt when Lief is away.
- `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is UNTESTED.
- Data side, still open: decide whether `build/work/data2.js` stays tracked now that `./build.sh`
  reproduces it, and catch up the pinned data items.
- PTO-119 was confirmed as a whole ("v0.3.p is correct"); its two readings (Wed/Sun for his "Wed/Sat";
  the week boundary on schedules without Sunday off) were never discussed separately. PTO-117 replaces
  that card, so they matter only if the old engine is ever restored.
- The mockup assembly and publish route is `docs/publishing.md`; the headless page test runs in the
  cloud workspace from the staged file (playwright and Chrome are there, not on Lief's computer).
