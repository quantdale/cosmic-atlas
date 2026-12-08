import { describe, expect, it, vi } from 'vitest';

import { Canvas2DFallbackCompositor } from '../../src/engine/canvas2dCompositor.js';
import { QualityController } from '../../src/engine/qualityController.js';
import type { CompositorLayerInput } from '../../src/engine/types.js';

describe('QualityController (Change 1 Task 4.4)', () => {
  it('enforces 4 s downgrade hysteresis and rejects single slow-frame spikes', () => {
    const qc = new QualityController({ initialMode: 'auto', initialTier: 'balanced' });
    // Single 45 ms spike followed by fast frames must NOT downgrade
    qc.recordFrameInterval(45);
    for (let i = 0; i < 30; i++) qc.recordFrameInterval(16);
    expect(qc.snapshot.activeTier).toBe('balanced');

    // Sustained 25 ms frames for 3.5 s must NOT downgrade yet
    for (let i = 0; i < 140; i++) qc.recordFrameInterval(25);
    expect(qc.snapshot.activeTier).toBe('balanced');

    // Crossing 4.0 s total slow time downgrades to economy
    let downgraded = false;
    for (let i = 0; i < 40; i++) {
      if (qc.recordFrameInterval(25)) downgraded = true;
    }
    expect(downgraded).toBe(true);
    expect(qc.snapshot.activeTier).toBe('economy');
  });

  it('enforces 8 s upgrade cooldown before stepping up', () => {
    const qc = new QualityController({ initialMode: 'auto', initialTier: 'economy' });
    // 7 s of 10 ms frames (700 frames) should not upgrade yet
    for (let i = 0; i < 700; i++) qc.recordFrameInterval(10);
    expect(qc.snapshot.activeTier).toBe('economy');
    // Another 1.2 s triggers upgrade to balanced
    for (let i = 0; i < 120; i++) qc.recordFrameInterval(10);
    expect(qc.snapshot.activeTier).toBe('balanced');
  });

  it('locks manual tier override and keeps reducedMotion independent of quality', () => {
    const qc = new QualityController({ initialMode: 'high' });
    qc.setReducedMotion(true);
    for (let i = 0; i < 300; i++) qc.recordFrameInterval(40);
    expect(qc.snapshot.activeTier).toBe('high');
    expect(qc.snapshot.reducedMotion).toBe(true);
    expect(qc.shouldTickContinuously(true, false)).toBe(false);
    expect(qc.shouldTickContinuously(false, false)).toBe(true);
  });

  it('pauses ticks and ignores frame intervals while document is hidden', () => {
    const qc = new QualityController({ initialMode: 'auto', initialTier: 'balanced' });
    qc.setHidden(true);
    expect(qc.shouldTickContinuously(false, true)).toBe(false);
    for (let i = 0; i < 300; i++) qc.recordFrameInterval(50);
    expect(qc.snapshot.activeTier).toBe('balanced');
    qc.setHidden(false);
    // Resume gap (> 250 ms) is ignored
    expect(qc.recordFrameInterval(1500)).toBe(false);
    expect(qc.snapshot.activeTier).toBe('balanced');
  });

  it('reflects ambientDrift: false in snapshot and freezes Canvas2D layer/particle drift when reducedMotion is false', () => {
    const qc = new QualityController({
      initialMode: 'balanced',
      reducedMotion: false,
      ambientDrift: false
    });
    expect(qc.snapshot.ambientDrift).toBe(false);
    expect(qc.snapshot.reducedMotion).toBe(false);
    expect(qc.shouldTickContinuously(true, false)).toBe(false);

    const drawImage = vi.fn();
    const arc = vi.fn();
    const ctx = {
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      fillStyle: '#000',
      fillRect: vi.fn(),
      drawImage,
      beginPath: vi.fn(),
      arc,
      fill: vi.fn()
    } as unknown as CanvasRenderingContext2D;
    const canvas = {
      width: 1280,
      height: 720,
      getContext: vi.fn(() => ctx)
    } as unknown as HTMLCanvasElement;

    const compositor = new Canvas2DFallbackCompositor(canvas);
    const layer: CompositorLayerInput = {
      id: 'hero',
      assetId: 'hero-asset',
      bitmap: { width: 1280, height: 720, close: vi.fn() } as unknown as ImageBitmap,
      width: 1280,
      height: 720,
      parallaxFactor: 0.4,
      overscan: 1.2,
      blendMode: 'screen',
      shaderAccent: 'none',
      opacity: 0.9,
      idleAmplitude: 0.02,
      idlePeriodSec: 12,
      decodedRgbaBytes: 1280 * 720 * 4
    };
    compositor.uploadScene('test-scene', [layer]);

    // Render at two distinct timestamps with ambientDrift: false and reducedMotion: false
    compositor.render({
      primarySceneId: 'test-scene',
      primaryCamera: { x: 0.02, y: -0.01, zoom: 1.1 },
      particleDensity: 0.5,
      particleCap: 20,
      timeSec: 1.0,
      reducedMotion: false,
      ambientDrift: false
    });
    const firstLayerCall = drawImage.mock.calls[0];
    const firstParticleCall = arc.mock.calls[0];

    drawImage.mockClear();
    arc.mockClear();

    compositor.render({
      primarySceneId: 'test-scene',
      primaryCamera: { x: 0.02, y: -0.01, zoom: 1.1 },
      particleDensity: 0.5,
      particleCap: 20,
      timeSec: 4.5,
      reducedMotion: false,
      ambientDrift: false
    });
    const secondLayerCall = drawImage.mock.calls[0];
    const secondParticleCall = arc.mock.calls[0];

    expect(secondLayerCall).toEqual(firstLayerCall);
    expect(secondParticleCall).toEqual(firstParticleCall);

    // Enabling ambientDrift resumes time-based drift
    drawImage.mockClear();
    compositor.render({
      primarySceneId: 'test-scene',
      primaryCamera: { x: 0.02, y: -0.01, zoom: 1.1 },
      particleDensity: 0.5,
      particleCap: 20,
      timeSec: 4.5,
      reducedMotion: false,
      ambientDrift: true
    });
    expect(drawImage.mock.calls[0]).not.toEqual(firstLayerCall);

    compositor.dispose();
  });
});
