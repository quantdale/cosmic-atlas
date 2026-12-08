/**
 * Deterministic Universe Graph Validator.
 *
 * Enforces every structural, reachability, return-path, overscan/edge-clamp,
 * and asset-reference invariant before runtime or build acceptance.
 */

import type { UniverseGraph, UniverseNode } from './schema.js';

export interface GraphValidationError {
  readonly nodeId: string;
  readonly field: string;
  readonly message: string;
}

export interface GraphValidationResult {
  readonly ok: boolean;
  readonly errors: readonly GraphValidationError[];
}

export const MIN_FULL_BLEED_OVERSCAN = 1.18;

/** Validate a relative asset path strictly under an expected directory prefix. */
export function isSafeRelativeAssetPath(path: string, requiredPrefix: string): boolean {
  if (typeof path !== 'string' || path.length === 0) return false;
  if (path.startsWith('/') || path.startsWith('\\')) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(path)) return false;
  if (path.includes('\\')) return false;
  const segments = path.split('/');
  if (segments.some((s) => s === '' || s === '.' || s === '..')) return false;
  return path.startsWith(requiredPrefix);
}

export function validateUniverseGraph(
  graph: UniverseGraph,
  knownAssetIds?: ReadonlySet<string>
): GraphValidationResult {
  const errors: GraphValidationError[] = [];
  const byId = new Map<string, UniverseNode>();

  for (const node of graph.nodes) {
    if (!node.id || node.id.trim() !== node.id) {
      errors.push({ nodeId: node.id || '<empty>', field: 'id', message: 'Invalid node ID.' });
      continue;
    }
    if (byId.has(node.id)) {
      errors.push({ nodeId: node.id, field: 'id', message: `Duplicate node ID "${node.id}".` });
      continue;
    }
    byId.set(node.id, node);
  }

  // Root checks
  const root = byId.get(graph.rootId);
  if (!root) {
    errors.push({
      nodeId: graph.rootId,
      field: 'rootId',
      message: `Root node "${graph.rootId}" does not exist in graph.`
    });
  } else {
    if (root.parentId !== null) {
      errors.push({
        nodeId: root.id,
        field: 'parentId',
        message: 'Root overview node must have parentId === null.'
      });
    }
    if (root.scale !== 'overview') {
      errors.push({
        nodeId: root.id,
        field: 'scale',
        message: `Root node "${root.id}" must have scale "overview".`
      });
    }
  }

  const rootNodes = graph.nodes.filter((n) => n.parentId === null);
  if (rootNodes.length !== 1) {
    errors.push({
      nodeId: graph.rootId,
      field: 'parentId',
      message: `Expected exactly 1 root node (parentId === null), found ${rootNodes.length}.`
    });
  }

  // Per-node structural, link symmetry, overscan & hotspot invariants
  for (const node of graph.nodes) {
    if (node.parentId !== null) {
      const parent = byId.get(node.parentId);
      if (!parent) {
        errors.push({
          nodeId: node.id,
          field: 'parentId',
          message: `Parent "${node.parentId}" does not exist.`
        });
      } else if (!parent.childIds.includes(node.id)) {
        errors.push({
          nodeId: node.id,
          field: 'parentId',
          message: `Parent "${parent.id}" does not list "${node.id}" in childIds.`
        });
      }
    }

    for (const childId of node.childIds) {
      const child = byId.get(childId);
      if (!child) {
        errors.push({
          nodeId: node.id,
          field: 'childIds',
          message: `Child "${childId}" does not exist.`
        });
      } else if (child.parentId !== node.id) {
        errors.push({
          nodeId: node.id,
          field: 'childIds',
          message: `Child "${childId}" has parentId "${String(child.parentId)}" instead of "${node.id}".`
        });
      }
    }

    for (const siblingId of node.siblingIds) {
      if (siblingId === node.id) {
        errors.push({
          nodeId: node.id,
          field: 'siblingIds',
          message: 'Node cannot list itself as a sibling.'
        });
        continue;
      }
      const sibling = byId.get(siblingId);
      if (!sibling) {
        errors.push({
          nodeId: node.id,
          field: 'siblingIds',
          message: `Sibling "${siblingId}" does not exist.`
        });
      } else if (!sibling.siblingIds.includes(node.id)) {
        errors.push({
          nodeId: node.id,
          field: 'siblingIds',
          message: `Sibling link "${node.id}" -> "${siblingId}" is not symmetric.`
        });
      }
    }

    // Camera bounds sanity
    if (
      !Number.isFinite(node.cameraBounds.minZoom) ||
      node.cameraBounds.minZoom < 1.0 ||
      node.cameraBounds.maxZoom < node.cameraBounds.minZoom
    ) {
      errors.push({
        nodeId: node.id,
        field: 'cameraBounds',
        message: 'cameraBounds must satisfy 1.0 <= minZoom <= maxZoom.'
      });
    }

    // Layer invariants
    if (node.layers.length === 0) {
      errors.push({
        nodeId: node.id,
        field: 'layers',
        message: 'Scene must define at least one artwork layer.'
      });
    }

    for (const layer of node.layers) {
      if (layer.parallaxFactor < 0 || layer.parallaxFactor > 0.95) {
        errors.push({
          nodeId: node.id,
          field: `layers.${layer.id}.parallaxFactor`,
          message: `parallaxFactor ${layer.parallaxFactor} outside [0, 0.95].`
        });
      }
      const isFullBleed = layer.fullBleed ?? true;
      if (isFullBleed) {
        if (layer.overscan < MIN_FULL_BLEED_OVERSCAN) {
          errors.push({
            nodeId: node.id,
            field: `layers.${layer.id}.overscan`,
            message: `Full-bleed layer overscan ${layer.overscan} is below minimum ${MIN_FULL_BLEED_OVERSCAN}.`
          });
        }
        const maxAllowedPan = (layer.overscan - 1) * 0.45;
        if (node.cameraBounds.maxPanNorm * layer.parallaxFactor > maxAllowedPan + 1e-6) {
          errors.push({
            nodeId: node.id,
            field: `layers.${layer.id}.overscan`,
            message: `maxPanNorm (${node.cameraBounds.maxPanNorm}) * parallaxFactor (${layer.parallaxFactor}) exceeds safe overscan margin (${maxAllowedPan.toFixed(4)}).`
          });
        }
      }
      if (knownAssetIds && !knownAssetIds.has(layer.assetId)) {
        errors.push({
          nodeId: node.id,
          field: `layers.${layer.id}.assetId`,
          message: `Asset ID "${layer.assetId}" is missing from asset manifest.`
        });
      }
    }

    // Hotspot invariants
    const seenHotspots = new Set<string>();
    for (const hs of node.hotspots) {
      if (seenHotspots.has(hs.id)) {
        errors.push({
          nodeId: node.id,
          field: `hotspots.${hs.id}`,
          message: `Duplicate hotspot ID "${hs.id}".`
        });
      }
      seenHotspots.add(hs.id);

      if (!byId.has(hs.targetNodeId)) {
        errors.push({
          nodeId: node.id,
          field: `hotspots.${hs.id}.targetNodeId`,
          message: `Hotspot target "${hs.targetNodeId}" does not exist.`
        });
      }
      if (hs.anchor.x < 0.1 || hs.anchor.x > 0.9 || hs.anchor.y < 0.1 || hs.anchor.y > 0.9) {
        errors.push({
          nodeId: node.id,
          field: `hotspots.${hs.id}.anchor`,
          message: `Hotspot anchor (${hs.anchor.x}, ${hs.anchor.y}) outside safe zone [0.1, 0.9].`
        });
      }
      if (hs.hitRadiusNorm < 0.04 || hs.hitRadiusNorm > 0.2) {
        errors.push({
          nodeId: node.id,
          field: `hotspots.${hs.id}.hitRadiusNorm`,
          message: `Hotspot hitRadiusNorm ${hs.hitRadiusNorm} outside [0.04, 0.2].`
        });
      }
    }

    // Acyclic return path to root
    if (root) {
      const visited = new Set<string>();
      let cur: UniverseNode | undefined = node;
      while (cur && cur.parentId !== null) {
        if (visited.has(cur.id)) {
          errors.push({
            nodeId: node.id,
            field: 'parentId',
            message: `Cycle detected in parent chain starting at "${node.id}".`
          });
          break;
        }
        visited.add(cur.id);
        cur = byId.get(cur.parentId);
      }
    }
  }

  // Reachability from root
  if (root) {
    const reachable = new Set<string>();
    const queue: string[] = [root.id];
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (reachable.has(id)) continue;
      reachable.add(id);
      const n = byId.get(id);
      if (!n) continue;
      for (const c of n.childIds) queue.push(c);
    }
    for (const node of graph.nodes) {
      if (!reachable.has(node.id)) {
        errors.push({
          nodeId: node.id,
          field: 'reachability',
          message: `Node "${node.id}" is unreachable from root "${root.id}".`
        });
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

export function assertValidUniverseGraph(
  graph: UniverseGraph,
  knownAssetIds?: ReadonlySet<string>
): void {
  const result = validateUniverseGraph(graph, knownAssetIds);
  if (!result.ok) {
    const details = result.errors.map((e) => `[${e.nodeId}.${e.field}] ${e.message}`).join('\n');
    throw new Error(`Invalid Cosmic Atlas universe graph:\n${details}`);
  }
}
