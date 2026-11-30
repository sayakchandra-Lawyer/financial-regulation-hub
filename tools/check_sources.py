#!/usr/bin/env python3
"""Fail if any update, judgment, news item or law title (assets/laws.json) has no link to its official source.
Run from anywhere:  python3 -I tools/check_sources.py   (exit code 1 lists what is missing)
"""
import json, glob, os, sys
from urllib.parse import urlparse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
# Official hosts accepted for section updates (regulators, ministries, gazette, statute and court sites).
OFFICIAL = ("rbi.org.in", "sebi.gov.in", "irdai.gov.in", "meity.gov.in", "ibbi.gov.in", "ifsca.gov.in",
            "nhb.org.in", "fiuindia.gov.in", "mca.gov.in", "egazette.gov.in", "egazette.nic.in", "indiacode.nic.in",
            "indiacode.gov.in", "pib.gov.in", "cert-in.org.in", "finmin.gov.in", "dea.gov.in", "incometaxindia.gov.in",
            "main.sci.gov.in", "sci.gov.in", "nclat.nic.in", "nclt.gov.in", "sansad.in",
            "financialservices.gov.in", "consumeraffairs.gov.in", "consumeraffairs.nic.in", "dolr.gov.in", "tn.gov.in", "karnataka.gov.in", "assam.gov.in",
            "nseindia.com", "nseindia.in", "bseindia.com")
def official(u):
    h = urlparse(u).netloc.lower()
    return any(h == d or h.endswith("." + d) for d in OFFICIAL)
def bad_url(u):
    return not isinstance(u, str) or not u.startswith("https://") or " " in u
problems = []
for f in sorted(glob.glob(os.path.join(ROOT, "*", "data", "updates.json"))):
    sec = os.path.relpath(f, ROOT).split(os.sep)[0]
    for u in json.load(open(f, encoding="utf-8")).get("updates", []):
        url = u.get("url")
        if not url: problems.append(f"{sec}: {u.get('id')} has no source link")
        elif bad_url(url): problems.append(f"{sec}: {u.get('id')} source link is not a plain https URL: {url}")
        elif not official(url): problems.append(f"{sec}: {u.get('id')} source link is not an official site: {url}")
lf = os.path.join(ROOT, "assets", "laws.json")
if os.path.exists(lf):
    for k, L in json.load(open(lf, encoding="utf-8")).get("laws", {}).items():
        url = L.get("url")
        if not url or bad_url(url): problems.append(f"laws.json: {k} ({L.get('name')}) has no plain https source link")
        elif not official(url): problems.append(f"laws.json: {k} ({L.get('name')}) source link is not an official site: {url}")
# Public pages carry no internal review notes (verification status, "checked on", "not retrieved").
import re as _re
_NOTE = _re.compile(r"UNVERIFIED|\((?:re)?checked\b|not retrieved|were not read|Provisional:|text not read")
for f in sorted(glob.glob(os.path.join(ROOT, "*", "data", "*.json"))):
    if os.path.basename(f) in ("fulltext.json",):
        continue
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        if _NOTE.search(line):
            problems.append(f"{os.path.relpath(f, ROOT)}:{n} carries an internal review note: {_NOTE.search(line).group(0)}")
jf = os.path.join(ROOT, "judgments", "data", "judgments.json")
if os.path.exists(jf):
    for j in json.load(open(jf, encoding="utf-8")).get("judgments", []):
        if not j.get("url") or bad_url(j["url"]): problems.append(f"judgments: {j.get('id')} has no source link")
for f in sorted(glob.glob(os.path.join(ROOT, "newsletter", "data", "*.json"))):
    d = json.load(open(f, encoding="utf-8")); name = "newsletter " + d.get("id", os.path.basename(f))
    for u in d.get("items", []) + d.get("judgments", []):
        url, label = u.get("url"), u.get("id") or u.get("title")
        if not url: problems.append(f"{name}: {label} has no source link")
        elif bad_url(url): problems.append(f"{name}: {label} source link is not a plain https URL: {url}")
        elif not official(url): problems.append(f"{name}: {label} source link is not an official site: {url}")
# Topic pages (topics/<slug>/data/topic.json): every item links to its issuer. ASCI is self-regulatory and
# must be labelled as such; TRAI, MIB and the Department of Consumer Affairs are added for these pages.
TOPIC_EXTRA = ("trai.gov.in", "mib.gov.in", "consumeraffairs.nic.in", "consumeraffairs.gov.in", "ascionline.in", "pfrda.org.in")
for f in sorted(glob.glob(os.path.join(ROOT, "topics", "*", "data", "topic.json"))):
    name = os.path.relpath(f, ROOT)
    for it in json.load(open(f, encoding="utf-8")).get("items", []):
        url, h = it.get("url"), urlparse(it.get("url") or "").netloc.lower()
        if not url or bad_url(url): problems.append(f"{name}: {it.get('id')} has no plain https source link")
        elif not (official(url) or any(h == d or h.endswith("." + d) for d in TOPIC_EXTRA)):
            problems.append(f"{name}: {it.get('id')} source link is not the issuer's site: {url}")
        elif "ascionline.in" in h and not it.get("selfreg"):
            problems.append(f"{name}: {it.get('id')} links to ASCI but is not labelled self-regulatory")
nf = os.path.join(ROOT, "news.json")
if os.path.exists(nf):
    for n in json.load(open(nf, encoding="utf-8")).get("items", []):
        if not n.get("url") or bad_url(n["url"]): problems.append(f"news.json: '{n.get('title','')[:60]}' has no source link")
if problems:
    print("Missing or unofficial source links:\n  " + "\n  ".join(problems)); sys.exit(1)
print("Source links: every update, judgment, newsletter and news item links to its source.")
