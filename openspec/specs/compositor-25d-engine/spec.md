# compositor-25d-engine Specification

## Purpose
TBD - created by archiving change reboot-foundation-and-compositor. Update Purpose after archive.

## Requirements

### Requirement: 2.5D compositor SHALL render layered artwork with WebGL2 primary and automatic Canvas 2D fallback
The rendering engine (`src/engine/`) MUST implement a single zero-dependency `LayerCompositor` contract backed primarily by WebGL2 (premultiplied alpha, normal/screen/additive blending, seeded dust particles, optional inexpensive 2D fragment accents) and automatically fall back to a Canvas 2D compositor when WebGL2 is unavailable or unrecoverable. Mandatory WebGPU or dedicated GPU hardware SHALL NOT be required.

#### Scenario: WebGL2 unavailable triggers automatic Canvas 2D fallback
- **GIVEN** a browser environment where `canvas.getContext('webgl2')` returns `null`
- **WHEN** the Cosmic Atlas engine initializes
- **THEN** it MUST initialize `Canvas2DFallbackCompositor` without crashing, render all scene layers with bounded parallax and transitions, and report the active backend truthfully

#### Scenario: WebGL context loss recovers cleanly without blank canvas
- **GIVEN** an active WebGL2 scene rendering in the browser
- **WHEN** a `webglcontextlost` event fires followed by `webglcontextrestored`
- **THEN** the compositor MUST pause rendering cleanly on loss, surface a truthful status notice, and re-upload active scene textures on restoration (or fall back to Canvas 2D if restoration does not occur)

### Requirement: Bounded 2.5D camera SHALL prevent edge exposure and preserve hit-target alignment
`Camera25D` MUST enforce mathematically derived pan/zoom bounds based on layer `overscan` and `parallaxFactor` and expose a single `worldToScreen`/`screenToWorld` projection used by both pointer hit-testing and accessible DOM overlays.

#### Scenario: Extreme pan and zoom never expose flat artwork edges
- **GIVEN** any supported viewport (`390×844` mobile portrait through `1920×800` ultrawide) and DPR (`1×`–`2×`)
- **WHEN** the user pans or zooms to the maximum camera bounds
- **THEN** every full-bleed layer quad MUST completely cover the viewport with zero visible border gap

#### Scenario: Hit targets stay aligned across zoom and resize
- **GIVEN** a scene hotspot anchored to a parallax layer
- **WHEN** the camera pans, zooms, or the viewport resizes
- **THEN** `screenToWorld(worldToScreen(anchor, layer.parallaxFactor), layer.parallaxFactor)` MUST round-trip within `1 px`

### Requirement: AssetManager SHALL enforce deterministic disposal and bounded memory
`AssetManager` MUST decode images off-main-thread via `createImageBitmap`, close bitmaps after GPU upload, evict cached scenes by byte budget via LRU, and dispose all scene textures, listeners, timers, and pending fetches on scene exit or disposal.

#### Scenario: Scene exit releases GPU textures and closes bitmaps
- **GIVEN** a user navigates from Scene A to Scene B and Scene A is evicted from the bounded cache
- **WHEN** Scene A's `ResourceScope` disposes
- **THEN** every WebGL texture MUST be deleted via `gl.deleteTexture`, every `ImageBitmap` MUST be closed, and live `ResourceScope` texture counters MUST return to the single-scene baseline

### Requirement: Scene transitions SHALL compose incoming multilayer stacks before crossfading
During an active scene transition when both outgoing and incoming scenes are uploaded, both `WebGL2Compositor` and `Canvas2DFallbackCompositor` MUST compose the incoming scene's full multilayer stack (`normal`, `screen`, and `additive` layers) into a single lazy transient scratch target at full opacity before blending that composite once over the outgoing scene at transition weight `t`, and MUST release the scratch target immediately when idle, on context loss, or on disposal so at-rest texture count and VRAM remain unchanged.

#### Scenario: Mid-transition multilayer composite avoids opacity dips and orientation inversion
- **GIVEN** two uploaded multilayer scenes containing opaque `normal` layers plus `screen` and `additive` overlays with asymmetric top/bottom regions
- **WHEN** rendered at transition progress `t = 0.5` on either WebGL2 or Canvas 2D
- **THEN** the rendered pixels MUST match `0.5 * A_comp + 0.5 * B_comp` without `(1 - t)^2` dark pulses, layer bleed-through, or vertical flip inversion
- **AND** once the transition completes and returns to idle, the transient scratch target MUST be released with zero retained scratch textures
