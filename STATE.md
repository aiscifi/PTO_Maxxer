# STATE — PTO Planner

Chat: 14

One page, maintained by Claude at session close. Procedure and rules are in `README.md`.
Rows, statuses and the current version are **not** restated here: run `python3 tools/pto orient`.

## The live page

- Private artifact: https://claude.ai/artifact/XqRHkaFR2WitFYTwmHpVJ5
- Canonical slug for publishing: `f9b4d44b-479c-48c8-a86d-7fb37a307b26`
- Live version: **v0.3.l**, version id `1794367055-4bf5`. The next publish label is **v0.3.m**.
- How to publish to the artifact: `docs/publishing.md`.

## Known gaps — read before doing page work

1. **`build/` is not in this repository yet.** Chat 14 measured the cost of pulling it out of the
   claude.ai project: `project_read` returns every file inline (one 50 KB table cost about 14k
   tokens), so the whole tree is roughly 150-250k tokens to read and as much again to write out.
   It was not attempted. Until `build/` lands, a feature commit cannot be made, because the hooks
   require one to change `build/`.
2. **Cheapest route for the page code:** Lief saves the live artifact page as an .html file into
   this folder. It holds the template, the script and the data block at v0.3.l, and the build's
   `assemble.py` is two string substitutions, so it can be split back into `build/page/template.html`,
   `build/page/script.js` and the data block on disk at no context cost. That also retires
   `build/page/PATCH-v0.3.k.md`, since the artifact is already at v0.3.l.
3. **The source tables and build scripts** (`build/source/`, `build/scripts/`, about 40 files) still
   live only in the claude.ai project. They are needed only for a real `./build.sh`, which is the
   0.7 bucket. They need a dedicated chat, or a download from the project page if one is available.
4. **`import:` commits are still open** for exactly this purpose and can only add files. Once
   `build/` is in, run `git tag baseline` and they close for good.
5. **No engine regression test yet.** `tools/tests/run` does not exist; the pre-commit hook runs it
   once it does. The Node harness and the settled card sets are described in `docs/build.md` and
   `decisions/PTO-110.md`.
6. **No copy off this machine.** The repository is in `Downloads` on one computer. A private GitHub
   remote (PTO-044) is the fix; whether this environment can push is untested.
7. **`docs/` is verbatim from the chat-13 STATE.md.** Where a line there conflicts with `README.md`
   (the old opening procedure, "do not regenerate the workbook", the four-files rule), `README.md`
   wins. Superseded sections are under `docs/history/`. Correct a doc when it is next touched.

## Next steps

1. Land the page code (gap 2), commit it as an `import:`, verify it against the artifact.
2. Land the tables and scripts (gap 3), then `git tag baseline` and `tools/pto tag v0.3.l`.
3. Rebuild the engine harness as `tools/tests/run` with the settled card sets as fixtures (gap 5).
4. PTO-009: one question is still open before coding — what the third press of a save button does.
   See `decisions/PTO-009.md`.
5. Then 0.3 closes: `python3 tools/pto close-version 0.3`.
6. Look at the v0.3.l PTO Maxxer cards on screen (MLK should read 4 / 9 / 10 / 16) — carried over
   from chat 13, still not done.
