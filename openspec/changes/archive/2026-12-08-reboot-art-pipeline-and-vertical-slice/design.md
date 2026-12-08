# Design — Art Pipeline & 3-Scene Vertical-Slice Continuation Gate

## Pipeline & Durable Preservation Design

Follows `docs/design/ASSET_PIPELINE_SPEC.md` and `docs/design/COSMIC_ATLAS_VISUAL_BIBLE.md`:

1. **Prompt Ledger:** Committed under `docs/design/prompts/` with version numbers, negative constraints, and regional palette locks (zero private data).
2. **Quota-Bounded Generation (Phase B Only):** Built-in Antigravity `image-generator` subagent (zero additional monetary cost, non-zero harness subscription quota; Vercel AI Gateway explicitly excluded). Bounded to ~11 vertical-slice artworks first, `<= 3` attempts per artwork.
3. **Durable Archival Masters:** Verified generated masters are stored as lossless/near-lossless (`quality=95`) archival WebP files in **`assets/masters/<scene>/<layer>.master.webp`** (committed in Git outside `public/`, so `dist/` is never bloated, and any machine/session can regenerate all runtime tiers deterministically without relying on local gitignored PNGs). Combined `assets/masters/` + `public/assets/scenes/` cap: `<= 30 MB`.
4. **Deterministic Offline Processing (`tools/asset-pipeline/process_assets.py`):** Runs on Python 3.13 + Pillow 12.0.0; validates dimensions, applies dark-ground alpha matting/feathering where needed, emits `economy`/`balanced`/`high` WebP variants (`quality=76/80/84`), enforces per-scene wire & decoded VRAM budgets, and writes `public/assets/manifest.json` (including provider, model when reported, promptRef, processing command, master + variant SHA-256 checksums, dimensions, and `acceptanceStatus`).

## 11-Criterion Vertical-Slice Continuation Gate & ADR-001 Confirmation

Change 4 MUST NOT start until `astral-chart`, `obsidian-rift`, and `eventide-maw` pass all 11 criteria documented in `docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md` §7A:
1. Artistic quality & consistency (`"accepted"` across all ~11 artworks, zero placeholders/halos/baked text).
2. Actual rendered scene inspection (`1280×800`, `1920×800`, `390×844` × `economy`/`balanced`/`high`, arrival/panned/zoomed).
3. Parallax & depth composition (`0.05`–`0.88` layers, `0 px` exposed border across max bounds).
4. Seamless 3-scale navigation (`astral-chart` ↔ `obsidian-rift` ↔ `eventide-maw`, `500–700 ms` zoom-crossfade / `180 ms` Reduced Motion).
5. Frame pacing & sustained perf (5 s pan/zoom: `balanced` `rAF p95 <= 16.7 ms` / `CPU p95 <= 5 ms` on Edge GPU & Firefox; `economy` `rAF p95 <= 33.3 ms` on SwiftShader WITH real layers + particles + `radial-shimmer`).
6. Startup & transition latency (`<= 1.5 s` warm / `<= 3.0 s` cold Fast-4G; `0` long tasks `> 50 ms` during transition).
7. Memory, peak transition VRAM & wire budgets (`<= 450 KB / 14 MB` economy, `<= 950 KB / 26 MB` balanced, `<= 1.8 MB / 44 MB` high; peak 2-scene `<= 2×`).
8. Repeated navigation (15-hop soak), cancellation, disposal (`0` leaked textures), `webglcontextlost` & asset-failure recovery.
9. Adaptive quality (`4 s`/`8 s` hysteresis, manual persistence) & forced Canvas 2D fallback parity.
10. Keyboard, mouse, touch (`390×844` emulation), and `?rm=1` reduced-motion interaction.
11. Viewport/browser compatibility (Edge/Chromium, Firefox, Playwright WebKit across 5 viewports) + **ADR-001 Confirmation** (`src/engine/` compositor `<= 1,500 LOC`, clean blending/restoration, or trigger PixiJS v8 reconsideration requiring owner reapproval).

Passing all 11 criteria authorizes autonomous continuation into Changes 3–6 without routine re-approval.
