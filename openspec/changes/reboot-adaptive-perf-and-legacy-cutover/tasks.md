# Tasks — Adaptive Performance Hardening & Recoverable Legacy Cutover

> **implementation status: NOT STARTED**
> Phase A planning artifact awaiting explicit Owner Approval at Gate A.

## 1. Recoverable Baseline & Legacy Simulator Cutover

- [ ] 1.1 Create annotated Git tag `archive/v1-relativistic-simulator-d699e11` at `d699e11` before removing any v1 simulator file.
- [ ] 1.2 Cut over `index.html` and `src/main.ts` exclusively to the 2.5D Cosmic Atlas (`/` → `astral-chart`, zero `?legacy=1` branch, zero unconditional global hooks).
- [ ] 1.3 Remove retired v1 simulator source (`src/physics/`, `src/phenomena/`, `src/shaders/`, `src/camera/`, 3D `src/renderer/*`, legacy `src/app/*`, `src/ui/atlas/waveformPanel.ts`), `public/data/`, `public/luts/`, `tools/generate-luts/`, `tools/cosmic-data/`, obsolete v1 scripts/tests, and 59 legacy golden PNGs; remove `three` and `@types/three` from `package.json` and `chunkSizeWarningLimit: 2000` from `vite.config.ts`.
- [ ] 1.4 Verify initial production JS bundle (`npm run build`) is `<= 50 KB` gzipped and `npm run check:no-test-hook` passes.

## 2. CI, Tooling & Governance Realignment (F-06, F-07)

- [ ] 2.1 Scope `scripts/check-command-surface.mjs` to exclude immutable `openspec/changes/archive/` (or allowlist retired v1 scripts), remove `check:shader-boundary`, and fix Windows path normalization in `scripts/coverage-report.mjs`.
- [ ] 2.2 Update `.github/workflows/ci.yml` and `playwright.config.ts` to run 2.5D Cosmic Atlas browser smoke (removing `?legacy=1` `smoke.spec.ts`, Python GC1 check, and 300 s SwiftShader timeouts).
- [ ] 2.3 Update `AGENTS.md`, `openspec/project.md`, and `.agent/QUALITY_GATES.md` to reflect the 2.5D Cosmic Atlas charter and remove superseded GR/Three.js mandates; clean stray trailing lines in `openspec/specs/benchmark-harness-integrity/spec.md`.
- [ ] 2.4 Remove the unstarted `openspec/changes/spatial-atlas-continuous-navigation` (0/123) change directory and verify `openspec validate --all --strict` and `openspec validate --archived --strict` pass.

## 3. Adaptive Performance & Cross-Platform Hardening (F-08)

- [ ] 3.1 Install Playwright WebKit (`npx playwright install webkit`) and execute 2.5D E2E + performance probes across Chromium/Edge (GPU + SwiftShader + 4× CPU throttle), Firefox, and WebKit at `1280×800`, `1920×800`, `768×1024`, `390×844`, and `844×390`.
- [ ] 3.2 Run 25-hop repeated traversal soak test verifying single-scene `ResourceScope` texture return and `<= ±15%` JS heap delta, plus adaptive quality hysteresis (`4 s` down / `8 s` up) and hidden-tab 0-frame pause tests.
- [ ] 3.3 Run `npm run check`, `npm audit --audit-level=high`, and `npm run e2e`; record measured evidence and physical Apple hardware disclosure in `.agent/STATE.md`.
