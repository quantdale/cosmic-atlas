# CI, Validation Automation, and Release Pipeline

CI separates deterministic static/unit/asset checks from browser execution and never claims hardware-GPU or physical-device coverage on runners that lack those environments.

## 1. Local Aggregate Gate (`npm run check`)

`npm run check` executes the deterministic repository gate in order:

1. `npm run format:check` — Prettier formatting check across the workspace.
2. `npm run lint` — ESLint static analysis.
3. `npm run typecheck` — `tsc --noEmit` (`exactOptionalPropertyTypes` and `noUncheckedIndexedAccess` enabled).
4. `npm run test` — Vitest unit test suite (universe graph validation, camera/transition/quality logic, deployment contract, and test-hook guard tests).
5. `npm run build` — production TypeScript check + Vite bundle (`dist/`, no source maps, zero runtime dependencies).
6. `npm run check:command-surface` — verifies every active documented `npm run <script>` exists in `package.json`.
7. `npm run check:status-honesty` — enforces honest implementation status markers on active OpenSpec changes.
8. `npm run check:no-test-hook` — verifies production JS assets under `dist/` contain zero `__ATLAS_APP__` test hooks or unsubstituted build defines.

Additional local verification commands:

- `npm run e2e` (alias `npm run test:browser`) — runs the full local Playwright 2.5D browser suite (`playwright test --project=default --workers=2`).
- `npm run coverage:report` — report-only static unit-test import coverage summary.
- `python tools/asset-pipeline/process_assets.py --verify-only` — validates `public/assets/manifest.json` acceptance statuses, SHA-256 checksums, and combined asset budget (`<= 30 MB`).
- `openspec validate --all --strict && openspec validate --archived --strict` — validates all active and archived OpenSpec specifications.

## 2. Hosted GitHub Actions Workflow (`.github/workflows/ci.yml`)

The workflow enforces least-privilege `permissions: { contents: read }`, branch `concurrency` with `cancel-in-progress: true`, explicit `timeout-minutes` on every job, Node `22.12.0`, and immutable commit-SHA-pinned actions.

### 2.1 `quality` (`ubuntu-latest`, 20 min timeout)

1. Checkout and setup Node `22.12.0` with npm cache.
2. `npm ci` (exact lockfile install).
3. Install pinned OpenSpec CLI (`@fission-ai/openspec@1.9.0`) and run:
   - `openspec validate --all --strict`
   - `openspec validate --archived --strict`
4. `npm audit --audit-level=high` — blocks on High/Critical advisories.
5. Verify 2.5D asset pipeline manifest & checksums:
   - `python3 -m pip install pillow`
   - `python3 tools/asset-pipeline/process_assets.py --verify-only`
6. `npm run check` — full format, lint, typecheck, unit test, build, command-surface, status-honesty, and no-test-hook gate.
7. `npm run coverage:report` — report-only unit-test import coverage summary.

### 2.2 `browser-smoke` (`ubuntu-latest`, `needs: quality`, 20 min timeout)

1. Checkout, setup Node `22.12.0`, and `npm ci`.
2. Install pinned Playwright Chromium (`npx playwright install --with-deps chromium`).
3. Run the 2.5D Cosmic Atlas Playwright suite against bare `/` (`astral-chart`) under software WebGL2 / Canvas 2D fallback:
   - `tests/browser/compositor-25d.spec.ts`
   - `tests/browser/minimalist-shell-a11y.spec.ts`
   - `tests/browser/universe-10-scenes.spec.ts`
   - `tests/browser/startup-and-crossfade.spec.ts`
   - `tests/browser/soak-and-perf.spec.ts`
4. Assert exact executed test count with zero silent skips via `node scripts/check-smoke-coverage.mjs e2e-results.json 14`.
5. Upload `test-results/` and `playwright-report/` artifacts on failure.

### 2.3 `browser-cross-engine` (`ubuntu-latest`, `needs: quality`, matrix: `[firefox, webkit]`, 20 min timeout)

1. Runs lightweight functional browser lanes in parallel for `firefox` and `webkit` (`npx playwright install --with-deps ${{ matrix.browser }}`).
2. Executes `compositor-25d.spec.ts`, `minimalist-shell-a11y.spec.ts`, `universe-10-scenes.spec.ts`, and `startup-and-crossfade.spec.ts` (`--workers=1`):
   - `webkit`: runs all `11` functional/a11y/10-scene/startup/crossfade tests (WebGL2 + Canvas 2D parity) with `node scripts/check-smoke-coverage.mjs e2e-webkit-results.json 11`.
   - `firefox`: GPU-less headless Ubuntu Firefox has no WebGL2 context and automatically exercises the Canvas 2D fallback path; runs the `8` non-WebGL2-only functional/a11y/10-scene/fatal-startup/Canvas-2D-fallback/Canvas-2D-crossfade tests (`--grep-invert "WebGL2|keeps #atlas-alerts visible"`) with `node scripts/check-smoke-coverage.mjs e2e-firefox-results.json 8` (full Firefox WebGL2 + context-loss suite runs locally on desktop Firefox).
