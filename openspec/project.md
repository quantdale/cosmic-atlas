# Cosmic Atlas OpenSpec project context

## Product

`Cosmic Atlas` (`quantdale/cosmic-atlas` repository, formerly `quantdale/browser-blackhole`) is a browser-first, zero-runtime-dependency 2.5D illustrated space atlas. Users explore 10 handcrafted cosmic realms organized in a 3-tier hierarchy (`overview` → `region` → `destination`) with multi-layer WebGL2 parallax compositing, Canvas 2D fallback, spatial waypoints, and full keyboard/screen-reader accessibility.

The retired v1 Three.js/WebGPU relativistic black-hole simulator is preserved in Git history at annotated tag `archive/v1-relativistic-simulator-d699e11`.

## Current production surface

10 handcrafted launch scenes rooted at `/` (`astral-chart`) and deep-linkable at `/atlas/<node-id>`:

- **Overview:** The Astral Chart (`astral-chart`)
- **Regions:** Ember Reach (`ember-reach`), Aethel Veil (`aethel-veil`), Obsidian Rift (`obsidian-rift`)
- **Destinations:** Solaris Crown (`solaris-crown`), Cinder Belt (`cinder-belt`), Crystal Nursery (`crystal-nursery`), Verdant Halo (`verdant-halo`), Eventide Maw (`eventide-maw`), Echo Pulsar (`echo-pulsar`)

## CI topology

Hosted GitHub Actions CI runs:

1. `quality`: `npm ci`, OpenSpec strict validation (`openspec validate --all --strict` and `--archived --strict`), `npm audit --audit-level=high`, asset manifest verification (`python3 tools/asset-pipeline/process_assets.py --verify-only`), `npm run check`, and `npm run coverage:report`.
2. `browser-smoke`: Chromium Playwright E2E covering compositor, minimalist shell & a11y, 10-scene traversal, and soak/adaptive performance with skip-honesty coverage check (`scripts/check-smoke-coverage.mjs`).
3. `dependency-review`: PR production dependency check.

Cross-browser Firefox and WebKit matrices run locally via `npx playwright test --project=firefox` and `npx playwright test --project=webkit`.

## Technical stack

- TypeScript (`strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`)
- Custom WebGL2 2.5D layer compositor + Canvas 2D fallback (zero runtime npm dependencies)
- Vite 8
- Vitest (unit tests)
- Playwright (Chromium/Edge, Firefox, WebKit E2E)
- Offline Python/Pillow asset pipeline (`tools/asset-pipeline/process_assets.py`)
- No required runtime backend or API

## Repository invariants

1. Initial production JS bundle stays `<= 50 KB` gzipped with zero runtime dependencies.
2. Production builds (`npm run build`) ship zero global test hooks (`npm run check:no-test-hook`).
3. Single active scene resides in GPU memory at rest (`uploadedTextureCount <= 5`, `<= 26 MB` VRAM on `balanced`).
4. Every scene asset is manifest-indexed and checksummed; `tools/asset-pipeline/process_assets.py --verify-only` must pass.
5. DOM is constructed via `createElement` / `createElementNS` / `textContent` with zero `innerHTML`.
6. Canvas 2D fallback (`?backend=canvas2d`) and WebGL2 context-loss restoration remain tested and truthful.
7. Reduced motion (`?rm=1` / `prefers-reduced-motion`) clamps CSS transitions and pauses idle draws when stationary.
8. Hidden tabs (`document.hidden === true`) pause compositor draws.
9. Fictional cosmic landmarks carry explicit editorial disclosures (`Imagined Cosmic Landmark` + real-world inspiration).

## Canonical commands

```bash
npm ci
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
npm run check
npm run e2e
```

## Planning/execution sources of truth

Read in this order before editing:

1. `.agent/STATE.md` (newest section is the continuation point)
2. `.agent/START_HERE.md` and `AGENTS.md`
3. Assigned `openspec/changes/<change>/` folder, if any
4. `.agent/QUALITY_GATES.md`

## OpenSpec conventions

Each change contains:

- `proposal.md` — why/what/scope and dependencies;
- `design.md` — architecture, decisions, risks and validation strategy;
- `tasks.md` — executable checklist; only mark tasks complete with evidence;
- `specs/<capability>/spec.md` — delta requirements and scenarios.

Requirements use `SHALL`/`MUST`. Scenarios use GIVEN/WHEN/THEN/AND.
