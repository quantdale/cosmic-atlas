/**
 * Adaptive Quality & Motion Controller (`QualityController`).
 *
 * - 3 explicit quality tiers (`economy`, `balanced`, `high`) + `auto` mode
 * - Observed rolling frame-cadence percentiles with 4 s downgrade hysteresis
 *   and 8 s upgrade cooldown so quality never oscillates or thrash-reloads
 * - Manual tier override always wins and survives transitions
 * - Reduced Motion is completely independent of graphics quality
 * - Hidden tabs pause rendering and frame sampling so background throttling
 *   never triggers false downgrades
 */

import {
  QUALITY_TIER_BUDGETS,
  QUALITY_TIER_ORDER,
  type QualityMode,
  type QualityTier,
  type QualityTierBudget
} from '../universe/schema.js';

export interface QualityControllerOptions {
  readonly initialMode?: QualityMode;
  readonly initialTier?: QualityTier;
  readonly reducedMotion?: boolean;
  readonly ambientDrift?: boolean;
  readonly downgradeHysteresisMs?: number;
  readonly upgradeCooldownMs?: number;
}

export interface QualitySnapshot {
  readonly mode: QualityMode;
  readonly activeTier: QualityTier;
  readonly budget: QualityTierBudget;
  readonly reducedMotion: boolean;
  readonly ambientDrift: boolean;
  readonly hidden: boolean;
  readonly frameP95Ms: number;
}

const DEFAULT_DOWNGRADE_MS = 4_000;
const DEFAULT_UPGRADE_MS = 8_000;
const SAMPLE_WINDOW = 60;
const MAX_SANE_FRAME_MS = 250;

export class QualityController {
  private mode: QualityMode;
  private activeTier: QualityTier;
  private reducedMotion: boolean;
  private ambientDrift: boolean;
  private hidden = false;

  private readonly downgradeHysteresisMs: number;
  private readonly upgradeCooldownMs: number;
  private readonly samples: number[] = [];
  private slowAccumMs = 0;
  private fastAccumMs = 0;
  private lastP95Ms = 0;
  private readonly listeners = new Set<(snap: QualitySnapshot) => void>();

  constructor(options: QualityControllerOptions = {}) {
    this.mode = options.initialMode ?? 'auto';
    this.activeTier = this.mode === 'auto' ? (options.initialTier ?? 'balanced') : this.mode;
    this.reducedMotion = options.reducedMotion ?? false;
    this.ambientDrift = options.ambientDrift ?? true;
    this.downgradeHysteresisMs = options.downgradeHysteresisMs ?? DEFAULT_DOWNGRADE_MS;
    this.upgradeCooldownMs = options.upgradeCooldownMs ?? DEFAULT_UPGRADE_MS;
  }

  get snapshot(): QualitySnapshot {
    return {
      mode: this.mode,
      activeTier: this.activeTier,
      budget: QUALITY_TIER_BUDGETS[this.activeTier],
      reducedMotion: this.reducedMotion,
      ambientDrift: this.ambientDrift,
      hidden: this.hidden,
      frameP95Ms: this.lastP95Ms
    };
  }

  subscribe(listener: (snap: QualitySnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const snap = this.snapshot;
    for (const fn of this.listeners) fn(snap);
  }

  setMode(mode: QualityMode): void {
    if (this.mode === mode && (mode === 'auto' || this.activeTier === mode)) return;
    this.mode = mode;
    if (mode !== 'auto') {
      this.activeTier = mode;
    }
    this.slowAccumMs = 0;
    this.fastAccumMs = 0;
    this.emit();
  }

  setReducedMotion(enabled: boolean): void {
    if (this.reducedMotion === enabled) return;
    this.reducedMotion = enabled;
    this.emit();
  }

  setAmbientDrift(enabled: boolean): void {
    if (this.ambientDrift === enabled) return;
    this.ambientDrift = enabled;
    this.emit();
  }

  setHidden(hidden: boolean): void {
    if (this.hidden === hidden) return;
    this.hidden = hidden;
    // Reset accumulators on visibility change so background pauses never poison adaptation
    this.slowAccumMs = 0;
    this.fastAccumMs = 0;
    this.emit();
  }

  /** True when the animation loop should keep ticking automatically. */
  shouldTickContinuously(cameraSettled: boolean, transitioning: boolean): boolean {
    if (this.hidden) return false;
    if (transitioning || !cameraSettled) return true;
    if (this.reducedMotion || !this.ambientDrift) return false;
    return true;
  }

  /**
   * Record one observed frame interval (in ms). Ignored while hidden or
   * when an interval exceeds MAX_SANE_FRAME_MS (idle/resume gap).
   * Returns true if `activeTier` changed.
   */
  recordFrameInterval(deltaMs: number): boolean {
    if (this.hidden || !Number.isFinite(deltaMs) || deltaMs <= 0 || deltaMs > MAX_SANE_FRAME_MS) {
      return false;
    }
    this.samples.push(deltaMs);
    if (this.samples.length > SAMPLE_WINDOW) this.samples.shift();

    const sorted = [...this.samples].sort((a, b) => a - b);
    const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
    this.lastP95Ms = sorted[p95Idx] ?? deltaMs;

    if (this.mode !== 'auto') return false;

    const currentBudget = QUALITY_TIER_BUDGETS[this.activeTier];
    const downgradeThreshold = currentBudget.targetFrameMs * 1.25;
    const upgradeThreshold = 13.5;

    if (this.lastP95Ms > downgradeThreshold) {
      this.slowAccumMs += deltaMs;
      this.fastAccumMs = 0;
      if (this.slowAccumMs >= this.downgradeHysteresisMs) {
        const idx = QUALITY_TIER_ORDER.indexOf(this.activeTier);
        if (idx > 0) {
          this.activeTier = QUALITY_TIER_ORDER[idx - 1]!;
          this.slowAccumMs = 0;
          this.samples.length = 0;
          this.emit();
          return true;
        }
        this.slowAccumMs = 0;
      }
    } else if (this.lastP95Ms < upgradeThreshold) {
      this.fastAccumMs += deltaMs;
      this.slowAccumMs = 0;
      if (this.fastAccumMs >= this.upgradeCooldownMs) {
        const idx = QUALITY_TIER_ORDER.indexOf(this.activeTier);
        if (idx < QUALITY_TIER_ORDER.length - 1) {
          this.activeTier = QUALITY_TIER_ORDER[idx + 1]!;
          this.fastAccumMs = 0;
          this.samples.length = 0;
          this.emit();
          return true;
        }
        this.fastAccumMs = 0;
      }
    } else {
      this.slowAccumMs = Math.max(0, this.slowAccumMs - deltaMs * 0.5);
      this.fastAccumMs = Math.max(0, this.fastAccumMs - deltaMs * 0.5);
    }

    return false;
  }
}
