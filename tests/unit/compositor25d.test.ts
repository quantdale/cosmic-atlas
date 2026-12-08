import { describe, expect, it, vi } from 'vitest';

import { Canvas2DFallbackCompositor } from '../../src/engine/canvas2dCompositor.js';
import type { CompositorLayerInput } from '../../src/engine/types.js';

interface DrawCallRecord {
  readonly bitmap: ImageBitmap;
  readonly globalAlpha: number;
  readonly globalCompositeOperation: GlobalCompositeOperation;
}

function makeBitmap(id: string): ImageBitmap {
  return {
    id,
    width: 1280,
    height: 720,
    close: vi.fn()
  } as unknown as ImageBitmap;
}

function makeLayer(id: string, bitmap: ImageBitmap, opacity: number): CompositorLayerInput {
  return {
    id,
    assetId: `${id}-asset`,
    bitmap,
    width: 1280,
    height: 720,
    decodedRgbaBytes: 1280 * 720 * 4,
    parallaxFactor: 0.2,
    overscan: 1.2,
    blendMode: 'normal',
    shaderAccent: 'none',
    opacity,
    idleAmplitude: 0,
    idlePeriodSec: 12
  };
}

describe('Canvas2DFallbackCompositor crossfade opacity (7459757 regression)', () => {
  it('keeps outgoing scene at full base opacity while fading incoming scene in at crossfadeAlpha', () => {
    const drawCalls: DrawCallRecord[] = [];
    const mockCtx = {
      globalAlpha: 1,
      globalCompositeOperation: 'source-over' as GlobalCompositeOperation,
      fillStyle: '#000000',
      fillRect: vi.fn(),
      drawImage: vi.fn((bitmap: ImageBitmap) => {
        drawCalls.push({
          bitmap,
          globalAlpha: mockCtx.globalAlpha,
          globalCompositeOperation: mockCtx.globalCompositeOperation
        });
      }),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn()
    };

    const mockCanvas = {
      width: 1280,
      height: 800,
      getContext: vi.fn((kind: string) =>
        kind === '2d' ? (mockCtx as unknown as CanvasRenderingContext2D) : null
      )
    } as unknown as HTMLCanvasElement;

    const compositor = new Canvas2DFallbackCompositor(mockCanvas);
    const outgoingBitmap = makeBitmap('outgoing');
    const incomingBitmap = makeBitmap('incoming');

    compositor.uploadScene('astral-chart', [makeLayer('out-bg', outgoingBitmap, 0.8)]);
    compositor.uploadScene('obsidian-rift', [makeLayer('in-bg', incomingBitmap, 0.8)]);

    compositor.render({
      primarySceneId: 'obsidian-rift',
      primaryCamera: { x: 0, y: 0, zoom: 1 },
      timeSec: 1.0,
      reducedMotion: false,
      ambientDrift: false,
      particleDensity: 0,
      particleCap: 0,
      transition: {
        outgoingSceneId: 'astral-chart',
        outgoingCamera: { x: 0, y: 0, zoom: 1 },
        progress: 0.5,
        direction: 'in',
        anchor: { x: 0.5, y: 0.5 }
      }
    });

    expect(drawCalls).toHaveLength(2);
    // Outgoing scene must stay at full base opacity (layer.opacity * 1.0), NOT (1 - 0.5)
    expect(drawCalls[0]?.bitmap).toBe(outgoingBitmap);
    expect(drawCalls[0]?.globalAlpha).toBeCloseTo(0.8, 6);
    // Incoming scene draws over it at layer.opacity * crossfadeAlpha (0.8 * 0.5 = 0.4)
    expect(drawCalls[1]?.bitmap).toBe(incomingBitmap);
    expect(drawCalls[1]?.globalAlpha).toBeCloseTo(0.4, 6);

    compositor.dispose();
  });
});
