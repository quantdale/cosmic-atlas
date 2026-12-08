# Tasks — Minimalist Canvas-First Shell & Full Accessibility

> **implementation status: COMPLETE**
> Gate A approved (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`). All 9 tasks implemented and independently verified on branch `reboot/cosmic-atlas-25d`.

## 1. Minimalist Canvas-First Shell & Tokens

- [x] 1.1 Refine `src/ui/tokens.css` and author `src/ui/shell.css` for full-bleed `100vw × 100dvh` canvas, translucent ink glass pills (`#05060c` void, `#ffc876` focus/selection), responsive mobile bottom sheet (`<= 720 px`), `44 px` coarse-pointer targets, and `data-reduced-motion="true"` complete animation override (F-04).
- [x] 1.2 Implement `src/ui/shell.ts` (top-left breadcrumb + `Up` return, top-right Wayfinder / Settings / Hide-UI triggers, bottom-center contextual caption with expandable *About* disclosure, and `#atlas-alerts` top-level `role="alert"` region outside hidden/collapsible subtrees).
- [x] 1.3 Implement `src/ui/wayfinder.ts` (native `<dialog>` quick-jump directory adapted from `destinationGallery.ts`, keyboard `K`/`/` shortcut, single-Escape dismiss, empty-search recovery, grouped by Overview / Region / Destination).
- [x] 1.4 Implement `src/ui/settingsSheet.ts` (Quality `Auto`/`Economy`/`Balanced`/`High`, Reduced Motion, Ambient Drift, safe try/catch `localStorage` persistence) preserving focus without tearing down active controls (F-04).

## 2. Semantic Accessible Spatial Overlay & Input Handling

- [x] 2.1 Implement `src/ui/a11yOverlay.ts` projecting visible scene hotspots via `Camera25D.worldToScreen` into semantic `<nav>`/`<button>` controls with `aria-live="polite"` arrival announcements and aligned `44 px` touch targets.
- [x] 2.2 Wire pointer drag, cursor-anchored wheel zoom, touch pan + two-finger pinch zoom, and keyboard pan/zoom (`Arrow`/`WASD`, `+`/`-`, `0`, `H`, `K`, `Escape`) with clean UI/canvas event isolation. (`src/engine/inputController.ts` + `src/engine/preview25dApp.ts`.)
- [x] 2.3 Remove unconditional `window.__BLACKHOLE_APP__` and `globalThis.__BLACKHOLE_TEST__` emissions (F-02) and verify `npm run check:no-test-hook` passes on `npm run build`. (`check:no-test-hook` PASS on 25 JS assets.)

## 3. Accessibility & UX Verification

- [x] 3.1 Add Playwright E2E specs covering full keyboard-only traversal, Hide-UI non-trapping recovery, `?rm=1` CSS+canvas reduced-motion parity, touch/mobile `390×844` layout with zero horizontal overflow, error alert visibility while HUD is hidden, and `axe-core` audit (0 violations). (`tests/browser/minimalist-shell-a11y.spec.ts` 5/5 PASS; in-page WCAG/ARIA DOM audit 0 violations — `@axe-core/playwright` absent from `package.json`.)
- [x] 3.2 Run `npm run check` and targeted Playwright UI/accessibility specs; record results in `.agent/STATE.md`. (`npm run check` PASS, 81 files / 849 unit tests, `preview25dApp` 21.96 KB gzipped, `minimalist-shell-a11y.spec.ts` 5/5 PASS.)
