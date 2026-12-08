# Tasks — Cosmic Atlas 2.5D Reboot Foundation & Compositor

> **implementation status: NOT STARTED**
> Phase A planning artifact awaiting explicit Owner Approval at Gate A.

## 1. P0 Security, Build-Hygiene & Static-Host Remediation (F-01, F-02, F-03)

- [ ] 1.1 Remediate `cross-spawn` Critical advisory (F-01) in `package-lock.json` and verify `npm audit --audit-level=high` exits `0`.
- [ ] 1.2 Fix `scripts/check-no-test-hook.mjs` regex/substring check (F-02) so minified `{__ATLAS_APP__:`, `__BLACKHOLE_APP__`, and `__BLACKHOLE_TEST__` are caught reliably; add negative unit test proving a leaked hook fails the check.
- [ ] 1.3 Update `public/_redirects` to return `404` for missing `.webp`, `.avif`, `.woff2`, `.woff`, `.ktx2`, `.jpeg`, `.gif` assets; update `vercel.json` and `public/404.html` (preserving requested route path on redirect); expand `tests/unit/deploymentContract.test.ts` to assert `.webp` 404 and sub-path handling (F-03).

## 2. Greenfield Universe Graph & Scene Manifest Contracts

- [ ] 2.1 Implement `src/universe/schema.ts`, `src/universe/validate.ts`, and unit tests (`tests/unit/universeGraph.test.ts`) enforcing single root, symmetric links, reachability, acyclic return paths, safe relative asset paths, and `overscan >= 1.18` edge-clamp invariants.
- [ ] 2.2 Implement `src/scenes/manifest.ts` defining typed 2.5D layer stacks, hotspot contracts, and quality-tier wire/VRAM budget validators.

## 3. Asset Manager & Deterministic Resource Lifecycle

- [ ] 3.1 Relocate/adapt `ResourceScope` and `ResourceManager` into `src/assets/resourceScope.ts` and `src/assets/resourceManager.ts` with 2.5D resource kinds (`texture`, `imageBitmap`, `listener`, `timer`, `pendingFetch`) and reverse-order disposal.
- [ ] 3.2 Implement `src/assets/assetManager.ts` reusing `assetTransfer.ts` streaming progress, `AbortController` cancellation, tier-aware WebP variant resolution, off-main-thread `createImageBitmap`, and bounded LRU cache eviction with unit tests (`tests/unit/assetManager.test.ts`).

## 4. Zero-Dependency 2.5D Compositor, Camera & Navigation

- [ ] 4.1 Implement `src/engine/camera25d.ts` (damped spring pan/zoom, mathematical edge clamping across `21:9` to `9:19.5`, unified `worldToScreen`/`screenToWorld`) with unit tests (`tests/unit/camera25d.test.ts`).
- [ ] 4.2 Implement `src/engine/webgl2Compositor.ts` (premultiplied alpha, normal/screen/additive blend modes, seeded foreground dust pass, optional `radial-shimmer`/`corona-pulse` fragment accents, explicit `gl.deleteTexture` disposal, `webglcontextlost`/`restored` handling).
- [ ] 4.3 Implement `src/engine/canvas2dCompositor.ts` automatic fallback sharing the exact `LayerCompositor` contract and verify fallback parity in Playwright.
- [ ] 4.4 Implement `src/engine/qualityController.ts` (`economy` / `balanced` / `high` + `auto` hysteresis `4 s` down / `8 s` up, manual override, independent Reduced Motion flag, hidden-tab 0-frame pause).
- [ ] 4.5 Implement `src/navigation/routes.ts` (`import.meta.env.BASE_URL`-aware, loop-free History API), `src/navigation/navigator.ts`, and `src/navigation/transitionDirector.ts` (generation-token cancellation, anchor-directed zoom + crossfade, error state publication) with unit tests (`tests/unit/navigation25d.test.ts`).

## 5. Final Verification for Change 1

- [ ] 5.1 Run `npm run check`, `npm audit --audit-level=high`, and targeted Playwright tests for WebGL2, forced Canvas 2D fallback, context-loss recovery, and rapid interrupted navigation; record results in `.agent/STATE.md`.
