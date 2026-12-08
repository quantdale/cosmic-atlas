## ADDED Requirements

### Requirement: Hosted CI SHALL run lightweight cross-engine functional browser lanes
Hosted GitHub Actions CI SHOULD execute lightweight functional Firefox and WebKit browser lanes alongside Chromium smoke with explicit executed-test-count assertions (`scripts/check-smoke-coverage.mjs`), and MUST preserve truthful separation between hosted functional/software runs, desktop GPU performance gates, and optional unverified physical-device coverage.

#### Scenario: Cross-engine CI matrix executes Firefox and WebKit functional specs with zero silent skips
- **GIVEN** `.github/workflows/ci.yml` defines a `browser-cross-engine` matrix for `firefox` and `webkit`
- **WHEN** each matrix lane executes the functional E2E specs
- **THEN** `scripts/check-smoke-coverage.mjs` MUST verify the exact expected test count with zero skips
- **AND** `docs/CI_CD.md` and `docs/RELEASE_CERTIFICATION.md` MUST continue to distinguish hosted functional software runs from desktop GPU benchmarks and optional unverified physical-device testing
