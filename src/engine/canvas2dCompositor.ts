/**
 * Automatic Canvas 2D Fallback Compositor (ADR-001).
 *
 * Implements the identical `LayerCompositor` contract when WebGL2 is unavailable,
 * blocked, or permanently lost — rendering all layers, parallax, dust particles,
 * and zoom-crossfade transitions cleanly without requiring GPU shaders.
 */

import type { QualityTier } from '../universe/schema.js';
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

  private drawScene(
    scene: StoredScene2D,
    camX: number,
    camY: number,
    camZoom: number,
    alphaMul: number,
    timeSec: number,
    disableAmbient: boolean
  ): number {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    let draws = 0;

    for (const layer of scene.layers) {
      const idleX =
        disableAmbient || layer.idleAmplitude <= 0
          ? 0
          : Math.sin((timeSec * Math.PI * 2) / Math.max(4, layer.idlePeriodSec)) *
            layer.idleAmplitude;
      const idleY =
        disableAmbient || layer.idleAmplitude <= 0
          ? 0
          : Math.cos((timeSec * Math.PI * 2) / Math.max(4, layer.idlePeriodSec * 1.3)) *
            layer.idleAmplitude *
            0.7;

      const viewAspect = w / Math.max(1, h);
      const texAspect = layer.bitmap.width / Math.max(1, layer.bitmap.height);
      const scale = layer.overscan * (1 + (camZoom - 1) * (0.55 + layer.parallaxFactor * 0.45));
      const isSquareSprite = texAspect <= 1.05;
      const scaleX = isSquareSprite
        ? scale * Math.min(1, texAspect / viewAspect)
        : scale * Math.max(1, texAspect / viewAspect);
      const scaleY = isSquareSprite
        ? scale * Math.min(1, viewAspect / texAspect)
        : scale * Math.max(1, viewAspect / texAspect);
      const dw = w * scaleX;
      const dh = h * scaleY;
      const dx = (w - dw) * 0.5 + (-camX * layer.parallaxFactor + idleX) * dw;
      const dy = (h - dh) * 0.5 + (-camY * layer.parallaxFactor + idleY) * dh;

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
          outgoing,
          state.transition.outgoingCamera.x + ax,
          state.transition.outgoingCamera.y + ay,
          Math.max(1.0, state.transition.outgoingCamera.zoom + zoomBoost * t),
          1 - t,
          state.timeSec,
          disableAmbient
        );
      }
      if (primary) {
        draws += this.drawScene(
          primary,
          state.primaryCamera.x,
          state.primaryCamera.y,
          Math.max(
            1.0,
            state.reducedMotion
              ? state.primaryCamera.zoom
              : state.primaryCamera.zoom +
                  (1 - t) * (state.transition.direction === 'in' ? -0.06 : 0.12)
          ),
          t,
          state.timeSec,
          disableAmbient
        );
      }
    } else if (primary) {
      draws += this.drawScene(
        primary,
        state.primaryCamera.x,
        state.primaryCamera.y,
        state.primaryCamera.zoom,
        1.0,
        state.timeSec,
        disableAmbient
      );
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
    let bytes = 0;
    for (const s of this.scenes.values()) {
      textures += s.layers.length;
      bytes += s.estimatedVramBytes;
    }
    return {
      backend: 'canvas2d',
      contextLost: false,
      backingWidth: this.canvas.width,
      backingHeight: this.canvas.height,
      uploadedTextureCount: textures,
      estimatedVramBytes: bytes,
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
  }
}
