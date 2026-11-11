#!/usr/bin/env python3
"""One-off migration, chat 14 (2026-11-10): workbook + pto-decisions.md + STATE.md -> repo layout.

usage: migrate.py DECISIONS.md STATE.md BACKLOG.xlsx REPO_DIR
Kept in archive/migration/ as the record of how the split was done. Not for reuse.
"""
import os
import re
import sys
import openpyxl

dec_src, state_src, xlsx_src, repo = sys.argv[1:5]
STAMP = "2026-11-10"
NOTE_MAX = 200
ID = r"PTO-(?:\d{3}|X\d{2})"
problems = []


def w(rel, text):
    p = os.path.join(repo, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="") as f:
        f.write(text if text.endswith("\n") else text + "\n")


def short(note):
    s = " ".join(note.split())
    m = re.search(r"(?<=[a-z0-9\)\"'])\. (?=[A-Z])", s)
    if m:
        s = s[:m.start() + 1]
    if len(s) > NOTE_MAX:
        s = s[:NOTE_MAX - 3].rstrip() + "..."
    return s


def ver(v):
    v = str(v).strip()
    return v if ("." in v or v == "-") else v + ".0"


# ------------------------------------------------------------ workbook
wb = openpyxl.load_workbook(xlsx_src)
rows, legacy_note = [], {}
for sheet, tab in (("Backlog", "backlog"), ("Closed and rejected", "closed")):
    ws = wb[sheet]
    it = ws.iter_rows(values_only=True)
    head = [str(c) for c in next(it)]
    for vals in it:
        if not vals[0]:
            continue
        d = {h: ("" if v is None else str(v)) for h, v in zip(head, vals)}
        note = d.get("Notes", "")
        legacy_note[d["ID"]] = note
        r = {"ID": d["ID"].strip(), "Category": d["Category"].strip(), "Version": ver(d["Version"]),
             "Status": d["Status"].strip(), "Tab": tab, "Item": " ".join(d["Item"].split()),
             "Usefulness": d.get("Usefulness", "").strip(), "Effort": d.get("Effort", "").strip(),
             "Legacy ID": d.get("Legacy ID", "").strip(), "Note": short(note)}
        for k, v in r.items():
            try:
                v.encode("ascii")
            except UnicodeEncodeError:
                problems.append("%s %s is not ASCII: %r" % (r["ID"], k, v[:60]))
        rows.append(r)
ids = {r["ID"] for r in rows}
if len(ids) != len(rows):
    problems.append("duplicate IDs in the workbook")

COLS = ["ID", "Category", "Version", "Status", "Tab", "Item", "Usefulness", "Effort", "Legacy ID", "Note"]


def key(r):
    a, b = (999, 0) if r["Version"] == "-" else r["Version"].split(".")
    n = r["ID"][4:]
    return (["backlog", "closed"].index(r["Tab"]), int(a), int(b), 1 if n.startswith("X") else 0, n)


rows.sort(key=key)
w("backlog.tsv", "\n".join(["\t".join(COLS)] + ["\t".join(r[c] for c in COLS) for r in rows]))

# ------------------------------------------------------------ decisions
with open(dec_src, encoding="utf-8") as f:
    dlines = f.read().split("\n")


def sections(lines):
    out, cur = [], ["", []]
    for l in lines:
        if l.startswith("## "):
            out.append(cur)
            cur = [l, []]
        else:
            cur[1].append(l)
    out.append(cur)
    return out


def trim(body):
    body = list(body)
    while body and (body[-1].strip() == "" or body[-1].strip() == "---"):
        body.pop()
    while body and body[0].strip() == "":
        body.pop(0)
    return body


def freeze(body):
    for i, l in enumerate(body):
        if l.strip() == "":
            continue
        if l.startswith("**") and l.rstrip().endswith("**"):
            body[i] = "Frozen at migration, %s (live status is in backlog.tsv): %s" % (STAMP, l)
        break
    return body


