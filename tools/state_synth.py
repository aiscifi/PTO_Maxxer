#!/usr/bin/env python3
"""PTO-157: synthesize the per-state harvest files into one deduplicated list.

Reads  docs/data-sources/state-harvest-test/harvest.tsv   (chats 49 and 50: MA TX HI AK CA GA)
       docs/data-sources/state-harvest/XX.tsv, XX.obs.tsv (observances rerun), XX.fix.tsv (repairs and dates)
       build/source/events.tsv                              (read only: the names the tool already holds)
       docs/data-sources/state-harvest/_base-dayoff.tsv    (national day-off tables)
Writes docs/data-sources/state-harvest/synthesized.tsv     (one row per name and date, with its states)
       docs/data-sources/state-harvest/undated.tsv         (rows no source dated; not in the list)
Nothing here touches build/. The output is for Lief's review, not event data.
"""
import glob, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs", "data-sources")
H = os.path.join(ROOT, "state-harvest")
COLS = ["state", "name", "date_rule", "kind", "source", "url", "cite", "note"]
MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september",
          "october", "november", "december"]
ORD = {"1st": "first", "2nd": "second", "3rd": "third", "4th": "fourth", "5th": "fifth"}
# Lief, chat 34: no celebrations rooted in slavery or the Confederacy. Flagged for his eye, not dropped.
FLAG = re.compile(r"confedera|robert e\.? lee|jefferson davis|lee[- ]jackson|stonewall|secession|"
                  r"nathan bedford|forrest day", re.I)


def read(path):
    rows = []
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line or line.startswith("#") or line.startswith("state\t"):
            continue
        f = line.split("\t")
        f += [""] * (len(COLS) - len(f))
        rows.append(dict(zip(COLS, [fold(x).strip() for x in f[:len(COLS)]])))
    return rows


ALIAS = [(r"martin luther king|\bmlk\b|civil rights day", "martin luther king"),
         (r"^(george )?washingtons? birthday$|presidents?|washington and lincoln|washington lincoln", "washingtons birthday"),
         (r"after thanksgiving|thanksgiving friday|friday following thanksgiving|following thanksgiving", "after thanksgiving"),
         (r"^thanksgiving$", "thanksgiving"), (r"juneteenth|emancipation day june", "juneteenth"),
         (r"^christmas$", "christmas"), (r"^new years?$", "new years"), (r"independence|fourth july|july 4", "independence"),
         (r"^veterans?$|armistice", "veterans"), (r"^columbus$", "columbus"), (r"^memorial$|decoration", "memorial"),
         (r"^labor$", "labor"), (r"indigenous peoples?|native american$", "indigenous peoples")]
WORD = {1: "first", 8: "second", 15: "third", 22: "fourth"}


def fold(s):
    for a, b in (("\u2013", "-"), ("\u2014", "-"), ("\u2019", "'"), ("\u2018", "'"), ("\u201c", '"'), ("\u201d", '"'),
                 ("\u00a7", "s."), ("\u00a0", " ")):
        s = s.replace(a, b)
    return s.encode("ascii", "ignore").decode()


def norm_name(s):
    s = _nn(s)
    for pat, to in ALIAS:
        if re.search(pat, s):
            return to
    return s


def _nn(s):
    s = s.lower().replace("&", " and ")
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"['’`.]", "", s)
    s = re.sub(r"[^a-z0-9]+", " ", s)
    s = re.sub(r"\b(the|of|state|national|day|observance)\b", " ", s)
    s = re.sub(r"\bjr\b", "", s)
    return " ".join(s.split())


