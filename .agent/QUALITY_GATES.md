# Quality gates

These gates are cumulative. A gate that cannot run because of the execution environment is `DEFERRED_ENVIRONMENT`, never `PASS`.

**A skip is not a pass.** Hosted smoke runs assert zero skips and an exact executed count (`scripts/check-smoke-coverage.mjs`).

## Gate A — repository health

- Clean dependency install from committed lockfile (`npm ci`) and `npm audit --audit-level=high` clean;
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test` pass;
- `npm run build` passes with initial JS bundle `<= 50 KB` gzipped;
- `npm run check:command-surface`, `npm run check:status-honesty`, and `npm run check:no-test-hook` pass;
- `openspec validate --all --strict` and `openspec validate --archived --strict` pass;
- `python tools/asset-pipeline/process_assets.py --verify-only` passes;
- No secrets, credentials, machine-specific absolute paths, or accidental generated binaries.

## Gate B — browser/runtime health

- Bare `/` lands directly on `astral-chart` with zero uncaught exceptions or console errors;
- WebGL2 primary path and Canvas 2D fallback (`?backend=canvas2d`) render cleanly;
- WebGL2 context loss publishes a truthful recoverable alert and restores cleanly on context restore;
- Resize and high-DPR changes do not corrupt state or expose layer seams;
- Hidden tabs (`document.hidden === true`) pause draws; reduced motion (`?rm=1`) pauses stationary idle draws.

## Gate C — universe & asset integrity

- Universe graph validates cleanly (10 scenes, 3 scales, connected parent/child/sibling links, valid hotspot anchors);
- Single active scene in GPU memory at rest (`uploadedTextureCount <= 5`, `<= 26 MB` VRAM on `balanced`);
- Rapid interrupted navigation leaks zero textures;
- 25-hop traversal soak maintains bounded texture count, VRAM, and JS heap.

## Gate D — performance & adaptive quality

- `QualityController` enforces `4 s` downgrade and `8 s` upgrade hysteresis without oscillation and preserves manual overrides across transitions;
- Native DPR is capped by quality tier policy;
- Frame pacing (`rAF p95`, `CPU p95`, long tasks) is measured with explicit backend, tier, and viewport metadata.

## Gate E — accessibility & responsive UX

- Full keyboard traversal (`K` Wayfinder, `Escape` dismiss/Up, `H` Hide-UI, arrows/`+`/`-`/`0` camera);
- Zero WCAG/ARIA audit violations on main stage and dialogs;
- Persistent `#atlas-alerts` remains visible outside `.atlas-hud` even when Hide-UI is active;
- Zero horizontal overflow across `1280×800`, `1920×800`, `768×1024`, `390×844`, and `844×390`;
- Mobile touch targets `>= 44×44 px`.

## Gate F — security & deployment

- Zero `innerHTML` / dynamic HTML parsing;
- Production bundle ships zero global test hooks (`check:no-test-hook`);
- SPA deep-link fallback (`public/_redirects`, `vercel.json`, `public/404.html`) serves shell for routes and 404 for missing assets (`.js`, `.webp`, `.avif`, `.woff2`, `.ktx2`).

## Severity policy

- **Critical:** crash/security issue, renderer unusable, leaked test hook in production bundle. Blocks release.
- **High:** broken navigation/fallback/a11y, texture/VRAM leak, regression in core scene rendering. Blocks change completion.
- **Medium:** meaningful defect with workaround/limited scope. Must be tracked.
- **Low:** polish/documentation/minor edge case. Track or fix opportunistically.
