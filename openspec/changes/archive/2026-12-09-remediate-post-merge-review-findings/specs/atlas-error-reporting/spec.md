## ADDED Requirements

### Requirement: Fatal startup failures SHALL render a topmost accessible recovery overlay
When application startup fails before the interactive shell mounts (for example, manifest fetch failure, malformed manifest JSON, or missing `#app` mount root), the application MUST render an accessible topmost error overlay (`role="alert"`, `aria-live="assertive"`, `aria-atomic="true"`) stacked above any fixed opaque `#app` surface with a keyboard-focusable `>= 44 px` reload recovery action, built strictly without `innerHTML`.

#### Scenario: Manifest fetch failure renders visible topmost alert with reload recovery
- **GIVEN** the runtime asset manifest fails to load with an HTTP error or malformed JSON during startup
- **WHEN** `boot()` rejects in `src/main.ts`
- **THEN** `#atlas-fatal-error` (`role="alert"`) MUST mount above `#app` so hit-testing its card center resolves inside `#atlas-fatal-error`
- **AND** `#app` MUST be marked `aria-hidden="true"`
- **AND** a `>= 44 px` `Reload Atlas` button MUST receive focus and trigger recovery reload when activated
