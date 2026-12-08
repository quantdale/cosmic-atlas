import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { validateAssetManifest, type AssetManifest } from '../../src/scenes/manifest.js';
import {
  getValidatedLaunchUniverseGraph,
  LAUNCH_UNIVERSE_GRAPH
} from '../../src/universe/catalog.js';
import type { UniverseGraph, UniverseNode } from '../../src/universe/schema.js';
import { isSafeRelativeAssetPath, validateUniverseGraph } from '../../src/universe/validate.js';

function makeNode(overrides: Partial<UniverseNode> & { id: string }): UniverseNode {
  return {
    title: overrides.id,
    scale: 'destination',
    parentId: 'astral-chart',
    childIds: [],
    siblingIds: [],
    accentColor: '#ffc876',
    shortCaption: 'Authored cosmic landmark.',
    disclosureKind: 'imagined-cosmic-landmark',
    realWorldInspiration: 'Inspired by cosmic nebulae.',
    layers: [
      {
        id: 'bg',
        assetId: `${overrides.id}-bg`,
        role: 'far-sky',
        parallaxFactor: 0.1,
        overscan: 1.2,
        blendMode: 'normal',
        shaderAccent: 'none',
        opacity: 1
      }
    ],
    hotspots: [],
    particleDensity: 0.6,
    defaultCamera: { x: 0, y: 0, zoom: 1.0 },
    cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.4 },
    ...overrides
  };
}

function makeValidGraph(): UniverseGraph {
  return {
    rootId: 'astral-chart',
    nodes: [
      makeNode({
        id: 'astral-chart',
        scale: 'overview',
        parentId: null,
        childIds: ['obsidian-rift'],
        hotspots: [
          {
            id: 'hs-rift',
            targetNodeId: 'obsidian-rift',
            label: 'Obsidian Rift',
            kind: 'child',
            anchor: { x: 0.6, y: 0.5 },
            hitRadiusNorm: 0.08,
            parallaxFactor: 0.1
          }
        ]
      }),
      makeNode({
        id: 'obsidian-rift',
        scale: 'region',
        parentId: 'astral-chart',
        childIds: ['eventide-maw'],
        hotspots: [
          {
            id: 'hs-maw',
            targetNodeId: 'eventide-maw',
            label: 'Eventide Maw',
            kind: 'child',
            anchor: { x: 0.45, y: 0.48 },
            hitRadiusNorm: 0.08,
            parallaxFactor: 0.1
          }
        ]
      }),
      makeNode({
        id: 'eventide-maw',
        scale: 'destination',
        parentId: 'obsidian-rift'
      })
    ]
  };
}

