# Cosmic Atlas — Visual Bible ("Luminous Ink & Celestial Foil")

- **Status:** Proposed (Phase A — awaiting Owner Approval at Gate A)
- **Date:** 2026-12-08
- **Charter Alignment:** Owner Decisions 3 (Artistic cosmic exploration), 4 (Stylized cosmic fantasy), 6 (Handcrafted cosmic universe), 7 (Minimalist immersive experience), 8 (Asset-driven 2.5D rendering)

---

## 1. Visual North Star

**Luminous Ink & Celestial Foil:** Cosmic Atlas feels like a living, painted-light astronomical storybook presented inside a dark exhibition theatre. Every frame is an authored cosmic artwork suspended in obsidian space (`#05060c`).

- **Color belongs to the universe, not the interface.** Chrome stays near-black translucent ink with hairline borders and cool starlight silver text. Warm celestial gold (`#ffc876`) is reserved exclusively for active selection, focus rings, and travel waypoints.
- **Spatial depth is felt, never faked with noisy 3D wireframes.** Depth arises from 5–8 feathered, hand-composed 2.5D layers moving with bounded parallax, luminous rim-lit silhouettes, subtle atmospheric veil gradients, and drifting dust motes.
- **Honest artistic worldbuilding.** All launch destinations are explicitly authored fictional cosmic landmarks inspired by astrophysical wonders. Optional expanded notes distinguish *"Imagined Cosmic Landmark"* from *"Real-world inspiration"*; fictional properties are never presented as factual astronomy.

---

## 2. Refero Reference Lock & Decision Ledger

Live Refero MCP research (styles + web/iOS screens) grounds the visual and interaction grammar without cloning any brand:

| Role | Refero Reference | Source & ID | Principles Carried Forward | Explicit Rejects |
|---|---|---|---|---|
| **Atmosphere & Color Discipline** | *Atlas — reflected worlds of access* | https://atlascard.com · `6a12210f-e910-4d33-9788-ed039660beb0` | Deep black theater stage (`#000000`–`#05060c`); vivid color lives strictly in the scenes; tiny uppercase monospace destination markings; restrained floating navigation pill. | Do not copy marketing landing-page sections, metallic credit-card gradients, or Sequel Sans proprietary fonts. |
| **Exhibition Stage & Captions** | *Channel Studio — computational gallery theatre* | https://channel.studio · `18a6de39-5549-40f5-87bd-c247e6ff5426` | Full-bleed media stage as the architecture; unusually compact navigation; quiet factual captions that never compete with the artwork. | Do not copy coral lettering (`#ff7777`) or monochrome-only imagery. |
| **Luminous Object Framing** | *Pryzm — luminous specimens in darkness* | https://pryzm.design · `50affde9-9d04-411e-956f-52f1079145db` | Tactile luminous celestial specimens suspended in ample dark negative space; compact rounded controls (`8–14 px`). | Do not adopt marketing hero copy or decorative card grids around the canvas. |
| **Quick-Jump Wayfinder** | *Raycast command palette* | https://refero.design/pages/d907406e-b209-461b-a53a-bf87e3c406b6 | Compact centered dark `<dialog>` over dimmed backdrop; instant search, keyboard arrow/Enter navigation, Esc dismissal, zero persistent sidebar clutter. | Do not add plugin stores, multi-tab catalogs, or gamified discovery badges. |
| **Full-Canvas Minimalism** | *Bump full-screen map* (iOS) | https://refero.design/screens/9128dd07-7320-4f0f-961a-7a8a369181c1 | Unobstructed full-bleed canvas with centered quiet location label and single contextual expand affordance; zero sidebars. | Do not hide essential return/accessibility controls without a discoverable recovery trigger. |
| **Mobile Floating Sheet** | *Tripsy dark mobile map* (iOS) | https://refero.design/screens/1709f68a-9ba9-4b2b-be22-3709d93d55ff | Full-screen dark canvas with top-right compact controls and a contextual bottom sheet that appears only when inspecting a destination. | Do not add trip itineraries, filter bars, or persistent half-screen sheets on entry. |

---

## 3. UI Palette, Surfaces & Typography Tokens

Retaining and refining the proven high-contrast dark tokens from `src/ui/tokens.css` (zero external font or image CDN requests):

