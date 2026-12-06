#!/usr/bin/env python3
"""PTO-155: write out/pto-event-review.xlsx, the 200-event sample and the category sheet for Lief's review.
Reads build/work/data2.js and docs/data-sources/origin-test. Seeded, so a rerun gives the same sample.
Run from the repository root: python3 tools/sample_workbook.py
"""
import collections, csv, datetime, json, os, random, re

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

SEED = 20261121
QUOTA = [("celeb", 70), ("aware", 30), ("relig", 25), ("usobs", 20), ("un", 15),
         ("common", 10), ("months", 10), ("sport", 8), ("region", 6), ("world", 6)]
# Cases named in the record (PTO-067, PTO-139); included so the review covers them.
FORCE = ["Easter Sunday", "Good Friday", "Yom Kippur", "Lag BaOmer", "Shavuot", "Christmas Eve", "Hanukkah begins", "Kwanzaa",
         "Halloween", "Mother's Day", "Tax Day", "National Spaghetti Day", "Cinco de Mayo", "Election Day",
         "Ash Wednesday", "Diwali", "Eid al-Fitr", "Rosh Hashanah", "Passover", "Valentine's Day"]
EXTRA_COMPANY = ["Good Friday", "Easter Sunday", "Day after Thanksgiving", "Christmas Eve", "New Year's Eve"]

s = open("build/work/data2.js", encoding="utf-8").read()
PATHS = json.loads(re.match(r"const PATHS=(\[.*?\]);", s, re.S).group(1))
EV = json.loads(s[s.index("const EV=") + 9:s.index("const META=")].rstrip().rstrip(";"))
META = json.loads(s[s.index("const META=") + 11:].rstrip().rstrip(";"))
CAT = {c["id"]: c for c in META["cats"]}
SRC = [x["label"] for x in META["src"]]
D0 = datetime.date(2027, 1, 1)
LINKS = {l["key"]: l["url"] for l in META["links"]}
BANK = {b["name"] for b in META["bank"]} | set(EXTRA_COMPANY)
BANKID = {b["name"]: b["of"] for b in META["bank"]}


def norm(n):
    return re.sub(r"[^a-z0-9]+", " ", n.lower().replace("’", "'")).strip()


origin = {}
with open("docs/data-sources/origin-test/results.tsv", encoding="utf-8") as f:
    for r in csv.DictReader(f, delimiter="\t"):
        origin[norm(r["name"])] = r
wellcat = set()
with open("docs/data-sources/origin-test/wellcat-screen.tsv", encoding="utf-8") as f:
    for r in csv.DictReader(f, delimiter="\t"):
        e = (r.get("calendarr_entry") or "").strip()
        if e and r.get("match", "").strip() in ("exact", "variant"):
            wellcat.add(norm(re.sub(r"\s*\(\d+-\d+\)\s*$", "", e)))

# one unit per (name, path)
units = collections.OrderedDict()
for e in EV:
    k = (e[1], e[2])
    u = units.setdefault(k, {"name": e[1], "path": PATHS[e[2]], "days": [], "src": e[4]})
    u["days"].append(e[0])
name_paths = collections.Counter(n for n, _ in units)
by_leaf = collections.defaultdict(list)
for u in units.values():
    by_leaf[u["path"]].append(u)

rnd = random.Random(SEED)
picked, seen = [], set()


def take(u):
    k = (u["name"], u["path"])
    if k in seen:
        return False
    seen.add(k)
    picked.append(u)
    return True


def score(u):  # prefer names the origin test already searched, then Wellcat (a few), then random
    return (0 if norm(u["name"]) in origin else 1, rnd.random())


