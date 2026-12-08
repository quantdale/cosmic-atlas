/**
 * Cosmic Atlas 2.5D — Handcrafted Universe Graph & Scene Contracts.
 *
 * Pure TypeScript schema (zero DOM/WebGL dependencies). Governs the finite,
 * curated 3-scale cosmic destination graph (`overview` -> `region` -> `destination`).
 */

export type CosmicScale = 'overview' | 'region' | 'destination';
export type BlendMode = 'normal' | 'screen' | 'additive';
export type ShaderAccent = 'none' | 'radial-shimmer' | 'corona-pulse';
export type QualityTier = 'economy' | 'balanced' | 'high';
export type QualityMode = 'auto' | QualityTier;

export type SceneLayerRole =
  'far-sky' | 'deep-nebula' | 'mid-structure' | 'hero-primary' | 'hero-accent' | 'atmosphere-glow';

export interface NormalizedPoint {
  /** Horizontal anchor in normalized scene space [0.15, 0.85] (safe central zone). */
  readonly x: number;
  /** Vertical anchor in normalized scene space [0.15, 0.85] (safe central zone). */
  readonly y: number;
}

export interface SceneHotspot {
  readonly id: string;
  readonly targetNodeId: string;
  readonly label: string;
  readonly kind: 'child' | 'sibling';
  readonly anchor: NormalizedPoint;
  /** Normalized hit radius [0.04, 0.16]; runtime also enforces >= 44px touch floor. */
  readonly hitRadiusNorm: number;
  /** Matches the host layer parallax factor so hit targets stay pixel-aligned. */
  readonly parallaxFactor: number;
}

export interface SceneLayer {
  readonly id: string;
  readonly assetId: string;
  readonly role: SceneLayerRole;
  /** Depth parallax factor in [0, 0.95]. */
  readonly parallaxFactor: number;
  /** Overscan scale factor (>= 1.18 required for full-bleed layers). */
  readonly overscan: number;
  /** True when the layer spans the full viewport (edge-clamp checked). */
  readonly fullBleed?: boolean;
  readonly blendMode: BlendMode;
  readonly shaderAccent: ShaderAccent;
  readonly opacity: number;
  /** Optional subtle idle drift amplitude in normalized viewport units. */
  readonly idleAmplitude?: number;
  /** Idle oscillation period in seconds. */
  readonly idlePeriodSec?: number;
  readonly minQualityTier?: QualityTier;
}

export interface Camera25DPose {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export interface Camera25DBounds {
  readonly maxPanNorm: number;
  readonly minZoom: number;
  readonly maxZoom: number;
}

export interface UniverseNode {
  readonly id: string;
  readonly title: string;
  readonly scale: CosmicScale;
  readonly parentId: string | null;
  readonly childIds: readonly string[];
  readonly siblingIds: readonly string[];
  readonly accentColor: string;
  readonly shortCaption: string;
  readonly disclosureKind: 'imagined-cosmic-landmark';
  readonly realWorldInspiration: string;
  readonly layers: readonly SceneLayer[];
  readonly hotspots: readonly SceneHotspot[];
  readonly particleDensity: number;
  readonly defaultCamera: Camera25DPose;
  readonly cameraBounds: Camera25DBounds;
}

export interface UniverseGraph {
  readonly rootId: string;
  readonly nodes: readonly UniverseNode[];
}

export interface QualityTierBudget {
  readonly tier: QualityTier;
  readonly maxDpr: number;
  readonly maxBackingWidth: number;
  readonly maxBackingHeight: number;
  readonly targetFrameMs: number;
  readonly maxWireBytesPerScene: number;
  readonly maxDecodedVramBytesPerScene: number;
  readonly maxPeakTransitionVramBytes: number;
  readonly maxLayers: number;
  readonly maxParticles: number;
}

export const QUALITY_TIER_BUDGETS: Readonly<Record<QualityTier, QualityTierBudget>> = {
  economy: {
    tier: 'economy',
    maxDpr: 1.0,
    maxBackingWidth: 1280,
    maxBackingHeight: 720,
    targetFrameMs: 33.3,
    maxWireBytesPerScene: 450 * 1024,
    maxDecodedVramBytesPerScene: 14 * 1024 * 1024,
    maxPeakTransitionVramBytes: 28 * 1024 * 1024,
    maxLayers: 5,
    maxParticles: 40
  },
  balanced: {
    tier: 'balanced',
    maxDpr: 1.5,
    maxBackingWidth: 1920,
    maxBackingHeight: 1080,
    targetFrameMs: 16.7,
    maxWireBytesPerScene: 950 * 1024,
    maxDecodedVramBytesPerScene: 26 * 1024 * 1024,
    maxPeakTransitionVramBytes: 52 * 1024 * 1024,
    maxLayers: 7,
    maxParticles: 100
  },
  high: {
    tier: 'high',
    maxDpr: 2.0,
    maxBackingWidth: 2560,
    maxBackingHeight: 1440,
    targetFrameMs: 16.7,
    maxWireBytesPerScene: Math.round(1.8 * 1024 * 1024),
    maxDecodedVramBytesPerScene: 44 * 1024 * 1024,
    maxPeakTransitionVramBytes: 88 * 1024 * 1024,
    maxLayers: 8,
    maxParticles: 160
  }
};

export const QUALITY_TIER_ORDER: readonly QualityTier[] = ['economy', 'balanced', 'high'];

export function tierRank(tier: QualityTier): number {
  return QUALITY_TIER_ORDER.indexOf(tier);
}
