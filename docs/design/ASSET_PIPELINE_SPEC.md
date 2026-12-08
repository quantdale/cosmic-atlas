# Cosmic Atlas — Provider-Neutral 2.5D Asset Pipeline Specification

- **Status:** Proposed (Phase A — awaiting Owner Approval at Gate A)
- **Plan Revision:** `COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`
- **Date:** 2026-12-08
- **Charter Alignment:** Owner Decisions 4 (Stylized cosmic fantasy), 6 (Handcrafted cosmic universe), 8 (Asset-driven 2.5D rendering), 9 (Adaptive performance-first cross-platform), 12 (Evidence-driven qualification)

> **Phase A Boundary:** Zero production images are generated or committed during Phase A. No generation quotas or paid external APIs are consumed during Phase A. Production asset generation begins **only after explicit Owner Approval at Gate A**.

---

## 1. Verified Tool Inventory, Quota & Cost Safeguards

### 1.1 Available Tools Verified on Host & Harness

| Tool / Capability | Status | Purpose | Cost & Quota Constraint |
|---|---|---|---|
| **Antigravity `image-generator` subagent** | Available (built-in harness subagent) | Phase B artwork generation for handcrafted layers | **Zero additional monetary cost** (no paid external API key), **BUT consumes non-zero Antigravity subscription/generation quota**. Must stay strictly bounded (see §1.2). |
| **Python 3.13 + Pillow 12.0.0** (`C:\Python313\python.exe`) | Verified installed locally | Deterministic offline validation, alpha-matting/hygiene, Lanczos resize, WebP encoding, SHA-256 & manifest emission (`tools/asset-pipeline/process_assets.py`) | Zero external cost, zero quota, 100% offline reproducible. |
| **ffmpeg** (`C:\ProgramData\chocolatey\bin\ffmpeg.exe`) | Verified installed locally | Optional auxiliary media inspection/conversion if needed | Zero external cost, zero quota. |
| **`vercel-plugin_vercel` (`generate_ai_gateway_image`)** | Listed in MCP servers — **NOT AUTHORIZED** | External Vercel AI Gateway image generation | **Explicitly excluded** — routes through external API billing/quotas. Never call without separate owner authorization. |
| **`magick`, `cwebp`, `avifenc`** | Verified `NOT_FOUND` on host | Not used; Pillow 12.0.0 natively handles WebP/PNG encoding. | N/A |

### 1.2 Quota, Authorization & Bounded Generation Policy (Phase B)

1. **Staged generation gate:** Generate only **~11 artworks** for the 3-scene Vertical Slice (`astral-chart`, `obsidian-rift`, `eventide-maw`) first. Do NOT generate the remaining **~21 artworks** until the Vertical Slice Continuation Gate passes.
2. **Bounded retry cap:** At most **3 generation attempts per artwork** (initial + up to 2 targeted prompt/composition regenerations). If an artwork still fails visual QA after 3 attempts, or if harness generation quota is exhausted, record the scene as **BLOCKED** and report to the owner rather than silently substituting placeholders or burning unbounded quota.
3. **Zero runtime AI dependency:** Zero image-generation calls, external CDN URLs, secrets, or private user data ever exist in runtime code or prompts.

---

## 2. Durable Cross-Machine Source Preservation & Recovery Strategy

Do **NOT** rely exclusively on gitignored local raw PNG files that would be lost across machines or future agent sessions.

| Storage Tier | Repository Path | Format & Size Budget | Git Status & Recovery Role |
|---|---|---|---|
| **Archival Source Masters** | `assets/masters/<scene>/<layer>.master.webp` *(outside `public/`, never copied into `dist/`)* | Lossless or near-lossless WebP (`quality=95`, `method=6`), ~150–400 KB each (~5–12 MB for ~32 artworks) | **Committed in Git.** Durable cross-machine source of truth: any developer or future agent session can deterministically re-run `process_assets.py` to regenerate all 3 runtime tiers without re-invoking image generation. |
| **Prompt & Authoring Ledger** | `docs/design/prompts/<scene>.md` | Markdown text (< 100 KB) | **Committed in Git.** Exact prompt text, negative constraints, palette tokens, and version history for reproducible re-generation if an artwork must be replaced. |
| **Runtime Optimized Variants** | `public/assets/scenes/<scene>/<layer>.{economy,balanced,high}.webp` | Lossy/alpha WebP (`quality=76/80/84`), ~8–14 MB total across 10 scenes | **Committed in Git** and copied into `dist/`. |
| **Traceable Asset Manifest** | `public/assets/manifest.json` | JSON (< 100 KB) | **Committed in Git.** Machine-validated provenance, dimensions, checksums, budgets, and acceptance state. |
| **Raw Intermediate PNGs** *(optional scratch during generation)* | Local scratch / gitignored `assets-raw/` | Uncompressed PNGs (disposable) | **Disposable after conversion** to verified `assets/masters/*.master.webp` (SHA-256 recorded in manifest). Never required to rebuild the project. |

- **Combined Repository Cap:** `assets/masters/` + `public/assets/scenes/` MUST stay **`<= 30 MB` total** (zero Git LFS, zero paid cloud storage; offset by retiring `6.65 MB` of legacy `.bin` physics data and `8.18 MB` of legacy golden PNGs).

---

## 3. Deterministic Offline Processing (`tools/asset-pipeline/process_assets.py`)

Runs locally on Python 3.13 + Pillow 12.0.0:

