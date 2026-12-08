import { expect, test, type Page } from '@playwright/test';

interface AtlasStatus {
  backend: 'webgl2' | 'canvas2d';
  contextLost: boolean;
  uploadedTextureCount: number;
  estimatedVramBytes: number;
  frameCount: number;
  nav: {
    activeNodeId: string;
    phase: 'idle' | 'loading' | 'transitioning' | 'error';
    error: { kind: string; message: string; recoverable: boolean } | null;
  };
}

interface AtlasHandle {
  navigate(id: string): Promise<boolean>;
  status(): AtlasStatus;
}

const BALANCED_VRAM_BUDGET_BYTES = 26 * 1024 * 1024;

const ALL_TEN_SCENES = [
  'astral-chart',
  'ember-reach',
  'solaris-crown',
  'cinder-belt',
  'aethel-veil',
  'crystal-nursery',
  'verdant-halo',
  'obsidian-rift',
  'eventide-maw',
  'echo-pulsar'
] as const;

async function waitForSettled(page: Page, expectedId: string): Promise<AtlasStatus> {
  await page.waitForFunction(
    (targetId) => {
      const app = (window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__;
      if (!app) return false;
      const st = app.status();
      return st.nav.activeNodeId === targetId && st.nav.phase === 'idle';
    },
    expectedId,
    { timeout: 15_000 }
  );
  return page.evaluate(() =>
    (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status()
  );
}

test.describe('Soak, Hidden-Tab Pause & Multi-Viewport Hardening (Change 5)', () => {
  test('25-hop traversal soak across all 10 scenes preserves single-scene texture/VRAM budgets and bounded JS heap', async ({
    page
  }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?tier=balanced');
    await waitForSettled(page, 'astral-chart');

    const readHeapBytes = async (): Promise<number | null> =>
      page.evaluate(() => {
        const perf = performance as Performance & {
          memory?: { usedJSHeapSize: number };
        };
        return typeof perf.memory?.usedJSHeapSize === 'number' ? perf.memory.usedJSHeapSize : null;
      });

    // Warm one scene before taking baseline heap so initial JIT/caches settle
    await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.navigate('ember-reach')
    );
    await waitForSettled(page, 'ember-reach');
    const baselineHeap = await readHeapBytes();

    const visited = new Set<string>(['astral-chart', 'ember-reach']);
    const hopSequence: string[] = [
      'solaris-crown',
      'cinder-belt',
      'ember-reach',
      'astral-chart',
      'aethel-veil',
      'crystal-nursery',
      'verdant-halo',
      'aethel-veil',
      'astral-chart',
      'obsidian-rift',
      'eventide-maw',
      'echo-pulsar',
      'obsidian-rift',
      'astral-chart',
      'ember-reach',
      'solaris-crown',
      'cinder-belt',
      'aethel-veil',
      'crystal-nursery',
      'verdant-halo',
      'obsidian-rift',
      'eventide-maw',
      'echo-pulsar',
      'ember-reach',
      'astral-chart'
    ];
    expect(hopSequence).toHaveLength(25);

    for (const target of hopSequence) {
      await page.evaluate(
        (id) => (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.navigate(id),
        target
      );
      const st = await waitForSettled(page, target);
      expect(st.nav.error).toBeNull();
      expect(st.contextLost).toBe(false);
      expect(st.uploadedTextureCount).toBeLessThanOrEqual(5);
      expect(st.estimatedVramBytes).toBeLessThanOrEqual(BALANCED_VRAM_BUDGET_BYTES);
      visited.add(target);
    }

    expect(visited.size).toBe(ALL_TEN_SCENES.length);

    const finalHeap = await readHeapBytes();
    if (baselineHeap !== null && finalHeap !== null && baselineHeap > 0) {
      const ratio = finalHeap / baselineHeap;
      // Guard against runaway JS heap growth (allow modest browser GC variance)
      expect(ratio).toBeLessThan(2.5);
    }

    expect(errors).toEqual([]);
  });

  test('pauses compositor draws (0 frames) when document.hidden is true and resumes on visible', async ({
    page
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?tier=balanced');
    await waitForSettled(page, 'astral-chart');

    // Simulate hidden tab
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        get: () => true
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await page.waitForTimeout(100);
    const hiddenBefore = await page.evaluate(
      () => (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status().frameCount
    );
    await page.waitForTimeout(350);
    const hiddenAfter = await page.evaluate(
      () => (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status().frameCount
    );
    expect(hiddenAfter).toBe(hiddenBefore);

    // Restore visible tab -> draws resume
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        get: () => false
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await page.waitForFunction(
      (prev) =>
        ((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__?.status()
          .frameCount ?? 0) > prev,
      hiddenAfter,
      { timeout: 5_000 }
    );

    expect(errors).toEqual([]);
  });

  test('maintains zero horizontal overflow and valid canvas dimensions across all 5 target viewports', async ({
    page
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    const viewports = [
      { width: 1280, height: 800 },
      { width: 1920, height: 800 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 844, height: 390 }
    ] as const;

    await page.setViewportSize(viewports[0]);
    await page.goto('/?tier=balanced');
    await waitForSettled(page, 'astral-chart');

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(150);
      const metrics = await page.evaluate(() => {
        const canvas = document.getElementById('scene') as HTMLCanvasElement | null;
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          canvasWidth: canvas?.width ?? 0,
          canvasHeight: canvas?.height ?? 0
        };
      });
      expect(
        metrics.scrollWidth,
        `horizontal overflow at ${vp.width}x${vp.height}`
      ).toBeLessThanOrEqual(metrics.clientWidth);
      expect(metrics.canvasWidth).toBeGreaterThan(0);
      expect(metrics.canvasHeight).toBeGreaterThan(0);
    }

    expect(errors).toEqual([]);
  });
});
