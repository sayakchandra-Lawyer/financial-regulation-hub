"""Rules for the 'What applies to my entity' page (/entity/).

build_entity.py reads this file with the section registers and writes entity/data/entity.json.
Every instrument id, lens id and paragraph reference here is checked at build time.

feeds:   {"sec": section id, "lens": lens node id in that section's graph, "layers": optional list of layers}
rbi_cat: RBI category node (CAT-*) used with the layer chip, as on the RBI page
adds:    {"sec", "id", "scope": which part applies (optional), "paras": [first, last] checked in RBI full text,
          "note": plain-language summary}
via:     same as adds, but the rule binds the lender and reaches the user through the contract (drawn dashed)
"""

LAYERS = [("bl", "Base", "CAT-BL"), ("ml", "Middle", "CAT-ML"), ("ul", "Upper", "CAT-UL"), ("tl", "Top", "CAT-TL")]

# RBI instruments without category tags that bind every RBI-registered NBFC or HFC
RBI_GENERAL = [
    {"sec": "rbi", "id": "ACT-RBI"}, {"sec": "rbi", "id": "ACT-CICRA"}, {"sec": "rbi", "id": "ACT-PMLA"},
    {"sec": "rbi", "id": "NOT-UAPA"}, {"sec": "rbi", "id": "ACT-BUDS"}, {"sec": "rbi", "id": "ACT-IT"},
    {"sec": "rbi", "id": "ACT-COS"},
    {"sec": "rbi", "id": "ACT-SARFAESI", "scope": "Only NBFCs and HFCs notified as financial institutions under the Act"},
]
LENDER_FEEDS = [
    {"sec": "dpdp", "lens": "ENT-LEND"}, {"sec": "ibc", "lens": "ENT-FC"},
    {"sec": "ibc", "lens": "ENT-FSP", "layers": ["ml", "ul", "tl"]},
    {"sec": "laws", "lens": "ENT-LNDR"},
]
# microfinance lenders also see the State money-lending and coercive-recovery laws
MFI_FEED = [{"sec": "laws", "lens": "ENT-MFI"}]

# an HFC is supervised by NHB: show the NHB section through its HFC lens
CA_FEED = [{"sec": "companies", "lens": "ENT-NBFC"}]
NHB_FEED = [{"sec": "nhb", "lens": "ENT-HFC"}]

# entity families: the first question. Each type carries "fam"; other choices carry "fams" (shown only for those families)
FAMILIES = [
    {"id": "lender", "label": "Registered with RBI", "tip": "NBFCs, housing finance companies, and payment aggregators or PPI issuers authorised by RBI."},
    {"id": "secm", "label": "Registered with SEBI", "tip": "Mutual funds, stock brokers, AIF managers and merchant bankers."},
    {"id": "ins", "label": "Registered with IRDAI", "tip": "Insurers and insurance intermediaries."},
    {"id": "gift", "label": "IFSC unit (GIFT City)", "tip": "Banking units, finance companies, fund managers, market intermediaries and insurance offices licensed by IFSCA."},
    {"id": "fin", "label": "Fintech or digital platform", "tip": "An app or website that offers loans, insurance or investments of regulated firms, with no primary registration of its own."},
    {"id": "other", "label": "Others", "tip": "No licence of its own: a listed company, a fintech acting as lending service provider, a DSA or a recovery agent."},
]
ALLF = [f["id"] for f in FAMILIES]
LENDF = ["lender", "other", "fin"]
LICF = ["lender", "secm", "fin", "other"]   # other licences a firm can add to its primary registration

GROUPS = [
    {"id": "type", "label": "What is it?", "hint": "pick one", "single": True},
    {"id": "layer", "label": "Size under scale based regulation", "hint": "NBFCs and HFCs", "single": True},
    {"id": "listed", "label": "Listed on a stock exchange"},
    {"id": "lic", "label": "Licences and registrations"},
    {"id": "role", "label": "Roles for other firms", "hint": "no licence",
     "help": "Not licences. RBI rules bind the lender, which passes them to you by contract."},
    {"id": "act", "label": "What it does"},
]

def nbfc_type(i, label, cat, layers, extra=(), sectors=("lending",)):
    return {"id": i, "fam": "lender", "tip": TIPS[i], "group": "type", "label": label, "rbi_cat": cat, "layers": list(layers), "rbi": True,
            "adds": RBI_GENERAL + list(extra), "feeds": LENDER_FEEDS + CA_FEED, "sectors": list(sectors)}

