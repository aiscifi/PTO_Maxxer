## Publishing — since chat 15: build on disk, publish the file

1. `cd build && bash build.sh` writes `build/pto-planner.html` (chat 20: the repository is cloned in the
   cloud workspace, so nothing is staged from Lief's computer).
2. Copy it to `index.html` in an empty folder under `/home/claude`, outside the clone (chat 16:
   `publish_files` refuses a path under `/tmp`). Then remove `build/pto-planner.html` and `git checkout build/work`.
3. `get_artifact` for the live version id, `list_files`, then `publish_files(slug, base_version,
   files=[{as: "index.html", path}], label)`.
4. `list_files` again: the sha256 it reports must equal `sha256sum` of that `index.html`. That is the
   proof the live page is the committed code. Then `tools/pto tag <label> --artifact <version id>`
   (a line in `publishes.tsv`, committed by the command), and push.

No page text passes through the chat. A headless page test (playwright and Chrome) can run in the cloud
workspace from the same file. The retired `edit_version` route is in `docs/history/publishing-edit-version.md`.
