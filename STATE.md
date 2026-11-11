# STATE — PTO Planner

Chat: 15

One page, maintained by Claude at session close. Procedure and rules are in `README.md`.
Rows, statuses and the current version are **not** restated here: run `python3 tools/pto orient`.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.3.l**, version id `1794367055-4bf5`. The next publish label is **v0.3.m**.
- How to publish to the artifact: `docs/publishing.md`.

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
5. **The saved file carries no version label.** That it is v0.3.l rests on Lief having saved the live
   artifact, and on the engine in it reproducing every v0.3.l figure in `decisions/PTO-110.md`.
6. **The engine test covers the engine only.** `tools/tests/run` (PTO-111) checks eight settled
   figures on every commit. The headless page smoke test in `docs/build.md` is still manual and has
   not been rebuilt here.
7. **No copy off this machine.** The repository is in `Downloads` on one computer. A private GitHub
   remote (PTO-044) is the fix; whether this environment can push is untested.
8. **`docs/` is verbatim from the chat-13 STATE.md.** Where a line there conflicts with `README.md`
   (the old opening procedure, "do not regenerate the workbook", the four-files rule), `README.md`
   wins. Superseded sections are under `docs/history/`. Correct a doc when it is next touched.
9. **`Claude outputs/` is ignored by git** (added to `.gitignore` in chat 15 so the tree can close
   clean). Its contents were not read or changed.

## Next steps

1. PTO-009: one question is still open before coding — what the third press of a save button does.
   See `decisions/PTO-009.md`. Not started; chat 15 stopped here as instructed.
2. Land the tables and scripts (gap 3), then `git tag baseline` and `tools/pto tag v0.3.l`.
3. Then 0.3 closes: `python3 tools/pto close-version 0.3`.
4. Look at the v0.3.l PTO Maxxer cards on screen (MLK should read 4 / 9 / 10 / 16) — carried over
   from chat 13, still not done.
