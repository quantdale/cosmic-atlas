/**
 * Handcrafted Cosmic Atlas Universe Catalog.
 *
 * Exports both the 3-scene Vertical Slice (`VERTICAL_SLICE_GRAPH`) for backwards
 * compatibility and the full 10-scene Launch Universe (`LAUNCH_UNIVERSE_GRAPH`).
 */

import type { UniverseGraph, UniverseNode } from './schema.js';
import { validateUniverseGraph } from './validate.js';

export const VERTICAL_SLICE_NODES: readonly UniverseNode[] = [
  {
    id: 'astral-chart',
    title: 'The Astral Chart',
    scale: 'overview',
    parentId: null,
    childIds: ['obsidian-rift'],
    siblingIds: [],
    accentColor: '#ffc876',
    shortCaption: 'A gilded chart of three luminous cosmic realms.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration:
      'Illuminated celestial star charts and deep-field astronomical sky surveys.',
    layers: [
      {
        id: 'ac-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'ac-nebula-veil',
        assetId: 'shared-nebula-veil',
        role: 'deep-nebula',
        parallaxFactor: 0.12,
        overscan: 1.2,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.62
      },
      {
        id: 'ac-deep-nebula',
        assetId: 'astral-chart-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.22,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.94
      },
      {
        id: 'ac-mid-structure',
        assetId: 'astral-chart-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.42,
        overscan: 1.24,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.9
      },
      {
        id: 'ac-atmosphere-glow',
        assetId: 'astral-chart-atmosphere-glow',
        role: 'atmosphere-glow',
        parallaxFactor: 0.62,
        overscan: 1.26,
        blendMode: 'additive',
        shaderAccent: 'none',
        opacity: 0.28,
        minQualityTier: 'balanced'
      }
    ],
    hotspots: [
      {
        id: 'hs-obsidian-rift',
        targetNodeId: 'obsidian-rift',
        label: 'Obsidian Rift',
        kind: 'child',
        anchor: { x: 0.62, y: 0.68 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.42
      }
    ],
    particleDensity: 0.75,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.42 }
  },
  {
    id: 'obsidian-rift',
    title: 'Obsidian Rift',
    scale: 'region',
    parentId: 'astral-chart',
    childIds: ['eventide-maw'],
    siblingIds: [],
    accentColor: '#b88cff',
    shortCaption: 'An abyssal violet chasm rimmed in stolen gold.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Dark molecular dust lanes and high-energy gravitational nebulae.',
    layers: [
      {
        id: 'or-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'or-deep-nebula',
        assetId: 'obsidian-rift-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.96
      },
      {
        id: 'or-mid-structure',
        assetId: 'obsidian-rift-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.34,
        overscan: 1.24,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.95
      },
      {
        id: 'or-hero-primary',
        assetId: 'obsidian-rift-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.52,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.96
      }
    ],
    hotspots: [
      {
        id: 'hs-eventide-maw',
        targetNodeId: 'eventide-maw',
        label: 'Eventide Maw',
        kind: 'child',
        anchor: { x: 0.5, y: 0.5 },
        hitRadiusNorm: 0.1,
        parallaxFactor: 0.52
      }
    ],
    particleDensity: 0.85,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.44 }
  },
  {
    id: 'eventide-maw',
    title: 'Eventide Maw',
    scale: 'destination',
    parentId: 'obsidian-rift',
    childIds: [],
    siblingIds: [],
    accentColor: '#ffbe5c',
    shortCaption: 'A gilded ring of stolen light circling a silent core.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Black-hole photon rings and relativistic accretion halos.',
    layers: [
      {
        id: 'em-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'em-deep-nebula',
        assetId: 'eventide-maw-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.92
      },
      {
        id: 'em-hero-primary',
        assetId: 'eventide-maw-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.48,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'em-atmosphere-glow',
        assetId: 'eventide-maw-atmosphere-glow',
        role: 'atmosphere-glow',
        parallaxFactor: 0.62,
        overscan: 1.26,
        blendMode: 'additive',
        shaderAccent: 'radial-shimmer',
        opacity: 0.55
      }
    ],
    hotspots: [],
    particleDensity: 0.9,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 }
  }
];

export const VERTICAL_SLICE_GRAPH: UniverseGraph = {
  rootId: 'astral-chart',
  nodes: VERTICAL_SLICE_NODES
};

export function getValidatedVerticalSliceGraph(): UniverseGraph {
  const validation = validateUniverseGraph(VERTICAL_SLICE_GRAPH);
  if (!validation.ok) {
    throw new Error(
      `Invalid VERTICAL_SLICE_GRAPH: ${validation.errors.map((e) => e.message).join('; ')}`
    );
  }
  return VERTICAL_SLICE_GRAPH;
}

