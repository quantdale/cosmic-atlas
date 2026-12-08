/**
 * Command-surface check (documentation-truthfulness-realignment D-09/tasks
 * 4.2-4.3, updated in Change 5 for archival-safe scoping).
 *
 * Extracts every `npm run <name>` reference from active documentation, README
 * and agent-instruction files and fails if any named command is absent from
 * package.json's script surface. Immutable historical archives
 * (`openspec/changes/archive/`) and superseded v1 simulator docs are excluded
 * so retiring legacy scripts does not break active governance checks.
 *
 * Usage: node scripts/check-command-surface.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['docs', '.agent', 'openspec'];
const SCAN_FILES = ['README.md', 'AGENTS.md', 'ONBOARDING.md', 'package.json'];

/**
 * Immutable historical archives and superseded v1 relativistic-simulator docs
 * (preserved for historical record; not part of the active 2.5D command surface).
 */
const EXCLUDED_PREFIXES = [
  'openspec/changes/archive/',
  'openspec/changes/reboot-adaptive-perf-and-legacy-cutover/',
  'openspec/specs/',
  'docs/cosmic-atlas/',
  'docs/adr/',
  'docs/MASTER_PLAN.md',
  'docs/PRODUCT_SPEC.md',
  'docs/ROADMAP.md',
  'docs/BACKLOG.md',
  'docs/MILESTONE_WORK_PACKETS.md',
  'docs/TESTING.md',
  'docs/PERFORMANCE.md',
  'docs/KERR_RESEARCH_PLAN.md',
  'docs/PHYSICS.md',
  'docs/NUMERICAL_METHODS.md',
  'docs/RENDERING_PIPELINE.md',
  'docs/ARCHITECTURE.md',
  'docs/BENCHMARK_MATRIX.md',
  'docs/CI_CD.md',
  'docs/COMPATIBILITY_MATRIX.md',
  'docs/DECISIONS.md',
  'docs/DEFINITION_OF_DONE.md',
  'docs/DEPENDENCIES.md',
  'docs/FAILURE_RECOVERY.md',
  'docs/IMPLEMENTATION_PLAYBOOK.md',
  'docs/LUT_BACKEND_ADR.md',
  'docs/LUT_BACKEND_SPEC.md',
  'docs/NEXT_CAMPAIGN_AUDIT_',
  'docs/OBSERVABILITY_DIAGNOSTICS.md',
  'docs/PARALLEL_WORK.md',
  'docs/RELEASE_CERTIFICATION.md',
  'docs/RESEARCH_REFERENCES.md',
  'docs/SHADER_CONTRACTS.md',
  'docs/SPECIFICATION_BASELINE_CORRECTIONS.md',
  'docs/STATE_SCHEMA.md',
  'docs/UI_DESIGN_SYSTEM.md',
  'docs/UI_UX.md',
  'docs/VALIDATION_VECTORS.md',
  'docs/ASSET_PROVENANCE.md',
  'docs/VISUAL_FIDELITY_CERTIFICATION.md',
  'docs/agent-integrations/',
  'docs/COSMIC_ATLAS_REBOOT_MASTER_PLAN.md',
  'ONBOARDING.md',
  '.agent/STATE.md',
  '.agent/EXECUTION_PROTOCOL.md',
  '.agent/EXECUTION_PROMPT.md',
  '.agent/CHECKPOINT_TEMPLATE.md'
];

function isExcluded(absPath) {
  const rel = relative(ROOT, absPath).replace(/\\/g, '/');
  return EXCLUDED_PREFIXES.some((prefix) => rel === prefix || rel.startsWith(prefix));
}

function walkMarkdown(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (isExcluded(p)) continue;
    if (entry.isDirectory()) walkMarkdown(p, out);
    else if (entry.name.endsWith('.md')) out.push(p);
  }
  return out;
}

function existingFile(p) {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

function readJson(path, what) {
  let raw;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (error) {
    console.error(`check-command-surface: cannot read ${what} at ${path}: ${String(error)}`);
    process.exit(2);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error(`check-command-surface: ${what} is not valid JSON: ${String(error)}`);
    process.exit(2);
  }
}

const packageJson = readJson(join(ROOT, 'package.json'), 'package.json');
const scripts = new Set(Object.keys(packageJson.scripts ?? {}));
const allowlist = new Map(
  Object.entries(
    readJson(
      join(ROOT, 'scripts', 'command-surface-allowlist.json'),
      'the command-surface allowlist'
    )
  )
);

const files = [];
for (const file of SCAN_FILES) {
  const abs = join(ROOT, file);
  if (existingFile(abs) && !isExcluded(abs)) files.push(abs);
}
for (const dir of SCAN_DIRS) {
  try {
    walkMarkdown(join(ROOT, dir), files);
  } catch {
    // absent directory: nothing to scan
  }
}

const missing = new Map();
const pattern = /npm run ([a-zA-Z0-9:_-]+)/g;
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const name = match[1];
    const nextChar = text[pattern.lastIndex];
    if (nextChar === '*' || nextChar === '<' || name.endsWith(':')) continue;
    if (scripts.has(name)) continue;
    if (allowlist.has(name)) continue;
    if (!missing.has(name)) missing.set(name, []);
    missing.get(name).push(relative(ROOT, file).replace(/\\/g, '/'));
  }
}

if (missing.size > 0) {
  console.error('check-command-surface: FAIL — documented commands with no script:');
  for (const [name, where] of missing) {
    console.error(`  - npm run ${name}  (referenced in ${[...new Set(where)].join(', ')})`);
  }
  process.exit(1);
}
console.log(
  `check-command-surface: ok — ${files.length} files scanned, ${scripts.size} scripts, ` +
    `${allowlist.size} reviewed allowlist entr${allowlist.size === 1 ? 'y' : 'ies'}`
);
