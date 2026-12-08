# Cosmic Atlas — Handcrafted Launch Universe Roster & Contracts

- **Status:** Proposed (Phase A — awaiting Owner Approval at Gate A)
- **Date:** 2026-12-08
- **Charter Alignment:** Owner Decisions 1 (Interactive Spatial Cosmic Atlas), 3 (Artistic cosmic exploration), 5 (Perceptually seamless hybrid exploration), 6 (Handcrafted cosmic universe — finite, curated, zero procedural world generation)

---

## 1. Universe Hierarchy (10 Authored Scenes Across 3 Scales)

Every launch destination is intentionally handcrafted, visually distinct, and connected via validated parent/child/sibling links. Zero infinite maps, zero procedural world generation, zero placeholder reskins.

```mermaid
flowchart TD
    AC["0. The Astral Chart\n(astral-chart · Overview)"]
    ER["1. Ember Reach\n(ember-reach · Region)"]
    AV["2. Aethel Veil\n(aethel-veil · Region)"]
    OR["3. Obsidian Rift\n(obsidian-rift · Region)"]

    SC["1a. Solaris Crown\n(solaris-crown · Destination)"]
    CB["1b. Cinder Belt\n(cinder-belt · Destination)"]
    CN["2a. Crystal Nursery\n(crystal-nursery · Destination)"]
    VH["2b. Verdant Halo\n(verdant-halo · Destination)"]
    EM["3a. Eventide Maw\n(eventide-maw · Destination)"]
    EP["3b. Echo Pulsar\n(echo-pulsar · Destination)"]

    AC --> ER
    AC --> AV
    AC --> OR

    ER --> SC
    ER --> CB
    SC -. sibling .-> CB

    AV --> CN
    AV --> VH
    CN -. sibling .-> VH

    OR --> EM
    OR --> EP
    EM -. sibling .-> EP
```

> **Vertical Slice Gate (Phase B Milestone 2):**
> Before generating and wiring all 10 scenes, the 3-scene path **`astral-chart` → `obsidian-rift` → `eventide-maw`** (plus return) MUST be built with real final-style WebP assets and qualified against visual craft, spatial continuity, accessibility, and performance budgets.

---

## 2. Complete 10-Scene Launch Roster

| # | Stable ID | Title | Scale | Parent | Children / Siblings | Anchor `(x, y)` in Parent | Palette & Visual Identity | Shader Accent | Est. Balanced Wire / VRAM |
|---|---|---|---|---|---|---|---|---|---:|
| 0 | `astral-chart` | The Astral Chart | `overview` | `null` | `ember-reach`, `aethel-veil`, `obsidian-rift` | `(0.50, 0.50)` | Deep indigo star-sea with gilded constellation arcs connecting three luminous regions | `none` | ≤ 780 KB / ≤ 22 MB |
| 1 | `ember-reach` | Ember Reach | `region` | `astral-chart` | `solaris-crown`, `cinder-belt` | `(0.68, 0.34)` | Warm burnt-sienna & amber dust clouds framing twin solar landmarks | `none` | ≤ 820 KB / ≤ 23 MB |
| 2 | `aethel-veil` | Aethel Veil | `region` | `astral-chart` | `crystal-nursery`, `verdant-halo` | `(0.28, 0.48)` | Translucent cerulean & bioluminescent teal nebula curtains | `none` | ≤ 820 KB / ≤ 23 MB |
| 3 | `obsidian-rift` | Obsidian Rift | `region` | `astral-chart` | `eventide-maw`, `echo-pulsar` | `(0.62, 0.68)` | Dramatic abyssal violet rift illuminated by a golden horizon and twin pulsar arcs | `none` | ≤ 820 KB / ≤ 23 MB |
| 4 | `solaris-crown` | Solaris Crown | `destination` | `ember-reach` | sibling: `cinder-belt` | `(0.36, 0.44)` | Paired gilded binary giants linked by a luminous arched plasma bridge | `corona-pulse` | ≤ 880 KB / ≤ 24 MB |
| 5 | `cinder-belt` | Cinder Belt | `destination` | `ember-reach` | sibling: `solaris-crown` | `(0.66, 0.58)` | Shattered obsidian-and-ember ringed world backlit by warm dust | `none` | ≤ 850 KB / ≤ 24 MB |
| 6 | `crystal-nursery` | Crystal Nursery | `destination` | `aethel-veil` | sibling: `verdant-halo` | `(0.38, 0.42)` | Sculpted cyan-violet nebula pillars cradling newborn star clusters | `none` | ≤ 880 KB / ≤ 24 MB |
| 7 | `verdant-halo` | Verdant Halo | `destination` | `aethel-veil` | sibling: `crystal-nursery` | `(0.66, 0.56)` | Ringed bioluminescent ocean moon suspended in soft turquoise mist | `none` | ≤ 850 KB / ≤ 24 MB |
| 8 | `eventide-maw` | Eventide Maw | `destination` | `obsidian-rift` | sibling: `echo-pulsar` | `(0.42, 0.46)` | Stylized obsidian black hole framed by a sweeping golden foil accretion halo | `radial-shimmer` | ≤ 900 KB / ≤ 25 MB |
| 9 | `echo-pulsar` | Echo Pulsar | `destination` | `obsidian-rift` | sibling: `eventide-maw` | `(0.68, 0.60)` | Compact sapphire-lilac remnant casting rhythmic twin light-cones through violet dust | `corona-pulse` | ≤ 850 KB / ≤ 24 MB |

---

## 3. Authored Fictional vs. Real-World Inspiration Disclosures

