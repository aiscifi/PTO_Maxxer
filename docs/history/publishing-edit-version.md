<!-- Retired in chat 22, 11/13/2026. Publishing is docs/publishing.md. Kept for the record only. -->

## The chat-12 route (edit_version), kept for small fixes, and the one trap in it

```
mcp__claude-artifacts__edit_version(slug, base_version, label, edits=[{old_text, new_text}, ...])
```

- **The slug is the canonical UUID `f9b4d44b-479c-48c8-a86d-7fb37a307b26`**, not the short link id
  `XqRHkaFR2WitFYTwmHpVJ5` from the URL. `get_artifact` accepts either and returns the canonical one.
- `base_version` must be the live version id. Every call returns the new one; chain them.
- Each `old_text` must occur **exactly once** in the whole document, data block included. Code with
  punctuation is safe; a bare word is not.
- **If any edit in a call fails to match, nothing is published.** That is a safe failure mode: fix the
  string and resend. It also means you can send ten edits and get one atomic publish.
- **Keep edits small and split a long replacement into several.** The error names the failing index,
  which is the only way to find a transcription slip in a 90-line block. Chat 12 lost four rounds to
  one long edit before splitting it.
- **THE TRAP — a literal `·` in the source cannot be matched.** The page code writes the middot
  separator as the escape `·` inside template literals. Every attempt to put that sequence into
  an `old_text` failed, whatever the escaping; the backslash does not survive the call. **Work around
  it by splitting the edit either side of the escape** so the six characters never appear in an
  `old_text`. Two residue comment lines in `script.js` exist only because of this and are deliberate:
  one at the end of `computeSugs`'s reminder loop and one after the tally block in `renderSugs`, each
  ending in a trailing `·`. **They are harmless, they are in the project copy too, and they must
  stay in step.** Anything new should use the character directly rather than the escape.
- To read part of the published page without pulling the data block into context, use
  `read_file(slug, path: "index.html", offset, limit)` — the offsets are **lines**. The data block is
  only **2 lines**, but they are ~411 KB, so never read a range that includes them. The script starts at
  published line 572, and published line = local `script.js` line + 571 **for v0.3.j**; v0.3.k added 20
  lines inside `movesFor`, so anything below the engine is shifted. The `// >>> ENGINE` marker sits at
  published line 1030 in v0.3.k.
