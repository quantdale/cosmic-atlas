/**
 * Cosmic Atlas 2.5D AssetManager.
 *
 * - Loads and validates `public/assets/manifest.json` (path-traversal safe)
 * - Resolves tier-specific WebP variants (`economy` / `balanced` / `high`)
 * - Streams bytes via `readBodyWithProgress` with `AbortController` cancellation
 * - Decodes off-main-thread via `createImageBitmap`
 * - Enforces bounded LRU caching and deterministic `ImageBitmap.close()` disposal
 */

import type { QualityTier } from '../universe/schema.js';
import { isSafeRelativeAssetPath } from '../universe/validate.js';
import {
  validateAssetManifest,
  type AssetManifest,
  type AssetManifestEntry
} from '../scenes/manifest.js';
import { readBodyWithProgress } from './assetTransfer.js';
import { ResourceManager25D } from './resourceManager.js';

export interface DecodedAsset {
  readonly assetId: string;
  readonly tier: QualityTier;
  readonly bitmap: ImageBitmap;
  readonly width: number;
  readonly height: number;
  readonly wireBytes: number;
  readonly decodedRgbaBytes: number;
  readonly hasAlpha: boolean;
}

export interface LoadAssetOptions {
  readonly signal?: AbortSignal;
  readonly onProgress?: (receivedBytes: number, totalBytes: number | null) => void;
}

export interface AssetManagerDeps {
  readonly baseUrl?: string;
  readonly fetchFn?: typeof fetch;
  readonly decodeBitmap?: (blob: Blob) => Promise<ImageBitmap>;
  readonly resources?: ResourceManager25D;
}

function normalizeBaseUrl(baseUrl: string): string {
  if (!baseUrl) return '/';
  return baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
}

export class AssetManager {
  private readonly baseUrl: string;
  private readonly fetchFn: typeof fetch;
  private readonly decodeBitmap: (blob: Blob) => Promise<ImageBitmap>;
  readonly resources: ResourceManager25D;

  private readonly entriesById = new Map<string, AssetManifestEntry>();
  private manifestLoaded = false;

  constructor(deps: AssetManagerDeps = {}) {
    this.baseUrl = normalizeBaseUrl(deps.baseUrl ?? '/');
    this.fetchFn = deps.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
    this.decodeBitmap = deps.decodeBitmap ?? ((blob) => globalThis.createImageBitmap(blob));
    this.resources = deps.resources ?? new ResourceManager25D();
  }

  /** Register an already-parsed manifest (used in tests or after fetch). */
  setManifest(manifest: AssetManifest): void {
    const check = validateAssetManifest(manifest);
    if (!check.ok) {
      const msg = check.errors.map((e) => `[${e.assetId}] ${e.message}`).join('; ');
      throw new Error(`AssetManager: invalid asset manifest: ${msg}`);
    }
    this.entriesById.clear();
    for (const entry of manifest.assets) {
      this.entriesById.set(entry.assetId, entry);
    }
    this.manifestLoaded = true;
  }

  async loadManifest(
    relativePath = 'assets/manifest.json',
    signal?: AbortSignal
  ): Promise<AssetManifest> {
    if (!isSafeRelativeAssetPath(relativePath, 'assets/')) {
      throw new Error(`AssetManager: unsafe manifest path "${relativePath}".`);
    }
    const url = `${this.baseUrl}${relativePath}`;
    const response = await this.fetchFn(url, signal ? { signal } : undefined);
    if (!response.ok) {
      throw new Error(`AssetManager: failed to load manifest (${response.status} ${url}).`);
    }
    const parsed = (await response.json()) as AssetManifest;
    this.setManifest(parsed);
    return parsed;
  }

  get hasManifest(): boolean {
    return this.manifestLoaded;
  }

  getEntry(assetId: string): AssetManifestEntry | undefined {
    return this.entriesById.get(assetId);
  }

  knownAssetIds(): ReadonlySet<string> {
    return new Set(this.entriesById.keys());
  }

  /**
   * Fetch and decode a single asset variant into a fresh `ImageBitmap`.
   * The caller owns closing the returned `ImageBitmap` (or storing it in a `ResourceScope25D`).
   * Encoded `Blob`s are cached in the bounded LRU cache so re-uploads after context loss
   * or tier switches avoid redundant network fetches.
   */
  async loadAssetBitmap(
    assetId: string,
    tier: QualityTier,
    options: LoadAssetOptions = {}
  ): Promise<DecodedAsset> {
    const entry = this.entriesById.get(assetId);
    if (!entry) {
      throw new Error(`AssetManager: unknown assetId "${assetId}".`);
    }
    const variant = entry.variants[tier];
    if (!isSafeRelativeAssetPath(variant.path, 'assets/scenes/')) {
      throw new Error(`AssetManager: unsafe variant path "${variant.path}" for "${assetId}".`);
    }

    if (options.signal?.aborted) {
      throw new DOMException('Asset load aborted', 'AbortError');
    }

    const cacheKey = `blob:${assetId}:${tier}`;
    let blob = this.resources.get<Blob>(cacheKey);

    if (!blob) {
      const url = `${this.baseUrl}${variant.path}`;
      const response = await this.fetchFn(url, options.signal ? { signal: options.signal } : {});
      if (!response.ok) {
        throw new Error(`AssetManager: HTTP ${response.status} loading "${assetId}" (${url}).`);
      }
      const buffer = await readBodyWithProgress(
        response,
        options.onProgress ?? null,
        variant.wireBytes
      );
      if (options.signal?.aborted) {
        throw new DOMException('Asset load aborted', 'AbortError');
      }
      blob = new Blob([buffer], { type: 'image/webp' });
      this.resources.put(cacheKey, blob, buffer.byteLength, null);
    } else {
      options.onProgress?.(variant.wireBytes, variant.wireBytes);
    }

    const bitmap = await this.decodeBitmap(blob);
    if (options.signal?.aborted) {
      bitmap.close();
      throw new DOMException('Asset load aborted after decode', 'AbortError');
    }

    return {
      assetId,
      tier,
      bitmap,
      width: variant.width,
      height: variant.height,
      wireBytes: variant.wireBytes,
      decodedRgbaBytes: variant.decodedRgbaBytes,
      hasAlpha: entry.hasAlpha
    };
  }

  dispose(): void {
    this.resources.disposeAll();
    this.entriesById.clear();
    this.manifestLoaded = false;
  }
}
