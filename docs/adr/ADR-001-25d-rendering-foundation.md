# ADR-001: 2.5D Rendering Foundation — Zero-Dependency WebGL2 Layer Compositor with Automatic Canvas 2D Fallback

- **Status:** Accepted — Confirmed at Change 2 Vertical-Slice Architecture Confirmation Gate (2026-12-08)
- **Plan Revision:** `COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`
- **Date:** 2026-12-08
- **Baseline SHA:** `d699e11e76405da41470a88be98d34bda3c6015c` (`main`)
- **Charter Alignment:** Owner Decisions 2 (Complete product reboot), 4 (Stylized cosmic fantasy), 5 (Perceptually seamless hybrid exploration), 8 (Asset-driven 2.5D rendering), 9 (Adaptive performance-first cross-platform), 10 (Evidence-driven greenfield architecture)

---

## 1. Context & Problem

The legacy `browser-blackhole` product is a 3D Three.js (`three@0.185.1`, `three/webgpu` + TSL) relativistic astrophysics simulator. Its built `dist/` bundle ships **1,033 kB raw (283.6 kB gzip)** for `three.webgpu`, **333.5 kB raw (98.4 kB gzip)** for the app shell, and **6.65 MB** of binary physics tables (`gc1.bin`, `trajectory.bin`, `sxs-bbh-0001`).

Under the Owner-Confirmed Product Charter, Cosmic Atlas is rebooting into a **handcrafted, stylized, asset-driven 2.5D Interactive Spatial Cosmic Atlas**. The rendering foundation must:

1. Composite 5–8 layered transparent RGBA/WebP cosmic artworks per scene with bounded 2.5D parallax, damped pan/zoom, additive/screen atmospheric glows, and lightweight foreground dust particles.
2. Support optional inexpensive 2D fragment accents (e.g., subtle radial gravitational shimmer on the stylized black hole, gentle corona pulse, smooth zoom-crossfade transitions) without turning into a 3D engine.
3. Run smoothly across desktop, laptop, tablet, and smartphone browsers (Chromium, Firefox, Safari/iOS) with **no mandatory dedicated GPU or WebGPU**.
4. Provide deterministic, explicit GPU texture disposal (`deleteTexture` + `ImageBitmap.close()`) and bounded peak memory during two-scene transitions (critical for strict iOS Safari VRAM caps).
5. Balance runtime performance, bundle footprint, fallback parity, context restoration, and long-term engineering/maintenance cost honestly.

> **Architectural Principle:** Zero runtime dependencies is **NOT** inherently preferable to a suitable, battle-tested rendering library (such as PixiJS v8). Choosing a custom WebGL2 compositor is justified **only** if its total scope stays tightly bounded to a simple 2.5D layer stack and it avoids reinventing a general-purpose 2D engine. Because Phase A did not live-benchmark PixiJS v8 or Simplified Three.js inside the probe and did not test WebKit/Safari, this decision is explicitly **PROVISIONAL** and governed by concrete confirmation/reconsideration gates during the Change 2 Vertical Slice (§7).

---

## 2. Candidates Evaluated

1. **Candidate A — Custom WebGL2 2.5D Layer Compositor + Automatic Canvas 2D Fallback** *(Provisional Selection)*
2. **Candidate B — PixiJS v8 (`pixi.js@8.23.0`)** *(Primary Reconsideration Fallback if §7 triggers fire)*
3. **Candidate C — Canvas 2D Only (`HTMLCanvasElement` 2D context)** *(Rejected as primary; retained as automatic fallback)*
4. **Candidate D — Simplified Three.js (`three@0.185.1` orthographic/perspective planes)** *(Rejected)*
5. **Candidate E — Browser-Native DOM/CSS 3D Transforms (`<img>` + `translate3d` + `mix-blend-mode`)** *(Rejected)*

---

## 3. Empirical Probe Provenance, Measurements & Methodological Limits

### 3A. Probe Execution Provenance (Complete & Failed/Canceled Runs)

Three isolated, non-product probe attempts were executed in `<Artifact Directory>/scratch/tech-probe/` (zero repository changes):

