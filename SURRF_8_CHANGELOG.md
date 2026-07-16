# SURRF 8.0 Changelog

## 8.0.0 (2026-05-22)

### Fixed
- **SURF_Master_Workflows.json restored to src/lib/** — File existed in `src/engine/workflows/counties/` but was missing from `src/lib/` where `workflowGuidance.ts` looks for it. Transformed `workflows[]` array to `counties[]` format and placed at correct path. 20 California counties now load on startup. This fixes the `[WorkflowGuidance] Workflow JSON not found` errors that caused all county-specific data (filing deadlines, required documents, recorder/assessor offices, surplus URLs, claim form URLs) to return "Not Verified."

### Added
- **SURRF_SOURCE_UI_AUDIT.md** — Complete audit of all 27 pipeline sources mapping engine output fields to UI display fields. Documents every gap, dead field, orphaned code, and missing panel.
- **SURRF_8_TODO.md** — Incremental build checklist (8.0.1 through 8.0.10) with dependency map and recommended execution order.
- **SURRF_8_CHANGELOG.md** — This file.

### Documented
- All 27 source functions mapped with target URLs, parser types, and current status
- ContactIntel interface (15 fields) cross-referenced against SkipTraceResult output
- EnrichedLead interface (8 fields) identified as completely missing from UI
- 7 dead/orphaned code items identified (Source 8 remnants, unmapped ContactIntel fields)
- 2 env var dependencies documented (GOOGLE_CSE_KEY, NUMVERIFY_API_KEY)

### Live Test Results (APN 3001-012-025 / FARIBORZ HALIMI / Los Angeles)
- **ThatsThem (Source 2):** Self-resolving CAPTCHA confirmed — HITL triggers but engine resolves on retry
- **Assessor (Source 9):** LA County API responding with Parcels data
- **ATTOM (fetch-property-data):** Owner resolved to FARIBORZ HALIMI, mailing address confirmed
- **Deceased (Source 10):** No death records found (correct)
- **UCC (Source 13):** 0 filings (correct)
- **LACourt (Source 11):** Blocked — manual assist required (known issue)
- **Enrichment (Sources 16-24):** Did NOT fire — pipeline gap identified
- **Primary phone bug:** UI showed county TTC number (213) 974-7245 instead of claimant's (310) 497-5808

### Version
- package.json updated from `surf-unified 6.1.0-opus` to `surrf 8.0.0`

---

## Planned: 8.0.1 — Fix Primary Phone/Email
## Planned: 8.0.2 — Wire Enrichment Pipeline
## Planned: 8.0.3 — Add Enrichment UI Panel
## Planned: 8.0.4 — Add Lead Score UI Panel
## Planned: 8.0.5 — Move Reference Links to Bottom
## Planned: 8.0.6 — Fix Golden Box Triggers
## Planned: 8.0.7 — Single Button Flow
## Planned: 8.0.8 — Remove Dead Source 8 Code
## Planned: 8.0.9 — Reorganize UI Panel Order
## Planned: 8.0.10 — Final Verification + Docs
