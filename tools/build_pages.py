#!/usr/bin/env python3
"""Static pages for search engines and link previews.

Writes, from the data files the site already uses:
  <section>/i/<ID>/index.html   one page per instrument (RBI, SEBI, IRDAI, FEMA, DPDP, IBC, IFSC ...)
  judgments/j/<ID>/index.html   one page per judgment
  sitemap.xml, robots.txt
and refreshes the Open Graph block in every section's index.html and the home page.

So that crawlers which do not run JavaScript can reach every page, it also writes plain links into the
places the scripts later fill: the regulator tiles and footer on the home page, and a "Browse all"
list inside each section's loading view. It adds the WebSite / Organization structured data to the
home page. Sitemap <lastmod> is the date the page file last changed (git), not the rule's issue date,
and pages marked noindex are left out of the sitemap.

Each page carries the summary as plain HTML (so it can be indexed), a canonical URL and preview tags,
plus a link into the interactive view. Run after any data change:  python3 -I tools/build_pages.py
"""
import datetime, glob, html, json, os, re, shutil, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import law_names  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_URL = "https://sayakchandra-lawyer.github.io/financial-regulation-hub/"
E = lambda s: html.escape(str(s or ""), quote=True)
OG_START, OG_END = "<!-- og:start -->", "<!-- og:end -->"


def strip_checked(s):
    s = re.sub(r"\s*\((?:re)?checked[^)]*\)", "", str(s or ""), flags=re.I)
    return re.sub(r"\s*\[(?:re)?checked[^\]]*\]", "", s, flags=re.I)


def clean_name(s):
    s = re.sub(r"^Master Directions? [–-] ", "", str(s or ""))
    return re.sub(r"^Reserve Bank of India \(([^)]*)\) ", "", s)


def fmt_date(d):
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", str(d or ""))
    if not m:
        return str(d or "")
    mon = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()[int(m.group(2)) - 1]
    return f"{int(m.group(3))} {mon} {m.group(1)}"


def asset_version():
    m = re.search(r"hub\.css\?v=([\w]+)", open(os.path.join(ROOT, "index.html"), encoding="utf-8").read())
    return m.group(1) if m else "1"


def favicon():
    m = re.search(r'<link rel="icon"[^>]*>', open(os.path.join(ROOT, "index.html"), encoding="utf-8").read())
    return m.group(0) if m else ""


def og_tags(title, desc, url, base, kind="website"):
    return "\n".join([
        OG_START,
        f'<link rel="canonical" href="{E(url)}">',
        f'<meta property="og:type" content="{kind}">',
        '<meta property="og:site_name" content="The Geeky Lawyer">',
        f'<meta property="og:title" content="{E(title)}">',
        f'<meta property="og:description" content="{E(desc)}">',
        f'<meta property="og:url" content="{E(url)}">',
        f'<meta property="og:image" content="{E(base)}assets/og.png">',
        '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{E(title)}">',
        f'<meta name="twitter:description" content="{E(desc)}">',
        OG_END])


def short(s, n=158):
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= n else s[: n - 1].rsplit(" ", 1)[0] + "…"


PAGE_CSS = """<style>
.sp{max-width:880px;margin:0 auto;padding:30px max(16px,min(40px,4vw)) 0}
.sp .crumbs{font-size:13px;color:var(--muted)}.sp .crumbs a:hover{color:var(--accent-text)}
.sp h1{font-size:clamp(28px,4vw,38px);line-height:1.15;margin:10px 0 8px}
.sp .full{color:var(--ink-2);margin:0 0 14px}
.sp h2{font-size:21px;margin:30px 0 8px}
.sp ul{padding-left:20px;margin:0}.sp li{margin:6px 0;font-size:15px}
.sp dl{display:grid;grid-template-columns:170px 1fr;gap:6px 16px;margin:0;font-size:15px}.sp dt{color:var(--muted)}.sp dd{margin:0}
@media (max-width:600px){.sp dl{grid-template-columns:1fr}.sp dd{margin-bottom:8px}}
.sp .acts{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 4px}
.sp .note{font-size:13px;color:var(--muted);margin-top:28px}
</style>"""


