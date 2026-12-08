## REMOVED Requirements

### Requirement: Kerr camera-side constants SHALL match the CPU reference
**Reason**: Legacy Kerr GR ray-tracing backend is retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove `src/phenomena/black-hole/kerr/`.

### Requirement: Static-observer axial angular momentum SHALL use the ADR normalisation
**Reason**: Retired with Kerr GR backend.
**Migration**: Remove `src/phenomena/black-hole/kerr/`.

### Requirement: Frequency ratio SHALL be gated by the observer-frequency convention
**Reason**: Retired with Kerr GR backend.
**Migration**: Remove `src/phenomena/black-hole/observer/`.

### Requirement: Kerr parity SHALL cover close camera radii and moving observers
**Reason**: Retired with Kerr GR backend.
**Migration**: Remove Kerr browser parity specs.

### Requirement: Kerr metric terms SHALL use a consistent spin-length convention
**Reason**: Retired with Kerr GR backend.
**Migration**: Remove `src/phenomena/black-hole/kerr/`.

### Requirement: LUT capture classification SHALL be analytic on the GPU
**Reason**: Retired with Schwarzschild LUT backend (`public/luts/`).
**Migration**: Remove `src/phenomena/black-hole/lut/` and `public/luts/`.

### Requirement: The LUT axis mapping SHALL come from the validated manifest
**Reason**: Retired with Schwarzschild LUT backend.
**Migration**: Remove `tools/generate-luts/` and `public/luts/`.

### Requirement: Reference commentary SHALL state the normative static-extraction normalisation
**Reason**: Retired with Kerr GR backend.
**Migration**: Remove `src/phenomena/black-hole/kerr/`.
