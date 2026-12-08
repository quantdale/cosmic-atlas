import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * U-04 / F-02 (`docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md`): a production build
 * (`npm run build`) must never expose `__ATLAS_APP__`, `__BLACKHOLE_APP__`,
 * `__BLACKHOLE_TEST__`, or an unsubstituted `__ATLAS_TEST_HOOKS_OPT_IN__`.
 *
 * Usage: `npm run build && node scripts/check-no-test-hook.mjs [assetsDir]`.
 */

const assetsDir = process.argv[2] ?? join(process.cwd(), 'dist', 'assets');

let entries;
try {
  entries = readdirSync(assetsDir);
} catch {
  console.error(`[check-no-test-hook] ${assetsDir} not found — run \`npm run build\` first.`);
  process.exit(2);
}

const jsFiles = entries.filter((name) => name.endsWith('.js'));
if (jsFiles.length === 0) {
  console.error(`[check-no-test-hook] no JS assets in ${assetsDir} — that is not a build.`);
  process.exit(2);
}

const FORBIDDEN_PATTERNS = [
  {
    name: '__ATLAS_APP__',
    regex: /\b__ATLAS_APP__\b/,
    message: 'references or assigns the __ATLAS_APP__ test hook'
  },
  {
    name: '__BLACKHOLE_APP__',
    regex: /\b__BLACKHOLE_APP__\b/,
    message: 'references or assigns the legacy __BLACKHOLE_APP__ hook'
  },
  {
    name: '__BLACKHOLE_TEST__',
    regex: /\b__BLACKHOLE_TEST__\b/,
    message: 'references or assigns the legacy __BLACKHOLE_TEST__ hook'
  },
  {
    name: '__ATLAS_TEST_HOOKS_OPT_IN__',
    regex: /\b__ATLAS_TEST_HOOKS_OPT_IN__\b/,
    message: 'leaks the unsubstituted __ATLAS_TEST_HOOKS_OPT_IN__ define'
  },
  {
    name: 'SyntheticAssetManager',
    regex: /\bSyntheticAssetManager\b/,
    message: 'bundles test-only SyntheticAssetManager into production output'
  },
  {
    name: 'createSyntheticTestGraph',
    regex: /\bcreateSyntheticTestGraph\b/,
    message: 'bundles test-only createSyntheticTestGraph into production output'
  },
  {
    name: 'synthetic-query-mode',
    regex: /['"]synthetic['"]/,
    message: 'bundles test-only ?synthetic=1 harness query mode into production output'
  }
];

const violations = [];
for (const file of jsFiles) {
  const body = readFileSync(join(assetsDir, file), 'utf8');
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(body)) {
      violations.push(`${file}: ${rule.message}`);
    }
  }
}

if (violations.length > 0) {
  console.error('[check-no-test-hook] FAIL — the production bundle exposes test instrumentation:');
  for (const violation of violations) console.error(`  - ${violation}`);
  process.exit(1);
}

console.log(
  `[check-no-test-hook] ok — ${jsFiles.length} JS assets, no test hooks, no unsubstituted define.`
);
