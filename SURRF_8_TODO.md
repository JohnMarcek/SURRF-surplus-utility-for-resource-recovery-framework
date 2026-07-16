# SURRF 8.0 — Incremental Build Checklist

Each item below becomes a version bump when completed and verified.
No version bump without end-to-end verification per Protocol Rule 9.

---

## ✅ 8.0.0 — Workflow JSON + Audit (CURRENT)
- [x] SURF_Master_Workflows.json placed in src/lib/ (20 counties)
- [x] Full 27-source audit completed (SURRF_SOURCE_UI_AUDIT.md)
- [x] Live test run with APN 3001-012-025 / FARIBORZ HALIMI
- [x] Backend vs UI cross-reference documented
- [x] UI mockup for target layout approved
- [x] package.json updated to 8.0.0
- [x] README, DEV_NOTES, CHANGELOG updated

---

## ⬜ 8.0.1 — Fix Primary Phone/Email County vs Claimant Confusion
- [ ] Primary phone must show CLAIMANT's phone (from ThatsThem/skip trace), not county TTC number
- [ ] Primary email must show CLAIMANT's email or "Not Verified", not county excessproceeds@ address
- [ ] Add separate "County Contact" fields for TTC phone/email (useful but distinct from claimant)
- [ ] Verify fix with live test — phone should show (310) 497-5808, not (213) 974-7245
- **Files to modify:** src/pages/index.tsx (contactIntel mapping logic ~lines 1493-1570)
- **Engine changes:** NONE

---

## ⬜ 8.0.2 — Wire Enrichment Pipeline (Sources 16-24) to Fire After Skip Trace
- [ ] After skip trace completes and resolves owner name, automatically call enrichLead()
- [ ] Store EnrichedLead result in component state
- [ ] Log all enrichment results in audit trail with timestamps
- [ ] Fire Golden Box milestone M4 ("Enrichment Complete") when done
- [ ] Ensure enrichment runs in parallel (Sources 16-24 already use Promise.allSettled)
- **Files to modify:** src/pages/index.tsx (build case flow), possibly src/pages/api/build-case.ts
- **Engine changes:** NONE — enrichLead() already exists and works, just not called from UI flow

---

## ⬜ 8.0.3 — Add Enrichment UI Panel (Section 4 from mockup)
- [ ] New panel: "Claim & Financial Verification" showing Sources 16-24 results
- [ ] Fields: UCP claim status, UCP multi-state, property portfolio, LinkedIn, bankruptcy, CA Bar, CSLB, DCA, phone type
- [ ] Source tag on every field
- [ ] Panel appears after skip trace section, before lead score
- **Files to modify:** src/pages/index.tsx (new section in render)
- **Engine changes:** NONE

---

## ⬜ 8.0.4 — Add Lead Score & Assessment UI Panel (Section 5 from mockup)
- [ ] New panel: "Score & Recommended Action" showing Source 25 full output
- [ ] Fields: total score (0-100), grade (A-F), contactability, claim strength, responsiveness, estimated value, recommended action
- [ ] Lifecycle status and lead ID from Source 27
- [ ] Next action and next action date
- **Files to modify:** src/pages/index.tsx (new section in render)
- **Engine changes:** NONE

---

## ⬜ 8.0.5 — Move Reference Links to Bottom (Above Audit Trail)
- [ ] County research links (NETR Recorder, LA RR/CC, LA Superior Court, etc.) moved from mid-page to just above the Evaluation Audit Trail
- [ ] Labeled "Agent Research Links — Independent Reference"
- [ ] Explicitly noted as never gating or blocking pipeline progress
- [ ] Collapsible section (open by default)
- **Files to modify:** src/pages/index.tsx (move existing JSX block)
- **Engine changes:** NONE

---

## ⬜ 8.0.6 — Fix Golden Box Milestone Triggers
- [ ] M1: Case intake validated (APN + surplus confirmed)
- [ ] M2: Property & owner resolved (ATTOM + assessor data returned)
- [ ] M3: Skip trace complete (candidates + phones found)
- [ ] M4: Enrichment complete (UCP verified, all Sources 16-24 returned)
- [ ] M5: Lead scored (grade assigned, recommended action set)
- [ ] M6: Outreach ready (documents generated)
- [ ] M7-M9: Claim filed / approved / funds disbursed (manual status updates)
- [ ] Each milestone timestamped in Golden Box left column
- [ ] Golden Box always visible on left, sticky scroll
- **Files to modify:** src/pages/index.tsx (Golden Box logic)
- **Engine changes:** NONE

