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

**Chat 18 starts here: implement PTO-117 directly in the page. No further mockup.**
The specification is the LAST entry of `decisions/PTO-117.md` ("SPECIFICATION for chat 18"). Read that entry
and nothing earlier in the file unless a question sends you back. In short: one card per anchor, three pips
each side, an additive two-sided ladder that replaces the named-move engine, the first paid step pre-selected.
It is an engine change and Lief has acknowledged that.
1. Engine first: the ladder generator between the `// >>> ENGINE` markers plus rewritten
   `tools/tests/fixtures.json` from the acceptance cases in the specification. No interface change yet.
   The acceptance dates were worked out by hand; if the code disagrees, stop and show Lief.
2. Then the pips card, published as **v0.4.b** for his review. `v0.4.a` is the fallback tag.
3. Seven defaults in the specification are Claude's and unconfirmed: build them, list them as assumptions.
`mockups/` (two files, private artifact https://claude.ai/artifact/VbCfHLKuNmJaVzEkpbHVQP, slug
`e7865b3d-7e92-4505-bd93-41387f16de7c`) predates the ladder model and is history only.

**0.4 after PTO-117, in Lief's order:** PTO-012, then PTO-095. PTO-097 (reminder rows as blocks) is in 0.4 but
unplaced; Claude suggested doing it with the card work. Done in chat 17: 0.3 closed; PTO-044 (remote, MIT
`LICENSE`, `docs/rollover.md`); PTO-120 (v0.4.a, a page-code change in `EXTRA_DEF`). PTO-102 merged into
PTO-117. PTO-113 and PTO-114 moved to 0.8. PTO-112 Rejected (current controls suffice).

**GitHub.** `origin` is the private repo github.com/aiscifi/PTO_Maxxer. A fine-grained token is in
`.git/github-token.txt`, read by a credential helper in `.git/config`; never print it. Publish and close end
with `git push origin main --tags`, then `git status -sb` must show no "ahead".
**Push from this shell worked until about 16:00 on 11/12 and has been refused since** with 403 "Cowork
blocked this request: only git clone, git fetch ... not git push". That is the environment, not the token
(an expired token says "Invalid username or token"; then Lief makes a new one and overwrites the file).
Try the push every time. If refused, tell Lief the "ahead" count and he clicks Push origin in GitHub
Desktop. GitHub Desktop does not push tags, so after a publish also tell him the tag is local only.

**Standing notes**
- Git delete permission lapses during a long session. If a commit prints "unable to unlink", request it
  again, then remove `.git/*.lock`, `.git/objects/maintenance.lock` and `.git/objects/*/tmp_obj_*`.
- `docs/rollover.md` was written from the scripts, not from a run; dropping the first year is UNTESTED.
- Data side, still open: decide whether `build/work/data2.js` stays tracked now that `./build.sh`
  reproduces it, and catch up the pinned data items.
- PTO-119 was confirmed as a whole ("v0.3.p is correct"); its two readings (Wed/Sun for his "Wed/Sat";
  the week boundary on schedules without Sunday off) were never discussed separately. PTO-117 replaces
  that card, so they matter only if the old engine is ever restored.
- The mockup assembly and publish route is `docs/publishing.md`; the headless page test runs in the
  cloud workspace from the staged file (playwright and Chrome are there, not on Lief's computer).
