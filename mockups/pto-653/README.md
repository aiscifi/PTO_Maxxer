# PTO-653: the Compare mode, dark mockups of 12/31/2026

Drawn on the real page: v2.2.40 with the branch `pto-607-v2` merged and the mode added. Nothing here is built or approved.
`page.diff` is all of that against commit d3a1cc9849a6. To draw them again, in a worktree of that commit, never on `main`:

    git worktree add --detach /tmp/mock d3a1cc9849a6 && cd /tmp/mock && git apply <repo>/mockups/pto-653/page.diff
    PAGE=/tmp/mock/tools/tests/ui-lib.js OUT=/tmp/out/ node <repo>/mockups/pto-653/mock.js

The plans where Auto Maxxer serves two Cals are a rough trial (shared weeks first), not the engine. Auto Maxxer Plans and its switches are drawn on and do not work.
