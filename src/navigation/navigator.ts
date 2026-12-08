/**
 * Generation-safe Cosmic Atlas 2.5D Navigator.
 *
 * Coordinates destination selection, cancellable asset preparation,
 * TransitionDirector handoff, outgoing scene disposal, History API sync,
 * and truthful recoverable/fatal error publication.
 */

import type { AssetManager, DecodedAsset } from '../assets/assetManager.js';
import type { Camera25D } from '../engine/camera25d.js';
import type { QualityController } from '../engine/qualityController.js';
import type { CompositorLayerInput, LayerCompositor } from '../engine/types.js';
import {
  tierRank,
  type NormalizedPoint,
  type QualityTier,
  type UniverseGraph,
  type UniverseNode
} from '../universe/schema.js';
import { TransitionDirector25D, type TransitionDirection } from './transitionDirector.js';

export type NavigationPhase = 'idle' | 'loading' | 'transitioning' | 'error';

export interface NavigationError {
  readonly kind: 'asset-load' | 'context-lost' | 'fatal';
  readonly targetNodeId: string;
  readonly message: string;
  readonly recoverable: boolean;
}

export interface NavigationSnapshot {
  readonly activeNodeId: string;
  readonly pendingNodeId: string | null;
  readonly selectedHotspotId: string | null;
  readonly phase: NavigationPhase;
  readonly loadProgress: number;
  readonly slowLoad: boolean;
  readonly error: NavigationError | null;
  readonly generation: number;
}

export interface NavigatorOptions {
  readonly graph: UniverseGraph;
  readonly assetManager: AssetManager;
  readonly compositor: LayerCompositor;
  readonly camera: Camera25D;
  readonly quality: QualityController;
  readonly slowLoadMs?: number;
  readonly onCommitUrl?: (nodeId: string, mode: 'push' | 'replace') => void;
}

export class CosmicNavigator {
  private readonly nodesById = new Map<string, UniverseNode>();
  readonly graph: UniverseGraph;
  private readonly assetManager: AssetManager;
  private readonly compositor: LayerCompositor;
  private readonly camera: Camera25D;
  private readonly quality: QualityController;
  readonly transitions = new TransitionDirector25D();
  private readonly slowLoadMs: number;
  private readonly onCommitUrl: ((nodeId: string, mode: 'push' | 'replace') => void) | undefined;

  private activeNodeId: string;
  private pendingNodeId: string | null = null;
  private selectedHotspotId: string | null = null;
  private phase: NavigationPhase = 'idle';
  private loadProgress = 1;
  private slowLoad = false;
  private error: NavigationError | null = null;
  private generation = 0;
  private activeAbort: AbortController | null = null;
  private slowTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly listeners = new Set<(snap: NavigationSnapshot) => void>();

  constructor(options: NavigatorOptions) {
    this.graph = options.graph;
    for (const node of options.graph.nodes) {
      this.nodesById.set(node.id, node);
    }
    this.assetManager = options.assetManager;
    this.compositor = options.compositor;
    this.camera = options.camera;
    this.quality = options.quality;
    this.slowLoadMs = options.slowLoadMs ?? 1_500;
    this.onCommitUrl = options.onCommitUrl;
    this.activeNodeId = options.graph.rootId;
  }

  get snapshot(): NavigationSnapshot {
    return {
      activeNodeId: this.activeNodeId,
      pendingNodeId: this.pendingNodeId,
      selectedHotspotId: this.selectedHotspotId,
      phase: this.phase,
      loadProgress: this.loadProgress,
      slowLoad: this.slowLoad,
      error: this.error,
      generation: this.generation
    };
  }

  getNode(nodeId: string): UniverseNode {
    const node = this.nodesById.get(nodeId) ?? this.nodesById.get(this.graph.rootId);
    if (!node) throw new Error(`CosmicNavigator: missing root node "${this.graph.rootId}".`);
    return node;
  }

