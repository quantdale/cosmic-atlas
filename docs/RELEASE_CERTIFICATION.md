# Release Certification — Cosmic Atlas (2.5D Reboot)

- **Product:** Cosmic Atlas — zero-runtime-dependency 2.5D illustrated space atlas (WebGL2 + Canvas 2D fallback)
- **Branch / Delivery:** Integrated on `main` — PR #10 (`d65a5bc8d25e4b62e205e55fbf7e4153ac948138`) & PR #11 (`a815adba1bdccc0aad851ff0c4c6d206bf43159e` → `ee7d99e7e9662350d0c47134e1fcdb0abaf6edaa`) merged with clean final-head Codex review (`7526406454`) and 100% green post-merge `main` CI (run `48128255424`)
- **Baseline Commit:** `d699e11` (retired v1 relativistic black-hole simulator preserved verbatim at annotated Git tag `archive/v1-relativistic-simulator-d699e11`)
- **Archived Release Changes:** All 6 reboot OpenSpec changes + `remediate-post-merge-review-findings` natively archived (`0` active changes, `32` archived changes)
- **Date:** 2026-12-09
- **Qualification Policy:** Reconciled under **Owner Amendment v1.2 (Platform-Agnostic Browser Qualification)** (`docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md` §1B)
- **Overall Qualification Status:** **`QUALIFIED & DELIVERED — PARKED (MAINTENANCE MODE)`** (Platform-Agnostic Browser Capability Basis; no further broad implementation currently authorized)
- **Optional Physical-Device Coverage:** **Unverified (Not Required for Release)** — zero physical-device tests (e.g., physical MacBook Air M5 / macOS Safari or physical iPhone 16 Pro / iOS Safari) were executed; Playwright WebKit is NEVER claimed as complete proof of physical Safari compatibility. Public deployment remains separately unauthorized.

---

## 1. Four-Tier Browser & Device Verification Taxonomy

Every browser and device claim in this report is classified into one of four distinct tiers and is never conflated across tiers:

