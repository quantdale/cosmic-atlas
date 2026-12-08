# cosmic-atlas-minimalist-ui Specification

## Purpose
TBD - created by archiving change reboot-minimalist-shell-and-accessibility. Update Purpose after archive.

## Requirements

### Requirement: Minimalist canvas-first shell SHALL keep chrome unobtrusive and provide non-trapping interface-free mode
The application shell (`src/ui/shell.ts`) MUST render a full-bleed `100%` viewport canvas with quiet floating controls (breadcrumb/return, Wayfinder quick-jump, Settings, contextual caption, Hide UI) and MUST NOT include mandatory dashboards, progression/achievement systems, accounts, or obligatory tutorials. Interface-free mode (`H`) MUST always retain a discoverable recovery trigger and keyboard exit (`H` / `Escape`) and SHALL NOT auto-hide focused controls.

#### Scenario: Interface-free mode hides chrome without trapping keyboard or touch users
- **GIVEN** a visitor viewing any Cosmic Atlas scene
- **WHEN** the visitor activates Hide UI (click or `H` key)
- **THEN** all primary HUD controls MUST hide cleanly, a discoverable `Show UI` recovery button MUST remain focusable and tappable, and pressing `H` or `Escape` MUST immediately restore the HUD

### Requirement: Essential spatial exploration actions SHALL be accessible without pointer-only canvas interaction
Every selectable destination hotspot MUST be exposed through semantic HTML controls (`src/ui/a11yOverlay.ts`) aligned with `Camera25D` coordinates and through the keyboard-accessible Wayfinder `<dialog>`, meeting WCAG contrast (`>= 4.5:1`), visible `:focus-visible` indicators, `44 px` coarse-pointer touch targets, and `aria-live="polite"` arrival announcements.

#### Scenario: Keyboard-only visitor traverses from overview to hero destination and back
- **GIVEN** a visitor using only Tab, Shift+Tab, Enter, Escape, and `K`
- **WHEN** the visitor tabs to `Obsidian Rift`, activates it, tabs to `Eventide Maw`, activates it, and presses `Escape` or activates the breadcrumb return control
- **THEN** every navigation step MUST succeed with visible focus, announced arrival, and zero focus traps

### Requirement: In-app and OS reduced motion SHALL consistently disable both canvas motion and CSS animations
Enabling reduced motion via OS `prefers-reduced-motion: reduce`, the Settings toggle, or `?rm=1` MUST set `data-reduced-motion="true"` on the application root so both CSS transitions/animations and 2.5D canvas drift/zoom flights are suppressed independently of graphics quality.

#### Scenario: Query parameter ?rm=1 suppresses CSS animations and zoom flight
- **GIVEN** a visitor loads `/atlas/obsidian-rift?rm=1` on a host with OS reduced motion disabled
- **WHEN** the app renders and navigates to `eventide-maw`
- **THEN** `#app` MUST carry `data-reduced-motion="true"`, CSS animations MUST be disabled, idle canvas drift MUST stop, and the transition MUST use a calm `180 ms` crossfade