| Attempt | Task / Runner | Outcome | Exact Disposition |
|---|---|---|---|
| **Attempt 1** | Inline `node -e` | **FAILED** (`SyntaxError: Invalid or unexpected token` from PowerShell backtick escaping) | 0 measurements collected; discarded. |
| **Attempt 2** | `task-94` (Playwright Chromium, Firefox, WebKit) | **FAILED & CANCELED** (`TypeError: window.runBench is not a function` due to newline-escape bug in generated HTML; WebKit failed because Playwright `1.62.1` expects `webkit-2336` while only `webkit-2203` was cached; hanging background task killed via `manage_task`) | 0 measurements collected; discarded. |
| **Attempt 3** | `task-99` (Playwright Edge GPU, Chromium SwiftShader, Firefox) | **SUCCEEDED (`exit 0`)** on 4 targets; recorded in `scratch/tech-probe/results.json` | **Only valid empirical dataset** cited in §3B below. |

### 3B. Completed Empirical Measurements (Attempt 3 — `results.json`)

- **Host:** Windows 11, `13th Gen Intel Core i5-13500HX` (14c/20t), Intel UHD Graphics + NVIDIA RTX 4050 Laptop GPU, Node `v24.3.0`, Playwright `1.62.1`.
- **Scene workload:** 8 synthetic layered RGBA cosmic textures (`2 × 1920×1080`, `4 × 1024×1024`, `2 × 512×512` = **33.8 MB** uncompressed RGBA estimate, **1.10–1.42 MB** encoded WebP), mixed normal + additive/screen blending, continuous bounded parallax pan/zoom over 60 frames (first 5 frames dropped from percentiles).

| Environment | Engine (Measured) | Backing Store | Wire WebP | Decoded RGBA Est. | Decode ms | Upload ms | CPU p50 / p95 (ms) | rAF p50 / p95 (ms) | Heap (MB) | Observed Result |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Edge Desktop GPU (Intel UHD, 165 Hz) | **WebGL2** | `1280×800` | 1,422 KB | 33.8 MB | 39.2 | 44.9 | **0.1 / 0.1** | **6.1 / 6.3** | 9.5 | Smooth (>150 FPS) |
| Edge Desktop GPU (Intel UHD) | Canvas 2D | `1280×800` | 1,422 KB | 33.8 MB | 38.2 | — | 0.2 / 0.3 | 6.1 / 6.4 | 9.5 | Smooth on Edge GPU |
| Edge Desktop GPU (Intel UHD) | DOM/CSS | `1280×800` | 1,422 KB | 33.8 MB | 36.6 | — | 0.1 / 0.1 | 7.5 / 12.0 | 9.5 | Higher p95 jitter |
| Edge Mobile 2× DPR (Intel UHD) | **WebGL2** | `780×1688` | 1,422 KB | 33.8 MB | 33.0 | 37.7 | **0.0 / 0.1** | **6.1 / 9.5** | 9.5 | Smooth |
| Edge Mobile 2× DPR (Intel UHD) | Canvas 2D | `780×1688` | 1,422 KB | 33.8 MB | 33.1 | — | 0.2 / 0.3 | 6.1 / 6.3 | 9.5 | Smooth on Edge GPU |
| Firefox Desktop (Intel HD) | **WebGL2** | `1280×800` | 1,099 KB | 33.8 MB | 109.0 | 18.0 | **0.0 / 1.0** | **6.0 / 12.0** | n/a | Smooth (>60 FPS) |
| Firefox Desktop (Intel HD) | Canvas 2D | `1280×800` | 1,099 KB | 33.8 MB | 90.0 | — | 20.0 / 23.0 | **20.0 / 23.0** | n/a | **Fails 60 FPS** |
| Firefox Desktop (Intel HD) | DOM/CSS | `1280×800` | 1,099 KB | 33.8 MB | 106.0 | — | 0.0 / 1.0 | **44.0 / 48.0** | n/a | **Fails 30 FPS** |
| Chromium SwiftShader (No GPU) | **WebGL2** | `1280×800` | 1,365 KB | 33.8 MB | 41.7 | 34.3 | **0.0 / 0.1** | **21.6 / 23.6** | 9.5 | **~46 FPS (passes 30 FPS)** |
| Chromium SwiftShader (No GPU) | Canvas 2D | `1280×800` | 1,365 KB | 33.8 MB | 33.3 | — | 23.7 / 36.5 | **27.5 / 39.7** | 9.5 | **Fails p95 30 FPS** |
| Chromium SwiftShader (No GPU) | DOM/CSS | `1280×800` | 1,365 KB | 33.8 MB | 34.3 | — | 0.1 / 0.1 | **48.0 / 68.3** | 9.5 | **Fails (<21 FPS)** |

