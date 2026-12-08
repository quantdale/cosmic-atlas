# Tasks — Cosmic Atlas 2.5D Reboot Foundation & Compositor

> **implementation status: COMPLETE**
> Gate A approved (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`). All 13 tasks implemented and verified on branch `reboot/cosmic-atlas-25d`.

## 1. P0 Security, Build-Hygiene & Static-Host Remediation (F-01, F-02, F-03)

- [x] 1.1 Remediate `cross-spawn` Critical advisory (F-01) in `package-lock.json` and verify `npm audit --audit-level=high` exits `0`. (`vitest@4.1.12`, `cross-spawn@7.1.2`, `npm ci` exit 0, `npm audit --audit-level=high` exit 0.)
- [x] 1.2 Fix `scripts/check-no-test-hook.mjs` regex/substring check (F-02) so minified `{__ATLAS_APP__:`, `__BLACKHOLE_APP__`, and `__BLACKHOLE_TEST__` are caught reliably; add negative unit test proving a leaked hook fails the check. (`tests/unit/checkNoTestHook.test.ts`, 5/5 pass; `src/main.ts` & `src/app/testHooks.ts` gated behind `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__`.)
- [x] 1.3 Update `public/_redirects` to return `404` for missing `.webp`, `.avif`, `.woff2`, `.woff`, `.ktx2`, `.jpeg`, `.gif` assets; update `vercel.json` and `public/404.html` (preserving requested route path on redirect); expand `tests/unit/deploymentContract.test.ts` to assert `.webp` 404 and sub-path handling (F-03). (`vercel.json` negative-lookahead `.*\..*` verified; `public/_redirects` & `public/404.html` updated; `deploymentContract.test.ts` expanded and passing.)

## 2. Greenfield Universe Graph & Scene Manifest Contracts

- [x] 2.1 Implement `src/universe/schema.ts`, `src/universe/validate.ts`, and unit tests (`tests/unit/universeGraph.test.ts`) enforcing single root, symmetric links, reachability, acyclic return paths, safe relative asset paths, and `overscan >= 1.18` edge-clamp invariants.
- [x] 2.2 Implement `src/scenes/manifest.ts` defining typed 2.5D layer stacks, hotspot contracts, and quality-tier wire/VRAM budget validators.

## 3. Asset Manager & Deterministic Resource Lifecycle

- [x] 3.1 Relocate/adapt `ResourceScope` and `ResourceManager` into `src/assets/resourceScope.ts` and `src/assets/resourceManager.ts` with 2.5D resource kinds (`texture`, `imageBitmap`, `listener`, `timer`, `pendingFetch`) and reverse-order disposal.
- [x] 3.2 Implement `src/assets/assetManager.ts` reusing `assetTransfer.ts` streaming progress, `AbortController` cancellation, tier-aware WebP variant resolution, off-main-thread `createImageBitmap`, and bounded LRU cache eviction with unit tests (`tests/unit/assetManager.test.ts`).

## 4. Zero-Dependency 2.5D Compositor, Camera & Navigation

- [x] 4.1 Implement `src/engine/camera25d.ts` (damped spring pan/zoom, mathematical edge clamping across `21:9` to `9:19.5`, unified `worldToScreen`/`screenToWorld`) with unit tests (`tests/unit/camera25d.test.ts`).
- [x] 4.2 Implement `src/engine/webgl2Compositor.ts` (premultiplied alpha, normal/screen/additive blend modes, seeded foreground dust pass, optional `radial-shimmer`/`corona-pulse` fragment accents, explicit `gl.deleteTexture` disposal, `webglcontextlost`/`restored` handling).
- [x] 4.3 Implement `src/engine/canvas2dCompositor.ts` automatic fallback sharing the exact `LayerCompositor` contract and verify fallback parity in Playwright.
- [x] 4.4 Implement `src/engine/qualityController.ts` (`economy` / `balanced` / `high` + `auto` hysteresis `4 s` down / `8 s` up, manual override, independent Reduced Motion flag, hidden-tab 0-frame pause).
- [x] 4.5 Implement `src/navigation/routes.ts` (`import.meta.env.BASE_URL`-aware, loop-free History API), `src/navigation/navigator.ts`, and `src/navigation/transitionDirector.ts` (generation-token cancellation, anchor-directed zoom + crossfade, error state publication) with unit tests (`tests/unit/navigation25d.test.ts`).

## 5. Final Verification for Change 1

- [x] 5.1 Run `npm run check`, `npm audit --audit-level=high`, and targeted Playwright tests for WebGL2, forced Canvas 2D fallback, context-loss recovery, and rapid interrupted navigation; record results in `.agent/STATE.md`. (`npm run check` PASS, 80 files / 843 unit tests, `preview25dApp` chunk 13.16 KB gzipped, `npm audit --audit-level=high` exit 0, `tests/browser/compositor-25d.spec.ts` 2/2 PASS.)
