#!/usr/bin/env node
/** Read-only CLI; JSON on stdout, never writes/repairs a GLB or report file. */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectAnimations } from './asset-animation-check-lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST = '05-Assets/prototype-3d/manifest.json';
const USAGE = 'node asset-animation-check.mjs FILE.glb [--require-kai-clips]';

export function checkAnimationFile(args) {
  try {
    let file;
    let requireKai = false;
    for (const arg of args) {
      if (arg === '--require-kai-clips' && !requireKai) requireKai = true;
      else if (!arg.startsWith('--') && !file) file = resolve(arg);
      else throw new Error(`Usage: ${USAGE}`);
    }
    if (!file) throw new Error(`Usage: ${USAGE}`);
    let requiredClips = [];
    let contract = { requested: false, scope: 'No required clip-name contract requested' };
    if (requireKai) {
      const bytes = readFileSync(resolve(ROOT, MANIFEST));
      const manifest = JSON.parse(bytes.toString('utf8'));
      const entries = manifest.assets?.filter((entry) => entry.id === 'kai');
      requiredClips = entries?.length === 1 ? entries[0].technical?.clips : undefined;
      if (
        !Array.isArray(requiredClips) ||
        requiredClips.length === 0 ||
        !requiredClips.every((name) => typeof name === 'string' && name.trim().length > 0) ||
        new Set(requiredClips).size !== requiredClips.length
      )
        throw new Error('Kai manifest must declare unique nonempty technical.clips');
      contract = {
        requested: true,
        scope:
          'Manifest Kai clip names only; additional clips allowed, full runtime contract not verified',
        manifest: MANIFEST,
        manifestSha256: createHash('sha256').update(bytes).digest('hex'),
      };
    }
    const report = {
      input: file,
      node: process.version,
      clipNameContract: contract,
      ...inspectAnimations(readFileSync(file), { requiredClips }),
    };
    return { exitCode: report.ok ? 0 : 1, report };
  } catch (error) {
    return { exitCode: 2, report: { status: 'NOT_VERIFIED', ok: false, errors: [error.message] } };
  }
}

export function main(args = process.argv.slice(2)) {
  const { exitCode, report } = checkAnimationFile(args);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  return exitCode;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = main();
