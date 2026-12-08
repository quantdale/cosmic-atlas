# Design — Minimalist Canvas-First Shell & Full Accessibility

## Layout & Component Architecture

Grounded in `docs/design/COSMIC_ATLAS_VISUAL_BIBLE.md` (Refero references: Atlas, Channel Studio, Pryzm, Raycast, Bump, Tripsy) and reusing pure-DOM zero-`innerHTML` factories from `src/ui/atlas/components.ts` and `src/ui/tokens.css`:

- **Full-Bleed Viewport (`100vw × 100dvh`):** `#scene` fills the entire viewport with zero pinned sidebar or opaque topbar.
- **Floating Quiet Chrome (`src/ui/shell.ts`):**
  - Top-left: Breadcrumb trail + `Up` button (hidden on `astral-chart`).
  - Top-right: `Jump (K)` Wayfinder trigger, `Settings` popover trigger, `Hide UI (H)` toggle.
  - Bottom-center: Contextual arrival/selected hotspot card (title, 1-line caption, primary `Enter` action when a child/sibling hotspot is focused, and optional `About` toggle revealing *Imagined Cosmic Landmark* + *Real-world inspiration*).
- **Interface-Free Viewing (`H`):** Toggles `data-hud-hidden="true"` on `#app`. Hides all chrome except a subtle bottom-right `Show UI` pill (`opacity: 0.35`, jumps to `1.0` on hover/focus/tap); pressing `H` or `Escape` restores full HUD immediately. Auto-hiding is never triggered while any control has keyboard focus.
- **Semantic Accessible Spatial Overlay (`src/ui/a11yOverlay.ts`):** Projects each visible scene hotspot through `Camera25D.worldToScreen` into positioned `<button>` elements inside a `<nav aria-label="Cosmic landmarks">` layer (`min 44×44 px` touch target, visible `:focus-visible` amber ring, `aria-describedby` caption, `aria-live="polite"` arrival announcements).
- **Reduced Motion & Focus Fixes (F-04):** Both `matchMedia('(prefers-reduced-motion: reduce)')`, manual toggle, and `?rm=1` set `data-reduced-motion="true"` on `#app`, disabling all CSS animations/transitions and switching canvas travel to `180 ms` crossfade. UI updates mutate text/attributes in place rather than tearing down focused inputs.
- **Terminal & Recoverable Alerts:** Mounted in a dedicated top-level `#atlas-alerts` region (`role="alert"`) outside HUD hide/collapse subtrees so asset load failures and WebGL context loss are always visible and actionable.
