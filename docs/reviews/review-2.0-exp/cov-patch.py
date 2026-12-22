"""Coverage of the named page cases (chat 98 review, T2). Run on a COPY of the repository, never in the clone:
    python3 cov-patch.py <copy>/tools/tests [/tmp/pto-cov.json]
    NODE_PATH=$(npm root -g) node <copy>/tools/tests/page.js --named
    COV=/tmp/pto-cov.json node cov.js
It wraps page-lib.js so every page starts V8 coverage and hands it over before a reload or a close (V8 forgets a script
once its page reloads, so the main page is read before its one reload)."""
import sys
d = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/pto-cov.json"
p = d + "/page-lib.js"; s = open(p, encoding="utf8").read()
a = "const page = await ctx.newPage(); page.errors = [];"
b = "return { browser, newPage, close: () => browser.close() };"
assert a in s and b in s, "page-lib.js has changed: find where a page is made and where the browser is closed"
s = s.replace(a, a + ' await page.coverage.startJSCoverage({ resetOnNavigation: false }); { const oc = page.close.bind(page), orl = page.reload.bind(page); page.close = async (...x) => { try { COV.push(await page.coverage.stopJSCoverage()); } catch (e) {} page._cv = true; return oc(...x); }; page.reload = async (...x) => { try { COV.push(await page.coverage.stopJSCoverage()); } catch (e) {} await page.coverage.startJSCoverage({ resetOnNavigation: false }); return orl(...x); }; }')
s = s.replace(b, 'return { browser, newPage, close: async () => { for (const q of pages) if (!q._cv) { try { COV.push(await q.coverage.stopJSCoverage()); } catch (e) {} } require("fs").writeFileSync(' + repr(out).replace("'", '"') + ', JSON.stringify(COV.map(l => l.filter(e => e.source && e.source.length > 500000).map(e => ({ len: e.source.length, at: e.source.indexOf("// ---------- taxonomy ----------"), functions: e.functions }))))); return browser.close(); } };')
s = s.replace("const NOW =", "const COV = [];\nconst NOW =", 1)
open(p, "w", encoding="utf8").write(s)
print("patched", p, "->", out)
