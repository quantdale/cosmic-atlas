# Proposal — Art Pipeline & 3-Scene Vertical-Slice Continuation Gate

> **implementation status: COMPLETE**
> Gate A approved (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`). All 8 tasks implemented, independently audited, and verified on branch `reboot/cosmic-atlas-25d`. All 11 Vertical-Slice Continuation Gate criteria and ADR-001 confirmation passed.

## Why

Before generating the full 10-scene handcrafted cosmic universe, Cosmic Atlas must qualify its asset-driven 2.5D art direction, durable offline WebP asset pipeline, provisional WebGL2 + Canvas 2D fallback architecture (`ADR-001`), seamless 3-scale navigation, accessibility, and real frame/memory budgets on the 3-scene vertical slice (`astral-chart` → `obsidian-rift` → `eventide-maw`).

## What Changes

- Implement the deterministic offline asset processor (`tools/asset-pipeline/process_assets.py`) on Python 3.13 + Pillow 12.0.0 to validate master artwork dimensions/alpha hygiene, support deterministic dark-ground alpha matting/feathering, commit durable archival WebP masters under `assets/masters/<scene>/<layer>.master.webp` (outside `public/`), emit `economy`/`balanced`/`high` WebP variants under `public/assets/scenes/`, compute SHA-256 checksums + decoded RGBA VRAM estimates, and emit `public/assets/manifest.json` with full prompt/provider/model/command provenance.
- Generate (via Antigravity `image-generator` after Gate A approval, strictly within the ~11-artwork vertical-slice quota and `<= 3` retries per artwork), process, visually inspect, and art-qualify `astral-chart`, `obsidian-rift`, and `eventide-maw`.
- Execute the **11-Criterion Vertical-Slice Continuation Gate** (`docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md` §7A) and **ADR-001 Architectural Confirmation / Reconsideration Gate** (`docs/adr/ADR-001-25d-rendering-foundation.md` §7).
- **Autonomous Continuation Policy:** Once Gate A implementation approval is granted, passing all 11 criteria of this Vertical-Slice Continuation Gate authorizes autonomous continuation into Changes 3, 4, 5, and 6 without requesting another routine owner approval. Only material changes to approved architecture (e.g., pivoting to PixiJS v8), requirements, scope, or external authorization require additional owner approval.

## Non-Goals

- Does not generate the remaining 7 scenes (Change 4).
- Does not ship the final full Wayfinder/Settings/Hide-UI shell (Change 3).
- Does not call paid external image APIs (e.g. Vercel AI Gateway) or runtime AI services.

## Dependencies & Risks

- **Depends on:** `reboot-foundation-and-compositor` and explicit Owner Approval at Gate A.
- **Risks:** Antigravity `image-generator` subscription quota limits, opaque dark-ground PNG alpha extraction, or custom WebGL2 cross-browser parity issues; mitigated by bounded generation retries (`<= 3`), durable committed `assets/masters/`, deterministic Pillow matting, hard ban on placeholder/defective production acceptance, and explicit PixiJS v8 reconsideration triggers.
