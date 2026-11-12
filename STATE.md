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

## The move to disk is finished (chat 16, 11/11)

Everything is on this drive under git: record, tooling, page code, `build/build.sh`, 9 files in
`build/scripts/`, 29 in `build/source/`. The scripts and tables came from Lief's claude.ai account data
export (`projects-000.zip`, ignored by git; it holds his other projects too and can be deleted), written
byte for byte from `projects/01a1b27f-...json`. No content passed through a chat.
**Proof:** a real `./build.sh` in a scratch copy reproduced `build/work/data2.js` exactly
(sha256 `a1f6f7de...194b956`). `git tag baseline` is set, so `import:` commits are closed for good.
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
   MEASURED, chat 16: in 75 of 231 holiday groups (21 two-day schedules x 11 holidays) the cheapest card
   dangles. Dropping it by rule would strip the entry option widely, and in some groups the next card costs
   7 PTO. Claude's advice to Lief: keep dangling 1-PTO cards; hide a 1-PTO card only when another 1-PTO card
   on the same anchor buys more. Awaiting his ruling on PTO-116.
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
2. (done in chat 16.) Next for the data side: decide whether `build/work/data2.js` stays tracked now that
   `./build.sh` reproduces it, and catch up the pinned data items.
3. 0.3 stays open until PTO-115 and PTO-116 are Done; then `python3 tools/pto close-version 0.3`.
   Lief's plan is all code on this drive under git before 0.4 starts.
4. 0.4 rows from his v0.3.m review, no action taken: PTO-112 (carry base data into a fresh scenario),
   PTO-113 (scenario tabs polish), PTO-114 (mobile). PTO-114 has no defect list yet.
5. Git delete permission lapses during a long session. If a commit prints "unable to unlink", request
   it again, then remove `.git/*.lock` and `.git/objects/*/tmp_obj_*`.
