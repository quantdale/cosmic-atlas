## ADDED Requirements

### Requirement: Synthetic test harness SHALL be excluded from production builds
Synthetic test graph and synthetic asset manager code (`?synthetic=1`, `createSyntheticTestGraph`, `SyntheticAssetManager`) MUST be gated behind `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__`, dead-code-eliminated from production `npm run build` output, and verified absent by `scripts/check-no-test-hook.mjs`.

#### Scenario: Production build strips synthetic harness and passes hook guard
- **GIVEN** a production build created by `npm run build` (`__ATLAS_TEST_HOOKS_OPT_IN__ === false`)
- **WHEN** `node scripts/check-no-test-hook.mjs` inspects `dist/assets/`
- **THEN** the build MUST contain zero references to `SyntheticAssetManager`, `createSyntheticTestGraph`, or the `'synthetic'` harness query mode
- **AND** `npm run build:e2e` (`VITE_ATLAS_TEST_HOOKS=1`) MUST continue to support `/?synthetic=1` for E2E specs