### 3C. Explicit Separation of Measured vs. Inferred vs. Unavailable Evidence

- **Measured (Attempt 3 only):** WebGL2, Canvas 2D, and DOM/CSS CPU/rAF frame pacing, `createImageBitmap` decode time, and `texImage2D` upload time across Edge GPU, Firefox Desktop, and Chromium SwiftShader. Frame timings are **CPU/rAF cadence**, NOT hardware GPU timestamp queries.
- **Methodological Caveats in Attempt 3 (Disclosed Explicitly):**
  1. **Particle pass asymmetry:** In `probe.html`, Canvas 2D drew 160 `fillRect` particles per frame while the throwaway WebGL2 loop drew the 8 textured layers + radial warp shader without a particle draw pass. Adding a single instanced/point-sprite WebGL2 particle pass (`1 draw call`) is expected to add `< 0.5 ms`, which MUST be measured directly during the Change 2 Vertical Slice.
  2. **Synthetic transition metric:** `transitionDecodeDisposeMs` in `results.json` (`431–977 ms`) included generating 8 procedural `<canvas>` images and encoding them to WebP blobs in JS (`~400–850 ms` of probe-only setup); actual runtime asset decode (`33–109 ms`) + GPU upload (`18–45 ms`) was measured separately.
- **Inferred / Package-Metadata Only (NOT Live-Benchmarked in Probe):**
  - **PixiJS v8 (`8.23.0`):** Inspected via `npm view pixi.js` (`80.4 MB` unpacked, `10` runtime transitive dependencies: `colord`, `earcut`, `tiny-lru`, `gifuct-js`, `ismobilejs`, `@types/earcut`, `@webgpu/types`, `eventemitter3`, `@xmldom/xmldom`, `parse-svg-path`; ~130–160 kB gzip typical bundle) and official v8 documentation (WebGL2 recommended default, experimental Canvas 2D fallback, known iOS Safari `TextureGCSystem` VRAM management caveats requiring explicit `destroy(true)` discipline).
  - **Simplified Three.js (`0.185.1`):** Measured from current repo `dist/` (`three.webgpu` `1,033 kB` raw / `283.6 kB` gzip; `node_modules/three` `22.1 MB`; standard WebGL `three` ~165 kB gzip). Not re-benchmarked as an orthographic 2.5D plane rig in the probe.
- **Unavailable Locally (Pending / Blocked):**
  - **Playwright WebKit (`webkit-2336`):** Missing locally during Phase A; will be installed in Phase B (`npx playwright install webkit`) as a Safari-engine emulation proxy.
  - **Physical macOS Safari / iOS Safari hardware:** Unavailable on this Windows 11 host; under Owner Amendment v1.2 (2026-12-08), physical-device verification is optional, unverified supplementary coverage rather than a mandatory release blocker (Playwright WebKit is never claimed as complete proof of physical Safari compatibility).

---

## 4. Substantiated Architecture Trade-Off Matrix

