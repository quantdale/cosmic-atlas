# Proposal — Adaptive Performance Hardening & Recoverable Legacy Cutover

> **implementation status: COMPLETE**
> Gate A approved (`COSMIC-ATLAS-REBOOT-PLAN-v1.1-gate-a-amended`). All 11 tasks implemented by isolated `cosmic-implementer`, independently audited by fresh `cosmic-verifier` (PASS WITH MINOR FINDINGS, 0 P0/P1; initial JS bundle `24.51 kB` gzipped `<= 50 KB`), and verified on branch `reboot/cosmic-atlas-25d`.

## Why

Once the 10-scene 2.5D Cosmic Atlas and minimalist shell are complete, keeping two parallel product architectures violates Owner Decisions 2, 9, and 10 and keeps 1.37 MB of Three.js/WebGPU JS, 6.65 MB of binary physics tables, 8.18 MB of legacy 3D goldens, obsolete CI steps (Python GC1, `?legacy=1` smoke, `check:shader-boundary`), and 8 obsolete canonical physics/3D specs inside the live repository. Additionally, sustained performance hardening (25-hop traversal soak, adaptive quality hysteresis, cross-browser Chromium/Firefox/WebKit verification, and `coverage-report.mjs` Windows path fix) must be proven on the clean single-architecture bundle.

## What Changes

- Create a recoverable Git tag (`archive/v1-relativistic-simulator-d699e11`) pointing to `d699e11` before retiring legacy v1 files.
- Perform verified cutover to the 2.5D Cosmic Atlas:
  - Remove legacy v1 simulator source (`src/physics/`, `src/phenomena/` except relocated `assetTransfer.ts`, `src/shaders/`, `src/camera/`, 3D `src/renderer/*`, legacy M0 `src/app/App.ts`/`state.ts`/`presets.ts`/`runtimeStatus.ts`/`capability.ts`/`testHooks.ts`, `src/app/atlasApp.ts`, `src/ui/atlas/waveformPanel.ts`, `public/data/`, `public/luts/`, `tools/generate-luts/`, `tools/cosmic-data/`, obsolete `scripts/bench-*`/`capture-*`/`probe-kerr-*`/`check-shared-shader-boundary.mjs`, obsolete v1 tests and 59 legacy golden PNGs).
  - Remove `three` and `@types/three` from `package.json`, drop `chunkSizeWarningLimit: 2000` in `vite.config.ts`, and verify initial production JS bundle `<= 50 KB` gzipped.
  - Update `.github/workflows/ci.yml`, `AGENTS.md`, `openspec/project.md`, `.agent/QUALITY_GATES.md`, `scripts/check-command-surface.mjs` (archival-safe scoping so immutable archives do not block script retirement), and `scripts/coverage-report.mjs` (Windows slash normalization, finding F-07).
  - Cleanly retire the unstarted `openspec/changes/spatial-atlas-continuous-navigation` (0/123) change without breaking `openspec validate --archived --strict`, and formally retire the 8 obsolete canonical physics/3D specs via delta specs.
- Execute sustained cross-platform performance hardening: 25-hop traversal soak, adaptive quality hysteresis (`4 s` down / `8 s` up), hidden-tab 0-frame verification, Playwright WebKit install + Chromium/Firefox/WebKit matrix.

## Non-Goals

- Does not delete Git history, remote branches, or user stashes.
- Does not claim physical Apple hardware verification from the Windows 11 host (explicitly documented in Change 6).

## Dependencies & Risks

- **Depends on:** Changes 1, 2, 3, and 4 (`reboot-foundation-and-compositor` through `reboot-handcrafted-universe-expansion`).
- **Risks:** Removing retired npm scripts breaking `check:command-surface` or archiving `spatial-atlas-continuous-navigation` breaking `openspec validate --archived --strict`; both failure modes were identified in Phase A (F-06) and have explicit remediation steps in `tasks.md`.
