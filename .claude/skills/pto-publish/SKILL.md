---
name: pto-publish
description: Publish the PTO Maxxer page to its Claude artifact and record the publish in the ledger. Use when Lief says build, implement or publish, once the code is committed.
---
# Publish the page

The label carries the backlog version being worked (Lief, chats 28 and 38): `v0.7.56`, then `v0.7.57`. A new version starts at
`.a` and runs to `.z` (`v0.8.a` ... `v0.8.z`), then counts as a number (`v0.8.27`). Never `.aa` or `.z.1`. `pto orient`
names the next label. A lettered set shares its version's labels: 2.2A publishes as `v2.2.x`, promotion (2.4P) as `v2.4.x`.

1. Everything is committed and the working tree is clean. A feature commit carries `build/` and its `decisions/PTO-NNN.md`, and
   sets its row to `Built` (`pto set PTO-NNN status=Built`): live, waiting on Lief's check.
2. `sh tools/publish-prep <label>`. It builds with the label written into the page, writes `/home/claude/pto_publish/index.html`,
   restores the tree and prints the sha256. If it stops because the build changed tracked files (new event ids), commit them
   and run it again.
   It first runs the rules of `docs/ui-review.md` on the states the change touches: put `PTO_STATES=<states>` before it.
3. A visual change has passed the review of `docs/ui-review.md`, step 2, by someone who did not build it, and its findings are
   fixed or answered in the row's record. If not, do that before publishing.
4. `get_artifact` with the slug in `STATE.md`: note the live version id and the `read` value. `list_files`. Then
   `publish_files(slug, base_version, files=[{as: "index.html", path: "/home/claude/pto_publish/index.html"}, and one
   {as: "themes/<file>", path: "/home/claude/pto_publish/themes/<file>"} for each theme file], label, mode: "replace")`,
   with `shared_live` when `read` is not `owner`, and `artifact_title` when it is `public` (only `index.html`, without `mode`, where no theme file changed; if the client will not attach from there, copy the folder beside the clone) (PTO-532: the themes' pictures are files beside the page).
5. `list_files` again: its sha256 for `index.html` and for each `themes/` file must equal the ones from step 2. That is the
   proof the live page is the committed code.
6. `python3 tools/pto tag <label> --artifact <new version id>` writes the ledger line in `publishes.tsv` and commits it.
   `git push origin main`.
7. Tell Lief the label, what changed in one line each, and the assumptions made. `STATE.md` is not edited for a publish.

No page text passes through the chat. Git tags cannot be pushed from the cloud workspace (HTTP 403), so `publishes.tsv` is the
ledger; `git checkout <its commit>` restores any publish. `v0.4.a` is the fallback page.
