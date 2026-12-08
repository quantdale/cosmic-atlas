import { expect, test } from '@playwright/test';

interface CrossfadeProbeSample {
  readonly topLeft: readonly [number, number, number];
  readonly bottomLeft: readonly [number, number, number];
  readonly topRight: readonly [number, number, number];
  readonly bottomRight: readonly [number, number, number];
}

interface CrossfadeProbeResourceStatus {
  readonly uploadedTextureCount: number;
  readonly scratchTargetCount: number;
  readonly sceneVramBytes: number;
  readonly scratchVramBytes: number;
  readonly estimatedVramBytes: number;
}

interface CrossfadeProbeResult {
  readonly backend: 'webgl2' | 'canvas2d';
  readonly at0: CrossfadeProbeSample;
  readonly at1: CrossfadeProbeSample;
  readonly atHalf: CrossfadeProbeSample;
  readonly duringTransition: CrossfadeProbeResourceStatus;
  readonly idle: CrossfadeProbeResourceStatus;
}

interface AtlasHandle {
  status(): {
    frameCount: number;
    nav: { activeNodeId: string; error: { kind: string } | null };
  };
  runCrossfadePixelProbe(backend: 'webgl2' | 'canvas2d'): Promise<CrossfadeProbeResult>;
}

function expectRgbClose(
  actual: readonly [number, number, number],
  expected: readonly [number, number, number],
  tolerance: number,
  label: string
): void {
  for (let i = 0; i < 3; i++) {
    expect(
      Math.abs(actual[i]! - expected[i]!),
      `${label} channel ${i}: actual=${actual[i]} expected=${expected[i]}`
    ).toBeLessThanOrEqual(tolerance);
  }
}

