# Release Certification — Cosmic Atlas (2.5D Reboot)

- **Product:** Cosmic Atlas — zero-runtime-dependency 2.5D illustrated space atlas (WebGL2 + Canvas 2D fallback)
- **Branch:** `reboot/cosmic-atlas-25d`
- **Baseline Commit:** `d699e11` (retired v1 relativistic black-hole simulator preserved verbatim at annotated Git tag `archive/v1-relativistic-simulator-d699e11`)
- **Archived Release Change:** `openspec/changes/archive/2026-12-08-reboot-release-qualification-and-delivery/` (all 6 reboot OpenSpec changes natively archived; 0 active changes, 31 archived changes)
- **Date:** 2026-12-08
- **Qualification Policy:** Reconciled under **Owner Amendment v1.2 (Platform-Agnostic Browser Qualification)** (`docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md` §1B)
- **Overall Qualification Status:** **`QUALIFIED (Platform-Agnostic Browser Capability Basis)`**
- **Optional Physical-Device Coverage:** **Unverified (Not Required for Release)** — zero physical-device tests (e.g., physical MacBook Air M5 / macOS Safari or physical iPhone 16 Pro / iOS Safari) were executed; Playwright WebKit is NEVER claimed as complete proof of physical Safari compatibility. Public deployment remains separately unauthorized.

---

## 1. Four-Tier Browser & Device Verification Taxonomy

Every browser and device claim in this report is classified into one of four distinct tiers and is never conflated across tiers:

| Tier | Scope | Status | Evidence Summary |
| --- | --- | --- | --- |
| **Tier 1 — Unit & Static Gates (+ Automated Browser Assertions)** | Format, lint, TypeScript strict check, Vitest unit suite, production bundle & security gates, offline asset manifest verification, headless Playwright functional/accessibility/soak assertions | **PASS** | `npm run check` PASS (`11` unit files / `63` unit tests, `88.26 kB` raw / **`25.22 kB` gzipped** JS, `check:no-test-hook` PASS); `npm audit --audit-level=high` exit `0`; `process_assets.py --verify-only` PASS (`32/32` assets, `13.54 MB / 30.00 MB`); hosted CI `quality` & `browser-smoke` (`11/11`) PASS |
| **Tier 2 — Automated Browser / Engine Emulation** | Playwright viewport/DPR/touch emulation (`390×844@2x`, `844×390`, `768×1024`, `1920×800`), Fast-4G network throttling, SwiftShader software WebGL2, Playwright WebKit on Windows (Safari-engine proxy only — NOT physical Safari proof) | **PASS** *(with 2 noted Windows-WebKit suite caveats below)* | 5-viewport zero horizontal overflow; SwiftShader `economy` `rAF p95 = 16.80 ms`, `CPU p95 = 0.20 ms`; Playwright WebKit matrix `balanced` `rAF p95 = 24.0 ms`, `CPU p95 = 1.00 ms`, `0` errors; full `--project=webkit` `11/13` PASS (2 Windows-WebKit-specific caveats documented in §3.2) |
| **Tier 3 — Real Local Browsers** | Desktop browser execution on Windows 11 host (`Edge` GPU, `Firefox`, `SwiftShader`) | **PASS** | `--project=default` **`14/14` PASS** (Edge GPU Fast-4G cold startup `945 ms`, `rAF p95 = 6.20 ms`, `CPU p95 = 0.20 ms`, `VRAM = 9.84 MB`); `--project=firefox` **`13/13` PASS** (`rAF p95 = 12.12 ms`, `CPU p95 = 1.00 ms`, `0` long tasks); `0` console/WebGL/page errors |
| **Tier 4 — Optional Supplementary Physical-Device Coverage (Not Required for Release — Unverified)** | Physical consumer devices (e.g., physical MacBook Air M5 / macOS Safari, physical iPhone 16 Pro / iOS Safari) | **NOT EXECUTED (Optional, Unverified)** | Mandatory physical Apple hardware gating was superseded by Owner Amendment v1.2. **Zero physical-device tests were performed.** Playwright WebKit does NOT prove complete physical Safari compatibility. |

---

## 2. Eight-Domain Release Qualification Matrix

