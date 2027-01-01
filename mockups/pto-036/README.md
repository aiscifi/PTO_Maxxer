# PTO-036: Share

Drawn on the real page (v2.2.40), dark. Nothing is built. The Compare tab here only marks the place; its design is PTO-653's.

    node mockups/pto-036/mock.js <folder>    # the screens and the four sheets
    node mockups/pto-036/measure.js          # link lengths, the plan read back in a new browser, what a server hears

`measure.js` holds a trial of the link's format (`pack`, `unpack`). What the build needs beyond it: a check of every value read from a link, as
`scnApply` does for a plans file, a limit on its size, and a message for a link that was cut.
