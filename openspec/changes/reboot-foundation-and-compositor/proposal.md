# Proposal — Cosmic Atlas 2.5D Reboot Foundation & Compositor

> **implementation status: NOT STARTED**
> Phase A planning artifact (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`) awaiting explicit Owner Approval at Gate A. No implementation code, tests, dependencies, or assets have been modified.

## Why

Baseline forensics at `d699e11` confirmed two immediate P0 blockers:

1. **F-01 (Dependency Security / CI Blocker):** `npm audit --audit-level=high` fails (`exit 1`, `12` total advisories, all `devDependencies`-only with zero production `dist/` exposure):
   - `eslint@10.8.1 → cross-spawn@7.0.6`: `GHSA-ghv9-86vm-4v8m` (Critical, Windows batch command injection), `GHSA-m6qr-m48x-3xhh` (High, Windows backslash argument injection), `GHSA-w3gc-668g-rf8f` (High, CVSS `8.1`, Windows command injection) — **CI-blocking** (`eslint` is retained in the 2.5D reboot).
   - `vitest@4.1.11 → @vitest/mocker@4.1.11`: `GHSA-qxg6-89mg-rqv8` (Moderate, CVSS `4.7`), `GHSA-xp26-3454-mjgp` (Moderate, CVSS `5.9`) — dev-only (`vitest` retained; patch to `4.1.12`).
   - `eslint@10.8.1` / `typescript-eslint@8.67.0 → minimatch@10.2.6`: `GHSA-g3hv-75wg-m249` (Moderate), `GHSA-c859-jr93-m5j4` (Moderate, CVSS `5.4`) — dev-only, non-blocking for `--audit-level=high`.
2. **F-02 (Build Hygiene):** Production bundles ship unconditional global hooks `window.__BLACKHOLE_APP__` and `globalThis.__BLACKHOLE_TEST__`, while `scripts/check-no-test-hook.mjs` fails to match the minified `{__ATLAS_APP__:` emission.

Additionally, P1 static-host/sub-path defects (`src/main.ts` and `src/atlas/routes.ts` hardcode `/` and `/atlas/`, `public/404.html` drops `location.pathname`, `public/_redirects` omits `.webp`/`.avif`/`.woff2`/`.ktx2`) and the legacy 1.37 MB Three.js/WebGPU 3D simulator conflict with all 12 Owner Charter decisions.

Under `docs/adr/ADR-001-25d-rendering-foundation.md` (**provisional**, conditionally accepted at Gate A pending Change 2 Vertical-Slice confirmation), this change establishes the zero-dependency WebGL2 2.5D layer compositor + automatic Canvas 2D fallback foundation.

## What Changes

- Remediate P0 `npm audit --audit-level=high` (`cross-spawn >= 7.1.1` + `vitest@4.1.12` lockfile hygiene) and fix `scripts/check-no-test-hook.mjs` + remove unconditional production global hooks (F-01, F-02).
- Fix static hosting and sub-path routing: add `.webp`, `.avif`, `.woff2`, `.ktx2` to `public/_redirects`, preserve pathname in `public/404.html`, and make routing `import.meta.env.BASE_URL`-aware (F-03).
- Establish the greenfield 2.5D architecture under `src/universe/`, `src/scenes/`, `src/assets/`, `src/engine/`, and `src/navigation/`:
  - Deterministic handcrafted universe graph schema and validator (`src/universe/`).
  - Declarative 2.5D scene manifest contract (`src/scenes/`).
  - Streaming, cancellable `AssetManager` with `createImageBitmap` decode, tier variant selection, bounded LRU cache, and adapted `ResourceScope` disposal (`src/assets/`).
  - Provisional zero-dependency `WebGL2Compositor` + automatic `Canvas2DFallbackCompositor` (bounded `<= 1,500 LOC`), bounded `Camera25D` with mathematical edge-clamping and unified world↔screen projection, and `QualityController` (`src/engine/`).
  - Generation-safe `Navigator` and `TransitionDirector` supporting anchor-directed zoom + crossfade, cancellation, browser history, and truthful asset/context error reporting (`src/navigation/`).

## Non-Goals

- Does not generate production artwork or wire the full 10-scene universe (Changes 2 and 4).
- Does not build the final minimalist HUD or Wayfinder UI (Change 3).
- Does not yet remove legacy v1 simulator files or `three` from `package.json` (deferred to recoverable cutover in Change 5).

## Dependencies & Risks

- **Depends on:** Explicit Owner Approval at Gate A (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`).
- **Risks:** Premultiplied alpha blending inconsistencies, WebKit quirks, or WebGL context-loss edge cases; mitigated by unit/fallback parity tests and explicit ADR-001 confirmation/reconsideration criteria (PixiJS v8 fallback trigger) in Change 2.
