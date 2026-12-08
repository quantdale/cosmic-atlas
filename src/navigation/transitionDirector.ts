/**
 * Perceptually seamless 2.5D Transition Director.
 *
 * Bridges independently loaded scenes with an eased anchor-directed zoom +
 * crossfade (500-700 ms default; 180 ms under Reduced Motion).
 */

import type { Camera25DPose, NormalizedPoint } from '../universe/schema.js';

export type TransitionDirection = 'in' | 'out' | 'lateral';

export interface ActiveTransition {
  readonly outgoingSceneId: string;
  readonly outgoingCamera: Camera25DPose;
  readonly incomingSceneId: string;
  readonly direction: TransitionDirection;
  readonly anchor: NormalizedPoint;
  readonly durationMs: number;
  elapsedMs: number;
}

export const DEFAULT_TRANSITION_MS = 600;
export const REDUCED_MOTION_TRANSITION_MS = 180;

/** Smooth ease-out-cubic matching Visual Bible motion curve. */
export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export class TransitionDirector25D {
  private active: ActiveTransition | null = null;

  get isTransitioning(): boolean {
    return this.active !== null;
  }

  get current(): ActiveTransition | null {
    return this.active;
  }

  start(params: {
    outgoingSceneId: string;
    outgoingCamera: Camera25DPose;
    incomingSceneId: string;
    direction: TransitionDirection;
    anchor: NormalizedPoint;
    reducedMotion: boolean;
  }): void {
    this.active = {
      outgoingSceneId: params.outgoingSceneId,
      outgoingCamera: params.outgoingCamera,
      incomingSceneId: params.incomingSceneId,
      direction: params.direction,
      anchor: params.anchor,
      durationMs: params.reducedMotion ? REDUCED_MOTION_TRANSITION_MS : DEFAULT_TRANSITION_MS,
      elapsedMs: 0
    };
  }

  /** Advance transition by `dtMs`. Returns `{ progress, completed, outgoingSceneId }`. */
  step(dtMs: number): {
    progress: number;
    completed: boolean;
    outgoingSceneId: string | null;
  } {
    if (!this.active) {
      return { progress: 1, completed: false, outgoingSceneId: null };
    }
    this.active.elapsedMs += Math.max(0, dtMs);
    const raw = Math.min(1, this.active.elapsedMs / Math.max(1, this.active.durationMs));
    const eased = easeOutCubic(raw);
    if (raw >= 1) {
      const finishedOutgoing = this.active.outgoingSceneId;
      this.active = null;
      return { progress: 1, completed: true, outgoingSceneId: finishedOutgoing };
    }
    return {
      progress: eased,
      completed: false,
      outgoingSceneId: this.active.outgoingSceneId
    };
  }

  cancel(): string | null {
    const out = this.active?.outgoingSceneId ?? null;
    this.active = null;
    return out;
  }
}
