/**
 * Creates the best available 2.5D LayerCompositor: WebGL2 primary with
 * automatic Canvas 2D fallback (or explicit `?backend=canvas2d` for testing).
 */

import { Canvas2DFallbackCompositor } from './canvas2dCompositor.js';
import type { CompositorBackend, LayerCompositor } from './types.js';
import { WebGL2Compositor } from './webgl2Compositor.js';

export interface CompositorInitResult {
  readonly compositor: LayerCompositor;
  readonly backend: CompositorBackend;
  readonly fallbackReason: string | null;
}

export function createLayerCompositor(
  canvas: HTMLCanvasElement,
  preferredBackend?: CompositorBackend
): CompositorInitResult {
  if (preferredBackend === 'canvas2d') {
    return {
      compositor: new Canvas2DFallbackCompositor(canvas),
      backend: 'canvas2d',
      fallbackReason: 'Canvas 2D fallback explicitly selected.'
    };
  }

  try {
    return {
      compositor: new WebGL2Compositor(canvas),
      backend: 'webgl2',
      fallbackReason: null
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    return {
      compositor: new Canvas2DFallbackCompositor(canvas),
      backend: 'canvas2d',
      fallbackReason: `WebGL2 unavailable (${reason}); using Canvas 2D fallback.`
    };
  }
}
