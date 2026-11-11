<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## READ THIS FIRST — the context problem and the route around it

### 1. The build tree cannot be fetched by a subagent
Subagents in this environment do **not** have the `Projects` tool and cannot retrieve it via ToolSearch;
the project docs are not mounted on disk either. Only the **main session** can call `project_read`, and
every call lands in the main chat's context. Confirmed independently three times.

### 2. The route is now page-code edits published in place
Lief sanctioned the page-code-only route in chat 10 — *"No sanctions required."* Chat 12 replaced its
mechanics: the published page is edited with `edit_version` rather than rebuilt from a lifted data
block. **The constraint is unchanged: the route is only valid while no data table has changed.** The
moment a table is edited, a real `./build.sh` is required and the full fetch problem returns.

### 3. What the route costs, and the debt it accumulates
**Watch the erosion.** Six exceptions to "all data lives in tables" now sit in page code; they are
listed under *Page-code data debt*. **Chat 11 declined a seventh and chat 12 declined an eighth** —
PTO-104's marginal-gain threshold is expressed in terms of the existing gap limit rather than as a new
tuned constant, and the named-move set is structure rather than data. Invariant 11 has held twice.

### 4. The durable fix is still on the table, and it is dated
**Lief, chat 11 — "Stay the course: Claude code will [be] implemented at 0.7 — PTO-009 is a minor
risk."** That settles it: the move happens at version 0.7, and PTO-009 is accepted as a risk rather
than a reason to move early.

**The forces in play, recorded because context-window relief is no longer the only one.**
1. **The data-debt ratchet is self-reinforcing.** Each exception can only be migrated by a real
   `./build.sh`, and each addition makes the 0.7 session larger.
2. **Defects that trace to a table are unfixable in-session.** PTO-099 and PTO-067 sit at 0.7 for that
   reason, not because they are low value. That quietly biases the work toward whatever is page code.
3. **There is no rollback point and no diff.** The artifact keeps a version list and nothing else.
   Recovery from a bad publish is re-reading and re-editing.
4. **Orientation costs ~25k tokens before any work**, and the documents keep growing because they are
   compensating for the absence of a repository. The documents are doing a repo's job.
5. **Subagents cannot reach project files**, so parallelism is available only for research.
6. **Chat 12 added a sixth: a session's work is lost if it is not published.** A repo would have held
   chat 11's engine; this file could only describe it.

**Standing recommendation, unchanged:** move `build/` to a real git repository and run the mechanical
half of this project in Claude Code at 0.7. **No worksheet row exists for this** — it is process and
tooling rather than a product feature, though PTO-044 (GitHub repo + license + rollover README) is its
deliverable half.

**What is on disk for the next chat: nothing.** A working tree does not survive the session.
**The project's `build/page/script.js` carries v0.3.j and is ONE VERSION BEHIND the artifact**, which
carries v0.3.k. Rather than re-emit a 64 KB file to close a 20-line gap, chat 13 recorded the exact
edits in **`build/page/PATCH-v0.3.k.md`**: fetch `script.js`, apply that patch, and the project copy is
current again. Do it in the next session that fetches the file anyway. Still missing from any session:
every file in `build/source/`.
