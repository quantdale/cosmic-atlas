/**
 * Scope registry plus bounded LRU cache for Cosmic Atlas 2.5D assets.
 */

import {
  RESOURCE_COUNTER_KEYS_25D,
  ResourceScope25D,
  createEmptyCounters25D,
  type ResourceScopeCounters25D
} from './resourceScope.js';

/** Default bounded shared cache budget: 64 MB decoded VRAM equivalent. */
const DEFAULT_CACHE_BUDGET_BYTES = 64 * 1024 * 1024;

export interface ResourceManagerTotals25D extends ResourceScopeCounters25D {
  scopeCount: number;
  cacheEntryCount: number;
  cacheEstimatedBytes: number;
  totalEstimatedBytes: number;
}

interface CacheRecord {
  readonly key: string;
  readonly entry: unknown;
  readonly bytes: number;
  readonly disposer: (() => void) | null;
}

export class ResourceManager25D {
  readonly budgetBytes: number;

  private scopes: ResourceScope25D[] = [];
  private readonly cache = new Map<string, CacheRecord>();
  private cacheBytes = 0;
  private disposedState = false;

  constructor(byteBudget: number = DEFAULT_CACHE_BUDGET_BYTES) {
    if (!(byteBudget > 0) || !Number.isFinite(byteBudget)) {
      throw new Error(`ResourceManager25D: byteBudget must be positive finite, got ${byteBudget}.`);
    }
    this.budgetBytes = byteBudget;
  }

  get disposed(): boolean {
    return this.disposedState;
  }

  createScope(name: string): ResourceScope25D {
    if (this.disposedState) {
      throw new Error('ResourceManager25D: cannot createScope after disposeAll().');
    }
    const scope = new ResourceScope25D(name);
    this.scopes.push(scope);
    return scope;
  }

  get<T = unknown>(key: string): T | undefined {
    if (this.disposedState) return undefined;
    const record = this.cache.get(key);
    if (!record) return undefined;
    // Refresh MRU order
    this.cache.delete(key);
    this.cache.set(key, record);
    return record.entry as T;
  }

  has(key: string): boolean {
    return !this.disposedState && this.cache.has(key);
  }

  put(key: string, entry: unknown, bytes: number, disposer: (() => void) | null): void {
    if (this.disposedState) {
      throw new Error(`ResourceManager25D: cannot put "${key}" after disposeAll().`);
    }
    const errors: unknown[] = [];
    const safeBytes = Math.max(0, Number.isFinite(bytes) ? bytes : 0);

    const existing = this.cache.get(key);
    if (existing) {
      this.cache.delete(key);
      this.cacheBytes -= existing.bytes;
      try {
        existing.disposer?.();
      } catch (err) {
        errors.push(err);
      }
    }

    this.cache.set(key, { key, entry, bytes: safeBytes, disposer });
    this.cacheBytes += safeBytes;

    // Evict LRU entries until within budget (always retain the single newest entry)
    for (const [candidateKey, candidate] of this.cache) {
      if (this.cacheBytes <= this.budgetBytes || this.cache.size <= 1) break;
      if (candidateKey === key) continue;
      this.cache.delete(candidateKey);
      this.cacheBytes -= candidate.bytes;
      try {
        candidate.disposer?.();
      } catch (err) {
        errors.push(err);
      }
    }

    if (errors.length > 0) {
      const msg = errors.map((e) => (e instanceof Error ? e.message : String(e))).join('; ');
      throw new Error(`ResourceManager25D: disposer error(s) during put("${key}"): ${msg}`);
    }
  }

  evict(key: string): boolean {
    const existing = this.cache.get(key);
    if (!existing) return false;
    this.cache.delete(key);
    this.cacheBytes -= existing.bytes;
    existing.disposer?.();
    return true;
  }

  clearCache(): void {
    const errors: unknown[] = [];
    const entries = [...this.cache.values()].reverse();
    this.cache.clear();
    this.cacheBytes = 0;
    for (const record of entries) {
      try {
        record.disposer?.();
      } catch (err) {
        errors.push(err);
      }
    }
    if (errors.length > 0) {
      const msg = errors.map((e) => (e instanceof Error ? e.message : String(e))).join('; ');
      throw new Error(`ResourceManager25D: disposer error(s) during clearCache(): ${msg}`);
    }
  }

  totals(): ResourceManagerTotals25D {
    this.scopes = this.scopes.filter((s) => !s.disposed);
    const agg = createEmptyCounters25D();
    for (const scope of this.scopes) {
      const snap = scope.snapshot();
      for (const key of RESOURCE_COUNTER_KEYS_25D) {
        agg[key] += snap[key];
      }
    }
    return {
      ...agg,
      scopeCount: this.scopes.length,
      cacheEntryCount: this.cache.size,
      cacheEstimatedBytes: this.cacheBytes,
      totalEstimatedBytes: agg.estimatedGpuBytes + this.cacheBytes
    };
  }

  disposeAll(): void {
    if (this.disposedState) return;
    this.disposedState = true;
    const errors: unknown[] = [];

    const scopes = this.scopes;
    this.scopes = [];
    for (let i = scopes.length - 1; i >= 0; i--) {
      try {
        scopes[i]?.disposeAll();
      } catch (err) {
        errors.push(err);
      }
    }
    try {
      this.clearCache();
    } catch (err) {
      errors.push(err);
    }

    if (errors.length > 0) {
      const msg = errors.map((e) => (e instanceof Error ? e.message : String(e))).join('; ');
      throw new Error(`ResourceManager25D: error(s) during disposeAll(): ${msg}`);
    }
  }
}
