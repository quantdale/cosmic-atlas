import fs from 'node:fs';
import path from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { Camera25D } from '../../src/engine/camera25d.js';
import { Canvas2DFallbackCompositor } from '../../src/engine/canvas2dCompositor.js';
import type { CompositorLayerInput } from '../../src/engine/types.js';
import { WebGL2Compositor } from '../../src/engine/webgl2Compositor.js';
import type { AssetManifest } from '../../src/scenes/manifest.js';
import { getValidatedLaunchUniverseGraph } from '../../src/universe/catalog.js';
import { QUALITY_TIER_BUDGETS, QUALITY_TIER_ORDER } from '../../src/universe/schema.js';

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

function createMock2dContext(calls: DrawCallRecord[]) {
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
}

describe('Canvas2DFallbackCompositor scratch-target lifecycle & accounting', () => {
  it('tracks scratchTargetCount and scratchVramBytes across rest, transition, idle, cancellation, resize, and dispose', () => {
    const mainCalls: DrawCallRecord[] = [];
    const scratchCalls: DrawCallRecord[] = [];
    const mainCtx = createMock2dContext(mainCalls);
    const scratchCtx = createMock2dContext(scratchCalls);
    const createdScratchCanvases: HTMLCanvasElement[] = [];

    Object.defineProperty(globalThis, 'document', {
      value: {
        createElement: vi.fn((tag: string) => {
          if (tag !== 'canvas') return null;
          const sc = {
            width: 0,
            height: 0,
            getContext: vi.fn((kind: string) =>
              kind === '2d' ? (scratchCtx as unknown as CanvasRenderingContext2D) : null
            )
          } as unknown as HTMLCanvasElement;
          createdScratchCanvases.push(sc);
          return sc;
        })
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
    const layerBytes = 1280 * 720 * 4;
    compositor.uploadScene('astral-chart', [makeLayer('out-bg', makeBitmap('out-bg'), 1.0)]);
    compositor.uploadScene('obsidian-rift', [
      makeLayer('in-bg', makeBitmap('in-bg'), 1.0),
      makeLayer('in-hero', makeBitmap('in-hero'), 0.9)
    ]);

    const expectedSceneBytes = layerBytes * 3;

    // 1. At rest before transition
    const before = compositor.status('balanced');
    expect(before.scratchTargetCount).toBe(0);
    expect(before.scratchVramBytes).toBe(0);
    expect(before.sceneVramBytes).toBe(expectedSceneBytes);
    expect(before.estimatedVramBytes).toBe(expectedSceneBytes);

    const transitionState = {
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
        direction: 'in' as const,
        anchor: { x: 0.5, y: 0.5 }
      }
    };

    // 2. Mid-transition (progress = 0.5)
    compositor.render(transitionState);
    const mid = compositor.status('balanced');
    expect(mid.scratchTargetCount).toBe(1);
    expect(mid.scratchVramBytes).toBe(1280 * 800 * 4);
    expect(mid.sceneVramBytes).toBe(expectedSceneBytes);
    expect(mid.estimatedVramBytes).toBe(expectedSceneBytes + 1280 * 800 * 4);

    // 3. After transition completion (idle render)
    compositor.render({
      primarySceneId: 'obsidian-rift',
      primaryCamera: { x: 0, y: 0, zoom: 1 },
      timeSec: 2.0,
      reducedMotion: false,
      ambientDrift: false,
      particleDensity: 0,
      particleCap: 0
    });
    const afterIdle = compositor.status('balanced');
    expect(afterIdle.scratchTargetCount).toBe(0);
    expect(afterIdle.scratchVramBytes).toBe(0);
    expect(afterIdle.estimatedVramBytes).toBe(expectedSceneBytes);

    // 4. Transition cancellation (missing outgoing scene)
    compositor.render(transitionState);
    expect(compositor.status('balanced').scratchTargetCount).toBe(1);
    compositor.render({
      ...transitionState,
      transition: {
        ...transitionState.transition,
        outgoingSceneId: 'missing-scene'
      }
    });
    const afterCancel = compositor.status('balanced');
    expect(afterCancel.scratchTargetCount).toBe(0);
    expect(afterCancel.scratchVramBytes).toBe(0);

    // 5. Resize(640, 400) mid-transition immediately releases stale scratch, then next frame allocates 640x400
    compositor.render(transitionState);
    expect(compositor.status('balanced').scratchVramBytes).toBe(1280 * 800 * 4);

    compositor.resize(640, 400);
    const afterResize = compositor.status('balanced');
    expect(afterResize.scratchTargetCount).toBe(0);
    expect(afterResize.scratchVramBytes).toBe(0);
    expect(afterResize.estimatedVramBytes).toBe(expectedSceneBytes);

    compositor.render(transitionState);
    const afterResizedFrame = compositor.status('balanced');
    expect(afterResizedFrame.scratchTargetCount).toBe(1);
    expect(afterResizedFrame.scratchVramBytes).toBe(640 * 400 * 4);
    expect(afterResizedFrame.estimatedVramBytes).toBe(expectedSceneBytes + 640 * 400 * 4);

    // 6. Dispose while mid-transition releases scratch and zeroes backing canvas dimensions
    const liveScratchCanvas = createdScratchCanvases[createdScratchCanvases.length - 1]!;
    expect(liveScratchCanvas.width).toBe(640);
    compositor.dispose();
    const afterDispose = compositor.status('balanced');
    expect(afterDispose.scratchTargetCount).toBe(0);
    expect(afterDispose.scratchVramBytes).toBe(0);
    expect(liveScratchCanvas.width).toBe(0);
    expect(liveScratchCanvas.height).toBe(0);
  });

  it('degrades gracefully to direct per-layer draw when scratch getContext("2d") returns null', () => {
    const mainCalls: DrawCallRecord[] = [];
    const mainCtx = createMock2dContext(mainCalls);

    Object.defineProperty(globalThis, 'document', {
      value: {
        createElement: vi.fn((tag: string) =>
          tag === 'canvas'
            ? ({
                width: 0,
                height: 0,
                getContext: vi.fn(() => null)
              } as unknown as HTMLCanvasElement)
            : null
        )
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
    compositor.uploadScene('astral-chart', [makeLayer('out-bg', outBg, 1.0)]);
    compositor.uploadScene('obsidian-rift', [makeLayer('in-bg', inBg, 0.8)]);

    expect(() =>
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
      })
    ).not.toThrow();

    expect(mainCalls).toHaveLength(2);
    expect(mainCalls[0]?.bitmap).toBe(outBg);
    expect(mainCalls[1]?.bitmap).toBe(inBg);
    expect(mainCalls[1]?.globalAlpha).toBeCloseTo(0.4, 6);

    const st = compositor.status('balanced');
    expect(st.scratchTargetCount).toBe(0);
    expect(st.scratchVramBytes).toBe(0);
    expect(st.estimatedVramBytes).toBe(st.sceneVramBytes);

    compositor.dispose();
  });
});

interface MockWebGL2Harness {
  readonly canvas: HTMLCanvasElement;
  readonly gl: WebGL2RenderingContext;
  readonly deleteFramebuffer: ReturnType<typeof vi.fn>;
  readonly deleteTexture: ReturnType<typeof vi.fn>;
  readonly drawArrays: ReturnType<typeof vi.fn>;
  setFramebufferStatus(status: number): void;
  dispatchContextLost(): void;
}

function createMockWebGL2Harness(width = 1280, height = 800): MockWebGL2Harness {
  const FRAMEBUFFER_COMPLETE = 0x8cd5;
  const FRAMEBUFFER_INCOMPLETE_ATTACHMENT = 0x8cd6;
  let fbStatus = FRAMEBUFFER_COMPLETE;
  let nextId = 1;

  const deleteFramebuffer = vi.fn();
  const deleteTexture = vi.fn();
  const drawArrays = vi.fn();

  const gl = {
    VERTEX_SHADER: 0x8b31,
    FRAGMENT_SHADER: 0x8b30,
    COMPILE_STATUS: 0x8b81,
    LINK_STATUS: 0x8b82,
    ARRAY_BUFFER: 0x8892,
    STATIC_DRAW: 0x88e4,
    FLOAT: 0x1406,
    TEXTURE_2D: 0x0de1,
    TEXTURE_MIN_FILTER: 0x2801,
    TEXTURE_MAG_FILTER: 0x2800,
    TEXTURE_WRAP_S: 0x2802,
    TEXTURE_WRAP_T: 0x2803,
    LINEAR: 0x2601,
    CLAMP_TO_EDGE: 0x812f,
    RGBA: 0x1908,
    UNSIGNED_BYTE: 0x1401,
    TEXTURE0: 0x84c0,
    FRAMEBUFFER: 0x8d40,
    COLOR_ATTACHMENT0: 0x8ce0,
    FRAMEBUFFER_COMPLETE,
    FRAMEBUFFER_INCOMPLETE_ATTACHMENT,
    COLOR_BUFFER_BIT: 0x4000,
    BLEND: 0x0be2,
    ONE: 1,
    SRC_ALPHA: 0x0302,
    ONE_MINUS_SRC_ALPHA: 0x0303,
    ONE_MINUS_SRC_COLOR: 0x0301,
    TRIANGLE_STRIP: 0x0005,
    POINTS: 0x0000,
    createShader: vi.fn(() => ({ id: nextId++ })),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    getShaderInfoLog: vi.fn(() => ''),
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => ({ id: nextId++ })),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    getProgramInfoLog: vi.fn(() => ''),
    deleteProgram: vi.fn(),
    createVertexArray: vi.fn(() => ({ id: nextId++ })),
    deleteVertexArray: vi.fn(),
    bindVertexArray: vi.fn(),
    createBuffer: vi.fn(() => ({ id: nextId++ })),
    deleteBuffer: vi.fn(),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    getUniformLocation: vi.fn(() => ({ id: nextId++ })),
    viewport: vi.fn(),
    clearColor: vi.fn(),
    clear: vi.fn(),
    enable: vi.fn(),
    blendFunc: vi.fn(),
    colorMask: vi.fn(),
    useProgram: vi.fn(),
    uniform1f: vi.fn(),
    uniform1i: vi.fn(),
    uniform2f: vi.fn(),
    uniform4f: vi.fn(),
    activeTexture: vi.fn(),
    createTexture: vi.fn(() => ({ id: nextId++ })),
    bindTexture: vi.fn(),
    texParameteri: vi.fn(),
    texImage2D: vi.fn(),
    deleteTexture,
    createFramebuffer: vi.fn(() => ({ id: nextId++ })),
    bindFramebuffer: vi.fn(),
    framebufferTexture2D: vi.fn(),
    checkFramebufferStatus: vi.fn(() => fbStatus),
    deleteFramebuffer,
    drawArrays
  } as unknown as WebGL2RenderingContext;

  const listeners = new Map<string, Set<(event: Event) => void>>();
  const canvas = {
    width,
    height,
    getContext: vi.fn((kind: string) => (kind === 'webgl2' ? gl : null)),
    addEventListener: vi.fn((type: string, fn: (event: Event) => void) => {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    }),
    removeEventListener: vi.fn((type: string, fn: (event: Event) => void) => {
      listeners.get(type)?.delete(fn);
    })
  } as unknown as HTMLCanvasElement;

  return {
    canvas,
    gl,
    deleteFramebuffer,
    deleteTexture,
    drawArrays,
    setFramebufferStatus(status: number) {
      fbStatus = status;
    },
    dispatchContextLost() {
      const event = { preventDefault: vi.fn() } as unknown as Event;
      for (const fn of listeners.get('webglcontextlost') ?? []) {
        fn(event);
      }
    }
  };
}

describe('WebGL2Compositor scratch-target lifecycle, context loss & FBO fallback', () => {
  it('tracks scratchTargetCount and scratchVramBytes across transition, idle, cancellation, resize, context loss, and dispose', () => {
    const harness = createMockWebGL2Harness(1280, 800);
    const compositor = new WebGL2Compositor(harness.canvas);
    const layerBytes = 1280 * 720 * 4;

    compositor.uploadScene('astral-chart', [makeLayer('out-bg', makeBitmap('out-bg'), 1.0)]);
    compositor.uploadScene('obsidian-rift', [
      makeLayer('in-bg', makeBitmap('in-bg'), 1.0),
      makeLayer('in-hero', makeBitmap('in-hero'), 0.9)
    ]);
    const expectedSceneBytes = layerBytes * 3;

    const transitionState = {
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
        direction: 'in' as const,
        anchor: { x: 0.5, y: 0.5 }
      }
    };

    // At rest
    const rest = compositor.status('balanced');
    expect(rest.scratchTargetCount).toBe(0);
    expect(rest.scratchVramBytes).toBe(0);
    expect(rest.sceneVramBytes).toBe(expectedSceneBytes);
    expect(rest.estimatedVramBytes).toBe(expectedSceneBytes);

    // Mid-transition
    compositor.render(transitionState);
    const mid = compositor.status('balanced');
    expect(mid.scratchTargetCount).toBe(1);
    expect(mid.scratchVramBytes).toBe(1280 * 800 * 4);
    expect(mid.sceneVramBytes).toBe(expectedSceneBytes);
    expect(mid.estimatedVramBytes).toBe(expectedSceneBytes + 1280 * 800 * 4);

    // Idle completion
    compositor.render({
      primarySceneId: 'obsidian-rift',
      primaryCamera: { x: 0, y: 0, zoom: 1 },
      timeSec: 2.0,
      reducedMotion: false,
      ambientDrift: false,
      particleDensity: 0,
      particleCap: 0
    });
    expect(compositor.status('balanced').scratchTargetCount).toBe(0);
    expect(compositor.status('balanced').scratchVramBytes).toBe(0);

    // Cancellation (missing outgoing scene)
    compositor.render(transitionState);
    expect(compositor.status('balanced').scratchTargetCount).toBe(1);
    compositor.render({
      ...transitionState,
      transition: { ...transitionState.transition, outgoingSceneId: 'missing-scene' }
    });
    expect(compositor.status('balanced').scratchTargetCount).toBe(0);
    expect(compositor.status('balanced').scratchVramBytes).toBe(0);

    // Resize mid-transition releases stale scratch and reallocates on next frame
    compositor.render(transitionState);
    expect(compositor.status('balanced').scratchVramBytes).toBe(1280 * 800 * 4);
    compositor.resize(640, 400);
    expect(compositor.status('balanced').scratchTargetCount).toBe(0);
    expect(compositor.status('balanced').scratchVramBytes).toBe(0);
    compositor.render(transitionState);
    expect(compositor.status('balanced').scratchTargetCount).toBe(1);
    expect(compositor.status('balanced').scratchVramBytes).toBe(640 * 400 * 4);

    // Context loss clears scratch cleanly
    harness.dispatchContextLost();
    const lost = compositor.status('balanced');
    expect(lost.contextLost).toBe(true);
    expect(lost.scratchTargetCount).toBe(0);
    expect(lost.scratchVramBytes).toBe(0);
    expect(lost.estimatedVramBytes).toBe(0);

    // Fresh compositor: dispose mid-transition releases scratch cleanly
    const harness2 = createMockWebGL2Harness(800, 600);
    const compositor2 = new WebGL2Compositor(harness2.canvas);
    compositor2.uploadScene('astral-chart', [makeLayer('out-bg', makeBitmap('out-bg2'), 1.0)]);
    compositor2.uploadScene('obsidian-rift', [makeLayer('in-bg', makeBitmap('in-bg2'), 1.0)]);
    compositor2.render(transitionState);
    expect(compositor2.status('balanced').scratchTargetCount).toBe(1);
    expect(compositor2.status('balanced').scratchVramBytes).toBe(800 * 600 * 4);
    compositor2.dispose();
    expect(compositor2.status('balanced').scratchTargetCount).toBe(0);
    expect(compositor2.status('balanced').scratchVramBytes).toBe(0);
    expect(harness2.deleteFramebuffer).toHaveBeenCalledTimes(1);

    compositor.dispose();
  });

  it('degrades gracefully when checkFramebufferStatus returns FRAMEBUFFER_INCOMPLETE_ATTACHMENT', () => {
    const harness = createMockWebGL2Harness(1280, 800);
    harness.setFramebufferStatus(harness.gl.FRAMEBUFFER_INCOMPLETE_ATTACHMENT);
    const compositor = new WebGL2Compositor(harness.canvas);

    compositor.uploadScene('astral-chart', [makeLayer('out-bg', makeBitmap('out-bg'), 1.0)]);
    compositor.uploadScene('obsidian-rift', [
      makeLayer('in-bg', makeBitmap('in-bg'), 1.0),
      makeLayer('in-hero', makeBitmap('in-hero'), 0.9)
    ]);

    expect(() =>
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
      })
    ).not.toThrow();

    expect(harness.deleteFramebuffer).toHaveBeenCalledTimes(1);
    expect(harness.deleteTexture).toHaveBeenCalledTimes(1);
    // Outgoing (1 layer) + incoming drawn directly (2 layers) = 3 draws, no FBO blit
    expect(harness.drawArrays).toHaveBeenCalledTimes(3);

    const st = compositor.status('balanced');
    expect(st.scratchTargetCount).toBe(0);
    expect(st.scratchVramBytes).toBe(0);
    expect(st.estimatedVramBytes).toBe(st.sceneVramBytes);

    compositor.dispose();
  });
});

