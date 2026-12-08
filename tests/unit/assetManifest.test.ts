import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateAssetManifest, type AssetManifest } from '../../src/scenes/manifest.js';

const FAKE_SHA = 'a'.repeat(64);

function makeValidManifest(
  acceptanceStatus: 'accepted' | 'pending-visual-qa' = 'accepted'
): AssetManifest {
  return {
    schemaVersion: 1,
    generatedAt: '2026-12-08T00:00:00Z',
    processor: {
      script: 'tools/asset-pipeline/process_assets.py',
      pythonVersion: '3.13.0',
      pillowVersion: '12.0.0',
      command:
        'python tools/asset-pipeline/process_assets.py --manifest public/assets/manifest.json'
    },
    assets: [
      {
        assetId: 'eventide-maw-hero',
        sceneId: 'eventide-maw',
        role: 'hero-primary',
        layerIndex: 3,
        source: {
          provider: 'antigravity-image-generator',
          model: 'unspecified-by-harness',
          promptRef: 'docs/design/prompts/eventide-maw.md#hero-primary',
          promptVersion: 1,
          license: 'project-original-mit',
          rightsNote: 'Original asset generated for Cosmic Atlas'
        },
        master: {
          path: 'assets/masters/eventide-maw/hero-primary.master.webp',
          width: 1024,
          height: 1024,
          bytes: 210_000,
          sha256: FAKE_SHA
        },
        hasAlpha: true,
        alphaMode: 'dark-matting',
        colorSpace: 'srgb',
        loadPriority: 'critical',
        acceptanceStatus,
        variants: {
          economy: {
            path: 'assets/scenes/eventide-maw/hero-primary.economy.webp',
            width: 512,
            height: 512,
            quality: 76,
            wireBytes: 60_000,
            decodedRgbaBytes: 512 * 512 * 4,
            sha256: FAKE_SHA
          },
          balanced: {
            path: 'assets/scenes/eventide-maw/hero-primary.balanced.webp',
            width: 768,
            height: 768,
            quality: 80,
            wireBytes: 120_000,
            decodedRgbaBytes: 768 * 768 * 4,
            sha256: FAKE_SHA
          },
          high: {
            path: 'assets/scenes/eventide-maw/hero-primary.high.webp',
            width: 1024,
            height: 1024,
            quality: 84,
            wireBytes: 220_000,
            decodedRgbaBytes: 1024 * 1024 * 4,
            sha256: FAKE_SHA
          }
        }
      }
    ]
  };
}

