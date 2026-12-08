# atlas-terminal-state-visibility Specification

## Purpose
Makes a lost graphics device and a slow destination open visible and actionable even when the control panel is collapsed, without leaving an occluding transition as the only thing on screen.

## Requirements

### Requirement: A session-terminal graphics failure SHALL be visible outside the control panel
Session-terminal and recoverable graphics/asset error banners MUST mount in a dedicated top-level alert container outside all collapsible or Hide-UI subtrees so they remain visible and actionable in every layout state.

#### Scenario: Device loss while the panel is collapsed
- **GIVEN** the visitor has enabled interface-free mode (`H`) or closed all popovers
- **WHEN** a destination asset fails to load or WebGL context is lost without restoration
- **THEN** the `#atlas-alerts` banner (`role="alert"`) MUST appear visibly with Retry / Return-to-Overview actions

#### Scenario: Device loss survives a panel rebuild
- **GIVEN** an active graphics/context-loss alert is displayed in `#atlas-alerts`
- **WHEN** the UI updates contextual captions or settings state
- **THEN** the alert MUST remain mounted and visible

#### Scenario: Device loss is not a destination retry
- **GIVEN** an unrecoverable graphics context loss occurs
- **WHEN** the alert renders
- **THEN** it MUST present session-level recovery (Reload or Canvas 2D fallback notice) rather than a misleading single-destination retry

#### Scenario: Assistive announcement
- **GIVEN** a terminal or recoverable error occurs
- **WHEN** the alert mounts in `#atlas-alerts`
- **THEN** it MUST carry `role="alert"` so assistive technologies announce it immediately

### Requirement: A slow destination preparation SHALL be announced before it fails

When destination preparation remains in progress past the product's slow-load threshold, the product SHALL show a user-visible notice that names the destination being opened. The notice SHALL be perceivable when the control panel is collapsed. It SHALL be cleared when preparation completes, when a newer navigation request supersedes it, or when a published preparation failure replaces it. Elapsed waiting SHALL NOT by itself be presented as a failure.

#### Scenario: Preparation is slow but still progressing

- **WHEN** the user selects a destination and preparation remains in progress past the slow-load threshold
- **THEN** the user sees a notice naming that destination
- **AND** the notice does not say the destination failed
- **AND** the previous destination remains available

#### Scenario: The notice is cleared on success

- **WHEN** a slow preparation later completes
- **THEN** the slow-preparation notice is removed
- **AND** it is not left on screen after the destination is interactive

#### Scenario: A newer request replaces the notice

- **WHEN** the user selects a different destination while a slow-preparation notice is showing
- **THEN** the notice follows the newer request
- **AND** it does not keep naming the superseded destination after that request is no longer current

#### Scenario: Failure replaces the notice

- **WHEN** a slow preparation later fails and a preparation-failure message is published
- **THEN** the slow-preparation notice is not shown together with that failure as two competing explanations
- **AND** the failure message remains the actionable surface

### Requirement: An occluding transition SHALL NOT hide a lost device

If the graphics device is lost while a transition overlay is occluding the scene, the product SHALL still present the terminal graphics-failure surface. The overlay SHALL NOT remain an unexplained full-screen occlusion after the device is lost. This requirement applies only when that occlusion is reproduced. A failure to reproduce it SHALL be recorded and SHALL NOT be treated as a reason to change overlay rendering.

#### Scenario: Device loss under an occluding overlay

- **WHEN** the graphics device is lost while the transition overlay is occluding the scene
- **THEN** the terminal graphics-failure surface is visible
- **AND** the overlay is not the only content on screen
- **AND** the user is offered reload

#### Scenario: The occlusion is not reproduced

- **WHEN** device loss during an outgoing or occluding transition is exercised and the overlay does not remain an unexplained occlusion
- **THEN** the negative result is recorded with the steps used
- **AND** overlay rendering is left unchanged

### Requirement: These surfaces SHALL NOT move the pinned shell geometry
Alert and slow-loading banners MUST float cleanly over the full-bleed canvas without causing layout shift or clipping the active viewport on desktop (`1280×800`) or mobile (`390×844`).

#### Scenario: Status surfaces do not resize the instrument chrome
- **GIVEN** a destination takes longer than the slow-load threshold to fetch assets
- **WHEN** the slow-load indicator or error banner appears
- **THEN** the full-bleed canvas bounding box MUST remain unchanged at `100%` viewport dimensions
