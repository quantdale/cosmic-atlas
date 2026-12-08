/**
 * Explicit resource ownership scopes for Cosmic Atlas 2.5D.
 *
 * Pure TypeScript, zero Three.js. Disposes tracked resources in reverse
 * registration order and aggregates disposer errors so teardown never aborts.
 */

export type ResourceKind25D = 'texture' | 'imageBitmap' | 'listener' | 'timer' | 'pendingFetch';

export interface ResourceScopeCounters25D {
  texture: number;
  imageBitmap: number;
  listener: number;
  timer: number;
  pendingFetch: number;
  estimatedGpuBytes: number;
}

export const RESOURCE_COUNTER_KEYS_25D: ReadonlyArray<keyof ResourceScopeCounters25D> = [
  'texture',
  'imageBitmap',
  'listener',
  'timer',
  'pendingFetch',
  'estimatedGpuBytes'
];

export function createEmptyCounters25D(): ResourceScopeCounters25D {
  return {
    texture: 0,
    imageBitmap: 0,
    listener: 0,
    timer: 0,
    pendingFetch: 0,
    estimatedGpuBytes: 0
  };
}

interface TrackedResource25D {
  readonly kind: ResourceKind25D;
  readonly handle: unknown;
  readonly disposer: (() => void) | null;
  readonly estimatedBytes: number;
}

export class ResourceScope25D {
  readonly name: string;

  private entries: TrackedResource25D[] = [];
  private readonly byHandle = new Map<unknown, TrackedResource25D>();
  private children: ResourceScope25D[] = [];
  private readonly parent: ResourceScope25D | null;
  private disposedState = false;

  constructor(name: string, parent: ResourceScope25D | null = null) {
    this.name = name;
    this.parent = parent;
  }

  get disposed(): boolean {
    return this.disposedState;
  }

  track(
    kind: ResourceKind25D,
    handle: unknown,
    disposer: (() => void) | null,
    estimatedBytes = 0
  ): void {
    if (this.disposedState) {
      throw new Error(`ResourceScope25D "${this.name}": cannot track ${kind} after disposal.`);
    }
    if (this.byHandle.has(handle)) {
      throw new Error(`ResourceScope25D "${this.name}": handle is already tracked (${kind}).`);
    }
    const entry: TrackedResource25D = {
      kind,
      handle,
      disposer,
      estimatedBytes: Math.max(0, estimatedBytes)
    };
    this.entries.push(entry);
    this.byHandle.set(handle, entry);
  }

  release(handle: unknown): void {
    const entry = this.byHandle.get(handle);
    if (!entry) return;
    this.byHandle.delete(handle);
    const index = this.entries.indexOf(entry);
    if (index !== -1) this.entries.splice(index, 1);
    entry.disposer?.();
  }

  disposeAll(): void {
    if (this.disposedState) return;
    this.disposedState = true;

    const errors: unknown[] = [];
    const ownEntries = this.entries;
    this.entries = [];
    for (let i = ownEntries.length - 1; i >= 0; i--) {
      const entry = ownEntries[i];
      if (!entry) continue;
      try {
        entry.disposer?.();
      } catch (err) {
        errors.push(err);
      }
    }
    ownEntries.length = 0;
    this.byHandle.clear();

    const children = this.children;
    this.children = [];
    for (let i = children.length - 1; i >= 0; i--) {
      const child = children[i];
      if (!child) continue;
      try {
        child.disposeAll();
      } catch (err) {
        errors.push(err);
      }
    }

    this.parent?.detachChild(this);

    if (errors.length > 0) {
      const messages = errors.map((e) => (e instanceof Error ? e.message : String(e)));
      throw new Error(
        `ResourceScope25D "${this.name}": ${errors.length} disposer(s) threw: ${messages.join('; ')}`
      );
    }
  }

  snapshot(): ResourceScopeCounters25D {
    const counters = createEmptyCounters25D();
    this.accumulateInto(counters);
    return counters;
  }

  createChild(name: string): ResourceScope25D {
    if (this.disposedState) {
      throw new Error(
        `ResourceScope25D "${this.name}": cannot create child "${name}" after disposal.`
      );
    }
    const child = new ResourceScope25D(name, this);
    this.children.push(child);
    return child;
  }

  private detachChild(child: ResourceScope25D): void {
    const idx = this.children.indexOf(child);
    if (idx !== -1) this.children.splice(idx, 1);
  }

  private accumulateInto(counters: ResourceScopeCounters25D): void {
    for (const entry of this.entries) {
      counters[entry.kind] += 1;
      counters.estimatedGpuBytes += entry.estimatedBytes;
    }
    for (const child of this.children) {
      child.accumulateInto(counters);
    }
  }
}
