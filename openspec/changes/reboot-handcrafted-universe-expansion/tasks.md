# Tasks — Handcrafted 10-Scene Launch Universe Expansion

> **implementation status: COMPLETE**
> Gate A approved (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`). All 6 tasks implemented and independently verified on branch `reboot/cosmic-atlas-25d`.

## 1. Ember Reach Workstream (`ember-reach`, `solaris-crown`, `cinder-belt`)

- [x] 1.1 Author prompts under `docs/design/prompts/` for `ember-reach`, `solaris-crown`, and `cinder-belt`, generate master artworks via `image-generator`, process through `tools/asset-pipeline/process_assets.py`, and pass standalone art QA. (9 artworks generated via `gemini-3.1-flash-image`, standalone inspected via `read_file`.)
- [x] 1.2 Wire manifests, layers, hotspots, and sibling link (`solaris-crown` ↔ `cinder-belt`) into `src/universe/catalog.ts` and `src/scenes/`.

## 2. Aethel Veil Workstream (`aethel-veil`, `crystal-nursery`, `verdant-halo`)

- [x] 2.1 Author prompts under `docs/design/prompts/` for `aethel-veil`, `crystal-nursery`, and `verdant-halo`, generate master artworks via `image-generator`, process through `tools/asset-pipeline/process_assets.py`, and pass standalone art QA. (9 artworks generated via `gemini-3.1-flash-image`, standalone inspected via `read_file`.)
- [x] 2.2 Wire manifests, layers, hotspots, and sibling link (`crystal-nursery` ↔ `verdant-halo`) into `src/universe/catalog.ts` and `src/scenes/`.

## 3. Obsidian Rift Sibling (`echo-pulsar`) & Central Integration

- [x] 3.1 Author prompts, generate, process, and standalone-QA `echo-pulsar` artwork; wire `echo-pulsar` and lateral sibling link `eventide-maw` ↔ `echo-pulsar` into `src/universe/catalog.ts`. (3 artworks generated via `gemini-3.1-flash-image`, standalone inspected via `read_file`.)
- [x] 3.2 Run in-scene visual inspection across all 10 rendered scenes (`1280×800`, `1920×800`, `390×844` × `economy`/`balanced`/`high`), record `"accepted"` status in `public/assets/manifest.json`, and run full 10-scene Playwright traversal + `npm run check`. (All 32/32 `"accepted"`, `13.54 MB / 30.00 MB` combined cap, `universe-10-scenes.spec.ts` + `minimalist-shell-a11y.spec.ts` 6/6 PASS, `npm run check` PASS, fresh `cosmic-verifier` PASS.)