export const LAUNCH_UNIVERSE_NODES: readonly UniverseNode[] = [
  {
    id: 'astral-chart',
    title: 'The Astral Chart',
    scale: 'overview',
    parentId: null,
    childIds: ['ember-reach', 'aethel-veil', 'obsidian-rift'],
    siblingIds: [],
    accentColor: '#ffc876',
    shortCaption: 'A gilded chart of three luminous cosmic realms.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration:
      'Illuminated celestial star charts and deep-field astronomical sky surveys.',
    layers: [
      {
        id: 'ac-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'ac-nebula-veil',
        assetId: 'shared-nebula-veil',
        role: 'deep-nebula',
        parallaxFactor: 0.12,
        overscan: 1.2,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.62
      },
      {
        id: 'ac-deep-nebula',
        assetId: 'astral-chart-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.22,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.94
      },
      {
        id: 'ac-mid-structure',
        assetId: 'astral-chart-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.42,
        overscan: 1.24,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.9
      },
      {
        id: 'ac-atmosphere-glow',
        assetId: 'astral-chart-atmosphere-glow',
        role: 'atmosphere-glow',
        parallaxFactor: 0.62,
        overscan: 1.26,
        blendMode: 'additive',
        shaderAccent: 'none',
        opacity: 0.28,
        minQualityTier: 'balanced'
      }
    ],
    hotspots: [
      {
        id: 'hs-ember-reach',
        targetNodeId: 'ember-reach',
        label: 'Ember Reach',
        kind: 'child',
        anchor: { x: 0.68, y: 0.34 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.42
      },
      {
        id: 'hs-aethel-veil',
        targetNodeId: 'aethel-veil',
        label: 'Aethel Veil',
        kind: 'child',
        anchor: { x: 0.28, y: 0.48 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.42
      },
      {
        id: 'hs-obsidian-rift',
        targetNodeId: 'obsidian-rift',
        label: 'Obsidian Rift',
        kind: 'child',
        anchor: { x: 0.62, y: 0.68 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.42
      }
    ],
    particleDensity: 0.75,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.42 }
  },
  {
    id: 'ember-reach',
    title: 'Ember Reach',
    scale: 'region',
    parentId: 'astral-chart',
    childIds: ['solaris-crown', 'cinder-belt'],
    siblingIds: [],
    accentColor: '#ff9457',
    shortCaption: 'Warm amber dust clouds framing twin solar landmarks.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration:
      'Star-forming molecular clouds, contact binary stars, and debris-ringed exoplanets.',
    layers: [
      {
        id: 'er-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'er-deep-nebula',
        assetId: 'ember-reach-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.96
      },
      {
        id: 'er-mid-structure',
        assetId: 'ember-reach-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.34,
        overscan: 1.24,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.95
      },
      {
        id: 'er-hero-primary',
        assetId: 'ember-reach-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.52,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.96
      }
    ],
    hotspots: [
      {
        id: 'hs-solaris-crown',
        targetNodeId: 'solaris-crown',
        label: 'Solaris Crown',
        kind: 'child',
        anchor: { x: 0.36, y: 0.44 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.52
      },
      {
        id: 'hs-cinder-belt',
        targetNodeId: 'cinder-belt',
        label: 'Cinder Belt',
        kind: 'child',
        anchor: { x: 0.66, y: 0.58 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.52
      }
    ],
    particleDensity: 0.85,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.44 }
  },
  {
    id: 'aethel-veil',
    title: 'Aethel Veil',
    scale: 'region',
    parentId: 'astral-chart',
    childIds: ['crystal-nursery', 'verdant-halo'],
    siblingIds: [],
    accentColor: '#5ee6d8',
    shortCaption: 'Translucent cerulean curtains drifting over luminous nurseries.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Emission nebulae, Bok globules, and icy ocean moons.',
    layers: [
      {
        id: 'av-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'av-deep-nebula',
        assetId: 'aethel-veil-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.95
      },
      {
        id: 'av-mid-structure',
        assetId: 'aethel-veil-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.34,
        overscan: 1.24,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.9
      },
      {
        id: 'av-hero-primary',
        assetId: 'aethel-veil-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.52,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.96
      }
    ],
    hotspots: [
      {
        id: 'hs-crystal-nursery',
        targetNodeId: 'crystal-nursery',
        label: 'Crystal Nursery',
        kind: 'child',
        anchor: { x: 0.38, y: 0.42 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.52
      },
      {
        id: 'hs-verdant-halo',
        targetNodeId: 'verdant-halo',
        label: 'Verdant Halo',
        kind: 'child',
        anchor: { x: 0.66, y: 0.56 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.52
      }
    ],
    particleDensity: 0.85,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.44 }
  },
  {
    id: 'obsidian-rift',
    title: 'Obsidian Rift',
    scale: 'region',
    parentId: 'astral-chart',
    childIds: ['eventide-maw', 'echo-pulsar'],
    siblingIds: [],
    accentColor: '#b88cff',
    shortCaption: 'An abyssal violet chasm rimmed in stolen gold.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration:
      'Black-hole accretion disks and rotating magnetized neutron stars (pulsars).',
    layers: [
      {
        id: 'or-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'or-deep-nebula',
        assetId: 'obsidian-rift-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.96
      },
      {
        id: 'or-mid-structure',
        assetId: 'obsidian-rift-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.34,
        overscan: 1.24,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.95
      },
      {
        id: 'or-hero-primary',
        assetId: 'obsidian-rift-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.52,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.96
      }
    ],
    hotspots: [
      {
        id: 'hs-eventide-maw',
        targetNodeId: 'eventide-maw',
        label: 'Eventide Maw',
        kind: 'child',
        anchor: { x: 0.42, y: 0.46 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.52
      },
      {
        id: 'hs-echo-pulsar',
        targetNodeId: 'echo-pulsar',
        label: 'Echo Pulsar',
        kind: 'child',
        anchor: { x: 0.68, y: 0.6 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.52
      }
    ],
    particleDensity: 0.85,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.44 }
  },
  {
    id: 'solaris-crown',
    title: 'Solaris Crown',
    scale: 'destination',
    parentId: 'ember-reach',
    childIds: [],
    siblingIds: ['cinder-belt'],
    accentColor: '#ffbe5c',
    shortCaption: 'Paired gilded binary giants linked by a luminous plasma bridge.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Contact binary stars and coronal magnetic mass-transfer bridges.',
    layers: [
      {
        id: 'sc-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'sc-deep-nebula',
        assetId: 'solaris-crown-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.92
      },
      {
        id: 'sc-hero-primary',
        assetId: 'solaris-crown-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.48,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'sc-atmosphere-glow',
        assetId: 'solaris-crown-atmosphere-glow',
        role: 'atmosphere-glow',
        parallaxFactor: 0.62,
        overscan: 1.26,
        blendMode: 'additive',
        shaderAccent: 'corona-pulse',
        opacity: 0.55
      }
    ],
    hotspots: [
      {
        id: 'hs-sibling-cinder-belt',
        targetNodeId: 'cinder-belt',
        label: 'Cinder Belt',
        kind: 'sibling',
        anchor: { x: 0.76, y: 0.54 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.48
      }
    ],
    particleDensity: 0.9,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 }
  },
  {
    id: 'cinder-belt',
    title: 'Cinder Belt',
    scale: 'destination',
    parentId: 'ember-reach',
    childIds: [],
    siblingIds: ['solaris-crown'],
    accentColor: '#ff7b47',
    shortCaption: 'A shattered obsidian-and-ember ringed world backlit by warm dust.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Debris-ringed exoplanets and young circumstellar asteroid belts.',
    layers: [
      {
        id: 'cb-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'cb-deep-nebula',
        assetId: 'cinder-belt-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.94
      },
      {
        id: 'cb-mid-structure',
        assetId: 'cinder-belt-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.34,
        overscan: 1.24,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 0.95
      },
      {
        id: 'cb-hero-primary',
        assetId: 'cinder-belt-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.5,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      }
    ],
    hotspots: [
      {
        id: 'hs-sibling-solaris-crown',
        targetNodeId: 'solaris-crown',
        label: 'Solaris Crown',
        kind: 'sibling',
        anchor: { x: 0.24, y: 0.46 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.5
      }
    ],
    particleDensity: 0.88,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 }
  },
  {
    id: 'crystal-nursery',
    title: 'Crystal Nursery',
    scale: 'destination',
    parentId: 'aethel-veil',
    childIds: [],
    siblingIds: ['verdant-halo'],
    accentColor: '#73e8ff',
    shortCaption: 'Sculpted cyan-violet nebula pillars cradling newborn star clusters.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Star-forming emission nebulae and dense Bok globules.',
    layers: [
      {
        id: 'cn-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'cn-deep-nebula',
        assetId: 'crystal-nursery-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.94
      },
      {
        id: 'cn-hero-primary',
        assetId: 'crystal-nursery-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.48,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'cn-atmosphere-glow',
        assetId: 'crystal-nursery-atmosphere-glow',
        role: 'atmosphere-glow',
        parallaxFactor: 0.62,
        overscan: 1.26,
        blendMode: 'additive',
        shaderAccent: 'none',
        opacity: 0.48
      }
    ],
    hotspots: [
      {
        id: 'hs-sibling-verdant-halo',
        targetNodeId: 'verdant-halo',
        label: 'Verdant Halo',
        kind: 'sibling',
        anchor: { x: 0.76, y: 0.54 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.48
      }
    ],
    particleDensity: 0.9,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 }
  },
  {
    id: 'verdant-halo',
    title: 'Verdant Halo',
    scale: 'destination',
    parentId: 'aethel-veil',
    childIds: [],
    siblingIds: ['crystal-nursery'],
    accentColor: '#4fe8c0',
    shortCaption: 'A ringed bioluminescent ocean moon suspended in turquoise mist.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Icy ocean moons and cryovolcanic planetary ring systems.',
    layers: [
      {
        id: 'vh-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'vh-deep-nebula',
        assetId: 'verdant-halo-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.94
      },
      {
        id: 'vh-mid-structure',
        assetId: 'verdant-halo-mid-structure',
        role: 'mid-structure',
        parallaxFactor: 0.34,
        overscan: 1.24,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.9
      },
      {
        id: 'vh-hero-primary',
        assetId: 'verdant-halo-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.5,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      }
    ],
    hotspots: [
      {
        id: 'hs-sibling-crystal-nursery',
        targetNodeId: 'crystal-nursery',
        label: 'Crystal Nursery',
        kind: 'sibling',
        anchor: { x: 0.24, y: 0.46 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.5
      }
    ],
    particleDensity: 0.86,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 }
  },
  {
    id: 'eventide-maw',
    title: 'Eventide Maw',
    scale: 'destination',
    parentId: 'obsidian-rift',
    childIds: [],
    siblingIds: ['echo-pulsar'],
    accentColor: '#ffbe5c',
    shortCaption: 'A gilded ring of stolen light circling a silent core.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Black-hole photon rings and relativistic accretion halos.',
    layers: [
      {
        id: 'em-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'em-deep-nebula',
        assetId: 'eventide-maw-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.92
      },
      {
        id: 'em-hero-primary',
        assetId: 'eventide-maw-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.48,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'em-atmosphere-glow',
        assetId: 'eventide-maw-atmosphere-glow',
        role: 'atmosphere-glow',
        parallaxFactor: 0.62,
        overscan: 1.26,
        blendMode: 'additive',
        shaderAccent: 'radial-shimmer',
        opacity: 0.55
      }
    ],
    hotspots: [
      {
        id: 'hs-sibling-echo-pulsar',
        targetNodeId: 'echo-pulsar',
        label: 'Echo Pulsar',
        kind: 'sibling',
        anchor: { x: 0.76, y: 0.54 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.48
      }
    ],
    particleDensity: 0.9,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 }
  },
  {
    id: 'echo-pulsar',
    title: 'Echo Pulsar',
    scale: 'destination',
    parentId: 'obsidian-rift',
    childIds: [],
    siblingIds: ['eventide-maw'],
    accentColor: '#8aa8ff',
    shortCaption: 'A sapphire-lilac remnant casting twin light-cones through violet dust.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration:
      'Rotating magnetized neutron stars (pulsars) and synchrotron wind nebulae.',
    layers: [
      {
        id: 'ep-far-sky',
        assetId: 'shared-far-sky',
        role: 'far-sky',
        parallaxFactor: 0.05,
        overscan: 1.18,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'ep-deep-nebula',
        assetId: 'echo-pulsar-deep-nebula',
        role: 'deep-nebula',
        parallaxFactor: 0.16,
        overscan: 1.22,
        blendMode: 'screen',
        shaderAccent: 'none',
        opacity: 0.92
      },
      {
        id: 'ep-hero-primary',
        assetId: 'echo-pulsar-hero-primary',
        role: 'hero-primary',
        parallaxFactor: 0.48,
        overscan: 1.22,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      },
      {
        id: 'ep-atmosphere-glow',
        assetId: 'echo-pulsar-atmosphere-glow',
        role: 'atmosphere-glow',
        parallaxFactor: 0.62,
        overscan: 1.26,
        blendMode: 'additive',
        shaderAccent: 'corona-pulse',
        opacity: 0.55
      }
    ],
    hotspots: [
      {
        id: 'hs-sibling-eventide-maw',
        targetNodeId: 'eventide-maw',
        label: 'Eventide Maw',
        kind: 'sibling',
        anchor: { x: 0.24, y: 0.46 },
        hitRadiusNorm: 0.09,
        parallaxFactor: 0.48
      }
    ],
    particleDensity: 0.9,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 }
  }
];

export const LAUNCH_UNIVERSE_GRAPH: UniverseGraph = {
  rootId: 'astral-chart',
  nodes: LAUNCH_UNIVERSE_NODES
};

export function getValidatedLaunchUniverseGraph(): UniverseGraph {
  const validation = validateUniverseGraph(LAUNCH_UNIVERSE_GRAPH);
  if (!validation.ok) {
    throw new Error(
      `Invalid LAUNCH_UNIVERSE_GRAPH: ${validation.errors.map((e) => e.message).join('; ')}`
    );
  }
  return LAUNCH_UNIVERSE_GRAPH;
}
