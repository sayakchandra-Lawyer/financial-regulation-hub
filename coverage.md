# Coverage: 1 to 14 December 2026 (fetched 14-12-2026, afternoon IST, from a laptop in India)

121 index rows (121 documents). Every row's text is in `txt/<ID>.txt`; `all.md` (1.6 MB, one file) repeats each row with its text, trimmed to 60,000 characters where longer (5 items, each marked). Only official hosts were used for texts. Nothing dated outside 1-14 December 2026 is included.

## Count per section

| section | rows |
|---|---|
| rbi | 58 |
| fema | 6 |
| sebi | 11 |
| irdai | 9 |
| ifsc | 5 |
| nhb | 2 |
| companies | 2 |
| ibc | 2 |
| dpdp | 0 |
| exchanges | 25 (NSE 10, BSE 15) |
| other-laws | 1 |

PFRDA, MeitY / Data Protection Board, FIU-IND and CERSAI gave no row (see below). Judgments and the `digital` cross-listing were not part of this sweep.

## How to read the index

- Columns are the same as the November index.
- **date** is the document date shown by the source. Where the source lists a different date, the note says so (for example the FEMA (Debt Instruments) (Fifth Amendment) Regulations are dated 4 December and listed on the RBI FEMA page under 8 December).
- **effective date** and **comment deadline** are phrases picked out of the text by a script. They are a pointer, not a finding: check them against the text before publishing. Blank means the script found no clear phrase, not that there is none.
- RBI draft Directions carry the comment deadline from the covering press release.

## Source by source

### 1. SEBI (sebi.gov.in)
- Listing: the all-items listing (`HomeAction.do?doListingAll=yes`, AJAX `getnewslistinfo.jsp`) filtered 01-12-2026 to 14-12-2026: **162 records**, all 7 pages read. Cross-checked against the category listings: Circulars 5 (the all-items listing files one of them, the SBU timeline extension, under `sebi_data/commondocs`), Press Releases 6; Master Circulars, Regulations, Rules, Acts, Gazette Notifications, Guidelines, FAQs and Informal Guidance category queries returned "No record(s)" for the window.
- **Kept, 11:** 5 circulars (Technology governance of MII subsidiaries, 1 Dec; BCP/DR of MIIs, 3 Dec; two REIT/InvIT exit-offer and conversion circulars, 3 Dec; extension of timelines for the Separate Business Unit and half-yearly report, 9 Dec), 2 consultation papers (financial disincentives for error-account transactions, comments by 31 December 2026; ESG rating providers, comments by 24 January 2027), 1 informal guidance (2 Dec, Mutual Funds Regulations / LODR; **both PDFs are scans, no text**), 3 press releases (advisory on unregulated products and foreign securities; SEBI-WhatsApp scam alert; SSE interaction with CSR heads).
- Press release numbers are taken from the release text (the page header shows a different number).
- **Nothing in the window:** master circulars, regulations or amendment regulations, gazette notifications, board meeting, FAQs.
- **Skipped (151):** 39 recovery proceedings; 68 filings (27 public issues, 23 mutual fund schemes, 8 takeovers, 4 buybacks, 3 processing-status, 1 rights issue, 1 municipal debt, 1 InvIT offer document hosted off-site); 15 RTI appeal orders; 11 other orders (settlement, adjudication, interim and final orders; one adjudication order of 1 December concerns Apoorva Leasing Finance and Investment Company Limited, an NBFC-named company); 5 takeover exemption orders (Kirloskar group, Centum Electronics); 3 public notices (two SCORES status lists, one refund notice); 3 press releases on prosecution, conviction and an Executive Director taking charge; 2 speeches and 1 speech PDF; 4 other `commondocs` files (three offer-document papers and a list of Pancard Clubs properties).

