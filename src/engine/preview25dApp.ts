/**
 * Opt-in 2.5D engine boot harness (`?atlas25d=1`) used during Changes 1–2
 * to verify WebGL2, Canvas 2D fallback, context-loss recovery, and real vertical-slice
 * artwork in Playwright before Change 3 shell and Change 5 cutover.
 */

import { AssetManager, type DecodedAsset } from '../assets/assetManager.js';
import { computeInternalRenderSize } from '../renderer/renderSize.js';
import { ResizeController } from '../renderer/ResizeController.js';
import { getValidatedVerticalSliceGraph } from '../universe/catalog.js';
import type { QualityMode, QualityTier, UniverseGraph } from '../universe/schema.js';
import { Camera25D } from './camera25d.js';
import { createLayerCompositor } from './compositorFactory.js';
import { QualityController } from './qualityController.js';
import { CosmicNavigator } from '../navigation/navigator.js';
import { bindHistoryRouting25D, parseAtlasRoute } from '../navigation/routes.js';

function createSyntheticTestGraph(): UniverseGraph {
  const makeLayers = (prefix: string) => [
    {
      id: `${prefix}-bg`,
      assetId: `${prefix}-bg`,
      role: 'far-sky' as const,
      parallaxFactor: 0.08,
      overscan: 1.2,
      blendMode: 'normal' as const,
      shaderAccent: 'none' as const,
      opacity: 1
    },
    {
      id: `${prefix}-hero`,
      assetId: `${prefix}-hero`,
      role: 'hero-primary' as const,
      parallaxFactor: 0.45,
      overscan: 1.22,
      blendMode: 'screen' as const,
      shaderAccent: prefix === 'eventide-maw' ? ('radial-shimmer' as const) : ('none' as const),
      opacity: 0.92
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
        shortCaption: 'Overview test scene.',
        disclosureKind: 'imagined-cosmic-landmark',
        realWorldInspiration: 'Star charts.',
        layers: makeLayers('astral-chart'),
        hotspots: [
          {
            id: 'hs-rift',
            targetNodeId: 'obsidian-rift',
            label: 'Obsidian Rift',
            kind: 'child',
            anchor: { x: 0.62, y: 0.64 },
            hitRadiusNorm: 0.08,
            parallaxFactor: 0.45
          }
        ],
        particleDensity: 0.7,
        defaultCamera: { x: 0, y: 0, zoom: 1.0 },
        cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.4 }
      },
      {
        id: 'obsidian-rift',
        title: 'Obsidian Rift',
        scale: 'region',
        parentId: 'astral-chart',
        childIds: ['eventide-maw'],
        siblingIds: [],
        accentColor: '#b88cff',
        shortCaption: 'Region test scene.',
        disclosureKind: 'imagined-cosmic-landmark',
        realWorldInspiration: 'Dark nebulae.',
        layers: makeLayers('obsidian-rift'),
        hotspots: [
          {
            id: 'hs-maw',
            targetNodeId: 'eventide-maw',
            label: 'Eventide Maw',
            kind: 'child',
            anchor: { x: 0.44, y: 0.46 },
            hitRadiusNorm: 0.08,
            parallaxFactor: 0.45
          }
        ],
        particleDensity: 0.8,
        defaultCamera: { x: 0, y: 0, zoom: 1.0 },
        cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.4 }
      },
      {
        id: 'eventide-maw',
        title: 'Eventide Maw',
        scale: 'destination',
        parentId: 'obsidian-rift',
        childIds: [],
        siblingIds: [],
        accentColor: '#ffbe5c',
        shortCaption: 'Hero test scene.',
        disclosureKind: 'imagined-cosmic-landmark',
        realWorldInspiration: 'Black-hole accretion halos.',
        layers: makeLayers('eventide-maw'),
        hotspots: [],
        particleDensity: 0.8,
        defaultCamera: { x: 0, y: 0, zoom: 1.0 },
        cameraBounds: { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.4 }
      }
    ]
  };
}

