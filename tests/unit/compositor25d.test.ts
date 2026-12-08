import { afterEach, describe, expect, it, vi } from 'vitest';

import { Camera25D } from '../../src/engine/camera25d.js';
import { Canvas2DFallbackCompositor } from '../../src/engine/canvas2dCompositor.js';
import type { CompositorLayerInput } from '../../src/engine/types.js';

interface DrawCallRecord {
  readonly bitmap: unknown;
  readonly dx: number;
  readonly dy: number;
  readonly dw: number;
  readonly dh: number;
  readonly globalAlpha: number;
  readonly globalCompositeOperation: GlobalCompositeOperation;
}

const originalDocument = globalThis.document;

afterEach(() => {
  if (originalDocument === undefined) {
    Reflect.deleteProperty(globalThis, 'document');
  } else {
    Object.defineProperty(globalThis, 'document', {
      value: originalDocument,
      configurable: true,
      writable: true
    });
  }
});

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
      drawImage: vi.fn((bitmap: ImageBitmap, dx: number, dy: number, dw: number, dh: number) => {
        drawCalls.push({
          bitmap,
          dx,
          dy,
          dw,
          dh,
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
    // Fallback without document: incoming scene draws directly at layer.opacity * t (0.8 * 0.5 = 0.4)
    expect(drawCalls[1]?.bitmap).toBe(incomingBitmap);
    expect(drawCalls[1]?.globalAlpha).toBeCloseTo(0.4, 6);

    compositor.dispose();
  });

  it('composes incoming multilayer stack into a lazy scratch canvas at alpha 1.0, blits once at t, and releases scratch on idle', () => {
    const mainCalls: DrawCallRecord[] = [];
    const scratchCalls: DrawCallRecord[] = [];

    const makeMockCtx = (calls: DrawCallRecord[]) => {
      const ctx = {
        globalAlpha: 1,
        globalCompositeOperation: 'source-over' as GlobalCompositeOperation,
        fillStyle: '#000000',
        fillRect: vi.fn(),
        drawImage: vi.fn((bitmap: unknown, dx: number, dy: number, dw: number, dh: number) => {
          calls.push({
            bitmap,
            dx,
            dy,
            dw,
            dh,
            globalAlpha: ctx.globalAlpha,
            globalCompositeOperation: ctx.globalCompositeOperation
          });
        }),
        beginPath: vi.fn(),
        arc: vi.fn(),
        fill: vi.fn()
      };
      return ctx;
    };

    const mainCtx = makeMockCtx(mainCalls);
    const scratchCtx = makeMockCtx(scratchCalls);
    const scratchCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn((kind: string) =>
        kind === '2d' ? (scratchCtx as unknown as CanvasRenderingContext2D) : null
      )
    } as unknown as HTMLCanvasElement;

    Object.defineProperty(globalThis, 'document', {
      value: {
        createElement: vi.fn((tag: string) => (tag === 'canvas' ? scratchCanvas : null))
      },
      configurable: true,
      writable: true
    });

    const mainCanvas = {
      width: 1280,
      height: 800,
      getContext: vi.fn((kind: string) =>
        kind === '2d' ? (mainCtx as unknown as CanvasRenderingContext2D) : null
      )
    } as unknown as HTMLCanvasElement;

    const compositor = new Canvas2DFallbackCompositor(mainCanvas);
    const outBg = makeBitmap('out-bg');
    const inBg = makeBitmap('in-bg');
    const inHero = makeBitmap('in-hero');

    compositor.uploadScene('astral-chart', [makeLayer('out-bg', outBg, 1.0)]);
    compositor.uploadScene('obsidian-rift', [
      makeLayer('in-bg', inBg, 1.0),
      { ...makeLayer('in-hero', inHero, 0.9), blendMode: 'screen' }
    ]);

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

    // Scratch canvas composed both incoming layers at full opacity (alphaMul = 1.0)
    expect(scratchCanvas.width).toBe(1280);
    expect(scratchCanvas.height).toBe(800);
    expect(scratchCalls).toHaveLength(2);
    expect(scratchCalls[0]?.bitmap).toBe(inBg);
    expect(scratchCalls[0]?.globalAlpha).toBeCloseTo(1.0, 6);
    expect(scratchCalls[1]?.bitmap).toBe(inHero);
    expect(scratchCalls[1]?.globalAlpha).toBeCloseTo(0.9, 6);
    expect(scratchCalls[1]?.globalCompositeOperation).toBe('screen');

    // Main canvas drew outgoing at 1.0, then blitted scratchCanvas once at globalAlpha = t (0.5)
    expect(mainCalls).toHaveLength(2);
    expect(mainCalls[0]?.bitmap).toBe(outBg);
    expect(mainCalls[0]?.globalAlpha).toBeCloseTo(1.0, 6);
    expect(mainCalls[1]?.bitmap).toBe(scratchCanvas);
    expect(mainCalls[1]?.globalAlpha).toBeCloseTo(0.5, 6);
    expect(mainCalls[1]?.globalCompositeOperation).toBe('source-over');

    // Returning to idle releases the transient scratch canvas immediately
    compositor.render({
      primarySceneId: 'obsidian-rift',
      primaryCamera: { x: 0, y: 0, zoom: 1 },
      timeSec: 2.0,
      reducedMotion: false,
      ambientDrift: false,
      particleDensity: 0,
      particleCap: 0
    });
    expect(scratchCanvas.width).toBe(0);
    expect(scratchCanvas.height).toBe(0);

    compositor.dispose();
  });

  it('aligns Canvas2DFallbackCompositor drawImage coordinates with Camera25D.worldToScreen on portrait 390x844 and landscape with pan/zoom/drift', () => {
    const cases = [
      {
        name: 'portrait 390x844 Ember Reach default camera',
        viewport: { width: 390, height: 844 },
        pose: { x: 0, y: 0, zoom: 1.0 },
        anchor: { x: 0.68, y: 0.34 },
        parallaxFactor: 0.42,
        overscan: 1.24,
        idleAmplitude: 0,
        idlePeriodSec: 12,
        timeSec: 0,
        ambientDrift: false,
        expectedXApprox: 529.9
      },
      {
        name: 'landscape 1280x800 with pan, zoom, and ambient drift',
        viewport: { width: 1280, height: 800 },
        pose: { x: 0.04, y: -0.025, zoom: 1.22 },
        anchor: { x: 0.68, y: 0.34 },
        parallaxFactor: 0.42,
        overscan: 1.24,
        idleAmplitude: 0.015,
        idlePeriodSec: 14,
        timeSec: 4.2,
        ambientDrift: true,
        expectedXApprox: null
      }
    ] as const;

    for (const c of cases) {
      const drawCalls: DrawCallRecord[] = [];
      const mockCtx = {
        globalAlpha: 1,
        globalCompositeOperation: 'source-over' as GlobalCompositeOperation,
        fillStyle: '#000000',
        fillRect: vi.fn(),
        drawImage: vi.fn((bitmap: ImageBitmap, dx: number, dy: number, dw: number, dh: number) => {
          drawCalls.push({
            bitmap,
            dx,
            dy,
            dw,
            dh,
            globalAlpha: mockCtx.globalAlpha,
            globalCompositeOperation: mockCtx.globalCompositeOperation
          });
        }),
        beginPath: vi.fn(),
        arc: vi.fn(),
        fill: vi.fn()
      };
      const mockCanvas = {
        width: c.viewport.width,
        height: c.viewport.height,
        getContext: vi.fn((kind: string) =>
          kind === '2d' ? (mockCtx as unknown as CanvasRenderingContext2D) : null
        )
      } as unknown as HTMLCanvasElement;

      const compositor = new Canvas2DFallbackCompositor(mockCanvas);
      const bitmap = makeBitmap(`layer-${c.name}`);
      compositor.uploadScene('astral-chart', [
        {
          ...makeLayer('ac-mid-structure', bitmap, 0.9),
          parallaxFactor: c.parallaxFactor,
          overscan: c.overscan,
          idleAmplitude: c.idleAmplitude,
          idlePeriodSec: c.idlePeriodSec
        }
      ]);

      compositor.render({
        primarySceneId: 'astral-chart',
        primaryCamera: c.pose,
        timeSec: c.timeSec,
        reducedMotion: false,
        ambientDrift: c.ambientDrift,
        particleDensity: 0,
        particleCap: 0
      });

      expect(drawCalls).toHaveLength(1);
      const draw = drawCalls[0]!;
      const renderedX = draw.dx + c.anchor.x * draw.dw;
      const renderedY = draw.dy + c.anchor.y * draw.dh;

      const cam = new Camera25D(c.pose, { maxPanNorm: 0.12, minZoom: 1.0, maxZoom: 1.5 });
      const projected = cam.worldToScreen(c.anchor, c.parallaxFactor, c.viewport, {
        overscan: c.overscan,
        texAspect: 1280 / 720,
        idleAmplitude: c.idleAmplitude,
        idlePeriodSec: c.idlePeriodSec,
        timeSec: c.timeSec,
        ambientDrift: c.ambientDrift
      });

      expect(projected.x).toBeCloseTo(renderedX, 6);
      expect(projected.y).toBeCloseTo(renderedY, 6);
      if (c.expectedXApprox !== null) {
        expect(projected.x).toBeCloseTo(c.expectedXApprox, 1);
      }

      compositor.dispose();
    }
  });
});
