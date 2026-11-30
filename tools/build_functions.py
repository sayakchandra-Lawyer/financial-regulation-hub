#!/usr/bin/env python3
"""Tag each recorded change with the business functions it touches, for the dashboard's business impact map.

Reads every <section>/data/updates.json listed in hub.json and writes functions.json:
  {"as_of": "...", "functions": {id: label}, "tags": {"<section>/<update id>": [function ids]}}

Tags come from the words in each change (title, kind, what changed, who it applies to, actions), with
a fallback by section, and can be fixed by hand in OVERRIDE. At most three functions per change.
Run from the repo root after any data change:  python3 -I tools/build_functions.py
"""
import json, os, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))

FUNCTIONS = {
    "lend": "Lending and credit",
    "recov": "Collections and recovery",
    "treas": "Finance, treasury and capital",
    "cust": "Customers, sales and conduct",
    "tech": "Technology and cyber security",
    "data": "Data privacy",
    "gov": "Board and governance",
    "comp": "Compliance and reporting",
    "legal": "Legal and enforcement",
}

RULES = {
    "lend": r"\bloans?\b|lending|lender|borrower|credit (?:facilit|card|limit|risk)|co-lending|gold loan|microfinance|interest rate|sanction|loan-to-value|\bltv\b|guarantee|external commercial borrowing|\becb\b|securitis|pledge|housing loan|refinanc|priority sector|digital lending",
    "recov": r"recover|sarfaesi|\bdrt\b|insolven|\bibc\b|liquidat|moratorium|resolution (?:plan|process|professional)|default|\bnpa\b|non-performing|guarantor|cheque|creditor|stressed|wilful",
    "treas": r"capital|\bncds?\b|debenture|\bbonds?\b|commercial paper|\bcp\b|listing|\blisted\b|\bissue[sr]?\b|liquidity|\brepo\b|isin|investment|ind as|accounting|provision|financial statement|solvency|rating|margin|treasury|borrowing|deposit|fund|valuation|exchange rate|foreign currency|remittance",
    "cust": r"customer|grievance|ombudsman|complaint|mis-?sell|advertis|marketing|fair practice|claim|policyholder|investor (?:awareness|protection|charter)|distribut|\bagents?\b|\bdsas?\b|selling|sale of|consumer|charges|fees? (?:to|charged)|pricing|key fact|accessib|nomination|unclaimed|calls?\b|telemarket|1600|140xx|spam",
    "tech": r"cyber|information technology|\bit (?:governance|outsourcing|framework)|digital|\bapps?\b|\bapi\b|cloud|electronic|online (?:platform|portal|banking)|system audit|software|technolog|e-kyc|video|biometric|accessib",
    "data": r"personal data|\bdpdp\b|data protection|consent|privacy|data principal|data fiduciar|breach",
    "gov": r"\bboard\b|director|governance|committee|auditor|\baudit\b|shareholding|change (?:in|of) control|related part|remuneration|independent|compliance officer|chief|key managerial|fit and proper|merger|amalgamation",
    "comp": r"return|reporting|disclosure|filing|xbrl|\bkyc\b|\baml\b|money laundering|pmla|\bfaqs?\b|master circular|master direction|timeline|submit|intimat|register|registration|licen[cs]|record-?keeping|format",
    "legal": r"penalt|enforcement|adjudicat|show cause|settlement (?:proceeding|order|application|regulations)|court|judgment|ruling|tribunal|cancel|suspend|debar|prosecution|order against|compounding|arbitration",
}
SECTION_FALLBACK = {"dpdp": ["data"], "ibc": ["recov", "legal"], "exchanges": ["treas"], "companies": ["gov"],
                    "fema": ["treas", "lend"], "laws": ["legal"], "irdai": ["cust"], "nhb": ["lend"], "ifsc": ["comp"]}
