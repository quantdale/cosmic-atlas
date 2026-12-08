## ADDED Requirements

### Requirement: Scene transitions SHALL compose incoming multilayer stacks before crossfading
During an active scene transition when both outgoing and incoming scenes are uploaded, both `WebGL2Compositor` and `Canvas2DFallbackCompositor` MUST compose the incoming scene's full multilayer stack (`normal`, `screen`, and `additive` layers) into a single lazy transient scratch target at full opacity before blending that composite once over the outgoing scene at transition weight `t`, and MUST release the scratch target immediately when idle, on context loss, or on disposal so at-rest texture count and VRAM remain unchanged.

#### Scenario: Mid-transition multilayer composite avoids opacity dips and orientation inversion
- **GIVEN** two uploaded multilayer scenes containing opaque `normal` layers plus `screen` and `additive` overlays with asymmetric top/bottom regions
- **WHEN** rendered at transition progress `t = 0.5` on either WebGL2 or Canvas 2D
- **THEN** the rendered pixels MUST match `0.5 * A_comp + 0.5 * B_comp` without `(1 - t)^2` dark pulses, layer bleed-through, or vertical flip inversion
- **AND** once the transition completes and returns to idle, the transient scratch target MUST be released with zero retained scratch textures
