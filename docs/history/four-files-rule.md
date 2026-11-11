<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## The four files, and the rule that keeps them coherent (settled chat 13)

| file | holds | written |
|---|---|---|
| **the workbook** | the index — one line per row: ID, category, version, status, item, pointer | whenever a row is added or changes status |
| **`claude/pto-decisions.md`** | the why — one section per row, dated entries, newest last | whenever a decision is made or reversed |
| **`claude/STATE.md`** | the operating sheet — build and publish procedure, artifact ids, invariants, next steps | at session close |
| **`build/page/PATCH-*.md`** | transient — only the edits the project's `script.js` is missing | only when a publish outruns the project copy; **delete once applied** |

**ONE FACT, ONE HOME.** Status lives only in the workbook. Reasoning lives only in the decisions file.
Current version, ids and procedure live only here. Behaviour lives in the code. **The moment a fact
exists in two files, one of them is already wrong** — that is exactly how PTO-107's worksheet note came
to say marginal gain was the surviving rule after v0.3.l had replaced it with the dangle rule.

**Two violations remain and are the agreed next cleanup:** this file's *Decisions (keep unless Lief
changes them)* section is a third copy of the decisions file, and the workbook's long Notes fields are
a second copy.

**PROPOSED, AWAITING LIEF'S GO-AHEAD — the split.** The root problem is that project docs here have no
diff and no patch: every edit is a full rewrite, so files grow (pruning costs the same as adding) and
updates get deferred to session close, which is how chats 11 and 12 lost work. The fix is not a better
format but **making each unit of record small enough that rewriting it is free**:
- one file per row, `claude/decisions/PTO-110.md`, 2–4 KB each — the filename is the cross-reference;
- workbook rows become one line plus a pointer;
- this file shrinks to one page: build, publish, ids, invariants, next steps.

Expected effect: `pto-decisions.md` 122 KB in one file becomes ~37 files averaging 3 KB, and orientation
drops from ~25k tokens to ~5k. **Lief has not yet authorised this.** Offered for now or at 0.3 close.