---

## ⬜ 8.0.7 — Single Button Flow (Remove Intermediate Gates)
- [ ] After entering 8-digit auction date and pressing "Build Case", the entire pipeline runs automatically:
  - M1 validation → build-case (skip trace pass 1) → fetch-property-data → skip trace pass 2 → enrichment → scoring → outreach generation
- [ ] No intermediate button presses required between phases
- [ ] UI populates top-to-bottom as data arrives
- [ ] Manual Assist panels (LACourt, ThatsThem) display but never block progress
- [ ] CRITICAL: Preserve exact engine firing order — skip trace MUST complete before enrichment, enrichment MUST complete before scoring
- **Files to modify:** src/pages/index.tsx (build case flow orchestration)
- **Engine changes:** NONE

---

## ⬜ 8.0.8 — Remove Dead Source 8 Code
- [ ] Remove searchVoterRegistration() function (~lines 690-753)
- [ ] Remove isVoterPageBlocked() function (~lines 678-688)
- [ ] Remove VoterFetchResult type (line 676)
- [ ] Remove VoterRecord interface from skipTrace.ts (~lines 69-75)
- [ ] Remove VoterRecord interface from engine/types.ts (~lines 26-32)
- [ ] Keep the comment in the orchestrator: "Source 8: Voter Registration — REMOVED"
- [ ] Verify skip trace still runs with 14 sources
- **Files to modify:** src/lib/skipTrace.ts, src/engine/types.ts
- **Engine changes:** Code removal only — no logic changes

---

## ⬜ 8.0.9 — Reorganize UI Panel Order (Linear Case File)
- [ ] Reorder panels top-to-bottom in acquisition order:
  1. Case Header (intake data)
  2. Property & Title (ATTOM + assessor)
  3. Skip Trace Results (Sources 1-15)
  4. Lead Enrichment (Sources 16-24) [added in 8.0.3]
  5. Lead Score & Assessment (Source 25) [added in 8.0.4]
  6. Outreach & Packet (Sources 26-27)
  7. Reference Links [moved in 8.0.5]
  8. Evaluation Audit Trail (always bottom)
- [ ] Golden Boxes always on left, sticky
- [ ] Audit trail always at bottom
- **Files to modify:** src/pages/index.tsx (JSX reorder)
- **Engine changes:** NONE

---

## ⬜ 8.0.10 — Final Verification + Docs Update
- [ ] Run end-to-end test with real lead (LA County auction list)
- [ ] Verify all 27 sources fire in correct order
- [ ] Verify all UI panels populate correctly
- [ ] Verify Golden Boxes fire on correct milestones
- [ ] Verify audit trail logs everything with timestamps
- [ ] Verify single-button flow works
- [ ] Update README with final source status
- [ ] Update CLAUDE_DEV_LOG with full session history
- [ ] Update DEV_NOTES with final architecture
- [ ] Final package.json version: 8.0.10 (or 8.1.0 if warranted)
- [ ] Zip and deliver

---

## Dependency Map

Some items must be done in order:

```
8.0.1 (phone fix) ──── can be done independently
8.0.2 (wire enrichment) ──── MUST be done before 8.0.3
8.0.3 (enrichment UI) ──── requires 8.0.2
8.0.4 (score UI) ──── requires 8.0.2
8.0.5 (move links) ──── can be done independently
8.0.6 (golden boxes) ──── requires 8.0.2 for M4/M5 triggers
8.0.7 (single button) ──── requires 8.0.2
8.0.8 (dead code) ──── can be done independently
8.0.9 (reorder) ──── requires 8.0.3, 8.0.4, 8.0.5
8.0.10 (final) ──── requires ALL above
```

Recommended execution order: 8.0.1 → 8.0.2 → 8.0.3 → 8.0.4 → 8.0.5 → 8.0.6 → 8.0.7 → 8.0.8 → 8.0.9 → 8.0.10
