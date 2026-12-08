/**
 * Shared contracts for the provisional 2.5D LayerCompositor
 * (`WebGL2Compositor` primary + `Canvas2DFallbackCompositor` automatic fallback).
 */

import type {
  BlendMode,
  Camera25DPose,
  NormalizedPoint,
  QualityTier,
  ShaderAccent
} from '../universe/schema.js';

export type CompositorBackend = 'webgl2' | 'canvas2d';

export interface CompositorLayerInput {
  readonly id: string;
  readonly assetId: string;
  readonly bitmap: ImageBitmap;
  readonly width: number;
  readonly height: number;
  readonly parallaxFactor: number;
  readonly overscan: number;
  readonly blendMode: BlendMode;
  readonly shaderAccent: ShaderAccent;
  readonly opacity: number;
  readonly idleAmplitude: number;
  readonly idlePeriodSec: number;
  readonly decodedRgbaBytes: number;
}

export interface CompositorSceneHandle {
  readonly sceneId: string;
  readonly layerCount: number;
  readonly estimatedVramBytes: number;
}

export interface CompositorRenderState {
  readonly primarySceneId: string;
  readonly primaryCamera: Camera25DPose;
  readonly particleDensity: number;
  readonly particleCap: number;
  readonly timeSec: number;
  readonly reducedMotion: boolean;
  readonly ambientDrift?: boolean;
  readonly transition?: {
    readonly outgoingSceneId: string;
    readonly outgoingCamera: Camera25DPose;
    readonly progress: number; // [0, 1]
    readonly direction: 'in' | 'out' | 'lateral';
    readonly anchor: NormalizedPoint;
  };
}

export interface CompositorStatus {
  readonly backend: CompositorBackend;
  readonly contextLost: boolean;
  readonly backingWidth: number;
  readonly backingHeight: number;
  readonly uploadedTextureCount: number;
  readonly scratchTargetCount: number;
  readonly sceneVramBytes: number;
  readonly scratchVramBytes: number;
  readonly estimatedVramBytes: number;
  readonly lastDrawCalls: number;
  readonly tier: QualityTier;
}

export interface LayerCompositor {
  readonly backend: CompositorBackend;
  resize(backingWidth: number, backingHeight: number): void;
  uploadScene(sceneId: string, layers: readonly CompositorLayerInput[]): CompositorSceneHandle;
  hasScene(sceneId: string): boolean;
  unloadScene(sceneId: string): void;
  render(state: CompositorRenderState): void;
  onContextLost?(handler: () => void): () => void;
  onContextRestored?(handler: () => void): () => void;
  status(tier: QualityTier): CompositorStatus;
  dispose(): void;
}
