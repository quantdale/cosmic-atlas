/**
 * 2.5D Asset Manifest Schema & Budget Validator (`public/assets/manifest.json`).
 */

import { QUALITY_TIER_BUDGETS, QUALITY_TIER_ORDER, type QualityTier } from '../universe/schema.js';
import { isSafeRelativeAssetPath } from '../universe/validate.js';

export type AssetAcceptanceStatus = 'pending-visual-qa' | 'accepted' | 'rejected';

export interface AssetVariantRecord {
  readonly path: string;
  readonly width: number;
  readonly height: number;
  readonly quality: number;
  readonly wireBytes: number;
  readonly decodedRgbaBytes: number;
  readonly sha256: string;
}

export interface AssetMasterRecord {
  readonly path: string;
  readonly width: number;
  readonly height: number;
  readonly bytes: number;
  readonly sha256: string;
}

export interface AssetSourceRecord {
  readonly provider: string;
  readonly model: string;
  readonly promptRef: string;
  readonly promptVersion: number;
  readonly license: string;
  readonly rightsNote: string;
}

export interface AssetManifestEntry {
  readonly assetId: string;
  readonly sceneId: string;
  readonly role: string;
  readonly layerIndex: number;
  readonly source: AssetSourceRecord;
  readonly master: AssetMasterRecord;
  readonly hasAlpha: boolean;
  readonly alphaMode: 'opaque' | 'straight-feathered' | 'dark-matting' | 'screen-additive';
  readonly colorSpace: 'srgb';
  readonly loadPriority: 'critical' | 'normal';
  readonly acceptanceStatus: AssetAcceptanceStatus;
  readonly variants: Readonly<Record<QualityTier, AssetVariantRecord>>;
}

export interface AssetManifest {
  readonly schemaVersion: 1;
  readonly generatedAt: string;
  readonly processor: {
    readonly script: string;
    readonly pythonVersion: string;
    readonly pillowVersion: string;
    readonly command: string;
  };
  readonly assets: readonly AssetManifestEntry[];
}

export interface ManifestValidationError {
  readonly assetId: string;
  readonly message: string;
}

export interface ManifestValidationResult {
  readonly ok: boolean;
  readonly errors: readonly ManifestValidationError[];
}

const SHA256_HEX = /^[a-f0-9]{64}$/;

export function validateAssetManifest(
  manifest: AssetManifest,
  options: { requireAccepted?: boolean } = {}
): ManifestValidationResult {
  const errors: ManifestValidationError[] = [];
  if (manifest.schemaVersion !== 1) {
    errors.push({
      assetId: '<root>',
      message: `Unsupported manifest schemaVersion: ${String(manifest.schemaVersion)}.`
    });
  }

  const seenIds = new Set<string>();
  const sceneTotals = new Map<
    string,
    Record<QualityTier, { wireBytes: number; decodedRgbaBytes: number }>
  >();

  for (const entry of manifest.assets) {
    if (!entry.assetId || seenIds.has(entry.assetId)) {
      errors.push({
        assetId: entry.assetId || '<empty>',
        message: `Duplicate or empty assetId "${entry.assetId}".`
      });
      continue;
    }
    seenIds.add(entry.assetId);

    if (!isSafeRelativeAssetPath(entry.master.path, 'assets/masters/')) {
      errors.push({
        assetId: entry.assetId,
        message: `Master path "${entry.master.path}" escapes assets/masters/.`
      });
    }
    if (!SHA256_HEX.test(entry.master.sha256)) {
      errors.push({
        assetId: entry.assetId,
        message: `Invalid master sha256 "${entry.master.sha256}".`
      });
    }
    if (options.requireAccepted && entry.acceptanceStatus !== 'accepted') {
      errors.push({
        assetId: entry.assetId,
        message: `Asset "${entry.assetId}" is not production-accepted (status: ${entry.acceptanceStatus}).`
      });
    }

    let totals = sceneTotals.get(entry.sceneId);
    if (!totals) {
      totals = {
        economy: { wireBytes: 0, decodedRgbaBytes: 0 },
        balanced: { wireBytes: 0, decodedRgbaBytes: 0 },
        high: { wireBytes: 0, decodedRgbaBytes: 0 }
      };
      sceneTotals.set(entry.sceneId, totals);
    }

    for (const tier of QUALITY_TIER_ORDER) {
      const v = entry.variants[tier];
      if (!v) {
        errors.push({
          assetId: entry.assetId,
          message: `Missing "${tier}" variant.`
        });
        continue;
      }
      if (!isSafeRelativeAssetPath(v.path, 'assets/scenes/')) {
        errors.push({
          assetId: entry.assetId,
          message: `Variant "${tier}" path "${v.path}" escapes assets/scenes/.`
        });
      }
      if (!SHA256_HEX.test(v.sha256)) {
        errors.push({
          assetId: entry.assetId,
          message: `Invalid "${tier}" sha256 "${v.sha256}".`
        });
      }
      const expectedRgba = v.width * v.height * 4;
      if (v.width <= 0 || v.height <= 0 || v.decodedRgbaBytes !== expectedRgba) {
        errors.push({
          assetId: entry.assetId,
          message: `Variant "${tier}" decodedRgbaBytes (${v.decodedRgbaBytes}) != width*height*4 (${expectedRgba}).`
        });
      }
      totals[tier].wireBytes += v.wireBytes;
      totals[tier].decodedRgbaBytes += v.decodedRgbaBytes;
    }
  }

  for (const [sceneId, totals] of sceneTotals) {
    if (sceneId === 'shared-base') continue;
    for (const tier of QUALITY_TIER_ORDER) {
      const budget = QUALITY_TIER_BUDGETS[tier];
      if (totals[tier].wireBytes > budget.maxWireBytesPerScene) {
        errors.push({
          assetId: sceneId,
          message: `Scene "${sceneId}" (${tier}) wireBytes ${totals[tier].wireBytes} exceeds cap ${budget.maxWireBytesPerScene}.`
        });
      }
      if (totals[tier].decodedRgbaBytes > budget.maxDecodedVramBytesPerScene) {
        errors.push({
          assetId: sceneId,
          message: `Scene "${sceneId}" (${tier}) decodedRgbaBytes ${totals[tier].decodedRgbaBytes} exceeds cap ${budget.maxDecodedVramBytesPerScene}.`
        });
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
