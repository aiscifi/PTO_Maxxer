# STATE — PTO Planner

Chat: 16
One page, maintained by Claude at session close. Procedure and rules are in `README.md`.
Rows, statuses and the current version are **not** restated here: run `python3 tools/pto orient`.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.3.n**, version id `1794447039-b1a2`, sha256 `5395a29c...7d47abe`, tagged `v0.3.n`.
  The next publish label is **v0.3.o**. (v0.3.m was `1794375641-0805`.)
- v0.3.l is tagged on the import commit; the artifact reported the same sha256 as the saved file.
- How to publish to the artifact: `docs/publishing.md` (the publish-the-file route, new in chat 15).

## Where the move to disk stands (asked by Lief, 11/11)

**On this drive, under git:** the whole record (`backlog.tsv`, 124 `decisions/` files, `docs/`, this
file), the tooling and hooks (`tools/`), the page code (`build/page/template.html`, `script.js`), the
published data block (`build/work/data2.js`), the engine test, and tags `v0.3.l` and `v0.3.m`.
Everything needed to change the page, test it and publish it is here. Chat 15 did all three from disk.

**Still only in the claude.ai project:** `build/build.sh`, the 9 files in `build/scripts/` and the
roughly 33 in `build/source/`. They are needed only to regenerate the data block from the tables
(a real `./build.sh`, the 0.7 bucket). Nothing in 0.3 or 0.4 page work depends on them.

**How they get here.** No bulk download from the project page is documented (searched 11/11), so the
route is Claude reading each file with `project_read` and writing it to disk: 150-250k tokens, a chat
of its own. Lief has agreed to that route and said not to do it yet. The chat-15 line telling him to
"put the tables in build/source" assumed he had a way to fetch them; he does not, and that was
Claude's error. To try first in that chat: `project_read` writes a LARGE doc to a file instead of
returning it inline, which would cost no context for the big tables - untested.

**Not migrating:** `build/page/` in the project (older than the repo), `build/backlog/` (replaced by
`tools/pto`), `claude/` (already in `archive/chat13`). After the import and `git tag baseline`, the
project docs are dead copies and should be treated as such.

## Known gaps — read before doing page work

1. **The page code is in; the tables and build scripts are not.** `build/page/template.html`,
   `build/page/script.js` and `build/work/data2.js` were split from the saved live page in chat 15
   and reassemble byte-identically (`archive/v0.3.l/proof.txt`). Feature commits are now possible.
   `build/page/PATCH-v0.3.k.md` is retired: it was never imported and the script is already at v0.3.l.
2. **`build/work/data2.js` is a build product held as source for now.** It is the 411 KB data block
   as published at v0.3.l, one of three lines about 395 KB long. Never print it. Once the tables and
   scripts land and a real `./build.sh` reproduces it, decide whether it stays tracked.
3. **The source tables and build scripts are not here yet.** See the section above.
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

0. **Chat 16 implemented and published PTO-115 as v0.3.n** and, at Lief's instruction, nothing else in the
   engine. A new named move, "The week after", offered only where the anchor touches a holiday
   (`A.hol`, set in `computeSugs`). Wed/Sun MLK is now 4 / 8 / 8 / 12 / 15. The rule also adds cards he
   has not seen (Wed/Sun New Year's 6 for 3; other schedules): the list is in `decisions/PTO-115.md`.
   Lief confirmed it on v0.3.n; PTO-115 is Done. 0.3 now waits only on PTO-116.
   PTO-117 (0.4) is Lief's card-UX concept: recommendation in the middle, > and >> to add future blocks, the
   same on the left for past blocks. He kept the card format; the calendar-driven idea was set aside.
   NOT LOGGED, awaiting his word: Sat/Sun with a reminder taken as PTO on Tue Aug 10 offers 6 / 9 / 16 and
   no 4-day card (Aug 7 to Aug 10, adding Mon Aug 9). Cause: a workday anchor's core always runs FORWARD to
   the next day off; there is no move that reaches BACK to the previous one. Claude recommended a new row.
   PTO-116 is untouched. Found while reading the engine, NOT yet recorded in PTO-116: Nov 7 to Nov 21 is
   one run back and three forward, which the even-growth test (`|j - n| <= 1`) appears to reject, so the
   chat-15 line "both satisfy even growth as coded" looks wrong. Verify in the harness first.
   Rules B and C and the sweep method proposed in chat 16 were neither approved nor rejected.
   PTO-044 (GitHub remote) moved to 0.4.
   **Import route, tested in chat 16:** `project_read` returned `build/source/world.json` (about 30 KB)
   INLINE, about 20k tokens. The "large docs go to a file" hope is false at that size. Proposed to Lief
   instead: (a) try the claude.ai account data export, whose `projects.json` appears to carry project docs
   (sources conflict; costs no tokens to try); (b) failing that, read only the scripts and hand-kept tables
   and REGENERATE world.json, regional.json and astro.json with their scripts; either way the proof is a
   real `./build.sh` reproducing `build/work/data2.js`. Awaiting his choice.
1. **The PTO Maxxer review.** Lief found two more wrong card sets and does not trust that they are the
   last; he wants "100% confidence that it will offer the correct option for any scenario". Both rows
   are now unambiguous - read `decisions/PTO-115.md` and `decisions/PTO-116.md` first:
   - Schedule in both: **Wed and Sun off**. Spans are counted inclusively, as the page does.
   - PTO-115, MLK: add **8 days off for 4 PTO, Jan 17 to Jan 24**. True of every Monday holiday.
   - PTO-116, Veterans Day: target **5 / 5 / 8 / 12 / 15, the 15 at Nov 7 to Nov 21** (9 PTO). No 3.
   Proposed method, not yet approved by Lief: stop patching cases. He states the rules a correct card
   set must obey; the harness checks every weekly schedule against every holiday and a reminder on
   every day; he rules on violations by pattern; each ruling becomes a fixture. Both rows change
   settled behaviour, so `tools/tests/fixtures.json` changes in the commit that cites them.
2. **Import the tables and scripts** (section above), commit as `import:`, `git tag baseline`, then
   try a real `./build.sh` and compare its output with `build/work/data2.js`.
3. 0.3 stays open until PTO-115 and PTO-116 are Done; then `python3 tools/pto close-version 0.3`.
   Lief's plan is all code on this drive under git before 0.4 starts.
4. 0.4 rows from his v0.3.m review, no action taken: PTO-112 (carry base data into a fresh scenario),
   PTO-113 (scenario tabs polish), PTO-114 (mobile). PTO-114 has no defect list yet.
5. Git delete permission lapses during a long session. If a commit prints "unable to unlink", request
   it again, then remove `.git/*.lock` and `.git/objects/*/tmp_obj_*`.