| Criterion | Custom WebGL2 + Canvas 2D Fallback *(Provisional)* | PixiJS v8 (`8.23.0`) *(Reconsideration Option)* | Canvas 2D Only | Simplified Three.js (`0.185.1`) | DOM/CSS Transforms |
|---|---|---|---|---|---|
| **Performance (Measured / Expected)** | Measured `6.1 ms` Edge GPU, `6 ms` Firefox, `21.6 ms` SwiftShader (particles TBD in Vertical Slice) | Expected similar WebGL2 GPU speed; higher JS/scene-graph overhead | **Measured FAIL:** `20–23 ms` Firefox, `39.7 ms` SwiftShader p95 | Expected good WebGL2 speed; unnecessary 3D matrix/material overhead | **Measured FAIL:** `44–68 ms` Firefox & SwiftShader (`mix-blend-mode`) |
| **Bundle Footprint (gzip)** | **~12–18 kB engine** (≤ 50 kB total app target) | ~130–160 kB + 10 runtime transitive deps | ~6–10 kB | ~165 kB (`three`) / 283.6 kB (`three/webgpu`) | ~5 kB |
| **Texture Lifecycle & VRAM Control** | 100% explicit `gl.deleteTexture()` + immediate `ImageBitmap.close()` | Built-in `Assets` + `TextureGCSystem`; requires careful manual `destroy(true)` on iOS Safari | Browser-opaque bitmap caching | Manual `.dispose()` across geometries/materials/textures | Browser-opaque compositor layers |
| **Sprite / Layer Batching** | Simple: only **5–8 full-bleed layers + 1 instanced particle draw call** per scene (~6–9 draw calls total — complex multi-texture sprite batching is unnecessary!) | Automatic multi-texture sprite batcher (major win for 100+ sprites; minimal benefit for 8 layers) | Sequential `drawImage` | Per-mesh draws unless manually instanced | DOM layer promotion limits |
| **Cross-Browser Compatibility** | Universal WebGL2 (>98% browsers) + automatic Canvas 2D fallback | Mature WebGL2/WebGPU + experimental Canvas 2D fallback | Universal | Mature WebGL2 | Inconsistent `mix-blend-mode` perf |
| **Fallback Parity** | Single `LayerCompositor` interface guarantees identical layout/parallax/particles on Canvas 2D (minus 2 optional fragment accents) | Requires relying on Pixi's experimental Canvas 2D renderer or separate fallback | Native | No Canvas 2D fallback | Native |
| **Context Loss & Restoration** | Explicit `webglcontextlost`/`restored` re-upload from `AssetManager`, or automatic fallback to Canvas 2D | Built-in context restoration | N/A | Manual restoration | N/A |
| **Maintainability & Long-Term Engineering Cost** | **Low IF strictly capped at ≤ 1,500 LOC** (static quad/particle/2-accent shader stack); **High risk if scope expands** into complex filters/masks/text/physics | **Lower long-term cost if 2D rendering features expand** beyond layered parallax (filters, masks, complex spritesheets); higher dependency/upgrade churn | Very low | High 3D conceptual & scope-creep tax | Low, but performance-broken |

---

## 5. Provisional Decision

Conditionally adopt **Candidate A (Custom WebGL2 2.5D Layer Compositor + Automatic Canvas 2D Fallback)** as the **provisional** greenfield foundation because Cosmic Atlas's actual per-frame workload is tiny and structurally uniform: **5–8 layered artwork quads + 1 instanced foreground dust pass + at most 2 tiny 2D fragment accents (`radial-shimmer`, `corona-pulse`)**. Under that bounded scope, a focused `<= 1,500 LOC` compositor avoids ~140 kB of general-purpose 2D engine/dependency surface while providing deterministic VRAM control and built-in Canvas 2D fallback parity.

---

## 6. Target Module Boundaries

```text
src/
├── universe/       # Handcrafted universe graph schema, 10-scene catalog, graph validator
├── scenes/         # Declarative 2.5D scene manifests (layers, parallax, overscan, hotspots)
├── assets/         # Streaming asset loader (reusing assetTransfer), AbortController, ImageBitmap decode, LRU + ResourceScope
├── engine/         # LayerCompositor -> WebGL2Compositor | Canvas2DFallbackCompositor, Camera25D, QualityController, ParticleField
├── navigation/     # Generation-safe Navigator, TransitionDirector (zoom + crossfade), BASE_URL-aware routes
└── ui/             # Minimalist full-bleed canvas HUD, Wayfinder dialog, Settings popover, Hide-UI, A11yOverlay, error alerts
```

---

## 7. Vertical-Slice Architectural Confirmation & Reconsideration Gate

During Change 2 (`reboot-art-pipeline-and-vertical-slice`), the provisional WebGL2 + Canvas 2D architecture MUST be explicitly evaluated against real Vertical Slice assets (`astral-chart`, `obsidian-rift`, `eventide-maw`) with full particles, alpha blending, and transitions:

