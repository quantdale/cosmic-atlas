## REMOVED Requirements

### Requirement: A shared shader module SHALL NOT import legacy application state
**Reason**: Both `src/shaders/` (Three.js/TSL shaders) and legacy M0 `src/app/state.ts` are retired under Owner Charter Decision 2.
**Migration**: Remove `src/shaders/`, `src/app/state.ts`, and `scripts/check-shared-shader-boundary.mjs`.
