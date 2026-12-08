# Proposal — Minimalist Canvas-First Shell & Full Accessibility

> **implementation status: COMPLETE**
> Gate A approved (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`). All 9 tasks implemented by isolated `cosmic-implementer`, independently audited by fresh `cosmic-verifier` (PASS WITH MINOR FINDINGS, 0 P0/P1), and verified on branch `reboot/cosmic-atlas-25d`.

## Why

The legacy Orbital Playground UI ships a pinned `73 px` topbar and `307 px` left scientific inspector (`src/app/atlasApp.ts`, 1,815 LOC) designed to preserve 3D `972×727` golden boxes, alongside two confirmed accessibility bugs (F-04: `?rm=1` never disables CSS animations, and `focusIdentityOf` misses `<label for>` sibling associations) and unconditional production test hooks (F-02). Owner Decision 7 requires a minimalist, canvas-first immersive interface with quiet contextual controls, interface-free viewing with discoverable recovery, optional concise descriptions, and complete keyboard/touch/screen-reader accessibility.

## What Changes

- Build the minimalist full-bleed canvas shell under `src/ui/`:
  - Floating top-left breadcrumb & single-click `Up`/`Overview` pill.
  - Floating top-right compact controls: **Wayfinder** (`K` or `/`, native `<dialog>` adapted from `destinationGallery.ts`), **Settings** popover (`Auto`/`Economy`/`Balanced`/`High`, Reduced Motion, Ambient Drift, optional `localStorage` persistence with private-mode try/catch), and **Hide UI** (`H`) with a discoverable corner reveal trigger and `H`/`Escape` recovery.
  - Contextual bottom-center destination caption & optional expandable *About* disclosure card (collapsing cleanly on mobile `390×844` as a compact bottom sheet).
  - Semantic HTML spatial hotspot overlay (`src/ui/a11yOverlay.ts`) synchronized with `Camera25D.worldToScreen` so every canvas destination hotspot is keyboard-focusable, screen-reader-labeled, and activatable without pointer input.
- Fix baseline findings F-02, F-04, and F-07: remove all unconditional production hooks (`__BLACKHOLE_APP__`, `__BLACKHOLE_TEST__`), drive `data-reduced-motion="true"` on `#app` for both OS and manual/`?rm=1` reduced motion, fix focus preservation without rebuilding active controls, and mount error/loading/context-loss alerts (`role="alert"`) outside collapsible/hidden HUD subtrees.

## Non-Goals

- No persistent sidebars, telemetry dashboards, discovery counters, achievements, user accounts, or mandatory tutorials.
- Does not remove legacy `src/app/atlasApp.ts` until Change 5 cutover.

## Dependencies & Risks

- **Depends on:** `reboot-foundation-and-compositor` and `reboot-art-pipeline-and-vertical-slice` (Vertical Slice Gate).
- **Risks:** Pointer/touch gesture conflicts between canvas pan/pinch and floating UI controls, or Hide-UI trapping keyboard/touch users; mitigated by `pointer-events` isolation, `44 px` touch targets, `axe-core` audits, and Playwright keyboard/touch E2E tests.
