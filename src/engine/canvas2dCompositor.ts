/**
 * Automatic Canvas 2D Fallback Compositor (ADR-001).
 *
 * Implements the identical `LayerCompositor` contract when WebGL2 is unavailable,
 * blocked, or permanently lost — rendering all layers, parallax, dust particles,
 * and zoom-crossfade transitions cleanly without requiring GPU shaders.
 */

import type { QualityTier } from '../universe/schema.js';
import { computeLayerTransform } from './camera25d.js';
import type {
  CompositorLayerInput,
  CompositorRenderState,
  CompositorSceneHandle,
  CompositorStatus,
  LayerCompositor
} from './types.js';

interface StoredScene2D {
  readonly sceneId: string;
  readonly layers: readonly CompositorLayerInput[];
  readonly estimatedVramBytes: number;
}

const PARTICLES = Array.from({ length: 160 }, (_, i) => ({
  x: ((i * 73 + 19) % 997) / 997,
  y: ((i * 197 + 43) % 991) / 991,
  z: 0.4 + ((i * 41 + 11) % 55) / 100
}));

export class Canvas2DFallbackCompositor implements LayerCompositor {
  readonly backend = 'canvas2d' as const;

  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private scratchCanvas: HTMLCanvasElement | null = null;
  private scratchCtx: CanvasRenderingContext2D | null = null;
  private readonly scenes = new Map<string, StoredScene2D>();
  private lastDrawCalls = 0;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Canvas2DFallbackCompositor: 2D rendering context unavailable.');
    }
    this.canvas = canvas;
    this.ctx = ctx;
  }

  resize(backingWidth: number, backingHeight: number): void {
    if (this.disposed) return;
    const w = Math.max(1, Math.round(backingWidth));
    const h = Math.max(1, Math.round(backingHeight));
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
    if (this.scratchCanvas && (this.scratchCanvas.width !== w || this.scratchCanvas.height !== h)) {
      this.releaseScratchTarget();
    }
  }

  uploadScene(sceneId: string, layers: readonly CompositorLayerInput[]): CompositorSceneHandle {
    if (this.disposed) {
      for (const l of layers) l.bitmap.close();
      return { sceneId, layerCount: 0, estimatedVramBytes: 0 };
    }
    this.unloadScene(sceneId);
    const totalBytes = layers.reduce((acc, l) => acc + l.decodedRgbaBytes, 0);
    this.scenes.set(sceneId, { sceneId, layers: [...layers], estimatedVramBytes: totalBytes });
    return { sceneId, layerCount: layers.length, estimatedVramBytes: totalBytes };
  }

  hasScene(sceneId: string): boolean {
    return this.scenes.has(sceneId);
  }

  unloadScene(sceneId: string): void {
    const existing = this.scenes.get(sceneId);
    if (!existing) return;
    this.scenes.delete(sceneId);
    for (const l of existing.layers) {
      l.bitmap.close();
    }
  }

  private ensureScratchTarget(w: number, h: number): CanvasRenderingContext2D | null {
    if (w <= 0 || h <= 0 || typeof document === 'undefined') return null;
    if (!this.scratchCanvas || !this.scratchCtx) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return null;
      this.scratchCanvas = canvas;
      this.scratchCtx = ctx;
    }
    if (this.scratchCanvas.width !== w) this.scratchCanvas.width = w;
    if (this.scratchCanvas.height !== h) this.scratchCanvas.height = h;
    return this.scratchCtx;
  }

  private releaseScratchTarget(): void {
    if (this.scratchCanvas) {
      this.scratchCanvas.width = 0;
      this.scratchCanvas.height = 0;
    }
    this.scratchCanvas = null;
    this.scratchCtx = null;
  }

  private drawScene(
    ctx: CanvasRenderingContext2D,
    scene: StoredScene2D,
    camX: number,
    camY: number,
    camZoom: number,
    alphaMul: number,
    timeSec: number,
    disableAmbient: boolean
  ): number {
    const w = this.canvas.width;
    const h = this.canvas.height;
    let draws = 0;

    for (const layer of scene.layers) {
      const texAspect = layer.bitmap.width / Math.max(1, layer.bitmap.height);
      const t = computeLayerTransform(
        { x: camX, y: camY, zoom: camZoom },
        layer.parallaxFactor,
        { width: w, height: h },
        {
          overscan: layer.overscan,
          texAspect,
          idleAmplitude: layer.idleAmplitude,
          idlePeriodSec: layer.idlePeriodSec,
          timeSec,
          ambientDrift: !disableAmbient
        }
      );
      const dw = w * t.scaleX;
      const dh = h * t.scaleY;
      const dx = (w - dw) * 0.5 + t.shiftX * dw;
      const dy = (h - dh) * 0.5 + t.shiftY * dh;

      ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity * alphaMul));
      ctx.globalCompositeOperation =
        layer.blendMode === 'additive'
          ? 'lighter'
          : layer.blendMode === 'screen'
            ? 'screen'
            : 'source-over';
      ctx.drawImage(layer.bitmap, dx, dy, dw, dh);
      draws += 1;
    }
    return draws;
  }

  render(state: CompositorRenderState): void {
    if (this.disposed) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#05060c';
    ctx.fillRect(0, 0, w, h);

    let draws = 0;
    const primary = this.scenes.get(state.primarySceneId);
    const disableAmbient = state.reducedMotion || state.ambientDrift === false;

    if (state.transition) {
      const t = Math.min(1, Math.max(0, state.transition.progress));
      const outgoing = this.scenes.get(state.transition.outgoingSceneId);
      const zoomBoost = state.reducedMotion
        ? 0
        : state.transition.direction === 'in'
          ? 0.22
          : -0.14;
      if (outgoing) {
        const ax = (state.transition.anchor.x - 0.5) * (state.reducedMotion ? 0 : t * 0.14);
        const ay = (state.transition.anchor.y - 0.5) * (state.reducedMotion ? 0 : t * 0.14);
        draws += this.drawScene(
          ctx,
          outgoing,
          state.transition.outgoingCamera.x + ax,
          state.transition.outgoingCamera.y + ay,
          Math.max(1.0, state.transition.outgoingCamera.zoom + zoomBoost * t),
          1,
          state.timeSec,
          disableAmbient
        );
      }
      if (primary) {
        const inZoom = Math.max(
          1.0,
          state.reducedMotion
            ? state.primaryCamera.zoom
            : state.primaryCamera.zoom +
                (1 - t) * (state.transition.direction === 'in' ? -0.06 : 0.12)
        );
        const sctx = outgoing ? this.ensureScratchTarget(w, h) : null;
        if (outgoing && sctx && this.scratchCanvas) {
          sctx.globalAlpha = 1;
          sctx.globalCompositeOperation = 'source-over';
          sctx.fillStyle = '#05060c';
          sctx.fillRect(0, 0, w, h);
          draws += this.drawScene(
            sctx,
            primary,
            state.primaryCamera.x,
            state.primaryCamera.y,
            inZoom,
            1.0,
            state.timeSec,
            disableAmbient
          );
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = t;
          ctx.drawImage(this.scratchCanvas, 0, 0, w, h);
          draws += 1;
        } else {
          this.releaseScratchTarget();
          draws += this.drawScene(
            ctx,
            primary,
            state.primaryCamera.x,
            state.primaryCamera.y,
            inZoom,
            t,
            state.timeSec,
            disableAmbient
          );
        }
      } else {
        this.releaseScratchTarget();
      }
    } else {
      this.releaseScratchTarget();
      if (primary) {
        draws += this.drawScene(
          ctx,
          primary,
          state.primaryCamera.x,
          state.primaryCamera.y,
          state.primaryCamera.zoom,
          1.0,
          state.timeSec,
          disableAmbient
        );
      }
    }

    const count = Math.min(
      PARTICLES.length,
      Math.max(0, Math.round(state.particleCap * state.particleDensity))
    );
    if (count > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const scale = Math.max(1, w / 1280);
      const t = disableAmbient ? 0 : state.timeSec;
      for (let i = 0; i < count; i++) {
        const p = PARTICLES[i]!;
        const drift = t * 0.006 * p.z;
        const px = (((p.x - state.primaryCamera.x * p.z + drift) % 1) + 1) % 1;
        const py = (((p.y - state.primaryCamera.y * p.z + drift * 0.35) % 1) + 1) % 1;
        ctx.globalAlpha = 0.22 + 0.36 * (0.5 + 0.5 * Math.sin(t * (0.7 + p.z) + p.x * 31.4));
        ctx.fillStyle = '#ffe3b8';
        const r = (1.1 + p.z * 1.4) * scale;
        ctx.beginPath();
        ctx.arc(px * w, py * h, r, 0, Math.PI * 2);
        ctx.fill();
      }
      draws += 1;
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    this.lastDrawCalls = draws;
  }

  status(tier: QualityTier): CompositorStatus {
    let textures = 0;
    let sceneVramBytes = 0;
    for (const s of this.scenes.values()) {
      textures += s.layers.length;
      sceneVramBytes += s.estimatedVramBytes;
    }
    const scratchLive = Boolean(
      this.scratchCanvas &&
      this.scratchCtx &&
      this.scratchCanvas.width > 0 &&
      this.scratchCanvas.height > 0
    );
    const scratchTargetCount = scratchLive ? 1 : 0;
    const scratchVramBytes = scratchLive
      ? this.scratchCanvas!.width * this.scratchCanvas!.height * 4
      : 0;
    return {
      backend: 'canvas2d',
      contextLost: false,
      backingWidth: this.canvas.width,
      backingHeight: this.canvas.height,
      uploadedTextureCount: textures,
      scratchTargetCount,
      sceneVramBytes,
      scratchVramBytes,
      estimatedVramBytes: sceneVramBytes + scratchVramBytes,
      lastDrawCalls: this.lastDrawCalls,
      tier
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const id of [...this.scenes.keys()]) {
      this.unloadScene(id);
    }
    this.releaseScratchTarget();
  }
}