test.describe('Fatal Startup Recovery & Multilayer Scene Crossfade', () => {
  test('manifest HTTP 500 and malformed JSON render topmost accessible fatal overlay above #app and recover on reload', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. Intercept manifest.json with HTTP 500
    await page.route('**/assets/manifest.json', (route) =>
      route.fulfill({ status: 500, contentType: 'text/plain', body: 'Internal Server Error' })
    );
    await page.goto('/');

    const overlay = page.locator('#atlas-fatal-error[role="alert"]');
    await expect(overlay).toBeVisible();
    await expect(
      overlay.getByRole('heading', { name: 'Cosmic Atlas failed to start' })
    ).toBeVisible();
    await expect(page.locator('#app')).toHaveAttribute('aria-hidden', 'true');

    const retryBtn = overlay.getByRole('button', { name: 'Reload Atlas' });
    await expect(retryBtn).toBeVisible();
    await expect(retryBtn).toBeFocused();

    // Verify >= 44px touch target AND that elementFromPoint at card center hits inside #atlas-fatal-error
    const hitCheck = await page.evaluate(() => {
      const card = document.querySelector('#atlas-fatal-error .atlas-fatal-card');
      const btn = document.querySelector('#atlas-fatal-error .atlas-fatal-retry');
      if (!card || !btn) return null;
      const cr = card.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      const hit = document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2);
      return {
        hitInsideOverlay: Boolean(hit?.closest('#atlas-fatal-error')),
        btnWidth: Math.round(br.width),
        btnHeight: Math.round(br.height)
      };
    });
    expect(hitCheck).not.toBeNull();
    expect(hitCheck!.hitInsideOverlay).toBe(true);
    expect(hitCheck!.btnWidth).toBeGreaterThanOrEqual(44);
    expect(hitCheck!.btnHeight).toBeGreaterThanOrEqual(44);

    // 2. Also verify malformed JSON triggers the same accessible topmost overlay
    await page.unroute('**/assets/manifest.json');
    await page.route('**/assets/manifest.json', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{not-valid-json' })
    );
    await page.reload();
    await expect(overlay).toBeVisible();
    await expect(retryBtn).toBeFocused();

    // 3. Clear route and click Reload Atlas -> recovers cleanly into astral-chart
    await page.unroute('**/assets/manifest.json');
    await retryBtn.click();

    await page.waitForFunction(() =>
      Boolean((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__)
    );
    await page.waitForFunction(
      () =>
        ((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__?.status()
          .frameCount ?? 0) >= 1
    );
    const st = await page.evaluate(() =>
      (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status()
    );
    expect(st.nav.activeNodeId).toBe('astral-chart');
    expect(st.nav.error).toBeNull();
    await expect(overlay).toHaveCount(0);
  });

  function assertProbeMatch(label: 'webgl2' | 'canvas2d', probe: CrossfadeProbeResult): void {
    expect(probe.backend).toBe(label);

    // Mid-transition resource accounting (two 4-layer scenes + 128x128 RGBA8 transient scratch target)
    expect(probe.duringTransition.uploadedTextureCount).toBe(8);
    expect(probe.duringTransition.scratchTargetCount).toBe(1);
    expect(probe.duringTransition.scratchVramBytes).toBe(128 * 128 * 4);
    expect(probe.duringTransition.estimatedVramBytes).toBe(
      probe.duringTransition.sceneVramBytes + probe.duringTransition.scratchVramBytes
    );

    // Post-idle resource accounting (outgoing unloaded + transient scratch target released)
    expect(probe.idle.uploadedTextureCount).toBe(4);
    expect(probe.idle.scratchTargetCount).toBe(0);
    expect(probe.idle.scratchVramBytes).toBe(0);
    expect(probe.idle.estimatedVramBytes).toBe(probe.idle.sceneVramBytes);

    // Verify right-side-up top vs bottom orientation on idle scenes:
    // Scene A top = warm red (220, 40, 30), bottom = dark teal (16, 130, 110)
    // Scene B top = amber (240, 180, 30), bottom = violet (130, 50, 210)
    expectRgbClose(probe.at0.topLeft, [220, 40, 30], 3, `${label} at0.topLeft`);
    expectRgbClose(probe.at0.bottomLeft, [16, 130, 110], 3, `${label} at0.bottomLeft`);
    expectRgbClose(probe.at1.topLeft, [240, 180, 30], 3, `${label} at1.topLeft`);
    expectRgbClose(probe.at1.bottomLeft, [130, 50, 210], 3, `${label} at1.bottomLeft`);

    // At t = 0.5, ALL 4 regions (opaque normal + screen + additive) must equal
    // 0.5 * A_comp + 0.5 * B_comp within ±3/255 (zero (1-t)^2 dip, zero B0 bleed, right-side up)
    for (const region of ['topLeft', 'bottomLeft', 'topRight', 'bottomRight'] as const) {
      const expectedHalf: [number, number, number] = [
        Math.round(0.5 * probe.at0[region][0] + 0.5 * probe.at1[region][0]),
        Math.round(0.5 * probe.at0[region][1] + 0.5 * probe.at1[region][1]),
        Math.round(0.5 * probe.at0[region][2] + 0.5 * probe.at1[region][2])
      ];
      expectRgbClose(probe.atHalf[region], expectedHalf, 3, `${label} atHalf.${region}`);
    }
  }

  test('multilayer scene crossfade (normal + screen + additive) matches 0.5*A + 0.5*B on Canvas 2D without scratch leaks', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?synthetic=1&backend=canvas2d');
    await page.waitForFunction(() =>
      Boolean((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__)
    );

    const canvas2d = await page.evaluate(async () =>
      (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.runCrossfadePixelProbe(
        'canvas2d'
      )
    );
    assertProbeMatch('canvas2d', canvas2d);
  });

  test('multilayer scene crossfade (normal + screen + additive) matches 0.5*A + 0.5*B and Canvas 2D parity on WebGL2 without inversion or scratch leaks', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?synthetic=1');
    await page.waitForFunction(() =>
      Boolean((window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__)
    );

    const results = await page.evaluate(async () => {
      const app = (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__;
      const webgl2 = await app.runCrossfadePixelProbe('webgl2');
      const canvas2d = await app.runCrossfadePixelProbe('canvas2d');
      return { webgl2, canvas2d };
    });

    assertProbeMatch('webgl2', results.webgl2);
    assertProbeMatch('canvas2d', results.canvas2d);

    // WebGL2 and Canvas 2D must agree on the mid-transition composite across all 4 regions
    for (const region of ['topLeft', 'bottomLeft', 'topRight', 'bottomRight'] as const) {
      expectRgbClose(
        results.webgl2.atHalf[region],
        results.canvas2d.atHalf[region],
        3,
        `webgl2-vs-canvas2d atHalf.${region}`
      );
    }
  });
});