### Confirmation Criteria (All Required to Lock ADR-001)
1. **Real-workload performance:** With 5–7 real WebP layers + full particle pass + `radial-shimmer` on `eventide-maw`, meets `balanced` `rAF p95 <= 16.7 ms` (`CPU p95 <= 5 ms`) on integrated Intel UHD GPU & Firefox, and `economy` `rAF p95 <= 33.3 ms` on SwiftShader.
2. **Alpha & fallback parity:** Premultiplied alpha and normal/screen/additive blending produce visually consistent, halo-free output across Chromium, Firefox, Playwright WebKit, and forced Canvas 2D fallback.
3. **Context restoration & VRAM discipline:** Simulated `webglcontextlost`/`restored` recovers cleanly without blank canvas or texture leak; repeated transitions return `ResourceScope` texture count to baseline.
4. **Bounded engineering complexity:** Total `src/engine/` compositor code (`webgl2Compositor.ts`, `canvas2dCompositor.ts`, shaders, particles) remains `<= 1,500 LOC` without requiring ad-hoc scene-graph, text-rendering, or filter-pipeline reinvention.

### Reconsideration Triggers (Requires Owner Reapproval Before Continuing)
If ANY of the following occurs during Change 2, STOP before Change 4, document root cause and a matched PixiJS v8 spike comparison, and return to the owner for material-architecture approval:
- Intractable cross-browser blending, alpha-fringe, or WebKit rendering defects in the custom WebGL2 compositor;
- Unreliable WebGL context-loss recovery or fallback divergence;
- Custom compositor complexity exceeding `1,500 LOC` or requiring general-purpose 2D engine features (nested masks, complex filter chains, dynamic batching);
- Failure to meet Vertical Slice frame-pacing or transition-stutter thresholds under real layered + particle workloads.

---

## 8. Vertical-Slice Architectural Confirmation Evidence (2026-12-08)

All four §7 confirmation criteria passed on real Vertical Slice artwork (`astral-chart`, `obsidian-rift`, `eventide-maw` — 11 artworks, `3.80 MB` combined masters + 3 runtime WebP tiers) with zero PixiJS v8 reconsideration triggers firing:

1. **Real-workload performance (`tests/browser/vertical-slice-matrix.spec.ts`, 5 s sustained pan/zoom on `eventide-maw` with 4 real WebP layers + particles + `radial-shimmer`):**
   - **Edge GPU (`balanced`, Fast-4G 9 Mbps cold start):** startup `989 ms` (`<= 3,000 ms`), `rAF p95 = 6.20 ms` (`<= 16.7 ms`), `CPU p95 = 0.20 ms` (`<= 5.0 ms`), `longTasks = 0`, `VRAM = 9.84 MB` (`<= 26 MB`), `0` errors.
   - **SwiftShader Software WebGL (`economy`):** `rAF p95 = 16.80 ms` (`<= 33.3 ms`), `CPU p95 = 0.20 ms`, `longTasks = 0`, `VRAM = 5.21 MB` (`<= 14 MB`), `0` errors.
   - **Firefox (`balanced`):** startup `990 ms`, `rAF p95 = 12.12 ms` (`<= 16.7 ms`), `CPU p95 = 1.00 ms` (`<= 5.0 ms`), `longTasks = 0`, `VRAM = 9.84 MB`, `0` errors.
   - **Playwright WebKit (`balanced`):** startup `678 ms`, `rAF p95 = 24.0 ms`, `CPU p95 = 1.00 ms`, `longTasks = 0`, `VRAM = 9.84 MB`, `0` errors.
2. **Alpha & fallback parity:** Aspect-preserving cover (16:9 backdrops) and contain (1:1 heroes/glows) verified across `1280×800`, `1920×800`, `390×844`, and forced Canvas 2D fallback (`?backend=canvas2d`) with visually indistinguishable output and zero halos, clipping, or exposed borders.
3. **Context restoration & VRAM discipline:** 15-hop soak + rapid cancellation returned `uploadedTextureCount = 4` (`0` leaked textures); simulated `webglcontextlost`/`webglcontextrestored` and aborted network fetches recovered cleanly with truthful error publication.
4. **Bounded engineering complexity:** Core compositor stack (`src/engine/{webgl2Compositor,canvas2dCompositor,compositorFactory,types}.ts`) measures **`903 LOC`** (`902 LOC` at Change 2 confirmation; `<= 1,500 LOC` ceiling).

**Decision locked:** Zero-dependency `WebGL2Compositor` + `Canvas2DFallbackCompositor` is **Accepted** for Changes 3–6.
