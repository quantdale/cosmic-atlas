/**
 * Dev / E2E-only synthetic scene harness and multilayer crossfade pixel probe.
 *
 * Dynamically imported ONLY when `import.meta.env.DEV || __ATLAS_TEST_HOOKS_OPT_IN__`
 * so Vite/Rollup dead-code-eliminates this entire module from production builds
 * (`npm run build`), verified by `scripts/check-no-test-hook.mjs`.
 */

import { AssetManager, type DecodedAsset } from '../assets/assetManager.js';
import type { QualityTier, UniverseGraph } from '../universe/schema.js';
import { createLayerCompositor } from './compositorFactory.js';
import type { CompositorLayerInput } from './types.js';

export function createSyntheticTestGraph(): UniverseGraph {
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

export class SyntheticAssetManager extends AssetManager {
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

export interface CrossfadeProbeSample {
  readonly topLeft: readonly [number, number, number];
  readonly bottomLeft: readonly [number, number, number];
  readonly topRight: readonly [number, number, number];
  readonly bottomRight: readonly [number, number, number];
}

export interface CrossfadeProbeResourceStatus {
  readonly uploadedTextureCount: number;
  readonly scratchTargetCount: number;
  readonly sceneVramBytes: number;
  readonly scratchVramBytes: number;
  readonly estimatedVramBytes: number;
}

export interface CrossfadeProbeResult {
  readonly backend: 'webgl2' | 'canvas2d';
  readonly at0: CrossfadeProbeSample;
  readonly at1: CrossfadeProbeSample;
  readonly atHalf: CrossfadeProbeSample;
  readonly duringTransition: CrossfadeProbeResourceStatus;
  readonly idle: CrossfadeProbeResourceStatus;
}

async function makePatternBitmap(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void
): Promise<ImageBitmap> {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  draw(ctx, size);
  return createImageBitmap(c);
}

function makeProbeLayer(
  id: string,
  bitmap: ImageBitmap,
  size: number,
  blendMode: 'normal' | 'screen' | 'additive',
  opacity: number
): CompositorLayerInput {
  return {
    id,
    assetId: id,
    bitmap,
    width: size,
    height: size,
    decodedRgbaBytes: size * size * 4,
    parallaxFactor: 0,
    overscan: 1,
    blendMode,
    shaderAccent: 'none',
    opacity,
    idleAmplitude: 0,
    idlePeriodSec: 12
  };
}

/**
 * Renders two synthetic 4-layer scenes (`normal` backdrop + asymmetric top/bottom
 * opaque `normal` hero + right-half `screen` + right-half `additive`) on either
 * WebGL2 or Canvas 2D and reads back pixels at t=0, t=1, and t=0.5.
 */
export async function runCrossfadePixelProbe(
  requestedBackend: 'webgl2' | 'canvas2d'
): Promise<CrossfadeProbeResult> {
  const size = 128;
  const testCanvas = document.createElement('canvas');
  testCanvas.width = size;
  testCanvas.height = size;

  const { compositor, backend } = createLayerCompositor(testCanvas, requestedBackend);
  compositor.resize(size, size);

  const sceneALayers: CompositorLayerInput[] = [
    makeProbeLayer(
      'a-bg',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(20, 40, 120)';
        ctx.fillRect(0, 0, s, s);
      }),
      size,
      'normal',
      1
    ),
    makeProbeLayer(
      'a-hero',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(220, 40, 30)';
        ctx.fillRect(0, 0, s, s / 2);
        ctx.fillStyle = 'rgb(16, 130, 110)';
        ctx.fillRect(0, s / 2, s, s / 2);
      }),
      size,
      'normal',
      1
    ),
    makeProbeLayer(
      'a-screen',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(80, 100, 140)';
        ctx.fillRect(s / 2, 0, s / 2, s);
      }),
      size,
      'screen',
      0.6
    ),
    makeProbeLayer(
      'a-add',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(40, 60, 20)';
        ctx.fillRect(s / 2, 0, s / 2, s);
      }),
      size,
      'additive',
      0.5
    )
  ];

  const sceneBLayers: CompositorLayerInput[] = [
    makeProbeLayer(
      'b-bg',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(20, 210, 40)';
        ctx.fillRect(0, 0, s, s);
      }),
      size,
      'normal',
      1
    ),
    makeProbeLayer(
      'b-hero',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(240, 180, 30)';
        ctx.fillRect(0, 0, s, s / 2);
        ctx.fillStyle = 'rgb(130, 50, 210)';
        ctx.fillRect(0, s / 2, s, s / 2);
      }),
      size,
      'normal',
      1
    ),
    makeProbeLayer(
      'b-screen',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(60, 120, 180)';
        ctx.fillRect(s / 2, 0, s / 2, s);
      }),
      size,
      'screen',
      0.6
    ),
    makeProbeLayer(
      'b-add',
      await makePatternBitmap(size, (ctx, s) => {
        ctx.fillStyle = 'rgb(50, 30, 70)';
        ctx.fillRect(s / 2, 0, s / 2, s);
      }),
      size,
      'additive',
      0.5
    )
  ];

  compositor.uploadScene('scene-a', sceneALayers);
  compositor.uploadScene('scene-b', sceneBLayers);

  const readRgb = (x: number, y: number): readonly [number, number, number] => {
    if (backend === 'webgl2') {
      const gl = testCanvas.getContext('webgl2')!;
      const px = new Uint8Array(4);
      gl.readPixels(x, size - 1 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return [px[0]!, px[1]!, px[2]!];
    }
    const ctx = testCanvas.getContext('2d')!;
    const px = ctx.getImageData(x, y, 1, 1).data;
    return [px[0]!, px[1]!, px[2]!];
  };

  const sampleAll = (): CrossfadeProbeSample => ({
    topLeft: readRgb(32, 32),
    bottomLeft: readRgb(32, 96),
    topRight: readRgb(96, 32),
    bottomRight: readRgb(96, 96)
  });

  const baseState = {
    primaryCamera: { x: 0, y: 0, zoom: 1 },
    particleDensity: 0,
    particleCap: 0,
    timeSec: 0,
    reducedMotion: true,
    ambientDrift: false
  };

  compositor.render({ ...baseState, primarySceneId: 'scene-a' });
  const at0 = sampleAll();

  compositor.render({ ...baseState, primarySceneId: 'scene-b' });
  const at1 = sampleAll();

  compositor.render({
    ...baseState,
    primarySceneId: 'scene-b',
    transition: {
      outgoingSceneId: 'scene-a',
      outgoingCamera: { x: 0, y: 0, zoom: 1 },
      progress: 0.5,
      direction: 'in',
      anchor: { x: 0.5, y: 0.5 }
    }
  });
  const atHalf = sampleAll();
  const midStatus = compositor.status('balanced');
  const duringTransition: CrossfadeProbeResourceStatus = {
    uploadedTextureCount: midStatus.uploadedTextureCount,
    scratchTargetCount: midStatus.scratchTargetCount,
    sceneVramBytes: midStatus.sceneVramBytes,
    scratchVramBytes: midStatus.scratchVramBytes,
    estimatedVramBytes: midStatus.estimatedVramBytes
  };

  // Return to idle and unload outgoing scene so only scene-b remains
  compositor.render({ ...baseState, primarySceneId: 'scene-b' });
  compositor.unloadScene('scene-a');
  const idleStatus = compositor.status('balanced');
  const idle: CrossfadeProbeResourceStatus = {
    uploadedTextureCount: idleStatus.uploadedTextureCount,
    scratchTargetCount: idleStatus.scratchTargetCount,
    sceneVramBytes: idleStatus.sceneVramBytes,
    scratchVramBytes: idleStatus.scratchVramBytes,
    estimatedVramBytes: idleStatus.estimatedVramBytes
  };

  compositor.dispose();
  return { backend, at0, at1, atHalf, duringTransition, idle };
}
