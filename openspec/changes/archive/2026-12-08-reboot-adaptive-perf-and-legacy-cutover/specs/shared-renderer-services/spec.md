## REMOVED Requirements

### Requirement: Every renderer service SHALL enforce a uniform lifecycle contract
**Reason**: Legacy Three.js 3D renderer services (`VolumeService`, `ParticleService`, `StrandService`, `RibbonService`, `LensingService`) are retired; deterministic 2.5D disposal is governed by `compositor-25d-engine`.
**Migration**: Remove Three.js renderer services; retain adapted `ResourceScope` in `src/assets/resourceScope.ts`.

### Requirement: A documented temporal behaviour SHALL be implemented
**Reason**: Retired with `TemporalService`.
**Migration**: Remove `src/renderer/shared/TemporalService.ts`.

### Requirement: Presentation setters SHALL be idempotent
**Reason**: Retired with `StrandService`.
**Migration**: Remove `src/renderer/shared/StrandService.ts`.

### Requirement: Quality scaling SHALL reduce the work performed, not only the work drawn
**Reason**: Retired with 3D `ParticleService` compute throttling; 2.5D quality scaling is governed by `rendering-quality-authority`.
**Migration**: Remove `src/renderer/shared/ParticleService.ts`.

### Requirement: Reported renderer counters SHALL describe a single frame
**Reason**: Retired with Three.js `renderer.info` integration.
**Migration**: Remove `src/renderer/SharedRendererKernel.ts`.

### Requirement: A frame that presents nothing SHALL not rebuild its display graph
**Reason**: Retired with Three.js TSL `SharedPost` display graphs.
**Migration**: Remove `src/renderer/shared/SharedPost.ts`.

### Requirement: Resize SHALL be gated on device availability and SHALL surface reduction
**Reason**: Retired with `SharedRendererKernel`; 2.5D resize/context-loss handling is governed by `compositor-25d-engine`.
**Migration**: Retain `src/renderer/ResizeController.ts` and `renderSize.ts` adapted for 2.5D compositor.

### Requirement: The hot path SHALL NOT allocate diagnostic structures
**Reason**: Retired with `SharedRendererKernel` hot path.
**Migration**: Enforced in 2.5D compositor render loop tests.

### Requirement: Uniform writes SHALL be revision-checked
**Reason**: Retired with `VolumeService` uniform fan-out.
**Migration**: Remove `src/renderer/shared/VolumeService.ts`.

### Requirement: Strided storage channels SHALL be indexed by their own stride
**Reason**: Retired with 3D `ParticleService` CPU SoA advection.
**Migration**: Remove `src/renderer/shared/ParticleService.ts`.

### Requirement: Runtime data assets SHALL be cached across arrivals
**Reason**: Retired with GC1 binary loader; bounded 2.5D LRU scene caching is governed by `compositor-25d-engine`.
**Migration**: Governed by `src/assets/assetManager.ts`.
