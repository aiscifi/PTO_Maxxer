<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, 2026-11-10. -->

## Page-code data debt — seven exceptions, all closed (PTO-250, chat 72)
The rule is that all data lives in `build/source/*`. Seven exceptions sit in `page/script.js`, each
added because a table could not be rebuilt in a page-code-only session:

| # | what | row | added |
|---|---|---|---|
| 1 | ~~`DROP_TAIL`~~ — moved to `build/source/short_names.tsv` at v0.7.b (PTO-155, chat 34) | PTO-066 | chat 11 (first numbering) |
| 2 | ~~`BANK_ICON`~~ — holiday-to-icon map | PTO-085 | chat 15 (first numbering) | Moved to the `holiday` rows of `icons.tsv` at v0.7.65 (PTO-090). |
| 3 | `EXTRA_DEF` — three computed employer holidays (five until PTO-120) | PTO-053 | chat 10 (s2) | Moved to `employer_days.tsv` at v0.7.n (PTO-170). |
| 4 | `PKGS` — the four package day-sets | PTO-053 | chat 10 (s2) | Moved to `packages.tsv` at v0.7.n (PTO-170). |
| 5 | ~~bridge override~~ | PTO-096 | chat 10 (s2) | Gone with the card ladder; `default_bridge` removed (PTO-250, chat 72). |
| 6 | ~~the gap limit's use as the suggestion cost ceiling~~ | PTO-096 | chat 10 (s2) | Gone with the card ladder (PTO-250 check, chat 72). |
| 7 | ~~`maxSpan`~~ | PTO-110 | chat 13 | Gone with the card ladder (PTO-250 check, chat 72). |

**Chat 17 said a third should be resisted; four more arrived in one session. Chat 11 declined a
seventh and chat 12 declined an eighth** — the named-move set is structure, not tuned data, and the
marginal-gain threshold is a plain `> 1`, not a constant. **Chat 13 then took the seventh**, with its
reason recorded rather than argued away: "about two weeks" is a human unit and has no structural
expression, so `maxSpan` is a tuned number like `maxGap` and sits beside it. All seven migrate at 0.7.