  breadcrumbs(nodeId: string = this.activeNodeId): UniverseNode[] {
    const chain: UniverseNode[] = [];
    let cur: UniverseNode | undefined = this.nodesById.get(nodeId);
    const seen = new Set<string>();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      chain.unshift(cur);
      cur = cur.parentId ? this.nodesById.get(cur.parentId) : undefined;
    }
    return chain;
  }

  subscribe(listener: (snap: NavigationSnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const snap = this.snapshot;
    for (const fn of this.listeners) fn(snap);
  }

  selectHotspot(hotspotId: string | null): void {
    if (this.selectedHotspotId === hotspotId) return;
    this.selectedHotspotId = hotspotId;
    this.emit();
  }

  publishError(err: NavigationError | null): void {
    this.error = err;
    this.phase = err ? 'error' : this.transitions.isTransitioning ? 'transitioning' : 'idle';
    this.emit();
  }

  private clearSlowTimer(): void {
    if (this.slowTimer !== null) {
      clearTimeout(this.slowTimer);
      this.slowTimer = null;
    }
    this.slowLoad = false;
  }

  private determineDirection(from: UniverseNode, to: UniverseNode): TransitionDirection {
    if (from.childIds.includes(to.id) || to.parentId === from.id) return 'in';
    if (from.parentId === to.id || to.childIds.includes(from.id)) return 'out';
    return 'lateral';
  }

  private findAnchor(from: UniverseNode, targetId: string): NormalizedPoint {
    const hs = from.hotspots.find((h) => h.targetNodeId === targetId);
    return hs ? hs.anchor : { x: 0.5, y: 0.5 };
  }

  /**
   * Navigate to `targetNodeId` with generation-safe cancellation, tier-aware
   * asset loading, zoom-crossfade handoff, and outgoing scene disposal.
   */
  async navigateTo(
    targetNodeId: string,
    options: { historyMode?: 'push' | 'replace' | 'none'; forceReload?: boolean } = {}
  ): Promise<boolean> {
    const target = this.nodesById.get(targetNodeId) ?? this.nodesById.get(this.graph.rootId);
    if (!target) return false;

    const fromNode = this.getNode(this.activeNodeId);
    const isInitialLoad = !this.compositor.hasScene(this.activeNodeId);
    if (
      !isInitialLoad &&
      !options.forceReload &&
      target.id === this.activeNodeId &&
      this.phase === 'idle'
    ) {
      return true;
    }

    // Cancel any in-flight load or transition cleanly
    this.activeAbort?.abort();
    const abortedOutgoing = this.transitions.cancel();
    let retainedOutgoingId: string | null = null;
    if (abortedOutgoing && abortedOutgoing !== this.activeNodeId) {
      if (abortedOutgoing !== target.id) {
        this.compositor.unloadScene(abortedOutgoing);
      } else {
        retainedOutgoingId = abortedOutgoing;
      }
    }
    this.clearSlowTimer();

    const gen = ++this.generation;
    const abort = new AbortController();
    this.activeAbort = abort;

    this.pendingNodeId = target.id;
    this.selectedHotspotId = null;
    this.phase = 'loading';
    this.loadProgress = 0;
    this.error = null;
    this.emit();

    this.slowTimer = setTimeout(() => {
      if (this.generation === gen && this.phase === 'loading') {
        this.slowLoad = true;
        this.emit();
      }
    }, this.slowLoadMs);

    const tier: QualityTier = this.quality.snapshot.activeTier;
    const activeLayers = target.layers.filter(
      (l) => !l.minQualityTier || tierRank(tier) >= tierRank(l.minQualityTier)
    );

    const loadedBitmaps: DecodedAsset[] = [];
    let failedOrAborted = false;
    const safeCloseBitmap = (asset: DecodedAsset): void => {
      try {
        asset.bitmap.close();
      } catch {
        // already closed
      }
    };
    const disposeLoadedBitmaps = (): void => {
      for (const d of loadedBitmaps) {
        safeCloseBitmap(d);
      }
      loadedBitmaps.length = 0;
    };
    const unloadRetainedOutgoing = (): void => {
      if (retainedOutgoingId && retainedOutgoingId !== this.activeNodeId) {
        this.compositor.unloadScene(retainedOutgoingId);
      }
      retainedOutgoingId = null;
    };

    try {
      const perLayerProgress = new Array<number>(activeLayers.length).fill(0);
      const decodedList = await Promise.all(
        activeLayers.map(async (layer, idx) => {
          const decoded = await this.assetManager.loadAssetBitmap(layer.assetId, tier, {
            signal: abort.signal,
            onProgress: (rx, total) => {
              perLayerProgress[idx] = total && total > 0 ? Math.min(1, rx / total) : 0.5;
              if (this.generation === gen && !failedOrAborted) {
                const avg = perLayerProgress.reduce((a, b) => a + b, 0) / activeLayers.length;
                this.loadProgress = avg;
                this.emit();
              }
            }
          });
          if (failedOrAborted || abort.signal.aborted || this.generation !== gen) {
            safeCloseBitmap(decoded);
            return null;
          }
          loadedBitmaps.push(decoded);
          return { layer, decoded };
        })
      );

      const readyLayers = decodedList.filter(
        (item): item is { layer: (typeof activeLayers)[number]; decoded: DecodedAsset } =>
          item !== null
      );

      if (
        failedOrAborted ||
        this.generation !== gen ||
        abort.signal.aborted ||
        readyLayers.length !== activeLayers.length
      ) {
        failedOrAborted = true;
        disposeLoadedBitmaps();
        unloadRetainedOutgoing();
        return false;
      }

      const layerInputs: CompositorLayerInput[] = readyLayers.map(({ layer, decoded }) => ({
        id: layer.id,
        assetId: layer.assetId,
        bitmap: decoded.bitmap,
        width: decoded.width,
        height: decoded.height,
        parallaxFactor: layer.parallaxFactor,
        overscan: layer.overscan,
        blendMode: layer.blendMode,
        shaderAccent: layer.shaderAccent,
        opacity: layer.opacity,
        idleAmplitude: layer.idleAmplitude ?? 0.003,
        idlePeriodSec: layer.idlePeriodSec ?? 24,
        decodedRgbaBytes: decoded.decodedRgbaBytes
      }));

      this.compositor.uploadScene(target.id, layerInputs);
      retainedOutgoingId = null;
      this.clearSlowTimer();

      const outgoingId = this.activeNodeId;
      const outgoingPose = this.camera.pose;
      this.activeNodeId = target.id;
      this.pendingNodeId = null;
      this.loadProgress = 1;

      this.camera.configure(target.defaultCamera, target.cameraBounds, target.layers, true);

      if (!isInitialLoad && outgoingId !== target.id && this.compositor.hasScene(outgoingId)) {
        this.transitions.start({
          outgoingSceneId: outgoingId,
          outgoingCamera: outgoingPose,
          incomingSceneId: target.id,
          direction: this.determineDirection(fromNode, target),
          anchor: this.findAnchor(fromNode, target.id),
          reducedMotion: this.quality.snapshot.reducedMotion
        });
        this.phase = 'transitioning';
      } else {
        this.phase = 'idle';
      }

      if (options.historyMode !== 'none') {
        this.onCommitUrl?.(target.id, options.historyMode ?? 'push');
      }
      this.emit();
      return true;
    } catch (err) {
      failedOrAborted = true;
      abort.abort();
      disposeLoadedBitmaps();
      unloadRetainedOutgoing();
      if (this.generation !== gen || (err instanceof DOMException && err.name === 'AbortError')) {
        return false;
      }
      this.clearSlowTimer();
      this.pendingNodeId = null;
      this.phase = 'error';
      const errMessage = err instanceof Error ? err.message : '';
      const isContextLost = errMessage.toLowerCase().includes('context is lost');
      this.error = isContextLost
        ? {
            kind: 'context-lost',
            targetNodeId: target.id,
            message: 'Graphics context lost; awaiting restoration.',
            recoverable: true
          }
        : {
            kind: 'asset-load',
            targetNodeId: target.id,
            message: `Could not load ${target.title}. Artwork failed to fetch or decode.`,
            recoverable: true
          };
      this.emit();
      return false;
    }
  }

  /** Called by the frame loop when `TransitionDirector25D.step` finishes. */
  finishTransition(outgoingSceneId: string | null): void {
    if (outgoingSceneId && outgoingSceneId !== this.activeNodeId) {
      this.compositor.unloadScene(outgoingSceneId);
    }
    if (this.phase === 'transitioning') {
      this.phase = 'idle';
      this.emit();
    }
  }

  async navigateUp(): Promise<boolean> {
    const cur = this.getNode(this.activeNodeId);
    if (!cur.parentId) return false;
    return this.navigateTo(cur.parentId, { historyMode: 'push' });
  }

  async reloadActiveScene(): Promise<boolean> {
    const targetId = this.pendingNodeId ?? this.activeNodeId;
    return this.navigateTo(targetId, {
      historyMode: this.pendingNodeId ? 'push' : 'none',
      forceReload: true
    });
  }

  dispose(): void {
    this.activeAbort?.abort();
    this.activeAbort = null;
    this.clearSlowTimer();
    this.transitions.cancel();
    this.listeners.clear();
  }
}
