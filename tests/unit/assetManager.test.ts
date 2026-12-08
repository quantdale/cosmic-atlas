import { describe, expect, it, vi } from 'vitest';

import { AssetManager } from '../../src/assets/assetManager.js';
import { ResourceManager25D } from '../../src/assets/resourceManager.js';
import { ResourceScope25D } from '../../src/assets/resourceScope.js';
import type { AssetManifest } from '../../src/scenes/manifest.js';

const HASH = 'b'.repeat(64);

function sampleManifest(): AssetManifest {
  return {
    schemaVersion: 1,
    generatedAt: '2026-12-08T00:00:00Z',
    processor: {
      script: 'tools/asset-pipeline/process_assets.py',
      pythonVersion: '3.13',
      pillowVersion: '12.0.0',
      command: 'python tools/asset-pipeline/process_assets.py'
    },
    assets: [
      {
        assetId: 'rift-bg',
        sceneId: 'obsidian-rift',
        role: 'far-sky',
        layerIndex: 0,
        source: {
          provider: 'antigravity-image-generator',
          model: 'unspecified-by-harness',
          promptRef: 'docs/design/prompts/obsidian-rift.md#bg',
          promptVersion: 1,
          license: 'project-original-mit',
          rightsNote: 'Original Cosmic Atlas artwork'
        },
        master: {
          path: 'assets/masters/obsidian-rift/bg.master.webp',
          width: 1920,
          height: 1080,
          bytes: 300000,
          sha256: HASH
        },
        hasAlpha: false,
        alphaMode: 'opaque',
        colorSpace: 'srgb',
        loadPriority: 'critical',
        acceptanceStatus: 'accepted',
        variants: {
          economy: {
            path: 'assets/scenes/obsidian-rift/bg.economy.webp',
            width: 960,
            height: 540,
            quality: 76,
            wireBytes: 50000,
            decodedRgbaBytes: 960 * 540 * 4,
            sha256: HASH
          },
          balanced: {
            path: 'assets/scenes/obsidian-rift/bg.balanced.webp',
            width: 1280,
            height: 720,
            quality: 80,
            wireBytes: 90000,
            decodedRgbaBytes: 1280 * 720 * 4,
            sha256: HASH
          },
          high: {
            path: 'assets/scenes/obsidian-rift/bg.high.webp',
            width: 1920,
            height: 1080,
            quality: 84,
            wireBytes: 180000,
            decodedRgbaBytes: 1920 * 1080 * 4,
            sha256: HASH
          }
        }
      }
    ]
  };
}

describe('ResourceScope25D, ResourceManager25D & AssetManager (Change 1 Tasks 3.1–3.2)', () => {
  it('disposes tracked 2.5D resources in reverse registration order', () => {
    const order: string[] = [];
    const scope = new ResourceScope25D('scene-a');
    scope.track('texture', { id: 1 }, () => order.push('tex1'), 1024);
    scope.track('imageBitmap', { id: 2 }, () => order.push('bmp2'), 2048);
    expect(scope.snapshot().texture).toBe(1);
    expect(scope.snapshot().estimatedGpuBytes).toBe(3072);
    scope.disposeAll();
    expect(order).toEqual(['bmp2', 'tex1']);
    expect(scope.snapshot().estimatedGpuBytes).toBe(0);
  });

  it('evicts least-recently-used cache entries when byte budget is exceeded', () => {
    const evicted: string[] = [];
    const mgr = new ResourceManager25D(100);
    mgr.put('a', {}, 60, () => evicted.push('a'));
    mgr.put('b', {}, 60, () => evicted.push('b'));
    expect(evicted).toEqual(['a']);
    expect(mgr.has('a')).toBe(false);
    expect(mgr.has('b')).toBe(true);
    mgr.disposeAll();
    expect(evicted).toEqual(['a', 'b']);
  });

  it('aborts in-flight loads cleanly and closes bitmaps if aborted post-decode', async () => {
    const closed = vi.fn();
    const ac = new AbortController();
    const fetchFn = vi.fn(async () => new Response(new Uint8Array([1, 2, 3, 4])));
    const decodeBitmap = vi.fn(async () => {
      ac.abort();
      return { width: 10, height: 10, close: closed } as unknown as ImageBitmap;
    });

    const am = new AssetManager({ fetchFn: fetchFn as unknown as typeof fetch, decodeBitmap });
    am.setManifest(sampleManifest());

    await expect(
      am.loadAssetBitmap('rift-bg', 'balanced', { signal: ac.signal })
    ).rejects.toThrow();
    expect(closed).toHaveBeenCalledTimes(1);
    am.dispose();
  });

  it('caches encoded blobs in bounded LRU so second decode issues zero network requests', async () => {
    const fetchFn = vi.fn(async () => new Response(new Uint8Array([5, 6, 7, 8])));
    const decodeBitmap = vi.fn(
      async () => ({ width: 960, height: 540, close: vi.fn() }) as unknown as ImageBitmap
    );

    const am = new AssetManager({ fetchFn: fetchFn as unknown as typeof fetch, decodeBitmap });
    am.setManifest(sampleManifest());

    const first = await am.loadAssetBitmap('rift-bg', 'economy');
    const second = await am.loadAssetBitmap('rift-bg', 'economy');
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(decodeBitmap).toHaveBeenCalledTimes(2);
    first.bitmap.close();
    second.bitmap.close();
    am.dispose();
  });
});
