## REMOVED Requirements

### Requirement: Direct Schwarzschild material-surface ray tracing
**Reason**: Legacy Neutron Star GR surface-lensing simulator is retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove `src/phenomena/neutron-star/`.

### Requirement: Refined surface hit geometry
**Reason**: Retired with Neutron Star simulator.
**Migration**: Remove `src/phenomena/neutron-star/`.

### Requirement: Surface emission uses the geodesic hit coordinate
**Reason**: Retired with Neutron Star simulator.
**Migration**: Remove `src/phenomena/neutron-star/`.

### Requirement: Static gravitational redshift remains direct and explicit
**Reason**: Retired with Neutron Star simulator.
**Migration**: Remove `src/phenomena/neutron-star/`.

### Requirement: Apparent-radius reference validation
**Reason**: Retired with Neutron Star simulator.
**Migration**: Remove Neutron Star unit/browser parity tests.

### Requirement: CPU/GPU surface-ray parity
**Reason**: Retired with Neutron Star simulator.
**Migration**: Remove `src/phenomena/neutron-star/surfaceRayReference.ts`.

### Requirement: Existing black-hole ray contracts remain stable
**Reason**: Retired with Schwarzschild/Kerr ray-tracing simulator.
**Migration**: Remove `src/phenomena/black-hole/`.

### Requirement: Neutron-star-specific regression coverage
**Reason**: Retired with Neutron Star simulator.
**Migration**: Remove `tests/browser/neutron-star.spec.ts`.

### Requirement: Visual baselines change only after physics validation
**Reason**: Retired with 3D scientific golden PNGs.
**Migration**: Replaced by 2.5D visual QA in `cosmic-atlas-asset-pipeline`.

### Requirement: Performance evidence is destination-specific and truthful
**Reason**: Superseded by 2.5D tier performance budgets in `docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md`.
**Migration**: Remove `scripts/bench-neutron-star.mjs`.

### Requirement: Neutron Star production fidelity claim
**Reason**: Retired with Neutron Star simulator.
**Migration**: Replaced by stylized `echo-pulsar` with honest fictional-vs-real disclosure.
