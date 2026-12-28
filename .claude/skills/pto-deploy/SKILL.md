---
name: pto-deploy
description: Deploy a published PTO Maxxer page to ptomaxxer.com and verify it. Use only when Lief says deploy.
---
# Deploy the page

"Publish" updates the preview artifact (skill `pto-publish`); "deploy" updates ptomaxxer.com (Lief, chat 73). A deploy takes
a label already published and checked on the artifact. Cloudflare serves the Worker `pto-maxxer` (`wrangler.jsonc`, static
assets in `site/`) and deploys on a push to main that changes `site/*` or `wrangler.jsonc`.

1. The working tree is clean. `tools/deploy <label>` runs all the checks on that label (about four minutes; not on one that was live before), rebuilds that label's commit (from PTO-330 the typefaces and jsPDF as files of the host), writes `site/index.html`, adds the line to
   `deploys.tsv`, stages both and prints the sha256.
2. Commit `chore: deploy <label>`, `git pull --rebase origin main`, `git push origin main`.
3. Verify once Cloudflare's build is done (a minute or two): `https://ptomaxxer.com/` serves the printed sha256, the
   `_headers` lines are on the response, `/contact` and `/privacy` serve the page, `www` and `http` redirect to
   `https://ptomaxxer.com/`. The cloud shell may not reach the site; use device_bash (`curl`) or the built-in browser.
4. Tell Lief the label and the result of step 3. `deploys.tsv` holds the deployed label; `STATE.md` is not edited for a deploy.

Rollback: `tools/deploy <earlier label>`, or Cloudflare's dashboard (the Worker, Deployments, roll back).
`build/static/_headers` (copied to `site/` at a deploy, PTO-330) holds the security policy that enforces "nothing leaves the browser": a change to the page that needs a new
source (a font file, an image, a script) needs a line there too, or the browser refuses it.
