/**
 * Cosmic Atlas 2.5D — Semantic Accessible Spatial Overlay.
 *
 * Projects every `node.hotspots` anchor via `Camera25D.worldToScreen` into
 * keyboard-focusable `<button>` elements inside `<nav aria-label="Scene landmarks">`,
 * with >= 44 px touch targets and an `aria-live="polite"` arrival announcer.
 */

import {
  DEFAULT_LAYER_TEX_ASPECT,
  type Camera25D,
  type ViewportRect
} from '../engine/camera25d.js';
import type { CosmicScale, SceneHotspot, SceneLayer, UniverseNode } from '../universe/schema.js';

export interface A11yOverlayOptions {
  readonly onNavigate: (targetNodeId: string) => void;
  readonly onSelectHotspot?: (hotspotId: string | null) => void;
  readonly getAssetAspect?: (assetId: string) => number | undefined;
}

export interface OverlayFrameState {
  readonly timeSec?: number;
  readonly ambientDrift?: boolean;
}

export interface A11yOverlayHandle {
  readonly root: HTMLElement;
  setNode(node: UniverseNode): void;
  updatePositions(camera: Camera25D, viewport: ViewportRect, frame?: OverlayFrameState): void;
  announceArrival(node: UniverseNode): void;
  setHidden(hidden: boolean): void;
  dispose(): void;
}

interface WaypointEntry {
  readonly hotspot: SceneHotspot;
  readonly button: HTMLButtonElement;
  readonly overscan: number;
  readonly texAspect: number;
  readonly idleAmplitude: number;
  readonly idlePeriodSec: number;
  lastX: number;
  lastY: number;
}

function resolveHostLayer(node: UniverseNode, hotspot: SceneHotspot): SceneLayer | undefined {
  let exactMatch: SceneLayer | undefined;
  for (const layer of node.layers) {
    if (Math.abs(layer.parallaxFactor - hotspot.parallaxFactor) < 1e-4) {
      if (layer.role === 'hero-primary' || layer.role === 'mid-structure') {
        return layer;
      }
      exactMatch ??= layer;
    }
  }
  if (exactMatch) return exactMatch;

  let closest: SceneLayer | undefined;
  let bestDelta = Number.POSITIVE_INFINITY;
  for (const layer of node.layers) {
    const delta = Math.abs(layer.parallaxFactor - hotspot.parallaxFactor);
    if (delta < bestDelta) {
      bestDelta = delta;
      closest = layer;
    }
  }
  return closest;
}

const SCALE_DISPLAY: Readonly<Record<CosmicScale, string>> = {
  overview: 'Overview',
  region: 'Region',
  destination: 'Destination'
};

export function createA11yOverlay(options: A11yOverlayOptions): A11yOverlayHandle {
  const container = document.createElement('div');
  container.className = 'atlas-a11y-root';

  const nav = document.createElement('nav');
  nav.className = 'atlas-a11y-overlay';
  nav.setAttribute('aria-label', 'Scene landmarks');

  const liveRegion = document.createElement('div');
  liveRegion.className = 'atlas-sr-only';
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');

  container.append(nav, liveRegion);

  let entries: WaypointEntry[] = [];
  let lastAnnouncedNodeId: string | null = null;

  const setNode = (node: UniverseNode): void => {
    nav.replaceChildren();
    entries = [];

    for (const hotspot of node.hotspots) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'atlas-waypoint';
      btn.dataset['hotspotId'] = hotspot.id;
      btn.dataset['targetNodeId'] = hotspot.targetNodeId;
      btn.setAttribute('aria-label', `Enter ${hotspot.label}`);

      const dot = document.createElement('span');
      dot.className = 'atlas-waypoint-dot';
      dot.setAttribute('aria-hidden', 'true');

      const label = document.createElement('span');
      label.className = 'atlas-waypoint-label';
      label.textContent = hotspot.label;

      btn.append(dot, label);

      btn.addEventListener('click', () => {
        options.onNavigate(hotspot.targetNodeId);
      });
      btn.addEventListener('focus', () => {
        options.onSelectHotspot?.(hotspot.id);
      });
      btn.addEventListener('mouseenter', () => {
        options.onSelectHotspot?.(hotspot.id);
      });

      const hostLayer = resolveHostLayer(node, hotspot);
      const texAspect = hostLayer
        ? (options.getAssetAspect?.(hostLayer.assetId) ?? DEFAULT_LAYER_TEX_ASPECT)
        : DEFAULT_LAYER_TEX_ASPECT;

      nav.append(btn);
      entries.push({
        hotspot,
        button: btn,
        overscan: hostLayer?.overscan ?? 1,
        texAspect,
        idleAmplitude: hostLayer?.idleAmplitude ?? 0,
        idlePeriodSec: hostLayer?.idlePeriodSec ?? 12,
        lastX: Number.NaN,
        lastY: Number.NaN
      });
    }
  };

  const updatePositions = (
    camera: Camera25D,
    viewport: ViewportRect,
    frame?: OverlayFrameState
  ): void => {
    if (entries.length === 0 || viewport.width <= 0 || viewport.height <= 0) return;
    const minX = 48;
    const maxX = Math.max(minX, viewport.width - 48);
    const minY = 64;
    const maxY = Math.max(minY, viewport.height - 116);

    for (const entry of entries) {
      const pt = camera.worldToScreen(
        entry.hotspot.anchor,
        entry.hotspot.parallaxFactor,
        viewport,
        {
          overscan: entry.overscan,
          texAspect: entry.texAspect,
          idleAmplitude: entry.idleAmplitude,
          idlePeriodSec: entry.idlePeriodSec,
          ...(frame?.timeSec !== undefined ? { timeSec: frame.timeSec } : {}),
          ...(frame?.ambientDrift !== undefined ? { ambientDrift: frame.ambientDrift } : {})
        }
      );
      const clampedX = Math.round(Math.min(maxX, Math.max(minX, pt.x)));
      const clampedY = Math.round(Math.min(maxY, Math.max(minY, pt.y)));
      if (clampedX !== entry.lastX || clampedY !== entry.lastY) {
        entry.lastX = clampedX;
        entry.lastY = clampedY;
        entry.button.style.left = `${clampedX}px`;
        entry.button.style.top = `${clampedY}px`;
      }
    }
  };

  const announceArrival = (node: UniverseNode): void => {
    if (node.id === lastAnnouncedNodeId) return;
    lastAnnouncedNodeId = node.id;
    liveRegion.textContent = `Arrived at ${node.title} — ${SCALE_DISPLAY[node.scale]}`;
  };

  const setHidden = (hidden: boolean): void => {
    nav.hidden = hidden;
    nav.inert = hidden;
  };

  return {
    root: container,
    setNode,
    updatePositions,
    announceArrival,
    setHidden,
    dispose(): void {
      nav.replaceChildren();
      entries = [];
      container.remove();
    }
  };
}
