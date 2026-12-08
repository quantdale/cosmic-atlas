# Design — Eight-Domain Adversarial Qualification & Codex-Reviewed PR Delivery

## Qualification Architecture & 4-Tier Verification Taxonomy

Produces an indexed, evidence-backed qualification matrix in `docs/RELEASE_CERTIFICATION.md` covering all 8 domains from Directive §14A while strictly separating 4 verification tiers:

- **Tier 1 (Automated Browser Testing):** Headless Playwright functional, cancellation, `axe-core`, context-loss, and 25-hop soak assertions.
- **Tier 2 (Browser-Engine Emulation):** Viewport/DPR/touch emulation (`390×844@2x`, `844×390`, `768×1024`, `1920×800`), 4× CPU / Fast-4G throttling, SwiftShader software WebGL2, and Playwright WebKit on Windows.
- **Tier 3 (Actual Local Browser Execution):** Real Windows 11 desktop execution on Edge, Chrome, and Firefox with Intel UHD / RTX 4050 GPU.
- **Tier 4 (Physical-Device Verification):** Physical **MacBook Air M5** (macOS Safari) and physical **iPhone 16 Pro** (iOS Safari) — explicitly tracked as **`PENDING (Owner-Assisted Physical Device Qualification)`** until actual owner-supplied evidence is received and recorded. Never labeled verified before evidence arrives.

## Qualification Status & Delivery Policy

- When Tiers 1–3, all automated/art/security/OpenSpec gates, hosted CI, and `@codex review` pass while Tier 4 remains pending:
  - Status label: **`LOCALLY QUALIFIED / READY FOR OWNER DEVICE VERIFICATION`** (and **`PARTIALLY QUALIFIED`** for full cross-platform release certification).
  - The PR may complete hosted CI and `@codex review` remediation and present an explicit owner checklist for MacBook Air M5 & iPhone 16 Pro verification.
  - Merging without Tier 4 physical-device evidence requires explicit owner authorization/waiver with the pending Apple checks preserved as tracked follow-ups; public deployment remains separately unauthorized.
