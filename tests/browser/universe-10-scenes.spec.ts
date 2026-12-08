import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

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
  status(): AtlasStatus;
}

const SHOT_DIR = process.env['ATLAS_CH4_SHOT_DIR'] ?? path.join(os.tmpdir(), 'cosmic-atlas-ch4-qa');

const BALANCED_VRAM_BUDGET_BYTES = 26 * 1024 * 1024;

const NEW_SCENE_IDS = new Set([
  'ember-reach',
  'solaris-crown',
  'cinder-belt',
  'aethel-veil',
  'crystal-nursery',
  'verdant-halo',
  'echo-pulsar'
]);

async function waitForSceneSettled(page: Page, expectedNodeId: string): Promise<AtlasStatus> {
  await page.waitForFunction(
    (targetId) => {
      const app = (window as unknown as { __ATLAS_APP__?: AtlasHandle }).__ATLAS_APP__;
      if (!app) return false;
      const st = app.status();
      return st.nav.activeNodeId === targetId && st.nav.phase === 'idle';
    },
    expectedNodeId,
    { timeout: 15_000 }
  );
  // Wait one brief animation beat so the freshly settled frame is presented cleanly.
  await page.waitForTimeout(180);
  return page.evaluate(() =>
    (window as unknown as { __ATLAS_APP__: AtlasHandle }).__ATLAS_APP__.status()
  );
}

async function clickLandmark(page: Page, label: string): Promise<void> {
  const btn = page
    .getByRole('navigation', { name: 'Scene landmarks' })
    .getByRole('button', { name: `Enter ${label}` });
  await expect(btn).toBeVisible();
  await btn.click();
}

test.describe('10-Scene Launch Universe Traversal & Budgets (Change 4)', () => {
  test('traverses all 10 scenes via real hotspots, Up navigation, and all 3 lateral sibling pairs within texture/VRAM budgets', async ({
    page
  }) => {
    fs.mkdirSync(SHOT_DIR, { recursive: true });

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?atlas25d=1&tier=balanced');

    const visited = new Set<string>();
    const capturedShots = new Set<string>();

    const verifyAndCapture = async (sceneId: string): Promise<void> => {
      const st = await waitForSceneSettled(page, sceneId);
      expect(st.nav.activeNodeId).toBe(sceneId);
      expect(st.nav.error).toBeNull();
      expect(st.contextLost).toBe(false);
      expect(st.uploadedTextureCount).toBeGreaterThanOrEqual(4);
      expect(st.uploadedTextureCount).toBeLessThanOrEqual(5);
      expect(st.estimatedVramBytes).toBeLessThanOrEqual(BALANCED_VRAM_BUDGET_BYTES);
      visited.add(sceneId);

      if (NEW_SCENE_IDS.has(sceneId) && !capturedShots.has(sceneId)) {
        const shotPath = path.join(SHOT_DIR, `${sceneId}-1280x800.png`);
        await page.screenshot({ path: shotPath });
        capturedShots.add(sceneId);
      }
    };

    // 0. Root: The Astral Chart
    await verifyAndCapture('astral-chart');

    // Branch 1: Ember Reach -> Solaris Crown <-> Cinder Belt
    await clickLandmark(page, 'Ember Reach');
    await verifyAndCapture('ember-reach');

    await clickLandmark(page, 'Solaris Crown');
    await verifyAndCapture('solaris-crown');

    await clickLandmark(page, 'Cinder Belt');
    await verifyAndCapture('cinder-belt');

    await clickLandmark(page, 'Solaris Crown');
    await verifyAndCapture('solaris-crown');

    // Return up to Astral Chart
    await page.keyboard.press('Escape');
    await verifyAndCapture('ember-reach');
    await page.keyboard.press('Escape');
    await verifyAndCapture('astral-chart');

    // Branch 2: Aethel Veil -> Crystal Nursery <-> Verdant Halo
    await clickLandmark(page, 'Aethel Veil');
    await verifyAndCapture('aethel-veil');

    await clickLandmark(page, 'Crystal Nursery');
    await verifyAndCapture('crystal-nursery');

    await clickLandmark(page, 'Verdant Halo');
    await verifyAndCapture('verdant-halo');

    await clickLandmark(page, 'Crystal Nursery');
    await verifyAndCapture('crystal-nursery');

    // Return up to Astral Chart
    await page.keyboard.press('Escape');
    await verifyAndCapture('aethel-veil');
    await page.keyboard.press('Escape');
    await verifyAndCapture('astral-chart');

    // Branch 3: Obsidian Rift -> Eventide Maw <-> Echo Pulsar
    await clickLandmark(page, 'Obsidian Rift');
    await verifyAndCapture('obsidian-rift');

    await clickLandmark(page, 'Eventide Maw');
    await verifyAndCapture('eventide-maw');

    await clickLandmark(page, 'Echo Pulsar');
    await verifyAndCapture('echo-pulsar');

    await clickLandmark(page, 'Eventide Maw');
    await verifyAndCapture('eventide-maw');

    expect(visited.size).toBe(10);
    expect(capturedShots.size).toBe(7);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
