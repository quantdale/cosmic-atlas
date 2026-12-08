/**
 * Cosmic Atlas 2.5D application entry point (`createCosmicAtlasApp`).
 * Boots WebGL2 compositor + automatic Canvas 2D fallback, 10-scene universe graph,
 * minimalist shell, Wayfinder, Settings, A11yOverlay, and unified input controller.
 */

import '../ui/shell.css';
import { AssetManager, type DecodedAsset } from '../assets/assetManager.js';
import { computeInternalRenderSize } from './renderSize.js';
import { ResizeController } from './resizeController.js';
import { getValidatedLaunchUniverseGraph } from '../universe/catalog.js';
import type { QualityMode, QualityTier, UniverseGraph } from '../universe/schema.js';
import { Camera25D } from './camera25d.js';
import { createLayerCompositor } from './compositorFactory.js';
import { createInputController, type InputControllerHandle } from './inputController.js';
import { QualityController } from './qualityController.js';
import { CosmicNavigator } from '../navigation/navigator.js';
import { bindHistoryRouting25D, parseAtlasRoute } from '../navigation/routes.js';
import { createA11yOverlay, type A11yOverlayHandle } from '../ui/a11yOverlay.js';
import {
  createSettingsSheet,
  loadAtlasPrefs,
  saveAtlasPrefs,
  type SettingsSheetHandle
} from '../ui/settingsSheet.js';
import { createAtlasShell, type AtlasShellHandle } from '../ui/shell.js';
import { createWayfinder, type WayfinderHandle } from '../ui/wayfinder.js';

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

function parseQualityParam(search: string): QualityMode | null {
  const raw = new URLSearchParams(search).get('tier')?.trim().toLowerCase();
  if (raw === 'economy' || raw === 'balanced' || raw === 'high' || raw === 'auto') {
    return raw;
  }
  return null;
}

