## REMOVED Requirements

### Requirement: Scientific state SHALL remain authoritative
**Reason**: Retired under Owner Charter Decisions 2 & 3 (product reboot from astrophysical simulator to stylized 2.5D Cosmic Atlas).
**Migration**: Superseded by `cosmic-atlas-universe-graph` and `cosmic-atlas-visual-craft`.

### Requirement: Added visual detail SHALL declare its fidelity class
**Reason**: Retired v1 scientific fidelity-class contract.
**Migration**: Replaced by explicit fictional-vs-real disclosure in `cosmic-atlas-visual-craft`.

### Requirement: HDR-producing stages SHALL preserve required dynamic range
**Reason**: Retired v1 3D HDR post-processing pipeline.
**Migration**: Remove `src/renderer/shared/SharedPost.ts`.

### Requirement: Cinematic mode SHALL use an explicit image-formation pipeline
**Reason**: Retired v1 Scientific vs. Cinematic mode split.
**Migration**: Remove legacy experience-mode switch.

### Requirement: Selective highlight effects SHALL not contaminate unrelated geometry
**Reason**: Retired v1 Three.js selective bloom pass.
**Migration**: Remove Three.js renderer services.

### Requirement: Temporal reconstruction SHALL be deterministic and reject stale history
**Reason**: Retired v1 3D temporal reprojection pass (`TemporalService`).
**Migration**: Remove `src/renderer/shared/TemporalService.ts`.

### Requirement: Volumetric jitter SHALL NOT ship as visible animated grain
**Reason**: Retired v1 3D volumetric raymarcher (`VolumeService`).
**Migration**: Remove `src/renderer/shared/VolumeService.ts`.

### Requirement: Volumetrics V2 SHALL support bounded quality scaling
**Reason**: Retired v1 3D volumetric raymarcher.
**Migration**: Remove `src/renderer/shared/VolumeService.ts`.

### Requirement: Volumetric composition SHALL account for scene depth where required
**Reason**: Retired v1 3D volumetric depth composition.
**Migration**: Remove `src/renderer/shared/VolumeService.ts`.

### Requirement: Particle presentation SHALL support non-generic profiles
**Reason**: Retired v1 3D `ParticleService`.
**Migration**: Replaced by lightweight 2.5D foreground dust pass in `compositor-25d-engine`.

### Requirement: Unresolved emitter size semantics SHALL remain explicit
**Reason**: Retired v1 3D emitter sizing contract.
**Migration**: Remove `src/renderer/shared/ParticleService.ts`.

### Requirement: TDE high-quality streams SHALL not be limited to flat ribbons
**Reason**: Retired v1 Tidal Disruption Event 3D phenomenon module.
**Migration**: Remove `src/phenomena/tidal-disruption/`.

### Requirement: Celestial environment SHALL provide sufficient structured light for lensing
**Reason**: Retired v1 relativistic background lensing environment.
**Migration**: Replaced by handcrafted 2.5D layers in `cosmic-atlas-asset-pipeline`.

### Requirement: Galaxy Collision SHALL preserve its data-driven backbone
**Reason**: Retired v1 CA9 Toomre & Toomre 1972 simulator module.
**Migration**: Remove `src/phenomena/galaxy-collision/`.

### Requirement: Vacuum black-hole scenes SHALL not gain fake luminous matter
**Reason**: Retired v1 relativistic vacuum black-hole scientific constraint.
**Migration**: Replaced by stylized `eventide-maw` in `cosmic-atlas-launch-roster`.

### Requirement: Black-Hole Merger high-quality inspiral SHALL move beyond marker-first representation
**Reason**: Retired v1 Black-Hole Merger phenomenon module.
**Migration**: Remove `src/phenomena/black-hole-merger/`.

### Requirement: Strong-field supersampling SHALL target unstable image regions
**Reason**: Retired v1 strong-field GR ray-tracing supersampler.
**Migration**: Remove `src/phenomena/black-hole/`.

### Requirement: Experience modes SHALL preserve a clear scientific/cinematic boundary
**Reason**: Retired v1 Scientific vs. Cinematic mode split.
**Migration**: Single artistic 2.5D experience mode.

### Requirement: Global governor SHALL remain the single adaptive authority
**Reason**: Superseded by 3-tier `QualityController` in `rendering-quality-authority`.
**Migration**: Replace `src/atlas/governor.ts` with `src/engine/qualityController.ts`.

### Requirement: Interaction SHALL be allowed to trade temporary quality for responsiveness
**Reason**: Retired v1 3D raymarch resolution drop during orbit drag.
**Migration**: 2.5D compositor maintains 60 FPS during pan/zoom without resolution flicker.

### Requirement: Scientific and Cinematic visual gates SHALL be separate
**Reason**: Retired v1 dual scientific/cinematic golden PNG suites.
**Migration**: Replaced by two-stage 2.5D visual QA in `cosmic-atlas-asset-pipeline`.

### Requirement: Temporal stability SHALL be a blocking visual metric
**Reason**: Retired v1 temporal reprojection ghosting metric.
**Migration**: Remove temporal stability browser specs.

### Requirement: Human visual review SHALL be mandatory for major milestones
**Reason**: Carried forward in `cosmic-atlas-asset-pipeline` and Domain 2 qualification.
**Migration**: Governed by `cosmic-atlas-asset-pipeline`.

### Requirement: Visual changes SHALL carry performance evidence
**Reason**: Carried forward in `docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md` Domain 4.
**Migration**: Governed by 2.5D tier wire/VRAM and frame-pacing budgets.

### Requirement: New temporal and auxiliary resources SHALL remain bounded
**Reason**: Retired v1 3D temporal/HDR targets; bounded 2.5D texture residency is governed by `compositor-25d-engine`.
**Migration**: Governed by `compositor-25d-engine`.

### Requirement: WebGL2 fallback SHALL remain explicit
**Reason**: WebGL2 is now primary with Canvas 2D fallback (`compositor-25d-engine`).
**Migration**: Governed by `compositor-25d-engine`.

### Requirement: Visual regression thresholds SHALL match scene content
**Reason**: Retired v1 3D scientific/cinematic PNG golden harness.
**Migration**: Remove legacy `tests/browser/goldens/` and `cinematic-goldens/`.

### Requirement: Showcase quality SHALL have a finite definition of done
**Reason**: Superseded by the 8-domain reboot qualification matrix (`reboot-release-qualification-and-delivery`).
**Migration**: Governed by `docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md`.