wc_taken = 0
for top, quota in QUOTA:
    leaves = [p for p in PATHS if p.split("/")[0] == top]
    n0 = len(picked)
    for f in FORCE:  # forced cases that live in this top category
        for p in leaves:
            for u in by_leaf[p]:
                if u["name"].startswith(f) and (u["name"] == f or f.endswith("begins")) and len(picked) - n0 < quota and not any(x["name"].startswith(f) for x in picked if f.endswith("begins") or x["name"] == f):
                    take(u)
    if quota < len(leaves):
        order = leaves[:]
        rnd.shuffle(order)
        if top == "region":  # three Canadian, three US
            ca = [p for p in order if "Canada" in p][:3]
            us = [p for p in order if "US" in p][:3]
            order = ca + us
    else:
        order = sorted(leaves, key=lambda p: -len(by_leaf[p]))
    pools = {p: sorted(by_leaf[p], key=score) for p in order}
    while len(picked) - n0 < quota:
        moved = False
        for p in order:
            if len(picked) - n0 >= quota:
                break
            while pools[p]:
                u = pools[p].pop(0)
                if take(u):
                    moved = True
                    break
        if not moved:
            break
# make sure three Wellcat days are in the sample (swap into the novelty rows)
wc_in = [u for u in picked if norm(u["name"]) in wellcat]
if len(wc_in) < 3:
    cands = [u for u in units.values() if norm(u["name"]) in wellcat and (u["name"], u["path"]) not in seen]
    rnd.shuffle(cands)
    for c in cands[:3 - len(wc_in)]:
        for i, u in enumerate(picked):
            if u["path"] == c["path"] and norm(u["name"]) not in origin and u["name"] not in FORCE:
                seen.discard((u["name"], u["path"]))
                picked[i] = c
                seen.add((c["name"], c["path"]))
                break
assert len(picked) == 200, len(picked)
order_top = [t for t, _ in QUOTA]
picked.sort(key=lambda u: (order_top.index(u["path"].split("/")[0]), PATHS.index(u["path"]), u["name"]))


def date_of(i):
    return D0 + datetime.timedelta(days=i)


def facts(u):
    d27 = sorted(i for i in u["days"] if 0 <= i < 365)
    d28 = sorted(i for i in u["days"] if i >= 365)
    a = date_of(d27[0]) if d27 else None
    b = date_of(d28[0]) if d28 else None
    if a and b:
        pat = "Same date each year" if (a.month, a.day) == (b.month, b.day) else "Moves year to year"
    else:
        pat = "2027 only" if a else "2028 only"
    if u["src"] in (5, 8):
        pat = "Computed (astronomy)"
    n = u["name"]
    if u["src"] == 6 or re.search(r"\bMonth\b", n):
        span = "Month"
    elif re.search(r"\bWeek(end)?\b", n):
        span = "Week"
    elif max(len(d27), len(d28)) > 1:
        span = "%d days listed per year" % max(len(d27), len(d28))
    else:
        span = "Day"
    return a, b, pat, span


def ptype(u):
    top = u["path"].split("/")[0]
    if u["name"] in BANK and top not in ("world", "region"):
        return "Company Holiday"
    if top == "relig" and "Astronomical" not in u["path"]:
        return "Important Holiday"
    return "Event"


def split(path):
    parts = path.split("/")
    top = CAT[parts[0]]["name"]
    return top, (parts[1] if len(parts) == 3 else ""), parts[-1]


def notes(u):
    out = []
    nn = norm(u["name"])
    if nn in wellcat:
        out.append("Wellcat day: excluded by decision, shown for reference")
    if "Yom Kippur" in u["name"]:
        out.append("Known defect: 2027 date should be 10/11/2027")
    if "anukkah" in u["name"]:
        out.append("Known defect: held as one day; the holiday runs eight")
    if name_paths[u["name"]] > 1:
        out.append("Same name appears in %d subcategories" % name_paths[u["name"]])
    if u["name"] in EXTRA_COMPANY:
        out.append("Optional Employer Holiday (off unless the user checks it)")
    o = origin.get(nn)
    if o and o.get("rights_claim", "").strip() not in ("", "none-seen", "-"):
        out.append("Rights claim noted: " + o["rights_claim"].strip())
    return "; ".join(out)


