# ci-release-readiness Specification

## Purpose
TBD - created by archiving change final-production-readiness. Update Purpose after archive.

## Requirements

### Requirement: Hosted CI executes the coverage it claims
Hosted GitHub Actions CI MUST execute deterministic quality gates (`openspec validate --all --strict`, `openspec validate --archived --strict`, `npm audit --audit-level=high`, format, lint, typecheck, unit tests, command-surface, status-honesty, production build, `check:no-test-hook`) and 2.5D product-entry browser smoke checks. Release qualification is platform-agnostic and browser-capability-based (not gated on mandatory physical hardware models), and qualification docs MUST strictly distinguish automated browser tests, browser-engine runs (never claiming Playwright WebKit proves complete physical Safari compatibility), viewport/touch emulation, actual local browser execution, and optional unverified physical-device testing without ever claiming unperformed physical-device checks were executed.

#### Scenario: Firefox compatibility is claimed
- **GIVEN** release documentation cites Chromium/Edge, Firefox, Playwright WebKit, or Safari compatibility
- **WHEN** checked against CI vs. local vs. optional physical-device qualification evidence
- **THEN** documentation MUST distinguish hosted Chromium CI (Tier 1/2), local Playwright Firefox/WebKit runs (Tier 2/3, explicitly noting Playwright WebKit does NOT prove complete physical Safari compatibility), viewport/touch emulation (Tier 2), and optional unverified physical-device testing (never claimed as executed)

#### Scenario: A hosted job cannot validate a GPU-only gate
- **GIVEN** hosted GitHub Actions runners lack dedicated GPUs and physical consumer devices
- **WHEN** `docs/CI_CD.md` and `docs/RELEASE_CERTIFICATION.md` report CI and qualification status
- **THEN** they MUST honestly state what hosted CI proves, distinguish browser-capability qualification (`QUALIFIED (Platform-Agnostic Browser Capability Basis)`) from unperformed physical-device testing, and disclose physical-device testing as optional, unverified supplementary coverage

### Requirement: The hosted browser gate is stable under software rendering
The hosted Playwright smoke suite MUST boot Cosmic Atlas cleanly under headless Chromium software WebGL2 or Canvas 2D fallback within bounded timeouts without relying on hardware WebGPU.

#### Scenario: A scene is too heavy to render stably on a hosted runner
- **GIVEN** the 2.5D Cosmic Atlas bundle runs on a GPU-less runner under software WebGL2 or Canvas 2D fallback
- **WHEN** the hosted browser smoke spec executes
- **THEN** it MUST complete reliably within bounded CI timeouts (`<= 60 s` per test) with zero legacy heavy-shader timeouts

#### Scenario: A green run is claimed stable
- **GIVEN** the hosted `browser-smoke` job passes
- **WHEN** `scripts/check-smoke-coverage.mjs` inspects the JSON report
- **THEN** all expected smoke tests MUST have executed with zero silent skips

### Requirement: Documented commands succeed on a clean cross-platform checkout

The documented aggregate gate (`npm run check`) SHALL pass on a fresh checkout on Linux, Windows and macOS without manual line-ending fixes.

#### Scenario: Windows contributor runs the documented gate

- **GIVEN** a fresh clone on Windows with `core.autocrlf=true`
- **WHEN** the contributor runs `npm run check`
- **THEN** `format:check` SHALL pass because text files are checked out as LF via `.gitattributes`
- **AND** content-addressed binary artifacts SHALL NOT be line-ending normalized.

### Requirement: Release state agrees with CI state

Control-plane documentation SHALL NOT declare a campaign complete or the project release-ready while hosted CI on the release branch is red.

#### Scenario: Docs claim completion

- **GIVEN** user-facing/agent docs state the project is production-ready
- **WHEN** hosted CI on `main` is inspected
- **THEN** CI SHALL be green
- **AND** a certification report SHALL cite the specific green runs, defect counts (P0=0, P1=0) and any environment-deferred gates.

### Requirement: Hosted CI SHALL boot the product entry
Hosted CI MUST boot the bare root `/` into the 2.5D Cosmic Atlas overview (`astral-chart`) rather than a legacy diagnostic harness or `/atlas/black-hole`.

#### Scenario: Hosted job runs only the legacy smoke
- **GIVEN** a pull request modifying `.github/workflows/ci.yml`
- **WHEN** CI executes `browser-smoke`
- **THEN** it MUST execute the 2.5D Cosmic Atlas product-entry smoke against bare `/` and MUST NOT rely solely on a retired `?legacy=1` harness

#### Scenario: Product entry mounts the atlas shell
- **GIVEN** a fresh browser session visiting `/`
- **WHEN** the application boots
- **THEN** the user MUST arrive on `astral-chart` with the minimalist canvas-first shell and interactive controls

#### Scenario: Legacy opt-in remains available
- **GIVEN** the v1 relativistic simulator is retired in Change 5 and preserved via Git tag `archive/v1-relativistic-simulator-d699e11`
- **WHEN** a visitor visits `/?legacy=1` after cutover
- **THEN** the application MUST gracefully ignore the retired query parameter and boot cleanly into `astral-chart` without crashing

### Requirement: The hosted quality job SHALL run specification validation

The hosted quality job SHALL run strict validation of every active change and every archived change. A failure SHALL fail the job. The job SHALL NOT treat a missing validator invocation as a pass.

#### Scenario: Archived validation fails

- **WHEN** strict archived validation reports a failure
- **THEN** the hosted quality job fails
- **AND** the failure is visible in the job log

#### Scenario: Active and archived validation pass

- **WHEN** strict validation of active changes and of archived changes both pass
- **THEN** the specification step of the quality job passes

#### Scenario: The validator is not invoked

- **WHEN** the quality job completes without running specification validation
- **THEN** the job does not satisfy this requirement

### Requirement: Hosted CI SHALL run lightweight cross-engine functional browser lanes
Hosted GitHub Actions CI SHOULD execute lightweight functional Firefox and WebKit browser lanes alongside Chromium smoke with explicit executed-test-count assertions (`scripts/check-smoke-coverage.mjs`), and MUST preserve truthful separation between hosted functional/software runs, desktop GPU performance gates, and optional unverified physical-device coverage.

#### Scenario: Cross-engine CI matrix executes Firefox and WebKit functional specs with zero silent skips
- **GIVEN** `.github/workflows/ci.yml` defines a `browser-cross-engine` matrix for `firefox` and `webkit`
- **WHEN** each matrix lane executes the functional E2E specs
- **THEN** `scripts/check-smoke-coverage.mjs` MUST verify the exact expected test count with zero skips
- **AND** `docs/CI_CD.md` and `docs/RELEASE_CERTIFICATION.md` MUST continue to distinguish hosted functional software runs from desktop GPU benchmarks and optional unverified physical-device testing
