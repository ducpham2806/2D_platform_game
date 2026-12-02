#!/usr/bin/env node
/** Portable gate for the five shipped prototype GLBs. No runtime/DCC dependencies. */
import { mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectGlb } from './asset-check-lib.mjs';

export const REPOSITORY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST = '05-Assets/prototype-3d/manifest.json';
const IDS = ['kai', 'terrain-kit', 'thorna', 'verdant-kit', 'verdant-scenery'];
const SCOPE =
  'Uncompressed embedded GLB 2, indexed TRIANGLES, buffer/accessor bounds and declared runtime contracts. Not a full Khronos validator, topology/rig deformation test, visual acceptance or G1 approval.';
const requireValue = (condition, message) => {
  if (!condition) throw new Error(message);
};
const names = (value, label, nonempty = true) =>
  requireValue(
    Array.isArray(value) &&
      (!nonempty || value.length > 0) &&
      value.every((name) => typeof name === 'string' && name.length > 0) &&
      new Set(value).size === value.length,
    `${label}: expected unique named contract array`,
  );

function ownedFile(root, path, label) {
  requireValue(
    typeof path === 'string' && path.length > 0 && !isAbsolute(path),
    `${label}: relative repository path required`,
  );
  const file = resolve(root, path);
  const inside = (candidate) => {
    const part = relative(root, candidate);
    return part !== '..' && !part.startsWith(`..${sep}`) && !isAbsolute(part);
  };
  requireValue(inside(file), `${label}: path escapes repository`);
  requireValue(statSync(file).isFile(), `${label}: not a file`);
  requireValue(inside(realpathSync(file)), `${label}: resolved path escapes repository`);
  return file;
}

export function checkAsset(entry, root = REPOSITORY_ROOT) {
  const result = { id: entry?.id ?? null, path: entry?.path ?? null, status: 'FAIL', errors: [] };
  try {
    requireValue(entry && typeof entry === 'object', 'Manifest asset entry must be an object');
    const technical = entry.technical;
    requireValue(
      technical?.format === 'GLB 2.0' && technical.up === '+Y',
      'Manifest technical format/up must be GLB 2.0/+Y',
    );
    for (const field of ['bytes', 'triangles', 'mesh_primitives', 'textures'])
      requireValue(
        Number.isSafeInteger(technical[field]) && technical[field] >= 0,
        `Manifest technical.${field} must be a nonnegative integer`,
      );
    names(technical.clips, 'Manifest technical.clips', false);
    for (const field of [
      'modules',
      'required_nodes',
      'pivots',
      'runtime_pivots',
      'state_materials',
    ]) {
      if (technical[field] !== undefined) names(technical[field], `Manifest technical.${field}`);
    }
    if (entry.id === 'kai') {
      names(technical.required_nodes, 'Kai required_nodes');
      requireValue(
        Number.isSafeInteger(technical.rig_joints) && technical.rig_joints > 0,
        'Kai rig_joints must be declared',
      );
      requireValue(technical.clips.length > 0, 'Kai clips must be declared');
    }
    if (['terrain-kit', 'verdant-kit', 'verdant-scenery'].includes(entry.id))
      names(technical.modules, `${entry.id} modules`);
    if (entry.id === 'thorna') {
      names(technical.pivots, 'Thorna pivots');
      names(technical.state_materials, 'Thorna materials');
    }
    if (entry.id === 'verdant-scenery') {
      names(technical.runtime_pivots, 'Verdant runtime_pivots');
      names(technical.state_materials, 'Verdant materials');
    }
    for (const [child, parent] of Object.entries(technical.pivot_parents ?? {}))
      requireValue(
        child && typeof parent === 'string' && parent,
        'Manifest pivot_parents must map named child to named parent',
      );
    for (const [module, materials] of Object.entries(technical.module_materials ?? {}))
      names(materials, `Manifest module_materials.${module}`);
    for (const field of ['kind', 'provenance', 'license'])
      requireValue(
        typeof entry.source?.[field] === 'string' && entry.source[field].length > 0,
        `Manifest source.${field} is missing`,
      );
    ownedFile(root, entry.source.editable, 'source.editable');
    ownedFile(root, entry.source.recipe, 'source.recipe');
    const bytes = readFileSync(ownedFile(root, entry.path, 'asset.path'));
    Object.assign(result, inspectGlb(bytes, technical), { status: 'PASS' });
  } catch (error) {
    result.errors.push(error.message);
  }
  return result;
}

export function checkRepository(root = REPOSITORY_ROOT) {
  const report = {
    schema_version: 1,
    scope: SCOPE,
    manifest: MANIFEST,
    status: 'FAIL',
    ok: false,
    assets: [],
    errors: [],
  };
  try {
    root = realpathSync(root);
    const manifest = JSON.parse(readFileSync(ownedFile(root, MANIFEST, 'manifest'), 'utf8'));
    requireValue(
      manifest.schema_version === 1 && Array.isArray(manifest.assets),
      'Unsupported manifest schema/assets',
    );
    ownedFile(root, manifest.art_direction_brief, 'art_direction_brief');
    const ids = manifest.assets.map((asset) => asset.id);
    requireValue(
      new Set(ids).size === ids.length &&
        JSON.stringify([...ids].sort()) === JSON.stringify([...IDS].sort()),
      `Manifest must contain exactly the five shipped GLB ids: ${IDS.join(', ')}`,
    );
    for (const entry of manifest.assets)
      requireValue(
        entry.path === `game/public/assets/prototype3d/${entry.id}.glb`,
        `Manifest ${entry.id}: path must identify the shipped runtime GLB`,
      );
    const paths = manifest.assets.map((asset) => asset.path);
    requireValue(new Set(paths).size === paths.length, 'Manifest asset paths must be unique');
    report.assets = manifest.assets.map((entry) => checkAsset(entry, root));
    report.ok = report.assets.every((asset) => asset.status === 'PASS');
    report.status = report.ok ? 'PASS' : 'FAIL';
  } catch (error) {
    report.errors.push(error.message);
  }
  return report;
}

export function main(args = process.argv.slice(2)) {
  let output;
  try {
    for (let index = 0; index < args.length; index++) {
      if (args[index] === '--out' && args[index + 1] && !args[index + 1].startsWith('--'))
        output = resolve(args[++index]);
      else throw new Error('Usage: node asset-check.mjs [--out report.json]');
    }
    const report = checkRepository();
    const json = `${JSON.stringify(report, null, 2)}\n`;
    if (output) {
      mkdirSync(dirname(output), { recursive: true });
      writeFileSync(output, json);
    }
    process.stdout.write(json);
    return report.ok ? 0 : 1;
  } catch (error) {
    process.stdout.write(
      `${JSON.stringify({ status: 'FAIL', ok: false, errors: [error.message] })}\n`,
    );
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = main();
