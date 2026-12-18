import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const [repoArg, mediaArg, outArg] = process.argv.slice(2);
assert(repoArg && mediaArg && outArg, "REPO MEDIA EXTERNAL_OUTPUT");
const repo = resolve(repoArg),
  media = resolve(mediaArg),
  out = resolve(outArg);
assert(out !== repo && !out.startsWith(repo + "/"));
await mkdir(out, { recursive: true });
const game = join(repo, "game"),
  prefix = "05-Assets/prototype-3d/review/kai-unit-k/";
const [{ devices }, T, { GLTFLoader }, { clone }] = await Promise.all([
  Promise.resolve(createRequire(join(game, "package.json"))("playwright")),
  import(pathToFileURL(join(game, "node_modules/three/build/three.module.js"))),
  import(
    pathToFileURL(
      join(game, "node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
    )
  ),
  import(
    pathToFileURL(
      join(game, "node_modules/three/examples/jsm/utils/SkeletonUtils.js"),
    )
  ),
]);
const hash = (b) => createHash("sha256").update(b).digest("hex"),
  parentBytes = await readFile(join(media, "render-report.json")),
  parent = JSON.parse(parentBytes);
const files = {
  helper: join(
    repo,
    prefix,
    "single-rig-overlay-study/single-rig-overlay-session.mjs",
  ),
  recipe: join(
    repo,
    prefix,
    "single-rig-overlay-study/single-rig-overlay-scenarios.json",
  ),
  weightHelper: join(
    repo,
    prefix,
    "shoot-overlay-study/shoot-overlay-player.mjs",
  ),
  renderer: join(repo, "04-Dev-Plan/qa/ST-22-66/render-single-rig-overlay.mjs"),
  model: join(repo, prefix, "land-plant-study/Unit-K-Land-Plant-draft.glb"),
  fit: join(repo, prefix, "vfx-fit-study/Unit-K-VFX-fit-study.glb"),
  three: join(game, "node_modules/three/build/three.module.js"),
  loader: join(game, "node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  skeleton: join(
    game,
    "node_modules/three/examples/jsm/utils/SkeletonUtils.js",
  ),
};
const bytes = {};
for (const [key, p] of Object.entries(files)) {
  bytes[key] = await readFile(p);
  assert.equal(hash(bytes[key]), parent.inputHashes[key], key + " hash");
}
const cfg = JSON.parse(bytes.recipe),
  loader = new GLTFLoader(),
  load = (b) =>
    loader.parseAsync(
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
      "",
    );
const [gltf, fit] = await Promise.all([load(bytes.model), load(bytes.fit)]),
  run = gltf.animations.find((c) => c.name === "Run"),
  shot = gltf.animations.find((c) => c.name === "Shoot"),
  burst = fit.animations.find((c) => c.name === "MuzzleBurst"),
  sourceMount = fit.scene.getObjectByName("Fit_MuzzleMount");
const mountLocal = new T.Matrix4().compose(
  sourceMount.position,
  sourceMount.quaternion,
  sourceMount.scale,
);
const report = {
  status: "RUNNING",
  parentReportSha256: hash(parentBytes),
  inputHashes: parent.inputHashes,
  scope:
    "Independent full native Run, source Shoot quaternion tracks and source FX replay of captured browser data; not helper as oracle, no motion/art/G1 acceptance.",
  checks: [],
  raw: {
    rows: 0,
    characterNodes: 0,
    sampledVertices: 0,
    maxNodeResidual: 0,
    maxMountResidual: 0,
    maxReceiptResidual: 0,
    maxBoundsResidual: 0,
  },
  ui: [],
  encoded: {},
  media: [],
  limits: [
    "Fixed-root native Run + two quaternion mask only; no retiming/carry/taper equivalence.",
    "Explicit Shoot retrigger resets beta to0 and can hard-jump Muzzle; no C0/natural-motion/gameplay policy claim.",
    "FX uses full source~.20s versus runtime cue.09s; no fireevent hookup.",
    "No GPU/GC/BFcache/performance/human/art/contact/G1 acceptance.",
  ],
};
const near = (a, b, key = "maxReceiptResidual") => {
  const d = Math.abs(a - b);
  report.raw[key] = Math.max(report.raw[key], d);
  assert.ok(d <= 2e-10, key + ": " + a + " vs " + b);
};
const array = (a, b, key) => {
  assert.equal(a.length, b.length);
  a.forEach((v, i) => near(v, b[i], key));
};
const check = (name, fn) => {
  fn();
  report.checks.push({ name, status: "PASS" });
};
const weight = (age) => {
  if (age === null || age <= 0 || age >= shot.duration) return 0;
  const smooth = (x) => {
    const u = Math.max(0, Math.min(1, x));
    return u * u * u * (10 + u * (-15 + 6 * u));
  };
  let raw = 1;
  if (age < cfg.overlayFadeInSeconds)
    raw = smooth(age / cfg.overlayFadeInSeconds);
  else if (age > shot.duration - cfg.overlayFadeOutSeconds)
    raw =
      1 -
      smooth(
        (age - (shot.duration - cfg.overlayFadeOutSeconds)) /
          cfg.overlayFadeOutSeconds,
      );
  return Math.max(0, Math.min(1, raw));
};
function native() {
  const root = clone(gltf.scene),
    mixer = new T.AnimationMixer(root),
    runAction = mixer.clipAction(run).reset().play();
  runAction.time = cfg.basePhaseSeconds;
  mixer.update(0);
  const shotRoot = clone(gltf.scene),
    shotMixer = new T.AnimationMixer(shotRoot),
    shotAction = shotMixer.clipAction(shot).setLoop(T.LoopOnce, 1);
  shotAction.clampWhenFinished = true;
  shotAction.setEffectiveWeight(0);
  const mount = sourceMount.clone(true);
  mount.visible = false;
  root.getObjectByName("Muzzle").add(mount);
  const fxMixer = new T.AnimationMixer(mount),
    fxAction = fxMixer.clipAction(burst).setLoop(T.LoopOnce, 1);
  fxAction.clampWhenFinished = true;
  let active = true,
    paused = false,
    age = null,
    fxAge = 0,
    fxVisible = false,
    shots = 0,
    bursts = 0,
    cursor = 0,
    last = -1,
    next = 0,
    beta = 0;
  function pose() {
    mixer.update(0);
    for (const name of ["ArmR", "ForearmR"]) {
      const n = root.getObjectByName(name),
        baseTrack = run.tracks.find((t) => t.name === name + ".quaternion"),
        baseQ = baseTrack
          .createInterpolant(new Float64Array(4))
          .evaluate(runAction.time),
        track = shot.tracks.find((t) => t.name === name + ".quaternion"),
        q = track
          .createInterpolant(new Float64Array(4))
          .evaluate(age === null ? 0 : Math.min(age, shot.duration)),
        mixed = [];
      if (beta <= 0) n.quaternion.fromArray(baseQ);
      else if (beta >= 1) n.quaternion.fromArray(q);
      else {
        T.Quaternion.slerpFlat(mixed, 0, baseQ, 0, q, 0, beta);
        n.quaternion.fromArray(mixed);
      }
    }
    root.updateWorldMatrix(true, true);
    root.traverse((n) => {
      if (n.isSkinnedMesh) n.skeleton.update();
    });
  }
  function tick(dt) {
    if (!active) return;
    if (!paused) {
      mixer.update(dt);
      shotMixer.update(dt);
      if (age !== null) age = Math.min(shot.duration, age + dt);
      beta = weight(age);
    }
    fxMixer.update(dt);
    if (fxVisible) {
      fxAge = Math.min(burst.duration, fxAge + dt);
      fxVisible = fxAge < burst.duration;
    }
    mount.visible = fxVisible;
    pose();
  }
  function operation(c) {
    if (c.op === "pause") paused = c.value;
    if (c.op === "shoot") {
      age = 0;
      beta = 0;
      shots++;
      shotAction.reset().setEffectiveWeight(0).play();
      shotMixer.update(0);
      pose();
    }
    if (c.op === "burst") {
      fxAction.reset().play();
      fxMixer.update(0);
      fxAge = 0;
      fxVisible = true;
      bursts++;
      mount.visible = true;
      pose();
    }
    if (c.op === "reset") {
      mixer.stopAllAction();
      runAction.reset().play();
      runAction.time = cfg.basePhaseSeconds;
      mixer.update(0);
      shotMixer.stopAllAction();
      shotAction.reset().setEffectiveWeight(0);
      fxMixer.stopAllAction();
      age = null;
      beta = 0;
      fxAge = 0;
      fxVisible = false;
      shots = bursts = 0;
      paused = false;
      mount.visible = false;
      pose();
    }
    if (c.op === "dispose") {
      active = false;
      root.removeFromParent();
      mount.removeFromParent();
      mount.visible = false;
    }
  }
  function frame(index) {
    for (let f = last + 1; f <= index; f++) {
      const t = f / 30;
      while (next < parent.schedule.length && parent.schedule[next].time <= t) {
        const c = parent.schedule[next++];
        tick(c.time - cursor);
        cursor = c.time;
        operation(c);
      }
      tick(t - cursor);
      cursor = t;
    }
    last = index;
    return {
      root,
      mixer,
      runAction,
      shotAction,
      shotMixer,
      mount,
      fxMixer,
      active,
      paused,
      age,
      beta,
      fxAge,
      fxVisible,
      shots,
      bursts,
    };
  }
  return {
    frame,
    close() {
      for (const m of [mixer, shotMixer, fxMixer]) {
        m.stopAllAction();
        m.uncacheRoot(m.getRoot());
      }
    },
  };
}
try {
  check(
    "Parent capture completed with no browser errors/warnings and all inputs pinned",
    () => {
      assert.equal(parent.status, "PASS");
      assert.deepEqual(parent.errors, []);
    },
  );
  for (const mode of ["pc", "touch"]) {
    const oracle = native(),
      rows = parent.frames.filter((r) => (r.mode ?? "pc") === mode);
    for (const row of rows) {
      const e = oracle.frame(row.frame),
        r = row.receipt;
      report.raw.rows++;
      assert.equal(r.state, e.active ? "active" : "disposed");
      if (!e.active) {
        assert.equal(row.raw, null);
        assert.equal(r.resources.totalMixerCount, 0);
        continue;
      }
      assert.equal(r.baseClip, "Run");
      assert.equal(r.resources.characterRigCount, 1);
      assert.equal(r.resources.totalMixerCount, 2);
      assert.equal(r.resources.characterActionCount, 3);
      near(r.characterMixerTime, e.mixer.time);
      near(r.effectMixerTime, e.fxMixer.time);
      near(r.shot.ageSeconds, e.age ?? 0);
      near(r.shot.weight, e.beta);
      assert.ok(r.shot.weight >= 0 && r.shot.weight <= 1);
      assert.equal(r.shot.triggerCount, e.shots);
      assert.equal(r.shot.active, e.age !== null && e.age < shot.duration);
      near(r.burst.timeSeconds, e.fxAge);
      assert.equal(r.burst.visible, e.fxVisible);
      assert.equal(r.burst.triggerCount, e.bursts);
      const names = [];
      e.root.traverse((n) => {
        if (n.isBone) names.push(n.name);
      });
      assert.deepEqual(Object.keys(row.raw.nodes), [
        ...new Set([...names, "Muzzle"]),
      ]);
      for (const [name, a] of Object.entries(row.raw.nodes)) {
        report.raw.characterNodes++;
        const n = e.root.getObjectByName(name);
        array(a.position, n.position.toArray(), "maxNodeResidual");
        array(a.quaternion, n.quaternion.toArray(), "maxNodeResidual");
        array(a.scale, n.scale.toArray(), "maxNodeResidual");
        array(a.worldMatrix, n.matrixWorld.toArray(), "maxNodeResidual");
        if (r.markers[name])
          array(r.markers[name], a.worldMatrix.slice(12, 15));
      }
      array(
        row.raw.characterMatrix,
        e.root.matrixWorld.toArray(),
        "maxNodeResidual",
      );
      array(r.characterRootMatrix, row.raw.characterMatrix);
      array(r.muzzleWorldMatrix, row.raw.nodes.Muzzle.worldMatrix);
      const expectedMount = new T.Matrix4()
        .fromArray(row.raw.nodes.Muzzle.worldMatrix)
        .multiply(mountLocal);
      array(row.raw.effectMatrix, expectedMount.toArray(), "maxMountResidual");
      array(
        row.raw.effectMatrix,
        e.mount.matrixWorld.toArray(),
        "maxMountResidual",
      );
      array(r.effect.mountWorldMatrix, row.raw.effectMatrix);
      const shotAction = e.shotAction;
      for (const action of r.actions) {
        const na = action.clip === "Shoot.arm" ? shotAction : e.runAction;
        near(action.time, na.time);
        near(
          action.effectiveWeight,
          action.clip === "Run.body"
            ? 1
            : action.clip === "Run.arm"
              ? 1 - e.beta
              : e.beta,
        );
        assert.equal(action.enabled, na.enabled);
        assert.equal(action.paused, na.paused);
        assert.equal(action.running, na.isRunning());
      }
      const fx = e.mount.getObjectByName("UnitK_MuzzleVFX");
      for (const key of ["position", "quaternion", "scale"])
        array(row.raw.effectLocal[key], fx[key].toArray(), "maxNodeResidual");
      array(
        row.raw.effectLocal.worldMatrix,
        fx.matrixWorld.toArray(),
        "maxNodeResidual",
      );
      assert.equal(row.raw.effectMountVisible, e.fxVisible);
      assert.equal(row.raw.effectLocal.visible, fx.visible);
      const bounds = new T.Box3(),
        v = new T.Vector3();
      let vertices = 0;
      e.root.traverseVisible((n) => {
        if (!n.isMesh) return;
        for (let i = 0; i < n.geometry.getAttribute("position").count; i++) {
          v.fromBufferAttribute(n.geometry.getAttribute("position"), i);
          if (n.isSkinnedMesh) n.applyBoneTransform(i, v);
          v.applyMatrix4(n.matrixWorld);
          bounds.expandByPoint(v);
          vertices++;
        }
      });
      report.raw.sampledVertices += vertices;
      assert.equal(row.raw.visibleBounds.vertices, vertices);
      array(
        row.raw.visibleBounds.worldMin,
        bounds.min.toArray(),
        "maxBoundsResidual",
      );
      array(
        row.raw.visibleBounds.worldMax,
        bounds.max.toArray(),
        "maxBoundsResidual",
      );
      const viewport =
          mode === "pc"
            ? { width: 960, height: 576 }
            : devices["Pixel 7 landscape"].viewport,
        camera = new T.PerspectiveCamera(
          34,
          (viewport.width - 224) / (viewport.height - 116),
          0.05,
          40,
        );
      camera.position.set(3.2, 2.05, 4.8);
      camera.lookAt(0, 0.87, 0);
      camera.updateMatrixWorld(true);
      const ndc = new T.Box3();
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z])
            ndc.expandByPoint(new T.Vector3(x, y, z).project(camera));
      array(
        row.raw.visibleBounds.ndcMin,
        ndc.min.toArray(),
        "maxBoundsResidual",
      );
      array(
        row.raw.visibleBounds.ndcMax,
        ndc.max.toArray(),
        "maxBoundsResidual",
      );
      for (const n of [...ndc.min.toArray(), ...ndc.max.toArray()])
        assert.ok(n >= -1 && n <= 1, "Framed visible bounds");
    }
    oracle.close();
  }
  report.checks.push({
    name: "All browser rows: independent Run+Shoot-track arms, all raw bones/Muzzle, action clocks/weights, animated FX, fitted mount and skinned projection bounds",
    status: "PASS",
  });
  check(
    "Real PC/touch explicit Step traces freeze character/shot while active source FX expires, reset and dispose",
    () => {
      assert.equal(parent.ui.length, 2);
      for (const ui of parent.ui) {
        assert.equal(ui.status, "PASS");
        assert.equal(ui.paused.burst.visible, true);
        assert.equal(ui.held.characterMixerTime, ui.paused.characterMixerTime);
        assert.equal(
          ui.expired.characterMixerTime,
          ui.paused.characterMixerTime,
        );
        assert.deepEqual(ui.held.actions, ui.paused.actions);
        assert.deepEqual(ui.held.shot, ui.paused.shot);
        assert.ok(ui.held.burst.timeSeconds > ui.paused.burst.timeSeconds);
        assert.equal(ui.expired.burst.visible, false);
        assert.equal(ui.retry.shot.active, false);
        assert.equal(ui.retry.burst.visible, false);
        assert.equal(ui.retry.resources.totalMixerCount, 2);
        assert.equal(ui.disposed.resources.totalMixerCount, 0);
        report.ui.push({
          mode: ui.mode,
          heldClock: ui.held.characterMixerTime,
          burstBefore: ui.paused.burst.timeSeconds,
          burstHeld: ui.held.burst.timeSeconds,
        });
      }
    },
  );
  const movie = join(media, "single-rig-preview.mp4"),
    mb = await readFile(movie),
    probe = JSON.parse(
      execFileSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-count_frames",
          "-select_streams",
          "v:0",
          "-show_entries",
          "stream=codec_name,width,height,nb_read_frames,r_frame_rate",
          "-of",
          "json",
          movie,
        ],
        { encoding: "utf8" },
      ),
    ).streams[0];
  check("Independent H264 frame/PTS count:79 at960x576/30fps", () => {
    assert.equal(probe.nb_read_frames, "79");
    assert.equal(probe.codec_name, "h264");
    assert.equal(probe.width, 960);
    assert.equal(probe.height, 576);
    assert.equal(probe.r_frame_rate, "30/1");
    const pts = JSON.parse(
      execFileSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-select_streams",
          "v:0",
          "-show_entries",
          "frame=best_effort_timestamp_time",
          "-of",
          "json",
          movie,
        ],
        { encoding: "utf8" },
      ),
    ).frames;
    assert.equal(pts.length, 79);
    pts.forEach((f, i) =>
      assert.ok(
        Math.abs(Number(f.best_effort_timestamp_time) - i / 30) <= 1e-6,
      ),
    );
    report.encoded = { ...probe, ptsCount: pts.length, sha256: hash(mb) };
  });
  for (const [frame, name] of [
    [0, "base-run"],
    [17, "paused-burst"],
    [22, "paused-expired"],
    [33, "retrigger"],
    [46, "returned-run"],
    [54, "retry"],
    [72, "disposed"],
  ]) {
    const file = join(media, "pc-" + name + ".png"),
      b = await readFile(file);
    assert.equal(
      hash(b),
      hash(
        await readFile(
          join(media, "frames", String(frame).padStart(3, "0") + ".png"),
        ),
      ),
    );
    const p = spawnSync(
      "ffmpeg",
      [
        "-v",
        "info",
        "-i",
        movie,
        "-i",
        file,
        "-filter_complex",
        `[0:v]select=eq(n\\,${frame}),setpts=PTS-STARTPTS[frame];[frame][1:v]ssim[out]`,
        "-map",
        "[out]",
        "-frames:v",
        "1",
        "-f",
        "null",
        "-",
      ],
      { encoding: "utf8" },
    );
    assert.equal(p.status, 0, p.stderr);
    const ssim = Number(p.stderr.match(/All:([0-9.]+)/)?.[1]);
    assert.ok(ssim >= 0.985);
    report.media.push({
      file: "pc-" + name + ".png",
      sha256: hash(b),
      frame,
      encodedSsim: ssim,
    });
  }
  for (const name of ["touch-paused-burst.png", "touch-retry.png"])
    report.media.push({
      file: name,
      sha256: hash(await readFile(join(media, name))),
    });
  report.checks.push({
    name: "Seven PC stills match raw capture files and selected encoded frames; two touch captures retained",
    status: "PASS",
  });
  report.status = "PASS";
} catch (error) {
  report.status = "FAIL";
  report.failure = String(error.stack ?? error);
  process.exitCode = 1;
}
await writeFile(
  join(out, "media-review.json"),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    status: report.status,
    checks: report.checks.length,
    raw: report.raw,
    failure: report.failure,
  }),
);