| Tier | Scope | Status | Evidence Summary |
| --- | --- | --- | --- |
| **Tier 1 — Unit & Static Gates (+ Automated Browser Assertions)** | Format, lint, TypeScript strict check, Vitest unit suite, production bundle & security gates, offline asset manifest verification, headless Playwright functional/accessibility/soak/startup/crossfade assertions | **PASS** | `npm run check` PASS (`12` unit files / `74` unit tests, `90.96 kB` raw / **`25.47 kB` gzipped** single-chunk JS, `check:no-test-hook` PASS with zero test hooks or synthetic harness symbols); `npm audit --audit-level=high` exit `0`; `process_assets.py --verify-only` PASS (`32/32` assets, `13.54 MB / 30.00 MB`); hosted CI (PR #11 run `48126821455` & post-merge `main` run `48128255424`) PASS for `quality` (`12` unit files / `74` tests), Chromium `browser-smoke` (**`14/14`** WebGL2 + Canvas 2D + soak), WebKit `browser-cross-engine` (**`11/11`** WebGL2 + Canvas 2D functional), and Firefox `browser-cross-engine` (**`8/8`** automatic Canvas 2D fallback functional on GPU-less Ubuntu) |
| **Tier 2 — Automated Browser / Engine Emulation** | Playwright viewport/DPR/touch emulation (`390×844@2x`, `844×390`, `768×1024`, `1920×800`), Fast-4G network throttling, SwiftShader software WebGL2, Playwright WebKit on Windows/Linux (Safari-engine proxy only — NOT physical Safari proof) | **PASS** | 5-viewport zero horizontal overflow; local full `--project=webkit` **`16/16` PASS** (WebGL2 + Canvas 2D parity, Settings keyboard/mouse focus restoration, topmost fatal startup overlay + reload recovery, and pixel-verified multilayer crossfade + scratch accounting; Windows software-composited WebKit swap cadence logged explicitly at `rAF p95 = 88.00 ms` / `24.00 ms` with `CPU p95 = 1.00 ms`, `longTasks = 0` — passing CPU-time assertions do NOT independently establish smooth visual frame pacing) |
| **Tier 3 — Real Local Browsers** | Desktop browser execution on Windows 11 host (`Chromium`/`Edge` GPU, `Firefox`, `SwiftShader`) | **PASS** | Local full `--project=default --workers=1` **`17/17` PASS** (Edge GPU Fast-4G cold `startup = 1090 ms`, `rAF p95 = 12.10 ms`, `CPU p95 = 0.20 ms`, `longTasks = 0`, `VRAM = 9.84 MB`; SwiftShader Economy `rAF p95 = 33.40 ms`, `CPU p95 = 0.20 ms`, `VRAM = 5.21 MB`; Chromium `vertical-slice-gate` `rAF p95 = 12.10 ms`, `CPU p95 = 0.20 ms`, `longTasks = 0`); local full `--project=firefox` **`16/16` PASS** (`rAF p95 = 18.18 ms`, `CPU p95 = 1.00 ms`, `0` long tasks, WebGL2 + Canvas 2D fallback); `0` console/WebGL/page errors |
| **Tier 4 — Optional Supplementary Physical-Device Coverage (Not Required for Release — Unverified)** | Physical consumer devices (e.g., physical MacBook Air M5 / macOS Safari, physical iPhone 16 Pro / iOS Safari) | **NOT EXECUTED (Optional, Unverified)** | Mandatory physical Apple hardware gating was superseded by Owner Amendment v1.2. **Zero physical-device tests were performed.** Playwright WebKit does NOT prove complete physical Safari compatibility. |

---

## 2. Eight-Domain Release Qualification Matrix

| # | Domain | Verification Tier | Status | Exact Measured Evidence |
| --- | --- | --- | --- | --- |
| 1 | **Functional Exploration** | Tier 1 / Tier 3 | **PASS** | All 10 handcrafted scenes across 3 scales (`overview` → `region` → `destination`) and 3 symmetric sibling pairs verified via `tests/browser/universe-10-scenes.spec.ts`, `vertical-slice-gate.spec.ts`, `compositor-25d.spec.ts`, `startup-and-crossfade.spec.ts`, and `soak-and-perf.spec.ts`. Bidirectional anchor-directed zoom-crossfade (`500–700 ms`, `180 ms` under `?rm=1`), deep links (`/atlas/<node-id>`, `?redirect=` SPA fallback preserving `rm` & `backend`), graceful handling of retired `/?legacy=1`, rapid/interrupted navigation aborting stale fetches (`0` leaked textures), simulated `webglcontextlost`/`webglcontextrestored` recovery, failed-fetch `Retry`/`Overview` recovery, and topmost accessible fatal startup overlay (`#atlas-fatal-error`) + reload recovery all verified across Chromium, Firefox, and WebKit. |
| 2 | **Artistic Consistency** | Tier 2 / Tier 3 | **PASS** | **32/32** artworks across all 10 scenes (`astral-chart`, `obsidian-rift`, `eventide-maw`, `ember-reach`, `solaris-crown`, `cinder-belt`, `aethel-veil`, `crystal-nursery`, `verdant-halo`, `echo-pulsar`) + `shared-base` were **originally generated via Antigravity `image-generator` (`gemini-3.1-flash-image`)** from prompt ledgers in `docs/design/prompts/*.md` and **deterministically post-processed offline** via `tools/asset-pipeline/process_assets.py` (Python 3.13.5 + Pillow 12.0.0) for validation, alpha matting, archival master WebP encoding (`assets/masters/`), 3-tier runtime WebP encoding (`public/assets/scenes/`), and SHA-256 manifest emission (`public/assets/manifest.json`). All 32 assets were visually inspected on `#05060c` + checkerboard standalone sheets and live `1280×800` captures and marked `"accepted"` with zero machine-local paths (`13.54 MB / 30.00 MB` combined cap; `process_assets.py --verify-only` PASS). See §2.1 for full provenance reconciliation. |
| 3 | **Rendering & Spatial Experience** | Tier 1 / Tier 2 / Tier 3 | **PASS** | **`ADR-001` locked `Accepted`** — custom 2.5D multi-layer parallax compositor (`src/engine/{webgl2Compositor,canvas2dCompositor,compositorFactory,types}.ts`) measures **`1,102 LOC`** (`<= 1,500 LOC` ceiling). Multi-layer parallax (`0.05`–`0.88`) with aspect-preserving cover/contain scaling and `>= 1.18` overscan (`0 px` exposed artwork border at pan/zoom bounds), `corona-pulse` and `radial-shimmer` accents, premultiplied alpha-weighted `screen` blend, **true scene-level multilayer crossfade** with explicit scratch-target resource accounting (`scratchTargetCount`, `sceneVramBytes`, `scratchVramBytes`, `estimatedVramBytes`) across lazy single scratch FBO on WebGL2 and lazy single scratch `<canvas>` on Canvas 2D, pixel-verified against `0.5 * A_comp + 0.5 * B_comp` within `±3/255` across `normal` + `screen` + `additive` with right-side-up FBO orientation, immediate scratch release on idle/cancellation/resize/context-loss/dispose, and graceful degradation on allocation failure (`tests/browser/startup-and-crossfade.spec.ts` and `tests/unit/compositor25d.test.ts`), automatic and explicit (`?backend=canvas2d`) Canvas 2D fallback parity, shared layer-transform hotspot alignment (`computeLayerTransform`), and Reduced Motion (`?rm=1` / `[data-reduced-motion="true"]`) with `0` idle draws when stationary. |
| 4 | **Performance & Resource Efficiency** | Tier 2 / Tier 3 | **PASS** | Initial production JS bundle: **`90.96 kB` raw / `25.47 kB` gzipped** (`<= 50 KB` budget), strictly `1` JS chunk, zero runtime dependencies (`"dependencies": {}`), synthetic test harness completely tree-shaken out of production. Edge GPU (`balanced`, Fast-4G cold): startup **`1090 ms`** (`<= 3.0 s` cold), **`rAF p95 = 12.10 ms`** (`<= 16.7 ms`), `CPU p95 = 0.20 ms`, `longTasks = 0`, `VRAM = 9.84 MB` (`<= 26 MB` cap). Worst-case distinct 10-scene transition + max RGBA8 scratch target stays well below `maxPeakTransitionVramBytes` on all 3 tiers (§2.3: `18.61 / 28.00 MiB` economy, `35.33 / 52.00 MiB` balanced, `74.43 / 88.00 MiB` high). 25-hop all-10-scenes soak (`tests/browser/soak-and-perf.spec.ts`) returns live texture count to single-scene baseline (`0` leaks, `0` retained scratch targets), stays within bounded heap guard (`< 2.5×` without forced GC), pauses draws on `document.hidden === true` (`0` frames/sec), and enforces `QualityController` hysteresis (`4 s` downgrade / `8 s` upgrade cooldown). |
| 5 | **Cross-Platform & Browser Capability Compatibility** | Tier 1–3 (Platform-Agnostic Basis) | **PASS (Platform-Agnostic Browser Capability Basis)** | Local full suites pass across Chromium/Edge GPU + SwiftShader (`--project=default --workers=1`, **`17/17` PASS**), Mozilla Firefox (`--project=firefox`, **`16/16` PASS**, full WebGL2 + Canvas 2D fallback), and Playwright WebKit (`--project=webkit`, **`16/16` PASS** on Windows proxy — Safari-engine proxy only), verifying cross-engine WebGL2 + Canvas 2D fallback, mouse/keyboard/touch, `?rm=1`, Settings focus restoration across WebKit mouse-focus rules, fatal startup recovery, multilayer crossfade + scratch accounting parity, and 5-viewport zero-overflow responsiveness (`1280×800`, `1920×800`, `768×1024`, `390×844`, `844×390`). Hosted CI (PR #11 run `48126821455` & post-merge `main` run `48128255424`) passes Chromium `browser-smoke` (**`14/14`**) plus parallel `browser-cross-engine` functional subsets (`webkit` **`11/11`** WebGL2 + Canvas 2D, `firefox` **`8/8`** automatic Canvas 2D fallback on GPU-less Ubuntu). Optional physical-device testing (MacBook Air M5 / iPhone 16 Pro) was **not performed** and is disclosed transparently as unverified supplementary coverage (§4). |
| 6 | **Usability & Accessibility** | Tier 1 / Tier 2 | **PASS** | Minimalist full-bleed `100vw × 100dvh` canvas-first HUD (`src/ui/shell.ts`), full keyboard operability (`K`/`/` Wayfinder `<dialog>` with empty-search recovery and single-`Escape` dismissal, `Escape` Up, `H` Hide-UI with discoverable `Show UI` pill and persistent `#atlas-alerts` (`role="alert"`) mounted outside hidden HUD, arrows/`+`/`-`/`0` camera), topmost accessible fatal startup overlay (`#atlas-fatal-error`, `role="alert"`, `>= 44 px` focused `Reload Atlas` button, `aria-hidden="true"` on `#app`, plus styled `<noscript>` fallback), Settings in-place DOM updates preserving keyboard focus + WebKit-safe `Escape` focus restoration + safe `localStorage` fallback, semantic `<nav>`/`<button>` spatial hotspot overlay (`aria-live="polite"`), `>= 44 px` mobile touch targets (`390×844`), honest fictional/editorial About disclosure (*Imagined Cosmic Landmark* + real-world inspiration), `?rm=1` parity, and in-page WCAG/ARIA DOM audit (`0` violations) verified across all 3 engines. |
| 7 | **Engineering Quality & Security** | Tier 1 (Local & CI) | **PASS** | `npm run check` PASS: Prettier (`format:check`), ESLint (`lint`), `tsc --noEmit` (`exactOptionalPropertyTypes` + `noUncheckedIndexedAccess`), Vitest (`12` unit files / `74` unit tests including `fatalStartup.test.ts`, `deploymentContract.test.ts`, `universeGraph.test.ts`, `checkNoTestHook.test.ts`, `navigation25d.test.ts`, `camera25d.test.ts`, `compositor25d.test.ts`), Vite production build (`90.96 kB` raw / **`25.47 kB` gzipped**, strictly `1` JS asset, no source maps), `check:command-surface`, `check:status-honesty` (`0` active changes), and `check:no-test-hook` PASS (forbidding `__ATLAS_APP__`, `__BLACKHOLE_APP__`, `__BLACKHOLE_TEST__`, `__ATLAS_TEST_HOOKS_OPT_IN__`, `SyntheticAssetManager`, `createSyntheticTestGraph`, and `'synthetic'` query mode in production bundles). Zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` in runtime code. `npm audit --audit-level=high` PASS (`exit 0`, re-checked 2026-12-08). Static deployment contract (`public/_redirects`, `public/404.html`) verified. Annotated archival tag `archive/v1-relativistic-simulator-d699e11` verified at `d699e11`. |
| 8 | **Release Readiness & Delivery** | Local + GitHub CI & Codex Review | **PASS (Platform-Agnostic Basis)** | All 6 reboot OpenSpec changes + `remediate-post-merge-review-findings` synced and archived natively into `openspec/specs/` and `openspec/changes/archive/`; `openspec validate --all --strict` (`17/17` specs, `0` active changes) and `openspec validate --archived --strict` (`32/32` archived changes) PASS. All 11 historical PR #10 Codex P2 findings (10 inline threads + Review #2 top-level finding `6240141926`) are remediated and tracked in §2.2; hosted `dependency-review` repo-setting disposition documented honestly in §3.3. |

### 2.1 Asset Provenance Reconciliation

To keep original artwork authorship strictly distinct from deterministic offline build processing:

- **Original artwork generation (32/32 accepted assets):** Every artwork across all 10 launch scenes and `shared-base` was originally generated via Antigravity `image-generator` (`gemini-3.1-flash-image`) from the committed prompt ledgers under `docs/design/prompts/*.md`. Zero procedural Pillow artwork or unapproved placeholder substitutions were accepted into production.
- **Deterministic offline post-processing (`tools/asset-pipeline/process_assets.py`, Python 3.13.5 + Pillow 12.0.0):** Handles strictly post-generation ingestion — dimension/format validation, dark-ground alpha matting and radial feathering, archival master WebP encoding (`assets/masters/*.master.webp`), 3-tier runtime WebP encoding (`public/assets/scenes/*/*.webp` for `economy`/`balanced`/`high`), combined budget enforcement (`13.54 MB / 30.00 MB` cap), and SHA-256 manifest emission (`public/assets/manifest.json`).
- **Honest repository provenance boundary:** Raw pre-ingest generator images lived in ephemeral session artifacts outside Git; committed in-repo provenance consists of the prompt ledgers (`docs/design/prompts/*.md`), archival WebP masters (`assets/masters/`), deterministic processor (`tools/asset-pipeline/process_assets.py`), and SHA-256 manifest (`public/assets/manifest.json`).

### 2.2 PR #10 Historical Codex Findings Disposition Register (All 11 P2 Findings & 10 Inline Threads)

| # | Review / Thread ID | Comment ID | Location | Finding Summary | Remediation Commit / Branch | Regression Verification |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `PRRT_kwDOT_P-Ns7BKgFP` | `4840316611` | `src/engine/webgl2Compositor.ts` | Account for source alpha in premultiplied `screen` blending | `5fc31f0` | `tests/browser/startup-and-crossfade.spec.ts` (`screen` + `additive` parity) & `tests/browser/vertical-slice-gate.spec.ts` |
| 2 | `PRRT_kwDOT_P-Ns7BKgFV` | `4840316628` | `src/navigation/navigator.ts` | Dispose layer decodes that finish after a sibling layer fails | `5fc31f0` | `tests/unit/navigation25d.test.ts` (late-settling bitmap disposal) |
| 3 | `PRRT_kwDOT_P-Ns7BKgFd` | `4840316638` | `src/engine/preview25dApp.ts` | Pass `ambientDrift` preference into `CompositorRenderState` | `5fc31f0` | `tests/unit/qualityController.test.ts` & `tests/unit/compositor25d.test.ts` |
| 4 | Review #2 (`6240141926`, top-level) | `6240141926` | `src/main.ts#L12-L14` | Render fatal startup failures above fixed opaque `#app` root with styled recovery | `PR #11 (fix/post-merge-review-remediation)` (`renderFatalStartupError`, `shell.css`, `index.html`) | `tests/unit/fatalStartup.test.ts` & `tests/browser/startup-and-crossfade.spec.ts` (HTTP 500 + malformed JSON + `elementFromPoint` + reload recovery) |
| 5 | `PRRT_kwDOT_P-Ns7BK53O` | `4840487688` | `src/navigation/navigator.ts` | Dispose retained outgoing scenes when return navigation fails | `6bdd117` | `tests/unit/navigation25d.test.ts` |
| 6 | `PRRT_kwDOT_P-Ns7BK53V` | `4840487700` | `src/engine/preview25dApp.ts` | Apply quality tier backing-store dimension limits (`maxBackingWidth`/`maxBackingHeight`) | `6bdd117` | `tests/unit/renderSize.test.ts` |
| 7 | `PRRT_kwDOT_P-Ns7BLPNL` | `4840626693` | `src/engine/preview25dApp.ts` | Preserve pending destination when changing quality tiers | `78ae027` | `tests/unit/navigation25d.test.ts` |
| 8 | `PRRT_kwDOT_P-Ns7BLPNR` | `4840626701` | `src/engine/webgl2Compositor.ts` | Reject scene uploads while graphics context is lost | `78ae027` | `tests/browser/compositor-25d.spec.ts` & `tests/browser/vertical-slice-gate.spec.ts` |
| 9 | `PRRT_kwDOT_P-Ns7BLjGm` | `4840757794` | `src/engine/canvas2dCompositor.ts` & `webgl2Compositor.ts` | Crossfade composed multilayer scenes instead of fading each layer individually | `7459757` (initial) + `PR #11 (fix/post-merge-review-remediation)` (true scene-level scratch FBO + scratch canvas + explicit scratch accounting) | `tests/unit/compositor25d.test.ts` & `tests/browser/startup-and-crossfade.spec.ts` (pixel-verified `0.5*A + 0.5*B` + scratch lifecycle across WebGL2 & Canvas 2D) |
| 10 | `PRRT_kwDOT_P-Ns7BLjGt` | `4840757801` | `src/navigation/routes.ts` | Preserve recovered `?redirect=` query parameters (`rm`, `backend`) when canonicalizing deep links | `7459757` + `c6a1517` | `tests/unit/navigation25d.test.ts` |
| 11 | `PRRT_kwDOT_P-Ns7BNm6v` | `4841653770` | `src/engine/camera25d.ts` | Share `computeLayerTransform` between compositors and hotspot projection | `9b47367` | `tests/unit/camera25d.test.ts` & `tests/unit/compositor25d.test.ts` |

### 2.3 Transient Scratch-Target Resource Accounting & Peak Transition Budget

`CompositorStatus` (`src/engine/types.ts`) separates **scene-layer residency** (`uploadedTextureCount`, `sceneVramBytes`) from **transient crossfade scratch targets** (`scratchTargetCount`, `scratchVramBytes`) and reports `estimatedVramBytes = sceneVramBytes + scratchVramBytes`:

- **WebGL2 backend:** `sceneVramBytes` counts uploaded RGBA8 `WebGLTexture` layers; `scratchVramBytes` counts the single lazy RGBA8 offscreen FBO color attachment (`scratchW × scratchH × 4`, `0` at rest).
- **Canvas 2D fallback:** `sceneVramBytes` counts retained decoded `ImageBitmap` layers; `scratchVramBytes` counts the single lazy offscreen `<canvas>` backing store (`scratchCanvas.width × scratchCanvas.height × 4`, `0` at rest).
- **Exclusions:** Both estimates exclude GPU driver/allocator overhead and the main `<canvas>` presentation backing store.
- **Lifecycle & graceful degradation:** Scratch targets are allocated lazily only during an active two-scene crossfade, released immediately on idle render, transition cancellation, `resize()` dimension change, `webglcontextlost`, or `dispose()`, and degrade cleanly to direct per-layer draw without throwing if FBO completeness (`FRAMEBUFFER_INCOMPLETE_ATTACHMENT`) or scratch `getContext('2d')` fails (`scratchTargetCount === 0`, `scratchVramBytes === 0`).

Verified across all 10 launch scenes (`getValidatedLaunchUniverseGraph()` + `public/assets/manifest.json`) in `tests/unit/compositor25d.test.ts`:

| Tier | Max Backing Resolution | Worst-Case Distinct Launch Pair (`astral-chart` + `obsidian-rift`) | Max RGBA8 Scratch Target | Worst Peak Transition Total | `maxPeakTransitionVramBytes` Cap | Headroom | `obsidian-rift → eventide-maw` (+ Scratch) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **`economy`** | `1280×720` | `8.16 + 6.93 = 15.09 MiB` | `+3.52 MiB` | **`18.61 MiB`** | `28.00 MiB` | `9.39 MiB` | `15.65 MiB` |
| **`balanced`** | `1920×1080` | `14.63 + 12.80 = 27.42 MiB` | `+7.91 MiB` | **`35.33 MiB`** | `52.00 MiB` | `16.67 MiB` | `30.55 MiB` |
| **`high`** | `2560×1440` | `32.64 + 27.73 = 60.37 MiB` | `+14.06 MiB` | **`74.43 MiB`** | `88.00 MiB` | `13.57 MiB` | `62.61 MiB` |

---

## 3. Detailed Local & Hosted Benchmark & Gate Evidence

### 3.1 Static, Unit, OpenSpec & Asset Gates

| Gate | Command | Result |
| --- | --- | --- |
| Aggregate repository check | `npm run check` | **PASS** — Prettier, ESLint, `tsc --noEmit`, `12` unit files / `74` unit tests, Vite build (`dist/assets/index-*.js` = `90.96 kB` raw / **`25.47 kB` gzipped**; `index-*.css` = `16.42 kB` raw / `3.73 kB` gzipped), `check:command-surface`, `check:status-honesty` (`0` active changes), `check:no-test-hook` (`1` JS asset, zero hooks/synthetic harness) |
| High/Critical dependency audit | `npm audit --audit-level=high` | **PASS** — `exit 0` (`0` High, `0` Critical; `8` dev-only Moderate in `eslint`/`typescript-eslint` → `minimatch`; dated 2026-12-08 — re-check at every certification) |
| Offline asset manifest & budget | `python tools/asset-pipeline/process_assets.py --verify-only` | **PASS** — `32/32` accepted assets, `13.54 MB / 30.00 MB` combined cap |
| Strict OpenSpec validation | `openspec validate --all --strict && openspec validate --archived --strict` | **PASS** — `17/17` specs (`0` active changes) + `32/32` archived changes (`exit 0`) |
| Local Playwright `default` suite | `npx playwright test --project=default --workers=1` | **PASS** — **`17/17`** tests across all 7 browser specs (Chromium/Edge GPU + SwiftShader Economy + Firefox/WebKit matrix; `0` errors) |
| Local Playwright `firefox` suite | `npx playwright test --project=firefox` | **PASS** — **`16/16`** tests across all 6 non-matrix browser specs (WebGL2 + Canvas 2D fallback; `rAF p95 = 18.18 ms`, `CPU p95 = 1.00 ms`, `0` long tasks) |
| Local Playwright `webkit` suite (Windows proxy) | `npx playwright test --project=webkit` | **PASS** — **`16/16`** tests across all 6 non-matrix browser specs (WebGL2 + Canvas 2D fallback; `CPU p95 = 1.00 ms`, `0` long tasks; Windows software-composited WebKit swap cadence logged explicitly — passing CPU-time assertions do not independently prove smooth visual frame pacing) |
| Hosted GitHub Actions CI (PR #11 run `48126821455` & post-merge `main` run `48128255424`) | `.github/workflows/ci.yml` | **PASS** for `quality` (`12` unit files / `74` tests), Chromium `browser-smoke` (**`14/14`**), WebKit `browser-cross-engine` (**`11/11`** WebGL2 + Canvas 2D functional), and Firefox `browser-cross-engine` (**`8/8`** automatic Canvas 2D fallback on GPU-less Ubuntu); `dependency-review` (`fail-on-scopes: runtime`; repo-setting disposition in §3.3; skipped on `push` events) |
| Archival v1 recovery tag | `git rev-parse archive/v1-relativistic-simulator-d699e11^{commit}` | **PASS** — resolves to `d699e11` |

### 3.2 Multi-Engine Performance & Cross-Engine Notes (Local Windows 11 Host — Tier 2 / Tier 3)

- **Chromium / Edge GPU (`balanced`, Fast-4G cold):** `--project=default --workers=1` **`17/17` PASS**; Edge GPU Fast-4G cold `startup = 1090 ms`, `rAF p95 = 12.10 ms`, `CPU p95 = 0.20 ms`, `longTasks = 0`, `VRAM = 9.84 MB`, `0` errors (`vertical-slice-gate` Chromium WebGL2: `rAF p95 = 12.10 ms`, `CPU p95 = 0.20 ms`, `longTasks = 0`; SwiftShader Economy: `startup = 533 ms`, `rAF p95 = 33.40 ms`, `CPU p95 = 0.20 ms`, `VRAM = 5.21 MB`).
- **Firefox (`balanced`, WebGL2 + Canvas 2D fallback):** local `--project=firefox` **`16/16` PASS**, `rAF p95 = 18.18 ms`, `CPU p95 = 1.00 ms`, `longTasks = 0`, `0` errors (`vertical-slice-matrix` `startup = 1215 ms`, `rAF p95 = 18.16 ms`). On hosted GPU-less Ubuntu runners, Firefox exercises automatic Canvas 2D fallback (`8/8` functional subset).
- **Playwright WebKit (`balanced`, Windows proxy — NOT Physical Safari proof):** local `--project=webkit` **`16/16` PASS**, `CPU p95 = 1.00 ms`, `longTasks = 0`, `0` errors. Under Windows Playwright WebKit software compositing, swap cadence is logged explicitly (`rAF p95 = 88.00 ms` in `vertical-slice-gate.spec.ts`, `24.00 ms` in `vertical-slice-matrix.spec.ts`) without weakening desktop GPU assertions on Chromium/Firefox. **Limitation:** passing CPU-time assertions (`CPU p95 = 1.00 ms`, `longTasks = 0`) under software-composited Playwright WebKit do **NOT** independently establish smooth visual frame pacing on WebKit or physical Apple Safari hardware.

### 3.3 Hosted `dependency review (production scope)` Disposition

- **Repository visibility & branch rules:** `quantdale/browser-blackhole` is public (`private: false`), and `main` has no branch protection or rulesets requiring `dependency review (production scope)`.
- **Root cause of hosted failure:** `actions/dependency-review-action@v4.7.1` fails on hosted PR runs solely because **GitHub Dependency Graph is disabled in repository settings** (a GitHub repository administration toggle outside Git commits).
- **Workflow integrity preserved:** The `dependency-review` job is **NOT** disabled, deleted, or bypassed; its workflow input is `fail-on-scopes: runtime`.
- **Actual production supply-chain posture:** `package.json` declares `"dependencies": {}` (zero runtime npm packages shipped in `dist/`), and `npm audit --audit-level=high` inside the hosted `quality` job passes (`exit 0`, `0` High / `0` Critical findings).

---

## 4. Optional Supplementary Physical-Device Coverage (Not Required for Release — Unverified)

Under **Owner Amendment v1.2**, mandatory physical Apple hardware verification (MacBook Air M5 / iPhone 16 Pro) is **superseded and removed** as a release or merge blocker. **No physical MacBook Air M5 or iPhone 16 Pro tests were performed** during this qualification pass, and **Playwright WebKit does NOT prove complete physical Safari compatibility**.

If the owner or a contributor later chooses to run optional supplementary checks on physical hardware, the checklists below remain available for ad-hoc verification:

### 4.1 Optional macOS Safari Checklist (Unverified)

1. **Boot & WebGL2 Visual Parity:** Open `/` (`astral-chart`) and traverse all 3 scales (`astral-chart` → `obsidian-rift` → `eventide-maw`, plus `ember-reach` and `aethel-veil` branches). Confirm crisp multi-layer parallax, zero exposed borders at pan/zoom limits, and no black/corrupted textures.
2. **Canvas 2D Fallback Parity:** Open `/?backend=canvas2d` and confirm matching framing, parallax, and transitions with zero console errors.
3. **Trackpad & Keyboard Navigation:** Verify smooth trackpad pan/pinch-zoom, `K` Wayfinder open/search/single-`Escape` dismiss, `Escape` Up navigation, arrows/`+`/`-`/`0` camera controls, and Settings tier switching without focus loss.
4. **Reduced Motion & Hide-UI Recovery:** Open `/?rm=1` (or enable macOS Reduce Motion), confirm `180 ms` crossfade and static resting state; press `H` to hide UI and confirm the `Show UI` recovery pill restores HUD cleanly.
5. **VRAM & Session Stability:** Perform 10+ consecutive scene transitions across all regions/destinations and confirm smooth responsiveness with zero Safari tab reloads or WebGL context-loss hangs.

### 4.2 Optional iOS Safari Checklist (Unverified)

1. **Touch & Pinch Ergonomics:** Open `/` on iOS Safari; verify responsive single-finger drag panning, two-finger pinch zoom, and tap navigation across hotspots (`>= 44 px` touch targets) without accidental page scroll or rubber-banding glitches.
2. **Orientation Changes:** Rotate between portrait (`390×844` class) and landscape (`844×390` class) across overview, region, and destination scenes; confirm full-bleed canvas resize, zero horizontal overflow, and readable unobscured HUD controls.
3. **WebGL2 & Canvas 2D Parity:** Confirm default WebGL2 rendering and `/?backend=canvas2d` fallback both render cleanly without banding, alpha halos, or clipped foreground sprites.
4. **VRAM & Thermal Stability (iOS Jetsam Guard):** Perform 10+ rapid scene hops across all 10 scenes; confirm single-scene GPU residency keeps memory stable with zero iOS Safari tab crashes or reloads.
5. **Reduced Motion & Hide-UI Recovery:** Verify `/?rm=1` (or iOS Reduce Motion) disables idle drift/parallax motion cleanly, and verify Hide-UI (`Show UI` pill) remains tappable and recoverable in both orientations.

---

## 5. Qualification Status & Delivery Policy

- **Current Verdict:** **`QUALIFIED & DELIVERED — PARKED (MAINTENANCE MODE)`** (Platform-Agnostic Browser Capability Basis; PR #10 `d65a5bc` & PR #11 `ee7d99e` merged on `main`, 10/10 PR #10 inline review threads resolved, clean final-head Codex review `7526406454`, post-merge `main` CI run `48128255424` 100% GREEN). No further broad implementation is currently authorized.
- **Optional Physical-Device Disclosure:** Zero physical-device tests were executed; physical-device testing is explicitly retained as optional, unverified supplementary coverage, and Playwright WebKit is not claimed as complete proof of physical Safari compatibility.
- **Deployment Policy:** Public deployment remains separately unauthorized.
- **Historical v1 Reference:** Prior v1 relativistic black-hole simulator certification records are preserved verbatim at annotated tag `archive/v1-relativistic-simulator-d699e11`.

---

## 6. Repository Identity Migration Addendum (2026-12-10)

- **Repository Rename:** Under Gate A owner authorization, this repository (GitHub ID `1341390390`, `public`) was renamed from `quantdale/browser-blackhole` to **`quantdale/cosmic-atlas`**, preserving all Git history, branches, open PRs, assets, and archival tag `archive/v1-relativistic-simulator-d699e11`.
- **Identity-Only Scope:** Package metadata (`package.json`, `package-lock.json`), `LICENSE`, `openspec/project.md`, and this addendum were updated to reflect `cosmic-atlas`. The historical 2026-12-08/09 qualification records above remain preserved verbatim.
- **Maintenance Freeze Preserved:** Cosmic Atlas remains in **`PARKED — MAINTENANCE MODE`**; no functional code, assets, or OpenSpec capabilities were modified.
