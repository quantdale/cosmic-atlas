# Release Certification — Cosmic Atlas (2.5D Reboot)

- **Product:** Cosmic Atlas — zero-runtime-dependency 2.5D illustrated space atlas (WebGL2 + Canvas 2D fallback)
- **Branch:** `reboot/cosmic-atlas-25d`
- **Baseline Commit:** `d699e11` (retired v1 relativistic black-hole simulator preserved verbatim at annotated Git tag `archive/v1-relativistic-simulator-d699e11`)
- **Active Release Change:** `openspec/changes/reboot-release-qualification-and-delivery/`
- **Date:** 2026-12-08
- **Overall Qualification Status:** **`LOCALLY QUALIFIED / READY FOR OWNER DEVICE VERIFICATION`**
- **Full Cross-Platform Certification Status:** **`PARTIALLY QUALIFIED`** (Tier 4 physical Apple hardware checks remain **`PENDING (Owner-Assisted Physical Device Qualification)`** until actual owner test evidence is recorded or an explicit owner merge waiver is granted; public deployment remains unauthorized)

---

## 1. Four-Tier Verification Taxonomy

Every browser and device claim in this report is classified into one of four distinct tiers and is never conflated across tiers:

| Tier | Scope | Status | Evidence Summary |
| --- | --- | --- | --- |
| **Tier 1 — Unit & Static Gates (+ Automated Browser Assertions)** | Format, lint, TypeScript strict check, Vitest unit suite, production bundle & security gates, offline asset manifest verification, headless Playwright functional/accessibility/soak assertions | **PASS** | `npm run check` PASS (10 unit files / 51 unit tests, `24.51 kB` gzipped JS, `check:no-test-hook` PASS); `npm audit --audit-level=high` exit `0`; `process_assets.py --verify-only` PASS (`32/32` assets); Playwright `14/14` PASS |
| **Tier 2 — Automated Browser / Engine Emulation** | Playwright viewport/DPR/touch emulation (`390×844@2x`, `844×390`, `768×1024`, `1920×800`), Fast-4G network throttling, SwiftShader software WebGL2, Playwright WebKit on Windows (Safari-engine proxy only) | **PASS** | 5-viewport zero horizontal overflow; SwiftShader `economy` `rAF p95 = 16.8–33.2 ms`; Playwright WebKit `balanced` `rAF p95 = 24–33 ms`; mobile touch targets `>= 44 px` |
| **Tier 3 — Real Local Browsers** | Desktop browser execution on Windows 11 host (`Edge` GPU, `Firefox`, `Playwright WebKit`, `SwiftShader`) | **PASS** | Edge GPU Fast-4G startup `989–1030 ms`, `rAF p95 = 6.20 ms`, `VRAM = 9.84 MB`; Firefox `rAF p95 = 12.12 ms`; `0` console/WebGL/page errors across all 4 engines |
| **Tier 4 — Owner-Assisted Physical Apple Hardware** | Physical **MacBook Air M5 (macOS Safari)** and physical **iPhone 16 Pro (iOS Safari)** | **`PENDING (Owner-Assisted Physical Device Qualification)`** | Physical Apple hardware is not available on this Windows 11 host. Must NOT be labeled verified until actual owner evidence is logged in §4 below. |

---

## 2. Eight-Domain Release Qualification Matrix

