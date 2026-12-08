## MODIFIED Requirements

### Requirement: Unchanged visual state SHALL NOT require continuous rendering
When reduced motion is active and no camera motion or transition is in progress, the 2.5D compositor MUST render on-demand only (`0` idle draw calls) rather than spinning an unconstrained animation loop.

#### Scenario: paused stationary black hole
- **GIVEN** reduced motion is enabled on `eventide-maw` (or any settled 2.5D scene) and no camera motion or transition is active
- **WHEN** `2 s` elapse without user input or resize
- **THEN** the compositor MUST perform zero redundant draw calls until the next input, resize, or navigation event

### Requirement: Hidden document state SHALL NOT poison performance adaptation
When `document.hidden` becomes `true`, the 2.5D compositor MUST stop its `requestAnimationFrame` loop (`0` frames rendered) and MUST pause `QualityController` sampling so background throttling never triggers false quality downgrades.

#### Scenario: tab hidden and resumed
- **GIVEN** Cosmic Atlas is running at `balanced` tier in `auto` mode
- **WHEN** `document.hidden` transitions to `true` and later returns to `false`
- **THEN** zero frames MUST be drawn while hidden and the quality tier MUST NOT falsely downgrade on resume

### Requirement: Resource residency SHALL remain bounded under lazy loading
The `AssetManager` and `ResourceManager` MUST lazy-load scene assets per destination, bound cached scenes by explicit byte budget, and return live GPU texture counts to the single-scene baseline after repeated navigation.

#### Scenario: repeated backend and destination switching
- **GIVEN** a visitor traverses 25 consecutive scene hops across the 10-scene universe (including fallback or quality changes)
- **WHEN** the soak completes and transitions settle
- **THEN** live `ResourceScope` texture count MUST match the active scene's layer count and JS heap delta MUST remain within `±15%`

## REMOVED Requirements

### Requirement: Guaranteed transition occlusion SHALL suppress hidden destination draws
**Reason**: Legacy 3D hyperspace pass occlusion is retired with the Three.js simulator.
**Migration**: Replaced by 2.5D bounded crossfade transitions in `compositor-25d-engine`.

### Requirement: Destination shader compilation MAY be prewarmed without changing presentation
**Reason**: Heavy TSL/WebGPU per-destination shader compilation no longer exists in the 2.5D compositor.
**Migration**: Replaced by off-main-thread `createImageBitmap` asset pre-decoding.

### Requirement: Black-hole destination SHALL create only the required strong-field pass on first arrival
**Reason**: Relativistic black-hole ray-tracing passes are retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove `src/phenomena/black-hole/`.

### Requirement: Runtime volume quality SHALL reduce actual marching work
**Reason**: 3D `VolumeService` raymarching is retired under Owner Charter Decision 8.
**Migration**: Remove `src/renderer/shared/VolumeService.ts`.

### Requirement: Invisible or zero-contribution volume SHALL perform no march
**Reason**: 3D `VolumeService` raymarching is retired under Owner Charter Decision 8.
**Migration**: Remove `src/renderer/shared/VolumeService.ts`.

### Requirement: Static particle systems SHALL not simulate per frame
**Reason**: 3D Three.js `ParticleService` compute/CPU advection is retired.
**Migration**: Replaced by lightweight 2.5D seeded dust pass scaled by quality tier.

### Requirement: Zero active particle population SHALL not dispatch simulation
**Reason**: 3D Three.js `ParticleService` compute dispatch is retired.
**Migration**: Remove `src/renderer/shared/ParticleService.ts`.

### Requirement: Dynamic buffer uploads SHALL be revision-driven
**Reason**: 3D `BufferAttribute` upload paths are retired with Three.js.
**Migration**: Remove Three.js renderer services.

### Requirement: Heavy destination implementation modules SHALL be route-lazy
**Reason**: Heavy per-destination 3D simulation modules are replaced by lightweight declarative scene manifests and lazy-loaded WebP assets.
**Migration**: Scene assets lazy-load on demand via `AssetManager`.

### Requirement: One global WorkBudget SHALL govern adaptive work
**Reason**: Legacy 3D raymarch/supersample `WorkBudget` is replaced by the 3-tier `QualityController`.
**Migration**: Remove `src/atlas/visualWorkBudget.ts`.

### Requirement: Kerr speedup SHALL preserve scientific outcomes
**Reason**: Kerr GR ray tracing is retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove `src/phenomena/black-hole/kerr/`.

### Requirement: Performance telemetry SHALL distinguish CPU and GPU time
**Reason**: WebGPU timestamp query infrastructure is retired; 2.5D telemetry honestly reports CPU/rAF frame timing and decoded RGBA VRAM estimates.
**Migration**: Report measured rAF/CPU percentiles and explicitly label VRAM estimates.

### Requirement: WebGL2 fallback SHALL remain functional
**Reason**: WebGL2 is now the primary 2.5D backend with Canvas 2D as the automatic fallback (`compositor-25d-engine`).
**Migration**: Governed by `compositor-25d-engine`.

### Requirement: Visual preservation SHALL be a blocking gate
**Reason**: Legacy 3D scientific/cinematic golden PNG preservation is retired with the simulator.
**Migration**: Replaced by `cosmic-atlas-asset-pipeline` and `cosmic-atlas-visual-craft` art QA gates.
