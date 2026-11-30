---
name: pto-close
description: Close a PTO Maxxer session - record checked, STATE.md level, pushed, workbook sent. Use only when Lief's message says to close, end or wrap up the chat, or to write state. Never after a build, and never on Claude's own judgment.
---
# Close the session

1. Everything built is published (`pto-publish`).
2. `python3 tools/pto check` passes.
3. `STATE.md` is level: the live label, its version id and the next label; where the work stands, in Lief's order; what waits
   on his word; the known gaps. State only, as its first lines say.
4. Commit it (`chore: STATE at the close of chat N`), `git pull --rebase origin main`, `git push origin main`.
   `git status -sb` shows a clean tree and no "ahead".
5. If a backlog row changed in the session: `python3 tools/pto report`, and send `out/pto-planner-backlog.xlsx` to Lief in
   the chat (`out/` is not tracked).
6. The closing message: what was published, the assumptions made, and a very brief introduction to the next chat. No handoff
   document: `STATE.md` is the handoff.
