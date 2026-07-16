# SURRF v7 BUILD — SOURCE & UI FIELD AUDIT
## Date: 2026-05-22 | Auditor: Claude | Version: NEWUI1.0

---

## PART 1: ALL 27 SOURCES — STATUS MAP

### Skip Trace Sources (1-15) — File: src/lib/skipTrace.ts

| # | Source Name | Target URL/API | Status | Notes |
|---|---|---|---|---|
| 1 | TruePeopleSearch | truepeoplesearch.com/results | ⚠️ VERIFY | HTML scraping — regex-based card parser. Site changes layout frequently. Needs live test. |
| 2 | ThatsThem | thatsthem.com/name/{slug}/{state} | ⚠️ VERIFY | CAPTCHA detection + manual assist fallback in place. 3-retry with backoff. parseThatsThemHtml via SURRF_HGv1.0 universal parser. Needs live test — site blocks server-side fetches aggressively. |
| 3 | FastPeopleSearch | fastpeoplesearch.com/name/{slug}_{state} | ⚠️ VERIFY | HTML scraping — regex for phones/address/relatives. Needs live test. |
| 4 | Whitepages | whitepages.com/name/{first}-{last}/{state} | ⚠️ VERIFY | HTML scraping. Whitepages aggressively blocks bots. Likely returns null in prod. Needs live test. |
| 5 | CA Secretary of State | businesssearch.sos.ca.gov (JSON API) | ⚠️ VERIFY | JSON API call. Should be stable. CA-only. Needs live test. |
| 6 | Google Custom Search | googleapis.com/customsearch/v1 | ⚠️ VERIFY | Requires GOOGLE_CSE_KEY + GOOGLE_CSE_CX env vars. 100 queries/day free tier. Needs env var check. |
| 7 | Social Media URL Builder | N/A (local) | ✅ WORKING | No API call — generates search URLs for FB/LinkedIn/IG/NextDoor. Pure logic, no external dependency. |
| 8 | Voter Registration | voterrecords.com | ❌ REMOVED | Code still exists but orchestrator skips it. Comment: "no CA data." Source numbering preserved. |
| 9 | County Assessor | Multiple (county-specific APIs) | ⚠️ VERIFY | Uses safeFetchTrace + fallback to universal property search. County-dependent. Needs live test per county. |
| 10 | Deceased Check | legacy.com, tributes.com, findagrave.com | ⚠️ VERIFY | Three parallel fetches. HTML scraping for obituary/death records. Needs live test. |
| 11 | Court Records | CA Superior Court websites | ⚠️ VERIFY | Has blocked-page detection (isCourtPageBlocked). County-specific URLs. Needs live test. |
| 12 | Multi-State Entity | opencorporates.com + NV SOS | ⚠️ VERIFY | OpenCorporates API + NV/DE/WY SOS websites. Needs live test. |
| 13 | UCC Filings | CA SOS UCC search | ⚠️ VERIFY | HTML scraping of CA SOS UCC database. Needs live test. |
| 14 | USPS Address Validation | usps.com/zip-lookup | ⚠️ VERIFY | Validates deliverability, vacancy, standardization. Needs live test. |
| 15 | Phone Validation | numverify.com free tier | ⚠️ VERIFY | Requires NUMVERIFY_API_KEY env var. Free tier: 100/month. Needs env var check. |

### Lead Enrichment Sources (16-27) — File: src/lib/leadEnrichment.ts

| # | Source Name | Target URL/API | Status | Notes |
|---|---|---|---|---|
| 16 | CA State Controller UCP | ucpi.sco.ca.gov/ucp/api/PropertySearch | ⚠️ VERIFY | JSON API POST. Has HTML fallback. Most critical enrichment source — validates claim is still active. |
| 17 | NSPL Multi-State UCP | missingmoney.com | ⚠️ VERIFY | HTML scraping + fallback. Finds claims in other states. |
| 18 | Property Portfolio | zillow.com + redfin.com | ⚠️ VERIFY | HTML scraping of public data. Both sites aggressively block bots. Likely returns null frequently. |
| 19 | LinkedIn Professional | google.com/search (LinkedIn via Google) | ⚠️ VERIFY | Google search for LinkedIn profiles. Indirect — parses Google SERP for LinkedIn URLs. |
| 20 | Bankruptcy / PACER | pcl.uscourts.gov | ⚠️ VERIFY | PACER public court locator. HTML scraping. Free tier. |
| 21 | CA State Bar | apps.calbar.ca.gov | ⚠️ VERIFY | JSON API. Checks if owner is a licensed attorney. CA-only. |
| 22 | CSLB Contractor License | cslb.ca.gov | ⚠️ VERIFY | HTML scraping. Checks contractor license status. CA-only. |
| 23 | DCA Professional License | search.dca.ca.gov | ⚠️ VERIFY | JSON API. Doctors, nurses, accountants, etc. CA-only. |
| 24 | FCC Phone Type Lookup | fcc.gov ECFS API | ⚠️ VERIFY | Free, no API key. Determines mobile vs landline vs VoIP. |
| 25 | Lead Scoring Algorithm | N/A (local) | ✅ WORKING | Pure scoring logic — no external calls. Grades A-F based on all collected data. |
| 26 | Outreach Document Generator | N/A (local) | ✅ WORKING | Pure template logic — generates letter, email, SMS, voicemail script. No external calls. |
| 27 | Claim Lifecycle Tracker | N/A (local) | ✅ WORKING | Pure state management — lead_id generation, status tracking, next actions. No external calls. |