per_id = {}          # id -> list of text blocks
general = {}
secs = sections(dlines)
general["README"] = ["# Decision record - conventions (migrated %s)" % STAMP, ""] + trim(secs[0][1])
for head, body in secs[1:]:
    body = trim(body)
    title = head[3:]
    m = re.match(r"^(%s) — " % ID, title)
    multi = re.match(r"^(%s(?:, %s)+) — " % (ID, ID), title)
    if multi:
        intro, bullets, cur = [], [], None
        for l in body:
            b = re.match(r"^- \*\*(%s)\*\* " % ID, l)
            if b:
                cur = [b.group(1), [l]]
                bullets.append(cur)
            elif cur is not None and l.strip() != "":
                cur[1].append(l)
            elif cur is None:
                intro.append(l)
        general["earlier-records"] = [head, ""] + trim(intro) + [
            "", "Each bullet of this section now lives in its own decisions/PTO-NNN.md."]
        for pid, text in bullets:
            per_id.setdefault(pid, []).append(
                ["## Earlier record (from the combined PTO-073 to PTO-090 section)", ""] + text)
    elif m:
        per_id.setdefault(m.group(1), []).append([head] + freeze(body))
    else:
        slug = re.sub(r"[^a-z0-9]+", "-", title.split("—")[0].lower()).strip("-")
        general["version-" + slug if slug[0].isdigit() else slug] = [head] + body

for pid in per_id:
    if pid not in ids:
        problems.append("decisions section %s has no workbook row" % pid)

for r in rows:
    out = ["# %s — %s" % (r["ID"], r["Item"])]
    for block in per_id.get(r["ID"], []):
        out += [""] + block
    note = legacy_note[r["ID"]].strip("\n")
    if note.strip():
        out += ["", "## Worksheet note as of chat 13 (migrated %s)" % STAMP, "", note]
    w("decisions/%s.md" % r["ID"], "\n".join(out))
for name, lines in general.items():
    w("decisions/_general/%s.md" % name, "\n".join(lines))

# ------------------------------------------------------------ STATE
MAP = [("The four files", "history/four-files-rule"), ("OPENING PROCEDURE", "history/opening-procedure-chat13"),
       ("Publishing", "publishing"), ("READ THIS FIRST", "history/context-problem"),
       ("What it is", "what-it-is"), ("Hard rules", "hard-rules"), ("Layout", "layout"),
       ("Decisions (keep", "behavior"), ("Page-code data debt", "data-debt"), ("Open items", "open-items"),
       ("Competitor comparison", "competitors"), ("Public release", "public-release"),
       ("Data tables", "data-tables"), ("Build", "build"), ("UX invariants", "ux-invariants"),
       ("Working style", "working-style"), ("Next steps", "history/next-steps-chat14")]
with open(state_src, encoding="utf-8") as f:
    slines = f.read().split("\n")
note = "<!-- Migrated verbatim from STATE.md as it stood at the close of chat 13, %s. -->" % STAMP
ssecs = sections(slines)
w("docs/history/state-preamble-chat13.md", "\n".join([note, ""] + trim(ssecs[0][1])))
for head, body in ssecs[1:]:
    dest = [d for k, d in MAP if head[3:].startswith(k)]
    if len(dest) != 1:
        problems.append("STATE section not mapped: " + head)
        continue
    w("docs/%s.md" % dest[0], "\n".join([note, "", head] + body).rstrip("\n"))

# ------------------------------------------------------------ proof
have = []
for base in ("decisions", "docs"):
    for dp, _, fs in os.walk(os.path.join(repo, base)):
        for fn in fs:
            with open(os.path.join(dp, fn), encoding="utf-8") as f:
                have.append(f.read())
blob = "\n".join(have)
report = []
for label, lines in (("pto-decisions.md", dlines), ("STATE.md", slines)):
    need = [l for l in lines if l.strip() and l.strip() != "---"]
    missing = [l for l in need if l not in blob]
    report.append("%s: %d content lines, %d found in the new files, %d missing"
                  % (label, len(need), len(need) - len(missing), len(missing)))
    for l in missing[:20]:
        report.append("   MISSING: " + l[:120])
    if missing:
        problems.append("%d line(s) of %s were lost" % (len(missing), label))
lost = [i for i, n in legacy_note.items() if n.strip() and n.strip("\n") not in blob]
report.append("workbook: %d rows -> backlog.tsv (%d backlog, %d closed); %d notes, %d found whole in decisions/, %d missing"
              % (len(rows), sum(r["Tab"] == "backlog" for r in rows), sum(r["Tab"] == "closed" for r in rows),
                 sum(1 for n in legacy_note.values() if n.strip()),
                 sum(1 for n in legacy_note.values() if n.strip()) - len(lost), len(lost)))
if lost:
    problems.append("notes lost: " + ", ".join(lost))
report.append("decision files: %d per row, %d general; rows with a migrated decisions section: %d"
              % (len(rows), len(general), len(per_id)))
report.append("docs: %d files from %d STATE sections" % (len(ssecs), len(ssecs)))
report.append("PROBLEMS: %d" % len(problems))
report += ["   " + p for p in problems]
w("archive/migration/proof.txt", "\n".join(report))
print("\n".join(report))
sys.exit(1 if problems else 0)
