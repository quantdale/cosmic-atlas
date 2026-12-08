import { describe, expect, it } from 'vitest';

import { Camera25D, computeSafeMaxPan } from '../../src/engine/camera25d.js';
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
});