### Summary: 4 confirmed working (local logic), 1 confirmed removed, 22 need live verification.

---

## PART 2: UI FIELD MAPPING — ENGINE OUTPUT vs UI DISPLAY

### ContactIntel Interface (UI data model) — src/pages/index.tsx:117-135

| UI Field (ContactIntel key) | Engine Output Field | Mapped? | Gap? |
|---|---|---|---|
| primaryPhone | SkipTraceResult.best_phone | ✅ Mapped at line 1495 | — |
| primaryEmail | SkipTraceResult.best_email | ✅ Mapped at line 1499 | — |
| primaryMailingAddress | SkipTraceResult.best_address | ✅ Mapped at line 1503 | — |
| alternatePhones | SkipTraceResult.candidates[].phones (deduped) | ✅ Mapped at line 1511 | — |
| alternateEmails | SkipTraceResult.candidates[].emails (deduped) | ✅ Mapped at line 1512 | — |
| previousAddresses | SkipTraceResult.candidates[].current_address (non-best) | ✅ Mapped at line 1513 | — |
| knownRelatives | SkipTraceResult.known_relatives | ✅ Mapped at line 1529 | — |
| coOwners | — | ❌ NOT MAPPED | No engine source populates this. Manual-only field. |
| otherContacts | SkipTraceResult.entity_type + entity_info | ✅ Mapped at line 1537 | Overloaded — shows entity info, not "other contacts" |
| sourceOfInfo | SkipTraceResult.candidates.length + sources_checked.length | ✅ Mapped at line 1545 | Shows count, not actual sources |
| confidenceLevel | — | ❌ NOT MAPPED | No engine source populates this. Manual-only field. |
| language | ThatsThem candidate notes (parsed) | ✅ Mapped at line 1566 | Only from ThatsThem |
| wealthScore | ThatsThem candidate notes (parsed) | ✅ Mapped at line 1567 | Only from ThatsThem |
| emailFragments | ThatsThem candidate notes (parsed) | ✅ Mapped at line 1568 | Only from ThatsThem |
| ageRange | ThatsThem candidate notes (parsed) | ✅ Mapped at line 1569 | Only from ThatsThem |
| traceSources | SkipTraceResult.sources_checked (joined) | ✅ Mapped at line 1577 | — |

### ENRICHMENT DATA — Engine produces it, UI does NOT display it

| Engine Output (EnrichedLead field) | UI Display? | Gap Analysis |
|---|---|---|
| ucp_claims[] (Source 16+17) | ❌ NO UI FIELD | CRITICAL GAP — this is the #1 most important data for lead sales. Whether the claim is still active. |
| property_portfolio (Source 18) | ❌ NO UI FIELD | Missing — total RE holdings, property count, estimated value. |
| professional[] (Sources 19,21-23) | ❌ NO UI FIELD | Missing — job title, employer, license info. |
| bankruptcy[] (Source 20) | ❌ NO UI FIELD | Missing — affects claim priority. |
| lead_score (Source 25) | ⚠️ PARTIAL | Score grade (A/B/C/D/F) displayed in Pipeline Results Summary badge. Full score object (contactability, claim_strength, responsiveness, factors, recommended_action) NOT shown. |
| outreach_docs[] (Source 26) | ✅ DISPLAYED | Via the Outreach Package panel (outreachPackage state). But this is from generate-outreach API, not directly from enrichment. |
| lifecycle (Source 27) | ❌ NO UI FIELD | Missing — lead_id, status, next_action, revenue_expected. |
| enriched_at | ❌ NO UI FIELD | Missing — timestamp of enrichment. |

### Pipeline Results Summary Panel (index.tsx:4188-4236) — What it shows vs what it could show

| Currently Displayed | Source |
|---|---|
| Primary Phone (✓/—) | contactIntel.primaryPhone |
| Primary Email (✓/—) | contactIntel.primaryEmail |
| Address (✓/—) | contactIntel.primaryMailingAddress |
| Alt Contacts (count) | alternatePhones + alternateEmails |
| Relatives (count) | knownRelatives |
| Lead Score badge | caseData.leadScore (grade only) |
| Surplus amount badge | caseData.overbid |
| Net Surplus badge | lienAnalysis.net_surplus_display |
| Lien count badge | lienAnalysis.liens.length |
| DECEASED badge | skipTraceData.deceased_confirmed |
| Entity type badge | skipTraceData.entity_type |

