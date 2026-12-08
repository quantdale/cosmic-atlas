## MODIFIED Requirements

### Requirement: Hosted CI executes the coverage it claims
Hosted GitHub Actions CI MUST execute deterministic quality gates (`openspec validate --all --strict`, `openspec validate --archived --strict`, `npm audit --audit-level=high`, format, lint, typecheck, unit tests, command-surface, status-honesty, production build, `check:no-test-hook`) and 2.5D product-entry browser smoke checks, and qualification docs MUST strictly separate automated browser testing, browser-engine emulation, actual local browser execution, and physical-device verification without ever labeling unperformed physical Apple device checks as verified.

#### Scenario: Firefox compatibility is claimed
- **GIVEN** release documentation cites Firefox, WebKit, or Apple Safari compatibility
- **WHEN** checked against CI vs. local vs. physical-device qualification evidence
- **THEN** documentation MUST distinguish hosted Chromium CI (Tier 1/2), local Playwright Firefox/WebKit runs (Tier 2/3), and physical MacBook Air M5 / iPhone 16 Pro checks (Tier 4, kept `PENDING (Owner-Assisted Physical Device Qualification)` until actual evidence is received)

#### Scenario: A hosted job cannot validate a GPU-only gate
- **GIVEN** hosted GitHub Actions runners lack dedicated GPUs and physical Apple devices
- **WHEN** `docs/CI_CD.md` and `docs/RELEASE_CERTIFICATION.md` report CI status
- **THEN** they MUST honestly state what hosted CI proves and reflect outstanding physical-device checks in the qualification status (`LOCALLY QUALIFIED / READY FOR OWNER DEVICE VERIFICATION` vs. `FULLY QUALIFIED`)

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
