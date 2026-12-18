import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = resolve(process.argv[2] ?? '/workspace/work/2D_platform_game');
const output = process.argv[3]
  ? resolve(process.argv[3])
  : await mkdtemp(join(tmpdir(), 'unit-k-runtime-review-'));
await mkdir(output, { recursive: true });
const game = resolve(repo, 'game');
const [{ createServer }, THREE, { GLTFLoader }, { clone }] = await Promise.all([
  import(pathToFileURL(resolve(game, 'node_modules/vite/dist/node/index.js'))),
  import(pathToFileURL(resolve(game, 'node_modules/three/build/three.module.js'))),
  import(pathToFileURL(resolve(game, 'node_modules/three/examples/jsm/loaders/GLTFLoader.js'))),
  import(pathToFileURL(resolve(game, 'node_modules/three/examples/jsm/utils/SkeletonUtils.js'))),
]);
const hash = (data) => createHash('sha256').update(data).digest('hex');
const glbPath = resolve(game, 'public/assets/prototype3d/kai.glb');
const glbBytes = await readFile(glbPath);
const loaded = await new GLTFLoader().parseAsync(
  glbBytes.buffer.slice(glbBytes.byteOffset, glbBytes.byteOffset + glbBytes.byteLength),
  '',
);
const report = {
  status: 'RUNNING',
  scope: 'Independent Node/Three validation of the actual runtime KaiActor source and shipped GLB; no WebGL/GPU or full-controller claim.',
  threeRevision: THREE.REVISION,
  sourceSha256: {},
  runtimeGlbSha256: hash(glbBytes),
  clipDurations: loaded.animations.map(({ name, duration }) => ({ name, duration })),
  checks: [],
  samples: {},
};
for (const rel of ['src/prototype3d/models.ts', 'src/prototype3d/view.ts', 'src/prototype3d/main.ts']) {
  report.sourceSha256[rel] = hash(await readFile(resolve(game, rel)));
}
const server = await createServer({
  root: game,
  configFile: false,
  publicDir: false,
  cacheDir: resolve(output, '.vite'),
  server: { middlewareMode: true, watch: null },
  appType: 'custom',
});
function check(name, run) {
  run();
  report.checks.push({ name, status: 'PASS' });
}
function serializableTree(value) {
  if (value === null || ['string', 'boolean'].includes(typeof value)) return;
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value));
    return;
  }
  assert.equal(typeof value, 'object');
  assert.ok(Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype);
  for (const child of Object.values(value)) serializableTree(child);
}
function world(clip = 'Idle', shots = 0) {
  return { position: { x: 3, y: 2, z: -4 }, facing: { x: 1, z: 0 }, clip, shots, respawnLeft: 0 };
}
const action = (snapshot, clip) => snapshot.actions.find((entry) => entry.clip === clip);
try {
  const { KaiActor } = await server.ssrLoadModule('/src/prototype3d/models.ts');
  const fresh = () => new KaiActor({ ...loaded, scene: clone(loaded.scene) });
  const actor = fresh();
  const initial = actor.snapshot;
  report.samples.initial = initial;
  check('Fresh GLB actor: no selected clip, zero mixer clock, seven unplayed actions', () => {
    assert.equal(initial.currentClip, null);
    assert.equal(initial.mixerTime, 0);
    assert.equal(initial.actions.length, 7);
    for (const item of initial.actions) assert.equal(item.running, false);
    assert.equal(initial.shotFlash.visible, false);
    assert.equal(initial.shotFlash.remainingSeconds, 0);
  });
  actor.update(world('Run'), 0.2, true);
  const run = actor.snapshot;
  report.samples.running = run;
  check('Actual GLB Run progresses pose and world transform', () => {
    assert.equal(run.currentClip, 'Run');
    assert.equal(run.mixerTime, 0.2);
    assert.equal(action(run, 'Run').time, 0.2);
    assert.equal(action(run, 'Run').running, true);
    assert.equal(action(run, 'Run').effectiveWeight, 1);
    assert.deepEqual(run.rootPosition, [3, 2, -4]);
    assert.equal(run.yaw, Math.PI / 2);
  });
  actor.update(world('Shoot', 1), 0.01, true);
  const shot = actor.snapshot;
  report.samples.shot = shot;
  check('Fresh shot starts existing cue lifetime and crossfade', () => {
    assert.equal(shot.currentClip, 'Shoot');
    assert.equal(shot.shotFlash.previousShots, 1);
    assert.equal(shot.shotFlash.visible, true);
    assert.ok(Math.abs(shot.shotFlash.remainingSeconds - 0.08) < 1e-15);
    assert.ok(action(shot, 'Run').effectiveWeight > action(shot, 'Shoot').effectiveWeight);
  });
  const beforeReads = JSON.stringify(actor.snapshot);
  const rawBefore = JSON.stringify({ mixer: actor.mixer.time, root: actor.root.toJSON() });
  for (let i = 0; i < 1000; i++) {
    const read = actor.snapshot;
    serializableTree(read);
    assert.equal(JSON.stringify(read), beforeReads);
  }
  check('One thousand reads preserve mixer/action/root state and contain only JSON data', () => {
    assert.equal(JSON.stringify({ mixer: actor.mixer.time, root: actor.root.toJSON() }), rawBefore);
  });
  const copy = actor.snapshot;
  copy.rootPosition[0] = 999;
  copy.currentClip = 'Injected';
  copy.shotFlash.visible = false;
  copy.shotFlash.remainingSeconds = 999;
  copy.actions[0].time = 999;
  copy.actions.push({ clip: 'Injected' });
  check('Nested consumer writes cannot alter future actor snapshots', () => {
    assert.equal(JSON.stringify(actor.snapshot), beforeReads);
    assert.deepEqual(JSON.parse(beforeReads), shot);
  });
  actor.update(world('Shoot', 1), 0.03, true, undefined, true);
  const pausedCue = actor.snapshot;
  actor.update(world('Shoot', 1), 0.1, true, undefined, true);
  const pausedExpired = actor.snapshot;
  report.samples.pausedCue = pausedCue;
  report.samples.pausedExpired = pausedExpired;
  check('Pause holds authored mixer/action clocks and fades while cue expires on frame dt', () => {
    for (const snapshot of [pausedCue, pausedExpired]) {
      assert.equal(snapshot.mixerTime, shot.mixerTime);
      assert.deepEqual(snapshot.actions, shot.actions);
    }
    assert.ok(pausedCue.shotFlash.remainingSeconds < shot.shotFlash.remainingSeconds);
    assert.equal(pausedCue.shotFlash.visible, true);
    assert.equal(pausedExpired.shotFlash.remainingSeconds, 0);
    assert.equal(pausedExpired.shotFlash.visible, false);
    assert.equal(pausedExpired.shotFlash.opacity, 0);
  });
  actor.update(world('Shoot', 1), 0.02, true);
  const resumed = actor.snapshot;
  report.samples.resumed = resumed;
  check('Resume continues existing action and mixer clocks without replaying the shot cue', () => {
    assert.ok(Math.abs(resumed.mixerTime - shot.mixerTime - 0.02) < 1e-15);
    assert.ok(Math.abs(action(resumed, 'Shoot').time - action(shot, 'Shoot').time - 0.02) < 1e-15);
    assert.equal(resumed.shotFlash.visible, false);
    assert.equal(resumed.shotFlash.previousShots, 1);
  });
  const oldMixer = actor.mixer;
  actor.restartPose();
  actor.resetShotFlash();
  const reset = actor.snapshot;
  report.samples.resetBeforeRender = reset;
  check('Retry methods reuse mixer, reset Idle action/fades and clear cue counters', () => {
    assert.equal(actor.mixer, oldMixer);
    assert.equal(reset.mixerTime, resumed.mixerTime);
    assert.equal(reset.currentClip, 'Idle');
    assert.deepEqual(action(reset, 'Idle'), {
      clip: 'Idle', time: 0, effectiveWeight: 1, enabled: true, paused: false, running: true,
    });
    assert.equal(reset.actions.filter(({ running }) => running).length, 1);
    assert.equal(reset.shotFlash.visible, false);
    assert.equal(reset.shotFlash.previousShots, 0);
    assert.equal(reset.shotFlash.remainingSeconds, 0);
  });
  actor.update(world('Idle', 0), 0, true);
  check('First reset render synchronizes root and zero cue opacity without clock advance', () => {
    assert.equal(actor.snapshot.mixerTime, resumed.mixerTime);
    assert.equal(actor.snapshot.shotFlash.opacity, 0);
    assert.equal(action(actor.snapshot, 'Idle').time, 0);
  });
  actor.update(world('Shoot', 1), 0.005, true);
  check('Shot count restarting at one after retry yields a new cue', () => {
    assert.equal(actor.snapshot.shotFlash.visible, true);
    assert.equal(actor.snapshot.shotFlash.previousShots, 1);
    assert.ok(actor.snapshot.shotFlash.remainingSeconds > 0.08);
  });
  const hiddenWorld = world('Idle', 1);
  hiddenWorld.respawnLeft = 1;
  actor.update(hiddenWorld, 0, true);
  check('Respawn visibility diagnostic follows actual root state', () => {
    assert.equal(actor.snapshot.rootVisible, false);
    assert.equal(actor.root.visible, false);
  });
  const second = fresh();
  report.samples.freshSecondActor = second.snapshot;
  check('A separately constructed GLB actor starts with fresh clocks and cue state', () => {
    assert.deepEqual(second.snapshot, initial);
    assert.notEqual(actor.mixer, second.mixer);
    assert.notEqual(actor.root, second.root);
  });
  const turning = fresh();
  turning.update(world('Run'), 0.01, false);
  const beforeTurnPause = turning.snapshot;
  turning.update(world('Run'), 0.04, false, undefined, true);
  report.samples.pausedTurn = { before: beforeTurnPause, after: turning.snapshot };
  check('Pause does not imply a frozen wrapper transform: existing yaw smoothing continues', () => {
    assert.equal(turning.snapshot.mixerTime, beforeTurnPause.mixerTime);
    assert.deepEqual(turning.snapshot.actions, beforeTurnPause.actions);
    assert.ok(turning.snapshot.yaw > beforeTurnPause.yaw);
    assert.ok(turning.snapshot.yaw < Math.PI / 2);
  });
  const clamped = fresh();
  const shootDuration = loaded.animations.find(({ name }) => name === 'Shoot').duration;
  clamped.update(world('Shoot', 1), shootDuration + 0.1, true);
  report.samples.clampedOneShot = clamped.snapshot;
  check('Finished native one-shot reports its clamped local clock, paused and not running', () => {
    assert.equal(action(clamped.snapshot, 'Shoot').time, shootDuration);
    assert.equal(action(clamped.snapshot, 'Shoot').paused, true);
    assert.equal(action(clamped.snapshot, 'Shoot').running, false);
  });
  const fallback = new KaiActor(undefined);
  fallback.update(world('Dash', 2), 0.02, true);
  report.samples.fallback = fallback.snapshot;
  check('Fallback snapshot has null mixer, empty actions and serializable copied diagnostics', () => {
    assert.equal(fallback.snapshot.mixerTime, null);
    assert.deepEqual(fallback.snapshot.actions, []);
    assert.equal(fallback.snapshot.currentClip, 'Dash');
    serializableTree(fallback.snapshot);
    assert.deepEqual(JSON.parse(JSON.stringify(fallback.snapshot)), fallback.snapshot);
  });
  assert.equal(hash(await readFile(glbPath)), report.runtimeGlbSha256);
  for (const [rel, expected] of Object.entries(report.sourceSha256)) {
    assert.equal(hash(await readFile(resolve(game, rel))), expected);
  }
  report.checks.push({ name: 'Runtime GLB and source bytes stay unchanged during validation', status: 'PASS' });
  report.status = 'PASS';
} catch (error) {
  report.status = 'FAIL';
  report.error = { name: error.name, message: error.message, stack: error.stack };
  process.exitCode = 1;
} finally {
  await server.close();
  await writeFile(resolve(output, 'review-report.json'), `${JSON.stringify(report, null, 2)}\n`);
}
console.log(JSON.stringify({ status: report.status, checks: report.checks.length, report: resolve(output, 'review-report.json'), error: report.error?.message }));
