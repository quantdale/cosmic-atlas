/**
 * Bounded 2.5D Parallax Camera (`Camera25D`).
 *
 * - Damped spring interpolation toward target pan/zoom
 * - Mathematical edge clamping derived from layer `overscan` & `parallaxFactor`
 *   so flat artwork borders are NEVER exposed on any viewport (21:9 to 9:19.5)
 * - Single source of truth for `worldToScreen` and `screenToWorld` projection
 */

import type {
  Camera25DBounds,
  Camera25DPose,
  NormalizedPoint,
  SceneLayer
} from '../universe/schema.js';

export interface ViewportRect {
  readonly width: number;
  readonly height: number;
}

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

export const DEFAULT_LAYER_TEX_ASPECT = 16 / 9;

export interface LayerTransformOptions {
  /** Layer overscan multiplier (defaults to `1.0`). */
  readonly overscan?: number;
  /** Texture aspect ratio `width / height` (defaults to `16 / 9`). */
  readonly texAspect?: number;
  /** Optional subtle idle drift amplitude in normalized viewport units (defaults to `0`). */
  readonly idleAmplitude?: number;
  /** Optional idle oscillation period in seconds (defaults to `12`). */
  readonly idlePeriodSec?: number;
  /** Render clock time in seconds (defaults to `0`). */
  readonly timeSec?: number;
  /** Whether ambient idle drift is active (defaults to `false`). */
  readonly ambientDrift?: boolean;
}

export interface LayerTransform {
  readonly scaleX: number;
  readonly scaleY: number;
  readonly idleX: number;
  readonly idleY: number;
  /** Normalized horizontal shift applied before scaling (`-camX * parallaxFactor + idleX`). */
  readonly shiftX: number;
  /** Normalized vertical shift applied before scaling (`-camY * parallaxFactor + idleY`). */
  readonly shiftY: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Shared 2.5D layer transform used by both `WebGL2Compositor` and
 * `Canvas2DFallbackCompositor` as well as `Camera25D.worldToScreen` /
 * `Camera25D.screenToWorld` so hotspot overlays track their host artwork
 * across all viewport aspect ratios, overscan factors, camera poses, and
 * ambient drift states.
 */
export function computeLayerTransform(
  camera: Camera25DPose,
  parallaxFactor: number,
  viewport: ViewportRect,
  options: LayerTransformOptions = {}
): LayerTransform {
  const w = Math.max(1, viewport.width);
  const h = Math.max(1, viewport.height);
  const viewAspect = w / h;
  const overscan = options.overscan ?? 1;
  const texAspect = options.texAspect ?? DEFAULT_LAYER_TEX_ASPECT;
  const idleAmplitude = options.idleAmplitude ?? 0;
  const idlePeriodSec = options.idlePeriodSec ?? 12;
  const timeSec = options.timeSec ?? 0;
  const ambientEnabled = options.ambientDrift === true && idleAmplitude > 0;

  const idleX = ambientEnabled
    ? Math.sin((timeSec * Math.PI * 2) / Math.max(4, idlePeriodSec)) * idleAmplitude
    : 0;
  const idleY = ambientEnabled
    ? Math.cos((timeSec * Math.PI * 2) / Math.max(4, idlePeriodSec * 1.3)) * idleAmplitude * 0.7
    : 0;

  const scale = overscan * (1 + (camera.zoom - 1) * (0.55 + parallaxFactor * 0.45));
  const isSquareSprite = texAspect <= 1.05;
  const scaleX = isSquareSprite
    ? scale * Math.min(1, texAspect / viewAspect)
    : scale * Math.max(1, texAspect / viewAspect);
  const scaleY = isSquareSprite
    ? scale * Math.min(1, viewAspect / texAspect)
    : scale * Math.max(1, viewAspect / texAspect);

  return {
    scaleX,
    scaleY,
    idleX,
    idleY,
    shiftX: -camera.x * parallaxFactor + idleX,
    shiftY: -camera.y * parallaxFactor + idleY
  };
}

/**
 * Compute the strictest safe pan bound across all full-bleed layers so that
 * no layer can ever expose a flat edge at `minZoom >= 1.0`.
 */
export function computeSafeMaxPan(declaredMaxPan: number, layers: readonly SceneLayer[]): number {
  let limit = Math.max(0, declaredMaxPan);
  for (const layer of layers) {
    if ((layer.fullBleed ?? true) && layer.parallaxFactor > 0) {
      const layerCap = ((layer.overscan - 1) * 0.45) / layer.parallaxFactor;
      if (layerCap < limit) limit = Math.max(0, layerCap);
    }
  }
  return limit;
}

export class Camera25D {
  private current: Camera25DPose;
  private target: Camera25DPose;
  private bounds: Camera25DBounds;
  private safeMaxPan: number;

  constructor(
    initial: Camera25DPose = { x: 0, y: 0, zoom: 1.0 },
    bounds: Camera25DBounds = { maxPanNorm: 0.08, minZoom: 1.0, maxZoom: 1.45 },
    layers: readonly SceneLayer[] = []
  ) {
    this.bounds = bounds;
    this.safeMaxPan = computeSafeMaxPan(bounds.maxPanNorm, layers);
    const clamped = this.clampPose(initial);
    this.current = clamped;
    this.target = clamped;
  }

  configure(
    pose: Camera25DPose,
    bounds: Camera25DBounds,
    layers: readonly SceneLayer[],
    immediate = true
  ): void {
    this.bounds = bounds;
    this.safeMaxPan = computeSafeMaxPan(bounds.maxPanNorm, layers);
    const clamped = this.clampPose(pose);
    this.target = clamped;
    if (immediate) this.current = clamped;
  }

