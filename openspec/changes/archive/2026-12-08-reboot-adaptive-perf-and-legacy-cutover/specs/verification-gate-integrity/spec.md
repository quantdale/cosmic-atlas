## MODIFIED Requirements

### Requirement: Coverage SHALL be reported
`scripts/coverage-report.mjs` MUST normalize Windows and POSIX path separators before classifying modules so coverage reporting is deterministic across Windows and Linux CI runners.

#### Scenario: Coverage report is produced
- **GIVEN** `scripts/coverage-report.mjs` runs on Windows or Linux
- **WHEN** it scans `src/` modules
- **THEN** all relative paths MUST be normalized with forward slashes before prefix classification and a summary report MUST be emitted

#### Scenario: Coverage is not used as a gate
- **GIVEN** the coverage report executes in CI
- **WHEN** the summary prints
- **THEN** it MUST remain informational (report-only) without brittle percentage thresholds

#### Scenario: A new untested module is visible
- **GIVEN** a newly added `src/` module with zero unit-test imports
- **WHEN** `scripts/coverage-report.mjs` runs
- **THEN** that module MUST appear in the report output

## REMOVED Requirements

### Requirement: Capability failure modes SHALL be covered as data
**Reason**: Legacy 6-mode WebGPU/compute/float-RT capability decision table is retired with Three.js WebGPU.
**Migration**: Replaced by WebGL2-to-Canvas2D fallback and asset-failure recovery tests in `compositor-25d-engine`.

### Requirement: A status-filtered classification check SHALL count the subjects it compared
**Reason**: Relativistic Schwarzschild/Kerr ray-status classification checks are retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove legacy ray-parity tests during Change 5 cutover.
