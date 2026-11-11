<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## OPENING PROCEDURE — run this, in this order

**This is the procedure that has now carried four sessions.** The cost of a session is almost entirely
its first few reads.

1. **Read `claude/STATE.md`, then the .xlsx Lief attaches.** That is the orientation. **Do not fetch
   `build/backlog/*.py`** — see the rule above. **Read `claude/pto-decisions.md` only when an item
   under discussion has a section there — it is ~122k and reading it speculatively costs a quarter of
   the session for nothing.** (Chat 12 did exactly that by mistake.)
2. **Decide whether a build is needed.** If the session is discussion or planning only, stop here.
3. **If building, fetch exactly two files and no others:** `build/page/template.html` and
   `build/page/script.js`, via `project_read`. They carry the **published** code.
   **Never `project_read` a file from `build/source/`.** `regional.json` alone is ~14k tokens and the
   full set is 150–250k.
4. **Edit those two files on disk, then publish the change to the artifact with
   `edit_version` string replacements. Do not fetch the data block at all.** See *Publishing* below.
   This replaces the chat 9–11 artifact-lift route and is strictly cheaper: the ~411 KB data block
   never enters the session, there is no split, no reassembly and no byte-compare to do.
5. **Verify before publishing**, with the two harnesses described under *Build*: a Node harness that
   runs the suggestion engine against a hand-built 2027 calendar, and a headless-Chrome smoke test of
   the whole page against a small synthetic data block. Neither needs the real data.
6. **Write the two page files back** with `project_write` + `local_path` — that costs no context, and
   it is what makes the published page recoverable next session.
7. **Keep going in the same session.** Batch every review round here. Before presenting any visual
   change, check it against the **UX invariants** below and screenshot it.

**The one stop condition:** if a `build/source/` table must change, none of this applies. That needs
the full fetch and a real `./build.sh`. **Eight items are waiting there at 0.7.**
