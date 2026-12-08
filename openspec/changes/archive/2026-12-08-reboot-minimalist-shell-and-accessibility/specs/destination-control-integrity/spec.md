## MODIFIED Requirements

### Requirement: Debug and test instrumentation SHALL NOT be reachable in a production build
A production build (`npm run build`) MUST NOT expose `__ATLAS_APP__`, `__BLACKHOLE_APP__`, `__BLACKHOLE_TEST__`, or any unsubstituted test-hook build define; test hooks SHALL exist only in `DEV` or explicit `npm run build:e2e` builds, and `scripts/check-no-test-hook.mjs` MUST detect minified object-property emissions.

#### Scenario: Production build exposes no test hook
- **GIVEN** a production build produced by `npm run build`
- **WHEN** `npm run check:no-test-hook` inspects `dist/assets/*.js`
- **THEN** zero occurrences of `__ATLAS_APP__`, `__BLACKHOLE_APP__`, `__BLACKHOLE_TEST__`, or `__ATLAS_TEST_HOOKS_OPT_IN__` MUST exist

#### Scenario: Test and development builds retain their hooks
- **GIVEN** a build produced by `npm run build:e2e` or `npm run dev`
- **WHEN** Playwright loads the app
- **THEN** the opt-in E2E inspection hook MUST be available for automated tests

#### Scenario: Capability telemetry is never suppressed by the opt-in
- **GIVEN** a production build with test hooks stripped
- **WHEN** the app boots in WebGL2 or Canvas 2D fallback mode
- **THEN** truthful user-visible backend status and error recovery MUST still function normally

### Requirement: Interface state SHALL be preserved across programmatic rebuilds
Updating contextual captions, breadcrumbs, or Settings state MUST NOT destroy or drop focus from active interactive controls, including `<input>`/`<select>` elements associated via `<label for>`.

#### Scenario: Focus survives a destination switch
- **GIVEN** a visitor activates a scene hotspot or Wayfinder entry via keyboard
- **WHEN** the destination transition completes
- **THEN** focus MUST land predictably without being lost to an inert or detached node

#### Scenario: Focus survives a panel rebuild
- **GIVEN** keyboard focus is on a quality selector or reduced-motion switch in the Settings popover
- **WHEN** the quality controller publishes a telemetry or state update
- **THEN** `document.activeElement` MUST remain on that exact control

#### Scenario: Collapsed regions are not reachable
- **GIVEN** the Settings popover, About disclosure, or Hide-UI chrome is closed/hidden
- **WHEN** the user presses Tab
- **THEN** hidden controls MUST carry `[hidden]` or `inert` and MUST NOT receive keyboard focus

#### Scenario: Values are programmatically associated with their inputs
- **GIVEN** any interactive slider, select, or switch in the Settings popover
- **WHEN** inspected via DOM/accessibility tree
- **THEN** its label and current value description MUST be programmatically associated via `<label for>` and `aria-describedby`

## REMOVED Requirements

### Requirement: Declared fidelity SHALL describe the shipped model
**Reason**: Legacy scientific fidelity labels (`DIRECT` / `DATA_DRIVEN` / `PROCEDURAL_SCIENTIFIC`) belong to the retired 3D astrophysical simulator; replaced by honest fictional-vs-real disclosure in `cosmic-atlas-visual-craft`.
**Migration**: Remove scientific fidelity badges from UI descriptors and gallery cards.

### Requirement: Physical parameters SHALL be clamped to the range their conversion supports
**Reason**: Legacy relativistic physical parameter sliders (black-hole spin, observer inclination, physical Kelvin temperature) are retired under Owner Charter Decision 3.
**Migration**: Remove legacy scientific parameter controls during Change 5 cutover.
