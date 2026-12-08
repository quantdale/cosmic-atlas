# Tasks — Art Pipeline & 3-Scene Vertical-Slice Continuation Gate

> **implementation status: NOT STARTED**
> Phase A planning artifact (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`) awaiting explicit Owner Approval at Gate A.

## 1. Durable Offline Asset Processing Pipeline

- [ ] 1.1 Implement `tools/asset-pipeline/process_assets.py` (Python 3.13 + Pillow 12.0.0) to validate master dimensions, perform automated alpha-edge hygiene and deterministic dark-ground alpha matting/feathering, save durable archival masters to `assets/masters/<scene>/<layer>.master.webp`, generate `economy`/`balanced`/`high` WebP variants (`quality=76/80/84`), enforce per-scene wire/VRAM budgets and `<= 30 MB` combined repo cap, and emit `public/assets/manifest.json` with full prompt/provider/model/command/SHA-256 provenance.
- [ ] 1.2 Add unit tests (`tests/unit/assetManifest.test.ts`) verifying manifest schema integrity, `assets/scenes/` & `assets/masters/` path-safety, budget compliance, checksum presence, and deterministic regeneration from `assets/masters/`.

## 2. Vertical Slice Artwork Production & Two-Stage Art QA (~11 Artworks, <= 3 Retries Each)

- [ ] 2.1 Author prompt specs under `docs/design/prompts/` for `shared-base`, `astral-chart`, `obsidian-rift`, and `eventide-maw` following `docs/design/COSMIC_ATLAS_VISUAL_BIBLE.md`.
- [ ] 2.2 Generate the ~11 Vertical Slice master artworks via Antigravity `image-generator` (strictly respecting `<= 3` retries per artwork; never calling unauthorized external billing APIs), convert to committed `assets/masters/*.master.webp`, process into runtime WebP variants, and pass standalone visual QA on `#05060c` & checkerboard (rejecting any placeholder, halo, watermark, or baked text).
- [ ] 2.3 Wire `astral-chart`, `obsidian-rift`, and `eventide-maw` manifests into `src/universe/catalog.ts` and `src/scenes/`.

## 3. 11-Criterion Vertical-Slice Continuation Gate & ADR-001 Confirmation

- [ ] 3.1 Capture and visually inspect rendered screenshots of all 3 scenes (`1280×800`, `1920×800`, `390×844` × `economy`/`balanced`/`high`, arrival/panned/zoomed) verifying parallax separation, `0 px` border exposure, and Visual Bible fidelity; mark verified assets `"accepted"` in `public/assets/manifest.json`.
- [ ] 3.2 Execute automated Playwright + benchmark suite verifying criteria 4–11: seamless 3-scale zoom-crossfade travel, 5 s sustained frame pacing (`balanced` `rAF p95 <= 16.7 ms` / `CPU p95 <= 5 ms` on Edge GPU & Firefox; `economy` `rAF p95 <= 33.3 ms` on SwiftShader WITH real layers + particles + `radial-shimmer`), Fast-4G cold/warm startup (`<= 3.0 s / 1.5 s`), `0` transition long tasks `> 50 ms`, wire/VRAM/peak transition budgets, 15-hop soak & cancellation (`0` leaked textures), `webglcontextlost` & asset-failure recovery, adaptive quality hysteresis & forced Canvas 2D fallback parity, keyboard/mouse/touch/`?rm=1` interaction, and multi-viewport Edge/Firefox/WebKit compatibility.
- [ ] 3.3 Evaluate provisional `ADR-001` confirmation criteria (`src/engine/` compositor `<= 1,500 LOC`, clean alpha/fallback/context restoration); record full Vertical Slice Gate evidence in `.agent/STATE.md` and either continue autonomously into Changes 3–6 or escalate to the owner if a PixiJS v8 reconsideration trigger fired.