describe('Peak transition VRAM budget across all 10 launch scenes & all 3 tiers', () => {
  it('stays within maxPeakTransitionVramBytes for worst-case distinct scene pair + max RGBA8 scratch target on economy, balanced, and high', () => {
    const manifestPath = path.resolve(process.cwd(), 'public/assets/manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as AssetManifest;
    const byAssetId = new Map(manifest.assets.map((entry) => [entry.assetId, entry]));
    const graph = getValidatedLaunchUniverseGraph();
    expect(graph.nodes).toHaveLength(10);

    for (const tier of QUALITY_TIER_ORDER) {
      const budget = QUALITY_TIER_BUDGETS[tier];
      const maxScratchBytes = budget.maxBackingWidth * budget.maxBackingHeight * 4;

      const sceneVram = new Map<string, number>();
      for (const node of graph.nodes) {
        let bytes = 0;
        for (const layer of node.layers) {
          const entry = byAssetId.get(layer.assetId);
          expect(entry, `missing manifest entry for ${layer.assetId}`).toBeDefined();
          bytes += entry!.variants[tier].decodedRgbaBytes;
        }
        sceneVram.set(node.id, bytes);
        expect(bytes, `${node.id} (${tier}) exceeds per-scene VRAM budget`).toBeLessThanOrEqual(
          budget.maxDecodedVramBytesPerScene
        );
      }

      const sorted = [...sceneVram.entries()].sort((a, b) => b[1] - a[1]);
      const worstPairBytes = sorted[0]![1] + sorted[1]![1];
      const worstTotalBytes = worstPairBytes + maxScratchBytes;
      expect(
        worstTotalBytes,
        `${tier} worst pair (${sorted[0]![0]} + ${sorted[1]![0]}) + scratch exceeds peak budget`
      ).toBeLessThanOrEqual(budget.maxPeakTransitionVramBytes);

      // Representative parent-child transitions
      const representativePairs: readonly (readonly [string, string])[] = [
        ['astral-chart', 'obsidian-rift'],
        ['obsidian-rift', 'eventide-maw']
      ];
      for (const [fromId, toId] of representativePairs) {
        const pairTotal = sceneVram.get(fromId)! + sceneVram.get(toId)! + maxScratchBytes;
        expect(
          pairTotal,
          `${tier} transition ${fromId} -> ${toId} + scratch exceeds peak budget`
        ).toBeLessThanOrEqual(budget.maxPeakTransitionVramBytes);
      }
    }
  });
});
