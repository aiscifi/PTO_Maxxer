# The look of a page change, checked before Lief is asked to look

Lief, 12/27/2026: a primary reason for handing Claude the work was to get out of inspecting tiny details "for stupid things like
plural mismatches and inconsistent titles". So a page change passes both steps below first (PTO-629).

## 1. The rules (`tools/tests/ui.js`)

Every state in `tools/tests/ui-states.js` is opened in Chrome and held to 15 rules: singular and plural; a name the page no longer
uses; title case; words cut or broken; a control covered or past the edge; the pointer; a control without a name or a hover;
contrast; the settings boxes' alignment, their feet included; small targets; the typeface on buttons and on percent signs; one name for a submenu at every width; a hover text far from the pointer, over its control or long;
one tab at the left, its own pane under it. The last is also checked on every run with the page in a frame that is narrowed and widened (about 5 seconds):
each state opens at its own width, so until v2.2.f nothing looked at the page after its window had changed size.

- **Only what the change touches is checked** (PTO-629; Lief, 12/27/2026: "Stop running the full check ... The time delay is unproductive"):
  `PTO_STATES=boost-open,boost-over PTO_CASES=FT3 git commit ...`, then `PTO_STATES=boost-open,boost-over sh tools/publish-prep <label>`.
  `PTO_STATES`: names in `ui-states.js`, every state the change can be seen in; the page empty and planned are always added.
  `PTO_CASES`: parts of case names in `page.js`, or `none`. A change to shared CSS or to a function many controls use names more of them.
  A commit opens the states at 1440 and 390 px in light, `tools/publish-prep` at four widths and in dark.
- The full set, `sh tools/tests/run --all` (about four minutes), runs only when Lief asks. No commit, publish or deploy starts it.
- By hand on the part in work: `node tools/tests/ui.js --only planned,shifts --at 1200`.
- **A new control, window or state goes into `ui-states.js` in the commit that builds it.** What is not listed there is not checked.
- A kind of fault that Lief or a reviewer finds, and that a rule can hold, becomes a rule. A renamed thing goes into its list of old names.
- A finding that is a decision of Lief's is exempted in the rule, with the row's number.

## 2. The review (fresh eyes)

Rules cannot say whether a screen reads well. Someone who did not build the change looks at pictures of it: a subagent, started new
(not a fork), told which screens changed but not what the builder thinks of them.

1. Commit nothing yet. Make the pictures: `node tools/tests/look.js out/look --only <states> --at 1440,390 --sheets`, again with
   `--dark`, and with `--theme <id>` where color changed. For a change that touches every screen, leave `--only` out.
2. Give the reviewer the brief below. One reviewer is enough.
3. Fix each finding or, where it is a recorded decision or wrong, say so in the row's record in a line. Look again at what was fixed.
4. Lief gets the result. A finding goes to Lief only when its answer changes how the product works or is a matter of taste between
   finished pictures.

**The brief.** "You are a demanding product designer seeing PTO Maxxer, a PTO planner, for the first time. Look at every picture in
<folder>. List what is wrong, unclear or inconsistent, most important first: wording, singular and plural, titles that differ from
each other or from their control, counts that disagree, states that cannot be told apart, controls that do not show they can be used,
alignment, spacing, cut or crowded text, contrast, things that look broken. For each: the picture, the place, what is wrong, a fix.
Compare the same thing across pictures. Report only what you can see; say when you are unsure. `docs/patterns.md` and
`docs/ux-invariants.md` hold the approved design: mark a finding that contradicts them as 'decided'. Propose no redesign. Change no
files."