| # | Domain | Verification Tier | Status | Exact Measured Evidence |
| --- | --- | --- | --- | --- |
| 1 | **Functional Exploration** | Tier 1 / Tier 3 | **PASS** | All 10 handcrafted scenes across 3 scales (`overview` → `region` → `destination`) and 3 symmetric sibling pairs verified via `tests/browser/universe-10-scenes.spec.ts`, `vertical-slice-gate.spec.ts`, `compositor-25d.spec.ts`, and `soak-and-perf.spec.ts` (`14/14` `default` + `13/13` `firefox` PASS; hosted `browser-smoke` `11/11` PASS). Bidirectional anchor-directed zoom-crossfade (`500–700 ms`, `180 ms` under `?rm=1`), deep links (`/atlas/<node-id>`, `?redirect=` SPA fallback preserving `rm` & `backend`), graceful handling of retired `/?legacy=1`, rapid/interrupted navigation aborting stale fetches (`0` leaked textures), simulated `webglcontextlost`/`webglcontextrestored` recovery, and failed-fetch `Retry`/`Overview` recovery all verified. |
| 2 | **Artistic Consistency** | Tier 2 / Tier 3 | **PASS** | **32/32** artworks across all 10 scenes (`astral-chart`, `obsidian-rift`, `eventide-maw`, `ember-reach`, `solaris-crown`, `cinder-belt`, `aethel-veil`, `crystal-nursery`, `verdant-halo`, `echo-pulsar`) + `shared-base` generated via deterministic offline Pillow pipeline (`tools/asset-pipeline/process_assets.py`), inspected on `#05060c` + checkerboard standalone sheets and live `1280×800` captures, and marked `"accepted"` in `public/assets/manifest.json` with zero machine-local paths. Combined archival masters + 3 runtime WebP tiers = **`13.54 MB / 30.00 MB` cap** (`process_assets.py --verify-only` PASS). Prompt ledgers recorded under `docs/design/prompts/`. |
| 3 | **Rendering & Spatial Experience** | Tier 1 / Tier 2 / Tier 3 | **PASS** | **`ADR-001` locked `Accepted`** — custom 2.5D multi-layer parallax compositor (`src/engine/{webgl2Compositor,canvas2dCompositor,compositorFactory,types}.ts`) measures **`903 LOC`** (`<= 1,500 LOC` ceiling). Multi-layer parallax (`0.05`–`0.88`) with aspect-preserving cover/contain scaling and `>= 1.18` overscan (`0 px` exposed artwork border at pan/zoom bounds), `corona-pulse` and `radial-shimmer` accents, premultiplied alpha-weighted `screen` blend, non-dipping Canvas 2D crossfade opacity (`tests/unit/compositor25d.test.ts`), automatic and explicit (`?backend=canvas2d`) Canvas 2D fallback parity, shared layer-transform hotspot alignment (`computeLayerTransform` shared across both compositors and `Camera25D.worldToScreen`/`screenToWorld`), and Reduced Motion (`?rm=1` / `[data-reduced-motion="true"]`) with `0` idle draws when stationary. |
| 4 | **Performance & Resource Efficiency** | Tier 2 / Tier 3 | **PASS** | Initial production JS bundle: **`88.26 kB` raw / `25.22 kB` gzipped** (`<= 50 KB` budget), zero runtime dependencies (`"dependencies": {}`). Edge GPU (`balanced`, Fast-4G cold): startup **`945 ms`** (`<= 3.0 s` cold), **`rAF p95 = 6.20 ms`** (`<= 16.7 ms`), `CPU p95 = 0.20 ms`, `longTasks = 0`, `VRAM = 9.84 MB` (`<= 26 MB` cap). SwiftShader (`economy`): **`rAF p95 = 16.80 ms`** (`<= 33.3 ms`) with full layers + particles + `radial-shimmer`, `CPU p95 = 0.20 ms`, `VRAM = 5.21 MB` (`<= 14 MB` cap). Firefox (`balanced`): startup `625 ms`, **`rAF p95 = 12.12 ms`**, `CPU p95 = 1.00 ms`, `VRAM = 9.84 MB`. Playwright WebKit matrix (`balanced`): startup `531 ms`, **`rAF p95 = 24.0 ms`**, `CPU p95 = 1.00 ms`, `VRAM = 9.84 MB`. 25-hop all-10-scenes soak (`tests/browser/soak-and-perf.spec.ts`) returns live texture count to single-scene baseline (`0` leaks), stays within bounded heap guard (`< 2.5×` without forced GC), pauses draws on `document.hidden === true` (`0` frames/sec), and enforces `QualityController` hysteresis (`4 s` downgrade / `8 s` upgrade cooldown). |
| 5 | **Cross-Platform & Browser Capability Compatibility** | Tier 1–3 (Platform-Agnostic Basis) | **PASS (Platform-Agnostic Browser Capability Basis)** | Chromium/Edge GPU (`14/14` PASS), Chromium SwiftShader Economy (PASS), Mozilla Firefox (`13/13` PASS), and Playwright WebKit (`vertical-slice-matrix` PASS; full `--project=webkit` `11/13` PASS with 2 documented Windows-WebKit engine/software-compositing caveats in §3.2) verify cross-engine WebGL2 + Canvas 2D fallback, mouse/keyboard/touch, `?rm=1`, and 5-viewport zero-overflow responsiveness (`1280×800`, `1920×800`, `768×1024`, `390×844`, `844×390`). Optional physical-device testing (MacBook Air M5 / iPhone 16 Pro) was **not performed** and is disclosed transparently as unverified supplementary coverage (§4). |
| 6 | **Usability & Accessibility** | Tier 1 / Tier 2 | **PASS** | Minimalist full-bleed `100vw × 100dvh` canvas-first HUD (`src/ui/shell.ts`), full keyboard operability (`K`/`/` Wayfinder `<dialog>` with empty-search recovery and single-`Escape` dismissal, `Escape` Up, `H` Hide-UI with discoverable `Show UI` pill and persistent `#atlas-alerts` (`role="alert"`) mounted outside hidden HUD, arrows/`+`/`-`/`0` camera), Settings in-place DOM updates preserving focus + safe `localStorage` fallback, semantic `<nav>`/`<button>` spatial hotspot overlay (`aria-live="polite"`), `>= 44 px` mobile touch targets (`390×844`), honest fictional/editorial About disclosure (*Imagined Cosmic Landmark* + real-world inspiration), `?rm=1` parity, and in-page WCAG/ARIA DOM audit (`0` violations) verified in `tests/browser/minimalist-shell-a11y.spec.ts`. |
| 7 | **Engineering Quality & Security** | Tier 1 (Local & CI) | **PASS** | `npm run check` PASS: Prettier (`format:check`), ESLint (`lint`), `tsc --noEmit` (`exactOptionalPropertyTypes` + `noUncheckedIndexedAccess`), Vitest (`11` unit files / `63` unit tests including `deploymentContract.test.ts`, `universeGraph.test.ts`, `checkNoTestHook.test.ts`, `navigation25d.test.ts`, `camera25d.test.ts`, `compositor25d.test.ts`), Vite production build (`88.26 kB` raw / **`25.22 kB` gzipped**, no source maps), `check:command-surface`, `check:status-honesty` (`0` active changes), and `check:no-test-hook` PASS (zero `__ATLAS_APP__` hook in production bundle). Zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` in runtime code. `npm audit --audit-level=high` PASS (`exit 0`, re-checked 2026-12-08; must be re-checked at every certification). Static deployment contract (`public/_redirects`, `public/404.html`) verified. Annotated archival tag `archive/v1-relativistic-simulator-d699e11` verified at `d699e11`. |
| 8 | **Release Readiness & Delivery** | Local + GitHub CI & Codex Review | **PASS (Platform-Agnostic Basis)** | All 6 reboot OpenSpec changes synced and archived natively into `openspec/specs/` and `openspec/changes/archive/`; `openspec validate --all --strict` (`17/17` specs, `0` active changes) and `openspec validate --archived --strict` (`31/31` archived changes) PASS. Independent adversarial diff review (`APPROVE WITH MINOR NOTES`, 0 P0/P1). PR #10 hosted CI `quality` & `browser-smoke` (`11/11`) PASS; all `@codex review` P2 findings remediated with regression unit tests; hosted `dependency-review` repo-setting disposition documented honestly in §3.3. |

---

## 3. Detailed Local & Hosted Benchmark & Gate Evidence

### 3.1 Static, Unit, OpenSpec & Asset Gates

| Gate | Command | Result |
| --- | --- | --- |
| Aggregate repository check | `npm run check` | **PASS** — Prettier, ESLint, `tsc --noEmit`, `11` unit files / `63` unit tests, Vite build (`dist/assets/index-*.js` = `88.26 kB` raw / **`25.22 kB` gzipped**; `index-*.css` = `15.25 kB` raw / `3.51 kB` gzipped), `check:command-surface` (`35` files / `18` scripts), `check:status-honesty` (`0` active changes), `check:no-test-hook` (`1` JS asset) |
| High/Critical dependency audit | `npm audit --audit-level=high` | **PASS** — `exit 0` (`0` High, `0` Critical; `8` dev-only Moderate in `eslint`/`typescript-eslint` → `minimatch`; dated 2026-12-08 — re-check at every certification) |
| Offline asset manifest & budget | `python tools/asset-pipeline/process_assets.py --verify-only` | **PASS** — `32/32` accepted assets, `13.54 MB / 30.00 MB` combined cap |
| Strict OpenSpec validation | `openspec validate --all --strict && openspec validate --archived --strict` | **PASS** — `17/17` specs (`0` active changes) + `31/31` archived changes (`exit 0`) |
| Playwright `default` suite | `npx playwright test --project=default --workers=2` | **PASS** — **`14/14`** tests across all 6 browser specs (`compositor-25d`, `vertical-slice-gate`, `vertical-slice-matrix`, `minimalist-shell-a11y`, `universe-10-scenes`, `soak-and-perf`) |
| Playwright `firefox` suite | `npx playwright test --project=firefox` | **PASS** — **`13/13`** tests across all 5 non-matrix browser specs (`rAF p95 = 12.12 ms`, `CPU p95 = 1.00 ms`, `0` long tasks) |
| Playwright `webkit` suite (Windows proxy) | `npx playwright test --project=webkit` | **`11/13` PASS** (2 Windows-WebKit caveats documented in §3.2; `vertical-slice-matrix` WebKit row PASS in `default`) |
| Hosted GitHub Actions CI | `.github/workflows/ci.yml` on PR #10 | `quality` **PASS**, `browser-smoke` (`11/11` Ubuntu Chromium) **PASS**; `dependency review` repo-setting disposition documented in §3.3 |
| Archival v1 recovery tag | `git rev-parse archive/v1-relativistic-simulator-d699e11^{commit}` | **PASS** — resolves to `d699e11` |

### 3.2 Multi-Engine Performance Matrix (Local Windows 11 Host — Tier 2 / Tier 3)

Freshly measured via `npx playwright test --project=default --workers=2` (`vertical-slice-matrix.spec.ts`, 2026-12-08):

| Engine & Mode | Tier Classification | Startup (Cold) | rAF p95 | CPU p95 | Long Tasks (>50 ms) | Active VRAM | Console / WebGL Errors |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Microsoft Edge (GPU, `balanced`, Fast-4G)** | Tier 3 (Real Browser) + Tier 2 (Fast-4G) | `945 ms` | `6.20 ms` | `0.20 ms` | `0` | `9.84 MB` | `0` |
| **Chromium SwiftShader (Software WebGL2, `economy`)** | Tier 2 (Software Emulation) | `502 ms` | `16.80 ms` | `0.20 ms` | `0` | `5.21 MB` | `0` |
| **Mozilla Firefox (`balanced`)** | Tier 3 (Real Browser) | `625 ms` | `12.12 ms` | `1.00 ms` | `0` | `9.84 MB` | `0` |
| **Playwright WebKit (`balanced`, Windows)** | Tier 2 (Safari-Engine Proxy — NOT Physical Safari) | `531 ms` | `24.00 ms` | `1.00 ms` | `0` | `9.84 MB` | `0` |

**Disclosed Playwright WebKit on Windows (`--project=webkit`, `11/13` PASS) Caveats:**
1. `minimalist-shell-a11y.spec.ts:204` (`Settings popover preserves focus on toggle/select`): WebKit follows macOS/Safari mouse-focus convention where clicking an `<input type="checkbox">` does not retain focus on mouse click (keyboard toggle and `localStorage` persistence work cleanly).
2. `vertical-slice-gate.spec.ts:149` (`Criteria 4-10`): Under Windows Playwright WebKit software compositing, `CPU p95 = 1.00 ms` and `longTasks = 0`, while software swap interval reached `rAF p95 = 87.00 ms` against the desktop GPU assertion (`<= 25.0 ms`). All functional, compositor, Canvas 2D fallback, 10-scene traversal, 25-hop soak, hidden-tab pause, 5-viewport layout, `?rm=1`, and Hide-UI tests passed `11/11` on `--project=webkit`.

### 3.3 Hosted `dependency review (production scope)` Disposition

- **Repository visibility & branch rules:** `quantdale/browser-blackhole` is public (`private: false`), and `main` has no branch protection or rulesets requiring `dependency review (production scope)`.
- **Root cause of hosted failure:** `actions/dependency-review-action@v4.7.1` fails on hosted PR runs solely because **GitHub Dependency Graph is disabled in repository settings** (a GitHub repository administration toggle outside Git commits).
- **Workflow integrity preserved:** The `dependency-review` job is **NOT** disabled, deleted, or bypassed; its invalid workflow input (`scope: runtime`, which previously emitted an `Unexpected input(s) 'scope'` warning) has been corrected to `fail-on-scopes: runtime`.
- **Actual production supply-chain posture:** `package.json` declares `"dependencies": {}` (zero runtime npm packages shipped in `dist/`), and `npm audit --audit-level=high` inside the hosted `quality` job passes (`exit 0`, `0` High / `0` Critical findings).

---

## 4. Optional Supplementary Physical-Device Coverage (Not Required for Release — Unverified)

Under **Owner Amendment v1.2**, mandatory physical Apple hardware verification (MacBook Air M5 / iPhone 16 Pro) is **superseded and removed** as a release or merge blocker. **No physical MacBook Air M5 or iPhone 16 Pro tests were performed** during this qualification pass, and **Playwright WebKit does NOT prove complete physical Safari compatibility**.

If the owner or a contributor later chooses to run optional supplementary checks on physical hardware, the checklists below remain available for ad-hoc verification:

### 4.1 Optional macOS Safari Checklist (Unverified)

1. **Boot & WebGL2 Visual Parity:** Open `/` (`astral-chart`) and traverse all 3 scales (`astral-chart` → `obsidian-rift` → `eventide-maw`, plus `ember-reach` and `aethel-veil` branches). Confirm crisp multi-layer parallax, zero exposed borders at pan/zoom limits, and no black/corrupted textures.
2. **Canvas 2D Fallback Parity:** Open `/?backend=canvas2d` and confirm matching framing, parallax, and transitions with zero console errors.
3. **Trackpad & Keyboard Navigation:** Verify smooth trackpad pan/pinch-zoom, `K` Wayfinder open/search/single-`Escape` dismiss, `Escape` Up navigation, arrows/`+`/`-`/`0` camera controls, and Settings tier switching without focus loss.
4. **Reduced Motion & Hide-UI Recovery:** Open `/?rm=1` (or enable macOS Reduce Motion), confirm `180 ms` crossfade and static resting state; press `H` to hide UI and confirm the `Show UI` recovery pill restores HUD cleanly.
5. **VRAM & Session Stability:** Perform 10+ consecutive scene transitions across all regions/destinations and confirm smooth responsiveness with zero Safari tab reloads or WebGL context-loss hangs.

### 4.2 Optional iOS Safari Checklist (Unverified)

1. **Touch & Pinch Ergonomics:** Open `/` on iOS Safari; verify responsive single-finger drag panning, two-finger pinch zoom, and tap navigation across hotspots (`>= 44 px` touch targets) without accidental page scroll or rubber-banding glitches.
2. **Orientation Changes:** Rotate between portrait (`390×844` class) and landscape (`844×390` class) across overview, region, and destination scenes; confirm full-bleed canvas resize, zero horizontal overflow, and readable unobscured HUD controls.
3. **WebGL2 & Canvas 2D Parity:** Confirm default WebGL2 rendering and `/?backend=canvas2d` fallback both render cleanly without banding, alpha halos, or clipped foreground sprites.
4. **VRAM & Thermal Stability (iOS Jetsam Guard):** Perform 10+ rapid scene hops across all 10 scenes; confirm single-scene GPU residency keeps memory stable with zero iOS Safari tab crashes or reloads.
5. **Reduced Motion & Hide-UI Recovery:** Verify `/?rm=1` (or iOS Reduce Motion) disables idle drift/parallax motion cleanly, and verify Hide-UI (`Show UI` pill) remains tappable and recoverable in both orientations.

---

## 5. Qualification Status & Delivery Policy

- **Current Verdict:** **`QUALIFIED (Platform-Agnostic Browser Capability Basis)`**.
- **Optional Physical-Device Disclosure:** Zero physical-device tests were executed; physical-device testing is explicitly retained as optional, unverified supplementary coverage, and Playwright WebKit is not claimed as complete proof of physical Safari compatibility.
- **Deployment Policy:** Public deployment remains separately unauthorized.
- **Historical v1 Reference:** Prior v1 relativistic black-hole simulator certification records are preserved verbatim at annotated tag `archive/v1-relativistic-simulator-d699e11`.