export async function createCosmicAtlasApp(root: HTMLElement): Promise<{ dispose(): void }> {
  root.replaceChildren();
  root.classList.add('atlas-25d-root');
  root.style.position = 'fixed';
  root.style.inset = '0';
  root.style.background = '#05060c';
  root.style.overflow = 'hidden';

  const stage = document.createElement('main');
  stage.className = 'atlas-stage';
  stage.setAttribute('aria-label', 'Cosmic Atlas stage');
  stage.style.position = 'absolute';
  stage.style.inset = '0';

  const canvas = document.createElement('canvas');
  canvas.id = 'scene';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Cosmic Atlas interactive 2.5D scene');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.touchAction = 'none';
  stage.append(canvas);
  root.append(stage);

  const params = new URLSearchParams(window.location.search);
  const useSynthetic = params.get('synthetic') === '1';

  let graph: UniverseGraph;
  let assetManager: AssetManager;
  if (useSynthetic) {
    graph = createSyntheticTestGraph();
    assetManager = new SyntheticAssetManager();
  } else {
    graph = getValidatedLaunchUniverseGraph();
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

  const savedPrefs = useSynthetic ? {} : loadAtlasPrefs();
  const osReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const prefersReduced =
    initialRoute.reducedMotionParam ?? savedPrefs.reducedMotion ?? osReducedMotion;
  const initialQualityMode =
    parseQualityParam(window.location.search) ?? savedPrefs.qualityMode ?? 'balanced';
  const initialAmbientDrift = savedPrefs.ambientDrift ?? true;

  const syncReducedMotionAttr = (enabled: boolean): void => {
    if (enabled) {
      root.dataset['reducedMotion'] = 'true';
    } else {
      delete root.dataset['reducedMotion'];
    }
  };
  syncReducedMotionAttr(prefersReduced);

  const { compositor, backend } = createLayerCompositor(
    canvas,
    initialRoute.backendOverride ?? undefined
  );
  const quality = new QualityController({
    initialMode: initialQualityMode,
    reducedMotion: prefersReduced,
    ambientDrift: initialAmbientDrift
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

  let needsRender = true;
  const requestRender = (): void => {
    needsRender = true;
  };

  const getViewport = () => ({
    width: root.clientWidth || window.innerWidth,
    height: root.clientHeight || window.innerHeight
  });

  const unsubLost = compositor.onContextLost?.(() => {
    navigator.publishError({
      kind: 'context-lost',
      targetNodeId: navigator.snapshot.activeNodeId,
      message: 'Graphics context lost; awaiting restoration.',
      recoverable: true
    });
    requestRender();
  });

  const unsubRestored = compositor.onContextRestored?.(() => {
    navigator.publishError(null);
    void navigator.reloadActiveScene();
    requestRender();
  });

  const goUp = async (): Promise<void> => {
    const cur = navigator.getNode(navigator.snapshot.activeNodeId);
    if (cur.parentId) {
      await navigator.navigateTo(cur.parentId);
    }
  };

  let shell: AtlasShellHandle | null = null;
  let wayfinder: WayfinderHandle | null = null;
  let settingsSheet: SettingsSheetHandle | null = null;
  let a11yOverlay: A11yOverlayHandle | null = null;
  let inputController: InputControllerHandle | null = null;
  let lastOverlayNodeId: string | null = null;

  const persistCurrentPrefs = (): void => {
    const snap = quality.snapshot;
    saveAtlasPrefs({
      qualityMode: snap.mode,
      reducedMotion: snap.reducedMotion,
      ambientDrift: snap.ambientDrift
    });
  };

  if (!useSynthetic) {
    a11yOverlay = createA11yOverlay({
      onNavigate: (targetNodeId) => {
        void navigator.navigateTo(targetNodeId);
      },
      onSelectHotspot: (hotspotId) => {
        navigator.selectHotspot(hotspotId);
      },
      getAssetAspect: (assetId) => {
        const entry = assetManager.getEntry(assetId);
        return entry ? entry.master.width / Math.max(1, entry.master.height) : undefined;
      }
    });

    wayfinder = createWayfinder({
      getNodes: () => graph.nodes,
      getActiveNodeId: () => navigator.snapshot.activeNodeId,
      onSelect: (nodeId) => {
        void navigator.navigateTo(nodeId);
      }
    });

    settingsSheet = createSettingsSheet({
      initialSnapshot: quality.snapshot,
      onQualityModeChange: (mode) => {
        quality.setMode(mode);
        persistCurrentPrefs();
      },
      onReducedMotionChange: (enabled) => {
        quality.setReducedMotion(enabled);
        persistCurrentPrefs();
      },
      onAmbientDriftChange: (enabled) => {
        quality.setAmbientDrift(enabled);
        persistCurrentPrefs();
      },
      onOpenChange: (open) => {
        shell?.setSettingsExpanded(open);
      }
    });

    shell = createAtlasShell({
      appRoot: root,
      onNavigate: (nodeId) => {
        void navigator.navigateTo(nodeId);
      },
      onGoUp: () => {
        void goUp();
      },
      onOpenWayfinder: (trigger) => {
        settingsSheet?.close(false);
        wayfinder?.open(trigger);
      },
      onToggleSettings: (trigger) => {
        settingsSheet?.toggle(trigger);
      },
      onRetry: () => {
        const err = navigator.snapshot.error;
        if (err && !err.recoverable) {
          window.location.reload();
          return;
        }
        const targetId = err?.targetNodeId ?? navigator.snapshot.activeNodeId;
        void navigator.navigateTo(targetId, { historyMode: 'none', forceReload: true });
      },
      onReturnToChart: () => {
        navigator.publishError(null);
        void navigator.navigateTo(graph.rootId, { historyMode: 'push' });
      },
      onUiHiddenChange: (hidden) => {
        if (hidden) {
          settingsSheet?.close(false);
        }
        a11yOverlay?.setHidden(hidden);
      }
    });

    stage.append(a11yOverlay.root, shell.hudRoot, settingsSheet.root, wayfinder.root);

    // Mount top-level #atlas-alerts as a direct sibling OUTSIDE `.atlas-hud`
    const alertsAside = document.createElement('aside');
    alertsAside.className = 'atlas-alerts-region';
    alertsAside.setAttribute('aria-label', 'System alerts');
    alertsAside.append(shell.alertsRoot);
    root.append(alertsAside);

    inputController = createInputController({
      canvas,
      getViewport,
      camera,
      onResetCamera: () => {
        const cur = navigator.getNode(navigator.snapshot.activeNodeId);
        camera.reset(cur.defaultCamera);
      },
      onOpenWayfinder: () => {
        if (shell?.isUiHidden()) shell.setUiHidden(false);
        settingsSheet?.close(false);
        wayfinder?.open(shell?.wayfinderButton ?? null);
      },
      onToggleHideUi: () => {
        if (!shell) return;
        shell.setUiHidden(!shell.isUiHidden());
      },
      onEscape: () => {
        if (settingsSheet?.isOpen()) {
          settingsSheet.close(true);
        } else if (shell?.isUiHidden()) {
          shell.setUiHidden(false);
        } else {
          void goUp();
        }
      },
      isDialogOpen: () => wayfinder?.isOpen() ?? false,
      onInteraction: requestRender
    });
  }

  const getOverlayFrame = (timeSec: number) => ({
    timeSec,
    ambientDrift: !quality.snapshot.reducedMotion && quality.snapshot.ambientDrift
  });

  const applySize = (): void => {
    const vp = getViewport();
    const sized = computeInternalRenderSize(
      {
        cssWidth: vp.width,
        cssHeight: vp.height,
        devicePixelRatio: window.devicePixelRatio || 1
      },
      {
        renderScale: 1,
        maxEffectiveDpr: quality.snapshot.budget.maxDpr,
        maxWidth: quality.snapshot.budget.maxBackingWidth,
        maxHeight: quality.snapshot.budget.maxBackingHeight
      }
    );
    if (sized) compositor.resize(sized.width, sized.height);
    a11yOverlay?.updatePositions(camera, vp, getOverlayFrame(performance.now() / 1000));
    requestRender();
  };

  const resizer = new ResizeController(root, applySize);
  resizer.observe();
  applySize();

  let lastTier = quality.snapshot.activeTier;
  const unsubQuality = quality.subscribe((snap) => {
    syncReducedMotionAttr(snap.reducedMotion);
    settingsSheet?.sync(snap);
    requestRender();
    if (snap.activeTier !== lastTier) {
      lastTier = snap.activeTier;
      applySize();
      void navigator.reloadActiveScene();
    }
  });

  const unsubNav = navigator.subscribe((snap) => {
    const activeNode = navigator.getNode(snap.activeNodeId);
    shell?.sync(snap, activeNode, navigator.breadcrumbs(activeNode.id));
    if (a11yOverlay && lastOverlayNodeId !== activeNode.id) {
      lastOverlayNodeId = activeNode.id;
      a11yOverlay.setNode(activeNode);
      a11yOverlay.updatePositions(camera, getViewport(), getOverlayFrame(performance.now() / 1000));
      a11yOverlay.announceArrival(activeNode);
    }
    requestRender();
  });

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

    const cameraMoved = camera.step(dtMs / 1000, quality.snapshot.reducedMotion);
    const isTransitioning = navigator.transitions.isTransitioning;
    const continuous = quality.shouldTickContinuously(camera.isSettled, isTransitioning);
    const shouldRender = needsRender || cameraMoved || isTransitioning || continuous;

    if (shouldRender) {
      const cpuStart = performance.now();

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

      const timeSec = now / 1000;
      const node = navigator.getNode(navigator.snapshot.activeNodeId);
      compositor.render({
        primarySceneId: node.id,
        primaryCamera: camera.pose,
        particleDensity: node.particleDensity,
        particleCap: quality.snapshot.budget.maxParticles,
        timeSec,
        reducedMotion: quality.snapshot.reducedMotion,
        ambientDrift: quality.snapshot.ambientDrift,
        ...(transRender ? { transition: transRender } : {})
      });
      needsRender = false;

      if (a11yOverlay) {
        a11yOverlay.updatePositions(camera, getViewport(), getOverlayFrame(timeSec));
      }

      const cpuMs = performance.now() - cpuStart;

      if (frameCount > 0) {
        rafSamplesMs.push(rawDt);
        cpuSamplesMs.push(cpuMs);
        if (rafSamplesMs.length > 600) rafSamplesMs.shift();
        if (cpuSamplesMs.length > 600) cpuSamplesMs.shift();
        quality.recordFrameInterval(rawDt);
      }

      frameCount += 1;
    }

    rafId = requestAnimationFrame(tick);
  };

  await navigator.navigateTo(initialRoute.nodeId, { historyMode: 'replace' });
  const initialNode = navigator.getNode(navigator.snapshot.activeNodeId);
  shell?.sync(navigator.snapshot, initialNode, navigator.breadcrumbs(initialNode.id));
  if (a11yOverlay && lastOverlayNodeId !== initialNode.id) {
    lastOverlayNodeId = initialNode.id;
    a11yOverlay.setNode(initialNode);
    a11yOverlay.updatePositions(camera, getViewport(), getOverlayFrame(performance.now() / 1000));
  }
  requestRender();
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
          requestRender();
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
      inputController?.dispose();
      shell?.dispose();
      wayfinder?.dispose();
      settingsSheet?.dispose();
      a11yOverlay?.dispose();
      unsubQuality();
      unsubNav();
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