# hand fixes: "<section>/<update id>": [function ids]
OVERRIDE = {
    "companies/U-2026-06-19-DPT3": ["comp", "treas"],
    "companies/U-2026-11-11-CSRDRAFT": ["gov", "comp"],
    "exchanges/U-2025-12-01-XBRL": ["comp", "tech"],
    "exchanges/U-2026-01-20-HVDLE": ["gov", "comp", "treas"],
    "exchanges/U-2026-11-02-CUSTPAY": ["treas"],
    "exchanges/U-2026-11-20-ALGO": ["tech", "comp"],
    "fema/U-2026-01-10-GUAR": ["lend", "treas", "comp"],
    "fema/U-2026-04-01-ODI": ["treas", "comp"],
    "fema/U-2026-04-20-RP": ["treas", "gov"],
    "fema/U-2026-10-10-RMID": ["treas", "comp"],
    "fema/U-2026-10-23-COMP": ["legal", "comp"],
    "fema/U-2026-11-02-EXIM2": ["treas", "comp"],
    "ifsc/U-2026-02-03-FCWEB": ["tech", "comp"],
    "ifsc/U-2026-02-26-SWIFT": ["tech", "comp"],
    "ifsc/U-2026-06-05-CMIAUDIT": ["comp", "gov"],
    "ifsc/U-2026-06-30-NETBANK": ["tech", "cust", "comp"],
    "ifsc/U-2026-07-31-NETBANK": ["tech", "cust", "comp"],
    "ifsc/U-2026-08-25-MAR": ["comp", "legal", "treas"],
    "ifsc/U-2026-08-26-FMEWEB": ["tech", "comp"],
    "ifsc/U-2026-11-04-GPULEASE": ["treas", "tech"],
    "ifsc/U-2026-11-04-TDSLEASE": ["treas"],
    "ifsc/U-2026-11-13-COMTRADE": ["treas", "comp"],
    "ifsc/U-2026-11-25-CERTIN": ["tech", "comp"],
    "ifsc/U-2026-11-25-MMDELIV": ["treas"],
    "irdai/U-2025-02-18-ASBA": ["tech", "cust"],
    "irdai/U-2025-10-09-FRAUD": ["comp", "legal"],
    "laws/U-2026-08-04-TN270": ["lend", "comp"],
    "laws/U-2026-08-17-PSS": ["tech", "cust", "legal"],
    "laws/U-2026-11-04-CERTAI": ["tech"],
    "nhb/U-2026-07-24-FPC": ["lend", "cust"],
    "nhb/U-2026-09-07-FMR": ["comp", "legal"],
    "nhb/U-2026-09-24-INS": ["cust", "lend"],
    "nhb/U-2026-11-12-ARB": ["legal", "recov"],
    "rbi/U-2026-11-05-CYBERPSO": ["tech", "comp"],
    "rbi/U-2026-11-11-DMT": ["cust", "tech", "comp"],
    "rbi/U-2026-11-23-GOV": ["gov"],
    "rbi/U-2026-11-26-UAPA": ["comp", "legal"],
    "rbi/U-2026-11-27-PAYDIR": ["tech", "cust", "comp"],
    "sebi/U-2026-10-12-PMS": ["comp", "cust"],
    "sebi/U-2026-11-04-PROI": ["comp", "cust"],
    "sebi/U-2026-11-05-PITFAQ": ["comp", "legal"],
    "sebi/U-2026-11-23-GMP": ["cust", "legal"],
    "sebi/U-2026-11-25-KRA": ["comp", "cust"],
}

PATS = {k: re.compile(v, re.I) for k, v in RULES.items()}


def tag(sec, u):
    title = u.get("title", "")
    body = " ".join([u.get("kind", ""), " ".join(u.get("changes") or []), u.get("applies", ""), " ".join(u.get("actions") or [])])
    score = {}
    for k, p in PATS.items():
        n = 3 * len(p.findall(title)) + len(p.findall(body))
        if n: score[k] = n
    if re.search(r"enforce|penalt", u.get("kind", ""), re.I): score["legal"] = score.get("legal", 0) + 10
    if sec == "dpdp": score["data"] = score.get("data", 0) + 10
    if sec == "ibc": score["recov"] = score.get("recov", 0) + 6
    picked = [k for k, n in sorted(score.items(), key=lambda x: -x[1]) if n >= 2][:3]
    return picked or SECTION_FALLBACK.get(sec, ["comp"])


def main():
    hub = json.load(open(os.path.join(ROOT, "hub.json"), encoding="utf-8"))
    tags = {}
    for s in hub["sections"]:
        p = (s.get("data") or {}).get("updates")
        if not p or not os.path.exists(os.path.join(ROOT, p)): continue
        for u in json.load(open(os.path.join(ROOT, p), encoding="utf-8")).get("updates", []):
            key = s["id"] + "/" + u["id"]
            tags[key] = OVERRIDE.get(key) or tag(s["id"], u)
    out = {"as_of": datetime.datetime.now(IST).date().isoformat(), "functions": FUNCTIONS, "tags": tags}
    with open(os.path.join(ROOT, "functions.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"functions.json: {len(tags)} changes tagged")


if __name__ == "__main__":
    main()
