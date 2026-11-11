## Page-code data debt — now six exceptions
**2026-11-10 (chat 10, session 2; reviewed chat 11)**

The project rule is that all data lives in `build/source/*`. Six exceptions now sit in
`build/page/script.js`, every one of them added because a table could not be rebuilt in a
page-code-only session, and every one individually defensible:

| # | what | row | added |
|---|---|---|---|
| 1 | `DROP_TAIL` — occasion names that lose their trailing word | PTO-066 | chat 11 (first numbering) |
| 2 | `BANK_ICON` — holiday-to-icon map | PTO-085 | chat 15 (first numbering) |
| 3 | `EXTRA_DEF` — five computed employer holidays | PTO-053 | chat 10 (s2) |
| 4 | `PKGS` — the four package day-sets | PTO-053 | chat 10 (s2) |
| 5 | the bridge override — `settings.tsv` says 5, page code uses **7** | PTO-096 | chat 10 (s2) |
| 6 | the dangle and ladder thresholds | PTO-096 | chat 10 (s2) |

**Chat 17 recorded "two is a pattern worth watching" and said a third should be resisted. Four more
were added in one session.** They were not resisted because the alternative was to stall 0.3 behind a
150–250k-token table fetch, which is the trade the artifact-lift route exists to make. But the ratchet
only turns one way, and the 0.7 build is now carrying eight items rather than four.

**Chat 11 added a seventh candidate and declined it.** PTO-104's marginal-gain threshold would have
been a new tuned constant in page code; it is expressed in terms of the existing dangle and ladder
thresholds (#6) instead, so the count stays at six. Invariant 11 held once.

**The 0.7 bucket:** PTO-006, PTO-017, PTO-018, PTO-067, PTO-090, PTO-099, plus these six migrations
across four rows. That is the session where Claude Code earns its keep.
