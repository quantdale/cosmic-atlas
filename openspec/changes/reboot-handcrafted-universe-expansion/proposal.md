# Proposal — Handcrafted 10-Scene Launch Universe Expansion

> **implementation status: COMPLETE**
> Gate A approved (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`). All 6 tasks implemented, visually inspected across all 32 artworks & 10 rendered scenes, independently audited by fresh `cosmic-verifier` (PASS WITH MINOR FINDINGS, 0 P0/P1), and verified on branch `reboot/cosmic-atlas-25d`.

## Why

Once the 3-scene Vertical Slice Gate (`astral-chart` → `obsidian-rift` → `eventide-maw`) proves the 2.5D art direction, compositor, transitions, and performance budgets, Cosmic Atlas must expand to its full **10-scene, 3-scale handcrafted launch roster** (`docs/design/LAUNCH_UNIVERSE_ROSTER.md`) so visitors experience a rich, connected, visually distinctive cosmic universe with three contrasting regions and lateral sibling travel.

## What Changes

- Author prompt specs, generate (via Antigravity `image-generator`), process through `tools/asset-pipeline/process_assets.py`, visually qualify standalone and in-scene, and wire the remaining **7 handcrafted scenes** (~21 bespoke artworks):
  - **Ember Reach** (`ember-reach` → `solaris-crown` ↔ `cinder-belt`)
  - **Aethel Veil** (`aethel-veil` → `crystal-nursery` ↔ `verdant-halo`)
  - **Obsidian Rift sibling** (`echo-pulsar` ↔ `eventide-maw`)
- Wire all 10 scenes, parent/child links, and lateral sibling links into `src/universe/catalog.ts` and `public/assets/manifest.json`.
- Execute full 10-scene graph validation, two-stage art QA across desktop/ultrawide/mobile viewports and all 3 quality tiers, and cross-region traversal tests.

## Non-Goals

- No procedural world generation, infinite maps, or placeholder/reskinned destinations.
- Does not perform legacy simulator cutover (Change 5).

## Dependencies & Risks

- **Depends on:** Passing the Change 2 Vertical Slice Gate (`reboot-art-pipeline-and-vertical-slice`). May execute in parallel with Change 3 (`reboot-minimalist-shell-and-accessibility`) using disjoint per-region asset ownership.
- **Risks:** Visual style drift across regions or VRAM budget creep; mitigated by strict Visual Bible palette rules, automated `process_assets.py` wire/VRAM budget checks, and independent visual QA of all 10 rendered scenes.
