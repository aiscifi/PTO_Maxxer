// PTO-495 (chat 99): the linter tools/tests/run applies to build/page/script.js on a commit that changes the page. ESLint's own
// rules only (the workspace has eslint and not @eslint/js): no undefined name, nothing unused, no repeated key and the like.
// The page's globals are Chrome's (browser-globals.txt, read from a blank page once) and the data block's top-level names.
import fs from "node:fs";
const here = new URL(".", import.meta.url).pathname, g = {};
for (const n of fs.readFileSync(here + "browser-globals.txt", "utf8").split("\n").filter(Boolean)) g[n] = "readonly";
for (const m of fs.readFileSync(here + "data-2027-2028.js", "utf8").match(/^const [A-Za-z_$][\w$]*/gm) || []) g[m.slice(6)] = "readonly";
const E = "error";
export default [{ files: ["**/*.js"], languageOptions: { ecmaVersion: "latest", sourceType: "script", globals: g },
  rules: { "no-undef": E, "no-unused-vars": [E, { args: "none", caughtErrors: "none" }], "no-dupe-keys": E, "no-unreachable": E,
    "no-redeclare": E, "no-dupe-args": E, "no-const-assign": E, "no-func-assign": E, "no-self-assign": E, "no-unsafe-finally": E,
    "no-dupe-else-if": E, "no-duplicate-case": E } }];
