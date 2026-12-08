# cosmic-atlas-asset-pipeline Specification

## Purpose
TBD - created by archiving change reboot-art-pipeline-and-vertical-slice. Update Purpose after archive.

## Requirements

### Requirement: Asset pipeline SHALL emit a verified, provenance-tracked manifest with durable masters and tier variants
The offline asset pipeline (`tools/asset-pipeline/process_assets.py`) MUST commit durable archival WebP masters under `assets/masters/` (outside `public/`), generate `economy`, `balanced`, and `high` WebP runtime variants under `public/assets/scenes/`, record prompts, provider, model identifier (when reported, else explicit `"unspecified-by-harness"`), rights, processing command, dimensions, exact wire bytes, decoded RGBA VRAM estimates, master and variant SHA-256 checksums, and acceptance status in `public/assets/manifest.json`, and fail if any scene exceeds its tier budget or combined repository storage cap (`<= 30 MB`).

#### Scenario: Processor rejects oversized or path-escaping asset
- **GIVEN** a master artwork whose processed scene total exceeds the `balanced` wire budget (`950 KB`) or decoded VRAM budget (`26 MB`), or references a path outside `assets/scenes/` or `assets/masters/`
- **WHEN** `tools/asset-pipeline/process_assets.py` runs
- **THEN** the processor MUST exit non-zero naming the offending scene and metric without emitting an accepted manifest

#### Scenario: Runtime variants regenerate deterministically from committed archival masters
- **GIVEN** a clean checkout on a different machine with zero local gitignored PNGs
- **WHEN** `tools/asset-pipeline/process_assets.py` runs against committed `assets/masters/`
- **THEN** it MUST deterministically regenerate all `economy`, `balanced`, and `high` WebP variants matching manifest dimensions and budgets

### Requirement: Production scenes SHALL reject placeholder, unqualified, inconsistent, or visibly defective artwork
Every artwork MUST pass standalone and in-scene visual QA before its manifest `acceptanceStatus` becomes `"accepted"`, and generation retries MUST stay bounded (`<= 3` attempts per artwork). Placeholders, watermarks, baked text, cutout halos, severe banding, or unapproved artwork SHALL NEVER be accepted as production completion.

#### Scenario: Defective artwork is rejected or blocks scene completion
- **GIVEN** a generated sprite exhibits a visible cutout halo, baked text, or palette mismatch against the Visual Bible
- **WHEN** two-stage visual QA inspects the asset
- **THEN** its `acceptanceStatus` MUST remain `"rejected"` (or trigger bounded regeneration up to 3 attempts), and if unresolved the scene MUST be marked `BLOCKED` rather than shipped with a placeholder

### Requirement: Vertical slice SHALL pass all 11 continuation-gate criteria and confirm provisional ADR-001
The 3-scene vertical slice (`astral-chart`, `obsidian-rift`, `eventide-maw`) MUST satisfy all 11 measurable acceptance criteria (artistic quality, rendered inspection, parallax/depth, 3-scale seamless travel, frame pacing with real layers+particles+shader, startup/transition latency, wire/VRAM/peak transition budgets, 15-hop soak/cancellation/disposal/recovery, adaptive quality & Canvas 2D fallback parity, keyboard/mouse/touch/reduced-motion interaction, and multi-viewport/browser compatibility plus ADR-001 compositor complexity `<= 1,500 LOC`) before expanding to the remaining 7 scenes.

#### Scenario: Passing vertical-slice gate authorizes autonomous continuation into remaining approved changes
- **GIVEN** Gate A implementation approval has been granted and all 11 vertical-slice criteria pass with recorded evidence in `.agent/STATE.md`
- **WHEN** the orchestrator evaluates the Vertical-Slice Continuation Gate
- **THEN** implementation MAY proceed autonomously into Changes 3, 4, 5, and 6 without requesting another routine approval, while any material architecture pivot (such as switching to PixiJS v8) MUST return to the owner for reapproval