ALL4 = ["bl", "ml", "ul", "tl"]
TIPS = {
    "icc": "Most lending and leasing NBFCs: personal, vehicle, business, gold and property loans. Large diversified lenders are here too.",
    "hfc": "Lends mainly for housing and is registered with RBI as a housing finance company.",
    "cic": "Holding company whose assets are mainly investments in, and loans to, its group companies.",
    "mfi": "Gives collateral-free loans to low-income households.",
    "factor": "Mainly buys or finances trade receivables (factoring).",
    "ifc": "Mainly lends to infrastructure projects.",
    "idf": "Infrastructure debt fund set up as an NBFC.",
    "p2p": "Runs a peer-to-peer lending platform.",
    "aa": "Account aggregator: moves a customer's financial data with consent.",
}
ATTRS = [
    nbfc_type("icc", "NBFC (Investment and Credit)", "CAT-ICC", ALL4),
    dict(nbfc_type("hfc", "Housing Finance Company", "CAT-HFC", ["ml", "ul", "tl"], [{"sec": "rbi", "id": "ACT-NHB"}], ("lending", "hfc")), feeds=LENDER_FEEDS + CA_FEED + NHB_FEED),
    nbfc_type("cic", "Core Investment Company", "CAT-CIC", ["ml", "ul", "tl"]),
    dict(nbfc_type("mfi", "NBFC-MFI", "CAT-MFI", ALL4), feeds=LENDER_FEEDS + CA_FEED + MFI_FEED),
    nbfc_type("factor", "NBFC-Factor", "CAT-FACTOR", ALL4,
              [{"sec": "rbi", "id": "ACT-FRA"}, {"sec": "rbi", "id": "REG-FACTORS"}, {"sec": "rbi", "id": "REG-ASSIGN"}]),
    nbfc_type("ifc", "NBFC-IFC", "CAT-IFC", ALL4),
    nbfc_type("idf", "IDF-NBFC", "CAT-IDF", ALL4),
    nbfc_type("p2p", "NBFC-P2P", "CAT-P2P", ["bl"]),
    nbfc_type("aa", "NBFC-AA", "CAT-AA", ["bl"]),
    # payment system operators: authorised by RBI under the Payment and Settlement Systems Act, not NBFCs (no category or layer)
    {"id": "pao", "fam": "lender", "group": "type", "label": "Payment aggregator (authorised by RBI)", "tip": "Collects payments for online or in-store merchants under an RBI authorisation. Often the payments arm of a financial group's digital platform.", "layers": [],
     "adds": [{"sec": "rbi", "id": "MD-PA"}] + [{"sec": "rbi", "id": "ACT-PSS"}, {"sec": "rbi", "id": "MD-AUTH"}, {"sec": "rbi", "id": "MD-EMANDATE"}, {"sec": "rbi", "id": "ACT-PMLA"}, {"sec": "rbi", "id": "ACT-IT"}], "feeds": [{"sec": "dpdp", "lens": "ENT-PROC"}], "sectors": []},
    {"id": "ppio", "fam": "lender", "group": "type", "label": "PPI issuer (authorised by RBI)", "tip": "Issues wallets or prepaid cards under an RBI authorisation.", "layers": [],
     "adds": [{"sec": "rbi", "id": "MD-PPI"}] + [{"sec": "rbi", "id": "ACT-PSS"}, {"sec": "rbi", "id": "MD-AUTH"}, {"sec": "rbi", "id": "MD-EMANDATE"}, {"sec": "rbi", "id": "ACT-PMLA"}, {"sec": "rbi", "id": "ACT-IT"}], "feeds": [{"sec": "dpdp", "lens": "ENT-PROC"}], "sectors": []},
    {"id": "unreg", "fam": "other", "group": "type", "label": "Company not registered with RBI", "tip": "No licence of its own. For example a listed company, a fintech acting as lending service provider, or a DSA. Add a listing, licence or role below.", "layers": [], "adds": [],
     "feeds": [], "sectors": []},

    {"id": "fint", "fam": "fin", "group": "type", "label": "Digital platform for financial products", "tip": "Offers loans, insurance or investments of regulated lenders, insurers and funds through its app or website. Add its licences (for example IRDAI corporate agent) and roles (for example lending service provider) in the next steps.", "layers": [],
     "feeds": [{"sec": "dpdp", "lens": "ENT-PROC"}], "sectors": []},

    # insurers: IRDAI tags rules for life and health insurers; a general insurer gets the rules tagged for both (those that bind every insurer)
    {"id": "life", "fam": "ins", "group": "type", "label": "Life insurer", "tip": "Registered with IRDAI to write life insurance.", "layers": [],
     "feeds": [{"sec": "irdai", "lens": "ENT-LIFE"}, {"sec": "dpdp", "lens": "ENT-INS"}], "sectors": ["life"]},
    {"id": "health", "fam": "ins", "group": "type", "label": "Standalone health insurer", "tip": "Registered with IRDAI to write health insurance only.", "layers": [],
     "feeds": [{"sec": "irdai", "lens": "ENT-HEALTH"}, {"sec": "dpdp", "lens": "ENT-INS"}], "sectors": ["health"]},
    {"id": "gen", "fam": "ins", "group": "type", "label": "General insurer", "tip": "Motor, property, health and other non-life cover. Shows the IRDAI rules that bind every insurer; rules only for general insurance products are not on this site yet.", "layers": [],
     "feeds": [{"sec": "irdai", "lens": "ENT-LIFE", "and": "ENT-HEALTH"}, {"sec": "irdai", "lens": "ENT-HEALTH", "and": "ENT-LIFE"}, {"sec": "dpdp", "lens": "ENT-INS"}], "sectors": ["health"]},
    {"id": "ica", "fam": "ins", "group": "type", "label": "Corporate agent", "tip": "A company registered with IRDAI to sell insurance for up to nine insurers in each line. Insurance brokers are not on this site yet.", "layers": [],
     "feeds": [{"sec": "irdai", "lens": "ENT-CA"}, {"sec": "dpdp", "lens": "ENT-INS"}], "sectors": ["life", "health"]},
    {"id": "iwa", "fam": "ins", "group": "type", "label": "Insurance web aggregator", "tip": "Registered with IRDAI to compare insurance products online and sell them.", "layers": [],
     "feeds": [{"sec": "dpdp", "lens": "ENT-INS"}], "sectors": ["life", "health"],
     "adds": [{"sec": "irdai", "id": "REG-WA"}, {"sec": "irdai", "id": "REG-INTERMED-AMD2026", "scope": "Chapter IV, web aggregators"}, {"sec": "irdai", "id": "FAQ-INTERMED-2026"},
              {"sec": "irdai", "id": "GDL-ISNP"}, {"sec": "irdai", "id": "REG-EOM", "scope": "Commission limits"}, {"sec": "irdai", "id": "MC-PPHI", "scope": "Sales conduct and disclosures"},
              {"sec": "irdai", "id": "ACT-INS"}, {"sec": "irdai", "id": "MC-CYBER"}, {"sec": "irdai", "id": "MC-AML"},
              {"sec": "laws", "id": "RULES-ECOM"}, {"sec": "laws", "id": "RULES-ITINT"}, {"sec": "laws", "id": "ACT-CPA"}]},
    {"id": "amc", "fam": "secm", "group": "type", "label": "Mutual fund / AMC", "tip": "Asset management company running a SEBI-registered mutual fund.", "layers": [],
     "feeds": [{"sec": "sebi", "lens": "ENT-AMC"}, {"sec": "dpdp", "lens": "ENT-SEC"}], "sectors": ["mf"]},
    {"id": "brk", "fam": "secm", "group": "type", "label": "Stock broker", "tip": "SEBI-registered member of a stock exchange. Brings in NSE and BSE rules and bye-laws and the bond-market rules members follow.", "layers": [],
     "feeds": [{"sec": "sebi", "lens": "ENT-BRK"}, {"sec": "dpdp", "lens": "ENT-SEC"}], "sectors": ["broking"],
     "adds": [{"sec": "exchanges", "id": "NSE-BYELAWS"}, {"sec": "exchanges", "id": "BSE-RULES"},
              {"sec": "exchanges", "id": "SEBI-MC-SECC", "scope": "What exchanges and clearing corporations require of their members"},
              {"sec": "exchanges", "id": "NSE-REG-WDM", "scope": "If you deal in NSE's debt segment"},
              {"sec": "exchanges", "id": "NSE-NCL-DEBT-MC-2026", "scope": "Settling bond, CP and CD trades through NSE Clearing"},
              {"sec": "exchanges", "id": "BSE-CLEARING-DEBT-2026", "scope": "Settling debt deals through BSE's clearing corporation"},
              {"sec": "exchanges", "id": "NSE-RFQ-20261016", "scope": "Trading corporate bonds and CP on the RFQ platform"},
              {"sec": "exchanges", "id": "NSE-OBPP-20260817", "scope": "If you run an online bond platform"},
              {"sec": "exchanges", "id": "NSE-LWF-20260211", "scope": "Clients using the liquidity window put option"},
              {"sec": "exchanges", "id": "NSE-TREPO-20260917", "scope": "If you use the tri-party repo platform"},
              {"sec": "exchanges", "id": "NSE-EBP-OG", "scope": "Bidding for clients on the electronic book"},
              {"sec": "exchanges", "id": "BSE-EBP-OG", "scope": "Bidding for clients on the electronic book"}]},
    {"id": "aif", "fam": "secm", "group": "type", "label": "AIF manager", "tip": "Manager of a SEBI-registered alternative investment fund.", "layers": [],
     "feeds": [{"sec": "sebi", "lens": "ENT-AIF"}, {"sec": "dpdp", "lens": "ENT-SEC"}], "sectors": []},
    {"id": "arr", "fam": "secm", "group": "type", "label": "Merchant banker / arranger", "tip": "Arranges debt issues and bids on the electronic book. Investment advisers and depository participants are not on this site yet.", "layers": [],
     "feeds": [{"sec": "exchanges", "lens": "ENT-ARR"}, {"sec": "dpdp", "lens": "ENT-SEC"}], "sectors": []},
    {"id": "ibu", "fam": "gift", "group": "type", "label": "IFSC Banking Unit", "tip": "A bank's branch or subsidiary in GIFT City (IBU or IBC).", "layers": [],
     "feeds": [{"sec": "ifsc", "lens": "ENT-IBU"}], "sectors": []},
    {"id": "gfc", "fam": "gift", "group": "type", "label": "IFSC finance company", "tip": "Finance company or finance unit in GIFT City.", "layers": [],
     "feeds": [{"sec": "ifsc", "lens": "ENT-FC"}], "sectors": []},
    {"id": "fme", "fam": "gift", "group": "type", "label": "Fund management entity", "tip": "Runs funds from GIFT City.", "layers": [],
     "feeds": [{"sec": "ifsc", "lens": "ENT-FME"}], "sectors": []},
    {"id": "cmi", "fam": "gift", "group": "type", "label": "IFSC market intermediary", "tip": "Broker, depository participant or similar in GIFT City.", "layers": [],
     "feeds": [{"sec": "ifsc", "lens": "ENT-CMI"}], "sectors": []},
    {"id": "gins", "fam": "gift", "group": "type", "label": "IFSC insurance office", "tip": "Insurer or insurance intermediary office in GIFT City.", "layers": [],
     "feeds": [{"sec": "ifsc", "lens": "ENT-INS"}], "sectors": []},

    {"id": "bl", "group": "layer", "label": "Base", "tip": "Non-deposit-taking NBFCs with assets below Rs 1,000 crore, plus P2P and AA platforms.", "short": "Base Layer"}, {"id": "ml", "group": "layer", "label": "Middle", "tip": "Non-deposit-taking NBFCs with assets of Rs 1,000 crore or more, all deposit-taking NBFCs, and all HFCs, CICs, IFCs and IDFs.", "short": "Middle Layer"},
    {"id": "ul", "group": "layer", "label": "Upper", "tip": "NBFCs that RBI names each year as Upper Layer. Most large diversified lenders are here.", "short": "Upper Layer"}, {"id": "tl", "group": "layer", "label": "Top", "tip": "Kept for NBFCs RBI may move up from the Upper Layer. Currently empty.", "short": "Top Layer"},

    {"id": "eq", "group": "listed", "label": "Equity shares", "short": "Listed equity",
     "feeds": [{"sec": "sebi", "lens": "ENT-LE"}, {"sec": "exchanges", "lens": "ENT-EQ"}]},
    {"id": "debt", "group": "listed", "label": "Debt (NCDs, NCRPS)", "short": "Listed debt",
     "feeds": [{"sec": "sebi", "lens": "ENT-LD"}, {"sec": "exchanges", "lens": "ENT-DEBT"}]},
    {"id": "cp", "group": "listed", "label": "Commercial paper", "short": "Listed CP",
     "feeds": [{"sec": "sebi", "lens": "ENT-LD"}, {"sec": "exchanges", "lens": "ENT-DEBT"}],
     "adds": [{"sec": "rbi", "id": "MD-CPNCD", "rbi_only": True,
               "scope": "CP and NCDs of up to one year, if all fund-based bank and NBFC facilities are Standard at issue"}]},

    {"id": "ca", "fams": LICF + ["gift"], "group": "lic", "label": "IRDAI corporate agent",
     "feeds": [{"sec": "irdai", "lens": "ENT-CA"}, {"sec": "dpdp", "lens": "ENT-INS"}], "sectors": ["life", "health"]},
    {"id": "arn", "fams": LICF, "group": "lic", "label": "Mutual fund distributor (AMFI ARN)",
     "tip": "Registered with AMFI to sell mutual fund units. Same rules as 'Sells mutual fund products'.",
     "adds": [{"sec": "sebi", "id": "MC-MF", "scope": "Chapter 16: distributor certification and AMFI registration, ARN on forms, commission and due diligence"},
              {"sec": "sebi", "id": "REG-MF"},
              {"sec": "sebi", "id": "REG-IA", "scope": "Reg. 22: keep distribution separate from investment advice for the same client"},
              {"sec": "rbi", "id": "MD-FINSVC", "paras": [6, 6], "rbi_only": True, "scope": "Para 6, Board policy on mutual fund distribution"},
              {"sec": "rbi", "id": "MD-FINSVC", "paras": [50, 50], "rbi_only": True, "scope": "Para 50, conditions for NBFCs distributing mutual funds"}]},
    {"id": "pa", "fams": LICF, "group": "lic", "label": "Payment aggregator (RBI)",
     "adds": [{"sec": "rbi", "id": "MD-PA"}, {"sec": "rbi", "id": "ACT-PSS"}, {"sec": "rbi", "id": "MD-AUTH"}, {"sec": "rbi", "id": "MD-EMANDATE"}]},
    {"id": "ppi", "fams": LICF, "group": "lic", "label": "PPI issuer (RBI)",
     "adds": [{"sec": "rbi", "id": "MD-PPI"}, {"sec": "rbi", "id": "ACT-PSS"}, {"sec": "rbi", "id": "MD-AUTH"}, {"sec": "rbi", "id": "MD-EMANDATE"}]},
    {"id": "dep", "fams": ["lender"], "group": "lic", "label": "Takes public deposits", "rbi_only": True, "rbi_cat_add": "CAT-D",
     "adds": [{"sec": "rbi", "id": "ACT-BUDS"}]},
    {"id": "ifsc", "fams": ["lender"], "group": "lic", "label": "IFSC unit (GIFT City)", "feeds": [{"sec": "ifsc", "lens": "ENT-FC"}]},

    {"id": "lsp", "fams": LENDF + ["secm"], "group": "role", "label": "Lending Service Provider (LSP)", "feeds": [{"sec": "dpdp", "lens": "ENT-PROC"}],
     "via": [
        {"sec": "rbi", "id": "MD-CREDIT", "paras": [6, 30], "scope": "Chapter III, Digital Lending (paras 6-30)",
         "note": "Your lender must sign a contract with you, run due diligence on you, list you on its website and stay liable for what you do."},
        {"sec": "rbi", "id": "MD-OUTS", "scope": "Chapter III, outsourcing of financial services",
         "note": "Your lender's outsourcing policy, audit and inspection rights apply to your work."},
        {"sec": "rbi", "id": "MD-KYC", "scope": "Only if you carry out customer due diligence for the lender",
         "note": "KYC done for the lender must meet its KYC Directions; the lender stays responsible."}]},
    {"id": "dsa", "fams": LENDF + ["secm"], "group": "role", "label": "DSA / DMA for a lender", "feeds": [{"sec": "dpdp", "lens": "ENT-PROC"}],
     "via": [
        {"sec": "rbi", "id": "MD-RBC", "paras": [98, 101], "scope": "Paras 98-101",
         "note": "Trained staff, an undertaking to follow the lender's code of conduct, and DoT telemarketer registration where you make calls. From 1 January 2027 these rules move to Chapter IIIA (paras 101A to 101ZA): calling hours of 09:00 to 19:00, DND preferences, no visits without consent, and your name on the lender's published DSA/DMA list."},
        {"sec": "rbi", "id": "MD-HFC", "paras": [155, 157], "scope": "Paras 155-157, if the lender is an HFC",
         "note": "Model code of conduct for DSAs / DMAs of HFCs, with inspection of your work by the HFC."}]},
    {"id": "rec", "fams": LENDF, "group": "role", "label": "Recovery agent", "feeds": [{"sec": "dpdp", "lens": "ENT-PROC"}],
     "via": [
        {"sec": "rbi", "id": "MD-RBC", "paras": [92, 99], "scope": "Paras 92-99",
         "note": "Due diligence on you and your staff, an authorisation letter and notice for every visit, and your details on the lender's website."},
        {"sec": "rbi", "id": "MD-CREDIT", "paras": [9, 9], "scope": "Para 9(6), digital loans",
         "note": "The borrower is told about you by email or SMS before you make contact."},
        {"sec": "rbi", "id": "MD-HFC", "paras": [170, 170], "scope": "Para 170, if the lender is an HFC",
         "note": "Guidelines for recovery agents of HFCs, including training and limits on incentives."}]},
    {"id": "dla", "fams": LENDF, "group": "role", "label": "Digital lending app operator", "feeds": [{"sec": "dpdp", "lens": "ENT-PROC"}],
     "via": [
        {"sec": "rbi", "id": "MD-CREDIT", "paras": [13, 18], "scope": "Paras 13-18, data and DLA reporting",
         "note": "Need-based data collection with explicit consent, storage in India, and reporting of the app to RBI by the lender."}]},

    {"id": "dl", "fams": ["lender"], "group": "act", "label": "Digital lending through LSPs", "rbi_only": True,
     "adds": [{"sec": "rbi", "id": "MD-CREDIT", "paras": [6, 30], "scope": "Chapter III, Digital Lending (paras 6-30)"}]},
    {"id": "gold", "fams": ["lender"], "group": "act", "label": "Gold and silver loans", "rbi_only": True,
     "adds": [{"sec": "rbi", "id": "MD-CREDIT", "paras": [30, 50], "scope": "Chapter IV, gold and silver collateral (paras 30-50)"}]},
    {"id": "colend", "fams": ["lender"], "group": "act", "label": "Co-lending", "rbi_only": True,
     "adds": [{"sec": "rbi", "id": "MD-TDCR", "paras": [97, 130], "scope": "Part B, Co-Lending Arrangements (paras 97-130)"}]},
    {"id": "las", "fams": LENDF + ["secm"], "group": "act", "label": "Loans against shares",
     "feeds": [{"sec": "exchanges", "lens": "ENT-LEND"}],
     "adds": [{"sec": "rbi", "id": "MD-CREDIT", "paras": [104, 108], "rbi_only": True, "scope": "Chapter VIII (paras 104-108), including LTV for loans against shares"}]},
    {"id": "sec", "fams": ["lender"], "group": "act", "label": "Securitisation and loan transfers", "rbi_only": True,
     "adds": [{"sec": "rbi", "id": "MD-SEC"}, {"sec": "rbi", "id": "MD-TDCR", "paras": [13, 95], "scope": "Part A, transfer of loans (paras 13-95)"}]},
    {"id": "cards", "fams": ["lender"], "group": "act", "label": "Credit cards", "rbi_only": True,
     "adds": [{"sec": "rbi", "id": "MD-CARDS"}, {"sec": "rbi", "id": "MD-AUTH"}, {"sec": "rbi", "id": "MD-EMANDATE"}, {"sec": "rbi", "id": "ACT-PSS"}]},
    {"id": "ecb", "fams": ["lender", "secm", "fin", "other"], "group": "act", "label": "Borrows abroad or lends to non-residents",
     "feeds_rbi": [{"sec": "fema", "lens": "ENT-NBFC"}], "feeds_other": [{"sec": "fema", "lens": "ENT-BOR"}, {"sec": "fema", "lens": "ENT-LEND"}]},

    # selling and distribution: what the entity sells, and through which channel
    {"id": "sellh", "fams": ["ins"], "types": ["health"], "group": "act", "label": "Sells health insurance products",
     "tip": "Product rules, sales through agents and intermediaries, commission limits and sales conduct.",
     "adds": [{"sec": "irdai", "id": "MC-HEALTH", "scope": "Health products and claims"}, {"sec": "irdai", "id": "REG-PROD", "scope": "Product filing and design"}, {"sec": "irdai", "id": "REG-AGENT", "scope": "Agents who sell for you"}, {"sec": "irdai", "id": "REG-EOM", "scope": "Commission and expense limits"}, {"sec": "irdai", "id": "MC-EOM"}, {"sec": "irdai", "id": "REG-SUGAM", "scope": "Selling on Bima Sugam"}, {"sec": "irdai", "id": "MC-PPHI", "scope": "Sales conduct and disclosures"}, {"sec": "irdai", "id": "CIR-20250218-30", "scope": "Premium collection by UPI blocking"}, {"sec": "irdai", "id": "GDL-ISNP", "scope": "Selling on its own website or app"}]},
    {"id": "selll", "fams": ["ins"], "types": ["life"], "group": "act", "label": "Sells life insurance products",
     "tip": "Product rules, sales through agents and intermediaries, commission limits and sales conduct.",
     "adds": [{"sec": "irdai", "id": "MC-LIFE", "scope": "Life products"}, {"sec": "irdai", "id": "REG-PROD", "scope": "Product filing and design"}, {"sec": "irdai", "id": "REG-AGENT", "scope": "Agents who sell for you"}, {"sec": "irdai", "id": "REG-EOM", "scope": "Commission and expense limits"}, {"sec": "irdai", "id": "MC-EOM"}, {"sec": "irdai", "id": "REG-SUGAM", "scope": "Selling on Bima Sugam"}, {"sec": "irdai", "id": "MC-PPHI", "scope": "Sales conduct and disclosures"}, {"sec": "irdai", "id": "CIR-20250218-30", "scope": "Premium collection by UPI blocking"}, {"sec": "irdai", "id": "GDL-ISNP", "scope": "Selling on its own website or app"}]},
    {"id": "sellg", "fams": ["ins"], "types": ["gen"], "group": "act", "label": "Sells general insurance products",
     "tip": "Product rules, sales through agents and intermediaries, commission limits, motor third party and sales conduct.",
     "adds": [{"sec": "irdai", "id": "MC-RRS", "scope": "Motor third party and rural obligations"}, {"sec": "irdai", "id": "REG-PROD", "scope": "Product filing and design"}, {"sec": "irdai", "id": "REG-AGENT", "scope": "Agents who sell for you"}, {"sec": "irdai", "id": "REG-EOM", "scope": "Commission and expense limits"}, {"sec": "irdai", "id": "MC-EOM"}, {"sec": "irdai", "id": "REG-SUGAM", "scope": "Selling on Bima Sugam"}, {"sec": "irdai", "id": "MC-PPHI", "scope": "Sales conduct and disclosures"}, {"sec": "irdai", "id": "CIR-20250218-30", "scope": "Premium collection by UPI blocking"}, {"sec": "irdai", "id": "GDL-ISNP", "scope": "Selling on its own website or app"}]},
    {"id": "sellins", "fams": ["lender", "secm", "fin", "other"], "group": "act", "label": "Sells insurance products of an insurer",
     "tip": "Needs IRDAI registration, usually as a corporate agent (pick it in step 3 too).",
     "adds": [{"sec": "irdai", "id": "REG-CA", "scope": "Registration and conduct of corporate agents"},
              {"sec": "irdai", "id": "REG-INTERMED-AMD2026"}, {"sec": "irdai", "id": "FAQ-INTERMED-2026"},
              {"sec": "irdai", "id": "REG-EOM", "scope": "Commission limits"},
              {"sec": "irdai", "id": "GDL-ISNP", "scope": "Only if it sells on its own website or app"},
              {"sec": "rbi", "id": "MD-FINSVC", "paras": [32, 33], "rbi_only": True, "scope": "Paras 32-33, NBFCs as insurance agents"}]},
    {"id": "sellmf", "fams": ["lender", "secm", "fin", "other"], "group": "act", "label": "Sells mutual fund products",
     "tip": "Needs AMFI registration as a mutual fund distributor (pick the ARN in step 3 too). SEBI distributor rules and, for NBFCs, the RBI conditions.",
     "adds": [{"sec": "sebi", "id": "MC-MF", "scope": "Chapter 16: distributor certification and AMFI registration, ARN on forms, commission and due diligence"}, {"sec": "sebi", "id": "REG-MF"},
              {"sec": "sebi", "id": "REG-IA", "scope": "Reg. 22: keep distribution separate from investment advice for the same client"},
              {"sec": "rbi", "id": "MD-FINSVC", "paras": [6, 6], "rbi_only": True, "scope": "Para 6, Board policy on mutual fund distribution"},
              {"sec": "rbi", "id": "MD-FINSVC", "paras": [50, 50], "rbi_only": True, "scope": "Para 50, conditions for NBFCs distributing mutual funds"}]},
    {"id": "mkt", "fams": ["lender", "secm", "fin", "other"], "group": "act", "label": "Runs an online marketplace for financial products",
     "tip": "Consumer, IT Act, FDI marketplace, payment and data rules.",
     "adds": [{"sec": "laws", "id": "RULES-ECOM", "scope": "Duties of marketplaces and sellers"},
              {"sec": "laws", "id": "RULES-ITINT", "scope": "Due diligence and grievance officer"},
              {"sec": "laws", "id": "ACT-CPA", "scope": "Unfair trade practices"},
              {"sec": "laws", "id": "ACT-IT", "scope": "Intermediary safe harbour"},
              {"sec": "irdai", "id": "REG-WA", "scope": "Only if it compares or sells insurance: needs IRDAI registration (as a web aggregator, broker or corporate agent). A web aggregator may not show other financial products"},
              {"sec": "fema", "id": "RULES-NDI", "scope": "Foreign investment in e-commerce: marketplace model"},
              {"sec": "rbi", "id": "MD-PA", "scope": "Only if it collects or settles payments for sellers"},
              {"sec": "dpdp", "id": "T-CONSENT", "scope": "Notice and consent for customer data"}]},

    # advertising, marketing and influencers (topic page: topics/advertising/)
    {"id": "advr", "fams": ["lender"], "group": "act", "label": "Advertises or markets to retail customers", "rbi_only": True,
     "tip": "Ads, social media, calls and messages, sales through staff or DSAs, and app journeys. The Advertising, marketing and selling page (Research tools) lists every rule in one place.",
     "adds": [{"sec": "rbi", "id": "MD-RBC", "scope": "Chapter IIIA, advertising, marketing and sale, in force from 1 January 2027 (Second Amendment of 15 June 2026)"},
              {"sec": "laws", "id": "ACT-CPA", "scope": "Misleading advertisements, endorsements and CCPA penalties"},
              {"sec": "dpdp", "id": "T-CONSENT", "scope": "Consent for using customer data in marketing"}]},
    {"id": "advs", "fams": ["secm"], "group": "act", "label": "Advertises, uses social media or works with influencers",
     "tip": "No association with unregistered persons who advise or claim returns, registration details on social media, and exchange approval for broker ads. The Advertising, marketing and selling page (Research tools) lists every rule in one place.",
     "adds": [{"sec": "sebi", "id": "REG-INTERMED", "scope": "Chapter on association with persons engaged in prohibited activities (August 2024 amendment)"},
              {"sec": "laws", "id": "ACT-CPA", "scope": "Misleading advertisements and endorsements"}]},
    {"id": "advi", "fams": ["ins"], "group": "act", "label": "Advertises insurance products",
     "tip": "Insurer approval of distributors' ads, advertising rules in the 2024 Master Circular, and 1600-series numbers for service calls. The Advertising, marketing and selling page (Research tools) lists every rule in one place.",
     "adds": [{"sec": "irdai", "id": "REG-PPHI", "scope": "Advertisements by insurers and distributors"},
              {"sec": "irdai", "id": "MC-OPS", "scope": "Detailed advertising rules"},
              {"sec": "irdai", "id": "CIR-20260107-19", "scope": "1600-series numbers for service and transactional calls"},
              {"sec": "laws", "id": "ACT-CPA", "scope": "Misleading advertisements and endorsements"}]},
    {"id": "advf", "fams": ["fin", "other"], "group": "act", "label": "Markets financial products to customers (ads, social media, calls)",
     "tip": "Consumer law on misleading ads and endorsements, consent for customer data, and the regulated firm's own advertising rules passed to you by contract. The Advertising, marketing and selling page (Research tools) lists every rule in one place.",
     "adds": [{"sec": "laws", "id": "ACT-CPA", "scope": "Misleading advertisements, endorsements and CCPA penalties"},
              {"sec": "dpdp", "id": "T-CONSENT", "scope": "Consent for using customer data in marketing"},
              {"sec": "rbi", "id": "MD-RBC", "scope": "If you market for an NBFC: Chapter IIIA conduct rules for DSAs, DMAs and sub-agents, from 1 January 2027"}]},

    {"id": "nps", "fams": ["lender"], "group": "act", "label": "Distributes NPS as a Point of Presence", "rbi_only": True,
     "tip": "Needs PFRDA registration as a Point of Presence; not open to Base Layer NBFCs. PFRDA's own rules are listed on the Advertising, marketing and selling page (Research tools).",
     "adds": [{"sec": "rbi", "id": "MD-FINSVC", "paras": [53, 57], "scope": "Paras 53-57, NBFCs as NPS Points of Presence"}]},

    # activities for the other families ("types" narrows a choice to some entity types)
    {"id": "fdi", "fams": ["lender", "secm", "ins", "fin", "other"], "group": "act", "label": "Has foreign shareholders (FDI)",
     "tip": "Foreign investment in its shares: sectoral caps and conditions, pricing and reporting.",
     "adds": [{"sec": "fema", "id": "RULES-NDI"}, {"sec": "fema", "id": "MD-FDI"}, {"sec": "fema", "id": "REG-MOP"}, {"sec": "fema", "id": "MD-REP"}]},
    {"id": "hlth", "fams": ["ins"], "types": ["gen"], "group": "act", "label": "Writes health insurance",
     "adds": [{"sec": "irdai", "id": "MC-HEALTH"}, {"sec": "irdai", "id": "CIR-20250130-31"}, {"sec": "irdai", "id": "CIR-20260731-32"}]},
    {"id": "tpa", "fams": ["ins"], "types": ["health", "gen"], "group": "act", "label": "Cashless claims through TPAs and hospital networks",
     "adds": [{"sec": "irdai", "id": "CIR-20260731-32"}]},
    {"id": "sbox", "fams": ["ins"], "types": ["life", "health", "gen"], "group": "act", "label": "Testing a product in the IRDAI regulatory sandbox",
     "adds": [{"sec": "irdai", "id": "REG-SANDBOX"}]},
    {"id": "dp", "fams": ["secm"], "types": ["brk"], "group": "act", "label": "Acts as a depository participant",
     "adds": [{"sec": "sebi", "id": "REG-DP"}, {"sec": "sebi", "id": "MC-DP"}, {"sec": "sebi", "id": "ACT-DEP"}]},
    {"id": "advice", "fams": ["secm"], "types": ["brk", "amc"], "group": "act", "label": "Gives investment advice or research reports",
     "adds": [{"sec": "sebi", "id": "REG-IA"}, {"sec": "sebi", "id": "REG-RA"}]},
    {"id": "lease", "fams": ["gift"], "types": ["gfc"], "group": "act", "label": "Aircraft or ship leasing",
     "adds": [{"sec": "ifsc", "id": "CIR-AIRCRAFT"}, {"sec": "ifsc", "id": "CIR-SHIP"}]},
    {"id": "gtc", "fams": ["gift"], "types": ["gfc"], "group": "act", "label": "Group treasury centre",
     "adds": [{"sec": "ifsc", "id": "CIR-GRCTC"}]},
    {"id": "gfact", "fams": ["gift"], "types": ["gfc", "ibu"], "group": "act", "label": "Factoring",
     "adds": [{"sec": "ifsc", "id": "REG-FACTORS"}, {"sec": "ifsc", "id": "CIR-FACT-CAP"}]},
    {"id": "gpay", "fams": ["gift"], "types": ["gfc", "ibu"], "group": "act", "label": "Payment services",
     "adds": [{"sec": "ifsc", "id": "REG-PSR"}]},
    {"id": "bull", "fams": ["gift"], "types": ["cmi", "ibu"], "group": "act", "label": "Bullion trading or clearing",
     "adds": [{"sec": "ifsc", "id": "REG-BULLION"}]},
    {"id": "reins", "fams": ["gift"], "types": ["gins"], "group": "act", "label": "Reinsurance",
     "adds": [{"sec": "ifsc", "id": "REG-REINS"}]},
    {"id": "mga", "fams": ["gift"], "types": ["gins"], "group": "act", "label": "Managing general agent",
     "adds": [{"sec": "ifsc", "id": "REG-MGA"}]},

]