| Token Role | Value | Contrast / Usage Rule |
|---|---|---|
| `--atlas-void` | `#05060c` | Deep canvas background behind all scenes |
| `--atlas-glass` | `rgba(10, 12, 18, 0.74)` | Floating pills, contextual caption, settings popover (with subtle `backdrop-filter: blur(10px)` + opaque fallback `#0e1018`) |
| `--atlas-surface` | `#12151f` | Modal Wayfinder `<dialog>` and alert banners |
| `--atlas-line` | `rgba(255, 255, 255, 0.10)` | 1 px hairline edge on floating chrome |
| `--atlas-line-strong` | `rgba(255, 255, 255, 0.22)` | Hover/active chrome boundary |
| `--atlas-text` | `#f3f4f8` | Primary titles and button labels (`> 14:1` on `--atlas-surface`) |
| `--atlas-text-muted` | `#a8afc0` | Concise captions & metadata (`> 7.5:1` on `--atlas-surface`) |
| `--atlas-accent` | `#ffc876` | Warm celestial gold — **strictly** selection, `:focus-visible` ring (`2 px`), active waypoint highlight |
| `--atlas-accent-ink` | `#17120c` | High-contrast ink on filled primary travel pills (`> 12:1`) |
| `--atlas-ok / warn / err` | `#98d9b0` / `#ffd285` / `#ff9d9d` | Status & error alerts only |
| **UI Font Stack** | `'Segoe UI Variable', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif` | Book (`400`) & Semibold (`600`) for destination titles (`20–28 px`) and concise captions (`13–14 px`) |
| **Mono Font Stack** | `'Cascadia Code', 'SFMono-Regular', Consolas, ui-monospace, monospace` | `11–12 px` uppercase (`0.10em` tracking) for scale badges (`OVERVIEW · REGION · DESTINATION`) and breadcrumbs |
| **Touch Targets** | `36 px` desktop / `44 px` coarse pointer (`@media (pointer: coarse)`) | Every interactive pill, close button, and hotspot trigger meets WCAG target size |

---

## 4. Cosmic Region Palette System

Each region owns a distinct, unmistakable artistic identity while sharing the deep obsidian void anchor (`#05060c`) and subtle film-grain finish:

| Cosmic Scope | Dominant Palette | Secondary / Rim Glow | Mood & Silhouette Language |
|---|---|---|---|
| **Scale 0: The Astral Chart** (`astral-chart`) | Deep Astral Indigo `#0a0f26`, Midnight Slate `#161c3a` | Starlight Gold `#ffc876`, Pale Ivory `#f5e8c8` | Cartographic star-sea linking three luminous regional constellations with subtle glowing constellation arcs. |
| **Region 1: Ember Reach** (`ember-reach`) | Burnt Sienna `#3b1214`, Solar Amber `#e87a24` | Molten Gold `#ffd27d`, Rose Dust `#c84b5c` | Warm, volcanic stellar nurseries, gilded binary corona arcs, and shattered ember-lit debris rings. |
| **Region 2: Aethel Veil** (`aethel-veil`) | Abyssal Teal `#082a38`, Cerulean `#1d7fa8` | Bioluminescent Cyan `#6ef2e6`, Soft Iris `#8e6be8` | Translucent crystalline nebula curtains, gossamer filaments, and ring-shadowed ocean moons. |
| **Region 3: Obsidian Rift** (`obsidian-rift`) | Void Violet `#140b24`, Smoked Indigo `#241642` | Eventide Gold `#ffbe5c`, Electric Lilac `#b88cff` | High-contrast gravitational abyss; dramatic dark silhouettes rimmed by golden accretion arcs and twin pulsar beams. |

---

## 5. Layering, Lighting, Depth & Motion Rules

1. **5–8 Authored Depth Layers per Scene:**
   - `L0 far-sky` (`parallax: 0.05`, opaque, overscan `1.18×`): deep void + distant painterly starfield.
   - `L1 deep-nebula` (`parallax: 0.14`, alpha/screen, overscan `1.22×`): broad atmospheric washes & color temperature anchor.
   - `L2 mid-structure` (`parallax: 0.28`, alpha, overscan `1.25×`): framing dust lanes, distant moons, or orbital arcs.
   - `L3–L4 hero-subject` (`parallax: 0.48–0.62`, alpha, overscan `1.20×` or positioned sprite): iconic focal landmark silhouette + rim lighting.
   - `L5 atmosphere-glow` (`parallax: 0.66`, additive/screen): baked soft corona, lens bloom, or rim-light halo.
   - `L6 foreground-dust` (`parallax: 0.85–0.95`, additive particles): sparse drifting motes scaled by quality tier (`40 / 100 / 160`).
2. **Overscan & Safe-Area Framing:**
   - Every full-bleed layer includes `≥ 20%` overscan bleed so bounded pan (`±8%`–`±12%`) and zoom (`1.0×`–`1.45×`) **never reveal a flat artwork edge**.
   - Key focal landmarks and interactive hotspots stay within the **central `60%` safe zone** so both ultrawide desktop (`21:9`) and portrait smartphone (`9:19.5`) compose cleanly without clipping.
3. **Motion Language:**
   - Idle breathing/drift: ultra-gentle sinusoidal drift (`≤ 0.4%` viewport amplitude, `18–32 s` period), completely paused in Reduced Motion or hidden tab.
   - Destination travel: `500–700 ms` damped zoom-in toward the selected hotspot anchor + soft luminance crossfade into target arrival framing (`cubic-bezier(0.22, 1, 0.36, 1)`). Returning plays the inverse zoom-out.
   - Reduced Motion (`prefers-reduced-motion: reduce`, manual toggle, or `?rm=1`): sets `data-reduced-motion="true"` on `#app`, disabling all CSS transitions/animations and replacing zoom-flight with a calm `180 ms` opacity crossfade.

---

## 6. Accepted vs. Rejected Visual Treatments

