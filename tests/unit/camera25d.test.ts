import { describe, expect, it } from 'vitest';

import {
  Camera25D,
  computeLayerTransform,
  computeSafeMaxPan,
  DEFAULT_LAYER_TEX_ASPECT,
  type LayerTransformOptions
} from '../../src/engine/camera25d.js';
import type { SceneLayer } from '../../src/universe/schema.js';

const LAYERS: readonly SceneLayer[] = [
  {
    id: 'sky',
    assetId: 'sky',
    role: 'far-sky',
    parallaxFactor: 0.05,
    overscan: 1.18,
    blendMode: 'normal',
    shaderAccent: 'none',
    opacity: 1
  },
  {
    id: 'hero',
    assetId: 'hero',
    role: 'hero-primary',
    parallaxFactor: 0.6,
    overscan: 1.24,
    blendMode: 'normal',
    shaderAccent: 'none',
    opacity: 1
  }
];

describe('Camera25D (Change 1 Task 4.1)', () => {
  it('computes strict safe pan bounds so no full-bleed layer can expose edges', () => {
    const cap = computeSafeMaxPan(0.5, LAYERS);
    // hero: (1.24 - 1) * 0.45 / 0.6 = 0.18
    expect(cap).toBeCloseTo(0.18, 5);
    const cam = new Camera25D(
      { x: 0, y: 0, zoom: 1.0 },
      { maxPanNorm: 0.5, minZoom: 1.0, maxZoom: 1.4 },
      LAYERS
    );
    cam.panByNormalized(5, -5);
    cam.step(1, true);
    expect(Math.abs(cam.pose.x)).toBeLessThanOrEqual(cap + 1e-6);
    expect(Math.abs(cam.pose.y)).toBeLessThanOrEqual(cap + 1e-6);
  });

  it('round-trips worldToScreen and screenToWorld within 1e-4 px across viewports & zooms', () => {
    const cam = new Camera25D(
      { x: 0.06, y: -0.04, zoom: 1.28 },
      { maxPanNorm: 0.12, minZoom: 1.0, maxZoom: 1.5 },
      LAYERS
    );
    const viewports = [
      { width: 1280, height: 800 },
      { width: 1920, height: 800 },
      { width: 390, height: 844 }
    ];
    for (const vp of viewports) {
      for (const parallax of [0.05, 0.3, 0.6, 0.88]) {
        const anchor = { x: 0.64, y: 0.38 };
        const screen = cam.worldToScreen(anchor, parallax, vp);
        const world = cam.screenToWorld(screen.x, screen.y, parallax, vp);
        expect(world.x).toBeCloseTo(anchor.x, 6);
        expect(world.y).toBeCloseTo(anchor.y, 6);
      }
    }
  });

  it('settles smoothly via spring step and snaps immediately under reducedMotion', () => {
    const cam = new Camera25D(
      { x: 0, y: 0, zoom: 1.0 },
      { maxPanNorm: 0.1, minZoom: 1.0, maxZoom: 1.4 },
      LAYERS
    );
    cam.panByNormalized(0.05, 0.03);
    expect(cam.isSettled).toBe(false);
    cam.step(0.016, false);
    expect(cam.pose.x).toBeGreaterThan(0);
    expect(cam.pose.x).toBeLessThan(0.05);
    cam.step(0.016, true);
    expect(cam.isSettled).toBe(true);
    expect(cam.pose.x).toBeCloseTo(0.05, 5);
  });

  it('round-trips worldToScreen/screenToWorld with overscan, 16:9 & square texAspect, pan, zoom, and ambientDrift', () => {
    const cam = new Camera25D(
      { x: 0.05, y: -0.03, zoom: 1.24 },
      { maxPanNorm: 0.12, minZoom: 1.0, maxZoom: 1.5 },
      LAYERS
    );
    const viewports = [
      { width: 1280, height: 800 },
      { width: 390, height: 844 }
    ];
    const layerConfigs: readonly LayerTransformOptions[] = [
      {
        overscan: 1.24,
        texAspect: DEFAULT_LAYER_TEX_ASPECT,
        idleAmplitude: 0.012,
        idlePeriodSec: 14,
        timeSec: 3.7,
        ambientDrift: true
      },
      {
        overscan: 1.22,
        texAspect: 1.0,
        idleAmplitude: 0.008,
        idlePeriodSec: 10,
        timeSec: 5.2,
        ambientDrift: true
      }
    ];
    for (const vp of viewports) {
      for (const layerOpts of layerConfigs) {
        const anchor = { x: 0.68, y: 0.34 };
        const screen = cam.worldToScreen(anchor, 0.42, vp, layerOpts);
        const world = cam.screenToWorld(screen.x, screen.y, 0.42, vp, layerOpts);
        expect(world.x).toBeCloseTo(anchor.x, 6);
        expect(world.y).toBeCloseTo(anchor.y, 6);
      }
    }
  });

  it('aligns portrait 390x844 Ember Reach anchor with the WebGL2 NDC layer transform (~530 px)', () => {
    const cam = new Camera25D(
      { x: 0, y: 0, zoom: 1.0 },
      { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.42 },
      LAYERS
    );
    const viewport = { width: 390, height: 844 };
    const anchor = { x: 0.68, y: 0.34 };
    const layerOpts: LayerTransformOptions = {
      overscan: 1.24,
      texAspect: 16 / 9,
      idleAmplitude: 0,
      idlePeriodSec: 12,
      timeSec: 0,
      ambientDrift: false
    };

    const screen = cam.worldToScreen(anchor, 0.42, viewport, layerOpts);
    expect(screen.x).toBeCloseTo(529.9, 1);

    // Verify exact parity with WebGL2Compositor vertex shader NDC formula
    const t = computeLayerTransform(cam.pose, 0.42, viewport, layerOpts);
    const aPosX = anchor.x * 2 - 1;
    const aPosY = 1 - anchor.y * 2;
    const offX = t.shiftX * 2 * t.scaleX;
    const offY = -t.shiftY * 2 * t.scaleY;
    const ndcX = aPosX * t.scaleX + offX;
    const ndcY = aPosY * t.scaleY + offY;
    const glScreenX = (ndcX * 0.5 + 0.5) * viewport.width;
    const glScreenY = (0.5 - ndcY * 0.5) * viewport.height;

    expect(screen.x).toBeCloseTo(glScreenX, 6);
    expect(screen.y).toBeCloseTo(glScreenY, 6);
  });
});
