# Proposal — Remediate Post-Merge Independent Review Findings

## Why

An independent post-merge review of PR #10 (`d65a5bc`) identified five bounded engineering, visual-correctness, verification-integrity, and documentation gaps:

1. **Fatal startup error visibility:** `src/main.ts` appends an unstyled `<p class="noscript-warning">` to `document.body` on startup rejection, which paints behind the fixed opaque `#app` root (`#05060c`) and offers no keyboard-focusable recovery action.
2. **Multilayer scene-level crossfade:** Both `WebGL2Compositor` and `Canvas2DFallbackCompositor` currently multiply every incoming layer's alpha by transition weight `t`, causing `(1 - t)^2` opacity dips on stacked opaque layers, background bleed-through between layers, and nonlinear `screen`/`additive` accumulation during transitions.
3. **Production bundle synthetic harness isolation:** `createSyntheticTestGraph` and `SyntheticAssetManager` (`?synthetic=1`) in `src/engine/preview25dApp.ts` are not gated behind `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__`, shipping test-only harness code into production `dist/`.
4. **Cross-engine WebKit focus restoration & CI lanes:** Clicking a checkbox in WebKit blurs focus to `document.body`, preventing `Escape` in `SettingsSheet` from restoring focus to the Settings trigger; hosted CI currently runs only Chromium smoke without lightweight Firefox/WebKit functional lanes.
5. **Provenance & PR #10 review register clarity:** `docs/RELEASE_CERTIFICATION.md` conflated offline Pillow post-processing with original artwork generation and lacked a complete 11-finding PR #10 Codex disposition register.

## What Changes

- Add an accessible, topmost fatal startup error overlay (`renderFatalStartupError`) in `src/main.ts` with defensive inline positioning, `src/ui/shell.css` styling, `index.html` `<noscript>` styling, and `>= 44 px` reload recovery.
- Upgrade `WebGL2Compositor` (lazy transient single scratch FBO) and `Canvas2DFallbackCompositor` (lazy transient single scratch canvas) to compose incoming multilayer stacks at full alpha before blending over the outgoing scene at transition weight `t`, releasing the scratch target immediately on idle/context-loss/dispose.
- Move `createSyntheticTestGraph` and `SyntheticAssetManager` into `src/engine/syntheticHarness.ts`, gate via `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__` with dynamic import for Rollup DCE, and extend `scripts/check-no-test-hook.mjs` + unit tests to forbid synthetic harness symbols in production bundles.
- Fix WebKit focus restoration in `src/ui/settingsSheet.ts`, add browser regression coverage (`tests/browser/startup-and-crossfade.spec.ts`) and unit tests (`tests/unit/fatalStartup.test.ts`, expanded `tests/unit/compositor25d.test.ts` and `tests/unit/checkNoTestHook.test.ts`), refine WebKit software-compositing telemetry in `tests/browser/vertical-slice-gate.spec.ts`, and add parallel Firefox/WebKit functional matrix lanes in `.github/workflows/ci.yml`.
- Reconcile asset provenance, add the full 11-finding PR #10 Codex disposition register in `docs/RELEASE_CERTIFICATION.md`, and update `docs/CI_CD.md` and `.agent/STATE.md`.

## Impact

- Affected specs: `atlas-error-reporting`, `compositor-25d-engine`, `verification-gate-integrity`, `ci-release-readiness`.
- Zero new runtime dependencies (`"dependencies": {}`), single-chunk production JS bundle remains well below `<= 50 KB` gzipped, and at-rest compositor texture/VRAM budgets remain unchanged.
