<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Next steps — chat 14

**0.3 has one row left. Everything below is small.**

1. **Look at the v0.3.l PTO Maxxer cards.** The browser pane is signed in now (Lief did it in chat 13)
   and the page loads clean, but the card list has not been read on screen — the pane was too small.
   Open PTO Maxxer at the defaults (Sat/Sun, Federal, 10 days) and confirm **MLK shows 4 / 9 / 10 / 16**
   and that four cards in one group do not overflow the 520px panel. That is invariant 20 for PTO-110.
2. **Decide the file split** (the proposal above this file's OPENING PROCEDURE). Lief asked for it to be
   put to him: do it now, or at 0.3 close with the batch row migration. ~30 minutes, mechanical.
3. **PTO-009 — code it.** The shape is settled; the full record is `pto-decisions.md` PTO-009. Summary:
   three buttons, two modes each (press stores, press again restores), each with a default name and an
   inline rename like the break cards; payload is substance not form, plus the years it was saved for;
   a footer disclaimer line rather than any interrupting notice; a confirm on the overwrite path.
   **One thing is NOT settled and must be before coding:** two modes describe three situations — empty,
   stored, just-restored — so what press-3 does is open. Put it to Lief as a single question.
4. **Then 0.3 closes.** Its nine rows move to the Closed tab in one pass, per the batch rule.
5. **Bring `build/page/script.js` current** whenever it is next fetched for a build: apply
   `build/page/PATCH-v0.3.k.md`, which carries both the v0.3.k and v0.3.l edits as exact string
   replacements, then delete that patch file. The project copy is at **v0.3.j**; the artifact is at
   **v0.3.l**. Chat 13 chose the patch over re-emitting 64 KB to close a 20-line gap.

**What chat 13 added to the working style.**
1. **Do the simple thing to the file in front of you.** Twice this session Claude rebuilt generator
   machinery when the task was "add one row". Lief: *"~20 minutes over the past two chats have been
   lost to that approach."*
2. **A rule that cannot separate two cases is the wrong rule.** Marginal gain survived three sessions
   because each correction looked local. The two cases in dispute were algebraically identical, so no
   arithmetic rule could ever have worked. When a rule needs an exception per scenario, change the rule.
3. **Write less into the record.** PTO-110's first write-up was ~900 words for a 20-line change.

**The 0.7 bucket is eight items**, all wanting the same real `./build.sh`: PTO-006, PTO-017, PTO-018,
PTO-067, PTO-090, PTO-099, plus the page-code data migrations — **six** exceptions across four rows
(PTO-066, PTO-085, PTO-053 twice, PTO-096 twice). **That is the session Claude Code is scheduled for.**

**Start-of-session procedure: see OPENING PROCEDURE at the top of this file.**
