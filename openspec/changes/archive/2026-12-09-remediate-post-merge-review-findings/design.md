# Design — Remediate Post-Merge Independent Review Findings

## 1. Fatal Startup Error Overlay (`atlas-error-reporting`)

- Export `renderFatalStartupError(err, options)` from `src/main.ts` constructed purely via `document.createElement` and `textContent` (zero `innerHTML`).
- Mount `<div id="atlas-fatal-error" class="atlas-fatal-error" role="alert" aria-live="assertive" aria-atomic="true">` on `document.body` after removing any prior instance and setting `aria-hidden="true"` on `#app`.
- Apply both `.atlas-fatal-error` stylesheet rules (`src/ui/shell.css`) and defensive inline fixed-overlay styles (`z-index: 9999`, opaque dark backdrop `#05060c` at 0.96 alpha, centered flex layout) so the overlay remains legible above `#app` even if CSS fails to load.
- Focus the `Reload Atlas` button (`min-width: 44px; min-height: 44px`) on mount.
- Style `.noscript-warning` in `index.html` `<head>` with an inline `<style>` so `<noscript>` is legible without JavaScript.

## 2. Scene-Level Multilayer Crossfade (`compositor-25d-engine`)

### WebGL2 (`src/engine/webgl2Compositor.ts`)

- Maintain a single lazy transient offscreen render target (`scratchFbo`, `scratchTex`, `scratchW`, `scratchH`).
- When `state.transition` is active and both `outgoing` and `primary` scenes are uploaded:
  1. Render `outgoing` directly to the default framebuffer at `alphaMul = 1.0`.
  2. Ensure `scratchFbo` + `scratchTex` match `(canvas.width, canvas.height)` and pass `FRAMEBUFFER_COMPLETE`.
  3. Bind `scratchFbo`, clear to `(0.02, 0.024, 0.047, 1.0)`, disable alpha channel writes via `gl.colorMask(true, true, true, false)` so `normal`/`screen`/`additive` layers preserve FBO alpha = `1.0`, and render `primary` at `alphaMul = 1.0`.
  4. Restore `gl.colorMask(true, true, true, true)`, bind default framebuffer (`null`), and blit `scratchTex` over `outgoing` with a single full-screen quad (`uOpacity = t`, `gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)`).
  5. Because FBO color attachments have origin at bottom-left whereas uploaded `ImageBitmap` textures use default top-down UV mapping in `LAYER_VS`, pass a `uFlipY` uniform (`1.0` for FBO blit, `0.0` for regular textures) so the blit is strictly right-side up.
  6. If FBO allocation/completeness fails, gracefully fall back to direct `drawScene(primary, ..., t, ...)`.
- Immediately call `releaseScratchTarget()` when `!state.transition` (idle), on `webglcontextlost`, and on `dispose()`, guaranteeing zero at-rest texture/VRAM overhead.

### Canvas 2D (`src/engine/canvas2dCompositor.ts`)

- Maintain a single lazy transient offscreen `<canvas>` (`scratchCanvas`, `scratchCtx` with `{ alpha: false }`) sized to `(w, h)`.
- During `state.transition` with both `outgoing` and `primary` uploaded and `scratchCtx` available:
  1. Draw `outgoing` onto `this.ctx` at `alphaMul = 1.0`.
  2. Fill `scratchCtx` with `#05060c` and draw `primary` onto `scratchCtx` at `alphaMul = 1.0`.
  3. Blit `scratchCanvas` onto `this.ctx` with `globalCompositeOperation = 'source-over'` and `globalAlpha = t`.
- Release `scratchCanvas` (`width = 0; height = 0; null`) immediately when `!state.transition` and on `dispose()`.

## 3. Synthetic Harness Isolation (`verification-gate-integrity`)

- Relocate `createSyntheticTestGraph` and `SyntheticAssetManager` from `src/engine/preview25dApp.ts` into `src/engine/syntheticHarness.ts`.
- Gate synthetic mode behind `const allowTestHarness = import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__;` and dynamically `await import('./syntheticHarness.js')` only inside that guarded branch so Vite/Rollup dead-code-eliminates the module and emits strictly 1 JS chunk in `npm run build`.
- Extend `scripts/check-no-test-hook.mjs` with forbidden patterns for `SyntheticAssetManager`, `createSyntheticTestGraph`, and `'synthetic'`/`"synthetic"`.

## 4. WebKit Focus Restoration & Cross-Engine CI (`ci-release-readiness`)

- In `src/ui/settingsSheet.ts`, restore focus to `triggerEl` on `closeSheet(true)` when focus was inside the sheet OR blurred to `document.body`/`null` (matching WebKit's native mouse-focus behavior on checkboxes).
- Add a parallel `browser-cross-engine` matrix (`firefox`, `webkit`) in `.github/workflows/ci.yml` running lightweight functional specs with `check-smoke-coverage.mjs` enforcement, while keeping `dependency-review` intact and truthfully separating hosted functional runs from desktop GPU benchmarks and optional unverified physical-device checks.
