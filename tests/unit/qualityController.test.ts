import { describe, expect, it } from 'vitest';

import { QualityController } from '../../src/engine/qualityController.js';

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
});
