# destination-control-integrity Specification

## Purpose
Defines the contract that every control the product exposes affects rendered or canonical state,
that every value the interface displays equals its canonical value, that share links and deep
links round-trip exactly, that declared scientific fidelity notes describe the shipped model, and
that debug and test instrumentation is not reachable from a production build.

## Requirements

### Requirement: An exposed control SHALL affect rendered or canonical state

A control that is exposed to the user SHALL change either the rendered image or a canonical state
value. A control that changes neither SHALL NOT be exposed, or SHALL be removed.

#### Scenario: Destination zone control shows its destination's objects

- **WHEN** the user selects a destination's zone or scale band
- **THEN** every object that zone is documented to contain becomes visible
- **AND** it remains visible until the user selects a different zone

#### Scenario: A visibility control survives a related state change

- **WHEN** a visibility control is enabled and the destination subsequently changes an unrelated
  internal mode
- **THEN** the object controlled by that toggle remains visible
- **AND** it does not require the user to toggle twice to restore

#### Scenario: Neutron-star observer inclination changes the rendered observer

- **WHEN** the user changes the exposed neutron-star observer-inclination control
- **THEN** the camera rig polar angle changes to that value
- **AND** the rendered observer direction follows that polar angle
- **AND** an orbit gesture that changes polar angle updates the same control and canonical state
- **AND** the control is not left as a preset seed or passive readout

#### Scenario: Reported values equal effective values

- **WHEN** a diagnostic or interface value describes an object's effective state
- **THEN** it reports the effective state rather than the requested state
- **AND** a control and its diagnostic never disagree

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

### Requirement: A share link SHALL round-trip exactly

A URL that encodes application state SHALL restore that state exactly, and fields encoded in the
same URL SHALL not override one another.

#### Scenario: Experience mode and display values coexist

- **WHEN** a URL encodes both an experience mode and display values such as exposure or bloom
- **THEN** applying the URL results in the encoded display values
- **AND** the experience mode does not silently replace them

#### Scenario: Destination control payloads reach both state and interface

- **WHEN** a URL encodes destination control values
- **THEN** those values are applied to canonical state
- **AND** the controls that represent them display those values
- **AND** the interface and canonical state agree

#### Scenario: Preset in a share link is honoured

- **WHEN** a share link encodes a preset
- **THEN** the application activates that preset
- **AND** the value the link encodes is the value the application reads

#### Scenario: Serialisation and parsing are symmetric

- **WHEN** state is serialised into a URL and that URL is parsed again
- **THEN** every field that was written is read back with the same value

### Requirement: Paired controls over one value SHALL agree

When two interface controls write the same underlying value, they SHALL both reflect the current
value of that value.

#### Scenario: Toggling one control updates the other

- **WHEN** the user changes one of two controls that share an underlying value
- **THEN** the other control displays the resulting value

#### Scenario: Canonical state and both controls agree

- **WHEN** the underlying value is read from canonical state
- **THEN** both controls display that same value

#### Scenario: Playback rate is reported truthfully

- **WHEN** a playback rate control is shown
- **THEN** it displays the rate the timeline is actually running at
- **AND** it is not permanently showing a rate the application never uses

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

### Requirement: Destination modules SHALL guard their time coordinate

Every destination that derives a physical time coordinate from the shared timeline SHALL guard it
against a non-finite value before using it in rendering.

#### Scenario: Non-finite time does not reach the scene

- **WHEN** the shared timeline reports a non-finite physical time
- **THEN** the destination substitutes its documented default rather than propagating the
  non-finite value
- **AND** the reported diagnostic value is finite

#### Scenario: All destinations follow one convention

- **WHEN** destinations are compared
- **THEN** they use the same finiteness-guard convention for their time coordinate

### Requirement: Work SHALL be skipped when its output is not presented

A destination SHALL NOT perform per-frame production and upload work for content it is not
currently presenting.

#### Scenario: Hidden population is not rebuilt

- **WHEN** a destination's quality setting reduces a population to zero
- **THEN** the destination does not rebuild or upload that population's buffers
- **AND** the reported skip count reflects the work that was avoided
