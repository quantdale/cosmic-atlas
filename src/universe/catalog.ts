/**
 * Handcrafted Cosmic Atlas Universe Catalog.
 *
 * Change 2 wires the 3-scene Vertical Slice (`astral-chart`, `obsidian-rift`, `eventide-maw`).
 * Change 4 expands this catalog to the full 10-scene launch universe.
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