# Obligations that arise only from a combination of choices. Each is taken from the text; paras are checked.
COMBOS = [
    {"id": "nbfc-ca", "all": ["ca"], "any": ["icc", "mfi", "factor", "ifc", "idf"],
     "title": "An NBFC that is also an IRDAI corporate agent",
     "adds": [
        {"sec": "rbi", "id": "MD-FINSVC", "paras": [32, 33], "scope": "Paras 32-33",
         "note": "Insurance agency on a fee basis, with no risk participation, needs no RBI approval if you hold IRDAI permission as a composite corporate agent. Customers choose their own insurer for assets you finance; publicity must say insurance is voluntary, with no link to your loans; the premium goes straight to the insurer; risks of the agency business must not pass to the NBFC."},
        {"sec": "irdai", "id": "REG-CA", "note": "Registration, principal officer, trained specified persons, insurer tie-ups and conduct rules for corporate agents."}]},
    {"id": "hfc-ca", "all": ["hfc", "ca"],
     "title": "An HFC that is also an IRDAI corporate agent",
     "adds": [
        {"sec": "rbi", "id": "MD-FINSVC", "paras": [40, 49], "scope": "Paras 40 and 45-49",
         "note": "HFCs with the prescribed net owned fund may take up fee-based insurance agency without RBI approval, with IRDAI permission. A Board-approved policy on insurance distribution, customer suitability checks, no commission paid directly to staff, no forcing a particular insurer or linking insurance to a loan, and fees disclosed in the notes to accounts."},
        {"sec": "irdai", "id": "REG-CA", "note": "Registration, principal officer, trained specified persons, insurer tie-ups and conduct rules for corporate agents."}]},
    {"id": "nbfc-listed", "any2": ["eq", "debt"], "any": ["icc", "hfc", "cic", "mfi", "factor", "ifc", "idf", "p2p", "aa"],
     "title": "An NBFC with listed equity or debt",
     "adds": [
        {"sec": "rbi", "id": "MD-CRM", "paras": [13, 13], "scope": "Para 13P",
         "note": "On lending to related parties, a listed NBFC also follows the SEBI Listing Regulations, on top of the RBI rules."},
        {"sec": "sebi", "id": "REG-LODR", "note": "Related party transaction approvals and disclosures under the Listing Regulations."}]},
    {"id": "ul-unlisted", "any": ["ul"], "none": ["eq"], "because": "Upper Layer, equity not listed",
     "title": "An Upper Layer NBFC whose equity is not yet listed",
     "adds": [
        {"sec": "rbi", "id": "MD-GOV", "paras": [42, 43], "scope": "Paras 42-43",
         "note": "List equity within three years of being placed in the Upper Layer, and follow listed-company disclosure standards before listing, under a Board-approved policy. Not for Upper Layer NBFCs fully owned and controlled by Government."},
        {"sec": "rbi", "id": "MD-FS", "paras": [23, 23], "scope": "Para 23",
         "note": "A Board-approved roadmap to meet the disclosure requirements of a listed company under the SEBI Listing Regulations."}]},
]