# ---------- workbook ----------
ARIAL = "Arial"
F = Font(name=ARIAL, size=10)
FB = Font(name=ARIAL, size=10, bold=True)
FH = Font(name=ARIAL, size=10, bold=True, color="FFFFFF")
FT = Font(name=ARIAL, size=14, bold=True)
HEAD = PatternFill("solid", fgColor="1F3A5F")
LIEF = PatternFill("solid", fgColor="FFF2CC")
LIEFH = PatternFill("solid", fgColor="BF8F00")
BAND = PatternFill("solid", fgColor="F2F5F9")
thin = Side(style="thin", color="D0D5DD")
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical="top")
TOP = Alignment(vertical="top")
DATEFMT = "mm/dd/yyyy"

wb = Workbook()
rm = wb.active
rm.title = "Read me"
sm = wb.create_sheet("Sample (200)")
ct = wb.create_sheet("Categories (166)")


def header(ws, cols, lief_from):
    for c, (title, width) in enumerate(cols, 1):
        cell = ws.cell(row=1, column=c, value=title)
        cell.font = FH
        cell.fill = LIEFH if c >= lief_from else HEAD
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        cell.border = BOX
        ws.column_dimensions[get_column_letter(c)].width = width
    ws.row_dimensions[1].height = 32
    ws.freeze_panes = "C2"


# ----- Sample -----
SCOLS = [("#", 5), ("Event", 40), ("Category", 26), ("Group", 24), ("Subcategory", 30),
         ("2027 date", 12), ("2028 date", 12), ("Date pattern", 21), ("Span", 16),
         ("On calendar at load", 11), ("Proposed type", 18), ("Source", 28),
         ("Origin (if searched)", 16), ("Originator (if searched)", 30), ("Link on file", 34), ("Note", 44),
         ("LIEF: Decision", 14), ("LIEF: Type, if different", 20), ("LIEF: Comment", 50)]
header(sm, SCOLS, 17)
for i, u in enumerate(picked, 1):
    a, b, pat, span = facts(u)
    top, grp, leaf = split(u["path"])
    o = origin.get(norm(u["name"]), {})
    link = LINKS.get(BANKID.get(u["name"], ""), "") or LINKS.get(u["name"], "")
    if not link and o.get("evidence_url", "").startswith("http") and o.get("evidence_type") != "aggregator-only":
        link = o["evidence_url"]
    origin_txt = (o.get("origin_class") or "").strip()
    originator = (o.get("originator") or "").strip()
    row = [i, u["name"], top, grp, leaf, a, b, pat, span,
           "Yes" if CAT[u["path"].split("/")[0]]["def"] else "No", ptype(u), SRC[u["src"]],
           origin_txt, "" if originator == "-" else originator, link, notes(u), None, None, None]
    r = i + 1
    for c, v in enumerate(row, 1):
        cell = sm.cell(row=r, column=c, value=v)
        cell.font = F
        cell.border = BOX
        cell.alignment = WRAP if c in (2, 5, 14, 15, 16, 19) else TOP
        if c in (6, 7):
            cell.number_format = DATEFMT
        if c >= 17:
            cell.fill = LIEF
        elif r % 2 == 0:
            cell.fill = BAND
last = len(picked) + 1
sm.auto_filter.ref = "A1:%s%d" % (get_column_letter(len(SCOLS)), last)
dv1 = DataValidation(type="list", formula1='"Approve,Reject,Change"', allow_blank=True)
dv2 = DataValidation(type="list", formula1='"Company Holiday,Important Holiday,Event,Drop from the data"', allow_blank=True)
sm.add_data_validation(dv1)
sm.add_data_validation(dv2)
dv1.add("Q2:Q%d" % last)
dv2.add("R2:R%d" % last)

# ----- Categories -----
CCOLS = [("Category", 28), ("Group", 26), ("Subcategory", 34), ("Event rows (2 years)", 11), ("Distinct names", 10),
         ("On calendar at load", 11), ("Sample event", 40), ("Sample 2027 date", 12), ("In the 200 sample", 10), ("Note", 46),
         ("LIEF: Decision", 14), ("LIEF: New name or target", 30), ("LIEF: Comment", 50)]
