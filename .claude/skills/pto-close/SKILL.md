---
name: pto-close
description: Close a PTO Maxxer thread - record checked, everything pushed, workbook updated. Use when Lief accepts the thread's work or says to close it. A finished build is not a close.
---
# Close the thread

1. Everything built is published (`pto-publish`).
2. `python3 tools/pto check` passes.
3. Everything this thread leaves for another is in the record: open work and unanswered proposals in the row's
   `decisions/` file, and source or mockup files in the repository. `STATE.md` changes only if a hold, the order
   of page work, the artifact or a known gap changed. No row of this thread is left `In progress`.
4. Commit, `git pull --rebase origin main`, `git push origin main`. `git status -sb` shows a clean tree and no "ahead".
5. If a backlog row changed: `python3 tools/pto report`, and copy `out/pto-planner-backlog.xlsx` to the project files, `backlog/`
   (`out/` is not tracked).
6. The closing message: what was published, the assumptions made, and what is left open, with its row. No handoff document: the
   record is the handoff.
