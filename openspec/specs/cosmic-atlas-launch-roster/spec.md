# cosmic-atlas-launch-roster Specification

## Purpose
TBD - created by archiving change reboot-handcrafted-universe-expansion. Update Purpose after archive.

## Requirements

### Requirement: Launch universe SHALL provide 10 handcrafted, art-qualified scenes across three connected scales
The production catalog (`src/universe/catalog.ts`) MUST ship all 10 authored scenes (`astral-chart`, `ember-reach`, `aethel-veil`, `obsidian-rift`, `solaris-crown`, `cinder-belt`, `crystal-nursery`, `verdant-halo`, `eventide-maw`, `echo-pulsar`) with validated parent/child/sibling links, distinct regional palettes, accepted manifest assets, and zero placeholder destinations.

#### Scenario: Complete 10-scene graph traversal succeeds end-to-end
- **GIVEN** the production 10-scene Cosmic Atlas catalog
- **WHEN** automated E2E traversal visits all 3 regions from `astral-chart`, enters all 6 hero destinations, exercises all 3 lateral sibling links, and returns to `astral-chart`
- **THEN** every scene MUST load with zero console/WebGL errors, non-empty canvas content, valid asset checksums, and tier-compliant wire/VRAM budgets
