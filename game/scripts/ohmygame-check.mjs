// Validate with the reviewed upstream implementation, without provider calls.
// Usage: npm run studio:check -- /path/to/ohmygame
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const upstream = process.argv[2];
assert.ok(
  upstream,
  'Pass the installed OhMyGame checkout: npm run studio:check -- /path/to/ohmygame',
);
const source = resolve(upstream);
const pin = JSON.parse(readFileSync(join(root, '.ohmygame/upstream.json'), 'utf8'));
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim();
assert.equal(head, pin.commit, 'OhMyGame revision differs from the reviewed contract');

// The child resolves TypeScript through upstream tsx; the game gains no dependency.
const runner = `
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
const [workspace, source] = process.argv.slice(1);
const load = file => import(pathToFileURL(join(source, file)).href);
const { validateProjectFile } = await load('src/shared/project-file.ts');
const { validatePreviewSettings } = await load('src/shared/preview-settings.ts');
const { resolvePreviewWorkspace } = await load('src/daemon/projects.ts');
const { checkCanvasWorkspace } = await load('src/daemon/canvas-check.ts');
const settings = JSON.parse(await readFile(join(workspace, '.ohmygame/settings.json'), 'utf8'));
const file = validateProjectFile(JSON.parse(await readFile(join(workspace, 'ohmygame.json'), 'utf8')));
assert.ok(file.ok, JSON.stringify(file));
assert.equal(settings.version, 1);
assert.equal(settings.kind, 'web-game');
validatePreviewSettings(settings);
const preview = await resolvePreviewWorkspace({ ...settings, workspacePath: workspace });
assert.equal(preview.runnable, true, JSON.stringify(preview));
const canvas = await checkCanvasWorkspace(workspace);
console.log(JSON.stringify({ project: file, preview, canvas }, null, 2));
if (!canvas.ok) process.exitCode = 1;
`;
process.stdout.write(
  execFileSync(
    process.execPath,
    [
      '--conditions=ohmygame-source',
      '--import',
      pathToFileURL(join(source, 'node_modules/tsx/dist/loader.mjs')).href,
      '--input-type=module',
      '--eval',
      runner,
      root,
      source,
    ],
    { cwd: source, encoding: 'utf8', timeout: 60000 },
  ),
);
