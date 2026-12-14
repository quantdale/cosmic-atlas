# AGENTS.md — Cosmic Atlas

This is the single authoritative guide for agents working on **Cosmic Atlas**, a zero-runtime-dependency 2.5D illustrated space atlas built with TypeScript, Vite, WebGL2, and Canvas 2D fallback.

## Development Philosophy: Product First, Engineering Second

1. **Vision over prescription** — Understand the experience we want a visitor to feel as they drift through Cosmic Atlas; exercise independent judgment instead of mechanically following exhaustive checklists.
2. **Creative autonomy** — Think ambitiously, explore unconventional compositions, interactions, and transitions, and make bold decisions without waiting for approval on ordinary creative or implementation choices.
3. **Exceptional design** — Reject generic, cookie-cutter, vibe-coded space UIs. Study real astronomical art, cartography, and editorial references; build a coherent visual identity; generate original assets whenever they elevate the atlas.
4. **Experience over metrics** — Judge work by how the atlas looks, moves, and feels—not by commit counts, test counts, component counts, or documentation volume.
5. **Radical transformation** — Nothing in the current implementation is sacred. Freely rewrite, replace, simplify, or remove inadequate rendering, layout, or UI systems; preserve valuable outcomes, not legacy code.
6. **Product discovery before engineering hardening** — Build, experience, critique, and refine the actual product rapidly. During isolated creative exploration, skip exhaustive upfront planning, heavy OpenSpec ceremonies, regression campaigns, and bureaucratic documentation. Once a strong product direction is established, harden and qualify it without compromising its identity.
7. **Deep independent thinking** — Be relentlessly self-critical. Challenge your own framing, typography, motion, and visual hierarchy; never settle for technically acceptable but aesthetically mediocre results.
8. **Efficient autonomy** — Use available tools, reference libraries, image generators, skills, and subagents opportunistically. Parallelize independent work and keep durable context (`.agent/STATE.md`) lightweight to prevent context rot.
9. **Quality over quota conservation** — Do not compromise meaningful visual or experiential quality to conserve available usage.

> **Scope discipline:** Apply ambition where it elevates the product; do not unnecessarily expand the scope of routine bug fixes or maintenance patches.

## Experimental Exploration vs. Production Hardening

- **Experimental product development (isolated branches/prototypes):** Optimize for speed of visual and interactive discovery. Prototype directly, inspect the rendered result in a browser, iterate boldly, and defer full CI/OpenSpec/soak campaigns until the direction is proven.
- **Production integration & hardening (merging to `main` / release):** Before landing on `main`, restore full engineering rigor—run `npm run check`, `npm run e2e`, `npm run check:no-test-hook`, and `python tools/asset-pipeline/process_assets.py --verify-only`, and record honest verification results (never mark an environment-deferred check as `PASS`).

## Current Product Architecture

- **Entry point:** `/` boots directly into `astral-chart` (`src/main.ts` → `src/engine/preview25dApp.ts`). Deep links at `/atlas/<node-id>` and `?redirect=` SPA fallbacks live in `src/navigation/routes.ts`.
- **Rendering:** Custom 2.5D multi-layer parallax compositor (`src/engine/webgl2Compositor.ts`) with automatic and explicit (`?backend=canvas2d`) Canvas 2D fallback (`src/engine/canvas2dCompositor.ts`). Zero Three.js or runtime dependencies.
- **Universe:** 10 handcrafted cosmic scenes across 3 scales (`overview` → `region` → `destination`) validated by `src/universe/validate.ts` and `src/universe/catalog.ts`, backed by multi-tier WebP/PNG assets in `public/assets/`.
- **Shell & Accessibility:** Minimalist edge-anchored HUD (`src/ui/shell.ts`), Wayfinder (`K`), Settings popover (`src/ui/settingsSheet.ts`), spatial DOM hotspot overlay (`src/ui/a11yOverlay.ts`), `H` Hide-UI with persistent `#atlas-alerts` outside HUD chrome, and `?rm=1` / `prefers-reduced-motion` support.
- **Archival recovery:** The retired v1 relativistic black-hole simulator lives at Git tag `archive/v1-relativistic-simulator-d699e11`. Do not restart retired v1 campaigns.
- **Separate repository:** The greenfield 3D atlas lives in `quantdale/browser-blackhole`. Never commit Browser Blackhole work here.

## Essential Safeguards (Always Enforce)

### Security & DOM Hygiene
- Zero `innerHTML`, `outerHTML`, or `insertAdjacentHTML`; build DOM exclusively with `createElement`, `createElementNS`, and `textContent`.
- Never ship unconditional global test hooks: `__ATLAS_APP__` must remain gated behind `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__` and pass `npm run check:no-test-hook`.
- Never deploy publicly or commit secrets, credentials, browser profiles, or generated caches without explicit authorization.

### Rendering, Performance & UX Invariants (Production)
- Keep initial production JS bundle lean (`<= 50 KB` gzipped, zero runtime npm dependencies).
- Single active scene in GPU memory at rest (`uploadedTextureCount <= 5`, `<= 26 MB` VRAM on `balanced`), with adaptive `QualityController` hysteresis (`4 s` downgrade, `8 s` upgrade) and bounded DPR via `computeInternalRenderSize`.
- Preserve Canvas 2D fallback, WebGL2 context-loss recovery, and draw pausing when `document.hidden === true` or stationary under reduced motion.
- Cut taglines, helper text, and secondary labels—if a screen needs them to make sense, fix the layout.
- Maintain full keyboard operability (`K`, `Escape`, `H`, arrows/`+`/`-`/`0`), `>= 44 px` mobile touch targets, and honest fictional/editorial disclosures in the About card.
- TypeScript enforces `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`; production merges require `npm run format:check` and `npm run lint`.

## Git & Context Hygiene

- Check `git status` before editing; read `.agent/STATE.md` for current context and active handoffs.
- Never force-push, rewrite shared history, delete branches/tags, or discard unknown work.
- Elevate user experience (UX), developer experience (DX), and agent experience (AX) together without breaking invariants.
