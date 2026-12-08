import { describe, expect, it, vi } from 'vitest';

import type { AssetManager, DecodedAsset } from '../../src/assets/assetManager.js';
import { Camera25D } from '../../src/engine/camera25d.js';
import { QualityController } from '../../src/engine/qualityController.js';
import type { LayerCompositor } from '../../src/engine/types.js';
import { CosmicNavigator } from '../../src/navigation/navigator.js';
import {
  bindHistoryRouting25D,
  buildAtlasUrl,
  parseAtlasRoute
} from '../../src/navigation/routes.js';
import type { UniverseGraph } from '../../src/universe/schema.js';

const KNOWN = new Set(['astral-chart', 'obsidian-rift', 'eventide-maw']);

function makeGraph(): UniverseGraph {
  const baseLayer = (id: string) => [
    {
      id: 'bg',
      assetId: `${id}-bg`,
      role: 'far-sky' as const,
      parallaxFactor: 0.1,
      overscan: 1.2,
      blendMode: 'normal' as const,
      shaderAccent: 'none' as const,
      opacity: 1
    }
  ];
  return {
    rootId: 'astral-chart',
    nodes: [
      {
        id: 'astral-chart',
        title: 'The Astral Chart',
        scale: 'overview',
        parentId: null,
        childIds: ['obsidian-rift'],
        siblingIds: [],
        accentColor: '#ffc876',
        shortCaption: 'Overview',
        disclosureKind: 'imagined-cosmic-landmark',
        realWorldInspiration: 'Star charts',
        layers: baseLayer('astral-chart'),
        hotspots: [],
        particleDensity: 0.5,
        defaultCamera: { x: 0, y: 0, zoom: 1 },
        cameraBounds: { maxPanNorm: 0.08, minZoom: 1, maxZoom: 1.4 }
      },
      {
        id: 'obsidian-rift',
        title: 'Obsidian Rift',
        scale: 'region',
        parentId: 'astral-chart',
        childIds: ['eventide-maw'],
        siblingIds: [],
        accentColor: '#b88cff',
        shortCaption: 'Region',
        disclosureKind: 'imagined-cosmic-landmark',
        realWorldInspiration: 'Dark nebulae',
        layers: baseLayer('obsidian-rift'),
        hotspots: [],
        particleDensity: 0.5,
        defaultCamera: { x: 0, y: 0, zoom: 1 },
        cameraBounds: { maxPanNorm: 0.08, minZoom: 1, maxZoom: 1.4 }
      },
      {
        id: 'eventide-maw',
        title: 'Eventide Maw',
        scale: 'destination',
        parentId: 'obsidian-rift',
        childIds: [],
        siblingIds: [],
        accentColor: '#ffbe5c',
        shortCaption: 'Black hole',
        disclosureKind: 'imagined-cosmic-landmark',
        realWorldInspiration: 'Black holes',
        layers: baseLayer('eventide-maw'),
        hotspots: [],
        particleDensity: 0.5,
        defaultCamera: { x: 0, y: 0, zoom: 1 },
        cameraBounds: { maxPanNorm: 0.08, minZoom: 1, maxZoom: 1.4 }
      }
    ]
  };
}