describe('universeGraph validator (Change 1 Task 2.1)', () => {
  it('accepts a valid 3-scale connected graph', () => {
    const graph = makeValidGraph();
    const res = validateUniverseGraph(graph);
    expect(res.ok, JSON.stringify(res.errors)).toBe(true);
    expect(res.errors).toHaveLength(0);
  });

  it('rejects dangling hotspot targets and asymmetric links', () => {
    const graph = makeValidGraph();
    const broken: UniverseGraph = {
      rootId: graph.rootId,
      nodes: [
        ...graph.nodes.slice(0, 2),
        makeNode({
          id: 'eventide-maw',
          parentId: 'obsidian-rift',
          siblingIds: ['nonexistent-node']
        })
      ]
    };
    const res = validateUniverseGraph(broken);
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.field === 'siblingIds')).toBe(true);
  });

  it('rejects full-bleed layers with unsafe overscan (< 1.18) or pan margin overflow', () => {
    const graph = makeValidGraph();
    const badOverscan: UniverseGraph = {
      rootId: graph.rootId,
      nodes: [
        graph.nodes[0]!,
        graph.nodes[1]!,
        makeNode({
          id: 'eventide-maw',
          parentId: 'obsidian-rift',
          layers: [
            {
              id: 'bg',
              assetId: 'eventide-maw-bg',
              role: 'far-sky',
              parallaxFactor: 0.6,
              overscan: 1.1,
              blendMode: 'normal',
              shaderAccent: 'none',
              opacity: 1
            }
          ]
        })
      ]
    };
    const res = validateUniverseGraph(badOverscan);
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.field.includes('overscan'))).toBe(true);
  });

  it('rejects path-traversal asset paths', () => {
    expect(
      isSafeRelativeAssetPath('assets/scenes/eventide-maw/hero.high.webp', 'assets/scenes/')
    ).toBe(true);
    expect(isSafeRelativeAssetPath('../secret.webp', 'assets/scenes/')).toBe(false);
    expect(isSafeRelativeAssetPath('/assets/scenes/hero.webp', 'assets/scenes/')).toBe(false);
    expect(isSafeRelativeAssetPath('https://evil.test/hero.webp', 'assets/scenes/')).toBe(false);
    expect(isSafeRelativeAssetPath('assets/scenes/../escape.webp', 'assets/scenes/')).toBe(false);
  });

  it('validates asset manifest tier wire/VRAM budgets and rejects oversized scenes', () => {
    const hash = 'a'.repeat(64);
    const valid: AssetManifest = {
      schemaVersion: 1,
      generatedAt: '2026-12-08T00:00:00Z',
      processor: {
        script: 'tools/asset-pipeline/process_assets.py',
        pythonVersion: '3.13',
        pillowVersion: '12.0.0',
        command: 'python tools/asset-pipeline/process_assets.py'
      },
      assets: [
        {
          assetId: 'eventide-maw-hero',
          sceneId: 'eventide-maw',
          role: 'hero-primary',
          layerIndex: 3,
          source: {
            provider: 'antigravity-image-generator',
            model: 'unspecified-by-harness',
            promptRef: 'docs/design/prompts/eventide-maw.md#hero',
            promptVersion: 1,
            license: 'project-original-mit',
            rightsNote: 'Original Cosmic Atlas artwork'
          },
          master: {
            path: 'assets/masters/eventide-maw/hero.master.webp',
            width: 1024,
            height: 1024,
            bytes: 200000,
            sha256: hash
          },
          hasAlpha: true,
          alphaMode: 'straight-feathered',
          colorSpace: 'srgb',
          loadPriority: 'critical',
          acceptanceStatus: 'accepted',
          variants: {
            economy: {
              path: 'assets/scenes/eventide-maw/hero.economy.webp',
              width: 512,
              height: 512,
              quality: 76,
              wireBytes: 60000,
              decodedRgbaBytes: 512 * 512 * 4,
              sha256: hash
            },
            balanced: {
              path: 'assets/scenes/eventide-maw/hero.balanced.webp',
              width: 768,
              height: 768,
              quality: 80,
              wireBytes: 120000,
              decodedRgbaBytes: 768 * 768 * 4,
              sha256: hash
            },
            high: {
              path: 'assets/scenes/eventide-maw/hero.high.webp',
              width: 1024,
              height: 1024,
              quality: 84,
              wireBytes: 240000,
              decodedRgbaBytes: 1024 * 1024 * 4,
              sha256: hash
            }
          }
        }
      ]
    };
    expect(validateAssetManifest(valid, { requireAccepted: true }).ok).toBe(true);

    const oversized: AssetManifest = {
      ...valid,
      assets: [
        {
          ...valid.assets[0]!,
          variants: {
            ...valid.assets[0]!.variants,
            economy: {
              ...valid.assets[0]!.variants.economy,
              wireBytes: 999_999 // exceeds 450 KB economy cap
            }
          }
        }
      ]
    };
    expect(validateAssetManifest(oversized).ok).toBe(false);
  });

  it('validates the 10-scene LAUNCH_UNIVERSE_GRAPH, symmetric sibling pairs, and manifest asset resolution', () => {
    const manifestPath = path.resolve(process.cwd(), 'public/assets/manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as AssetManifest;
    const knownAssetIds = new Set(manifest.assets.map((asset) => asset.assetId));

    const graph = getValidatedLaunchUniverseGraph();
    expect(graph.nodes).toHaveLength(10);

    const validation = validateUniverseGraph(LAUNCH_UNIVERSE_GRAPH, knownAssetIds);
    expect(validation.ok, JSON.stringify(validation.errors)).toBe(true);

    const byId = new Map(graph.nodes.map((node) => [node.id, node]));
    const siblingPairs: readonly (readonly [string, string])[] = [
      ['solaris-crown', 'cinder-belt'],
      ['crystal-nursery', 'verdant-halo'],
      ['eventide-maw', 'echo-pulsar']
    ];
    for (const [leftId, rightId] of siblingPairs) {
      const left = byId.get(leftId);
      const right = byId.get(rightId);
      expect(left, `missing node ${leftId}`).toBeDefined();
      expect(right, `missing node ${rightId}`).toBeDefined();
      expect(left!.siblingIds).toContain(rightId);
      expect(right!.siblingIds).toContain(leftId);
      expect(left!.hotspots.some((h) => h.kind === 'sibling' && h.targetNodeId === rightId)).toBe(
        true
      );
      expect(right!.hotspots.some((h) => h.kind === 'sibling' && h.targetNodeId === leftId)).toBe(
        true
      );
    }

    const usedAssetIds = new Set<string>();
    for (const node of graph.nodes) {
      for (const layer of node.layers) {
        expect(knownAssetIds.has(layer.assetId), `missing manifest asset ${layer.assetId}`).toBe(
          true
        );
        usedAssetIds.add(layer.assetId);
      }
    }
    expect(usedAssetIds.size).toBe(knownAssetIds.size);
  });
});
