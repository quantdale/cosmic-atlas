## MODIFIED Requirements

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
