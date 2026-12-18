import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = resolve(process.argv[2] ?? '/workspace/work/2D_platform_game');
const output = process.argv[3] ? resolve(process.argv[3]) : await mkdtemp(join(tmpdir(), 'unit-k-one-rig-review-'));
assert.ok(output !== repo && !output.startsWith(`${repo}/`), 'External review output required');
await mkdir(output, { recursive: true });
const game = join(repo, 'game');
const study = join(repo, '05-Assets/prototype-3d/review/kai-unit-k/single-rig-study');
const modelPath = join(repo, '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb');
const fitPath = join(repo, '05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study/Unit-K-VFX-fit-study.glb');
const [T, { GLTFLoader }, { clone }, helper] = await Promise.all([
  import(pathToFileURL(join(game, 'node_modules/three/build/three.module.js'))),
  import(pathToFileURL(join(game, 'node_modules/three/examples/jsm/loaders/GLTFLoader.js'))),
  import(pathToFileURL(join(game, 'node_modules/three/examples/jsm/utils/SkeletonUtils.js'))),
  import(pathToFileURL(join(study, 'single-rig-review-session.mjs'))),
]);
assert.equal(T.REVISION, '170');
const hash = data => createHash('sha256').update(data).digest('hex');
const bytes = await Promise.all([readFile(modelPath), readFile(fitPath)]);
const loader = new GLTFLoader();
const [model, fit] = await Promise.all(bytes.map(b => loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '')));
const clips = ['Idle', 'Run', 'Jump', 'Fall', 'Land', 'Dash', 'Shoot'];
const burstClip = fit.animations.find(c => c.name === 'MuzzleBurst');
const sourceMount = fit.scene.getObjectByName('Fit_MuzzleMount');
assert.ok(sourceMount && burstClip);
const report = {
  status: 'RUNNING', threeRevision: T.REVISION,
  scope: 'Independent actual-GLB native Three oracle and owned resource checks; one character mixer plus one effect mixer, review only.',
  inputs: { model: { path: modelPath.slice(repo.length + 1), sha256: hash(bytes[0]) }, fittedEffect: { path: fitPath.slice(repo.length + 1), sha256: hash(bytes[1]) }, helperSha256: hash(await readFile(join(study, 'single-rig-review-session.mjs'))) },
  checks: [], samples: {}, maxNativePoseResidual: 0,
};
const recipe = JSON.parse(await readFile(join(study, 'single-rig-scenarios.json'), 'utf8'));
report.inputs.recipeSha256 = hash(await readFile(join(study, 'single-rig-scenarios.json')));
assert.equal(recipe.fadeSeconds, 0.085);
assert.equal(recipe.sourceSha256, report.inputs.model.sha256);
assert.equal(recipe.vfxSha256, report.inputs.fittedEffect.sha256);
const check = (name, fn) => { fn(); report.checks.push({ name, status: 'PASS' }); };
const close = (a, b, tolerance = 1e-12) => assert.ok(Math.abs(a - b) <= tolerance, `${a} vs ${b}`);
function plain(value) {
  if (value === null || ['string', 'boolean'].includes(typeof value)) return;
  if (typeof value === 'number') return assert.ok(Number.isFinite(value));
  assert.equal(typeof value, 'object');
  assert.ok(Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype);
  for (const child of Object.values(value)) plain(child);
}
function pose(root, excludeMount = false) {
  const rows = [];
  function visit(node) {
    if (excludeMount && node.name === 'Fit_MuzzleMount') return;
    rows.push({ name: node.name, data: [...node.position.toArray(), ...node.quaternion.toArray(), ...node.scale.toArray(), ...node.matrix.toArray(), ...node.matrixWorld.toArray()] });
    for (const child of node.children) visit(child);
  }
  visit(root);
  return rows;
}
function comparePose(a, b, excludeMount = true) {
  const pa = pose(a, excludeMount), pb = pose(b, excludeMount);
  assert.deepEqual(pa.map(r => r.name), pb.map(r => r.name));
  for (let i = 0; i < pa.length; i++) for (let j = 0; j < pa[i].data.length; j++) {
    const residual = Math.abs(pa[i].data[j] - pb[i].data[j]);
    report.maxNativePoseResidual = Math.max(report.maxNativePoseResidual, residual);
    assert.ok(residual <= 2e-12, `Native pose mismatch ${pa[i].name}[${j}]: ${residual}`);
  }
}
function sourceState() {
  return JSON.stringify({ model: pose(model.scene), fit: pose(fit.scene), clips: [...model.animations, ...fit.animations].map(c => ({ name: c.name, duration: c.duration, tracks: c.tracks.map(t => ({ name: t.name, times: [...t.times], values: [...t.values], interpolation: t.getInterpolation() })) })) });
}
const originalState = sourceState();
const protectedPaths = [
  ...['kai', 'terrain-kit', 'verdant-kit', 'verdant-scenery', 'thorna'].map(name => `game/public/assets/prototype3d/${name}.glb`),
  ...['models', 'view', 'main', 'ohmygame-playtest'].map(name => `game/src/prototype3d/${name}.ts`),
];
report.protectedFiles = [];
for (const path of protectedPaths) {
  const current = await readFile(join(repo, path));
  assert.deepEqual(current, execFileSync('git', ['show', `b029e51903545ef67c6143e0ac0766ce8b03472c:${path}`], { cwd: repo }));
  report.protectedFiles.push({ path, sha256: hash(current), matchesBase: true });
}
const geometries = new Set(), materials = new Set();
for (const gltf of [model, fit]) gltf.scene.traverse(n => {
  if (n.geometry) geometries.add(n.geometry);
  for (const m of Array.isArray(n.material) ? n.material : n.material ? [n.material] : []) materials.add(m);
});
let sharedDisposeEvents = 0;
for (const object of [...geometries, ...materials]) object.addEventListener('dispose', () => sharedDisposeEvents++);
function resourceBytes() {
  return JSON.stringify({
    geometry: [...geometries].map(g => ({
      name: g.name,
      attributes: Object.entries(g.attributes).map(([name, a]) => ({ name, itemSize: a.itemSize, normalized: a.normalized, bytes: hash(Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength)) })),
      index: g.index ? hash(Buffer.from(g.index.array.buffer, g.index.array.byteOffset, g.index.array.byteLength)) : null,
      groups: g.groups,
    })),
    materials: [...materials].map(m => m.toJSON()),
  });
}
const originalResources = resourceBytes();
const createdMixers = [], clonedRoots = [];
let updateCalls = 0;
const monitoredT = { ...T, AnimationMixer: class extends T.AnimationMixer {
  constructor(root) { super(root); createdMixers.push(this); }
  update(dt) { updateCalls++; return super.update(dt); }
} };
const cloneSkeleton = root => { const result = clone(root); clonedRoots.push(result); return result; };
const config = { fadeSeconds: 0.085 };
let session;
function oracle() {
  const root = clone(model.scene), mixer = new T.AnimationMixer(root);
  const effectMount = sourceMount.clone(true); effectMount.visible = false;
  root.getObjectByName('Muzzle').add(effectMount);
  const effectMixer = new T.AnimationMixer(effectMount);
  const effectAction = effectMixer.clipAction(burstClip).setLoop(T.LoopOnce, 1);
  effectAction.clampWhenFinished = true;
  const actions = new Map(clips.map(name => {
    const a = mixer.clipAction(model.animations.find(c => c.name === name));
    a.setLoop(['Idle', 'Run'].includes(name) ? T.LoopRepeat : T.LoopOnce, Infinity);
    a.clampWhenFinished = !['Idle', 'Run'].includes(name);
    return [name, a];
  }));
  let current = 'Idle';
  actions.get('Idle').reset().setEffectiveWeight(1).play();
  mixer.update(0); root.updateMatrixWorld(true);
  return { root, mixer, actions, effectMount, effectMixer, select(name) {
    if (name === current) return;
    actions.get(current).fadeOut(config.fadeSeconds);
    actions.get(name).reset().setEffectiveWeight(1).fadeIn(config.fadeSeconds).play();
    current = name;
    mixer.update(0); root.updateMatrixWorld(true);
  }, triggerBurst() {
    effectAction.reset().play(); effectMount.visible = true; effectMixer.update(0); root.updateMatrixWorld(true);
  }, advance(dt, paused) {
    if (!paused) mixer.update(dt);
    effectMixer.update(dt); root.updateMatrixWorld(true);
  }, reset() {
    mixer.stopAllAction(); current = 'Idle'; actions.get('Idle').reset().setEffectiveWeight(1).play();
    effectMixer.stopAllAction(); effectMount.visible = false;
    mixer.update(0); root.updateMatrixWorld(true);
  } };
}
const native = oracle();
function owner() { return session.getOwnedResources(); }
function compareNative(name) {
  const refs = owner(), snap = session.inspect();
  comparePose(refs.characterRoot, native.root);
  comparePose(refs.effectMount, native.effectMount, false);
  close(refs.characterMixer.time, native.mixer.time);
  close(refs.effectMixer.time, native.effectMixer.time);
  for (const entry of snap.actions) {
    const action = native.actions.get(entry.clip);
    close(entry.time, action.time); close(entry.effectiveWeight, action.getEffectiveWeight());
    assert.equal(entry.running, action.isRunning()); assert.equal(entry.paused, action.paused); assert.equal(entry.enabled, action.enabled);
  }
  report.samples[name] = snap;
}
function rejection(fn) {
  const before = JSON.stringify({ snapshot: session.inspect(), pose: pose(owner().characterRoot), fx: pose(owner().effectMount) });
  const resources = owner();
  assert.throws(fn);
  assert.equal(JSON.stringify({ snapshot: session.inspect(), pose: pose(owner().characterRoot), fx: pose(owner().effectMount) }), before);
  const after = owner();
  for (const name of Object.keys(resources)) assert.equal(after[name], resources[name]);
}
function stats(mixer) {
  return { actions: { total: mixer.stats.actions.total, inUse: mixer.stats.actions.inUse }, bindings: { total: mixer.stats.bindings.total, inUse: mixer.stats.bindings.inUse }, controls: { total: mixer.stats.controlInterpolants.total, inUse: mixer.stats.controlInterpolants.inUse } };
}
try {
  session = helper.createSingleRigReviewSession(monitoredT, model, fit, config, { cloneSkeleton });
  const retained = owner();
  check('Construction owns exactly one cloned skeleton and two distinct animation mixers', () => {
    assert.equal(clonedRoots.length, 1); assert.equal(createdMixers.length, 2);
    assert.equal(retained.characterRoot, clonedRoots[0]);
    assert.notEqual(retained.characterRoot, model.scene);
    assert.notEqual(retained.characterMixer, retained.effectMixer);
    assert.equal(retained.effectMount.parent, retained.characterRoot.getObjectByName('Muzzle'));
    assert.deepEqual(session.inspect().resources, { characterRigCount: 1, characterMixerCount: 1, effectMixerCount: 1, totalMixerCount: 2, mountCount: 1, rootChildCount: 1 });
  });
  check('Initial Idle pose and native action clocks agree with an independent native mixer', () => compareNative('initialIdle'));
  session.selectClip('Run'); native.select('Run'); session.advance(0.23); native.advance(0.23, false);
  check('Run after native fade agrees across all character local/world transforms', () => compareNative('run'));
  const sameBefore = JSON.stringify(session.inspect()); session.selectClip('Run');
  check('Selecting the same clip is a no-op rather than a retrigger', () => assert.equal(JSON.stringify(session.inspect()), sameBefore));
  session.selectClip('Shoot'); native.select('Shoot'); session.advance(0.025); native.advance(0.025, false);
  check('Native Run to Shoot crossfade agrees with the independent mixer', () => compareNative('shootCrossfade'));
  session.triggerBurst(); native.triggerBurst(); session.advance(0.035); native.advance(0.035, false);
  check('Manual MuzzleBurst uses the unchanged source duration and follows native character pose', () => {
    compareNative('activeBurst'); close(session.inspect().burst.durationSeconds, burstClip.duration);
    assert.ok(session.inspect().burst.visible); close(session.inspect().effect.axisDot, 1, 2e-7);
    close(session.inspect().effect.lateralOffsetM, 0, 2e-7); close(session.inspect().effect.forwardOffsetM, 0.002, 2e-7);
  });
  const prePause = session.inspect(), rawPause = pose(retained.characterRoot, true);
  session.advance(0.04, { paused: true }); native.advance(0.04, true);
  const midPause = session.inspect(); session.advance(0.3, { paused: true }); native.advance(0.3, true);
  check('Paused authored clock/fade/pose stay fixed while an active source burst expires', () => {
    compareNative('pausedExpired'); assert.deepEqual(pose(retained.characterRoot, true), rawPause);
    assert.equal(midPause.characterMixerTime, prePause.characterMixerTime); assert.deepEqual(midPause.actions, prePause.actions);
    assert.ok(midPause.burst.timeSeconds > prePause.burst.timeSeconds); assert.ok(midPause.burst.visible);
    assert.equal(session.inspect().burst.visible, false);
  });
  session.advance(0.02); native.advance(0.02, false);
  check('Resume continues the same action and mixer without an implicit burst', () => { compareNative('resumed'); assert.equal(session.inspect().burst.visible, false); });
  const beforeReads = JSON.stringify(session.inspect()), rawBeforeReads = JSON.stringify({ character: pose(retained.characterRoot), effect: pose(retained.effectMount), cm: retained.characterMixer.time, fm: retained.effectMixer.time });
  const calls = updateCalls;
  const originalMatrixUpdate = T.Object3D.prototype.updateWorldMatrix;
  let matrixUpdateCalls = 0;
  T.Object3D.prototype.updateWorldMatrix = function (...args) { matrixUpdateCalls++; return originalMatrixUpdate.apply(this, args); };
  try { for (let i = 0; i < 1000; i++) { plain(session.inspect()); assert.equal(JSON.stringify(session.inspect()), beforeReads); } }
  finally { T.Object3D.prototype.updateWorldMatrix = originalMatrixUpdate; }
  const altered = session.inspect(); altered.actions[0].time = 999; altered.markers.Muzzle[0] = 999; altered.characterRootMatrix[0] = 999; altered.burst.timeSeconds = 999; altered.resources.totalMixerCount = 999;
  check('One thousand inspect reads and nested consumer writes cannot tick or mutate owned state', () => {
    assert.equal(updateCalls, calls); assert.equal(JSON.stringify(session.inspect()), beforeReads);
    assert.equal(matrixUpdateCalls, 0);
    assert.equal(JSON.stringify({ character: pose(retained.characterRoot), effect: pose(retained.effectMount), cm: retained.characterMixer.time, fm: retained.effectMixer.time }), rawBeforeReads);
  });
  const triggerCount = session.inspect().burst.triggerCount;
  for (let i = 0; i < 4; i++) { session.triggerBurst(); native.triggerBurst(); session.advance(0.01, { paused: true }); native.advance(0.01, true); }
  check('Repeated explicit bursts rewind only the existing effect resources', () => {
    assert.equal(session.inspect().burst.triggerCount, triggerCount + 4);
    assert.equal(createdMixers.length, 2); assert.equal(clonedRoots.length, 1);
    for (const [name, ref] of Object.entries(retained)) assert.equal(owner()[name], ref);
    compareNative('retriggeredWhilePaused');
  });
  check('Invalid commands reject before mutation', () => {
    for (const name of ['Missing', '', null, 1]) rejection(() => session.selectClip(name));
    for (const dt of [-1, NaN, Infinity, '0.1']) rejection(() => session.advance(dt));
    rejection(() => session.advance(0.1, { paused: 'yes' }));
  });
  const clockBeforeReset = retained.characterMixer.time;
  session.reset(); native.reset();
  check('Reset retains real resources/global clock while resetting Idle local time, fades and cue', () => {
    for (const [name, ref] of Object.entries(retained)) assert.equal(owner()[name], ref);
    close(retained.characterMixer.time, clockBeforeReset); compareNative('reset');
    assert.equal(session.inspect().selectedClip, 'Idle'); assert.equal(session.inspect().burst.visible, false);
    const active = session.inspect().actions.filter(a => a.running); assert.equal(active.length, 1); assert.equal(active[0].clip, 'Idle'); close(active[0].time, 0); close(active[0].effectiveWeight, 1);
  });
  for (let i = 0; i < 20; i++) {
    session.selectClip('Dash'); session.advance(0.01); session.triggerBurst(); session.reset();
  }
  check('Twenty reset cycles keep exactly the original rig, mount and two mixers', () => {
    assert.equal(createdMixers.length, 2); assert.equal(clonedRoots.length, 1);
    for (const [name, ref] of Object.entries(retained)) assert.equal(owner()[name], ref);
    assert.equal(session.inspect().resources.totalMixerCount, 2);
  });
  session.selectClip('Shoot'); session.advance(2);
  check('A native one-shot clamps at its authored end without implicit clip switching', () => {
    const shoot = session.inspect().actions.find(a => a.clip === 'Shoot');
    close(shoot.time, model.animations.find(c => c.name === 'Shoot').duration); assert.equal(shoot.paused, true); assert.equal(shoot.running, false); assert.equal(session.inspect().selectedClip, 'Shoot');
  });
  const cachedBefore = { character: stats(retained.characterMixer), effect: stats(retained.effectMixer) };
  session.dispose();
  check('Dispose clears actual owned mixer caches and detaches actual character and mount', () => {
    for (const mixer of [retained.characterMixer, retained.effectMixer]) {
      assert.equal(mixer.stats.actions.total, 0); assert.equal(mixer.stats.actions.inUse, 0); assert.equal(mixer.stats.bindings.total, 0); assert.equal(mixer.stats.bindings.inUse, 0); assert.equal(mixer.stats.controlInterpolants.inUse, 0);
    }
    assert.equal(retained.characterRoot.parent, null); assert.equal(retained.effectMount.parent, null); assert.equal(retained.effectMount.visible, false); assert.equal(session.rootGroup.children.length, 0);
    assert.equal(session.inspect().state, 'disposed'); assert.equal(session.inspect().resources.totalMixerCount, 0);
  });
  const disposed = JSON.stringify(session.inspect()); session.dispose();
  check('Dispose is idempotent and subsequent mutation commands are terminal rejections', () => {
    assert.equal(JSON.stringify(session.inspect()), disposed);
    for (const fn of [() => session.selectClip('Run'), () => session.triggerBurst(), () => session.advance(0), () => session.reset()]) assert.throws(fn);
    assert.equal(JSON.stringify(session.inspect()), disposed); plain(session.inspect());
  });
  check('Missing clips, invalid fade/revision and missing dependencies reject before cloning', () => {
    let clones = 0; const noClone = root => { clones++; return clone(root); };
    for (const fadeSeconds of [0, -1, NaN, Infinity, '0.085'])
      assert.throws(() => helper.createSingleRigReviewSession(T, model, fit, { fadeSeconds }, { cloneSkeleton: noClone }));
    assert.throws(() => helper.createSingleRigReviewSession({ ...T, REVISION: '187' }, model, fit, config, { cloneSkeleton: noClone }));
    assert.throws(() => helper.createSingleRigReviewSession(T, model, fit, config, {}));
    assert.throws(() => helper.createSingleRigReviewSession(T, { ...model, animations: model.animations.filter(c => c.name !== 'Shoot') }, fit, config, { cloneSkeleton: noClone }));
    assert.equal(clones, 0);
  });
  check('Rejected clone ownership cannot detach an unowned parented source character', () => {
    const fixture = { ...model, scene: clone(model.scene) }, parent = new T.Group();
    parent.add(fixture.scene);
    const before = JSON.stringify(pose(parent));
    assert.throws(() => helper.createSingleRigReviewSession(T, fixture, fit, config, { cloneSkeleton: root => root }));
    assert.equal(fixture.scene.parent, parent); assert.equal(JSON.stringify(pose(parent)), before);
  });
  check('Rejected fitted mount ownership preserves the unowned source mount hierarchy', () => {
    const fixture = { ...fit, scene: clone(fit.scene) }, mount = fixture.scene.getObjectByName('Fit_MuzzleMount');
    const parent = mount.parent; const before = JSON.stringify(pose(fixture.scene));
    mount.clone = () => mount;
    assert.throws(() => helper.createSingleRigReviewSession(T, model, fixture, config, { cloneSkeleton: clone }));
    assert.equal(mount.parent, parent); assert.equal(JSON.stringify(pose(fixture.scene)), before);
  });
  check('Post-binding effect construction failure releases the actual partial roots and both mixer caches', () => {
    const mixers = [], roots = [];
    const faultT = { ...T, AnimationMixer: class extends T.AnimationMixer {
      constructor(root) { super(root); mixers.push(this); }
      clipAction(...args) {
        const action = super.clipAction(...args);
        if (this.getRoot().name === 'Fit_MuzzleMount') throw new Error('Reviewer injected effect clipAction fault');
        return action;
      }
    } };
    assert.throws(() => helper.createSingleRigReviewSession(faultT, model, fit, config, { cloneSkeleton: root => { const result = clone(root); roots.push(result); return result; } }), /Reviewer injected/);
    assert.equal(roots.length, 1); assert.equal(mixers.length, 2); assert.equal(roots[0].parent, null);
    assert.equal(mixers[1].getRoot().parent, null); assert.equal(mixers[1].getRoot().visible, false);
    for (const mixer of mixers) { assert.equal(mixer.stats.actions.total, 0); assert.equal(mixer.stats.bindings.total, 0); assert.equal(mixer.stats.controlInterpolants.inUse, 0); }
  });
  check('Shared source clips/TRS/resources and source GLB bytes remain unchanged', () => {
    assert.equal(sourceState(), originalState); assert.equal(resourceBytes(), originalResources); assert.equal(sharedDisposeEvents, 0);
  });
  assert.equal(hash(await readFile(modelPath)), report.inputs.model.sha256); assert.equal(hash(await readFile(fitPath)), report.inputs.fittedEffect.sha256);
  for (const { path, sha256 } of report.protectedFiles) assert.equal(hash(await readFile(join(repo, path))), sha256);
  report.resources = { createdCharacterClones: clonedRoots.length, createdMixers: createdMixers.length, resetCycles: 20, sourceGeometriesObserved: geometries.size, sourceMaterialsObserved: materials.size, sharedDisposeEvents, cachedBefore, cachedAfter: { character: stats(retained.characterMixer), effect: stats(retained.effectMixer) } };
  report.status = 'PASS';
} catch (error) {
  report.status = 'FAIL'; report.error = { message: error.message, stack: error.stack }; process.exitCode = 1;
} finally {
  session?.dispose(); native.mixer.stopAllAction(); native.mixer.uncacheRoot(native.root); native.effectMixer.stopAllAction(); native.effectMixer.uncacheRoot(native.effectMount);
  await writeFile(join(output, 'review-report.json'), `${JSON.stringify(report, null, 2)}\n`);
}
console.log(JSON.stringify({ status: report.status, checks: report.checks.length, error: report.error?.message, report: join(output, 'review-report.json') }));
