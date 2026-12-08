# whole-atlas-performance Specification

## Purpose
TBD - created by archiving change whole-atlas-performance-optimization. Update Purpose after archive.

## Requirements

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

### Requirement: Performance claims SHALL be reproducible

An optimization SHALL NOT be called successful from one noisy run.

For significant renderer changes:

- warmup conditions SHALL match;
- before/after internal pixel count SHALL match unless pixel count is the changed variable;
- median and tail statistics SHALL be recorded;
- same-machine interleaved A/B SHALL be used where machine-state variance is known;
- the exact commit SHA SHALL be recorded.

#### Scenario: a single noisy run cannot certify an optimization

- GIVEN a proposed optimization has one favourable measurement
- WHEN acceptance is judged
- THEN the claim SHALL NOT be accepted as successful
- AND warmup, matched pixel counts, median/tail statistics, interleaved A/B and the commit SHA SHALL be recorded for significant renderer changes.
