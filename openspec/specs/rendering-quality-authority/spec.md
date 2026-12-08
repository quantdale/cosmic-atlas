# rendering-quality-authority Specification

## Purpose
Defines the contract that a single adaptive-quality authority decides the rendering quality tier,
that each decision is actually applied to the drawing buffer, and that every quality number the
application reports describes the frame it claims to describe.

## Requirements

### Requirement: A quality tier change SHALL be applied to the drawing buffer
Changing the quality tier (`economy`, `balanced`, `high`) MUST update the capped canvas DPR/backing store, active layer/particle cap, and WebP variant selection cleanly without visual corruption.

#### Scenario: Automatic tier drop changes the buffer
- **GIVEN** Cosmic Atlas is running in `auto` mode at `balanced`
- **WHEN** sustained frame times exceed the downgrade threshold for `4 s`
- **THEN** `QualityController` MUST step down to `economy` and clamp backing DPR to `1.0×` (`<= 960×540` / `720p`)

#### Scenario: Automatic tier raise changes the buffer
- **GIVEN** Cosmic Atlas is running in `auto` mode at `economy`
- **WHEN** sustained frame times stay below the upgrade threshold for `8 s`
- **THEN** `QualityController` MUST step up to `balanced` and update backing DPR cleanly

#### Scenario: Tier change at an unchanged viewport
- **GIVEN** the viewport dimensions remain `1280×800`
- **WHEN** the user switches from `high` to `economy` in Settings
- **THEN** the canvas backing store and particle cap (`<= 40`) MUST update immediately without requiring a window resize

#### Scenario: Post-processing targets follow the buffer
- **GIVEN** an active WebGL2 compositor scene with optional 2D fragment accents
- **WHEN** the drawing buffer resizes on a tier change
- **THEN** the WebGL viewport and projection uniforms MUST match the new drawing buffer dimensions

### Requirement: The user-selected quality mode SHALL survive a transition
A manually selected quality tier (`economy`, `balanced`, `high`) MUST override `auto` adaptation and persist across destination transitions and browser navigation.

#### Scenario: Manual ultra survives navigation
- **GIVEN** the user manually selects `high` (or `economy`)
- **WHEN** the user travels from `astral-chart` to `obsidian-rift` to `eventide-maw`
- **THEN** `QualityController` MUST remain locked to the chosen manual tier across all transitions

#### Scenario: Automatic mode is unaffected
- **GIVEN** the user leaves quality on `auto`
- **WHEN** navigating between scenes
- **THEN** adaptive hysteresis continues governing tier selection normally

#### Scenario: A new user selection during a transition wins
- **GIVEN** a transition between scenes is currently in progress
- **WHEN** the user selects a new manual quality tier in Settings
- **THEN** the newly selected tier MUST take precedence on arrival

### Requirement: Render scale SHALL be applied exactly once

The render scale SHALL be applied exactly once when deriving internal render resolution. The
drawing buffer, the HDR render target, auxiliary post targets and the transition overlay SHALL all
derive their sizes from one shared formula. A render scale SHALL NOT be multiplied into an
already-scaled value.

#### Scenario: Internal resolution matches the documented formula

- **WHEN** internal resolution is derived for a viewport, a device pixel ratio and a render scale
- **THEN** the resulting pixel dimensions equal the viewport size multiplied by the effective
  device pixel ratio and the render scale, once each
- **AND** a test asserts the relationship for at least two non-unity render scales

#### Scenario: Drawing buffer and HDR target agree with the documented formula

- **WHEN** the render scale is not one
- **THEN** the HDR render target's dimensions equal the drawing buffer's dimensions
- **AND** both equal `floor(cssSize * effectiveDpr * renderScale)` for that viewport
- **AND** equality of the two sizes is not sufficient when both differ from that formula

#### Scenario: Overlay and post targets agree

- **WHEN** the transition overlay is sized
- **THEN** it is sized by the same formula as the HDR render target

### Requirement: Reported quality values SHALL describe the frame in use

Every render scale, internal resolution and quality value the application reports — in telemetry,
in the debug inventory and in the user interface — SHALL describe the resolution actually in use.

#### Scenario: Reported render scale equals the applied scale

- **WHEN** telemetry reports a render scale
- **THEN** that value equals the scale that was applied to the drawing buffer
- **AND** it is sampled from the renderer's current state rather than derived from the tier alone

#### Scenario: Reported dimensions match the live buffer

- **WHEN** telemetry reports internal pixel dimensions
- **THEN** those dimensions equal the drawing buffer's current dimensions

#### Scenario: Reported values before the first frame

- **WHEN** quality telemetry is read before any resize or frame has occurred
- **THEN** the application reports that the value is not yet known
- **AND** it does not report a fabricated or nominal value

### Requirement: The governor's frame-rate signal SHALL measure frame cadence
`QualityController` in `auto` mode MUST adapt using observed rolling frame-time percentiles with `4 s` downgrade hysteresis and `8 s` upgrade cooldown so quality does not oscillate or thrash-reload textures.

#### Scenario: A GPU-bound application triggers a tier drop
- **GIVEN** sustained rAF cadence exceeds the tier budget for `4 s`
- **WHEN** `QualityController` evaluates its rolling window
- **THEN** it MUST downgrade by one tier

#### Scenario: A CPU-bound application triggers a tier drop
- **GIVEN** main-thread CPU frame work slows cadence past budget for `4 s`
- **WHEN** `QualityController` evaluates its rolling window
- **THEN** it MUST downgrade by one tier

#### Scenario: Test harness models the production measurement
- **GIVEN** unit tests exercising `QualityController`
- **WHEN** synthetic frame-interval sequences are fed into the controller
- **THEN** the tests MUST assert exact `4 s` downgrade and `8 s` upgrade hysteresis behavior

#### Scenario: Idle frames are not misclassified
- **GIVEN** the tab is hidden or reduced-motion idle rendering is paused
- **WHEN** rendering resumes after a long gap
- **THEN** the elapsed pause interval MUST NOT be counted as a slow frame or trigger a false downgrade

### Requirement: Activity state SHALL reflect real activity

The reported activity state SHALL describe whether the user or the scene is currently driving
change, and SHALL reach a settled state after activity stops regardless of whether frames are being
rendered.

#### Scenario: Activity settles while the application is idle

- **WHEN** interaction stops and the application stops presenting frames
- **THEN** the reported activity state advances to settled rather than remaining in the interacting
  state

#### Scenario: Settled work budget is applied on the next frame

- **WHEN** a frame is presented after activity has settled
- **THEN** the work budget applied corresponds to the settled activity state

#### Scenario: Interaction re-arms immediately

- **WHEN** the user interacts again
- **THEN** the reported activity state returns to the interacting state
- **AND** the reduced interaction budget is applied