3. Proves cross-engine functional, accessibility, startup-recovery, and multilayer-crossfade correctness under hosted software rendering; does **NOT** claim desktop GPU frame-pacing or physical Apple Safari hardware verification.

### 2.4 `dependency-review` (`pull_request` only, 15 min timeout)

Runs `actions/dependency-review-action` with `fail-on-scopes: runtime` (verifying Cosmic Atlas remains zero-runtime-dependency). Note: `actions/dependency-review-action` requires **GitHub Dependency Graph** to be enabled in GitHub repository settings; when that repo setting is disabled, the job reports an API/configuration error even though `package.json` ships `"dependencies": {}` and `npm audit --audit-level=high` inside `quality` passes with 0 High/Critical findings. The job is kept intact (never bypassed or removed).

## 3. Platform-Agnostic Browser Qualification Tiers vs. Hosted CI vs. Optional Physical Devices

Qualification results follow the platform-agnostic four-tier taxonomy documented in `docs/RELEASE_CERTIFICATION.md` (Owner Amendment v1.2):

- **Hosted CI (`quality` + `browser-smoke` + `browser-cross-engine`, verified on `PR #11` run `48116099473`):** Proves Tier 1 deterministic gates (`quality`, `12` unit files) and Tier 1/2 hosted headless browser subsets — Chromium (`14/14` WebGL2 + Canvas 2D + soak), WebKit (`11/11` WebGL2 + Canvas 2D functional), and Firefox (`8/8` automatic Canvas 2D fallback functional on GPU-less Ubuntu) — across all 10 scenes, minimalist shell/accessibility, startup recovery, multilayer crossfade parity, and 25-hop soak. Hosted WebKit runs are Safari-engine proxy functional checks only — **never claimed as desktop GPU benchmarks, smooth visual frame-pacing proof, or complete proof of physical Safari compatibility**.
- **Local Multi-Engine Full Suites (`--project=default --workers=1`, `--project=firefox`, `--project=webkit`):** Adds Tier 2/3 real local browser and desktop GPU performance verification across Chromium/Edge GPU + SwiftShader + cross-engine matrix (`17/17`), Mozilla Firefox (`16/16` including full WebGL2 + Canvas 2D fallback), and Playwright WebKit (`16/16`, Safari-engine proxy only; passing CPU-time assertions under software compositing do not independently establish smooth visual frame pacing).
- **Optional Physical-Device Coverage (Tier 4 — Not Required for Release, Unverified):** Physical consumer devices (such as macOS Safari or iOS Safari hardware) cannot run on hosted Linux runners or local Windows hosts; under Owner Amendment v1.2, physical-device testing is optional, unverified supplementary coverage rather than a release blocker, and is never claimed as executed.

## 4. Build-Time Test Hook Opt-In & URL Overrides

The E2E telemetry hook (`window.__ATLAS_APP__`) and synthetic test harness (`src/engine/syntheticHarness.ts`, `/?synthetic=1`) are strictly gated behind a build-time define (`import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__`), never a runtime query parameter:

- `npm run build` defines `__ATLAS_TEST_HOOKS_OPT_IN__ = false`, dead-code-eliminating both the global hook and the synthetic harness from production assets. `npm run check:no-test-hook` fails if any production JS bundle contains the hook, synthetic harness symbols, or unsubstituted define.
- `npm run build:e2e` and `npm run preview:e2e` enable `VITE_ATLAS_TEST_HOOKS=1` for Playwright's managed `webServer` so E2E specs can inspect `ResourceScope`, texture counts, and frame pacing without polluting production builds.

Supported runtime URL parameters:

- `?backend=canvas2d` — forces the Canvas 2D fallback compositor for parity testing.
- `?rm=1` — enables Reduced Motion (`data-reduced-motion="true"`, `180 ms` crossfade, zero idle draws when stationary).
- `?tier=economy|balanced|high|auto` — pins the initial graphics quality tier (or restores adaptive `auto` mode).
- `/?legacy=1` — retired v1 query parameter; gracefully ignored and boots cleanly into `astral-chart`.

## 5. Lockfile, Asset & Truthfulness Rules

- **Lockfile:** CI installs strictly via `npm ci`. No floating `latest` installs.
- **Assets:** Original artwork (32/32 accepted assets) was generated via Antigravity `image-generator` (`gemini-3.1-flash-image`) from `docs/design/prompts/*.md` and deterministically post-processed offline via `tools/asset-pipeline/process_assets.py` (Python + Pillow), verified against `public/assets/manifest.json` (`requireAccepted: true`), and bounded within the `30 MB` combined cap.
- **Truthfulness:** Every CI job name and release report states only what actually executed. Hosted Linux runs never claim GPU WebGL2 parity or physical Apple Safari verification.
