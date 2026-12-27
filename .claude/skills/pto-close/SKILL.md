---
name: pto-close
description: Close a PTO Maxxer session - record checked, everything pushed, workbook sent. Use only when Lief's message says to close, end or wrap up the chat, or to write state. Never after a build, and never on Claude's own judgment.
---
# Close the session

1. Everything built is published (`pto-publish`).
2. `python3 tools/pto check` passes.
3. Everything this session leaves for the next one is in the record: open work and unanswered proposals in the row's
   `decisions/` file, and source or mockup files in the repository. `STATE.md` changes only if a hold, the artifact or a known
   gap changed.
4. Commit, `git pull --rebase origin main`, `git push origin main`. `git status -sb` shows a clean tree and no "ahead".
5. If a backlog row changed in the session: `python3 tools/pto report`, and send `out/pto-planner-backlog.xlsx` to Lief in
   the chat (`out/` is not tracked).
6. The closing message: what was published, the assumptions made, and a very brief introduction to the next chat. No handoff
   document: the record is the handoff.
