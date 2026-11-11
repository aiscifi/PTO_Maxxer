# STATE — PTO Planner

Chat: 15

One page, maintained by Claude at session close. Procedure and rules are in `README.md`.
Rows, statuses and the current version are **not** restated here: run `python3 tools/pto orient`.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.3.m**, version id `1794375641-0805`, sha256 `61c9663d...c7257f4`, tagged `v0.3.m`.
  The next publish label is **v0.3.n**.
- v0.3.l is tagged on the import commit; the artifact reported the same sha256 as the saved file.
- How to publish to the artifact: `docs/publishing.md` (the publish-the-file route, new in chat 15).

## Known gaps — read before doing page work

1. **The page code is in; the tables and build scripts are not.** `build/page/template.html`,
   `build/page/script.js` and `build/work/data2.js` were split from the saved live page in chat 15
   and reassemble byte-identically (`archive/v0.3.l/proof.txt`). Feature commits are now possible.
   `build/page/PATCH-v0.3.k.md` is retired: it was never imported and the script is already at v0.3.l.
2. **`build/work/data2.js` is a build product held as source for now.** It is the 411 KB data block
   as published at v0.3.l, one of three lines about 395 KB long. Never print it. Once the tables and
   scripts land and a real `./build.sh` reproduces it, decide whether it stays tracked.
3. **The source tables and build scripts** (`build/source/`, `build/scripts/`, about 40 files) still
   live only in the claude.ai project. They are needed only for a real `./build.sh`, which is the
   0.7 bucket. They need a dedicated chat, or a download from the project page if one is available.
   `assemble.py` was read in chat 15 (four lines, two substitutions) but not written to disk.
4. **`import:` commits are still open** for gap 3 and can only add files. Once the tables and scripts
   are in, run `git tag baseline` and they close for good.
5. **Lief tested v0.3.m on 11/11: "All functions operational and tested."** His review produced five
   rows, PTO-112 to PTO-116, logged with no action taken. Inside the Claude artifact viewer, browser
   storage is less dependable than on an ordinary site and can come back empty.
6. **The engine test covers the engine only.** `tools/tests/run` (PTO-111) checks eight settled
   figures on every commit. The headless page test written for PTO-009 ran in the cloud workspace and
   was not kept; the hook cannot run it, because Lief's computer has no Chrome for it to drive.
7. **No copy off this machine.** The repository is in `Downloads` on one computer. A private GitHub
   remote (PTO-044) is the fix; whether this environment can push is untested.
8. **`docs/` is verbatim from the chat-13 STATE.md.** Where a line there conflicts with `README.md`
   (the old opening procedure, "do not regenerate the workbook", the four-files rule), `README.md`
   wins. Superseded sections are under `docs/history/`. Correct a doc when it is next touched.
9. **`Claude outputs/` is ignored by git** (added to `.gitignore` in chat 15 so the tree can close
   clean). Its contents were not read or changed.

## Next steps

1. **The PTO Maxxer review (Lief, 11/11).** He found two more wrong card sets (PTO-115, PTO-116) and
   does not trust that these are the last: "This needs a thorough approach and dedicated attention
   ... to get to a point of 100% confidence." A dedicated chat. Before any rule changes: confirm the
   schedule in both rows (his figures match Wed/Sun, he wrote Mon/Wed) and how he counts a span (his
   counts are one less than the page's inclusive count). Then the approach is to stop testing chosen
   cases: write down the rules a correct card set must obey, and check every schedule against every
   anchor in the harness, so a violation is found by the machine rather than by Lief.
2. Lief moves the tables and scripts into `build/source` and `build/scripts`. Then: commit as
   `import:`, `git tag baseline`, and try a real `./build.sh` against `build/work/data2.js`.
3. 0.3 is open again: PTO-115 and PTO-116 are filed against it. Then `python3 tools/pto close-version 0.3`.
   Lief's plan is all code on this drive under git before 0.4 starts.
4. Git delete permission lapses during a long session (twice in chat 15). If a commit prints
   "unable to unlink", request it again, then remove `.git/*.lock` and `.git/objects/*/tmp_obj_*`.
