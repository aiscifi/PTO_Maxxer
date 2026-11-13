# STATE — PTO Planner

Chat: 17
One page, maintained by Claude at session close. Procedure and rules are in `README.md`.
Rows, statuses and the current version are **not** restated here: run `python3 tools/pto orient`.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.4.a**, version id `1794494934-f6c9`, sha256 `d8b060d8...c514aaa8`, tagged `v0.4.a`.
  The next publish label is **v0.4.b**. (v0.3.p was `1794491239-0cf7`, v0.3.o `1794459748-19d0`.)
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
7. (closed in chat 17: private GitHub remote, pushed from this shell. See Next steps 3.)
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
   **v0.3.o rewrote the card rules (PTO-116, PTO-118); Lief tested and confirmed them; both are Done.**
   No "Add a day" (a PTO day that connects nothing is not a card); NO STRANDING (a card grows to take a
   lone workday beside it); two centred fortnight cards, one per starting weekday; a PTO day already
   taken is a day off like a holiday. Details: `decisions/PTO-116.md`, `decisions/PTO-118.md`.
   **v0.3.p added PTO-119, "This week and next"** (Wed/Sun: Aug 15 to Aug 29 for PTO Tue Aug 17; May 9 to
   May 23 for a reminder on Wed May 12). In progress until Lief has looked. Two readings to confirm with
   him: he wrote "Wed/Sat" and the dates only fit Wed/Sun; and the week boundary on a schedule without
   Sunday off is "the first weekly day off counting from Sunday", which is Claude's choice.
   **0.3 is closed (chat 17, 11/12):** Lief wrote "v0.3.p is correct"; PTO-119 is Done and
   `pto close-version 0.3` moved 14 rows to the closed tab. The two readings above were not discussed separately.
   Most groups now show three two-week cards and up to 8 cards; PTO-117 is where that gets addressed.
   New rows from Lief, logged only: remove Good Friday and Easter Sunday from the Holiday list (0.4);
   consider a single-month calendar (0.8). Run `pto orient` for their IDs.
   PTO-117 (0.4) is his card-UX concept: recommendation in the middle, > and >> to add future blocks, the
   same on the left for past blocks. PTO-044 (GitHub remote) is in 0.4.
1. (done in chat 16: the PTO Maxxer review became the v0.3.o rule set above. The sweep-tool method was not built.)
2. (done in chat 16.) Next for the data side: decide whether `build/work/data2.js` stays tracked now that
   `./build.sh` reproduces it, and catch up the pinned data items.
3. (done in chat 17: 0.3 closed.) 0.4 is the current version. **Lief's order of work for 0.4:** PTO-044
   (GitHub) first, then PTO-120, then PTO-117 (PTO-102 merged in), PTO-012, PTO-095. PTO-097 is still in 0.4,
   unplaced in that order. PTO-113 and PTO-114 moved to 0.8; PTO-112 closed (Rejected: current controls suffice).
   **PTO-044 is Done (chat 17): remote, MIT `LICENSE`, `docs/rollover.md`.** `origin` is the private repo
   github.com/aiscifi/PTO_Maxxer. A fine-grained token is in `.git/github-token.txt`, read by a credential
   helper in `.git/config`; never print it. If a push fails with "Invalid username or token" the token has
   expired: Lief makes a new one and overwrites that file. **Push was refused late in chat 17** (about 16:05 on 11/12) after working all morning: the
   proxy answered 403 'Cowork blocked this request: only git clone, git fetch ... not git push'. That is the
   environment, not the token. Try the push each session; if it is refused, tell Lief the count from
   `git status -sb` and he clicks Push origin in GitHub Desktop (which does not push tags). **Publish and close end with**
   `git push origin main --tags`, then `git status -sb` must show no "ahead".
   `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is UNTESTED.
   **v0.4.a is PTO-120** (Good Friday and Easter Sunday out of the employer holiday list; a page-code
   change in `EXTRA_DEF`, not a table change).
   PTO-120 is Done (Lief, on v0.4.a).
   **PTO-117 is In progress. Lief chose Proposal B** (one card, arrows each side) and asked for it tuned to
   reach every break. The tuned mockup, `mockups/pto-117-b-tuned.html`, is live on the artifact below: three
   arrows a side reach 244 of 244 engine breaks. Waiting on his review of it; nothing is in the page yet.
   The earlier A/B/C comparison is `mockups/pto-117-cards.html`, its own private artifact https://claude.ai/artifact/VbCfHLKuNmJaVzEkpbHVQP
   (slug `e7865b3d-7e92-4505-bd93-41387f16de7c`); it is not the planner and never touches `build/`.
   Read the last two entries of `decisions/PTO-117.md` before anything else. Then PTO-012, PTO-095.
4. 0.4 rows from his v0.3.m review, no action taken: PTO-112 (carry base data into a fresh scenario),
   PTO-113 (scenario tabs polish), PTO-114 (mobile). PTO-114 has no defect list yet.
5. Git delete permission lapses during a long session. If a commit prints "unable to unlink", request
   it again, then remove `.git/*.lock` and `.git/objects/*/tmp_obj_*`.
