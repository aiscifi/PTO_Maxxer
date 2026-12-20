<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## UX invariants
Derived from the review rounds that produced 0.2 and 0.3, each line from something that actually went
wrong. **Check a visual change against this list before presenting it.** This is not a style guide and
should not grow into one.

1. **A control shows its state without hover.** The reminder pill was restyled five times because its
   resting appearance did not say which state it was in.
2. **Fill means "the user chose this", not "this is on".** Equivalent states look alike; a default and
   an explicit choice do not.
3. **One concept, one colour.** Holiday slate, personal pink, break green, PTO fill, selection amber.
   Beyond the balance is yellow with a dark edge (`--ovr`, PTO-416); red (`--warn`) is a Confirm, an invalid entry or an error, and carryover that will expire: the clock before its figures (the figures themselves until v2.0.35; Lief, chat 93: a red figure reads as a defect), its day on the calendar, its line on the Timeline (PTO-038, Lief, chat 92).
4. **Nothing moves when state changes.** Reserve the space, fix the width, or remove the element.
   *(The tally box's `min-width` is this rule as much as it is legibility.)*
5. **Ask whether an element should exist before refining it.** Two rounds went into making the group
   tally stop shifting the list; the right answer was to delete it.
6. **When two requests conflict, say which won and why.**
7. **Check dark theme before saying it is done.** Lief reviews in dark, and will do so until the toggle
   persists.
8. **At 11px only bold silhouettes survive.** Detail reads as a smudge.
9. **Measure the box before adding space.** Padding cannot fix an overflowing flex row.
10. **Derived state cascades; held state does not.** Anything mutually exclusive must hold its choice
    rather than infer it.
11. **All data lives in tables.** Seven exceptions sit in page code. Chats 11 and 12 each resisted a
    seventh; chat 13 took it for PTO-110 and said so. The test is not "never" but "named, with its
    reason, on this list".
12. **A rule Lief set is not a bug.** When behaviour looks wrong but matches a recorded decision,
    report it and offer the reversal — do not quietly overturn it.
13. **When a control resists its third restyle, the question is the states, not the styling.**
14. **Measure before agreeing or disagreeing.** Three times a reported defect had a different cause
    than either of us expected, and measuring first was faster than implementing the stated fix.
15. **A disabled control is a blocked action.** PTO-058 forbade blocked selections from chat 8, and
    over-budget cards were disabled for five versions regardless.
16. **An ordering heuristic needs its tie-break stated.** *(Superseded in practice by 22: the right
    answer was to stop ordering a ladder and generate named answers instead.)*
17. **A near miss is worse than no option.** The dangle rule existed because an option one PTO day
    short of absorbing another day off reads as the tool having missed something. **Named moves
    deliver this structurally — whole runs only, so a near miss is never generated.**
18. **A figure must state its scope.** The PTO Maxxer tally reported both years summed while the
    header reported 2027 alone, so the same quantity read as 19 and as 9 in one viewport.
19. **When a fix applies to half the page, finish it or record the half.** The outward-walking search
    built for reminder anchors in v0.3.e was never wired to holiday groups, and four versions later
    the same defect was reported again as if it were new. **PTO-109 is the same shape in miniature:**
    group keys changed in v0.3.e and the cascade that read them was not updated, and it stayed broken
    for four versions because nothing failed loudly.
20. **Look at it; do not only measure it.** Twice in chat 11 a defect was plain in a screenshot and
    invisible in the numbers. Measurement answers a question you already thought to ask. A picture
    answers the ones you did not. Screenshot every visual change before presenting it.
21. **Reuse the page's own vocabulary before inventing.** The tally was drawn as a label inside a box
    when the masthead had been carrying a label above a box since 0.1. The inventory is `docs/patterns.md`
    (PTO-108, chat 28): find the element there before drawing a new control, and keep to its selected look
    and its scale (PTO-136). README "Session procedure" step 5 makes this part of every session. **Chat 12 did, and the
    box needed one round rather than three.**
22. **A rule that fires one scenario at a time is the wrong rule.** Three corrections to the
    suggestion ladder were each absorbed as another filter, and each one surprised a case that had
    been settled. The cause was a model mismatch — a cost ladder against a set of named moves — not a
    missing rule. **Acted on in chat 12: replacing the model removed four rules and reproduced every
    settled case.** When the third correction in a row lands on the same mechanism, stop adding rules
    and re-examine what the mechanism is modelling.
23. **Publish before the session ends.** Chat 11 left three finished pieces of work unpublished and
    all three were lost with its working tree. Verified-but-unpublished is not done.
