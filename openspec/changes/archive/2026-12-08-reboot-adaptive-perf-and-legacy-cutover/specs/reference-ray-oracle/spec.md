## REMOVED Requirements

### Requirement: An exported reference trace SHALL NOT claim a disk hit it does not compute
**Reason**: Legacy binary64 Schwarzschild CPU ray-tracing oracle (`src/phenomena/black-hole/cpuReference.ts`) is retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove `src/phenomena/black-hole/cpuReference.ts` and `src/physics/`.