describe('BASE_URL routing & CosmicNavigator (Change 1 Task 4.5)', () => {
  it('supports root, sub-path BASE_URL, 404.html ?redirect= recovery, and ?rm=1', () => {
    expect(parseAtlasRoute('/atlas/obsidian-rift', '?rm=1&legacy=1', KNOWN, '/')).toEqual({
      nodeId: 'obsidian-rift',
      reducedMotionParam: true,
      backendOverride: null
    });

    expect(
      parseAtlasRoute(
        '/cosmic-atlas/atlas/eventide-maw',
        '?backend=canvas2d',
        KNOWN,
        '/cosmic-atlas/'
      )
    ).toEqual({
      nodeId: 'eventide-maw',
      reducedMotionParam: null,
      backendOverride: 'canvas2d'
    });

    expect(parseAtlasRoute('/', '?redirect=%2Fatlas%2Fobsidian-rift%3Frm%3D1', KNOWN, '/')).toEqual(
      {
        nodeId: 'obsidian-rift',
        reducedMotionParam: true,
        backendOverride: null
      }
    );

    expect(buildAtlasUrl('obsidian-rift', '/cosmic-atlas/')).toBe(
      '/cosmic-atlas/atlas/obsidian-rift'
    );
  });

  it('preserves rm and backend query params from 404.html ?redirect= when committing URLs', () => {
    const pushState = vi.fn();
    const replaceState = vi.fn();
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();

    vi.stubGlobal('window', {
      location: {
        pathname: '/',
        search: '?redirect=%2Fatlas%2Fobsidian-rift%3Frm%3D1%26backend%3Dcanvas2d'
      },
      history: {
        pushState,
        replaceState
      },
      addEventListener,
      removeEventListener
    });

    try {
      const binding = bindHistoryRouting25D({
        knownNodeIds: KNOWN,
        onRouteChange: vi.fn()
      });

      binding.replace('obsidian-rift');
      expect(replaceState).toHaveBeenCalledWith(
        { cosmicAtlasNodeId: 'obsidian-rift' },
        '',
        '/atlas/obsidian-rift?rm=1&backend=canvas2d'
      );

      binding.push('eventide-maw');
      expect(pushState).toHaveBeenCalledWith(
        { cosmicAtlasNodeId: 'eventide-maw' },
        '',
        '/atlas/eventide-maw?rm=1&backend=canvas2d'
      );

      binding.unsubscribe();
      expect(removeEventListener).toHaveBeenCalledWith('popstate', expect.any(Function));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('cancels stale transitions on rapid navigation and reports asset failures truthfully', async () => {
    const uploaded = new Set<string>();
    const unloaded: string[] = [];
    const compositor: LayerCompositor = {
      backend: 'webgl2',
      resize: vi.fn(),
      uploadScene: vi.fn((id) => {
        uploaded.add(id);
        return { sceneId: id, layerCount: 1, estimatedVramBytes: 1024 };
      }),
      hasScene: (id) => uploaded.has(id),
      unloadScene: vi.fn((id) => {
        uploaded.delete(id);
        unloaded.push(id);
      }),
      render: vi.fn(),
      status: () => ({
        backend: 'webgl2',
        contextLost: false,
        backingWidth: 1280,
        backingHeight: 800,
        uploadedTextureCount: uploaded.size,
        scratchTargetCount: 0,
        sceneVramBytes: uploaded.size * 1024,
        scratchVramBytes: 0,
        estimatedVramBytes: uploaded.size * 1024,
        lastDrawCalls: 1,
        tier: 'balanced'
      }),
      dispose: vi.fn()
    };

    let failNext = false;
    const assetManager = {
      loadAssetBitmap: vi.fn(async (assetId: string, tier, opts) => {
        await new Promise((r) => setTimeout(r, 15));
        if (opts?.signal?.aborted) throw new DOMException('aborted', 'AbortError');
        if (failNext) throw new Error('network error');
        return {
          assetId,
          tier,
          bitmap: { width: 64, height: 64, close: vi.fn() } as unknown as ImageBitmap,
          width: 64,
          height: 64,
          wireBytes: 512,
          decodedRgbaBytes: 1024,
          hasAlpha: false
        } satisfies DecodedAsset;
      })
    } as unknown as AssetManager;

    const nav = new CosmicNavigator({
      graph: makeGraph(),
      assetManager,
      compositor,
      camera: new Camera25D(),
      quality: new QualityController({ initialMode: 'balanced' })
    });

    await nav.navigateTo('astral-chart', { historyMode: 'replace' });
    expect(nav.snapshot.activeNodeId).toBe('astral-chart');

    // Rapid double navigation: first should abort cleanly, second wins
    const p1 = nav.navigateTo('obsidian-rift');
    const p2 = nav.navigateTo('eventide-maw');
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toBe(false);
    expect(r2).toBe(true);
    expect(nav.snapshot.activeNodeId).toBe('eventide-maw');
    nav.finishTransition('astral-chart');
    expect(unloaded).toContain('astral-chart');

    // Asset failure surfaces recoverable error without crashing
    failNext = true;
    const r3 = await nav.navigateUp();
    expect(r3).toBe(false);
    expect(nav.snapshot.phase).toBe('error');
    expect(nav.snapshot.error?.recoverable).toBe(true);
    nav.dispose();
  });

  it('closes late-settling sibling bitmaps when another layer fails to decode', async () => {
    const graph: UniverseGraph = {
      rootId: 'astral-chart',
      nodes: [
        {
          id: 'astral-chart',
          title: 'The Astral Chart',
          scale: 'overview',
          parentId: null,
          childIds: [],
          siblingIds: [],
          accentColor: '#ffc876',
          shortCaption: 'Two-layer test scene',
          disclosureKind: 'imagined-cosmic-landmark',
          realWorldInspiration: 'Star charts',
          layers: [
            {
              id: 'layer-fail',
              assetId: 'astral-chart-fail',
              role: 'far-sky',
              parallaxFactor: 0.1,
              overscan: 1.2,
              blendMode: 'normal',
              shaderAccent: 'none',
              opacity: 1
            },
            {
              id: 'layer-delayed',
              assetId: 'astral-chart-delayed',
              role: 'hero-primary',
              parallaxFactor: 0.45,
              overscan: 1.2,
              blendMode: 'screen',
              shaderAccent: 'none',
              opacity: 0.9
            }
          ],
          hotspots: [],
          particleDensity: 0.5,
          defaultCamera: { x: 0, y: 0, zoom: 1 },
          cameraBounds: { maxPanNorm: 0.08, minZoom: 1, maxZoom: 1.4 }
        }
      ]
    };

    const compositor: LayerCompositor = {
      backend: 'webgl2',
      resize: vi.fn(),
      uploadScene: vi.fn((id) => ({ sceneId: id, layerCount: 2, estimatedVramBytes: 2048 })),
      hasScene: () => false,
      unloadScene: vi.fn(),
      render: vi.fn(),
      status: () => ({
        backend: 'webgl2',
        contextLost: false,
        backingWidth: 1280,
        backingHeight: 800,
        uploadedTextureCount: 0,
        scratchTargetCount: 0,
        sceneVramBytes: 0,
        scratchVramBytes: 0,
        estimatedVramBytes: 0,
        lastDrawCalls: 0,
        tier: 'balanced'
      }),
      dispose: vi.fn()
    };

    const delayedBitmapClose = vi.fn();
    let resolveDelayed!: () => void;
    const delayedSettled = new Promise<void>((r) => {
      resolveDelayed = r;
    });

    const assetManager = {
      loadAssetBitmap: vi.fn(async (assetId: string, tier) => {
        if (assetId === 'astral-chart-fail') {
          throw new Error('layer 1 decode failed');
        }
        // Intentionally ignore AbortSignal to simulate late-settling createImageBitmap
        await new Promise((r) => setTimeout(r, 20));
        queueMicrotask(() => resolveDelayed());
        return {
          assetId,
          tier,
          bitmap: { width: 64, height: 64, close: delayedBitmapClose } as unknown as ImageBitmap,
          width: 64,
          height: 64,
          wireBytes: 512,
          decodedRgbaBytes: 1024,
          hasAlpha: true
        } satisfies DecodedAsset;
      })
    } as unknown as AssetManager;

    const nav = new CosmicNavigator({
      graph,
      assetManager,
      compositor,
      camera: new Camera25D(),
      quality: new QualityController({ initialMode: 'balanced' })
    });

    const ok = await nav.navigateTo('astral-chart', { historyMode: 'none' });
    expect(ok).toBe(false);
    expect(nav.snapshot.phase).toBe('error');
    expect(nav.snapshot.error?.kind).toBe('asset-load');

    // Wait for the late-settling sibling promise and its continuation to run
    await delayedSettled;
    await new Promise((r) => setTimeout(r, 10));
    expect(delayedBitmapClose).toHaveBeenCalledTimes(1);
    expect(compositor.uploadScene).not.toHaveBeenCalled();
    nav.dispose();
  });

  it('unloads retained outgoing scene when return navigation fails or is superseded', async () => {
    const uploaded = new Set<string>();
    const unloaded: string[] = [];
    const compositor: LayerCompositor = {
      backend: 'webgl2',
      resize: vi.fn(),
      uploadScene: vi.fn((id) => {
        uploaded.add(id);
        return { sceneId: id, layerCount: 1, estimatedVramBytes: 1024 };
      }),
      hasScene: (id) => uploaded.has(id),
      unloadScene: vi.fn((id) => {
        uploaded.delete(id);
        unloaded.push(id);
      }),
      render: vi.fn(),
      status: () => ({
        backend: 'webgl2',
        contextLost: false,
        backingWidth: 1280,
        backingHeight: 800,
        uploadedTextureCount: uploaded.size,
        scratchTargetCount: 0,
        sceneVramBytes: uploaded.size * 1024,
        scratchVramBytes: 0,
        estimatedVramBytes: uploaded.size * 1024,
        lastDrawCalls: 1,
        tier: 'balanced'
      }),
      dispose: vi.fn()
    };

    let failAstralChart = false;
    const assetManager = {
      loadAssetBitmap: vi.fn(async (assetId: string, tier, opts) => {
        await new Promise((r) => setTimeout(r, 10));
        if (opts?.signal?.aborted) throw new DOMException('aborted', 'AbortError');
        if (failAstralChart && assetId === 'astral-chart-bg') {
          throw new Error('return load failed');
        }
        return {
          assetId,
          tier,
          bitmap: { width: 64, height: 64, close: vi.fn() } as unknown as ImageBitmap,
          width: 64,
          height: 64,
          wireBytes: 512,
          decodedRgbaBytes: 1024,
          hasAlpha: false
        } satisfies DecodedAsset;
      })
    } as unknown as AssetManager;

    const nav = new CosmicNavigator({
      graph: makeGraph(),
      assetManager,
      compositor,
      camera: new Camera25D(),
      quality: new QualityController({ initialMode: 'balanced' })
    });

    // Load A, then transition A -> B (leave transition active)
    expect(await nav.navigateTo('astral-chart', { historyMode: 'replace' })).toBe(true);
    expect(await nav.navigateTo('obsidian-rift')).toBe(true);
    expect(nav.snapshot.phase).toBe('transitioning');
    expect(Array.from(uploaded).sort()).toEqual(['astral-chart', 'obsidian-rift']);

    // While A -> B is transitioning, navigate back to A and fail loading A
    failAstralChart = true;
    expect(await nav.navigateTo('astral-chart')).toBe(false);
    expect(nav.snapshot.phase).toBe('error');
    expect(unloaded).toContain('astral-chart');
    expect(Array.from(uploaded)).toEqual(['obsidian-rift']);

    // Navigate to C and finish B -> C transition; only C remains uploaded at rest
    failAstralChart = false;
    expect(await nav.navigateTo('eventide-maw')).toBe(true);
    nav.finishTransition('obsidian-rift');
    expect(Array.from(uploaded)).toEqual(['eventide-maw']);

    // Also verify superseded return navigation unloads retained outgoing scene
    expect(await nav.navigateTo('obsidian-rift')).toBe(true);
    expect(nav.snapshot.phase).toBe('transitioning');
    expect(Array.from(uploaded).sort()).toEqual(['eventide-maw', 'obsidian-rift']);

    const returnP = nav.navigateTo('eventide-maw');
    const supersedeP = nav.navigateTo('astral-chart');
    const [returnOk, supersedeOk] = await Promise.all([returnP, supersedeP]);
    expect(returnOk).toBe(false);
    expect(supersedeOk).toBe(true);
    nav.finishTransition('obsidian-rift');
    expect(Array.from(uploaded)).toEqual(['astral-chart']);
    nav.dispose();
  });

  it('preserves pendingNodeId when reloadActiveScene is called mid-load', async () => {
    const uploaded = new Set<string>();
    const compositor: LayerCompositor = {
      backend: 'webgl2',
      resize: vi.fn(),
      uploadScene: vi.fn((id) => {
        uploaded.add(id);
        return { sceneId: id, layerCount: 1, estimatedVramBytes: 1024 };
      }),
      hasScene: (id) => uploaded.has(id),
      unloadScene: vi.fn((id) => {
        uploaded.delete(id);
      }),
      render: vi.fn(),
      status: () => ({
        backend: 'webgl2',
        contextLost: false,
        backingWidth: 1280,
        backingHeight: 800,
        uploadedTextureCount: uploaded.size,
        scratchTargetCount: 0,
        sceneVramBytes: uploaded.size * 1024,
        scratchVramBytes: 0,
        estimatedVramBytes: uploaded.size * 1024,
        lastDrawCalls: 1,
        tier: 'balanced'
      }),
      dispose: vi.fn()
    };

    const requestedTiers: Array<{ assetId: string; tier: string }> = [];
    const assetManager = {
      loadAssetBitmap: vi.fn(async (assetId: string, tier, opts) => {
        requestedTiers.push({ assetId, tier });
        await new Promise((r) => setTimeout(r, 15));
        if (opts?.signal?.aborted) throw new DOMException('aborted', 'AbortError');
        return {
          assetId,
          tier,
          bitmap: { width: 64, height: 64, close: vi.fn() } as unknown as ImageBitmap,
          width: 64,
          height: 64,
          wireBytes: 512,
          decodedRgbaBytes: 1024,
          hasAlpha: false
        } satisfies DecodedAsset;
      })
    } as unknown as AssetManager;

    const onCommitUrl = vi.fn();
    const quality = new QualityController({ initialMode: 'balanced' });
    const nav = new CosmicNavigator({
      graph: makeGraph(),
      assetManager,
      compositor,
      camera: new Camera25D(),
      quality,
      onCommitUrl
    });

    expect(await nav.navigateTo('astral-chart', { historyMode: 'replace' })).toBe(true);
    expect(nav.snapshot.activeNodeId).toBe('astral-chart');

    // Start navigating to B, then switch quality tier and reload mid-load
    const firstLoad = nav.navigateTo('obsidian-rift');
    expect(nav.snapshot.activeNodeId).toBe('astral-chart');
    expect(nav.snapshot.pendingNodeId).toBe('obsidian-rift');

    quality.setMode('high');
    const tierReload = nav.reloadActiveScene();

    const [firstOk, reloadOk] = await Promise.all([firstLoad, tierReload]);
    expect(firstOk).toBe(false);
    expect(reloadOk).toBe(true);
    expect(nav.snapshot.activeNodeId).toBe('obsidian-rift');
    expect(nav.snapshot.pendingNodeId).toBeNull();
    expect(onCommitUrl).toHaveBeenLastCalledWith('obsidian-rift', 'push');
    expect(requestedTiers).toContainEqual({ assetId: 'obsidian-rift-bg', tier: 'high' });
    nav.dispose();
  });

  it('publishes context-lost error and preserves previous scene when uploadScene rejects on context loss', async () => {
    const uploaded = new Set<string>();
    const compositor: LayerCompositor = {
      backend: 'webgl2',
      resize: vi.fn(),
      uploadScene: vi.fn((id) => {
        if (id === 'obsidian-rift') {
          throw new Error('WebGL2Compositor: cannot upload scene while graphics context is lost.');
        }
        uploaded.add(id);
        return { sceneId: id, layerCount: 1, estimatedVramBytes: 1024 };
      }),
      hasScene: (id) => uploaded.has(id),
      unloadScene: vi.fn((id) => {
        uploaded.delete(id);
      }),
      render: vi.fn(),
      status: () => ({
        backend: 'webgl2',
        contextLost: false,
        backingWidth: 1280,
        backingHeight: 800,
        uploadedTextureCount: uploaded.size,
        scratchTargetCount: 0,
        sceneVramBytes: uploaded.size * 1024,
        scratchVramBytes: 0,
        estimatedVramBytes: uploaded.size * 1024,
        lastDrawCalls: 1,
        tier: 'balanced'
      }),
      dispose: vi.fn()
    };

    const obsidianClose = vi.fn();
    const assetManager = {
      loadAssetBitmap: vi.fn(async (assetId: string, tier) => ({
        assetId,
        tier,
        bitmap: {
          width: 64,
          height: 64,
          close: assetId === 'obsidian-rift-bg' ? obsidianClose : vi.fn()
        } as unknown as ImageBitmap,
        width: 64,
        height: 64,
        wireBytes: 512,
        decodedRgbaBytes: 1024,
        hasAlpha: false
      }))
    } as unknown as AssetManager;

    const nav = new CosmicNavigator({
      graph: makeGraph(),
      assetManager,
      compositor,
      camera: new Camera25D(),
      quality: new QualityController({ initialMode: 'balanced' })
    });

    expect(await nav.navigateTo('astral-chart', { historyMode: 'replace' })).toBe(true);
    expect(nav.snapshot.activeNodeId).toBe('astral-chart');

    expect(await nav.navigateTo('obsidian-rift')).toBe(false);
    expect(nav.snapshot.activeNodeId).toBe('astral-chart');
    expect(nav.snapshot.pendingNodeId).toBeNull();
    expect(nav.snapshot.phase).toBe('error');
    expect(nav.snapshot.error?.kind).toBe('context-lost');
    expect(nav.snapshot.error?.recoverable).toBe(true);
    expect(obsidianClose).toHaveBeenCalledTimes(1);
    nav.dispose();
  });
});