def page(title, desc, url, base, depth, active, crumb_html, body, sub, ld=""):
    up = "../" * depth
    v = asset_version()
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)} · The Geeky Lawyer</title>
<meta name="description" content="{E(desc)}">
{og_tags(title, desc, url, base, "article")}
{ld}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;1,8..60,400&display=swap">
<link rel="stylesheet" href="{up}assets/hub.css?v={v}">
{favicon()}
{PAGE_CSS}
</head>
<body>
<header id="top" class="top"></header>
<main class="sp">
{body}
</main>
<footer id="foot"></footer>
<script src="{up}assets/hub.js?v={v}"></script>
<script>
(async function(){{ const hub = await getJSON("{up}hub.json"); renderChrome(hub, {{ root: "{up}", active: "{active}", sub: {json.dumps(sub)}, crumb: {json.dumps(crumb_html)} }}); }})();
</script>
</body>
</html>
"""


def ul(items):
    items = [strip_checked(x) for x in items if str(x or "").strip()]
    return "<ul>" + "".join(f"<li>{E(x)}</li>" for x in items) + "</ul>" if items else ""


def load_seo():
    try:
        return json.load(open(os.path.join(ROOT, "assets", "seo.json"), encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def apply_seo(path, title, desc):
    """Set <title> and the meta description of a hand-built page from assets/seo.json."""
    s = open(path, encoding="utf-8").read()
    if title:
        s = re.sub(r"<title>.*?</title>", lambda m: f"<title>{E(title)} · The Geeky Lawyer</title>", s, count=1, flags=re.S)
    if desc:
        s = re.sub(r'<meta name="description" content="[^"]*"\s*/?>', lambda m: f'<meta name="description" content="{E(desc)}">', s, count=1)
    open(path, "w", encoding="utf-8").write(s)


def crumbs_ld(items):
    """BreadcrumbList structured data: items = [(name, url), ...]."""
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList",
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}
    return '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>"


COURT_SHORT = {"Supreme Court": "SC", "National Company Law Appellate Tribunal": "NCLAT"}


def judgment_title(j):
    court = str(j.get("court") or "")
    c = COURT_SHORT.get(court) or ("NCLAT" if "NCLAT" in court else "HC" if "High Court" in court else "Ombudsman" if "Ombudsman" in court else "")
    yr = str(j.get("date") or "")[:4]
    tag = " ".join(x for x in [c, yr] if x)
    return f"{j.get('title')} ({tag})" if tag else str(j.get("title") or "")


def section_title(sec_dir):
    t = re.search(r"<title>(.*?)</title>", open(os.path.join(ROOT, sec_dir, "index.html"), encoding="utf-8").read(), re.S)
    return html.unescape(t.group(1).split(" · ")[0].strip()) if t else sec_dir.upper()


def instrument_body(sec, it, sec_title):
    sid, href = sec["id"], sec["href"]
    name = clean_name(it.get("short_name") or it.get("title"))
    law = lambda t: law_names.render(t, sid, ref=True, as_html=True)
    cites = law_names.cited(it, sid)
    rows = [("Type", E(it.get("type"))), ("Status", E(strip_checked(it.get("status")))), ("Reference", law(it.get("reference_no"))),
            ("Issued", E(fmt_date(it.get("issue_date")))), ("Effective", E(fmt_date(it.get("effective_date")))),
            ("Summary checked", E("against the official text as updated " + fmt_date(it.get("updated_as_on")) if it.get("updated_as_on") else "against the official text")), ("Source", E(sec.get("full") or sec.get("short"))), ("Updated as on", E(fmt_date(it.get("updated_as_on")))), ("Issued by", E(it.get("issuing_department"))),
            ("Issued under", law("; ".join(law_names.clean_powers(it.get("statutory_powers"))))),
            ("Laws referred to", "<br>".join(f'<a href="{E(L["url"])}" target="_blank" rel="noopener">{E(L["name"])}</a>' for L in cites)),
            ("Applies to", E("; ".join(strip_checked(x) for x in it.get("applies_to") or []))),
            ("Does not apply to", E("; ".join(strip_checked(x) for x in it.get("excluded") or [])))]
    dl = "".join(f"<dt>{E(k)}</dt><dd>{v}</dd>" for k, v in rows if str(v or "").strip())
    src = []
    if it.get("official_url"):
        src.append(f'<a class="btn g" href="{E(it["official_url"])}" target="_blank" rel="noopener">Official text ↗</a>')
    if it.get("official_pdf"):
        src.append(f'<a class="btn g" href="{E(it["official_pdf"])}" target="_blank" rel="noopener">Official PDF ↗</a>')
    parts = [f'<div class="crumbs"><a href="../../../">Home</a> / <a href="../../">{E(sec.get("short") or sec_title)}</a> / {E(it.get("theme") or "")}</div>',
             f"<h1>{E(name)}</h1>"]
    if it.get("title") and clean_name(it["title"]) != name:
        parts.append(f'<p class="full">{E(it["title"])}</p>')
    parts.append(f'<div class="acts"><a class="btn p" href="../../#d/{E(it["id"])}">Open the full interactive summary</a>{"".join(src)}</div>')
    parts.append(f"<h2>At a glance</h2><dl>{dl}</dl>")
    for head, key in [("Key concepts", "key_concepts"), ("Key obligations", "core_obligations"),
                      ("Deadlines and cycles", "timelines"), ("If you breach it", "consequences_stated")]:
        block = ul(it.get(key) or [])
        if block:
            parts.append(f"<h2>{head}</h2>{block}")
    if it.get("consequences_general"):
        parts.append(f'<p class="note"><b>General consequences under the statute.</b> {law_names.render(strip_checked(it["consequences_general"]), sid, as_html=True, first=True)}</p>')
    parts.append('<p class="note"><b>Not legal advice.</b> An independent, unofficial summary. Verify every point against the official text before relying on it.</p>')
    return "\n".join(parts)


def judgment_body(j):
    rows = [("Court", j.get("court")), ("Date", fmt_date(j.get("date"))), ("Neutral citation", j.get("neutral_citation")),
            ("Report citation", j.get("report_citation")), ("Case no.", j.get("case_no")), ("Bench", j.get("bench")),
            ("Statutes", "; ".join(j.get("statutes") or [])), ("Status", j.get("status_note") or "")]
    dl = "".join(f"<dt>{E(k)}</dt><dd>{E(v)}</dd>" for k, v in rows if str(v or "").strip())
    src = f'<a class="btn g" href="{E(j["url"])}" target="_blank" rel="noopener">{"Published award summaries" if j.get("forum") == "ombudsman" else "Judgment text"} ↗</a>' if j.get("url") else ""
    parts = ['<div class="crumbs"><a href="../../../">Home</a> / <a href="../../">Financial Law Reporter</a></div>',
             f"<h1>{E(j.get('title'))}</h1>", f'<p class="full">{E(j.get("topic"))}</p>',
             f'<div class="acts"><a class="btn p" href="../../#j/{E(j["id"])}">Open in the Financial Law Reporter</a>{src}</div>',
             f"<h2>Case details</h2><dl>{dl}</dl>"]
    if j.get("facts"):
        parts.append(f"<h2>The facts</h2><p>{E(j['facts'])}</p>")
    if j.get("issue"):
        parts.append(f"<h2>The question</h2><p>{E(j['issue'])}</p>")
    for head, key in [({"ombudsman": "What the Ombudsman decided", "nclat": "What the tribunal held"}.get(j.get("forum"), "What the court held"), "holding"), ("What it means in practice", "impact")]:
        block = ul(j.get(key) or [])
        if block:
            parts.append(f"<h2>{head}</h2>{block}")
    parts.append('<p class="note"><b>Not legal advice.</b> An independent, unofficial summary. Read the judgment itself before relying on it.</p>')
    return "\n".join(parts)


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def set_og(path, title, desc, url, base):
    s = open(path, encoding="utf-8").read()
    block = og_tags(title, desc, url, base)
    if OG_START in s:
        s = re.sub(re.escape(OG_START) + r".*?" + re.escape(OG_END), lambda m: block, s, flags=re.S)
    else:
        s = re.sub(r'(<meta name="description"[^>]*>)', lambda m: m.group(1) + "\n" + block, s, count=1)
    open(path, "w", encoding="utf-8").write(s)


STATIC_START, STATIC_END = "<!-- static:start -->", "<!-- static:end -->"
LD_START, LD_END = "<!-- ld:start -->", "<!-- ld:end -->"
TILE_LINE = {"rbi": "NBFC and HFC regulation", "sebi": "Securities markets", "irdai": "Insurance", "fema": "Cross-border lending",
             "dpdp": "Data protection", "ibc": "Insolvency", "ifsc": "GIFT City finance", "exchanges": "NSE and BSE",
             "companies": "Corporate law for lenders", "nhb": "Housing finance", "laws": "Contract, security, recovery", "jud": "Key judgments"}
FOOT_LINKS = [("about/", "About"), ("faq/", "Common questions"), ("follow/", "Follow updates"), ("watchlist/", "Watchlist"),
              ("feedback/", "Feedback"), ("contact/", "Contact"), ("disclaimer/", "Disclaimer & privacy")]


def put_block(s, start, end, block, anchor_re, where="after"):
    """Replace the marked block, or insert it at the first match of anchor_re."""
    block = f"{start}{block}{end}"
    if start in s:
        return re.sub(re.escape(start) + r".*?" + re.escape(end), lambda m: block, s, flags=re.S)
    return re.sub(anchor_re, (lambda m: m.group(0) + block) if where == "after" else (lambda m: block + m.group(0)), s, count=1, flags=re.S)


def is_old(it):
    return bool(re.search(r"supersed|repeal|withdrawn", str(it.get("status") or ""), re.I))


def section_links(sdir, label, links):
    """A closed "Browse all" list inside the section's loading view; the page script replaces the view once it loads."""
    lis = "".join(f'<li><a href="{E(h)}">{E(t)}</a></li>' for h, t in links)
    return (f'<details class="slinks" style="margin:-40px 0 60px;font-size:14px"><summary class="tag" style="cursor:pointer">'
            f'Browse all {len(links)} {E(label)} pages</summary><ul style="columns:2 280px;padding-left:20px">{lis}</ul></details>')