### 2. RBI (rbi.org.in)
- **Notifications:** every `NotificationUser.aspx?Id=` page from 13760 to 13829. Ids 13770 to 13772 are dated 30 November 2026 (A.P. (DIR Series) Circular No. 29 on the Supreme Court order in Pragya Prasun; UCB licensing guidelines and their repeal) and are **left out as outside the window**. Ids **13773 to 13785** fall in the window: 13 rows. 13786 onward are empty.
- **Press releases:** every `BS_PressReleaseDisplay.aspx?prid=` from 64040 to 64329; the latest is 64191 (14 December). 93 are dated 1-14 December: **17 kept**, **76 skipped**.
  - Kept: 6 drafts for comment (NBFC/HFC public deposit norms, 2 Dec; wilful defaulters and large defaulters, 2 Dec; bonds issued by banks, 4 Dec; disclosure of interest rates on loans, 8 Dec; NBFC acquisition of shareholding or control, 10 Dec; internal grievance redress mechanism, 11 Dec), the MPC resolution, the Governor's statement and the Statement on Developmental and Regulatory Policies (4 Dec), the Universal Bank licensing amendment and the model risk management guidance (3 Dec), RAAI guidance (10 Dec), final concentration norms for rural co-operative banks (10 Dec), the Ombudsman annual report, the Q-SAFE quantum-technology committee report, the Payments Regulatory Board meeting, and the AD disclosure release on cross-border and FX transactions (filed under fema).
  - **Counted, not listed (as instructed):** penalties on NBFCs/HFCs: **3** (11 December). Certificate of Registration actions: **2 releases** (11 December), covering **36 NBFCs** whose CoR was cancelled and **27 NBFCs** that surrendered theirs.
  - Other skipped: 43 market-operation items (repo/VRR, T-bill, G-sec, SDL, underwriting, SGB redemption, floating rate bond), 9 section 35A directions on co-operative banks, 3 penalties on co-operative and regional rural banks, 16 statistics, data and administrative items (BoP, reserves, money supply, FX turnover, surveys, WSS, ECB data, Digital Payments Index, Citizen's Charter status, regional office renaming, VTB Bank name change in the Second Schedule).
- **Drafts:** `DraftNotificationsGuildelines.aspx` lists the same six draft releases (2, 2, 4, 8, 10 and 11 December). The **23 draft Directions** linked from those releases are saved from their `bs_viewcontent.aspx` pages (Ids 5236-5238, 5243-5254, 5256-5263). Two older content pages linked from the RCB concentration release (5136, 5137) are earlier drafts and were not saved.
- **Model risk guidance:** saved from content page Id 5240 (linked from press release 64113).
- **Master Directions page:** 10 consolidated texts are marked "Updated as on" a date in the window: eight "Undertaking of Financial Services" Directions (Commercial Banks, SFBs, LABs (Miscellaneous), RRBs, UCBs, RCBs, AIFIs, NBFCs) updated as on 7 December; Universal Banks Licensing Guidelines and the FEMA Master Direction on Risk Management and Inter-Bank Dealings updated as on 3 December. All 10 have HTML text.
  - **Not found:** a notification for the 7 December "Undertaking of Financial Services" amendments. No such Id appears up to 13829 and no press release in the window announces it. The consolidated texts are the only source captured.
- **FEMA:** `BS_FemaNotifications.aspx` shows one item in the window, FEMA.396(5)/2026-RB (Debt Instruments, Fifth Amendment), dated 4 December, listed under 8 December. The same notification is in the Gazette (CG-MH-E-04122026-278413) and was not saved twice. **A.P. (DIR Series):** Circulars No. 30 (3 Dec, FERR) and No. 31 (4 Dec, Non-resident Investment in Debt Instruments Directions) are in the window.
- **FAQs:** the only FAQ updated in the window is "Portfolio Investment Positions (PIP) by Counterpart Economy" (Research, 9 December), a statistical return; skipped.
- **Not reachable:** `rbidocs.rbi.org.in` PDFs (same bot-check as in November). Every RBI row in this sweep has HTML text, so nothing is missing for that reason.

### 3. IRDAI (irdai.gov.in)
- Listings with 100 rows each: circulars, orders, press releases, warnings and penalties, exposure drafts, consolidated regulations, guidelines, notifications, rules, notices, acts; plus the home page "What's New".
- **9 rows:** 4 penalty/final orders (HDFC ERGO, Generali Central, Cholamandalam MS, Landmark Insurance Brokers), 4 press releases (three on those orders, one on the grievance resolution month), 1 office order (committee on curriculum, training and examination reform for distribution personnel).
- The Generali Central order carries a November number (IRDAI/ACTL/ORD/MISC/161/11/2026); its date in the index is the listing date, 4 December.
- Two home-page items were opened and left out as November items: the Fund Management Committee order under the PEPF Regulations (No. 155/11/2026) and the study groups on health insurance transparency (24 November).
- Nothing in the window for circulars (latest 3 November), exposure drafts, regulations, guidelines or notifications.

### 4. IFSCA (ifsca.gov.in)
- Listing: `Home/NewSection` (1,453 rows, newest 11-12-2026). 7 rows fall in the window: **5 kept**, 2 tenders skipped.
- Kept: circular on approval for overseas direct investment (11 Dec), FAQs on certification courses for KMPs (11 Dec), 2 consultations (Global Access Providers and Introducing Brokers, comments by 17 December 2026; definition of re-invoicing, comments by 26 December 2026), press release on the FATF public statement (9 Dec).

### 5. PFRDA (pfrda.org.in)
- Home page tabs read (Recent Updates, Press Releases, Circulars, Tenders, Trainings). The only item dated in the window is the Pension Bulletin for August 2026 (2 December), a publication; not kept. Latest circular: 13 November 2026 (amendment to the NRI/OCI KYC circular). Latest press release: 12 November 2026. The APY awareness-programme entries carry future event dates and are not regulatory items.
- **0 rows.** The separate regulations and exposure-draft pages were not opened.

### 6. MCA (mca.gov.in) and Gazette
- The site returns HTTP 403 to scripts; the home page panels were read in a real browser: Important Updates (latest 06-11-2026), What's New (one item in the window: MCA open house session on shifting of registered office, 4 Dec, an event), Notices (liquidation sale and e-auction notices only), Circulars (latest 20-11-2026), Press Release (latest 16-04-2026).
- **The e-book Notifications page could not be read this time:** it redirected to the home page in the browser. MCA rules and notifications were checked through the Gazette instead.
- **2 rows from the Gazette:** S.O. 6570(E) of 3 December (appointments to the IEPF Authority, published 8 December) and S.O. 6687(E) of 9 December (Chairperson of NCLAT).
- No General Circular, Companies Act or LLP rule amendment, or draft for comments in the window.

### 7. IBBI (ibbi.gov.in)
- Listings: What's New (pages 1 and 2), notifications, circulars, guidelines, rules, act, updated regulations, facilitation, press releases, IBBI orders, and the Supreme Court, NCLAT and High Court order lists.
- **2 rows:** Panel of Insolvency Professionals Guidelines, 2026 (4 Dec) and the press release on the new Executive Director (11 Dec).
- **Left out as outside the window:** the notification appointing Shri Rahul Madan as Chairperson, listed by IBBI on 3 December, is a Gazette notification dated 27 November 2026 (CG-DL-E-28112026-278245).
- **Disciplinary orders: 0** in the window (the IBBI orders list shows only RTI appeal orders, 6, skipped). Resolution-plan approval orders on What's New: 10, skipped. NCLAT orders hosted by IBBI: 8 dated 1-9 December, not collected (judgments are outside this sweep); one of them is Key Stone Developers v. DMI Finance (2 Dec).
- Nothing in the window for regulations (latest amendment 30-10-2026), circulars (latest 30-10-2026), discussion papers (the page link is still dead).

### 8. NHB (nhb.org.in)
- All 36 listing pages used in the November sweep were re-read, plus the home page. Files uploaded in `/uploads/2026/12/`: 7, of which 5 are tenders, bid notices or corrigenda.
- **2 rows:** the advisory of 2 December 2026 (it forwards RBI letter CO.DoR.BCG(MCS).No.S6925/01-01-008/2026-27 of 1 December to all banks and deposit-taking NBFCs including HFCs, on provisional attachment of bank accounts under section 83 of the CGST Act after the Delhi High Court order in Zubair Enterprises) and the PLR notice (8.10% w.e.f. 9 December 2026).

### 9. NSE and BSE (narrowed to debt securities, CP, listed NBFC/HFC issuers and LODR/ICDR compliance)
- **NSE:** circular API read in a browser: **292 entries** dated 1-14 December (some circulars appear under two departments). **10 kept:** 4 suspensions of NCD trading on named NBFC/HFC issuers (IIFL Samasta Finance, L&T Finance, IIFL Home Finance, Sammaan Capital), 4 privately placed debt suspensions where the issuer is an NBFC/HFC (Shriram Finance, Aseem Infrastructure Finance, Aditya Birla Housing Finance, HUDCO; the issuer name is added to the title), Fusion Finance further issue, Usha Financial Services bonus issue. The "Circulars Issued to Listed Companies" equity and debt pages show nothing dated in the window (latest 12-11-2026 and 08-10-2026).
- **BSE:** notices API read in a browser: **426 notices** dated 1-14 December. **15 kept:** 8 suspensions of trading in commercial paper (one names Julius Baer Capital (India)), suspension of debentures of Aptus Value Housing Finance, part redemption of Varthana Finance debentures, cancellation of LODR non-compliance suspensions, revision of criteria for migration from the SME segment to the main board, new securities of Poonawalla Fincorp, Fusion Finance and Purple Finance.
- Skipped on both: trading, surveillance, member, mutual fund, IPO and per-security listing notices; privately placed debt listings; debt suspensions and part redemptions of non-NBFC issuers; T-bill/G-sec items; SEBI orders forwarded; KRA/CKYC and FATF notices to members.

### 10. Other laws and central government
- **eGazette:** "Search by Publish Date" 01-Dec-2026 to 14-Dec-2026 reports **409 gazettes**; 380 rows were captured across 28 pages (29 missing, most likely repeated rows at page boundaries, as in November). Finance (27), Law and Justice (9), Corporate Affairs (2), RBI (1) and the 22 multi-subject weekly gazettes were read row by row; 18 PDFs were opened and searched for SEBI, RBI, IRDAI, IBBI, PFRDA, IFSCA, NHB, SARFAESI, RDB Act, PMLA, stamp, CERSAI, credit information, DPDP, Companies Act and LLP references.
  - **Saved: 3** (the two MCA appointments above and G.S.R. 1060(E) of 11 December, Department of Financial Services, Life Insurance Corporation General (Amendment) Rules, 2026, filed under other-laws).
  - **No notification under SARFAESI, RDB Act/DRT, PMLA, CERSAI, Stamp Act, Factoring Act or the DPDP Act** appears in the listing for the window. Not saved: income-tax rules and orders (CBDT), customs, G-sec auction notices, commemorative coins, Acts of Parliament unrelated to finance (Delimitation Act, Constitution (107th Amendment) Act, Union Territories Laws (Amendment) Act), UT Jan Vishwas regulations, ESIC draft regulations.
- **FIU-IND:** home page and Compliance Orders page: nothing dated in the window (latest order 12 November 2026, Kraken).
- **CERSAI:** home page shows nothing dated in the window.
- **DPDP / MeitY:** MeitY documents API: nothing dated in the window (latest Acts-and-policies entry 29-10-2026). **Not reachable:** `dpbi.gov.in` (Data Protection Board) returned HTTP 503.

## What could not be reached, in one place

| Source | Result |
|---|---|
| dpbi.gov.in (Data Protection Board) | HTTP 503 |
| MCA e-book Notifications page | redirected to home in the browser; Gazette used instead |
| mca.gov.in, api.bseindia.com, nseindia.com APIs | HTTP 403 to scripts; read in a browser, files downloaded normally |
| rbidocs.rbi.org.in (RBI PDFs) | bot-check page; no row needed it |
| eGazette publish-date listing | 380 of 409 rows captured |
| PFRDA regulations and exposure-draft pages | not opened (home page tabs only) |

## Scanned PDFs with no text
SEBI-82862 (informal guidance, both letters). No OCR was run.