def norm_date(s):
    t = s.lower().strip().rstrip(".")
    if t in ("", "not retrieved", "unknown", "none", "n/a", "varies", "entire month", "month", "week") or t.startswith("unverified"):
        return ""
    if "computus" in t or "good friday" in t:
        return "good friday" if "friday" in t else "easter-linked " + t.split("(")[0].strip()
    m = re.match(r"^([a-z]+) (\d+)-[a-z ]*(\d+) \(floating ([a-z]+)\)$", t)
    if m and m.group(1) in MONTHS:
        mo, a, b, wd = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
        if mo == "november" and a == 23 and wd == "friday":
            return "day after thanksgiving"
        if mo == "november" and a == 2 and wd == "tuesday":
            return "tuesday after first monday in november"
        if a in WORD:
            return "%s %s in %s" % (WORD[a], wd, mo)
        if b >= 30 or (mo == "february" and b >= 28):
            return "last %s in %s" % (wd, mo)
    t = re.sub(r"^(day|friday) after thanksgiving.*$|^fourth friday in november$|^friday after fourth thursday in november$",
               "day after thanksgiving", t)
    t = re.sub(r"^(first )?tuesday (next )?after (the )?first monday in november.*$", "tuesday after first monday in november", t)
    t = re.sub(r"\b(\d+)(st|nd|rd|th)\b", lambda m: ORD.get(m.group(0), m.group(1)), t)
    t = t.replace(" of ", " in ").replace(",", " ")
    m = re.match(r"^(\d{1,2})/(\d{1,2})$", t)
    if m and 1 <= int(m.group(1)) <= 12:
        return "%s %d" % (MONTHS[int(m.group(1)) - 1], int(m.group(2)))
    m = re.match(r"^([a-z]+) (\d{1,2})( \d{4})?$", t)
    if m and m.group(1) in MONTHS:
        return "%s %d" % (m.group(1), int(m.group(2)))
    m = re.match(r"^(month in |entire month in |)([a-z]+)( \(month\))?$", t)
    if m and m.group(2) in MONTHS:
        return "month in " + m.group(2)
    return " ".join(t.split())


FEDERAL = ["new years", "martin luther king", "washingtons birthday", "memorial", "juneteenth", "independence", "labor",
           "columbus", "veterans", "thanksgiving", "christmas"]
# A date with no name (Missouri 9.010): the common name of that day, or the row is dropped.
SUPPLY = {"january 1": "New Year's Day", "third monday in january": "Martin Luther King, Jr. Day",
          "february 12": "Lincoln's Birthday", "third monday in february": "Washington's Birthday", "may 8": "Truman Day",
          "last monday in may": "Memorial Day", "june 19": "Juneteenth", "july 4": "Independence Day",
          "first monday in september": "Labor Day", "second monday in october": "Columbus Day",
          "november 11": "Veterans Day", "fourth thursday in november": "Thanksgiving Day", "december 25": "Christmas Day"}


