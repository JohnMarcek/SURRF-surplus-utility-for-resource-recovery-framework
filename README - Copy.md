# SURRF 8.0.0

**Surplus Funds Recovery & Research Framework**
*27-Source Agentic Lead Intelligence Engine*

---

## Current Version

**SURRF 8.0.0** — Released 2026-05-22

### What changed from v7.0.0-opus to v8.0.0

1. **SURF_Master_Workflows.json restored** — 20 California county workflows now load correctly from `src/lib/`. Previously missing, causing all county-specific data (filing deadlines, required documents, recorder/assessor offices, surplus URLs) to return "Not Verified."

2. **Full source and UI audit completed** — All 27 pipeline sources mapped, verified, and documented. UI field gaps identified and catalogued. See `SURRF_SOURCE_UI_AUDIT.md`.

3. **Build checklist created** — Incremental improvement plan (8.0.1 through 8.0.10) documented in `SURRF_8_TODO.md`.

---

## Architecture

### Engine (DO NOT MODIFY)
- `src/lib/skipTrace.ts` — Sources 1-15 (skip trace)
- `src/lib/leadEnrichment.ts` — Sources 16-27 (enrichment + scoring + outreach + lifecycle)
- `src/engine/*` — Case evaluation, classification, county compliance
- `generate_packet.js` — Claim packet PDF generation

### UI
- `src/pages/index.tsx` — Main workspace (5,045 lines)
- `src/components/*` — Modular panels

### Data
- `src/lib/SURF_Master_Workflows.json` — 20 county workflows (for workflowGuidance.ts)
- `src/engine/workflows/counties/SURF_ALL_20_COUNTIES.json` — Same data (for workflowLoader.ts)

---

## 27-Source Pipeline Status

See `SURRF_SOURCE_UI_AUDIT.md` for full details.

- **4 confirmed working** (Sources 7, 25, 26, 27 — local logic)
- **4 confirmed working in live test** (Sources 2, 10, 13, ThatsThem self-resolving)
- **1 removed** (Source 8 — Voter Registration, no CA data)
- **18 need live verification** (external sites/APIs)
- **9 not firing from UI** (Sources 16-24 — enrichment pipeline not wired)

---

## Known Issues (see SURRF_8_TODO.md for fix plan)

1. Primary phone/email showing county TTC data instead of claimant contact
2. Enrichment pipeline (Sources 16-24) not wired to fire from UI
3. Missing UI panels for enrichment, lead score details, lifecycle
4. Reference links mid-page instead of bottom
5. Golden Box milestones not aligned to acquisition order
6. Multiple button presses required instead of single Build Case flow
7. Dead Source 8 code still in skipTrace.ts

---

## Quick Start

```bash
npm install
npm run dev
```
Navigate to http://localhost:3000

---

## Legal

SURRF is proprietary software. All rights reserved.
Colorado governing law.