def home_static(hub, counts, base, totals=None):
    p = os.path.join(ROOT, "index.html")
    s = open(p, encoding="utf-8").read()
    tiles = []
    for sec in hub["sections"]:
        if sec.get("status") != "live" or not sec.get("href"):
            continue
        sid = sec["id"]
        name = {"jud": "Financial Law Reporter", "exchanges": "Stock exchanges", "laws": "Other laws"}.get(sid, sec.get("short"))
        cnt = counts.get(sid, sec.get("count") or 0)
        what = sec.get("countLabel") or "rulings" if sid == "jud" else "in force" if sid in counts else sec.get("countLabel") or "rulings"
        tiles.append(f'<a class="lt" href="{E(sec["href"])}" style="--c:var(--{sid})" title="{E(sec.get("full"))}"><b>{E(name)}</b>'
                     f'<span>{E(TILE_LINE.get(sid) or sec.get("full"))}</span>{f"<i><span class=dt>{cnt}</span> {E(what)}{f' · {(totals or {}).get(sid)} pages incl. superseded/drafts' if (totals or {}).get(sid) and (totals or {}).get(sid)!=cnt else ''}</i>" if cnt else ""}</a>')
    s = put_block(s, STATIC_START, STATIC_END, "".join(tiles), r'<div class="lib" id="regs">')
    extra = [(t["href"], t.get("name") or t.get("title") or t["href"].strip("/").split("/")[-1].replace("-", " ").title()) for t in hub.get("tools", [])
             if not noindex(t["href"])]
    extra = [x for i, x in enumerate(extra) if x[0] not in [h for h, _ in FOOT_LINKS] + [h for h, _ in extra[:i]]]
    for g in sorted(glob.glob(os.path.join(ROOT, "guides", "*", "index.html"))):
        extra.append(("guides/" + os.path.basename(os.path.dirname(g)) + "/", page_title(g)))
    foot = (f'<nav class="flinks" aria-label="Site">{"".join(f"<a href={chr(34)}{h}{chr(34)}>{E(t)}</a>" for h, t in FOOT_LINKS)}</nav>'
            f'<nav class="flinks" aria-label="Tools and guides">{"".join(f"<a href={chr(34)}{E(h)}{chr(34)}>{E(t)}</a>" for h, t in extra)}</nav>')
    s = put_block(s, "<!-- static-foot:start -->", "<!-- static-foot:end -->", foot, r'<footer id="foot">')
    desc = re.search(r'<meta name="description" content="([^"]*)"', s)
    org = {"@type": "Organization", "@id": base + "#org", "name": hub.get("title", "The Geeky Lawyer"), "url": base}
    if (hub.get("contact") or {}).get("email"):
        org["email"] = hub["contact"]["email"]
    if (hub.get("contact") or {}).get("name"):
        org["founder"] = {"@type": "Person", "name": hub["contact"]["name"]}
    if hub.get("logo"):
        org["logo"] = base + hub["logo"]
    same = [u for u in [(hub.get("contact") or {}).get("linkedin")] if u]
    if same:
        org["sameAs"] = same
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebSite", "@id": base + "#website", "name": hub.get("title", "The Geeky Lawyer"), "url": base,
         "description": html.unescape(desc.group(1)) if desc else hub.get("tagline", ""), "inLanguage": "en-IN",
         "publisher": {"@id": base + "#org"}}, org]}
    s = put_block(s, LD_START, LD_END, '\n<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>\n", r"<!-- og:end -->")
    open(p, "w", encoding="utf-8").write(s)


def page_title(path):
    t = re.search(r"<title>(.*?)</title>", open(path, encoding="utf-8").read(), re.S)
    return html.unescape(t.group(1).split(" · ")[0].strip()) if t else os.path.basename(os.path.dirname(path))


def noindex(href):
    f = os.path.join(ROOT, href.split("?")[0].split("#")[0], "index.html")
    return os.path.exists(f) and re.search(r'<meta name="robots" content="[^"]*noindex', open(f, encoding="utf-8").read()) is not None


def git_dates():
    """Last-commit date per file, plus the files this build changed (those get today's date)."""
    try:
        log = subprocess.run(["git", "-C", ROOT, "log", "--format=%x00%cs", "--name-only", "HEAD"], capture_output=True, text=True, check=True).stdout
        st = subprocess.run(["git", "-C", ROOT, "status", "--porcelain", "-uall"], capture_output=True, text=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError):
        return None, set()
    dates, cur = {}, None
    for line in log.splitlines():
        if line.startswith("\0"):
            cur = line[1:]
        elif line.strip() and cur:
            dates.setdefault(line.strip(), cur)
    changed = {l[3:].split(" -> ")[-1].strip('"') for l in st.splitlines() if len(l) > 3}
    return dates, changed


def main():
    hub = json.load(open(os.path.join(ROOT, "hub.json"), encoding="utf-8"))
    base = hub.get("site_url") or DEFAULT_URL
    if not base.endswith("/"):
        base += "/"
    urls = [(base, None)]
    seo = load_seo()
    hs = seo.get("home") or {}
    apply_seo(os.path.join(ROOT, "index.html"), hs.get("title"), hs.get("description"))
    home_desc = re.search(r'<meta name="description" content="([^"]*)"', open(os.path.join(ROOT, "index.html"), encoding="utf-8").read())
    set_og(os.path.join(ROOT, "index.html"), hub.get("title", "The Geeky Lawyer"), html.unescape(home_desc.group(1)) if home_desc else hub.get("tagline", ""), base, base)
    n, counts, totals = 0, {}, {}
    for sec in hub["sections"]:
        d = sec.get("data") or {}
        if sec.get("status") != "live" or not sec.get("href"):
            continue
        sdir = sec["href"].strip("/")
        ss = (seo.get("sections") or {}).get(sec["id"]) or {}
        apply_seo(os.path.join(ROOT, sdir, "index.html"), ss.get("title"), ss.get("description"))
        stitle = ss.get("label") or section_title(sdir)
        suffix = ss.get("page_suffix") or f'{sec.get("short")} summary'
        sname = sec.get("short") if sec["id"] != "jud" else "Financial Law Reporter"
        sdesc = re.search(r'<meta name="description" content="([^"]*)"', open(os.path.join(ROOT, sdir, "index.html"), encoding="utf-8").read())
        set_og(os.path.join(ROOT, sdir, "index.html"), stitle, html.unescape(sdesc.group(1)) if sdesc else stitle, base + sdir + "/", base)
        urls.append((base + sdir + "/", None))
        links = []
        if "judgments" in d:                # count rulings from the data, not a number typed into hub.json
            try: counts[sec["id"]] = len(json.load(open(os.path.join(ROOT, d["judgments"]), encoding="utf-8")).get("judgments", []))
            except (OSError, ValueError): pass
        if "register" in d:
            reg = json.load(open(os.path.join(ROOT, d["register"]), encoding="utf-8"))
            counts[sec["id"]] = (reg.get("meta") or {}).get("in_force") or sum(1 for it in reg.get("instruments", []) if not is_old(it) and not re.search(r"draft|proposed|bill pending|notified;|enacted: comes into force", str(it.get("status") or ""), re.I))
            totals[sec["id"]] = len(reg.get("instruments", []))
            links += [(f'i/{it["id"]}/', clean_name(it.get("short_name") or it.get("title"))) for it in reg.get("instruments", [])]
            out = os.path.join(ROOT, sdir, "i")
            shutil.rmtree(out, ignore_errors=True)
            for it in reg.get("instruments", []):
                iid = it["id"]
                name = clean_name(it.get("short_name") or it.get("title"))
                desc = short(f"{sec.get('short')}: {name}. " + "; ".join(strip_checked(x) for x in (it.get("core_obligations") or [])[:2]))
                url = f"{base}{sdir}/i/{iid}/"
                if is_old(it):
                    ptitle = f"{name} – {sec.get('short')}" if "supersed" in name.lower() else f"{name} (superseded {sec.get('short')} rule)"
                else:
                    sfx = suffix if it.get("type") == "Master Direction" or not ss.get("page_suffix_other") else ss["page_suffix_other"]
                    ptitle = f"{name} – {sfx}" if ":" in name else f"{name}: {sfx}"
                ld = crumbs_ld([("Home", base), (sname, base + sdir + "/"), (name, url)])
                write(os.path.join(out, iid, "index.html"), page(ptitle, desc, url, base, 3, sec["id"],
                      f'<a href="../../../">Home</a> / <a href="../../">{E(sec.get("short"))}</a>', instrument_body(sec, it, stitle), stitle, ld))
                urls.append((url, it.get("updated_as_on") or it.get("issue_date"))); n += 1
        if "judgments" in d:
            data = json.load(open(os.path.join(ROOT, d["judgments"]), encoding="utf-8"))
            links += [(f'j/{j["id"]}/', j.get("title")) for j in data.get("judgments", [])]
            out = os.path.join(ROOT, sdir, "j")
            shutil.rmtree(out, ignore_errors=True)
            for j in data.get("judgments", []):
                url = f"{base}{sdir}/j/{j['id']}/"
                desc = short(f"{j.get('court')}, {fmt_date(j.get('date'))}: {j.get('topic')}. {j.get('issue') or ''}")
                ld = crumbs_ld([("Home", base), ("Financial Law Reporter", base + sdir + "/"), (str(j.get("title") or ""), url)])
                write(os.path.join(out, j["id"], "index.html"), page(judgment_title(j), desc, url, base, 3, sec["id"],
                      '<a href="../../../">Home</a> / <a href="../../">Financial Law Reporter</a>', judgment_body(j), "Financial Law Reporter", ld))
                urls.append((url, j.get("date"))); n += 1
        if links:
            ip = os.path.join(ROOT, sdir, "index.html")
            si = open(ip, encoding="utf-8").read()
            label = "judgment" if sec["id"] == "jud" else (sec.get("short") or stitle)
            si = put_block(si, STATIC_START, STATIC_END, section_links(sdir, label, links), r'<div id="view"><p class="tag"[^>]*>.*?</p>')
            open(ip, "w", encoding="utf-8").write(si)
    for t in hub.get("tools", []):
        if not noindex(t["href"]):
            urls.append((base + t["href"], None))
    for g in sorted(glob.glob(os.path.join(ROOT, "guides", "*", "index.html"))):
        urls.append((base + "guides/" + os.path.basename(os.path.dirname(g)) + "/", None))
    # Regulation maps, newsletter issues and the footer pages (about, contact, disclaimer...) are real pages too: list them unless noindex,
    # and give the ones without a canonical tag the same canonical and link-preview tags as the section pages.
    extra = [h for h, _ in FOOT_LINKS] + sorted(os.path.relpath(os.path.dirname(f), ROOT) + "/" for f in glob.glob(os.path.join(ROOT, "*", "map", "index.html"))) \
        + sorted("newsletter/" + os.path.basename(os.path.dirname(f)) + "/" for f in glob.glob(os.path.join(ROOT, "newsletter", "*", "index.html")))
    seen = {u for u, _ in urls}
    for h in extra:
        f = os.path.join(ROOT, h, "index.html")
        if not os.path.exists(f) or noindex(h) or base + h in seen:
            continue
        s = open(f, encoding="utf-8").read()
        if OG_START in s or 'rel="canonical"' not in s:
            d = re.search(r'<meta name="description" content="([^"]*)"', s)
            t = page_title(f)
            set_og(f, t, html.unescape(d.group(1)) if d else t, base + h, base)
        urls.append((base + h, None)); seen.add(base + h)
    home_static(hub, counts, base, totals)
    dates, changed = git_dates()
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u, _ in urls:
        f = u[len(base):].split("?")[0] + "index.html"
        lm = None if dates is None else today if f in changed or f not in dates else dates[f]
        sm.append(f"  <url><loc>{E(u)}</loc>{f'<lastmod>{lm}</lastmod>' if lm else ''}</url>")
    sm.append("</urlset>")
    write(os.path.join(ROOT, "sitemap.xml"), "\n".join(sm) + "\n")
    write(os.path.join(ROOT, "robots.txt"), f"User-agent: *\nAllow: /\nDisallow: /search/\n\nSitemap: {base}sitemap.xml\n")
    print(f"{n} static pages, {len(urls)} sitemap URLs")


if __name__ == "__main__":
    main()
