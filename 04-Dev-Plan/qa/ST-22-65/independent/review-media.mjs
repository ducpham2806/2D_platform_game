import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const [repoArg, mediaArg, outputArg] = process.argv.slice(2);
assert.ok(repoArg && mediaArg && outputArg, 'Usage: node review-media.mjs REPO MEDIA EXTERNAL_OUTPUT');
const repo = resolve(repoArg), media = resolve(mediaArg), output = resolve(outputArg);
assert.ok(output !== repo && !output.startsWith(repo + '/'), 'External review output required');
await mkdir(output, { recursive: true });
const game = join(repo, 'game'), prefix = '05-Assets/prototype-3d/review/kai-unit-k/';
const { devices } = createRequire(join(game, 'package.json'))('playwright');
const [T, { GLTFLoader }, { clone }] = await Promise.all([
  import(pathToFileURL(join(game, 'node_modules/three/build/three.module.js'))),
  import(pathToFileURL(join(game, 'node_modules/three/examples/jsm/loaders/GLTFLoader.js'))),
  import(pathToFileURL(join(game, 'node_modules/three/examples/jsm/utils/SkeletonUtils.js'))),
]);
const hash = b => createHash('sha256').update(b).digest('hex');
const reportBytes = await readFile(join(media, 'render-report.json'));
const parent = JSON.parse(reportBytes);
const inputFiles = {
  helper: join(repo, prefix, 'single-rig-study/single-rig-review-session.mjs'),
  recipe: join(repo, prefix, 'single-rig-study/single-rig-scenarios.json'),
  renderer: join(repo, '04-Dev-Plan/qa/ST-22-65/render-single-rig.mjs'),
  model: join(repo, prefix, 'land-plant-study/Unit-K-Land-Plant-draft.glb'),
  fit: join(repo, prefix, 'vfx-fit-study/Unit-K-VFX-fit-study.glb'),
  three: join(game, 'node_modules/three/build/three.module.js'),
  loader: join(game, 'node_modules/three/examples/jsm/loaders/GLTFLoader.js'),
  skeleton: join(game, 'node_modules/three/examples/jsm/utils/SkeletonUtils.js'),
};
const bytes = Object.fromEntries(await Promise.all(Object.entries(inputFiles).map(async ([key, file]) => [key, await readFile(file)])));
for (const [key, b] of Object.entries(bytes)) assert.equal(hash(b), parent.inputHashes[key]);
const loader = new GLTFLoader();
const load = b => loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '');
const [gltf, fit] = await Promise.all([load(bytes.model), load(bytes.fit)]);
const required = ['Idle', 'Run', 'Jump', 'Fall', 'Land', 'Dash', 'Shoot'];
const nodeNames = ['Muzzle', 'Pelvis', 'FootL', 'FootR', 'ArmR', 'ForearmR'];
const sourceMount = fit.scene.getObjectByName('Fit_MuzzleMount');
const burst = fit.animations.find(c => c.name === 'MuzzleBurst');
const mountLocal = new T.Matrix4().compose(sourceMount.position, sourceMount.quaternion, sourceMount.scale);
const report = {
  status: 'RUNNING', parentReportSha256: hash(reportBytes), inputHashes: parent.inputHashes,
  scope: 'Independent native Three replay of actual browser receipts, raw node/mount alignment, two UI traces and selected encoded frames. Visual notes are recorded separately in review.md.',
  checks: [], raw: { rows: 0, characterNodes: 0, sampledVertices: 0, maxNodeResidual: 0, maxMountResidual: 0, maxReceiptResidual: 0, maxBoundsResidual: 0 }, encoded: {}, ui: [], media: [], limits: [
    'One fixed-root native full-body study; not ST55 retiming/ST56 partial overlay/ST61 taper/ST63 multi-rig motion equivalence.',
    'Full source burst duration ~0.20s differs from production primitive cue0.09s; no gameplay fire/cadence policy.',
    'Raw effect mount alignment plus captured animated effect fields do not prove continuous art/contact/aim acceptance or performance.',
    'Disposed blank scene and Node cache checks do not prove GPU release, GC or browser BFcache/history cleanup.',
  ],
};
const near = (a, b, which = 'maxReceiptResidual') => {
  const delta = Math.abs(a - b); report.raw[which] = Math.max(report.raw[which], delta);
  assert.ok(delta <= 2e-10, `${which}: ${a} vs ${b}`);
};
const array = (a, b, which) => { assert.equal(a.length, b.length); for (let i = 0; i < a.length; i++) near(a[i], b[i], which); };
const check = (name, fn) => { fn(); report.checks.push({ name, status: 'PASS' }); };
function native() {
  const root = clone(gltf.scene), mixer = new T.AnimationMixer(root);
  const actions = new Map(required.map(name => {
    const action = mixer.clipAction(gltf.animations.find(c => c.name === name));
    if (!['Idle', 'Run'].includes(name)) { action.setLoop(T.LoopOnce, 1); action.clampWhenFinished = true; }
    return [name, action];
  }));
  const mount = sourceMount.clone(true); mount.visible = false; root.getObjectByName('Muzzle').add(mount);
  const effectMixer = new T.AnimationMixer(mount), effectAction = effectMixer.clipAction(burst).setLoop(T.LoopOnce, 1);
  effectAction.clampWhenFinished = true;
  let selected = 'Idle', active = true, paused = false, cursor = 0, lastFrame = -1, nextOp = 0, fxTime = 0, fxVisible = false, triggerCount = 0;
  actions.get('Idle').reset().setEffectiveWeight(1).play(); mixer.update(0); root.updateWorldMatrix(true, true);
  function tick(dt) {
    if (!active) return;
    if (!paused) mixer.update(dt);
    effectMixer.update(dt);
    if (fxVisible) { fxTime = Math.min(burst.duration, fxTime + dt); fxVisible = fxTime < burst.duration; }
    mount.visible = fxVisible; root.updateWorldMatrix(true, true);
  }
  function operation(command) {
    if (command.op === 'pause') paused = command.value;
    if (command.op === 'clip' && selected !== command.value) {
      actions.get(selected).fadeOut(0.085);
      actions.get(command.value).reset().fadeIn(0.085).play(); selected = command.value;
      mixer.update(0); root.updateWorldMatrix(true, true);
    }
    if (command.op === 'burst') {
      effectAction.reset().play(); effectMixer.update(0); fxTime = 0; fxVisible = true; triggerCount++;
      mount.visible = true; root.updateWorldMatrix(true, true);
    }
    if (command.op === 'reset') {
      mixer.stopAllAction(); actions.get('Idle').reset().setEffectiveWeight(1).play(); effectMixer.stopAllAction(); selected = 'Idle';
      fxVisible = false; fxTime = 0; triggerCount = 0; mixer.update(0); mount.visible = false; root.updateWorldMatrix(true, true);
    }
    if (command.op === 'dispose') { active = false; selected = null; fxVisible = false; fxTime = 0; triggerCount = 0; mixer.stopAllAction(); effectMixer.stopAllAction(); }
  }
  return { root, mixer, mount, effectMixer, at(index) {
    for (let frame = lastFrame + 1; frame <= index; frame++) {
      const target = frame / 30;
      while (nextOp < parent.schedule.length && parent.schedule[nextOp].time <= target) {
        const command = parent.schedule[nextOp++]; tick(command.time - cursor); cursor = command.time; operation(command);
      }
      tick(target - cursor); cursor = target;
    }
    lastFrame = index;
    return { active, selected, paused, fxTime, fxVisible, triggerCount, actions };
  }, close() { mixer.stopAllAction(); mixer.uncacheRoot(root); effectMixer.stopAllAction(); effectMixer.uncacheRoot(mount); } };
}
try {
  check('Parent final capture passes and uses the reviewed immutable source/helper/Three bytes', () => {
    assert.equal(parent.status, 'PASS'); assert.deepEqual(parent.errors, []); assert.equal(T.REVISION, '170');
    assert.equal(parent.frames.length, 81); assert.equal(parent.frames.filter(f => f.mode === 'touch').length, 2);
  });
  const replay = native();
  for (const [mode, rows] of [['pc', parent.frames.filter(f => !f.mode)], ['touch', parent.frames.filter(f => f.mode === 'touch')]]) {
    const actor = mode === 'pc' ? replay : native();
    for (const row of rows) {
      const expected = actor.at(row.frame), receipt = row.receipt; report.raw.rows++;
      assert.equal(receipt.state === 'active', expected.active); assert.equal(receipt.selectedClip, expected.selected);
      assert.equal(row.paused, expected.paused); assert.equal(receipt.burst.visible, expected.fxVisible);
      assert.equal(receipt.burst.triggerCount, expected.triggerCount); near(receipt.burst.timeSeconds, expected.fxTime);
      near(receipt.burst.durationSeconds, burst.duration);
      if (!expected.active) { assert.equal(row.raw, null); assert.equal(receipt.resources.totalMixerCount, 0); continue; }
      near(receipt.characterMixerTime, actor.mixer.time); near(receipt.effectMixerTime, actor.effectMixer.time);
      assert.equal(receipt.resources.characterRigCount, 1); assert.equal(receipt.resources.characterMixerCount, 1); assert.equal(receipt.resources.effectMixerCount, 1); assert.equal(receipt.resources.totalMixerCount, 2);
      array(row.raw.characterMatrix, actor.root.matrixWorld.toArray(), 'maxNodeResidual');
      for (const name of nodeNames) {
        const actual = row.raw.nodes[name], expectedNode = actor.root.getObjectByName(name); report.raw.characterNodes++;
        array(actual.position, expectedNode.position.toArray(), 'maxNodeResidual'); array(actual.quaternion, expectedNode.quaternion.toArray(), 'maxNodeResidual');
        array(actual.scale, expectedNode.scale.toArray(), 'maxNodeResidual'); array(actual.worldMatrix, expectedNode.matrixWorld.toArray(), 'maxNodeResidual');
        if (receipt.markers[name]) array(receipt.markers[name], actual.worldMatrix.slice(12, 15), 'maxReceiptResidual');
      }
      array(receipt.muzzleWorldMatrix, row.raw.nodes.Muzzle.worldMatrix, 'maxReceiptResidual');
      const expectedMount = new T.Matrix4().fromArray(row.raw.nodes.Muzzle.worldMatrix).multiply(mountLocal);
      array(row.raw.effectMatrix, expectedMount.toArray(), 'maxMountResidual'); array(row.raw.effectMatrix, actor.mount.matrixWorld.toArray(), 'maxMountResidual');
      array(receipt.effect.mountWorldMatrix, row.raw.effectMatrix, 'maxReceiptResidual');
      for (const action of receipt.actions) {
        const nativeAction = expected.actions.get(action.clip);
        near(action.time, nativeAction.time); near(action.effectiveWeight, nativeAction.getEffectiveWeight());
        assert.equal(action.enabled, nativeAction.enabled); assert.equal(action.paused, nativeAction.paused); assert.equal(action.running, nativeAction.isRunning());
      }
      assert.ok(row.raw.effectLocal, 'Animated source effect TRS must be captured');
      const effectNode = actor.mount.getObjectByName('UnitK_MuzzleVFX');
      for (const key of ['position', 'quaternion', 'scale']) array(row.raw.effectLocal[key], effectNode[key].toArray(), 'maxNodeResidual');
      array(row.raw.effectLocal.worldMatrix, effectNode.matrixWorld.toArray(), 'maxNodeResidual');
      assert.equal(row.raw.effectLocal.visible, effectNode.visible);
      assert.equal(row.raw.effectMountVisible, expected.fxVisible);
      const bounds = new T.Box3(), p = new T.Vector3(); let vertices = 0;
      actor.root.traverseVisible(node => {
        if (!node.isMesh) return;
        if (node.isSkinnedMesh) node.skeleton.update();
        for (let i = 0; i < node.geometry.attributes.position.count; i++) {
          p.fromBufferAttribute(node.geometry.attributes.position, i);
          if (node.isSkinnedMesh) node.applyBoneTransform(i, p);
          p.applyMatrix4(node.matrixWorld); bounds.expandByPoint(p); vertices++;
        }
      });
      assert.equal(row.raw.visibleBounds.vertices, vertices); report.raw.sampledVertices += vertices;
      array(row.raw.visibleBounds.worldMin, bounds.min.toArray(), 'maxBoundsResidual'); array(row.raw.visibleBounds.worldMax, bounds.max.toArray(), 'maxBoundsResidual');
      const viewport = mode === 'pc' ? { width: 960, height: 576 } : devices['Pixel 7 landscape'].viewport;
      const camera = new T.PerspectiveCamera(34, (viewport.width - 224) / (viewport.height - 116), 0.05, 40);
      camera.position.set(3.2, 2.05, 4.8); camera.lookAt(0, 0.87, 0); camera.updateMatrixWorld(true);
      const projected = new T.Box3();
      for (const x of [bounds.min.x, bounds.max.x]) for (const y of [bounds.min.y, bounds.max.y]) for (const z of [bounds.min.z, bounds.max.z]) projected.expandByPoint(new T.Vector3(x, y, z).project(camera));
      array(row.raw.visibleBounds.ndcMin, projected.min.toArray(), 'maxBoundsResidual'); array(row.raw.visibleBounds.ndcMax, projected.max.toArray(), 'maxBoundsResidual');
      for (const n of [...projected.min.toArray(), ...projected.max.toArray()]) assert.ok(n >= -1 && n <= 1, 'Visible bounds remain in the stage viewport');
    }
    actor.close();
  }
  report.checks.push({ name: 'All81 browser rows: independent native clocks/actions, six raw nodes, animated source FX, fitted mount and visible skinned/projection bounds', status: 'PASS' });
  check('PC and touch real button traces demonstrate an active burst expiring while the authored clock is held', () => {
    assert.equal(parent.ui.length, 2);
    for (const ui of parent.ui) {
      assert.equal(ui.status, 'PASS'); assert.equal(ui.running.selectedClip, 'Run'); assert.ok(ui.paused.burst.visible); assert.ok(ui.held.burst.visible);
      assert.equal(ui.held.characterMixerTime, ui.paused.characterMixerTime); assert.equal(ui.expired.characterMixerTime, ui.paused.characterMixerTime);
      assert.deepEqual(ui.held.actions, ui.paused.actions); assert.ok(ui.held.burst.timeSeconds > ui.paused.burst.timeSeconds); assert.equal(ui.expired.burst.visible, false);
      assert.equal(ui.retry.characterMixerTime, ui.expired.characterMixerTime); assert.equal(ui.retry.selectedClip, 'Idle'); assert.equal(ui.retry.burst.visible, false); assert.equal(ui.retry.resources.totalMixerCount, 2);
      assert.equal(ui.disposed.resources.totalMixerCount, 0);
      report.ui.push({ mode: ui.mode, pausedClock: ui.paused.characterMixerTime, heldClock: ui.held.characterMixerTime, expiredClock: ui.expired.characterMixerTime, burstBefore: ui.paused.burst.timeSeconds, burstHeld: ui.held.burst.timeSeconds, expiredVisible: ui.expired.burst.visible });
    }
  });
  const movie = join(media, 'single-rig-preview.mp4');
  const movieBytes = await readFile(movie);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,nb_read_frames,r_frame_rate', '-of', 'json', movie], { encoding: 'utf8' })).streams[0];
  check('Encoded movie is independently counted as79 H264 frames at960x576/30fps with monotonic PTS', () => {
    assert.equal(probe.codec_name, 'h264'); assert.equal(probe.nb_read_frames, '79'); assert.equal(probe.width, 960); assert.equal(probe.height, 576); assert.equal(probe.r_frame_rate, '30/1');
    const pts = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=best_effort_timestamp_time', '-of', 'json', movie], { encoding: 'utf8' })).frames;
    assert.equal(pts.length, 79); pts.forEach((f, i) => assert.ok(Math.abs(Number(f.best_effort_timestamp_time) - i / 30) <= 1e-6));
    report.encoded = { ...probe, ptsCount: pts.length, sha256: hash(movieBytes) };
  });
  for (const [frame, name] of [[0, 'idle'], [26, 'paused-burst'], [31, 'paused-expired'], [45, 'retrigger'], [54, 'retry'], [72, 'disposed']]) {
    const file = join(media, `pc-${name}.png`);
    assert.equal(hash(await readFile(file)), hash(await readFile(join(media, 'frames', String(frame).padStart(3, '0') + '.png'))));
    const result = spawnSync('ffmpeg', ['-v', 'info', '-i', movie, '-i', file, '-filter_complex', `[0:v]select=eq(n\\,${frame}),setpts=PTS-STARTPTS[frame];[frame][1:v]ssim[out]`, '-map', '[out]', '-frames:v', '1', '-f', 'null', '-'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const ssim = Number(result.stderr.match(/All:([0-9.]+)/)?.[1]); assert.ok(ssim >= 0.985, `Encoded still SSIM ${ssim}`);
    report.media.push({ file: `pc-${name}.png`, sha256: hash(await readFile(file)), frame, encodedSsim: ssim });
  }
  for (const name of ['touch-paused-burst.png', 'touch-retry.png']) report.media.push({ file: name, sha256: hash(await readFile(join(media, name))) });
  report.checks.push({ name: 'Six PC stills match their raw frame files and selected encoded frames; two touch captures retained', status: 'PASS' });
  report.status = 'PASS';
} catch (error) {
  report.status = 'FAIL'; report.error = { message: error.message, stack: error.stack }; process.exitCode = 1;
}
await writeFile(join(output, 'media-review.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, checks: report.checks.length, rows: report.raw.rows, error: report.error?.message }));