1. **Master validation:** Verifies minimum dimensions (`>= 1920×1080` backdrops, `>= 1024×1024` hero sprites), sRGB color profile, and non-corrupt decode.
2. **Transparency, layering & dark-ground matting:**
   - Supports true RGBA transparent sprites AND deterministic dark-ground alpha matting/feathering (with configurable luminance/chroma threshold + smooth edge feathering) when generated masters arrive as opaque dark-ground PNGs, OR explicit `screen`/`additive` blend tagging for luminous nebulae/coronas.
   - Automated edge-hygiene check flags bright opaque border fringes, hard rectangular alpha crops, or non-transparent sprite corners.
3. **Runtime variant generation (Lanczos resize, WebP):**
   - **`high`** (`quality=84`): backdrop `1920×1080`, hero sprite `1024×1024`, glow `512×512`
   - **`balanced`** (`quality=80`): backdrop `1280×720`, hero sprite `768×768`, glow `384×384`
   - **`economy`** (`quality=76`): backdrop `960×540`, hero sprite `512×512`, glow `256×256`
4. **Budget enforcement (hard fail):** Computes exact `wireBytes`, `decodedRgbaBytes` (`width × height × 4`), and `sha256` for every master and variant. Exits non-zero if any scene exceeds:
   - `economy`: `<= 450 KB` wire / `<= 14 MB` decoded VRAM
   - `balanced`: `<= 950 KB` wire / `<= 26 MB` decoded VRAM
   - `high`: `<= 1.8 MB` wire / `<= 44 MB` decoded VRAM

---

## 4. Traceable Asset Manifest Schema (`public/assets/manifest.json`)

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-12-08T00:00:00Z",
  "processor": {
    "script": "tools/asset-pipeline/process_assets.py",
    "pythonVersion": "3.13",
    "pillowVersion": "12.0.0",
    "command": "python tools/asset-pipeline/process_assets.py --manifest public/assets/manifest.json"
  },
  "assets": [
    {
      "assetId": "eventide-maw-hero-primary",
      "sceneId": "eventide-maw",
      "role": "hero-primary",
      "layerIndex": 3,
      "source": {
        "provider": "antigravity-image-generator",
        "model": "captured-when-reported-else-unspecified-by-harness",
        "promptRef": "docs/design/prompts/eventide-maw.md#hero-primary",
        "promptVersion": 1,
        "license": "project-original-mit",
        "rightsNote": "Original asset generated for Cosmic Atlas under authorized harness entitlement"
      },
      "master": {
        "path": "assets/masters/eventide-maw/hero-primary.master.webp",
        "width": 1024,
        "height": 1024,
        "bytes": 284120,
        "sha256": "..."
      },
      "hasAlpha": true,
      "alphaMode": "straight-feathered",
      "colorSpace": "srgb",
      "loadPriority": "critical",
      "acceptanceStatus": "pending-visual-qa",
      "variants": {
        "economy": { "path": "assets/scenes/eventide-maw/hero-primary.economy.webp", "width": 512, "height": 512, "quality": 76, "wireBytes": 68400, "decodedRgbaBytes": 1048576, "sha256": "..." },
        "balanced": { "path": "assets/scenes/eventide-maw/hero-primary.balanced.webp", "width": 768, "height": 768, "quality": 80, "wireBytes": 142100, "decodedRgbaBytes": 2359296, "sha256": "..." },
        "high": { "path": "assets/scenes/eventide-maw/hero-primary.high.webp", "width": 1024, "height": 1024, "quality": 84, "wireBytes": 248900, "decodedRgbaBytes": 4194304, "sha256": "..." }
      }
    }
  ]
}
```

- **Path-Safety Invariant:** Every runtime `variant.path` MUST be a normalized relative path under `assets/scenes/` (zero `..`, leading `/`, or URL scheme); every `master.path` MUST live under `assets/masters/`.

---

## 5. Visual Acceptance Rubric, Regeneration & Hard Rejection Policy

Every artwork MUST pass two-stage visual QA before `acceptanceStatus` is set to `"accepted"`:

1. **Standalone Inspection:** Inspect the master and processed WebP variants on both `#05060c` obsidian and neutral checkerboard backgrounds.
2. **In-Scene Runtime Inspection:** Render the full scene in the live 2.5D compositor at `1280×800`, `1920×800`, and `390×844` across `economy`, `balanced`, and `high` tiers, panning to camera bounds.

### Mandatory Rejection Criteria (Zero Exceptions)
An artwork MUST be rejected and regenerated (up to the 3-attempt cap) if it exhibits ANY of:
- Placeholder graphics, flat untextured test circles/gradients, or text labels/watermarks;
- Cutout halos, bright white/gray alpha fringes, hard rectangular seams, or clipped hero silhouettes;
- Severe banding, blocky compression artifacts, stretched aspect ratios, or obvious anatomical/geometric generative defects;
- Palette or stylistic mismatch against its assigned region in `docs/design/COSMIC_ATLAS_VISUAL_BIBLE.md` or repetitive reskinning of another scene.

### Regeneration Procedure
1. Record the failure reason in `docs/design/prompts/<scene>.md` and increment `promptVersion`.
2. Regenerate via `image-generator` (within the `<= 3` attempt cap) or refine alpha matting parameters in `process_assets.py`.
3. Overwrite `assets/masters/<scene>/<layer>.master.webp`, re-run `process_assets.py`, re-verify checksums and budgets, and repeat two-stage visual QA.
4. **Hard Production Prohibition:** No scene with any `"pending-visual-qa"`, `"rejected"`, or placeholder asset may be marked production-accepted or merged as complete. If quality cannot be reached within authorized quota, mark the scene **BLOCKED** and escalate to the owner.
