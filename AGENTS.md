# AGENTS.md — autonomous implementation contract

This repository hosts **Cosmic Atlas**, a zero-runtime-dependency 2.5D illustrated space atlas built with TypeScript, Vite, WebGL2, and Canvas 2D fallback.

## Current product architecture

- **Entry point:** `/` boots directly into `astral-chart` (`src/main.ts` → `src/engine/preview25dApp.ts`). Deep links at `/atlas/<node-id>` and `?redirect=` SPA fallbacks are handled by `src/navigation/routes.ts`.
- **Rendering:** Custom 2.5D multi-layer parallax compositor (`src/engine/webgl2Compositor.ts`) with automatic and explicit (`?backend=canvas2d`) Canvas 2D fallback (`src/engine/canvas2dCompositor.ts`). Zero Three.js or runtime dependencies.
- **Universe:** 10 handcrafted cosmic scenes across 3 scales (`overview` → `region` → `destination`) validated by `src/universe/validate.ts` and `src/universe/catalog.ts`, backed by multi-tier WebP/PNG assets in `public/assets/` (`tools/asset-pipeline/process_assets.py --verify-only`).
- **Shell & Accessibility:** Minimalist edge-anchored HUD (`src/ui/shell.ts`), Wayfinder (`K` modal), Settings popover (`src/ui/settingsSheet.ts`), spatial DOM hotspot overlay (`src/ui/a11yOverlay.ts`), `H` Hide-UI with persistent `#atlas-alerts` outside HUD chrome, and `?rm=1` / `prefers-reduced-motion` support.
- **Archival recovery:** The retired v1 relativistic black-hole simulator is preserved in Git history at annotated tag `archive/v1-relativistic-simulator-d699e11`.

## Required reading before editing

1. `.agent/STATE.md` — current state, blockers, evidence
2. `openspec/project.md` — project invariants and active command surface
3. `.agent/START_HERE.md` and `.agent/QUALITY_GATES.md` — handoff and verification gates
4. Active `openspec/changes/<change>/` specs when assigned

## Development principles

### Rendering & Performance

- Keep initial production JS bundle lean (`<= 50 KB` gzipped, zero runtime dependencies).
- Single active scene in GPU memory at rest (`uploadedTextureCount <= 5`, `<= 26 MB` VRAM on `balanced`).
- Cap internal pixel density via `computeInternalRenderSize` (`src/engine/renderSize.ts`) and adaptive `QualityController` hysteresis (`4 s` downgrade, `8 s` upgrade cooldown).
- Pause compositor draws when `document.hidden === true` and when stationary under reduced motion.
- Never ship unconditional global test hooks: `__ATLAS_APP__` MUST be gated behind `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__` and verified by `npm run check:no-test-hook`.

### Code & Security

- Zero `innerHTML` / `outerHTML` / `insertAdjacentHTML`; build DOM exclusively with `createElement`, `createElementNS`, and `textContent`.
- `tsconfig.json` enforces `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`.
- Prettier formatting (`npm run format:check`) and ESLint (`npm run lint`) are required.

### UX

- Cut taglines, helper text and secondary labels. If a screen needs them to make sense, fix the layout.
- Maintain full keyboard operability (`K` Wayfinder, `Escape` dismiss/Up, `H` Hide-UI, arrows/`+`/`-`/`0` camera) and `>= 44 px` touch targets on mobile.
- Keep honest fictional/editorial disclosures in the About card (`Imagined Cosmic Landmark` + real-world inspiration).

## Branch and Git safety

- Inspect `git status` before changing files.
- Do not force-push, rewrite shared history, delete branches/tags, or discard unknown work.
- Do not commit generated caches, browser profiles, benchmark dumps, or local secrets.
- Record exact verification outputs rather than assuming passes.

## Cross-project UX, DX, and AX principles

Make the best decision that will elevate all three: the user experience (UX), developer experience (DX), and agent experience (AX) always, without breaking anything.
