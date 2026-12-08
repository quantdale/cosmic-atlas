# Design — Handcrafted 10-Scene Launch Universe Expansion

## Parallelizable Region Ownership

After Change 2 locks shared contracts and art conventions, the remaining 7 scenes partition cleanly across three disjoint region workstreams integrated centrally by the orchestrator:

1. **Workstream A — Ember Reach:** `ember-reach`, `solaris-crown` (`corona-pulse` accent), `cinder-belt` (`public/assets/scenes/{ember-reach,solaris-crown,cinder-belt}/`).
2. **Workstream B — Aethel Veil:** `aethel-veil`, `crystal-nursery`, `verdant-halo` (`public/assets/scenes/{aethel-veil,crystal-nursery,verdant-halo}/`).
3. **Workstream C — Obsidian Rift Sibling:** `echo-pulsar` (`corona-pulse` accent, `public/assets/scenes/echo-pulsar/`), wiring lateral sibling link `eventide-maw` ↔ `echo-pulsar`.

## Art & Performance Invariants

- Every scene adheres to `docs/design/COSMIC_ATLAS_VISUAL_BIBLE.md` and `docs/design/LAUNCH_UNIVERSE_ROSTER.md`: distinct silhouette & regional palette, `overscan >= 1.18`, central `60%` safe zone, explicit *Imagined Cosmic Landmark* + *Real-world inspiration* disclosure, and `balanced` wire `<= 950 KB` / VRAM `<= 26 MB`.
- Every artwork is inspected both standalone and rendered inside the live compositor at `1280×800`, `1920×800`, and `390×844` across `economy`, `balanced`, and `high` tiers before its manifest `acceptanceStatus` is marked `"accepted"`.