| NOT Displayed (should be) | Source | Priority |
|---|---|---|
| UCP Claim Status (Active/Claimed/Unknown) | EnrichedLead.ucp_claims | 🔴 HIGH |
| UCP Claim Count | EnrichedLead.ucp_claims.length | 🔴 HIGH |
| Property Portfolio (count + value) | EnrichedLead.property_portfolio | 🟡 MEDIUM |
| Professional Profile | EnrichedLead.professional | 🟡 MEDIUM |
| Bankruptcy Flag | EnrichedLead.bankruptcy | 🟡 MEDIUM |
| Full Lead Score (number + factors) | EnrichedLead.lead_score.total_score | 🟡 MEDIUM |
| Contactability Score | EnrichedLead.lead_score.contactability | 🟢 LOW |
| Claim Strength Score | EnrichedLead.lead_score.claim_strength | 🟢 LOW |
| Recommended Action | EnrichedLead.lead_score.recommended_action | 🟡 MEDIUM |
| Lifecycle Status | EnrichedLead.lifecycle.status | 🟡 MEDIUM |
| Lead ID | EnrichedLead.lifecycle.lead_id | 🟢 LOW |
| Next Action | EnrichedLead.lifecycle.next_action | 🟡 MEDIUM |
| Revenue Expected | EnrichedLead.lifecycle.revenue_expected | 🟢 LOW |

---

## PART 3: DEAD / ORPHANED FIELDS

| Field | Location | Issue |
|---|---|---|
| VoterRecord interface | skipTrace.ts:69-75 | DEAD — Source 8 removed but interface still defined |
| searchVoterRegistration() | skipTrace.ts:690-753 | DEAD — function exists but never called |
| isVoterPageBlocked() | skipTrace.ts:678-688 | DEAD — helper for removed source |
| VoterFetchResult type | skipTrace.ts:676 | DEAD — type for removed source |
| Source 8 type in engine/types.ts | types.ts:26-32 | DEAD — VoterRecord interface in engine types, never used |
| coOwners field | ContactIntel:125 | ORPHAN — no engine source populates it, manual-only |
| confidenceLevel field | ContactIntel:128 | ORPHAN — no engine source populates it, manual-only |

---

## PART 4: ENV VAR DEPENDENCIES

| Env Var | Source | Required? | Impact if Missing |
|---|---|---|---|
| GOOGLE_CSE_KEY | Source 6 (Google Custom Search) | Optional | Social profile + obituary search won't work |
| GOOGLE_CSE_CX | Source 6 (Google Custom Search) | Optional | Same as above |
| NUMVERIFY_API_KEY | Source 15 (Phone Validation) | Optional | Phone validation returns basic check only |
| OPENAI_API_KEY or similar | Not found | N/A | No AI/LLM API dependency found in engine code |

---

## PART 5: RECOMMENDED ACTIONS (prioritized)

### 🔴 HIGH PRIORITY — Do these first

1. **Live-test Sources 1-4 (skip trace scrapers)** — Run SURRF against a known name. These are the foundation — if TruePeopleSearch, ThatsThem, FastPeopleSearch, or Whitepages changed their HTML, the parsers return null and you get zero contact data.

2. **Live-test Source 16 (CA UCP Verification)** — This is the most critical enrichment source. If ucpi.sco.ca.gov changed their API, you can't verify if a claim is still active. Test with a known name.

3. **Add UCP Claim data to UI** — The engine collects it, the UI doesn't show it. This is the #1 data point for lead sales (is the claim still active?).

### 🟡 MEDIUM PRIORITY — Do these after HIGH is clear

4. **Add enrichment fields to Pipeline Results Summary** — property portfolio count, professional profile, bankruptcy flag, full lead score, lifecycle status, next action.

5. **Remove dead Source 8 code** — searchVoterRegistration(), isVoterPageBlocked(), VoterFetchResult, VoterRecord interface. All dead weight. Keep the source numbering comment.

6. **Live-test Sources 5, 9-14 (government APIs)** — CA SOS, County Assessor, Deceased Check, Court Records, Multi-State Entity, UCC, USPS, Phone Validation. These are more stable than scraper sources but still need verification.

7. **Live-test Sources 16-24 (enrichment scrapers/APIs)** — CA UCP, NSPL, Zillow/Redfin, LinkedIn, PACER, CA Bar, CSLB, DCA, FCC Phone Type.

### 🟢 LOW PRIORITY — Nice to have

8. **Map confidenceLevel from engine to UI** — Engine has per-candidate confidence (HIGH/MEDIUM/LOW). UI has the field but nothing populates it. Could aggregate across candidates.

9. **Map coOwners from engine to UI** — Engine detects entity type (trust, LLC, corp) but doesn't extract co-owner names. Would require parser enhancements.

10. **Add enriched_at timestamp to UI** — Minor, but useful for audit trail.