header(ct, CCOLS, 11)
in_sample = collections.Counter(u["path"] for u in picked)
rows_per = collections.Counter(PATHS[e[2]] for e in EV)
r = 1
for p in PATHS:
    r += 1
    top, grp, leaf = split(p)
    us = by_leaf[p]
    cand = [u for u in picked if u["path"] == p] or sorted(us, key=lambda u: rnd.random())
    su = cand[0]
    a, b, _, _ = facts(su)
    note = []
    n = len(us)
    if p.startswith("celeb/") and n >= 200:
        note.append("Oversized novelty subcategory; a split candidate (PTO-018)")
    if p == "aware/Rights, Identity & Advocacy":
        note.append("The advocacy bucket (PTO-018)")
    if p == "relig/Astronomical Events":
        note.append("Astronomy sits under Religious & cultural")
    if p == "celeb/People & Appreciation/Names":
        note.append("First-name days (National Erica Day and the like)")
    if n == 1:
        note.append("Holds a single event")
    row = [top, grp, leaf, rows_per[p], n, "Yes" if CAT[p.split("/")[0]]["def"] else "No",
           su["name"], a or b, in_sample[p], "; ".join(note), None, None, None]
    for c, v in enumerate(row, 1):
        cell = ct.cell(row=r, column=c, value=v)
        cell.font = F
        cell.border = BOX
        cell.alignment = WRAP if c in (3, 7, 10, 13) else TOP
        if c == 8:
            cell.number_format = DATEFMT
        if c >= 11:
            cell.fill = LIEF
        elif r % 2 == 0:
            cell.fill = BAND
clast = r
tr = clast + 1
ct.cell(row=tr, column=3, value="Total").font = FB
for col in ("D", "E", "I"):
    c = ct["%s%d" % (col, tr)]
    c.value = "=SUM(%s2:%s%d)" % (col, col, clast)
    c.font = FB
ct.auto_filter.ref = "A1:%s%d" % (get_column_letter(len(CCOLS)), clast)
dv3 = DataValidation(type="list", formula1='"Keep,Rename,Merge,Split,Move,Hide,Drop"', allow_blank=True)
ct.add_data_validation(dv3)
dv3.add("K2:K%d" % clast)

# ----- Read me -----
rm.column_dimensions["A"].width = 30
rm.column_dimensions["B"].width = 96
rm.column_dimensions["C"].width = 12


def line(r, a, b=None, bold=False, fill=None):
    ca = rm.cell(row=r, column=1, value=a)
    ca.font = FB if (bold or b is not None) else F
    ca.alignment = WRAP
    if b is not None:
        cb = rm.cell(row=r, column=2, value=b)
        cb.font = F
        cb.alignment = WRAP
        if fill:
            cb.fill = fill
    return r + 1


r = 1
rm.cell(row=r, column=1, value="PTO Maxxer event review (PTO-155)").font = FT
r = 2
r = line(r, "Made", "11/21/2026, chat 33, from the v0.6.x event data. Nothing on the page has changed.")
r = line(r, "What to do", "Fill the gold columns on the two sheets, save, and upload the file to the chat. "
                         "A blank Decision is read as Approve. Leave the other columns as they are; your comments carry the changes.")
r += 1
r = line(r, "Sheet: Sample (200)", "One event per line, 200 events across every category. Each column is a field the event would carry.")
r = line(r, "LIEF: Decision", "Approve: the fields on the line are right. Reject: the event should not be in the data. Change: say what in the comment.", fill=LIEF)
r = line(r, "LIEF: Type, if different", "Only when Proposed type is wrong. Company Holiday, Important Holiday, Event, or Drop from the data.", fill=LIEF)
r = line(r, "LIEF: Comment", "Anything: a wrong category, a wrong date, a better name, a rule you see ('every Jewish holiday is Important').", fill=LIEF)
r = line(r, "Example", "Yom Kippur: Decision = Change; Type = Important Holiday (already proposed, so blank is fine); "
                      "Comment = 'Date should be 10/11/2027. All major Jewish holidays are Important.'")
r += 1
r = line(r, "Proposed type", "The PTO-139 attribute, filled by one draft rule for you to correct: Company Holiday = a day in the Employer Holidays list "
                            "(checked or optional); Important Holiday = everything under Religious & cultural except its astronomy subcategory; "
                            "Event = everything else. Important Holidays would name a break and anchor a PTO Maxxer card beside Company Holidays.")
