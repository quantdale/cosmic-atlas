# cosmic-atlas-universe-graph Specification

## Purpose
TBD - created by archiving change reboot-foundation-and-compositor. Update Purpose after archive.

## Requirements

### Requirement: Handcrafted universe graph SHALL be finite, deterministic, and schema-validated
The application MUST define all cosmic scenes in a finite, authored universe graph (`src/universe/`) with stable IDs, explicit hierarchy (`overview`, `region`, `destination`), parent/child/sibling links, safe central hotspot anchors, and validated asset references. Procedural world generation SHALL NOT be used.

#### Scenario: Valid graph passes structural and reachability checks
- **GIVEN** an authored universe graph with one root `overview` node (`astral-chart`) and linked child/sibling nodes
- **WHEN** the graph validator executes during unit tests or startup validation
- **THEN** it MUST verify zero duplicate IDs, symmetric parent/child links, full reachability from `astral-chart`, acyclic return paths to `astral-chart`, and valid relative asset paths inside `assets/scenes/`

#### Scenario: Broken link or unsafe overscan is rejected loudly
- **GIVEN** a scene manifest containing a dangling `targetNodeId`, a path traversal (`../`), or a full-bleed layer with `overscan < 1.18`
- **WHEN** the graph validator inspects the manifest
- **THEN** validation MUST fail with an explicit error naming the offending node and field

### Requirement: Navigation SHALL maintain consistent state across transitions, interruptions, and browser history
The `Navigator` and `TransitionDirector` MUST coordinate anchor-directed zoom-and-crossfade travel with generation-token cancellation, loop-free History API synchronization (`BASE_URL`-aware), and deterministic cleanup of aborted transitions.

#### Scenario: Rapid or interrupted travel cancels stale work cleanly
- **GIVEN** a transition from `astral-chart` to `obsidian-rift` is currently fetching or decoding assets
- **WHEN** the user immediately navigates to another destination or presses browser Back
- **THEN** the stale transition's `AbortController` MUST abort pending fetches, discard decoded bitmaps, release any allocated textures, and commit only the latest generation's state and URL
