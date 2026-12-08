# Cosmic Atlas

An interactive **2.5D illustrated space atlas** built with TypeScript, Vite, WebGL2, and Canvas 2D fallback — zero runtime dependencies, `<= 50 KB` initial gzipped JS bundle, and full keyboard/screen-reader accessibility.

> **Project Status:** **`PARKED — MAINTENANCE MODE`** (as of 2026-12-09). Cosmic Atlas is the current product, delivered on `main` (`ee7d99e`, PRs #10 & #11). No further broad implementation is currently authorized without a future owner request; public deployment remains separately unauthorized.
>
> **Archival note:** The original v1 Three.js/WebGPU relativistic black-hole simulator is preserved in Git history at annotated tag `archive/v1-relativistic-simulator-d699e11` (`d699e11`).

## Launch universe (10 handcrafted scenes)

Landing on `/` opens **The Astral Chart** (`astral-chart`), branching into 3 cosmic regions and 6 destinations (all deep-linkable at `/atlas/<id>`):

| Scale | Scene | Route |
| --- | --- | --- |
| Overview | The Astral Chart | `/atlas/astral-chart` |
| Region | Ember Reach | `/atlas/ember-reach` |
| Destination | Solaris Crown | `/atlas/solaris-crown` |
| Destination | Cinder Belt | `/atlas/cinder-belt` |
| Region | Aethel Veil | `/atlas/aethel-veil` |
| Destination | Crystal Nursery | `/atlas/crystal-nursery` |
| Destination | Verdant Halo | `/atlas/verdant-halo` |
| Region | Obsidian Rift | `/atlas/obsidian-rift` |
| Destination | Eventide Maw | `/atlas/eventide-maw` |
| Destination | Echo Pulsar | `/atlas/echo-pulsar` |

## Run locally

Requires **Node.js `>= 22.12.0`** (verified on Windows with Node `v24.3.0` / npm `11.4.2`).

```bash
npm ci          # exact lockfile install (if node_modules/ is absent)
npm run dev     # Vite dev server (http://localhost:5173)
npm run build   # production build to dist/
npm run preview # serve the production build locally (http://localhost:4173)
```

## Controls

- **Pan / Zoom:** Pointer drag + wheel/pinch, or Arrow keys / `+` / `-` / `0` (reset)
- **Wayfinder:** `K` (searchable jump modal across all 10 scenes)
- **Navigate Up / Dismiss:** `Escape` (or top-left `← Up` pill)
- **Hide / Show UI:** `H` (alerts remain visible outside hidden chrome)
- **Query overrides:** `?tier=economy|balanced|high|auto`, `?backend=canvas2d`, `?rm=1` (reduced motion)

## Verification & testing

```bash
npm ci
npm run check                                   # format, lint, typecheck, unit tests, build, repo checks
npm audit --audit-level=high                    # dependency security gate
python tools/asset-pipeline/process_assets.py --verify-only
npm run e2e                                     # Playwright Chromium/Edge 2.5D E2E suite
npx playwright test --project=firefox           # Firefox compatibility run
npx playwright test --project=webkit            # WebKit compatibility run
```

## Stack

- TypeScript (`strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`)
- Custom WebGL2 2.5D multi-layer parallax compositor + Canvas 2D fallback
- Vite 8, Vitest, Playwright
- Zero runtime npm dependencies