r = line(r, "Not in the sample", "The eleven federal holidays and their observed days. They live in their own table, are Company Holidays already, "
                                "and are not part of the event list; the optional ones (Good Friday, Easter Sunday, Christmas Eve, New Year's Eve) are sampled.")
r = line(r, "Date pattern", "Same date each year, Moves year to year, Computed (astronomy), or one year only. Worked out from the two dates on the line.")
r = line(r, "Span", "Day, Week, Month, or the number of days listed per year. Worked out from the name and the data.")
r = line(r, "On calendar at load", "Yes when the event's category is checked in Show on calendar when the page opens. Only Common calendar days is.")
r = line(r, "Source", "Where the entry came from. Origin, Originator and Link are filled only for names the chat 25 origin test searched, "
                     "or that already carry a link; blank means not searched, by your decision to leave provenance for the end of 0.7.")
r = line(r, "Note", "Known defects, Wellcat days (excluded by decision, shown for reference), and names that sit in more than one subcategory.")
r += 1
r = line(r, "Sheet: Categories (166)", "Every category and subcategory with its size and one sample event (PTO-017, PTO-018).")
r = line(r, "LIEF: Decision", "Keep, Rename, Merge, Split, Move, Hide or Drop. Put the new name, or the subcategory to merge into or move under, in the next column.", fill=LIEF)
r += 1
r = line(r, "How the 200 were drawn", "Fixed split by category (below), spread across subcategories, random within each (seed %d). "
                                     "Named cases from earlier decisions are included on purpose: %s." % (SEED, ", ".join(sorted({u["name"].split(" (")[0] for u in picked if any(u["name"].startswith(f) for f in FORCE)}))))
r += 1
hdr = r
for c, t in enumerate(["Category", "Events in the sample", ""], 1):
    cell = rm.cell(row=r, column=c, value=t if c < 3 else None)
    if c < 3:
        cell.font = FH
        cell.fill = HEAD
r += 1
first = r
for top, q in QUOTA:
    rm.cell(row=r, column=1, value=CAT[top]["name"]).font = F
    c = rm.cell(row=r, column=2, value="=COUNTIF('Sample (200)'!$C$2:$C$%d,A%d)" % (last, r))
    c.font = F
    c.alignment = Alignment(horizontal="left")
    r += 1
rm.cell(row=r, column=1, value="Total").font = FB
c = rm.cell(row=r, column=2, value="=SUM(B%d:B%d)" % (first, r - 1))
c.font = FB
c.alignment = Alignment(horizontal="left")
r += 2
rm.cell(row=r, column=1, value="Your progress").font = FB
r += 1
for label, f in [("Approve", "=COUNTIF('Sample (200)'!$Q$2:$Q$%d,\"Approve\")" % last),
                 ("Reject", "=COUNTIF('Sample (200)'!$Q$2:$Q$%d,\"Reject\")" % last),
                 ("Change", "=COUNTIF('Sample (200)'!$Q$2:$Q$%d,\"Change\")" % last),
                 ("Blank (read as Approve)", "=COUNTBLANK('Sample (200)'!$Q$2:$Q$%d)" % last),
                 ("Categories decided", "=COUNTA('Categories (166)'!$K$2:$K$%d)" % clast)]:
    rm.cell(row=r, column=1, value=label).font = F
    c = rm.cell(row=r, column=2, value=f)
    c.font = F
    c.alignment = Alignment(horizontal="left")
    r += 1

os.makedirs("out", exist_ok=True)
wb.save("out/pto-event-review.xlsx")
tops = collections.Counter(u["path"].split("/")[0] for u in picked)
print("sample", len(picked), dict(tops))
print("origin-tested in sample:", sum(1 for u in picked if norm(u["name"]) in origin),
      "| wellcat:", sum(1 for u in picked if norm(u["name"]) in wellcat),
      "| forced found:", sorted({u["name"].split(" (")[0] for u in picked if any(u["name"].startswith(f) for f in FORCE)}))
print("proposed types:", dict(collections.Counter(ptype(u) for u in picked)))
print("subcategories covered:", len({u["path"] for u in picked}), "of", len(PATHS))
