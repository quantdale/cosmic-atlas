## MODIFIED Requirements

### Requirement: The unsupported-backend state SHALL carry remediation copy
When both WebGL2 and Canvas 2D contexts fail to initialize, or when critical scene assets fail to fetch or decode, the application MUST surface clear, non-technical remediation copy with explicit Retry and Return-to-Overview actions rather than WebGPU/Three.js-specific error messages or a blank canvas.

#### Scenario: Unsupported backend on the product route
- **GIVEN** a browser environment where both WebGL2 and Canvas 2D contexts fail to initialize
- **WHEN** the user opens the Cosmic Atlas product route
- **THEN** the error surface MUST display actionable browser-compatibility remediation copy rather than a blank canvas

#### Scenario: Guidance matches the legacy route's standard
- **GIVEN** a destination's critical artwork fails to load or decode on the product route
- **WHEN** the transition fails
- **THEN** the error surface MUST announce the failure via `role="alert"` with clear remediation guidance, Retry, and Return-to-Overview controls
