import { expect, test } from '@playwright/test';

interface PreviewHook {
  backend: 'webgl2' | 'canvas2d';
  navigate(id: string): Promise<boolean>;
  status(): {
    backend: 'webgl2' | 'canvas2d';
    contextLost: boolean;
    uploadedTextureCount: number;
    lastDrawCalls: number;
    frameCount: number;
    nav: { activeNodeId: string; phase: string; error: { kind: string } | null };
  };
  simulateContextLoss(): void;
  simulateContextRestore(): void;
}

test.describe('2.5D Compositor Foundation (Change 1 Task 5.1)', () => {
  test('renders on WebGL2, handles rapid interrupted navigation with zero texture leaks, and recovers from context loss', async ({
    page
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    await page.goto('/?atlas25d=1&synthetic=1');
    await page.waitForFunction(() =>
      Boolean((window as unknown as { __ATLAS_APP__?: PreviewHook }).__ATLAS_APP__)
    );

    const initial = await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.status()
    );
    expect(initial.backend).toBe('webgl2');
    expect(initial.nav.activeNodeId).toBe('astral-chart');
    expect(initial.uploadedTextureCount).toBe(2);

    // Rapid interrupted navigation: obsidian-rift aborted by eventide-maw
    await page.evaluate(async () => {
      const hook = (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__;
      const p1 = hook.navigate('obsidian-rift');
      const p2 = hook.navigate('eventide-maw');
      await Promise.all([p1, p2]);
    });

    // Wait for transition to settle and unload outgoing scene
    await page.waitForFunction(() => {
      const s = (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.status();
      return s.nav.phase === 'idle' && s.nav.activeNodeId === 'eventide-maw';
    });

    const settled = await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.status()
    );
    expect(settled.uploadedTextureCount).toBe(2);
    expect(settled.lastDrawCalls).toBeGreaterThanOrEqual(2);

    // Simulated context loss & restore
    await page.evaluate(() => {
      (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.simulateContextLoss();
    });
    const lost = await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.status()
    );
    expect(lost.contextLost).toBe(true);
    expect(lost.nav.error?.kind).toBe('context-lost');

    await page.evaluate(() => {
      (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.simulateContextRestore();
    });
    await page.waitForFunction(() => {
      const s = (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.status();
      return !s.contextLost && s.uploadedTextureCount === 2 && s.nav.error === null;
    });

    expect(errors).toHaveLength(0);
  });

  test('renders cleanly on forced Canvas 2D fallback (?backend=canvas2d)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    await page.goto('/?atlas25d=1&synthetic=1&backend=canvas2d');
    await page.waitForFunction(() =>
      Boolean((window as unknown as { __ATLAS_APP__?: PreviewHook }).__ATLAS_APP__)
    );

    const snap = await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: PreviewHook }).__ATLAS_APP__.status()
    );
    expect(snap.backend).toBe('canvas2d');
    expect(snap.uploadedTextureCount).toBe(2);
    expect(snap.lastDrawCalls).toBeGreaterThanOrEqual(2);
    expect(errors).toHaveLength(0);
  });
});