class SyntheticAssetManager extends AssetManager {
  override async loadAssetBitmap(assetId: string, tier: QualityTier): Promise<DecodedAsset> {
    const oc = document.createElement('canvas');
    oc.width = 512;
    oc.height = 512;
    const ctx = oc.getContext('2d')!;
    const hue = assetId.includes('eventide') ? 38 : assetId.includes('obsidian') ? 270 : 225;
    if (assetId.endsWith('-bg')) {
      const g = ctx.createLinearGradient(0, 0, 512, 512);
      g.addColorStop(0, `hsl(${hue}, 45%, 10%)`);
      g.addColorStop(1, '#05060c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
    } else {
      const rg = ctx.createRadialGradient(256, 256, 20, 256, 256, 210);
      rg.addColorStop(0, `hsla(${hue}, 90%, 66%, 0.9)`);
      rg.addColorStop(1, `hsla(${hue}, 90%, 40%, 0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(256, 256, 210, 0, Math.PI * 2);
      ctx.fill();
    }
    const bitmap = await createImageBitmap(oc);
    return {
      assetId,
      tier,
      bitmap,
      width: 512,
      height: 512,
      wireBytes: 24_000,
      decodedRgbaBytes: 512 * 512 * 4,
      hasAlpha: !assetId.endsWith('-bg')
    };
  }
}

function parseQualityParam(search: string): QualityMode {
  const raw = new URLSearchParams(search).get('tier')?.trim().toLowerCase();
  if (raw === 'economy' || raw === 'balanced' || raw === 'high' || raw === 'auto') {
    return raw;
  }
  return 'balanced';
}

export async function createPreview25DApp(root: HTMLElement): Promise<{ dispose(): void }> {
  root.replaceChildren();
  root.style.position = 'fixed';
  root.style.inset = '0';
  root.style.background = '#05060c';
  root.style.overflow = 'hidden';

  const canvas = document.createElement('canvas');
  canvas.id = 'scene';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.touchAction = 'none';
  root.append(canvas);

  const params = new URLSearchParams(window.location.search);
  const useSynthetic = params.get('synthetic') === '1';

  let graph: UniverseGraph;
  let assetManager: AssetManager;
  if (useSynthetic) {
    graph = createSyntheticTestGraph();
    assetManager = new SyntheticAssetManager();
  } else {
    graph = getValidatedVerticalSliceGraph();
    const baseUrl = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    assetManager = new AssetManager({ baseUrl });
    await assetManager.loadManifest('assets/manifest.json');
  }

  const known = new Set(graph.nodes.map((n) => n.id));
  const initialRoute = parseAtlasRoute(
    window.location.pathname,
    window.location.search,
    known,
    import.meta.env.BASE_URL
  );

  const prefersReduced =
    initialRoute.reducedMotionParam ??
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
    false;
  if (prefersReduced) {
    root.dataset['reducedMotion'] = 'true';
  }

  const { compositor, backend } = createLayerCompositor(
    canvas,
    initialRoute.backendOverride ?? undefined
  );
  const quality = new QualityController({
    initialMode: parseQualityParam(window.location.search),
    reducedMotion: prefersReduced
  });
  const camera = new Camera25D();

  const history = bindHistoryRouting25D({
    baseUrl: import.meta.env.BASE_URL,
    knownNodeIds: known,
    onRouteChange: (r) => {
      void navigator.navigateTo(r.nodeId, { historyMode: 'none' });
    }
  });

  const navigator = new CosmicNavigator({
    graph,
    assetManager,
    compositor,
    camera,
    quality,
    onCommitUrl: (id, mode) => (mode === 'push' ? history.push(id) : history.replace(id))
  });

  const unsubLost = compositor.onContextLost?.(() => {
    navigator.publishError({
      kind: 'context-lost',
      targetNodeId: navigator.snapshot.activeNodeId,
      message: 'Graphics context lost; awaiting restoration.',
      recoverable: true
    });
  });

  const unsubRestored = compositor.onContextRestored?.(() => {
    navigator.publishError(null);
    void navigator.reloadActiveScene();
  });

  const applySize = (): void => {
    const sized = computeInternalRenderSize(
      {
        cssWidth: root.clientWidth || window.innerWidth,
        cssHeight: root.clientHeight || window.innerHeight,
        devicePixelRatio: window.devicePixelRatio || 1
      },
      { renderScale: 1, maxEffectiveDpr: quality.snapshot.budget.maxDpr }
    );
    if (sized) compositor.resize(sized.width, sized.height);
  };

  const resizer = new ResizeController(root, applySize);
  resizer.observe();
  applySize();

  // Basic pointer/wheel/keyboard interaction for Change 2 vertical-slice gate
  let dragging = false;
  let lastPx = 0;
  let lastPy = 0;

  const onPointerDown = (e: PointerEvent): void => {
    dragging = true;
    lastPx = e.clientX;
    lastPy = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const goUp = async (): Promise<void> => {
    const cur = navigator.getNode(navigator.snapshot.activeNodeId);
    if (cur.parentId) {
      await navigator.navigateTo(cur.parentId);
    }
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (!dragging) return;
    const dx = (e.clientX - lastPx) / Math.max(1, root.clientWidth || window.innerWidth);
    const dy = (e.clientY - lastPy) / Math.max(1, root.clientHeight || window.innerHeight);
    lastPx = e.clientX;
    lastPy = e.clientY;
    camera.panByNormalized(-dx * 0.65, -dy * 0.65);
  };
  const onPointerUp = (): void => {
    dragging = false;
  };
  const onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    camera.zoomByFactor(e.deltaY < 0 ? 1.08 : 0.92);
  };
  const onKeyDown = (e: KeyboardEvent): void => {
    const step = 0.03;
    if (e.key === 'ArrowLeft' || e.key === 'a') camera.panByNormalized(-step, 0);
    else if (e.key === 'ArrowRight' || e.key === 'd') camera.panByNormalized(step, 0);
    else if (e.key === 'ArrowUp' || e.key === 'w') camera.panByNormalized(0, -step);
    else if (e.key === 'ArrowDown' || e.key === 's') camera.panByNormalized(0, step);
    else if (e.key === '+' || e.key === '=') camera.zoomByFactor(1.1);
    else if (e.key === '-') camera.zoomByFactor(0.9);
    else if (e.key === '0') {
      const cur = navigator.getNode(navigator.snapshot.activeNodeId);
      camera.reset(cur.defaultCamera);
    } else if (e.key === 'Escape') void goUp();
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  // Telemetry ring buffers (last 600 frames) & long-task observer
  const rafSamplesMs: number[] = [];
  const cpuSamplesMs: number[] = [];
  let longTaskCount = 0;
  let longTaskObserver: PerformanceObserver | null = null;
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      longTaskObserver = new PerformanceObserver((list) => {
        longTaskCount += list.getEntries().length;
      });
      longTaskObserver.observe({ entryTypes: ['longtask'] });
    } catch {
      longTaskObserver = null;
    }
  }

  let rafId = 0;
  let lastTs = performance.now();
  let frameCount = 0;
  let disposed = false;

  const tick = (now: number): void => {
    if (disposed) return;
    const rawDt = Math.max(0, now - lastTs);
    const dtMs = Math.min(100, rawDt);
    lastTs = now;

    if (document.hidden) {
      quality.setHidden(true);
      rafId = requestAnimationFrame(tick);
      return;
    }
    quality.setHidden(false);

    const cpuStart = performance.now();
    camera.step(dtMs / 1000, quality.snapshot.reducedMotion);

    const activeTransition = navigator.transitions.current;
    let transRender: Parameters<typeof compositor.render>[0]['transition'];
    if (activeTransition) {
      const stepRes = navigator.transitions.step(dtMs);
      transRender = {
        outgoingSceneId: activeTransition.outgoingSceneId,
        outgoingCamera: activeTransition.outgoingCamera,
        progress: stepRes.progress,
        direction: activeTransition.direction,
        anchor: activeTransition.anchor
      };
      if (stepRes.completed) {
        navigator.finishTransition(stepRes.outgoingSceneId);
      }
    }

    const node = navigator.getNode(navigator.snapshot.activeNodeId);
    compositor.render({
      primarySceneId: node.id,
      primaryCamera: camera.pose,
      particleDensity: node.particleDensity,
      particleCap: quality.snapshot.budget.maxParticles,
      timeSec: now / 1000,
      reducedMotion: quality.snapshot.reducedMotion,
      ...(transRender ? { transition: transRender } : {})
    });
    const cpuMs = performance.now() - cpuStart;

    if (frameCount > 0) {
      rafSamplesMs.push(rawDt);
      cpuSamplesMs.push(cpuMs);
      if (rafSamplesMs.length > 600) rafSamplesMs.shift();
      if (cpuSamplesMs.length > 600) cpuSamplesMs.shift();
      const tierChanged = quality.recordFrameInterval(rawDt);
      if (tierChanged) {
        applySize();
        void navigator.reloadActiveScene();
      }
    }

    frameCount += 1;
    rafId = requestAnimationFrame(tick);
  };

  await navigator.navigateTo(initialRoute.nodeId, { historyMode: 'replace' });
  rafId = requestAnimationFrame(tick);

  if (import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__) {
    Object.assign(window, {
      __ATLAS_APP__: {
        backend,
        navigate: (id: string) => navigator.navigateTo(id),
        goUp,
        setQualityMode: async (mode: QualityMode) => {
          quality.setMode(mode);
          applySize();
          await navigator.reloadActiveScene();
        },
        setCamera: (x: number, y: number, zoom: number, immediate = true) => {
          const cur = navigator.getNode(navigator.snapshot.activeNodeId);
          camera.configure({ x, y, zoom }, cur.cameraBounds, cur.layers, immediate);
        },
        getCamera: () => ({ ...camera.pose }),
        resetPerfCounters: () => {
          rafSamplesMs.length = 0;
          cpuSamplesMs.length = 0;
          longTaskCount = 0;
        },
        status: () => ({
          ...compositor.status(quality.snapshot.activeTier),
          quality: quality.snapshot,
          nav: navigator.snapshot,
          frameCount,
          rafSamplesMs: [...rafSamplesMs],
          cpuSamplesMs: [...cpuSamplesMs],
          longTaskCount
        }),
        simulateContextLoss: () => {
          canvas.dispatchEvent(new Event('webglcontextlost'));
        },
        simulateContextRestore: () => {
          canvas.dispatchEvent(new Event('webglcontextrestored'));
        }
      }
    });
  }

  return {
    dispose: () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      longTaskObserver?.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      resizer.disconnect();
      unsubLost?.();
      unsubRestored?.();
      history.unsubscribe();
      navigator.dispose();
      compositor.dispose();
      assetManager.dispose();
    }
  };
}
