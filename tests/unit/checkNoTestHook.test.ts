import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPT = join(REPO_ROOT, 'scripts', 'check-no-test-hook.mjs');

function runCheck(jsContent: string): { status: number | null; stderr: string; stdout: string } {
  const dir = mkdtempSync(join(tmpdir(), 'ca-no-hook-'));
  try {
    writeFileSync(join(dir, 'index-abc123.js'), jsContent, 'utf8');
    const result = spawnSync(process.execPath, [SCRIPT, dir], { encoding: 'utf8' });
    return {
      status: result.status,
      stderr: result.stderr ?? '',
      stdout: result.stdout ?? ''
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('check-no-test-hook (F-02)', () => {
  it('passes for a clean production bundle without global test hooks', () => {
    const res = runCheck('export const app = () => "cosmic-atlas";');
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('ok');
  });

  it('fails when minified Object.assign emits {__ATLAS_APP__:hook}', () => {
    const res = runCheck('Object.assign(window,{__ATLAS_APP__:e});');
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('__ATLAS_APP__');
  });

  it('fails when legacy window.__BLACKHOLE_APP__ is emitted', () => {
    const res = runCheck('window.__BLACKHOLE_APP__=t;');
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('__BLACKHOLE_APP__');
  });

  it('fails when legacy __BLACKHOLE_TEST__ is emitted', () => {
    const res = runCheck('const k="__BLACKHOLE_TEST__";globalThis[k]=h;');
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('__BLACKHOLE_TEST__');
  });

  it('fails when __ATLAS_TEST_HOOKS_OPT_IN__ is left unsubstituted', () => {
    const res = runCheck('if(__ATLAS_TEST_HOOKS_OPT_IN__){console.log(1)}');
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('__ATLAS_TEST_HOOKS_OPT_IN__');
  });

  it('fails when SyntheticAssetManager is bundled into production output', () => {
    const res = runCheck('class SyntheticAssetManager{}export{SyntheticAssetManager};');
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('SyntheticAssetManager');
  });

  it('fails when createSyntheticTestGraph is bundled into production output', () => {
    const res = runCheck(
      'function createSyntheticTestGraph(){return null}export{createSyntheticTestGraph};'
    );
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('createSyntheticTestGraph');
  });

  it('fails when synthetic query mode string literal is bundled into production output', () => {
    const res = runCheck(
      'const s=new URLSearchParams(location.search).get("synthetic")==="1";export{s};'
    );
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('?synthetic=1');
  });
});
