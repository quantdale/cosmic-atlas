# Proposal — Eight-Domain Adversarial Qualification & Codex-Reviewed PR Delivery

> **implementation status: COMPLETE**
> Reconciled under the Owner Policy Amendment (Platform-Agnostic Browser Qualification): mandatory physical Apple hardware verification (MacBook Air M5 / iPhone 16 Pro / Tier 4 blocker) was superseded by the owner in favor of comprehensive platform-agnostic browser-capability qualification, while retaining physical-device testing explicitly as optional, unverified supplementary coverage.

## Owner Policy Amendment (Platform-Agnostic Browser Qualification)

- Cosmic Atlas is a browser-native, platform-agnostic application.
- Mandatory physical Apple hardware verification (MacBook Air M5, iPhone 16 Pro, Apple Silicon, and owner-assisted physical-device release gates) is **superseded and removed** as a release/merge blocker, without introducing any other mandatory hardware-model blocker.
- Comprehensive browser-capability qualification (Chromium/Edge, Firefox, Playwright WebKit, desktop/tablet/mobile viewports, mouse/keyboard/touch, WebGL2 + automatic Canvas 2D fallback, adaptive quality, context loss/restoration, reduced motion, constrained SwiftShader rendering, and static hosting) remains mandatory and verified.
- Unperformed physical-device testing is explicitly and honestly documented as **optional, unverified supplementary coverage** (zero physical-device tests were executed, and Playwright WebKit does NOT prove complete physical Safari compatibility).

## Why

Passing local unit tests or viewing one screenshot does not qualify a complete product reboot (Owner Decision 12, Directive §14A). Cosmic Atlas must undergo independent adversarial qualification across all eight mandatory domains using an explicit 4-tier browser/device verification taxonomy, sync and archive completed OpenSpec changes, run hosted CI, and complete the mandatory `@codex review` GitHub PR review and remediation loop before integration into `main`.

## What Changes

- Execute all **8 Mandatory Qualification Domains** using the **4-tier verification taxonomy** (`docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md` §6.2 & §8):
  1. Tier 1 — Automated browser testing (headless Playwright assertions, `axe-core`, soak, fault injection).
  2. Tier 2 — Browser-engine emulation (viewport/DPR/touch/CPU/Fast-4G throttling, SwiftShader, Playwright WebKit on Windows).
  3. Tier 3 — Actual local browser execution (Edge, Chrome, Firefox on real Windows 11 Intel UHD / RTX 4050 GPU).
  4. Tier 4 — Physical-device verification (**MacBook Air M5** macOS Safari & **iPhone 16 Pro** iOS Safari), tracked as explicit **`PENDING (Owner-Assisted Physical Device Qualification)`** tasks until actual owner evidence is received (never labeled "owner-verified" beforehand).
- Enforce the **Qualification Status & Delivery Policy**: report `LOCALLY QUALIFIED / READY FOR OWNER DEVICE VERIFICATION` when Tier 1–3, hosted CI, and `@codex review` pass while Tier 4 physical Apple checks remain pending; final full release certification stays `PARTIALLY QUALIFIED` until physical Apple evidence is logged (or explicit owner waiver is granted).
- Update `docs/CI_CD.md`, `docs/RELEASE_CERTIFICATION.md`, and `.agent/STATE.md` with the indexed release evidence package.
- Run strict OpenSpec validation (`openspec validate --all --strict` and `--archived --strict`), sync canonical specs, archive completed reboot changes, open the scoped PR against `main`, complete the `@codex review` loop, and verify post-merge remote SHA when merge gates pass (without public deployment).

## Non-Goals

- Does not deploy publicly, rename the remote repository/domain, fabricate physical Apple device results, or bypass branch protections or required human reviewers.

## Dependencies & Risks

- **Depends on:** Completion of Changes 1–5 (`reboot-foundation-and-compositor` through `reboot-adaptive-perf-and-legacy-cutover`).
- **Risks:** Physical Apple devices unavailable on the Windows 11 host, or `@codex review` rate limits/pending checks; mitigated by truthful `PENDING` / `BLOCKED` / `READY FOR REVIEW` reporting.
