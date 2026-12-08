# Design — Eight-Domain Adversarial Qualification & Codex-Reviewed PR Delivery

## Qualification Architecture & 4-Tier Verification Taxonomy

Produces an indexed, evidence-backed qualification matrix in `docs/RELEASE_CERTIFICATION.md` covering all 8 domains from Directive §14A while strictly separating 4 verification tiers:

- **Tier 1 (Automated Browser Testing):** Headless Playwright functional, cancellation, `axe-core`, context-loss, and 25-hop soak assertions.
- **Tier 2 (Browser-Engine Emulation):** Viewport/DPR/touch emulation (`390×844@2x`, `844×390`, `768×1024`, `1920×800`), 4× CPU / Fast-4G throttling, SwiftShader software WebGL2, and Playwright WebKit on Windows.
- **Tier 3 (Actual Local Browser Execution):** Real Windows 11 desktop execution on Edge, Chrome, and Firefox with Intel UHD / RTX 4050 GPU.
- **Tier 4 (Optional Supplementary Physical-Device Coverage — Not Required for Release, Unverified):** Physical devices (such as macOS Safari or iOS Safari hardware) are **optional supplementary coverage**, not a mandatory release or merge blocker. Zero physical-device tests were executed during this qualification pass, and Playwright WebKit is never claimed as complete proof of physical Safari compatibility.

## Owner Policy Amendment (Platform-Agnostic Browser Qualification)

- By binding owner policy amendment (`Amendment v1.2`), Cosmic Atlas is qualified on a **platform-agnostic browser-capability basis** rather than gated on specific physical Apple hardware models (MacBook Air M5 / iPhone 16 Pro).
- Mandatory qualification requires passing all 8 domains across automated browser tests (Chromium/Edge, Firefox, Playwright WebKit), responsive viewports/touch/keyboard/mouse, WebGL2 + automatic Canvas 2D fallback, adaptive quality, context loss/restoration, reduced motion, constrained SwiftShader rendering, static hosting contract, hosted CI, and `@codex review`.
- Unperformed physical-device verification is explicitly labeled **optional, unverified supplementary coverage**.

## Qualification Status & Delivery Policy

- When all 8 domains, platform-agnostic browser-capability checks (Chromium/Edge, Firefox, Playwright WebKit, responsive viewports, constrained rendering), static/security/OpenSpec gates, hosted CI, and `@codex review` pass:
  - Status label: **`QUALIFIED (Platform-Agnostic Browser Capability Basis)`**.
  - Unperformed physical-device testing is disclosed transparently as optional, unverified supplementary coverage (never claimed as executed, and Playwright WebKit is never conflated with physical Safari).
  - Public deployment remains separately unauthorized.
