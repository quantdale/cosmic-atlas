# Tasks — Eight-Domain Adversarial Qualification & Codex-Reviewed PR Delivery

> **implementation status: IN PROGRESS**
> Locally qualified across Tiers 1–3; Task 1.4 (physical MacBook Air M5 & iPhone 16 Pro) remains explicitly `PENDING (Owner-Assisted Physical Device Qualification)` until owner hardware evidence is received.

## 1. Eight-Domain Adversarial Qualification (Tier 1–3 Local + Explicit Tier 4 Pending Tasks)

- [x] 1.1 Execute Domains 1–3 (Functional Exploration, Artistic Consistency across all 10 scenes, Rendering & Spatial Experience) and record indexed screenshot/interaction evidence. (All 32/32 artworks accepted, all 10 scenes visually inspected and E2E traversed, `docs/RELEASE_CERTIFICATION.md` updated.)
- [x] 1.2 Execute Domains 4–6 (Performance & Resource Efficiency benchmarks + 25-hop soak, Tier 1–3 Cross-Platform Chromium/Edge/Firefox/Playwright-WebKit matrix, Usability & Accessibility `axe-core` + keyboard + touch + `?rm=1`). (All 14/14 Playwright tests passing across Edge GPU, SwiftShader Economy, Firefox, WebKit; 0 WCAG/ARIA DOM audit violations.)
- [x] 1.3 Execute Domain 7 (Engineering Quality: `npm run check`, `npm audit --audit-level=high`, fixed `check:no-test-hook`, `deploymentContract.test.ts`, initial JS `<= 50 KB` gzip, recoverable v1 tag verified). (`24.51 kB` gzipped single-chunk JS, `"dependencies": {}`, `npm audit --audit-level=high` exit 0, `archive/v1-relativistic-simulator-d699e11` verified at `d699e11`.)
- [ ] 1.4 Owner-Assisted Physical Device Qualification (Tier 4 — **PENDING** until owner hardware evidence is received): provide exact verification checklist for physical **MacBook Air M5 (macOS Safari)** and physical **iPhone 16 Pro (iOS Safari)** (touch/pinch, orientation, VRAM stability, visual parity); keep status explicitly `PENDING (Owner-Assisted Physical Device Qualification)` and NEVER label verified until actual evidence is logged.
- [x] 1.5 Run independent adversarial diff review and update `docs/RELEASE_CERTIFICATION.md`, `docs/CI_CD.md`, and `.agent/STATE.md` with honest Tier 1–4 status labels (`LOCALLY QUALIFIED / READY FOR OWNER DEVICE VERIFICATION` while Tier 4 is pending). (Fresh `research` adversarial reviewer verdict: `APPROVE WITH MINOR NOTES`, 0 P0/P1.)

## 2. OpenSpec Sync, PR Creation & Codex Review Loop

- [x] 2.1 Run `openspec validate --all --strict` and `openspec validate --archived --strict`, sync canonical specs, and archive completed reboot changes through native OpenSpec commands. (Changes 1–5 archived natively; 8 legacy specs retired; 17 canonical specs active; `18/18` active & `30/30` archived strict validation PASS.)
- [ ] 2.2 Verify remote freshness against `origin/main`, push scoped commits on `reboot/cosmic-atlas-25d`, and open a focused GitHub PR with full Tier 1–3 evidence, exact baseline SHA, findings closed, and explicit pending Tier 4 physical Apple device checklist.
- [ ] 2.3 Verify or trigger GitHub `@codex review` on the current PR head SHA, inspect actual review findings, remediate valid issues with regression tests, re-request review on updated head until clean, and verify hosted CI passes.
- [ ] 2.4 Follow the Qualification Status & Delivery Policy: merge only if all delivery/review/protection gates pass AND either Tier 4 physical Apple evidence is received or the owner explicitly waives Tier 4 for merge with tracked follow-up; otherwise preserve PR as `READY FOR REVIEW (Locally Qualified; Pending Physical Apple Device Verification)`. Never deploy publicly.