| Accepted | Rejected |
|---|---|
| Distinct regional color harmonies anchored in `#05060c` void | Generic identical purple/blue "AI nebula" backgrounds |
| Feathered premultiplied alpha edges with clean silhouettes | Cutout halos, white fringe pixels, hard rectangular crop seams |
| Subtle baked painterly grain and hand-balanced contrast | Harsh banding, blocky compression artifacts, oversaturated neon clip |
| Clean art-only layers with zero embedded labels | Baked text, fake HUD telemetry, watermarks, or accidental extra moons |
| Interactive multi-layer depth responding smoothly to pointer/touch/keys | Static opaque flattened slideshows or unprompted camera shake |

---

## 7. Planning Concept Mockups (Phase A Concept — Not Yet Implemented)

> **Note:** All wireframes below are **Phase A planning concepts** illustrating layout, hierarchy, and responsive states. They are NOT implemented UI screenshots.

### 7.1 Desktop Entry / Overview (`1280×800`, Full-Bleed Canvas)

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ [ ✦ Cosmic Atlas ]                                 [ ⌕ Jump (K) ] [ ⚙ ] [ ◌ ]│
│                                                                            │
│              ·    *          .             ✦  EMBER REACH                  │
│                     .    *                 (warm golden nebula)            │
│                                                                            │
│       ✦  AETHEL VEIL          .        *                                   │
│       (cerulean veil)                        .                             │
│                                      *                 ✦  OBSIDIAN RIFT    │
│           .                                            (violet-gold rift)  │
│                                                                            │
│                 ┌────────────────────────────────────────┐                 │
│                 │  OBSIDIAN RIFT · REGION                │                 │
│                 │  An abyssal rift rimmed in gold.       │                 │
│                 │          [ Enter Region → ]            │                 │
│                 └────────────────────────────────────────┘                 │
└────────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Destination Exploration (`eventide-maw`) & Optional Expanded Note

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ [ ← Obsidian Rift ]  /  EVENTIDE MAW               [ ⌕ Jump (K) ] [ ⚙ ] [ ◌ ]│
│                                                                            │
│                             .    *                                         │
│                      .-~''''''~-.                                          │
│                   .-'   ______   '-.        (bounded parallax +            │
│                  /    .'      '.    \        subtle radial shimmer)        │
│                 |    |  (void)  |    |                                     │
│                  \    '.______.'    /                                      │
│                   '-.  ~~~~~~~~  .-'          ✦ Echo Pulsar (sibling)      │
│                      '-~......~-'                                          │
│                                                                            │
│       ┌──────────────────────────────────────────────────────────┐         │
│       │ EVENTIDE MAW   [About ▾]                                 │         │
│       │ A gilded ring of stolen light circling a silent core.    │         │
│       │ (Expanded: Imagined Cosmic Landmark · Inspired by        │         │
│       │  black-hole accretion halos.)                            │         │
│       └──────────────────────────────────────────────────────────┘         │
└────────────────────────────────────────────────────────────────────────────┘
```

### 7.3 Wayfinder Quick-Jump Dialog (`K` / `/`), Hide-UI Mode (`H`), Mobile (`390×844`) & Error State

```text
WAYFINDER (<dialog>)                   HIDE-UI MODE (H)
┌─────────────────────────────────┐    ┌───────────────────────────────────┐
│ Find a place in the atlas... [×]│    │                                   │
├─────────────────────────────────┤    │      (100% unobstructed           │
│ OVERVIEW                        │    │       cosmic artwork canvas)      │
│  ✦ The Astral Chart             │    │                                   │
│ EMBER REACH                     │    │                                   │
│  ◦ Solaris Crown                │    │                                   │
│  ◦ Cinder Belt                  │    │                                   │
│ AETHEL VEIL                     │    │                                   │
│  ◦ Crystal Nursery              │    │                                   │
│  ◦ Verdant Halo                 │    │                         [ Show UI ]│
│ OBSIDIAN RIFT                   │    └───────────────────────────────────┘
│  ● Eventide Maw        (current)│     (subtle corner pill; full opacity
│  ◦ Echo Pulsar                  │      on focus/hover/tap; H or Esc exits)
└─────────────────────────────────┘

MOBILE PORTRAIT (390×844)              ASSET / CONTEXT ERROR (role="alert")
┌───────────────────────────┐          ┌───────────────────────────────────┐
│ [←] OBSIDIAN RIFT  [⌕][⚙] │          │ ⚠ Could not load Eventide Maw     │
│                           │          │   Artwork failed to decode or     │
│       (full-bleed         │          │   network was interrupted.        │
│        interactive        │          │   [ Retry ]  [ Return to Chart ]  │
│        2.5D scene)        │          └───────────────────────────────────┘
│                           │           (mounted outside collapsible/hidden
│ ┌───────────────────────┐ │            HUD so it is never concealed)
│ │ Eventide Maw          │ │
│ │ Gilded ring of light. │ │
│ │   [ Enter → ]  [About]│ │
│ └───────────────────────┘ │
└───────────────────────────┘
```
