---
name: pto-close
description: Close a PTO Maxxer session - record checked, STATE.md rewritten, pushed, workbook sent. Use only when Lief ends the chat or asks for state to be written, never after a build.
---
# Close the session

1. Everything built is published (`pto-publish`). Verified but unpublished is not done.
2. `python3 tools/pto check` passes.
3. Rewrite `STATE.md`. It holds state only: the live label, its version id and the next label; where the next chat opens,
   in Lief's order; what waits on his word; the open gaps. It does not restate rules (`docs/pto-rules.md`), history (git and
   `decisions/`), row statuses (`pto orient`) or working style (`docs/working-agreement.md`). Keep it under 80 lines.
4. Commit it (`chore: STATE at the close of chat N`), `git pull --rebase origin main`, `git push origin main`.
   `git status -sb` shows a clean tree and no "ahead".
5. If a backlog row changed in the session: `python3 tools/pto report`, and send `out/pto-planner-backlog.xlsx` to Lief in
   the chat (`out/` is not tracked).
6. The closing message: what was published, the assumptions made, and a very brief introduction to the next chat. No handoff
   document: `STATE.md` is the handoff.
