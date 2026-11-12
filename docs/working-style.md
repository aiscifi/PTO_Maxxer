<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Working style for this project
Terse deltas; batch mechanical changes and report one-line results; present rendered results for
judgment calls; no mid-task questions (most reversible default, list assumptions at the end);
"candid" not "honest"; **US spelling, US date format and imperial units — Lief, chat 13: sentence
blending is fine, unit and date blending is not**; **get Lief's go-ahead before starting work**; flag context load and recommend a
fresh chat when warranted; update this file at session close; diff feature lists when rewriting it.

**Agents are good for research** — the ptomaximizer evaluation took 3 minutes, the employer-holiday
survey about 3.5 — **but cannot touch project files. Do not delegate file fetching.**

**What works, across four sessions.** Lief reviews after every publish and reports in numbered lists;
each round is coded, verified, published, and the two page files written back, in one turn. Where his
instruction and the measured behaviour disagree, measuring first and reporting the cause has been
faster than implementing the stated fix, every time it has come up.

**What chat 11 added.** Both reported defects turned out to be recorded design rather than new faults.
**Reading the record before measuring the code found both causes before any fetch.**

**What chat 12 added.**
1. **State the reading taken, in one line, before building.** Lief's ruling named a *card set*; the
   rule that produces it had to be inferred. Stating "this is a marginal-gain rule, measured step to
   step" up front made it correctable in a sentence rather than in a round.
2. **Verify without the data.** Two small harnesses (see *Build*) replaced the whole lift-and-reassemble
   procedure and caught a defect the measurement could not.
3. **Publish incrementally.** `edit_version` lets a session publish each piece as it lands instead of
   accumulating a working tree that dies with the session.

**Three process changes Lief asked for, in force from chat 11:** render two or three variants in one
image for any new visual element; state the reading taken when an instruction has more than one;
screenshot every visual change before presenting it. The durable half is PTO-108.

- **"Implement" means publish** (Lief, chat 16, 11/11/2026): "When I say implement - I always mean publish, unless otherwise stated." Code, commit, publish, tag.
