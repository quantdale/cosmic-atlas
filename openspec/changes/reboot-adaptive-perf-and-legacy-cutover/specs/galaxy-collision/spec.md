## REMOVED Requirements

### Requirement: Production parameters are source-locked before use
**Reason**: Legacy CA9 Toomre & Toomre 1972 Galaxy Collision simulator is retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove `src/phenomena/galaxy-collision/`, `public/data/galaxy-collision/`, and `tools/cosmic-data/`.

### Requirement: Source documents are not redistributed without rights
**Reason**: Retired with CA9 Galaxy Collision offline pipeline.
**Migration**: Asset provenance and rights for 2.5D artwork are governed by `cosmic-atlas-asset-pipeline`.

### Requirement: Exercise parameters cannot satisfy production configuration
**Reason**: Retired with CA9 Galaxy Collision offline pipeline.
**Migration**: Remove `tools/cosmic-data/`.

### Requirement: Offline generation is deterministic and reproducible
**Reason**: Retired with CA9 Galaxy Collision offline pipeline.
**Migration**: Deterministic 2.5D asset processing is governed by `cosmic-atlas-asset-pipeline`.

### Requirement: Runtime artifact is versioned, checksummed and bounds-safe
**Reason**: Retired `public/data/galaxy-collision/gc1.bin` (4.63 MB).
**Migration**: Replaced by checksummed `public/assets/manifest.json`.

### Requirement: Scientific runtime motion comes from reduced source data
**Reason**: Retired with CA9 Galaxy Collision simulator.
**Migration**: Remove `src/phenomena/galaxy-collision/`.

### Requirement: Data-driven and cinematic layers are distinguishable
**Reason**: Retired with CA9 Galaxy Collision simulator.
**Migration**: Remove `src/phenomena/galaxy-collision/`.

### Requirement: Galaxy Collision follows Atlas lifecycle/resource contracts
**Reason**: Retired with CA9 Galaxy Collision simulator.
**Migration**: 2.5D scene disposal is governed by `compositor-25d-engine`.

### Requirement: Production route is gated by scientific/release evidence
**Reason**: Retired with CA9 Galaxy Collision simulator.
**Migration**: Remove `/atlas/galaxy-collision` legacy route.

### Requirement: Performance optimization preserves trajectory correctness
**Reason**: Retired with CA9 Galaxy Collision simulator.
**Migration**: Remove `src/phenomena/galaxy-collision/`.

### Requirement: CA9 documentation states the reduced-model limitation
**Reason**: Retired with CA9 Galaxy Collision simulator.
**Migration**: Historical CA9 docs remain archived for history only.
