## MODIFIED Requirements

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

### Requirement: These surfaces SHALL NOT move the pinned shell geometry
Alert and slow-loading banners MUST float cleanly over the full-bleed canvas without causing layout shift or clipping the active viewport on desktop (`1280×800`) or mobile (`390×844`).

#### Scenario: Status surfaces do not resize the instrument chrome
- **GIVEN** a destination takes longer than the slow-load threshold to fetch assets
- **WHEN** the slow-load indicator or error banner appears
- **THEN** the full-bleed canvas bounding box MUST remain unchanged at `100%` viewport dimensions
