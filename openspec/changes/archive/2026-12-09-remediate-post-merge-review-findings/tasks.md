# Tasks — Remediate Post-Merge Independent Review Findings

> **implementation status: COMPLETE**

## 1. Fatal Startup Error & Crossfade Correctness

- [x] 1.1 Export accessible topmost `renderFatalStartupError` in `src/main.ts`, add `.atlas-fatal-*` styles in `src/ui/shell.css`, style `.noscript-warning` in `index.html`, and add unit tests in `tests/unit/fatalStartup.test.ts`.
- [x] 1.2 Implement lazy single-scratch-target scene-level multilayer crossfade in `src/engine/webgl2Compositor.ts` (FBO with `colorMask` + `uFlipY` + immediate idle/loss/dispose release) and `src/engine/canvas2dCompositor.ts` (scratch `<canvas>` + immediate idle/dispose release), updating `tests/unit/compositor25d.test.ts`.

## 2. Production Harness Isolation & Cross-Engine Compatibility

- [x] 2.1 Move `createSyntheticTestGraph` and `SyntheticAssetManager` into `src/engine/syntheticHarness.ts`, gate behind `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__` with dynamic import, and extend `scripts/check-no-test-hook.mjs` + `tests/unit/checkNoTestHook.test.ts`.
- [x] 2.2 Fix WebKit focus restoration in `src/ui/settingsSheet.ts`, refine `tests/browser/minimalist-shell-a11y.spec.ts` and `tests/browser/vertical-slice-gate.spec.ts`, add `tests/browser/startup-and-crossfade.spec.ts`, and add Firefox/WebKit functional CI lanes in `.github/workflows/ci.yml`.

## 3. Documentation Reconciliation & Final Verification

- [x] 3.1 Reconcile asset provenance and add the complete 11-finding PR #10 Codex disposition register in `docs/RELEASE_CERTIFICATION.md`, and update `docs/CI_CD.md` and `.agent/STATE.md`.
- [x] 3.2 Run full local verification (`npm run check`, `npm audit --audit-level=high`, `openspec validate`, `process_assets.py --verify-only`, Playwright `default`/`firefox`/`webkit`) and archive this OpenSpec change natively.
