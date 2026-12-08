# Design — Adaptive Performance Hardening & Recoverable Legacy Cutover

## Recoverable Cutover Strategy

1. Tag `d699e11` as `archive/v1-relativistic-simulator-d699e11` before removing any legacy file so the entire v1 relativistic simulator remains one `git checkout` away.
2. Switch `src/main.ts` and `index.html` exclusively to the 2.5D Cosmic Atlas shell (bare `/` lands directly on `astral-chart`).
3. Remove retired v1 directories (`src/physics`, `src/phenomena`, `src/shaders`, `src/camera`, 3D `src/renderer`, `public/data`, `public/luts`, `tools/generate-luts`, `tools/cosmic-data`, obsolete `scripts/*`, obsolete v1 unit/browser tests & 59 PNG goldens) and uninstall `three` / `@types/three`.
4. Fix governance/CI coupling (F-06, F-07):
   - Update `scripts/check-command-surface.mjs` to exclude immutable `openspec/changes/archive/` and historical superseded v1 docs while strictly enforcing all active docs.
   - Remove `check:shader-boundary` from `package.json` and `.github/workflows/ci.yml`.
   - Remove legacy `?legacy=1` `smoke.spec.ts` and Python GC1 steps from `.github/workflows/ci.yml`, replacing them with the 2.5D Cosmic Atlas smoke spec.
   - Fix `scripts/coverage-report.mjs` Windows backslash normalization (`replaceAll('\\', '/')`).
   - Remove unstarted `openspec/changes/spatial-atlas-continuous-navigation/` (0/123) cleanly so `openspec validate --archived --strict` stays green.
   - Update `AGENTS.md`, `openspec/project.md`, and `.agent/QUALITY_GATES.md` to govern the 2.5D Cosmic Atlas charter and remove obsolete GR/WebGPU mandates.

## Sustained Performance & Cross-Platform Hardening

- Install Playwright WebKit (`npx playwright install webkit`) and run the 2.5D Playwright matrix across Chromium/Edge (GPU + SwiftShader + 4× CPU throttle), Firefox, and WebKit.
- Run a 25-hop repeated traversal soak verifying single-scene `ResourceScope` texture return and `<= ±15%` JS heap delta after GC.
- Verify adaptive `QualityController` hysteresis (`4 s` downgrade, `8 s` upgrade cooldown, zero oscillation, manual override preserved across transitions) and `document.hidden === true` 0-frame pause.