  get pose(): Camera25DPose {
    return this.current;
  }

  get targetPose(): Camera25DPose {
    return this.target;
  }

  get maxPanNorm(): number {
    return this.safeMaxPan;
  }

  get isSettled(): boolean {
    return (
      Math.abs(this.current.x - this.target.x) < 1e-4 &&
      Math.abs(this.current.y - this.target.y) < 1e-4 &&
      Math.abs(this.current.zoom - this.target.zoom) < 1e-4
    );
  }

  clampPose(pose: Camera25DPose): Camera25DPose {
    const zoom = clamp(
      Number.isFinite(pose.zoom) ? pose.zoom : 1,
      Math.max(1.0, this.bounds.minZoom),
      Math.max(this.bounds.minZoom, this.bounds.maxZoom)
    );
    // Allow slightly more pan when zoomed in, still strictly capped by safe overscan
    const zoomSlack = Math.max(0, (zoom - 1.0) * 0.35);
    const panCap = this.safeMaxPan + zoomSlack;
    const x = clamp(Number.isFinite(pose.x) ? pose.x : 0, -panCap, panCap);
    const y = clamp(Number.isFinite(pose.y) ? pose.y : 0, -panCap, panCap);
    return { x, y, zoom };
  }

  panByNormalized(dx: number, dy: number): void {
    this.target = this.clampPose({
      x: this.target.x + dx,
      y: this.target.y + dy,
      zoom: this.target.zoom
    });
  }

  panByPixels(dxPx: number, dyPx: number, viewport: ViewportRect): void {
    if (viewport.width <= 0 || viewport.height <= 0) return;
    const scale = Math.max(1, this.current.zoom);
    this.panByNormalized(-dxPx / (viewport.width * scale), -dyPx / (viewport.height * scale));
  }

  zoomTo(nextZoom: number, anchorScreen?: ScreenPoint, viewport?: ViewportRect): void {
    const clampedZoom = clamp(nextZoom, this.bounds.minZoom, this.bounds.maxZoom);
    if (anchorScreen && viewport && viewport.width > 0 && viewport.height > 0) {
      const before = this.screenToWorld(anchorScreen.x, anchorScreen.y, 0.5, viewport);
      const nextTarget = this.clampPose({ ...this.target, zoom: clampedZoom });
      const prevZoom = this.target.zoom;
      const ratio = clampedZoom / Math.max(0.01, prevZoom);
      const nx = (before.x - 0.5) * (1 - 1 / ratio) * 0.4;
      const ny = (before.y - 0.5) * (1 - 1 / ratio) * 0.4;
      this.target = this.clampPose({
        x: nextTarget.x + nx,
        y: nextTarget.y + ny,
        zoom: clampedZoom
      });
      return;
    }
    this.target = this.clampPose({ ...this.target, zoom: clampedZoom });
  }

  zoomByFactor(factor: number, anchorScreen?: ScreenPoint, viewport?: ViewportRect): void {
    this.zoomTo(this.target.zoom * factor, anchorScreen, viewport);
  }

  reset(defaultPose: Camera25DPose): void {
    this.target = this.clampPose(defaultPose);
  }

  /** Advance damped spring toward target; returns true if pose changed. */
  step(dtSec: number, reducedMotion = false): boolean {
    if (this.isSettled) {
      this.current = this.target;
      return false;
    }
    if (reducedMotion || dtSec <= 0) {
      this.current = this.target;
      return true;
    }
    const alpha = 1 - Math.exp(-Math.min(dtSec, 0.1) * 11);
    const nx = this.current.x + (this.target.x - this.current.x) * alpha;
    const ny = this.current.y + (this.target.y - this.current.y) * alpha;
    const nz = this.current.zoom + (this.target.zoom - this.current.zoom) * alpha;
    this.current = { x: nx, y: ny, zoom: nz };
    if (this.isSettled) this.current = this.target;
    return true;
  }

  /**
   * Project a normalized scene point `[0, 1] x [0, 1]` on a layer with
   * `parallaxFactor` (and optional host-layer transform parameters) into
   * CSS/canvas screen pixels using the exact compositor layer transform.
   */
  worldToScreen(
    point: NormalizedPoint,
    parallaxFactor: number,
    viewport: ViewportRect,
    layer?: LayerTransformOptions
  ): ScreenPoint {
    const t = computeLayerTransform(this.current, parallaxFactor, viewport, layer);
    const cx = (point.x - 0.5 + t.shiftX) * t.scaleX + 0.5;
    const cy = (point.y - 0.5 + t.shiftY) * t.scaleY + 0.5;
    return {
      x: cx * viewport.width,
      y: cy * viewport.height
    };
  }

  /** Exact mathematical inverse of `worldToScreen`. */
  screenToWorld(
    screenX: number,
    screenY: number,
    parallaxFactor: number,
    viewport: ViewportRect,
    layer?: LayerTransformOptions
  ): NormalizedPoint {
    const w = Math.max(1, viewport.width);
    const h = Math.max(1, viewport.height);
    const t = computeLayerTransform(this.current, parallaxFactor, viewport, layer);
    const nx = (screenX / w - 0.5) / t.scaleX + 0.5 - t.shiftX;
    const ny = (screenY / h - 0.5) / t.scaleY + 0.5 - t.shiftY;
    return { x: nx, y: ny };
  }
}