def national_names():
    """Normalized names (and aliases) of the events the tool holds that are not tied to a state or another country."""
    p = os.path.join(ROOT, "..", "..", "build", "source", "events.tsv")
    names = {}
    for line in open(p, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if line.startswith("#") or len(f) < 10 or f[0] == "id" or f[5] not in ("general", "national") or f[9] != "yes":
            continue
        for n in [f[2]] + [a for a in f[8].split("|") if a]:
            names.setdefault(norm_name(re.sub(r"^(national|world|international) ", "", fold(n), flags=re.I)), f[0])
    return names


def main():
    rows = read(os.path.join(ROOT, "state-harvest-test", "harvest.tsv"))
    files = sorted(glob.glob(os.path.join(H, "[A-Z][A-Z].tsv")) + glob.glob(os.path.join(H, "[A-Z][A-Z].*.tsv")))
    for p in files:
        rows += read(p)
    base = os.path.join(H, "_base-dayoff.tsv")
    if os.path.exists(base):
        rows += read(base)
    rows = [r for r in rows if re.fullmatch(r"[A-Z]{2}", r["state"]) and r["name"]]
    rules = [r for r in rows if r["name"].lower().startswith("all federal holidays")]
    rows = [r for r in rows if r not in rules]

    dropped = 0
    keep = []
    for r in rows:
        d = norm_date(r["date_rule"])
        if not d and norm_name(r["name"]) == "christmas":
            r["date_rule"], d = "December 25", "december 25"
            r["note"] = ("date supplied; " + r["note"]).strip("; ")
        if re.search(r"unnamed", r["name"], re.I):
            if d in SUPPLY:
                r["name"], r["note"] = SUPPLY[d], ("name supplied; " + r["note"]).strip("; ")
            else:
                dropped += 1
                continue
        if re.match(r"^(every )?(sunday|saturday)s?$", r["name"].strip(), re.I) or d.startswith("every "):
            dropped += 1
            continue
        keep.append(r)
    rows = keep

    groups, undated = {}, []
    dated_keys = {(r["state"], norm_name(r["name"])) for r in rows if norm_date(r["date_rule"])}
    for r in rows:
        d = norm_date(r["date_rule"])
        if not d:
            if (r["state"], norm_name(r["name"])) not in dated_keys:
                undated.append(r)
            continue
        groups.setdefault((norm_name(r["name"]), d), []).append(r)
    seen, u2 = set(), []
    for r in undated:
        k = (r["state"], norm_name(r["name"]))
        if k not in seen:
            seen.add(k)
            u2.append(r)
    undated = u2

    by_name = {}
    for (n, d) in groups:
        by_name.setdefault(n, set()).add(d)
    nat = national_names()

    out = []
    for (n, d), rs in groups.items():
        states = sorted({r["state"] for r in rs})
        kinds = {r["kind"].lower() for r in rs}
        kind = "dayoff" if "dayoff" in kinds else "statehood" if "statehood" in kinds else "commemorative"
        off = sorted({r["state"] for r in rs if r["kind"].lower() == "dayoff"})
        best = sorted(rs, key=lambda r: (r["cite"] == "", r["source"].lower().startswith("wikipedia"), r["state"]))[0]
        names = {}
        for r in rs:
            names[r["name"]] = names.get(r["name"], 0) + 1
        name = sorted(names, key=lambda k: (-names[k], k))[0]
        span = "month" if d.startswith("month in") else "week" if "week" in d else "day"
        nkey = norm_name(re.sub(r"^(national|world|international) ", "", name, flags=re.I))
        national = nat.get(n) or nat.get(nkey) or ""
        federal = n in FEDERAL
        # National takes precedence: no state tag, unless states give the day off and it is not a federal holiday.
        if national or federal:
            tag_states = [] if federal else off
        else:
            tag_states = states
        tags = ["state:" + x for x in tag_states]
        tags += [kind] if kind != "commemorative" else []
        tags += [span] if span != "day" else []
        if national or federal:
            tags.append("national")
        if all(r["note"].lower().startswith(("unverified", "unconfirmed")) or "unverified" in r["note"].lower() for r in rs):
            tags.append("unverified")
        if any(FLAG.search(r["name"] + " " + r["note"]) for r in rs):
            tags.append("confederacy")
        if len(by_name[n]) > 1:
            tags.append("name-has-%d-dates" % len(by_name[n]))
        out.append([name, best["date_rule"], span, kind, str(len(states)), " ".join(states), " ".join(off),
                    "federal" if federal else national, " ".join(tags), best["url"], best["cite"]])

    out.sort(key=lambda r: (-int(r[4]), r[0].lower()))
    with open(os.path.join(H, "synthesized.tsv"), "w", encoding="utf-8") as f:
        f.write("# PTO-157: every dated day, week or month a state designates, one row per name and date. national: the id of the "
                "event the tool already holds under that name, or federal. Written by tools/state_synth.py. Unreviewed: not event data.\n")
        f.write("name\tdate_rule\tspan\tkind\tn_states\tstates\tdayoff_states\tnational\ttags\turl\tcite\n")
        for r in out:
            f.write("\t".join(r) + "\n")
    with open(os.path.join(H, "undated.tsv"), "w", encoding="utf-8") as f:
        f.write("# PTO-157: harvested names no source dated. Not in synthesized.tsv.\n")
        f.write("\t".join(COLS) + "\n")
        for r in sorted(undated, key=lambda r: (r["state"], r["name"])):
            f.write("\t".join(r[c] for c in COLS) + "\n")
    with open(os.path.join(H, "federal-rule.tsv"), "w", encoding="utf-8") as f:
        f.write("# PTO-157: states a national table lists as keeping all federal holidays, with any exception. Not in synthesized.tsv.\n")
        f.write("\t".join(COLS) + "\n")
        for r in sorted(rules, key=lambda r: r["state"]):
            f.write("\t".join(r[c] for c in COLS) + "\n")

    st = sorted({r["state"] for r in rows + rules})
    c = lambda k: sum(k in r[8].split() for r in out)
    print("input rows %d, jurisdictions %d, files %d, dropped unnamed or weekly %d" % (len(rows), len(st), len(files), dropped))
    print("synthesized %d: dayoff %d, statehood %d, commemorative %d; months %d, weeks %d"
          % (len(out), sum(r[3] == "dayoff" for r in out), sum(r[3] == "statehood" for r in out),
             sum(r[3] == "commemorative" for r in out), c("month"), c("week")))
    print("national or federal %d (state-only %d); multi-state %d; unverified %d; confederacy %d; undated %d"
          % (c("national"), len(out) - c("national"), sum(int(r[4]) > 1 for r in out), c("unverified"), c("confederacy"),
             len(undated)))
    u = {}
    for r in undated:
        u[r["state"]] = u.get(r["state"], 0) + 1
    print("undated by state:", " ".join("%s:%d" % kv for kv in sorted(u.items(), key=lambda kv: -kv[1])))


if __name__ == "__main__":
    sys.exit(main())
