# Design — Cosmic Atlas 2.5D Reboot Foundation & Compositor

## Architecture Overview

Implements `docs/adr/ADR-001-25d-rendering-foundation.md` with clean unidirectional dependencies and zero runtime npm dependencies:

```text
src/universe/   (pure TS schema, graph validator — zero DOM/WebGL)
       ▲
src/scenes/     (declarative 2.5D layer & hotspot manifest contracts)
       ▲
src/assets/     (streaming fetch via assetTransfer, AbortController, ImageBitmap, LRU + ResourceScope)
       ▲
src/engine/     (LayerCompositor interface -> WebGL2Compositor | Canvas2DFallbackCompositor, Camera25D, QualityController)
       ▲
src/navigation/ (Navigator, TransitionDirector, BASE_URL-aware routes.ts)
```

## Key Technical Decisions

1. **Single `LayerCompositor` Interface:** `WebGL2Compositor` is primary (premultiplied alpha, normal/screen/additive blend modes, seeded foreground dust pass, optional `radial-shimmer` and `corona-pulse` 2D fragment accents). If `canvas.getContext('webgl2')` returns `null` or context recovery fails, `Canvas2DFallbackCompositor` renders the exact same scene manifest and camera transforms without optional GPU fragment accents.
2. **Deterministic Resource Ownership:** Relocates and adapts `src/renderer/shared/ResourceScope.ts` + `src/atlas/ResourceManager.ts` for 2.5D resource kinds (`texture`, `imageBitmap`, `listener`, `timer`, `pendingFetch`). `ImageBitmap.close()` runs immediately after `gl.texImage2D()`; `gl.deleteTexture()` runs on scene disposal or LRU eviction.
3. **Mathematical Edge-Clamping (`Camera25D`):** Every full-bleed layer requires `overscan >= 1.18`. `Camera25D` clamps pan offsets so `|panNorm| * layer.parallaxFactor <= (layer.overscan - 1) * 0.45` at all supported zooms and aspect ratios (`21:9` desktop to `9:19.5` portrait mobile), guaranteeing flat artwork edges are never visible.
4. **Unified Hit-Testing & Projection:** `Camera25D.worldToScreen(point, parallaxFactor)` and `screenToWorld(px, py, parallaxFactor)` are the single source of truth shared by pointer hit-testing and Change 3's semantic HTML accessibility overlay.
5. **Generation-Safe Navigation & Sub-Path Routing:** Adapts `src/atlas/routes.ts` to strip/prepend `import.meta.env.BASE_URL` cleanly. `Navigator` attaches an incrementing generation token and `AbortController` to every transition so rapid clicks, mid-transition interruptions, or browser Back cancel stale fetches/decodes cleanly.
6. **Security & Static-Host Remediation (F-01, F-02, F-03):** Patches `cross-spawn` via lockfile remediation, fixes `scripts/check-no-test-hook.mjs` to detect minified `{__ATLAS_APP__:` / `__BLACKHOLE_APP__` / `__BLACKHOLE_TEST__`, adds `.webp`/`.avif`/`.woff2`/`.ktx2` to `public/_redirects`, and preserves `location.pathname` in `public/404.html`.

## Verification Strategy

- Unit tests (`npm run test`): graph validator (valid/cycle/orphan/path-traversal/overscan), `Camera25D` edge clamping and projection round-trips, `AssetManager` abort/LRU/disposal, `ResourceScope` leak checks, `BASE_URL` routing, `deploymentContract.test.ts` (including `.webp` 404 and sub-path tests).
- Browser tests (`npm run e2e` targeted specs): WebGL2 compositor + forced Canvas 2D fallback parity, `webglcontextlost`/`restored` recovery, rapid interrupted navigation with zero orphaned textures.
- Security/build gates: `npm audit --audit-level=high` exits 0; `npm run check` passes.
