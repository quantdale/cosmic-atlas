# Cosmic Atlas 2.5D Reboot — Canonical Master Plan & Roadmap

> **Closeout Status (2026-12-09): `PARKED — MAINTENANCE MODE`.**
> All six reboot OpenSpec changes (PR #10, merged at `d65a5bc`) and the post-merge remediation campaign (PR #11, merged at `ee7d99e`, clean final-head Codex review `7526406454`, post-merge `main` CI run `48128255424` 100% GREEN) are complete and accepted. Cosmic Atlas is the current product; the original v1 simulator remains recoverable via `archive/v1-relativistic-simulator-d699e11` (`d699e11`). No further broad implementation is currently authorized, and public deployment remains separately unauthorized. The Phase A planning record below is preserved intact as historical project governance.

> **Phase A Status (Historical): PLANNING ONLY — AWAITING EXPLICIT OWNER APPROVAL AT GATE A.**
> Zero product source code, executable tests, runtime dependencies, lockfiles, or production assets have been modified. The completed v1 relativistic hardening record in `docs/MASTER_PLAN.md` is preserved intact as historical evidence; this document is the single canonical master plan for the Cosmic Atlas 2.5D Product Reboot.
> **Recorded Owner Decisions below resolve planning questions ONLY; they do NOT authorize Phase B implementation.**

- **Immutable Plan Revision:** `COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended` (superseding `v1.0-initial-gate-a`)
- **Repository:** `quantdale/browser-blackhole` (`D:\Documents\tryPython\browser-blackhole`)
- **Verified Baseline SHA:** `d699e11e76405da41470a88be98d34bda3c6015c` (`main` = `origin/main` = `origin/HEAD`)
- **Remote Freshness:** **CURRENT** (clean working tree; verified via `git ls-remote origin`)
- **OpenSpec Toolchain:** `@fission-ai/openspec@1.9.0` (`spec-driven` schema)
- **Plan Date:** 2026-12-08

---

## 1. Executive Summary & 12-Decision Owner Charter Traceability

The owner has deliberately rejected the specialized Three.js/WebGPU astrophysical relativity simulator in favor of a **complete product reboot** into an accessible, visually appealing, **handcrafted, asset-driven 2.5D Interactive Spatial Cosmic Atlas**.

| # | Settled Owner Decision | Architectural Realization | Primary OpenSpec Change(s) | Qualification Gate |
|---|---|---|---|---|
| 1 | **C — Interactive Spatial Cosmic Atlas** | 3-scale connected destination graph (`astral-chart` → 3 regions → 6 hero destinations) with zoom-in/out & lateral sibling travel | Changes 1, 2, 4 | Domain 1 (Functional Exploration) |
| 2 | **B — Complete product reboot** | Greenfield TS/Vite architecture; zero obligation to keep Three.js/GR simulator; recoverable Git tag `archive/v1-relativistic-simulator-d699e11` before cutover | Changes 1, 5 | Domain 7 (Engineering Quality) |
| 3 | **C — Artistic cosmic exploration** | Imaginative spatial compression and fictional landmarks; explicit *"Imagined Cosmic Landmark"* vs *"Real-world inspiration"* disclosure | Changes 2, 3, 4 | Domain 2 (Artistic Consistency) |
| 4 | **B — Stylized cosmic fantasy** | Visual Bible *"Luminous Ink & Celestial Foil"* (`docs/design/COSMIC_ATLAS_VISUAL_BIBLE.md`), distinct regional palettes, Refero-grounded craft | Changes 2, 4 | Domain 2 (Artistic Consistency) |
| 5 | **D — Perceptually seamless hybrid exploration** | Independently loaded 2.5D scenes bridged by anchor-directed zoom + crossfade (`500–700 ms`; `180 ms` Reduced Motion) with consistent state & cancellation | Changes 1, 2, 3 | Domains 1 & 3 |
| 6 | **A — Handcrafted cosmic universe** | Finite 10-scene curated roster (`docs/design/LAUNCH_UNIVERSE_ROSTER.md`), zero procedural world generation, deterministic validated graph | Changes 1, 2, 4 | Domains 1 & 2 |
| 7 | **A — Minimalist immersive experience** | Full-bleed canvas, quiet floating pills, Wayfinder `<dialog>`, Hide-UI (`H`) with non-trapping recovery, no dashboards/progression/accounts | Change 3 | Domain 6 (Usability & A11y) |
| 8 | **B — Asset-driven 2.5D rendering** | Layered WebP artwork + bounded parallax + optional lightweight 2D fragment shimmer (`docs/adr/ADR-001-25d-rendering-foundation.md`, provisional) | Changes 1, 2 | Domain 3 (Rendering & Spatial) |
| 9 | **D — Adaptive performance-first cross-platform** | Provisional WebGL2 compositor + automatic Canvas 2D fallback; 3 quality tiers (`economy`/`balanced`/`high`) + `auto` hysteresis; no mandatory WebGPU/dGPU | Changes 1, 5 | Domains 4 & 5 |
| 10 | **D — Evidence-driven greenfield architecture** | Provisional choice grounded in empirical probe + trade-off analysis (`ADR-001`), confirmed or reconsidered at Change 2 Vertical Slice Gate | Changes 1, 2 | Domain 7 (Engineering Quality) |
| 11 | **D — Evidence-driven adaptive agent orchestration** | Central orchestrator owns contracts/integration; parallel per-region authoring after Vertical Slice gate; independent adversarial review | All Changes 1–6 | Domain 8 (Release Verification) |
| 12 | **D — Evidence-driven comprehensive qualification** | Eight mandatory release qualification domains (Directive §14A) + 4-tier verification taxonomy + strict OpenSpec + `@codex review` PR gate | Change 6 | Domain 8 (Release Verification) |

### 1A. Recorded Gate A Owner Decisions (Planning Resolutions Only — Not Implementation Authorization)

The following owner decisions are recorded as settled planning direction for Plan Revision `COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`:

1. **Launch Roster Approved:** Approved the 10-scene, 3-scale handcrafted launch roster (`astral-chart` → `ember-reach`, `aethel-veil`, `obsidian-rift` → 6 hero destinations).
2. **Vertical Slice Approved:** Approved the 3-scene vertical slice consisting of `astral-chart`, `obsidian-rift`, and `eventide-maw`.
3. **Rendering Architecture Conditionally Accepted (Provisional):** Conditionally accepted the proposed zero-dependency WebGL2 compositor with automatic Canvas 2D fallback (`docs/adr/ADR-001-25d-rendering-foundation.md`), subject to honest probe provenance, trade-off substantiation against PixiJS/Canvas 2D/simplified Three.js, and passing the Change 2 Vertical-Slice Architecture Confirmation Gate.
4. **Asset Pipeline Approved With Safeguards:** Approved the Antigravity `image-generator` + local Python 3.13 / Pillow 12.0.0 WebP asset-processing pipeline (`docs/design/ASSET_PIPELINE_SPEC.md`), subject to explicit quota/cost safeguards (distinguishing zero additional monetary cost from subscription quota consumption), full provenance/prompt/model/checksum tracking, durable committed archival WebP masters (`assets/masters/`), and zero placeholder/defective production acceptance.
5. **Recoverable Cutover & Spec Retirement Approved:** Approved creating annotated tag `archive/v1-relativistic-simulator-d699e11`, retiring the 8 obsolete physics/3D canonical specs, and retiring the superseded `spatial-atlas-continuous-navigation` (0/123) proposal, subject to verified preservation of relevant prior work and Git history.
6. **External Physical Apple Hardware Boundary Approved *(Superseded by Amendment v1.2)*:** Initially recorded an external verification boundary for physical MacBook Air M5 and iPhone 16 Pro devices; **superseded by Owner Amendment v1.2 (2026-12-08)** below, which retired mandatory physical-device release blocking in favor of platform-agnostic browser-capability qualification while retaining physical devices as optional, unverified supplementary coverage.

### 1B. Amendment v1.2 — Owner Platform-Agnostic Release Qualification Correction (2026-12-08)

By binding owner policy amendment (`Amendment v1.2`, superseding the mandatory physical-device blocker clauses of `COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`):

- Cosmic Atlas is a **browser-native, platform-agnostic application**.
- Mandatory physical Apple hardware verification (MacBook Air M5, iPhone 16 Pro, Apple Silicon, and owner-assisted physical-device release/merge gates) is **superseded and removed** as a release or merge blocker, without introducing any other mandatory hardware-model blocker.
- Comprehensive **browser-capability qualification** remains mandatory: Chromium/Edge, Firefox, Playwright WebKit, desktop/tablet/mobile viewports, mouse/keyboard/touch interaction, WebGL2 + automatic Canvas 2D fallback, adaptive quality, context loss/restoration, reduced motion, constrained software rendering (SwiftShader), and static hosting contract verification.
- Unperformed physical-device testing is explicitly and honestly documented as **optional, unverified supplementary coverage** (zero physical-device tests were executed, and Playwright WebKit is NEVER claimed as complete proof of physical Safari compatibility).

---

## 2. Repository Forensics, Branches & User-Work Preservation

- **Current Branch & HEAD:** `main` at `d699e11e76405da41470a88be98d34bda3c6015c` (`feat(ui): rebuild Cosmic Atlas as Orbital Playground`).
- **Branches & Stash (All preserved untouched in Phase A):**
  - `design/orbital-playground` (`d699e11`), `visual-fidelity/agn-jet-volume` (`54d071f`), `visual-fidelity/agn-nuclear-disk-photosphere` (`1b01b7e`), `visual-fidelity/kerr-magenta-band-diagnostics` (`b40ea33`): all merged ancestors of `main` (`ahead=0`).
  - `phase0/specification-baseline-hygiene` (`7a5df84`, open draft PR #7, 1 commit ahead): superseded by archived `2026-10-17-specification-baseline-hygiene` on `main`; preserve untouched.
  - Open Dependabot GitHub Actions PRs: #3 (`actions/checkout` 7.0.1), #6 (`actions/upload-artifact` 7.0.2), #8 (`actions/dependency-review-action` 5.0.1), #9 (`actions/setup-node` 7.2.0).
  - Local stash `stash@{0}` (`phase0-wip-at-c0ee5f5`, 11 OpenSpec files): superseded; preserve untouched.
- **Recoverable Cutover Guarantee (Phase B):** Before deleting legacy v1 simulator files in Change 5, create annotated Git tag `archive/v1-relativistic-simulator-d699e11` at `d699e11` and develop on dedicated branch `reboot/cosmic-atlas-25d` integrated via PR.

---

## 3. Repository Coverage Map (Baseline `d699e11`)

| Area | Files | Approx LOC / Size | Inspection Depth | Current Role |
|---|---:|---:|---|---|
| Root configs & entry (`index.html`, `package.json`, Vite/TS/ESLint/Playwright/hosting) | 19 | 3,646 LOC | Deep read | Static SPA build, test & host configs |
| `src/main.ts` & `src/app/` | 8 | 3,561 LOC | Deep read | Dual boot (`?legacy=1` M0 + `atlasApp.ts` 1,815 LOC) |
| `src/atlas/` | 20 | 9,363 LOC | Deep read | Host, routes, state, transitions, governor, ResourceManager |
| `src/ui/` | 10 | 2,879 LOC | Deep read | Pure-DOM UI kit, Orbital Playground CSS, gallery `<dialog>`, BBH waveform |
| `src/renderer/` & `src/camera/` | 21 | 8,425 LOC | Deep + structural | 15 Three.js/WebGPU/TSL 3D modules + 6 pure TS helpers (`ResourceScope`, `renderSize`, `ResizeController`) |
| `src/shaders/` & `src/physics/` | 8 | 1,847 LOC | Structural | TSL shaders, Schwarzschild/GR math |
| `src/phenomena/` | 75 | 24,149 LOC | Structural + targeted | 7 relativistic 3D destination modules + reusable `assetTransfer.ts` |
| `public/` | 11 | 6.65 MB | Deep read (configs) | `_redirects`, `404.html` + 6.65 MB binary physics LUTs/datasets |
| `tools/` & `scripts/` | 47 | 10,311 LOC | Deep (checks) + structural | LUT/Python generators + 12 benchmarks + 5 CI check scripts |
| `tests/unit/` & `tests/browser/` | 191 | 27,161 LOC + 8.18 MB PNGs | Structural + targeted | 74 unit test files (820 tests), 51 Playwright specs, 59 golden PNGs |
| `docs/`, `openspec/`, `.agent/`, `.github/` | 241+ | ~35,000 LOC | Deep read (governance/specs) | 19 canonical specs, 25 archived changes, 1 unstarted change (`spatial-atlas-continuous-navigation`), CI workflow |

---

## 4. Legacy-to-Target Disposition Matrix

| Capability / Path | Disposition | Rationale & Migration Impact |
|---|---|---|
| `src/renderer/renderSize.ts`, `ResizeController.ts`, `src/phenomena/shared/assetTransfer.ts` | **RETAIN** (relocate) | Zero Three.js; ideal for DPR-capped 2.5D canvas sizing and streaming asset fetch progress. |
| `src/renderer/shared/ResourceScope.ts`, `src/atlas/ResourceManager.ts` | **ADAPT** | Pure TS deterministic reverse-order disposal + bounded LRU cache; replace 3D `ResourceKind` enum with 2.5D `texture`/`imageBitmap`/`listener`/`timer`/`pendingFetch`. |
| `src/atlas/routes.ts`, `src/atlas/navigation.ts` | **ADAPT** | Pure TS loop-free History API routing; add `import.meta.env.BASE_URL` sub-path support and 3-scale node routes (`/atlas`, `/atlas/<node-id>`). |
| `src/ui/tokens.css`, `src/ui/atlas/components.ts`, `destinationGallery.ts`, `util.ts` | **ADAPT** | Proven zero-`innerHTML`, 0-axe-violation DOM kit & `<dialog>` Wayfinder; drop pinned `73 px` topbar / `307 px` sidebar geometry and scientific fidelity badges. |
| `vercel.json`, `netlify.toml`, `public/_redirects`, `public/404.html`, `tests/unit/deploymentContract.test.ts` | **ADAPT** | Retain static-host contract; add `.webp`/`.avif`/`.woff2`/`.ktx2` to `_redirects`; fix `404.html` pathname loss; remove `luts/` references. |
| `scripts/build-e2e.mjs`, `check-smoke-coverage.mjs`, `check-change-status-honesty.mjs`, `check-no-test-hook.mjs`, `check-command-surface.mjs` | **ADAPT** | Retain build-time test-hook gate & skip/status honesty; fix `check-no-test-hook.mjs` minified regex bug (F-02); scope `check-command-surface.mjs` so archived v1 docs do not block script cleanup (F-06). |
| `index.html`, `src/main.ts`, `src/app/atlasApp.ts`, `src/atlas/host.ts`, `TransitionDirector.ts`, `atlasState.ts`, `governor.ts` | **REPLACE** | Rebuild cleanly for 2.5D compositor, bounded parallax camera, minimalist HUD, and 3-tier quality controller. Zero `localStorage` data existed in v1; gracefully ignore legacy URL query keys (`tb`, `mode`, `dc`) while honoring `rm=1`. |
| `src/app/App.ts`, `state.ts`, `presets.ts`, `testHooks.ts`, `src/physics/*`, `src/shaders/*`, `src/camera/*`, `src/phenomena/*` (except `assetTransfer.ts`), 3D `src/renderer/*`, `src/ui/atlas/waveformPanel.ts`, `public/data/*`, `public/luts/*`, `tools/generate-luts/*`, `tools/cosmic-data/*`, `scripts/bench-*`, `scripts/capture-*`, `scripts/probe-kerr-*`, `scripts/check-shared-shader-boundary.mjs`, 59 legacy golden PNGs, `three` & `@types/three` | **RETIRE** | Superseded v1 3D relativistic simulator stack (eliminates ~40,000 LOC, 1.33 MB initial JS, 6.65 MB binary physics assets, 8.18 MB legacy goldens). Removed cleanly in Change 5 after recoverable Git tag. |
| **Canonical Specs (`openspec/specs/`) — 2 RETAIN:** `specification-hygiene`, `benchmark-harness-integrity` | **RETAIN** | Domain-agnostic OpenSpec governance and benchmark integrity (stray trailing lines in `benchmark-harness-integrity` cleaned in Change 5 Task 2.3). |
| **Canonical Specs — 9 ADAPT/MODIFY:** `atlas-error-reporting`, `atlas-terminal-state-visibility`, `ci-release-readiness`, `destination-control-integrity`, `repository-integrity`, `static-deployment-contract`, `verification-gate-integrity`, `rendering-quality-authority`, `whole-atlas-performance` | **ADAPT** | Strip 3D/WebGPU/GR/Python clauses via formal delta specs in Changes 1, 3, 5, 6 while retaining truthfulness, security, static-host, and non-vacuous test invariants. |
| **Canonical Specs — 8 RETIRE/REMOVE:** `cinematic-visual-fidelity`, `galaxy-collision`, `kerr-photon-initialization`, `neutron-star-surface-lensing`, `reference-ray-oracle`, `shared-module-legacy-boundary`, `shared-renderer-services`, `temperature-color-laws` | **RETIRE** | 100% bound to the retired v1 relativistic 3D simulator; formally removed via delta specs in Change 5. |
| **Active Unstarted Change:** `openspec/changes/spatial-atlas-continuous-navigation` (0/123) | **RETIRE / SUPERSEDE** | Designed to wrap v1 3D GR renderers in ICRF astronomical coordinates; conflicts with 2.5D artistic charter. Cleanly removed in Change 5 after verifying preservation in Git history so `openspec validate --archived --strict` stays green. |

---

## 5. Baseline Verification Results, Exact Security Advisories & Findings Register (`d699e11`)

### 5.1 Baseline Build, Test & OpenSpec Evidence
- `npm run check`: **PASS** (exit 0 — Prettier, ESLint, `tsc --noEmit`, 74 unit files / 820 tests, Vite `8.2.4` build in 937 ms: `dist/` `8.07 MB` total, `1.53 MB` JS including `three.webgpu` `1,033 kB` raw / `283.6 kB` gzip; `check:command-surface` 232 files / 42 scripts, `check:status-honesty`, `check:shader-boundary`, `check:no-test-hook`).
- `openspec validate --all --strict`: **PASS** (20/20 baseline; 26/26 with 6 new Phase A changes); `openspec validate --archived --strict`: **PASS** (25/25).
- `npm audit --audit-level=high`: **FAIL (exit 1)** — `12` total advisories (`1` critical, `0` high top-level / 2 high transitive under `cross-spawn`, `11` moderate).

### 5.2 Exact Verified Dependency-Security Advisories (`npm audit --json` + `npm ls`)

All 3 vulnerable packages are **`devDependencies`-only** (zero presence in production `dist/`), but `cross-spawn@7.0.6` **blocks CI today** (`npm audit --audit-level=high` exits 1) and affects Windows developer/CI tooling:

| Package & Version | Exact Dependency Path (`npm ls`) | Advisory IDs & Severity | Affected Range / CVSS | Applicability to 2.5D Reboot & Action |
|---|---|---|---|---|
| `cross-spawn@7.0.6` | `eslint@10.8.1 → cross-spawn@7.0.6` | `GHSA-ghv9-86vm-4v8m` (**Critical**, Windows batch cmd injection); `GHSA-m6qr-m48x-3xhh` (**High**, Windows backslash arg injection); `GHSA-w3gc-668g-rf8f` (**High**, CVSS `8.1`, Windows cmd injection) | `>=7.0.0 <7.1.1` | **CI-blocking & applicable** (`eslint` retained in reboot). Mandatory lockfile remediation to `cross-spawn >= 7.1.1` in Change 1. |
| `@vitest/mocker@4.1.11` | `vitest@4.1.11 → @vitest/mocker@4.1.11` | `GHSA-qxg6-89mg-rqv8` (**Moderate**, CVSS `4.7`, manual mock registration); `GHSA-xp26-3454-mjgp` (**Moderate**, CVSS `5.9`, Windows backslash allowlist bypass) | `>=2.1.0-beta.7 <4.1.12` | Dev-only (`vitest` retained; zero `dist/` exposure). Non-blocking for `--audit-level=high`; patch `vitest` pin to `4.1.12` in Change 1. |
| `minimatch@10.2.6` | `eslint@10.8.1 → minimatch@10.2.6`; `eslint@10.8.1 → @eslint/config-array@0.23.5 → minimatch@10.2.6`; `typescript-eslint@8.67.0 → @typescript-eslint/typescript-estree@8.67.0 → minimatch@10.2.6` | `GHSA-g3hv-75wg-m249` (**Moderate**, globparts ReDoS); `GHSA-c859-jr93-m5j4` (**Moderate**, CVSS `5.4`, `minimatch.escape()` mismatch) | `>=7.0.0 <=11.0.7` | Dev-only (`eslint`/`typescript-eslint` retained; zero `dist/` exposure). Non-blocking for `--audit-level=high`; track non-breaking upstream pin alignment (`typescript-eslint@8.75.0` / `eslint`). |

### 5.3 Prioritized Findings-to-OpenSpec-to-Acceptance Traceability

| ID | Sev | Status | Affected Paths / Symbols | Remedy Summary | OpenSpec Change | Acceptance Criterion |
|---|---|---|---|---|---|---|
| **F-01** | **P0** | Confirmed | `package-lock.json` (`cross-spawn@7.0.6`, `@vitest/mocker@4.1.11`, `minimatch@10.2.6`) | Remediate `cross-spawn >= 7.1.1` & bump `vitest@4.1.12` (see §5.2). | Change 1 | `npm audit --audit-level=high` exits `0`. |
| **F-02** | **P0** | Confirmed | `scripts/check-no-test-hook.mjs:37`, `src/main.ts:50`, `src/app/testHooks.ts:44` | Fix minified hook detector; remove unconditional `__BLACKHOLE_APP__` & `__BLACKHOLE_TEST__`. | Changes 1 & 3 | Negative unit test proves leaked hook fails; `npm run check:no-test-hook` passes on `npm run build`. |
| **F-03** | **P1** | Confirmed | `src/main.ts:23,33,38`, `src/atlas/routes.ts:37,151,199`, `public/404.html:55–57`, `public/_redirects` | Make routing `BASE_URL`-aware; preserve pathname in `404.html`; add `.webp`/`.avif`/`.woff2`/`.ktx2` to `_redirects`. | Change 1 | `deploymentContract.test.ts` proves `.webp` returns `404` & sub-path deep links resolve. |
| **F-04** | **P1** | Confirmed | `src/app/atlasApp.ts:670–724,1540–1542`, `src/ui/atlas/atlasPanel.css:1236–1244` | Set `data-reduced-motion="true"` on `#app` for OS/manual/`?rm=1`; mutate controls in place so `<label for>` never drops focus. | Change 3 | Playwright verifies `?rm=1` stops CSS+canvas motion & focus stays locked across updates. |
| **F-05** | **P1** | Confirmed | `package.json` (`three@0.185.1`), `src/phenomena/*`, `src/renderer/*`, `public/data/*`, `public/luts/*` | Replace with provisional 2.5D compositor (`ADR-001`) & 10 handcrafted scenes; retire v1 stack after archival tag. | Changes 1, 2, 4, 5 | Initial production JS `<= 50 KB` gzip; `three` removed; 10 scenes qualified. |
| **F-06** | **P1** | Confirmed | `.github/workflows/ci.yml`, `scripts/check-command-surface.mjs`, `check-shared-shader-boundary.mjs`, `AGENTS.md`, `openspec/project.md` | Scope `check-command-surface.mjs` past immutable archives; remove `check:shader-boundary`, Python GC1 & `?legacy=1` smoke; update governance docs; remove unstarted `spatial-atlas-continuous-navigation`. | Changes 5 & 6 | `npm run check`, `openspec validate --all --strict`, `--archived --strict`, and hosted CI green. |
| **F-07** | **P2** | Confirmed | `src/app/atlasApp.ts:1881`, `scripts/coverage-report.mjs:71`, `src/atlas/atlasState.ts:193`, `openspec/specs/benchmark-harness-integrity/spec.md:195` | Clean lifecycle disposal in new shell; normalize Windows slashes in `coverage-report.mjs`; remove stray spec trailing lines. | Changes 1, 3, 5 | Zero timer/subscription leaks; `coverage-report.mjs` classifies Windows paths accurately. |
| **F-08** | **P2** | Confirmed *(Amended by v1.2)* | Local Playwright cache (`webkit-2203` vs `webkit-2336`), Windows 11 host | Install Playwright `webkit-2336` in Phase B; *(Superseded by Amendment v1.2: mandatory physical MacBook Air M5 / iPhone 16 Pro blocker retired — physical-device testing retained as optional, unverified supplementary coverage)*. | Changes 5 & 6 | Local Chromium/Edge/Firefox/Playwright-WebKit automated & emulated checks pass; optional physical-device testing honestly disclosed as unverified. |

---

## 6. Measurable Performance, Memory & 4-Tier Cross-Platform Verification Contract

### 6.1 Quality-Tier Budgets

| Tier | Max DPR | Backing Cap | Frame Pacing Target (5 s window) | Wire Budget / Scene | Decoded VRAM / Scene | Peak Transition VRAM (2 Scenes) | Max Layers / Particles |
|---|---:|---:|---|---:|---:|---:|---|
| **Economy** | `1.0×` | `960×540` / `720p` | ≥ 30 FPS (`rAF p95 ≤ 33.3 ms`, `CPU p95 ≤ 8 ms`) | ≤ 450 KB | ≤ 14 MB | ≤ 28 MB | ≤ 5 / 40 |
| **Balanced** (Default) | `1.5×` | `1920×1080` | ≥ 60 FPS (`rAF p95 ≤ 16.7 ms`, `CPU p95 ≤ 5 ms`) | ≤ 950 KB | ≤ 26 MB | ≤ 52 MB | ≤ 7 / 100 |
| **High** | `2.0×` | `2560×1440` | ≥ 60 FPS (`rAF p95 ≤ 16.7 ms`, `CPU p95 ≤ 5 ms`) | ≤ 1.8 MB | ≤ 44 MB | ≤ 88 MB | ≤ 8 / 160 |

- **Initial JS Bundle:** `<= 50 KB` gzipped total entry + compositor + UI shell.
- **First Meaningful Interaction (`astral-chart`):** `<= 1.5 s` warm / `<= 3.0 s` cold on emulated Fast-4G (`10 Mbps / 40 ms RTT`, measured separately per cache state).
- **Transitions & Soak:** `500–700 ms` (`180 ms` Reduced Motion); `0` main-thread long tasks (`> 50 ms`) during swap; 25-hop traversal soak returns live `ResourceScope` texture count to single-scene baseline with JS heap delta `<= ±15%`.
- **Adaptive Quality Stability:** Hysteresis `4 s` downgrade / `8 s` upgrade cooldown; zero oscillation; manual override survives transitions; Reduced Motion independent of graphics tier; `document.hidden === true` stops rAF (`0` frames/sec).

### 6.2 Four-Tier Browser & Device Verification Taxonomy

Qualification reports MUST explicitly classify every browser/device result into one of four distinct tiers and NEVER conflate them:

1. **Tier 1 — Automated Browser Testing:** Headless Playwright functional, accessibility (`axe-core`), cancellation, context-loss, and soak assertions.
2. **Tier 2 — Browser-Engine Emulation:** Playwright viewport/DPR/touch emulation (`390×844@2x`, `844×390`, `768×1024`, `1920×800`), 4× CPU & Fast-4G network throttling, SwiftShader software WebGL2, and Playwright WebKit on Windows (Safari-engine proxy only — NOT physical iOS/macOS proof).
3. **Tier 3 — Actual Local Browser Execution:** Real desktop browser execution (Edge, Chrome, Firefox) on this Windows 11 host (`i5-13500HX`, Intel UHD integrated GPU & RTX 4050).
4. **Tier 4 — Optional Supplementary Physical-Device Coverage *(Superseded as Mandatory Blocker by Amendment v1.2 — Unverified)*:** Physical consumer devices (originally tracked for MacBook Air M5 macOS Safari and iPhone 16 Pro iOS Safari) are **optional supplementary coverage**, not required for release or merge. Zero physical-device tests were executed; unperformed physical checks are never labeled verified, and Playwright WebKit is never conflated with physical Safari.

---

## 7. OpenSpec Change Dependency Graph & Vertical-Slice Continuation Gate

```mermaid
flowchart TD
    C1["1. reboot-foundation-and-compositor"]
    C2["2. reboot-art-pipeline-and-vertical-slice\n★ VERTICAL-SLICE CONTINUATION GATE (11 CRITERIA) ★"]
    C3["3. reboot-minimalist-shell-and-accessibility"]
    C4["4. reboot-handcrafted-universe-expansion"]
    C5["5. reboot-adaptive-perf-and-legacy-cutover"]
    C6["6. reboot-release-qualification-and-delivery"]

    C1 --> C2
    C2 --> C3
    C2 --> C4
    C3 --> C5
    C4 --> C5
    C5 --> C6
```

### 7A. Vertical-Slice Continuation Gate (`astral-chart` → `obsidian-rift` → `eventide-maw`)

Change 2 MUST pass ALL **11 measurable acceptance criteria** on real rendered Vertical Slice artwork before Change 4 begins:

| # | Dimension | Measurable Threshold & Procedure | Test Environment & Required Evidence |
|---|---|---|---|
| 1 | **Artistic quality & consistency** | All ~11 artworks match `COSMIC_ATLAS_VISUAL_BIBLE.md` regional palettes, zero placeholders/watermarks/baked text/cutout halos; all manifest statuses `"accepted"`. | Standalone inspection on `#05060c` & checkerboard; recorded in `public/assets/manifest.json`. |
| 2 | **Actual rendered scene inspection** | Screenshots of all 3 scenes at arrival, panned-to-bounds, and zoomed states across `economy`/`balanced`/`high` visually inspected and free of seams/banding/clipping. | Playwright captures at `1280×800`, `1920×800`, `390×844`; indexed PNG evidence pack. |
| 3 | **Parallax & depth composition** | Multi-layer parallax (`0.05`–`0.88`) visibly separates depth planes during pan/zoom; `0 px` exposed artwork border across all bounds (`overscan >= 1.18`). | Automated edge-coverage check + visual capture at max pan/zoom bounds. |
| 4 | **Seamless 3-scale navigation** | Bidirectional `astral-chart` ↔ `obsidian-rift` ↔ `eventide-maw` anchor-directed zoom-crossfade (`500–700 ms`, `180 ms` Reduced Motion) with consistent selected state & URL sync. | Playwright E2E traversal across all forward & back/Up paths. |
| 5 | **Frame pacing & sustained perf** | 5 s continuous pan/zoom window: `balanced` `rAF p95 <= 16.7 ms` / `CPU p95 <= 5 ms` (Edge Intel UHD & Firefox); `economy` `rAF p95 <= 33.3 ms` (SwiftShader) WITH full layers + particles + `radial-shimmer`. | JSON telemetry records on Edge GPU, Firefox Desktop, and Chromium SwiftShader. |
| 6 | **Startup & transition latency** | First interactive frame of `astral-chart` `<= 1.5 s` warm / `<= 3.0 s` cold (emulated Fast-4G); `0` main-thread long tasks `> 50 ms` during transition swap. | Playwright PerformanceObserver (`longtask`) + navigation timing record. |
| 7 | **Memory, peak VRAM & wire budgets** | Each scene `<= 450 KB / 14 MB` (`economy`), `<= 950 KB / 26 MB` (`balanced`), `<= 1.8 MB / 44 MB` (`high`); peak 2-scene transition VRAM `<= 2×` active tier cap; `assets/masters/` + `public/assets/scenes/` within cap. | `process_assets.py` budget report + runtime `ResourceScope` VRAM accounting log. |
| 8 | **Repeated nav, cancel, disposal & recovery** | 15-hop rapid/interrupted traversal aborts stale fetches, returns live `ResourceScope` texture count to baseline (`0` leaked textures), recovers from simulated `webglcontextlost` and failed asset fetch (`Retry` / `Overview`). | Playwright soak + fault-injection spec with console/WebGL error count = `0`. |
| 9 | **Adaptive quality & Canvas 2D fallback** | `QualityController` `4 s` down / `8 s` up hysteresis verified without oscillation; manual tier survives transitions; forced Canvas 2D fallback renders all 3 scenes cleanly with matching layout/parallax. | Unit + Playwright forced-Canvas-2D parity & quality-switch specs. |
| 10 | **Keyboard, mouse, touch & reduced motion** | Mouse drag/wheel, touch drag/pinch (`390×844` emulation), keyboard pan/zoom/Tab/Enter/Escape, and `?rm=1` (`data-reduced-motion="true"`, `180 ms` crossfade, `0` idle draw calls) all verified. | Playwright interaction & reduced-motion specs. |
| 11 | **Viewport, browser & ADR-001 confirmation** | Clean execution on `1280×800`, `1920×800`, `768×1024`, `390×844`, `844×390` across Edge/Chromium, Firefox, and Playwright WebKit; `src/engine/` compositor `<= 1,500 LOC` confirming provisional `ADR-001` (or triggering PixiJS v8 reconsideration). | Recorded Vertical Slice Gate Report in `.agent/STATE.md`. |

> **Autonomous Continuation Policy (Post-Gate A):**
> Once the owner grants implementation approval at Gate A, **passing all 11 criteria of this Vertical-Slice Continuation Gate authorizes autonomous continuation into Changes 3, 4, 5, and 6** without requesting another routine approval merely because the vertical slice is complete. Additional owner approval is required **ONLY** for material changes to approved architecture (e.g., pivoting from Custom WebGL2 to PixiJS v8), product requirements, launch scope, or external authorization/spending.

---

## 8. Eight-Domain Release Qualification Matrix & Delivery Policy

| Domain | Verification Method & Evidence | Verification Tier & Status Policy |
|---|---|---|
| 1. Functional Exploration | Playwright E2E across all 10 scenes, all paths, rapid/interrupted travel, asset-fail retry, resize, deep links, context loss | Tier 1 (Automated) — Local |
| 2. Artistic Consistency | Independent visual review of all 10 rendered scenes (arrival/panned/zoomed, 3 viewports, 3 tiers) + manifest provenance/masters | Tier 2/3 — Local |
| 3. Rendering & Spatial Experience | Edge-coverage assertions, alpha hygiene, `< 1 px` hit alignment, smooth transitions, Reduced Motion parity | Tier 1/2/3 — Local |
| 4. Performance & Resource Efficiency | Matched benchmark records (rAF/CPU p50/p95, wire/VRAM, 25-hop soak, hidden-tab 0-frame, hysteresis) | Tier 2/3 — Local Windows GPU + SwiftShader |
| 5. Cross-Platform | Chromium/Edge (Tier 1/2/3), Firefox (Tier 1/3), Playwright WebKit (Tier 2 engine proxy — NOT physical Safari proof); *(Optional Tier 4 physical devices superseded as blocker by Amendment v1.2)* | **Platform-Agnostic Browser Capability PASS**; optional physical-device coverage explicitly documented as unverified |
| 6. Usability & Accessibility | `axe-core` (0 violations), keyboard-only full traversal, `a11yOverlay`, Hide-UI recovery, `44 px` touch targets, `?rm=1` parity | Tier 1/2 — Local |
| 7. Engineering Quality | `npm run check`, `npm audit --audit-level=high` (`0` high/critical), fixed `check:no-test-hook`, `deploymentContract.test.ts`, `<= 50 KB` gzip JS, recoverable v1 tag | Tier 1 — Local & Hosted CI |
| 8. Independent Release Verification | `openspec validate --all --strict` + `--archived --strict`, independent diff review, PR with `@codex review` loop, green hosted CI, remote SHA check | Local + GitHub CI & Codex PR Review |

### 8.1 Qualification Status & Delivery Policy *(Reconciled by Amendment v1.2)*

- **`QUALIFIED (Platform-Agnostic Browser Capability Basis)`:** All 8 domains pass across platform-agnostic browser-capability checks (Chromium/Edge, Firefox, Playwright WebKit, responsive viewports/touch/keyboard/mouse, WebGL2 + Canvas 2D fallback, adaptive quality, context loss/restoration, reduced motion, constrained SwiftShader rendering, static hosting), hosted CI is green, and `@codex review` has zero unresolved material findings. *(Supersedes the prior `v1.1` mandatory Tier 4 MacBook Air M5 / iPhone 16 Pro blocker.)*
- **Honest Labeling Rule:** Unperformed physical-device checks MUST NEVER be labeled "verified" or "executed", and Playwright WebKit MUST NEVER be claimed as complete proof of physical Safari compatibility; physical-device testing is documented honestly in `docs/RELEASE_CERTIFICATION.md` as **optional, unverified supplementary coverage**.
- **Delivery Policy:** When all platform-agnostic browser-capability gates, OpenSpec strict validations, hosted CI, and `@codex review` remediation pass, the PR is qualified for merge without mandatory physical Apple hardware gating. Public deployment remains separately unauthorized.

---

## 9. Explicit Non-Goals, Unresolved Assumptions & External Blockers

### 9.1 Explicit Non-Goals (Charter-Locked)
Real-time relativistic simulations, scientific parameter labs, exact celestial trajectories, unrestricted 3D universe simulation, procedural world generation, planetary surface walking, survival/resource/combat/multiplayer systems, gamification/achievements, accounts/auth, backend services, runtime AI calls, paid infrastructure, mandatory WebGPU, or public deployment/renaming of the remote repo or domain.

### 9.2 Remaining Unresolved Assumptions & External Blockers
1. **Physical Apple Hardware *(Superseded as Release Blocker by Amendment v1.2)*:** Initially recorded as an external Tier 4 blocker for MacBook Air M5 (macOS Safari) and iPhone 16 Pro (iOS Safari); retired as a mandatory release/merge blocker by Owner Amendment v1.2 and retained transparently as optional, unverified supplementary coverage.
2. **Playwright WebKit Binary (Phase B Setup Prerequisite):** Local Playwright `1.62.1` expects `webkit-2336` (only `webkit-2203` cached); requires `npx playwright install webkit` after Gate A approval.
3. **Provisional Engine Architecture (`ADR-001`):** PixiJS v8 and Simplified Three.js were not live-benchmarked in the Phase A probe, and the throwaway WebGL2 probe lacked the 160-particle pass; confirmed or reconsidered under §7A during Change 2.
4. **Image-Generator Quota & Sprite Alpha Matting (Phase B Runtime Unknown):** Antigravity `image-generator` subscription quota limits and exact dark-ground alpha extraction behavior are unexercised in Phase A by design; bounded by the 11-artwork Vertical Slice gate and `<= 3` retry cap.
5. **Hosted GitHub `@codex review` Availability (Phase C External Dependency):** Depends on GitHub repository Codex integration availability at PR time; handled truthfully per Directive §15.

---

## 10. Resumable Agent Handoff (After Gate A Approval)

1. Verify explicit Owner Approval of Plan Revision `COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended` and record approved change IDs.
2. Refresh `origin/main` against baseline `d699e11` and create working branch `reboot/cosmic-atlas-25d`.
3. Execute Changes 1 → 2 (`reboot-foundation-and-compositor` → `reboot-art-pipeline-and-vertical-slice`), evaluate all 11 criteria of the Vertical-Slice Continuation Gate (§7A) and `ADR-001` confirmation criteria (§7), then autonomously continue through Changes 3, 4, 5, and 6 unless a material architecture/scope/quota escalation trigger fires.
4. Update `.agent/STATE.md` at each milestone checkpoint, sync/archive completed OpenSpec changes, open scoped PR against `main`, complete `@codex review` remediation loop, and report all 8 qualification domains with honest Tier 1–4 status labels.