# The same instrument summarised in two sections: show it once, under the first.
SAME_AS = [
    (("rbi", "MD-CREDIT"), ("dpdp", "RBI-DL")), (("rbi", "MD-KYC"), ("dpdp", "RBI-KYC")),
    (("rbi", "MD-OUTS"), ("dpdp", "RBI-OUTS")), (("rbi", "MD-CYBER"), ("dpdp", "RBI-CYBER")),
    (("rbi", "MD-AA"), ("dpdp", "RBI-AA")), (("rbi", "ACT-CICRA"), ("dpdp", "ACT-CICRA")),
    (("rbi", "ACT-IT"), ("dpdp", "ACT-IT")), (("sebi", "MC-CSCRF"), ("dpdp", "SEBI-CSCRF")),
    (("irdai", "REG-PPHI"), ("dpdp", "IRDAI-PPHI")), (("irdai", "MC-CYBER"), ("dpdp", "IRDAI-CYBER")),
    (("dpdp", "ACT-DPDP"), ("rbi", "ACT-DPDP")), (("ibc", "CODE"), ("rbi", "ACT-IBC")),
    (("sebi", "REG-LODR"), ("rbi", "REG-SEBI-LODR")), (("sebi", "REG-NCS"), ("rbi", "REG-SEBI-NCS")),
    (("fema", "ACT-FEMA"), ("rbi", "ACT-FEMA")), (("fema", "REG-BL"), ("rbi", "REG-FEMA-BL")),
    (("fema", "MD-FDI"), ("rbi", "MD-FEMA-FDI")), (("fema", "MD-ODI"), ("rbi", "MD-FEMA-ODI")),
    (("fema", "MD-ECB"), ("rbi", "MD-FEMA-ECB")),
    (("nhb", "ACT-NHB"), ("rbi", "ACT-NHB")),
]

PRESETS = [
    {"label": "Large diversified NBFC · Upper Layer · listed debt · corporate agent", "sel": ["icc", "ul", "debt", "ca"]},
    {"label": "NBFC · Middle Layer · listed debt · corporate agent", "sel": ["icc", "ml", "debt", "ca"]},
    {"label": "HFC · Middle Layer · corporate agent", "sel": ["hfc", "ml", "ca"]},
    {"label": "Corporate agent · LSP · DSA", "sel": ["unreg", "ca", "lsp", "dsa"]},
    {"label": "Life insurer · listed equity", "sel": ["life", "eq"]},
    {"label": "Mutual fund / AMC", "sel": ["amc"]},
    {"label": "Digital platform · corporate agent · LSP", "sel": ["fint", "ca", "lsp", "dla"]},
]