describe('Asset manifest schema & pipeline validation (Change 2 Task 1.2)', () => {
  it('accepts a valid manifest within wire/VRAM budgets', () => {
    const res = validateAssetManifest(makeValidManifest('accepted'), { requireAccepted: true });
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
  });

  it('rejects pending-visual-qa when requireAccepted is true', () => {
    const res = validateAssetManifest(makeValidManifest('pending-visual-qa'), {
      requireAccepted: true
    });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.message.includes('not production-accepted'))).toBe(true);
  });

  it('rejects unsafe master or variant paths escaping their roots', () => {
    const m = makeValidManifest('accepted');
    const bad: AssetManifest = {
      ...m,
      assets: [
        {
          ...m.assets[0]!,
          master: { ...m.assets[0]!.master, path: '../evil.webp' },
          variants: {
            ...m.assets[0]!.variants,
            economy: {
              ...m.assets[0]!.variants.economy,
              path: '/assets/scenes/eventide-maw/hero.economy.webp'
            }
          }
        }
      ]
    };
    const res = validateAssetManifest(bad);
    expect(res.ok).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('rejects scenes exceeding economy wire or VRAM budget', () => {
    const m = makeValidManifest('accepted');
    const bad: AssetManifest = {
      ...m,
      assets: [
        {
          ...m.assets[0]!,
          variants: {
            ...m.assets[0]!.variants,
            economy: {
              ...m.assets[0]!.variants.economy,
              wireBytes: 600 * 1024
            }
          }
        }
      ]
    };
    const res = validateAssetManifest(bad);
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.message.includes('wireBytes'))).toBe(true);
  });

  it('deterministically regenerates identical runtime variants from archival masters via process_assets.py', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-pipeline-test-'));
    try {
      const script = path.resolve(process.cwd(), 'tools/asset-pipeline/process_assets.py');
      const rawPng = path.join(tmpRoot, 'raw-glow.png');
      // Create a 512x512 synthetic radial PNG using Pillow for pipeline determinism test
      execFileSync(
        'python',
        [
          '-c',
          `from PIL import Image, ImageDraw; im = Image.new("RGB", (512, 512), (5, 6, 12)); d = ImageDraw.Draw(im); d.ellipse([128, 128, 384, 384], fill=(255, 190, 92)); im.save(r"${rawPng}")`
        ],
        { stdio: 'pipe' }
      );

      const cfgPath = path.join(tmpRoot, 'config.json');
      fs.writeFileSync(
        cfgPath,
        JSON.stringify({
          assets: [
            {
              assetId: 'test-glow',
              sceneId: 'test-scene',
              layerSlug: 'glow',
              role: 'atmosphere-glow',
              layerIndex: 5,
              sizeClass: 'glow',
              alphaMode: 'dark-matting',
              radialFade: [0.35, 0.48],
              promptRef: 'docs/design/prompts/test.md#glow',
              promptVersion: 1,
              acceptanceStatus: 'accepted',
              rawInputPath: rawPng
            }
          ]
        })
      );

      // Run 1: ingest raw PNG -> archival master + variants
      execFileSync(
        'python',
        [script, '--repo-root', tmpRoot, '--config', 'config.json', '--ingest'],
        { stdio: 'pipe' }
      );
      const manifest1 = JSON.parse(
        fs.readFileSync(path.join(tmpRoot, 'public/assets/manifest.json'), 'utf-8')
      ) as AssetManifest;
      expect(validateAssetManifest(manifest1, { requireAccepted: true }).ok).toBe(true);

      // Delete raw PNG and rebuild purely from committed archival master
      fs.unlinkSync(rawPng);
      execFileSync('python', [script, '--repo-root', tmpRoot, '--config', 'config.json'], {
        stdio: 'pipe'
      });
      const manifest2 = JSON.parse(
        fs.readFileSync(path.join(tmpRoot, 'public/assets/manifest.json'), 'utf-8')
      ) as AssetManifest;

      expect(manifest2.assets[0]!.master.sha256).toBe(manifest1.assets[0]!.master.sha256);
      expect(manifest2.assets[0]!.variants.balanced.sha256).toBe(
        manifest1.assets[0]!.variants.balanced.sha256
      );

      // Verify-only passes
      execFileSync('python', [script, '--repo-root', tmpRoot, '--verify-only'], { stdio: 'pipe' });
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  }, 30_000);

  it('validates committed public/assets/manifest.json on disk when present', () => {
    const manifestFile = path.resolve(process.cwd(), 'public/assets/manifest.json');
    if (!fs.existsSync(manifestFile)) {
      return;
    }
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf-8')) as AssetManifest;
    const res = validateAssetManifest(manifest, { requireAccepted: true });
    expect(res.errors).toEqual([]);
    expect(res.ok).toBe(true);

    for (const entry of manifest.assets) {
      const masterFull = path.resolve(process.cwd(), entry.master.path);
      expect(fs.existsSync(masterFull), `Missing master ${entry.master.path}`).toBe(true);
      const actualMasterSha = createHash('sha256')
        .update(fs.readFileSync(masterFull))
        .digest('hex');
      expect(actualMasterSha).toBe(entry.master.sha256);

      for (const tier of ['economy', 'balanced', 'high'] as const) {
        const v = entry.variants[tier];
        const varFull = path.resolve(process.cwd(), 'public', v.path);
        expect(fs.existsSync(varFull), `Missing variant ${v.path}`).toBe(true);
        const actualSha = createHash('sha256').update(fs.readFileSync(varFull)).digest('hex');
        expect(actualSha).toBe(v.sha256);
      }
    }
  });
});
