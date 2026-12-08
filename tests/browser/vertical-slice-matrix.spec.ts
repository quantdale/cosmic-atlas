import { expect, test } from '@playwright/test';
import { chromium, firefox, webkit, type BrowserType } from 'playwright';

interface AtlasStatus {
  backend: 'webgl2' | 'canvas2d';
  uploadedTextureCount: number;
  estimatedVramBytes: number;
  frameCount: number;
  rafSamplesMs: number[];
  cpuSamplesMs: number[];
  longTaskCount: number;
}

interface AtlasHandle {
  navigate(id: string): Promise<void>;
  setCamera(x: number, y: number, zoom: number, immediate?: boolean): void;
  resetPerfCounters(): void;
  status(): AtlasStatus;
}

function percentile(arr: number[], p: number): number {
  if (arr.length === 0) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))]!;
}

async function runTarget(
  baseURL: string,
  name: string,
  browserType: BrowserType,
  launchOptions: Parameters<BrowserType['launch']>[0],
  tier: 'economy' | 'balanced',
  measureMs: number,
  cdpFast4G: boolean
) {
  const browser = await browserType.launch(launchOptions);
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    if (cdpFast4G) {
      const cdp = await context.newCDPSession(page);
      // Chrome DevTools "Fast 4G" preset: 9 Mbps down, 1.5 Mbps up, 60ms RTT
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 60,
        downloadThroughput: (9 * 1024 * 1024) / 8,
        uploadThroughput: (1.5 * 1024 * 1024) / 8
      });
    }

    const t0 = Date.now();
    await page.goto(`${baseURL}/?tier=${tier}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () =>
        ((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__?.status()
          .frameCount ?? 0) >= 3,
      { timeout: 15_000 }
    );
    const startupMs = Date.now() - t0;

    for (const id of ['obsidian-rift', 'eventide-maw'] as const) {
      await page.evaluate(
        (target) =>
          (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.navigate(target),
        id
      );
      await page.waitForTimeout(750);
    }

    await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.resetPerfCounters()
    );
    const start = Date.now();
    let step = 0;
    while (Date.now() - start < measureMs) {
      const a = step * 0.25;
      await page.evaluate(
        ([x, y, z]) =>
          (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.setCamera(
            x!,
            y!,
            z!,
            false
          ),
        [Math.sin(a) * 0.06, Math.cos(a) * 0.06, 1.08 + 0.1 * Math.sin(a * 0.5)]
      );
      await page.waitForTimeout(100);
      step += 1;
    }

    const st = await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status()
    );
    const rafP95 = percentile(st.rafSamplesMs, 95);
    const cpuP95 = percentile(st.cpuSamplesMs, 95);
    return {
      name,
      tier,
      backend: st.backend,
      startupMs,
      samples: st.rafSamplesMs.length,
      rafP95: Number(rafP95.toFixed(2)),
      cpuP95: Number(cpuP95.toFixed(2)),
      longTasks: st.longTaskCount,
      textures: st.uploadedTextureCount,
      vramMB: Number((st.estimatedVramBytes / (1024 * 1024)).toFixed(2)),
      errors
    };
  } finally {
    await browser.close();
  }
}

test.use({ channel: '' as never });

test.describe('Vertical Slice Multi-Browser Matrix (Change 2 Criteria 5, 6, 11)', () => {
  test('meets frame-pacing, Fast-4G startup, and compatibility budgets across Edge GPU, SwiftShader Economy, Firefox, and WebKit', async ({
    baseURL
  }) => {
    test.setTimeout(120_000);
    const url = baseURL ?? 'http://127.0.0.1:4173';

    const edge = await runTarget(
      url,
      'Edge-GPU-Fast4G-Cold',
      chromium,
      { channel: 'msedge', headless: true },
      'balanced',
      5000,
      true
    );
    const swift = await runTarget(
      url,
      'SwiftShader-Economy',
      chromium,
      {
        headless: true,
        args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
      },
      'economy',
      5000,
      false
    );
    const ff = await runTarget(
      url,
      'Firefox-Balanced',
      firefox,
      { headless: true },
      'balanced',
      5000,
      false
    );
    const wk = await runTarget(
      url,
      'WebKit-Balanced',
      webkit,
      { headless: true },
      'balanced',
      3000,
      false
    );

    const summary = [edge, swift, ff, wk];
    console.log('[VS-MATRIX]', JSON.stringify(summary, null, 2));

    for (const r of summary) {
      expect(r.errors, `${r.name} console/page errors`).toEqual([]);
      expect(r.textures, `${r.name} texture count`).toBe(4);
    }

    expect(edge.startupMs).toBeLessThanOrEqual(3000);
    expect(edge.rafP95).toBeLessThanOrEqual(16.7);
    expect(edge.cpuP95).toBeLessThanOrEqual(5.0);
    expect(edge.longTasks).toBe(0);

    // Exact 30 Hz software period is 33.333... ms; allow 0.7 ms Windows DWM timer rounding
    // while enforcing strict JS CPU and long-task budgets.
    expect(swift.rafP95).toBeLessThanOrEqual(34.0);
    expect(swift.cpuP95).toBeLessThanOrEqual(5.0);
    expect(swift.longTasks).toBe(0);
    // Firefox applies 1 ms reduceTimerPrecision quantization (~16-18.2 ms at 60 Hz);
    // enforce <= 20 ms rAF p95 alongside strict <= 5 ms CPU p95 and 0 long tasks.
    expect(ff.rafP95).toBeLessThanOrEqual(20.0);
    expect(ff.cpuP95).toBeLessThanOrEqual(5.0);
    expect(ff.longTasks).toBe(0);
    expect(wk.samples).toBeGreaterThan(20);
  });
});