| # | Domain | Verification Tier | Status | Exact Measured Evidence |
| --- | --- | --- | --- | --- |
| 1 | **Functional Exploration** | Tier 1 (Automated) | **PASS** | All 10 handcrafted scenes across 3 scales (`overview` → `region` → `destination`) and 3 symmetric sibling pairs verified via `tests/browser/universe-10-scenes.spec.ts`, `vertical-slice-gate.spec.ts`, `compositor-25d.spec.ts`, and `soak-and-perf.spec.ts` (`14/14` Playwright E2E PASS). Bidirectional anchor-directed zoom-crossfade (`500–700 ms`, `180 ms` under `?rm=1`), deep links (`/atlas/<node-id>`, `?redirect=` SPA fallback), graceful handling of retired `/?legacy=1`, rapid/interrupted navigation aborting stale fetches (`0` leaked textures), simulated `webglcontextlost`/`webglcontextrestored` recovery, and failed-fetch `Retry`/`Overview` recovery all verified. |
| 2 | **Artistic Consistency** | Tier 2 / Tier 3 | **PASS** | **32/32** artworks across all 10 scenes (`astral-chart`, `obsidian-rift`, `eventide-maw`, `ember-reach`, `solaris-crown`, `cinder-belt`, `aethel-veil`, `crystal-nursery`, `verdant-halo`, `echo-pulsar`) + `shared-base` generated via deterministic offline Pillow pipeline (`tools/asset-pipeline/process_assets.py`), inspected on `#05060c` + checkerboard standalone sheets and live `1280×800` captures, and marked `"accepted"` in `public/assets/manifest.json` with zero machine-local paths. Combined archival masters + 3 runtime WebP tiers = **`13.54 MB / 30.00 MB` cap** (`process_assets.py --verify-only` PASS). Prompt ledgers recorded under `docs/design/prompts/`. |
| 3 | **Rendering & Spatial Experience** | Tier 1 / Tier 2 / Tier 3 | **PASS** | **`ADR-001` locked `Accepted`** — custom 2.5D multi-layer parallax compositor (`src/engine/{webgl2Compositor,canvas2dCompositor,compositorFactory,types}.ts`) measures **`902 LOC`** (`<= 1,500 LOC` ceiling). Multi-layer parallax (`0.05`–`0.88`) with aspect-preserving cover/contain scaling and `>= 1.18` overscan (`0 px` exposed artwork border at pan/zoom bounds), `corona-pulse` and `radial-shimmer` accents, automatic and explicit (`?backend=canvas2d`) Canvas 2D fallback parity, spatial hotspot alignment via `Camera25D.worldToScreen`, and Reduced Motion (`?rm=1` / `[data-reduced-motion="true"]`) with `0` idle draws when stationary. |
| 4 | **Performance & Resource Efficiency** | Tier 2 / Tier 3 | **PASS** | Initial production JS bundle: `86.19 kB` raw / **`24.51 kB` gzipped** (`<= 50 KB` budget), zero runtime dependencies (`"dependencies": {}`). Edge GPU (`balanced`, Fast-4G cold): startup **`989–1030 ms`** (`<= 3.0 s` cold), **`rAF p95 = 6.20 ms`** (`<= 16.7 ms`), `CPU p95 = 0.20 ms`, `longTasks = 0`, `VRAM = 9.84 MB` (`<= 26 MB` cap). SwiftShader (`economy`): **`rAF p95 = 16.8–33.2 ms`** (`<= 33.3 ms`) with full layers + particles + `radial-shimmer`, `VRAM = 5.21 MB` (`<= 14 MB` cap). Firefox (`balanced`): startup `990 ms`, **`rAF p95 = 12.12 ms`**, `CPU p95 = 1.00 ms`. Playwright WebKit (`balanced`): startup `678 ms`, **`rAF p95 = 24–33 ms`**, `CPU p95 = 1.00 ms`. 25-hop all-10-scenes soak (`tests/browser/soak-and-perf.spec.ts`) returns live texture count to single-scene baseline (`0` leaks), stays within bounded heap guard (`< 2.5×` without forced GC), pauses draws on `document.hidden === true` (`0` frames/sec), and enforces `QualityController` hysteresis (`4 s` downgrade / `8 s` upgrade cooldown). |
| 5 | **Cross-Platform & Device Compatibility** | Tier 1–3 PASS; **Tier 4 PENDING** | **LOCAL PASS / TIER 4 PENDING** | Local Tier 1–3 engines (Edge GPU, Chromium SwiftShader, Firefox, Playwright WebKit) PASS with `0` console/page errors; 5-viewport layout check (`1280×800`, `1920×800`, `768×1024`, `390×844`, `844×390`) passes with `0 px` horizontal overflow. Physical **MacBook Air M5 (macOS Safari)** and physical **iPhone 16 Pro (iOS Safari)** remain **`PENDING (Owner-Assisted Physical Device Qualification)`** (see §4). |
| 6 | **Usability & Accessibility** | Tier 1 / Tier 2 | **PASS** | Minimalist full-bleed `100vw × 100dvh` canvas-first HUD (`src/ui/shell.ts`), full keyboard operability (`K`/`/` Wayfinder `<dialog>` with empty-search recovery and single-`Escape` dismissal, `Escape` Up, `H` Hide-UI with discoverable `Show UI` pill and persistent `#atlas-alerts` (`role="alert"`) mounted outside hidden HUD, arrows/`+`/`-`/`0` camera), Settings in-place DOM updates preserving focus + safe `localStorage` fallback, semantic `<nav>`/`<button>` spatial hotspot overlay (`aria-live="polite"`), `>= 44 px` mobile touch targets (`390×844`), honest fictional/editorial About disclosure (*Imagined Cosmic Landmark* + real-world inspiration), `?rm=1` parity, and in-page WCAG/ARIA DOM audit (`0` violations) verified in `tests/browser/minimalist-shell-a11y.spec.ts`. |
| 7 | **Engineering Quality & Security** | Tier 1 (Local & CI) | **PASS** | `npm run check` PASS: Prettier (`format:check`), ESLint (`lint`), `tsc --noEmit` (`exactOptionalPropertyTypes` + `noUncheckedIndexedAccess`), Vitest (`10` unit files / `51` unit tests including `deploymentContract.test.ts`, `universeGraph.test.ts`, `checkNoTestHook.test.ts`), Vite production build (`24.51 kB` gzipped, no source maps), `check:command-surface`, `check:status-honesty`, and `check:no-test-hook` PASS (zero `__ATLAS_APP__` hook in production bundle). Zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` in runtime code. `npm audit --audit-level=high` PASS (`exit 0`, re-checked 2026-12-08; must be re-checked at every certification). Static deployment contract (`public/_redirects`, `public/404.html`) verified. Annotated archival tag `archive/v1-relativistic-simulator-d699e11` verified at `d699e11`. |
| 8 | **Release Verification** | Local + GitHub CI & Codex Review | **IN PROGRESS (Local Gates PASS; Hosted PR/Codex Loop Pending Push)** | Completed Changes 1–5 synced and archived into `openspec/specs/` via native OpenSpec CLI; `openspec validate --all --strict` and `openspec validate --archived --strict` PASS; Change 6 remains active until Tier 4 physical-device qualification closes. Independent adversarial diff review, branch/tag push, hosted CI run (`quality` + `browser-smoke` + `dependency-review`), and GitHub `@codex review` remediation loop execute in the final PR delivery step. |

---

## 3. Detailed Local Benchmark & Gate Evidence

### 3.1 Static, Unit & Asset Gates

| Gate | Command | Result |
| --- | --- | --- |
| Aggregate repository check | `npm run check` | **PASS** — Prettier, ESLint, `tsc --noEmit`, 10 unit files / 51 unit tests, Vite build (`dist/assets/index-*.js` = `86.19 kB` raw / **`24.51 kB` gzipped**), `check:command-surface`, `check:status-honesty`, `check:no-test-hook` (1 JS asset) |
| High/Critical dependency audit | `npm audit --audit-level=high` | **PASS** — `exit 0` (`0` High, `0` Critical; dated 2026-12-08 — re-check at every certification) |
| Offline asset manifest & budget | `python tools/asset-pipeline/process_assets.py --verify-only` | **PASS** — `32/32` accepted assets, `13.54 MB / 30.00 MB` combined cap |
| Strict OpenSpec validation | `openspec validate --all --strict && openspec validate --archived --strict` | **PASS** — `exit 0` |
| Full local Playwright 2.5D suite | `npm run e2e` | **PASS** — `14/14` tests across all 6 browser specs (`compositor-25d`, `vertical-slice-gate`, `vertical-slice-matrix`, `minimalist-shell-a11y`, `universe-10-scenes`, `soak-and-perf`) |
| Archival v1 recovery tag | `git rev-parse archive/v1-relativistic-simulator-d699e11^{commit}` | **PASS** — resolves to `d699e11` |

### 3.2 Multi-Engine Performance Matrix (Local Windows 11 Host — Tier 2 / Tier 3)

| Engine & Mode | Tier Classification | Startup (Cold) | rAF p95 | CPU p95 | Long Tasks (>50 ms) | Active VRAM | Console / WebGL Errors |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Microsoft Edge (GPU, `balanced`, Fast-4G)** | Tier 3 (Real Browser) + Tier 2 (Fast-4G) | `989–1030 ms` | `6.20 ms` | `0.20 ms` | `0` | `9.84 MB` | `0` |
| **Chromium SwiftShader (Software WebGL2, `economy`)** | Tier 2 (Software Emulation) | — | `16.8–33.2 ms` | — | `0` | `5.21 MB` | `0` |
| **Mozilla Firefox (`balanced`)** | Tier 3 (Real Browser) | `990 ms` | `12.12 ms` | `1.00 ms` | `0` | — | `0` |
| **Playwright WebKit (`balanced`, Windows)** | Tier 2 (Safari-Engine Proxy) | `678 ms` | `24–33 ms` | `1.00 ms` | `0` | — | `0` |

---

## 4. Tier 4 Owner-Assisted Physical Device Verification Checklist (`PENDING`)

Physical **MacBook Air M5 (macOS Safari)** and physical **iPhone 16 Pro (iOS Safari)** hardware are unavailable on the local Windows 11 host. Status remains **`PENDING (Owner-Assisted Physical Device Qualification)`** until the owner executes the checklist below and records actual observations.

### 4.1 MacBook Air M5 — macOS Safari (`PENDING`)

1. **Boot & WebGL2 Visual Parity:** Open `/` (`astral-chart`) and traverse all 3 scales (`astral-chart` → `obsidian-rift` → `eventide-maw`, plus `ember-reach` and `aethel-veil` branches). Confirm crisp multi-layer parallax, zero exposed borders at pan/zoom limits, and no black/corrupted textures.
2. **Canvas 2D Fallback Parity:** Open `/?backend=canvas2d` and confirm matching framing, parallax, and transitions with zero console errors.
3. **Trackpad & Keyboard Navigation:** Verify smooth trackpad pan/pinch-zoom, `K` Wayfinder open/search/single-`Escape` dismiss, `Escape` Up navigation, arrows/`+`/`-`/`0` camera controls, and Settings tier switching without focus loss.
4. **Reduced Motion & Hide-UI Recovery:** Open `/?rm=1` (or enable macOS Reduce Motion), confirm `180 ms` crossfade and static resting state; press `H` to hide UI and confirm the `Show UI` recovery pill restores HUD cleanly.
5. **VRAM & Session Stability:** Perform 10+ consecutive scene transitions across all regions/destinations and confirm smooth responsiveness with zero Safari tab reloads or WebGL context-loss hangs.

### 4.2 iPhone 16 Pro — iOS Safari (`PENDING`)

1. **Touch & Pinch Ergonomics:** Open `/` on iOS Safari; verify responsive single-finger drag panning, two-finger pinch zoom, and tap navigation across hotspots (`>= 44 px` touch targets) without accidental page scroll or rubber-banding glitches.
2. **Orientation Changes:** Rotate between portrait (`390×844` class) and landscape (`844×390` class) across overview, region, and destination scenes; confirm full-bleed canvas resize, zero horizontal overflow, and readable unobscured HUD controls.
3. **WebGL2 & Canvas 2D Parity:** Confirm default WebGL2 rendering and `/?backend=canvas2d` fallback both render cleanly without banding, alpha halos, or clipped foreground sprites.
4. **VRAM & Thermal Stability (iOS Jetsam Guard):** Perform 10+ rapid scene hops across all 10 scenes; confirm single-scene GPU residency keeps memory stable with zero iOS Safari tab crashes or reloads.
5. **Reduced Motion & Hide-UI Recovery:** Verify `/?rm=1` (or iOS Reduce Motion) disables idle drift/parallax motion cleanly, and verify Hide-UI (`Show UI` pill) remains tappable and recoverable in both orientations.

---

## 5. Qualification Status & Delivery Policy

- **Current Verdict:** **`LOCALLY QUALIFIED / READY FOR OWNER DEVICE VERIFICATION`** (`PARTIALLY QUALIFIED` for full cross-platform release certification).
- **Merge Policy:** Merging into `main` requires all local/hosted quality gates, `browser-smoke`, and `@codex review` remediation to pass, PLUS either logged Tier 4 physical Apple evidence in §4 or an explicit owner merge waiver keeping Tier 4 tracked as an open follow-up.
- **Deployment Policy:** Public deployment remains separately unauthorized.
- **Historical v1 Reference:** Prior v1 relativistic black-hole simulator certification records are preserved verbatim at annotated tag `archive/v1-relativistic-simulator-d699e11`.
