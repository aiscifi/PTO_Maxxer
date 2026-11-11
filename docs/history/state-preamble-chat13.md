<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

# STATE — PTO Planner

Last updated: 2026-11-10, **at the close of chat 13**. 0.3 is built and published through **v0.3.l**.
Eight of 0.3's nine rows are Done; **PTO-009 (save this scenario) is the only one left, and Lief has
now settled its shape** — see the decisions file. Maintained by
Claude; one file, no per-chat handoffs.

**CHAT 12 SHIPPED v0.3.j, and it had to rebuild work that chat 11 had already done.** Chat 11 ended
with three things built, verified and *not published*; its working tree did not survive the session,
so they were lost. Chat 12 rebuilt them from this file and the decisions file, which is exactly the
scenario those documents exist for, and it cost most of a session. **The lesson is now a rule: publish
before the session ends, or treat the work as not done.**

**CHAT NUMBERING.** Earlier revisions counted up to "chat 17". Lief: *"The last chat was 9. This chat
is 10."* The historic labels inside the sections below are left exactly as written, because every
cross-reference in the worksheet and the decisions file points at them; the chat-10 second session is
tagged **chat 10 (session 2)**, then **chat 11**, and this session **chat 12**. Do not renumber the
history. Lief's Claude Code instruction is tied to **version 0.7**, not to a chat number — *"I meant
0.7 — my own context rot."*

**Version notation.** The iteration within a version is a **letter**: `v0.3.a`, `v0.3.b` … Lief's
reason: a number gives only nine clean iterations, because `v0.2.10` reads too much like `v0.2.1`.
The 0.2 labels already published keep their numeric form (`v0.2.0` … `v0.2.i`).
**The next publish is `v0.3.m`.** Nothing in the page displays a version.

**The worksheet is an .xlsx, and the CSV is gone (Lief, chat 11).** *"The CSV file is not easily read
in the chat sessions. An XLS file is. Prepare it in that format from now on."* Then, once the mirror
was explained: *"Unless it is used for Claude's internal purposes, only publish the PTO planner backlog
in XLSX format and abandon the CSV format."*

**How that works, given that a claude.ai project cannot store a binary file.** The workbook itself
cannot live in the project, so the **source** lives there instead and the workbook is generated from it:

| in the project | `build/backlog/rows_backlog_a.py`, `rows_backlog_b.py`, `rows_closed_a.py`, `rows_closed_b.py`, `howto.py`, `build_backlog.py` |
|---|---|
| **delivered to Lief** | `pto-planner-backlog.xlsx`, rebuilt and sent whenever a row changes |
| **gone** | `claude/pto-planner-backlog.csv`, deleted chat 11 |

`python3 build_backlog.py` from that directory writes the workbook. It refuses to write if any field
is non-ASCII (Excel reads a UTF-8 file as Latin-1 and produces mojibake), if an ID is duplicated, or
if a Status or Category is outside the allowed set.

**⚠ DO NOT REGENERATE THE WORKBOOK FROM THE `.py` SOURCE. Lief, chat 13:** *"Stop trying to rebuild the
backlog worksheet with python. ~20 minutes over the past two chats have been lost to that approach.
Use the workbook that I uploaded at the beginning of the chat and update it with the changes made
since the start of this chat. That's it."*

**The procedure is now: Lief attaches the .xlsx, Claude edits that file in place with openpyxl and
sends it back.** The `build/backlog/*.py` files still exist but are no longer the working route; do not
fetch them. **Two standing rules for every workbook change:**
1. **Sort by version, current version first** (0.3, then 0.4, 0.5 … 3.0), ID order within a version.
2. **Notes are short.** One line plus a pointer to `pto-decisions.md`. Lief, chat 13: *"the backlog
   worksheet should be a set of one-line items with categorizations and brief explanations for
   tracking purposes only. The meat can live in an .md file with a cross reference."* The long Notes
   fields on the older rows are legacy and get shortened as each row is next touched.