Every destination's optional expanded *"About"* card explicitly marks it as an **Imagined Cosmic Landmark** and separates poetic lore from real astronomical inspiration:

- **`astral-chart`**: *Imagined Cosmic Landmark* — An artistic map linking three fictional regions of Cosmic Atlas.
- **`ember-reach` / `solaris-crown` / `cinder-belt`**: *Imagined Cosmic Landmarks* — Inspired by star-forming regions, contact binary stars, and debris-ringed exoplanets.
- **`aethel-veil` / `crystal-nursery` / `verdant-halo`**: *Imagined Cosmic Landmarks* — Inspired by emission nebulae, Bok globules, and icy ocean moons.
- **`obsidian-rift` / `eventide-maw` / `echo-pulsar`**: *Imagined Cosmic Landmarks* — Inspired by black-hole accretion disks and rotating magnetized neutron stars (pulsars).

---

## 4. Per-Scene Layer Composition Pattern

Every scene uses a shared, validated 5–7 layer stack combining reusable base layers (starfield/dust kit, 2 shared assets) with **3–4 bespoke hero/nebula/atmosphere artworks per scene** (~32 bespoke artworks total across all 10 scenes):

| Layer Slot | Role | Parallax Factor | Overscan | Blend Mode | Idle Motion |
|---|---|---:|---:|---|---|
| `L0` | `far-sky` (deep void + distant stars) | `0.05` | `1.18` | `normal` | Subtle drift (`0.002`, `32 s`) |
| `L1` | `deep-nebula` (regional color wash) | `0.15` | `1.22` | `screen` | Gentle breathe (`0.004`, `26 s`) |
| `L2` | `mid-structure` (dust lanes / arcs / moons) | `0.30` | `1.24` | `normal` | Slow sway (`0.005`, `22 s`) |
| `L3` | `hero-primary` (focal celestial landmark) | `0.50` | `1.20` | `normal` | Subtle float (`0.003`, `20 s`) |
| `L4` | `hero-accent` (ring / secondary giant / beams) | `0.62` | `1.22` | `normal` / `screen` | Phase-offset float (`0.004`, `18 s`) |
| `L5` | `atmosphere-glow` (baked corona / rim light) | `0.66` | `1.22` | `additive` | Soft opacity pulse (`±6%`, `14 s`) |
| `L6` | `foreground-dust` (seeded particle sprites) | `0.88` | n/a | `additive` | Tier-scaled count (`40 / 100 / 160`) |

---

## 5. Core TypeScript Data & Navigation Contracts

```ts
export type CosmicScale = 'overview' | 'region' | 'destination';
export type BlendMode = 'normal' | 'screen' | 'additive';
export type ShaderAccent = 'none' | 'radial-shimmer' | 'corona-pulse';
export type QualityTier = 'economy' | 'balanced' | 'high';

export interface NormalizedPoint {
  readonly x: number; // [0.15, 0.85] safe central zone
  readonly y: number; // [0.15, 0.85] safe central zone
}

export interface SceneHotspot {
  readonly id: string;
  readonly targetNodeId: string;
  readonly label: string;
  readonly kind: 'child' | 'sibling';
  readonly anchor: NormalizedPoint;
  readonly hitRadiusNorm: number; // [0.05, 0.14], min 44px touch floor enforced at runtime
  readonly parallaxLayer: number; // matches host layer parallax so hit targets never drift
}

export interface SceneLayer {
  readonly id: string;
  readonly assetId: string;
  readonly role: 'far-sky' | 'deep-nebula' | 'mid-structure' | 'hero-primary' | 'hero-accent' | 'atmosphere-glow';
  readonly parallaxFactor: number; // [0.0, 0.95]
  readonly overscan: number; // >= 1.18 for full-bleed layers
  readonly blendMode: BlendMode;
  readonly shaderAccent: ShaderAccent;
  readonly opacity: number; // (0, 1]
  readonly minQualityTier?: QualityTier;
}

export interface UniverseNode {
  readonly id: string;
  readonly title: string;
  readonly scale: CosmicScale;
  readonly parentId: string | null;
  readonly childIds: readonly string[];
  readonly siblingIds: readonly string[];
  readonly accentColor: string;
  readonly shortCaption: string;
  readonly disclosureKind: 'imagined-cosmic-landmark';
  readonly realWorldInspiration: string;
  readonly layers: readonly SceneLayer[];
  readonly hotspots: readonly SceneHotspot[];
  readonly particleDensity: number; // [0, 1] multiplier over tier particle cap
  readonly defaultCamera: { readonly x: number; readonly y: number; readonly zoom: number };
  readonly cameraBounds: { readonly maxPanNorm: number; readonly minZoom: number; readonly maxZoom: number };
}
```

### Graph Validation Invariants (Unit-Tested & Build-Gated)

1. Exactly one root node (`parentId === null`, `scale === 'overview'`, `id === 'astral-chart'`).
2. Every `parentId`, `childIds[]`, `siblingIds[]`, and `hotspot.targetNodeId` resolves to an existing node ID.
3. Parent/child relationships are symmetric; every non-root node is reachable from `astral-chart` and has an acyclic return path to `astral-chart`.
4. Every `layer.assetId` resolves to an entry in `public/assets/manifest.json` with a relative path strictly inside `assets/scenes/`.
5. Every full-bleed layer satisfies `overscan >= 1.18` and `cameraBounds.maxPanNorm` satisfies `maxPanNorm * parallaxFactor <= (overscan - 1) * 0.45` (mathematically guaranteeing flat artwork edges can never appear on screen at `minZoom >= 1.0`).
