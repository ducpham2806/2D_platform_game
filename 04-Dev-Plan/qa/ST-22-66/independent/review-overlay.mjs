import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const repo = resolve(process.argv[2] ?? "/workspace/work/2D_platform_game");
const output = process.argv[3]
  ? resolve(process.argv[3])
  : await mkdtemp(join(tmpdir(), "unit-k-mask-review-"));
assert.ok(
  output !== repo && !output.startsWith(repo + "/"),
  "External output required",
);
await mkdir(output, { recursive: true });
const game = join(repo, "game");
const study = join(
  repo,
  "05-Assets/prototype-3d/review/kai-unit-k/single-rig-overlay-study",
);
const hash = (b) => createHash("sha256").update(b).digest("hex");
const recipeFile = join(study, "single-rig-overlay-scenarios.json");
const recipe = JSON.parse(await readFile(recipeFile, "utf8"));
const [T, { GLTFLoader }, { clone }, helper] = await Promise.all([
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
  import(pathToFileURL(join(study, "single-rig-overlay-session.mjs"))),
]);
assert.equal(T.REVISION, "170");
const modelBytes = await readFile(join(repo, recipe.sourceRelative));
const fitBytes = await readFile(join(repo, recipe.vfxRelative));
assert.equal(hash(modelBytes), recipe.sourceSha256);
assert.equal(hash(fitBytes), recipe.vfxSha256);
const loader = new GLTFLoader();
const parse = (b) =>
  loader.parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
const [model, fit] = await Promise.all([parse(modelBytes), parse(fitBytes)]);
const run = model.animations.find((c) => c.name === "Run");
const shoot = model.animations.find((c) => c.name === "Shoot");
const burst = fit.animations.find((c) => c.name === "MuzzleBurst");
const mount = fit.scene.getObjectByName("Fit_MuzzleMount");
const mask = ["ArmR.quaternion", "ForearmR.quaternion"];
const config = {
  basePhaseSeconds: recipe.basePhaseSeconds,
  overlayFadeInSeconds: recipe.overlayFadeInSeconds,
  overlayFadeOutSeconds: recipe.overlayFadeOutSeconds,
  rotationMask: [...recipe.rotationMask],
};
assert.equal(config.basePhaseSeconds, 0.12);
assert.equal(config.overlayFadeInSeconds, 0.06);
assert.equal(config.overlayFadeOutSeconds, 0.08);
assert.deepEqual(config.rotationMask, mask);
const report = {
  status: "RUNNING",
  scope:
    "Independent native full Run and direct source-track quaternion interpolation; one rig overlay review only, not ST55-63 parity/art/controller/G1.",
  threeRevision: T.REVISION,
  inputs: {
    model: hash(modelBytes),
    fit: hash(fitBytes),
    helper: hash(await readFile(join(study, "single-rig-overlay-session.mjs"))),
    recipe: hash(await readFile(recipeFile)),
  },
  checks: [],
  samples: [],
  metrics: {
    maxProtectedTransformResidual: 0,
    maxFullExpectedPoseResidual: 0,
    maxProtectedSkinResidual: 0,
    maxArmQuaternionResidual: 0,
    protectedVerticesPerSample: 0,
    skinSamples: 0,
  },
};
const check = (name, fn) => {
  fn();
  report.checks.push({ name, status: "PASS" });
};
const near = (a, b, tol = 2e-12) =>
  assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
function plain(v) {
  if (v === null || ["string", "boolean"].includes(typeof v)) return;
  if (typeof v === "number") return assert.ok(Number.isFinite(v));
  assert.equal(typeof v, "object");
  assert.ok(Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype);
  Object.values(v).forEach(plain);
}
function nodes(root, excludeMount = true) {
  const out = [];
  const visit = (n) => {
    if (excludeMount && n.name === "Fit_MuzzleMount") return;
    out.push(n);
    n.children.forEach(visit);
  };
  visit(root);
  return out;
}
function nodePose(n) {
  return [
    ...n.position.toArray(),
    ...n.quaternion.toArray(),
    ...n.scale.toArray(),
    ...n.matrix.toArray(),
    ...n.matrixWorld.toArray(),
  ];
}
function state(root, excludeMount = true) {
  return JSON.stringify(
    nodes(root, excludeMount).map((n) => ({ name: n.name, pose: nodePose(n) })),
  );
}
function sourceState() {
  return JSON.stringify({
    model: state(model.scene, false),
    fit: state(fit.scene, false),
    clips: [...model.animations, ...fit.animations].map((c) => ({
      name: c.name,
      duration: c.duration,
      tracks: c.tracks.map((t) => ({
        name: t.name,
        times: [...t.times],
        values: [...t.values],
        interpolation: t.getInterpolation(),
      })),
    })),
  });
}
const sourceBefore = sourceState();
const geometries = new Set(),
  materials = new Set();
for (const g of [model, fit])
  g.scene.traverse((n) => {
    if (n.geometry) geometries.add(n.geometry);
    for (const m of [n.material].flat().filter(Boolean)) materials.add(m);
  });
const resourceState = () =>
  JSON.stringify({
    geometry: [...geometries].map((g) => ({
      attrs: Object.entries(g.attributes).map(([name, a]) => [
        name,
        hash(
          Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength),
        ),
      ]),
      index: g.index
        ? hash(
            Buffer.from(
              g.index.array.buffer,
              g.index.array.byteOffset,
              g.index.array.byteLength,
            ),
          )
        : null,
      groups: g.groups,
    })),
    materials: [...materials].map((m) => m.toJSON()),
  });
const resourceBefore = resourceState();
let sharedDisposes = 0;
for (const object of [...geometries, ...materials])
  object.addEventListener("dispose", () => sharedDisposes++);
const protectedFiles = [
  ...["kai", "terrain-kit", "verdant-kit", "verdant-scenery", "thorna"].map(
    (n) => `game/public/assets/prototype3d/${n}.glb`,
  ),
  ...["models", "view", "main", "ohmygame-playtest"].map(
    (n) => `game/src/prototype3d/${n}.ts`,
  ),
];
report.protectedFiles = protectedFiles.map((path) => {
  const b = execFileSync("git", ["show", `15def95:${path}`], { cwd: repo });
  return { path, sha256: hash(b) };
});
for (const row of report.protectedFiles)
  assert.equal(hash(await readFile(join(repo, row.path))), row.sha256);
const mixers = [],
  clones = [];
let updates = 0;
const monitoredT = {
  ...T,
  AnimationMixer: class extends T.AnimationMixer {
    constructor(root) {
      super(root);
      mixers.push(this);
    }
    update(dt) {
      updates++;
      return super.update(dt);
    }
  },
};
const cloner = (root) => {
  const r = clone(root);
  clones.push(r);
  return r;
};
const create = (
  C = monitoredT,
  m = model,
  f = fit,
  c = config,
  cloneFn = cloner,
) =>
  helper.createSingleRigOverlaySession(C, m, f, c, { cloneSkeleton: cloneFn });
let session = create();
const owned = session.getOwnedResources();
const baseRoot = clone(model.scene),
  baseMixer = new T.AnimationMixer(baseRoot);
const baseAction = baseMixer
  .clipAction(run)
  .reset()
  .setEffectiveWeight(1)
  .play();
baseAction.time = config.basePhaseSeconds;
baseMixer.update(0);
const expectedFXMount = mount.clone(true);
expectedFXMount.visible = false;
const expectedFXMixer = new T.AnimationMixer(expectedFXMount),
  expectedFXAction = expectedFXMixer.clipAction(burst).setLoop(T.LoopOnce, 1);
expectedFXAction.clampWhenFinished = true;
let age = null,
  burstAge = null;
const betaAt = (t) => {
  if (t === null || t <= 0 || t >= shoot.duration) return 0;
  const smooth = (x) => {
    const u = Math.max(0, Math.min(1, x));
    return u * u * u * (10 + u * (-15 + 6 * u));
  };
  let raw = 1;
  if (t < config.overlayFadeInSeconds)
    raw = smooth(t / config.overlayFadeInSeconds);
  else if (t > shoot.duration - config.overlayFadeOutSeconds)
    raw =
      1 -
      smooth(
        (t - (shoot.duration - config.overlayFadeOutSeconds)) /
          config.overlayFadeOutSeconds,
      );
  return Math.max(0, Math.min(1, raw));
};
const affected = (n) => {
  for (let p = n; p; p = p.parent)
    if (p.name === "ArmR" || p.name === "ForearmR") return true;
  return false;
};
const transform = (root) => {
  root.updateWorldMatrix(true, true);
  root.traverse((n) => {
    if (n.isSkinnedMesh) n.skeleton.update();
  });
};
function compare(label) {
  transform(baseRoot);
  const actual = nodes(owned.characterRoot),
    expected = nodes(baseRoot);
  assert.deepEqual(
    actual.map((n) => n.name),
    expected.map((n) => n.name),
  );
  const beta = betaAt(age);
  const snap = session.inspect();
  near(snap.shot.weight, beta);
  assert.ok(snap.shot.weight >= 0 && snap.shot.weight <= 1);
  near(snap.characterMixerTime, baseMixer.time);
  near(snap.effectMixerTime, expectedFXMixer.time);
  for (let i = 0; i < actual.length; i++) {
    const a = actual[i],
      b = expected[i];
    const ap = [...a.position.toArray(), ...a.scale.toArray()],
      bp = [...b.position.toArray(), ...b.scale.toArray()];
    if (!["ArmR", "ForearmR"].includes(a.name)) {
      ap.push(...a.quaternion.toArray());
      bp.push(...b.quaternion.toArray());
    }
    if (!affected(a)) {
      ap.push(...a.matrixWorld.toArray());
      bp.push(...b.matrixWorld.toArray());
    }
    for (let j = 0; j < ap.length; j++) {
      const e = Math.abs(ap[j] - bp[j]);
      report.metrics.maxProtectedTransformResidual = Math.max(
        report.metrics.maxProtectedTransformResidual,
        e,
      );
      assert.ok(e <= 2e-12, `Protected ${a.name}/${j} ${e}`);
    }
  }
  let protectedVertices = 0;
  for (let m = 0; m < actual.length; m++)
    if (actual[m].isSkinnedMesh) {
      const a = actual[m],
        b = expected[m],
        geometry = a.geometry,
        si = geometry.getAttribute("skinIndex"),
        sw = geometry.getAttribute("skinWeight");
      for (let i = 0; i < geometry.getAttribute("position").count; i++) {
        let safe = true;
        for (let k = 0; k < 4; k++)
          if (
            sw.getComponent(i, k) > 0 &&
            affected(a.skeleton.bones[si.getComponent(i, k)])
          )
            safe = false;
        if (!safe) continue;
        const av = a
            .getVertexPosition(i, new T.Vector3())
            .applyMatrix4(a.matrixWorld),
          bv = b
            .getVertexPosition(i, new T.Vector3())
            .applyMatrix4(b.matrixWorld),
          e = av.distanceTo(bv);
        report.metrics.maxProtectedSkinResidual = Math.max(
          report.metrics.maxProtectedSkinResidual,
          e,
        );
        assert.ok(e <= 2e-12, `Protected skin ${a.name}/${i}`);
        protectedVertices++;
      }
    }
  assert.ok(protectedVertices > 0);
  report.metrics.protectedVerticesPerSample = protectedVertices;
  report.metrics.skinSamples++;
  const restore = [];
  for (const name of ["ArmR", "ForearmR"]) {
    const bone = baseRoot.getObjectByName(name);
    restore.push([bone, bone.quaternion.clone()]);
    const track = shoot.tracks.find((t) => t.name === name + ".quaternion");
    const q = track
        .createInterpolant(new Float64Array(track.getValueSize()))
        .evaluate(Math.min(age ?? 0, shoot.duration)),
      mixed = [];
    T.Quaternion.slerpFlat(mixed, 0, bone.quaternion.toArray(), 0, q, 0, beta);
    bone.quaternion.fromArray(mixed);
    const av = owned.characterRoot.getObjectByName(name).quaternion,
      e = Math.min(
        Math.hypot(
          av.x - bone.quaternion.x,
          av.y - bone.quaternion.y,
          av.z - bone.quaternion.z,
          av.w - bone.quaternion.w,
        ),
        Math.hypot(
          av.x + bone.quaternion.x,
          av.y + bone.quaternion.y,
          av.z + bone.quaternion.z,
          av.w + bone.quaternion.w,
        ),
      );
    report.metrics.maxArmQuaternionResidual = Math.max(
      report.metrics.maxArmQuaternionResidual,
      e,
    );
    assert.ok(e <= 2e-12, `Arm ${name} ${e}`);
  }
  transform(baseRoot);
  for (let i = 0; i < actual.length; i++) {
    const ap = nodePose(actual[i]),
      bp = nodePose(expected[i]);
    for (let j = 0; j < ap.length; j++) {
      const e = Math.abs(ap[j] - bp[j]);
      report.metrics.maxFullExpectedPoseResidual = Math.max(
        report.metrics.maxFullExpectedPoseResidual,
        e,
      );
      assert.ok(e <= 2e-12, `Full expected ${actual[i].name}/${j} ${e}`);
    }
  }
  expectedFXMount.position.copy(mount.position);
  expectedFXMount.quaternion.copy(mount.quaternion);
  expectedFXMount.scale.copy(mount.scale);
  // Source FX owns a separate mixer; compare animated child TRS without coupling it to character arm sampling.
  const candidateFX = owned.effectMount.getObjectByName("UnitK_MuzzleVFX"),
    expectedFX = expectedFXMount.getObjectByName("UnitK_MuzzleVFX");
  for (const key of ["position", "quaternion", "scale"])
    candidateFX[key]
      .toArray()
      .forEach((v, i) => near(v, expectedFX[key].toArray()[i]));
  restore.forEach(([n, q]) => n.quaternion.copy(q));
  transform(baseRoot);
  report.samples.push({
    label,
    ageSeconds: age,
    beta,
    baseTime: baseAction.time,
    characterMixerTime: baseMixer.time,
    effectMixerTime: expectedFXMixer.time,
    protectedVertices,
    snapshot: snap,
  });
}
function step(dt, paused = false) {
  session.advance(dt, { paused });
  if (!paused) {
    baseMixer.update(dt);
    if (age !== null) age = Math.min(shoot.duration, age + dt);
  }
  expectedFXMixer.update(dt);
  if (burstAge !== null) burstAge = Math.min(burst.duration, burstAge + dt);
}
function shootNow() {
  session.triggerShoot();
  age = 0;
}
function burstNow() {
  session.triggerBurst();
  expectedFXAction.reset().play();
  expectedFXMixer.update(0);
  burstAge = 0;
}
function resetOracle() {
  baseMixer.stopAllAction();
  baseAction.reset().setEffectiveWeight(1).play();
  baseAction.time = config.basePhaseSeconds;
  baseMixer.update(0);
  expectedFXMixer.stopAllAction();
  age = null;
  burstAge = null;
}

try {
  check(
    "Exactly one independent character clone and two distinct mixers are owned",
    () => {
      assert.equal(clones.length, 1);
      assert.equal(mixers.length, 2);
      assert.equal(owned.characterMixer, mixers[0]);
      assert.equal(owned.effectMixer, mixers[1]);
      assert.notEqual(owned.characterRoot, model.scene);
      assert.equal(session.inspect().resources.totalMixerCount, 2);
    },
  );
  check(
    "Three derived clips copy exact 37/2/2 track partitions without changing source",
    () => {
      const d = owned.derivedClips;
      assert.equal(d.length, 3);
      assert.deepEqual(
        d.map((c) => c.tracks.length).sort((a, b) => a - b),
        [2, 2, 37],
      );
      for (const c of d)
        for (const t of c.tracks) {
          assert.ok(![...run.tracks, ...shoot.tracks].includes(t));
          assert.ok(
            ![...run.tracks, ...shoot.tracks].some(
              (s) => s.times === t.times || s.values === t.values,
            ),
          );
        }
      assert.deepEqual(
        d
          .find((c) => c.tracks.length === 37)
          .tracks.map((t) => t.name)
          .sort(),
        run.tracks
          .filter((t) => !mask.includes(t.name))
          .map((t) => t.name)
          .sort(),
      );
      for (const c of d.filter((c) => c.tracks.length === 2))
        assert.deepEqual(
          c.tracks.map((t) => t.name),
          mask,
        );
    },
  );
  check(
    "Initial Run base matches full native Run including protected skin",
    () => compare("initial"),
  );
  check(
    "Advancing the unshot base keeps all protected transforms and skin on native Run",
    () => {
      step(0.11);
      compare("unshot-run");
    },
  );
  check(
    "Explicit Shoot starts at beta0 without rewinding either base action",
    () => {
      const before = session.inspect();
      shootNow();
      near(session.inspect().characterMixerTime, before.characterMixerTime);
      compare("shot-start");
      assert.equal(session.inspect().burst.visible, false);
    },
  );
  check(
    "Fade-in arm quaternions match independent source-track interpolation while body/skin are preserved",
    () => {
      step(0.03);
      compare("half-fade-in");
      assert.ok(
        session.inspect().shot.weight > 0 && session.inspect().shot.weight < 1,
      );
    },
  );
  check(
    "Full-weight Shoot arms match source quaternion tracks without changing Run body/feet",
    () => {
      step(0.15);
      compare("full-shoot");
      near(session.inspect().shot.weight, 1);
    },
  );
  check(
    "Explicit fitted burst follows native source FX without an implicit Shoot fire event",
    () => {
      burstNow();
      step(0.04);
      compare("burst");
      assert.equal(session.inspect().burst.visible, true);
    },
  );
  check(
    "Pause holds all character action clocks, shot age, weights and pose while source FX expires",
    () => {
      const before = session.inspect(),
        beforePose = state(owned.characterRoot);
      step(0.05, true);
      compare("paused-active");
      assert.equal(state(owned.characterRoot), beforePose);
      assert.deepEqual(session.inspect().actions, before.actions);
      assert.deepEqual(session.inspect().shot, before.shot);
      step(0.2, true);
      compare("paused-expired");
      assert.equal(session.inspect().burst.visible, false);
    },
  );
  check(
    "Resume advances existing base and shot clocks without an implicit burst",
    () => {
      step(0.04);
      compare("resumed");
      assert.equal(session.inspect().burst.visible, false);
    },
  );
  check(
    "Retrigger rewinds only the same shot action while base phase and resources continue",
    () => {
      const refs = session.getOwnedResources(),
        before = session.inspect();
      shootNow();
      const after = session.inspect();
      report.retriggerCut = {
        outgoing: before.markers.Muzzle,
        incoming: after.markers.Muzzle,
        jumpM: Math.hypot(
          ...after.markers.Muzzle.map((v, i) => v - before.markers.Muzzle[i]),
        ),
        outgoingWeight: before.shot.weight,
        incomingWeight: after.shot.weight,
        scope: "Explicit weight restart; no C0 or natural-motion claim",
      };
      assert.equal(after.characterMixerTime, before.characterMixerTime);
      assert.equal(
        session.getOwnedResources().characterMixer,
        refs.characterMixer,
      );
      step(0.02);
      compare("retrigger");
    },
  );
  check(
    "Shot fade-out and end return only the arm contribution to the live Run base",
    () => {
      step(shoot.duration - 0.06);
      compare("fade-out");
      step(0.08);
      compare("shot-ended");
      near(session.inspect().shot.weight, 0);
    },
  );
  check(
    "One thousand inspect reads and nested writes are copied, plain and do not tick/sample",
    () => {
      const before = session.inspect(),
        beforePose = state(owned.characterRoot),
        beforeUpdates = updates;
      for (let i = 0; i < 1000; i++) {
        const r = session.inspect();
        plain(r);
        assert.deepEqual(r, before);
        r.actions.length = 0;
        r.shot.weight = 99;
        r.markers.FootL[0] = 99;
      }
      assert.equal(updates, beforeUpdates);
      assert.equal(state(owned.characterRoot), beforePose);
      assert.deepEqual(session.inspect(), before);
    },
  );
  check(
    "Invalid deltas/options reject before changing clocks, pose, counts or cue",
    () => {
      for (const [dt, opt] of [
        [-1, {}],
        [NaN, {}],
        [Infinity, {}],
        ["1", {}],
        [0.01, { paused: 1 }],
        [0.01, null],
        [0.01, []],
      ]) {
        const before = session.inspect(),
          p = state(owned.characterRoot);
        assert.throws(() => session.advance(dt, opt));
        assert.deepEqual(session.inspect(), before);
        assert.equal(state(owned.characterRoot), p);
      }
    },
  );
  check(
    "Reset retains actual roots/mixers/global clocks and returns base phase and inactive cues",
    () => {
      const before = session.inspect();
      session.reset();
      resetOracle();
      const refs = session.getOwnedResources();
      for (const key of [
        "characterRoot",
        "characterMixer",
        "effectMount",
        "effectMixer",
      ])
        assert.equal(refs[key], owned[key]);
      near(session.inspect().characterMixerTime, before.characterMixerTime);
      near(session.inspect().effectMixerTime, before.effectMixerTime);
      assert.equal(session.inspect().shot.active, false);
      assert.equal(session.inspect().burst.visible, false);
      compare("reset");
    },
  );
  check(
    "Twenty reset/retrigger cycles create no extra rig, mount, action set or mixer",
    () => {
      for (let i = 0; i < 20; i++) {
        shootNow();
        burstNow();
        step(0.01);
        session.reset();
        resetOracle();
      }
      assert.equal(clones.length, 1);
      assert.equal(mixers.length, 2);
      assert.equal(session.getOwnedResources().derivedClips.length, 3);
      compare("twenty-resets");
    },
  );
  check(
    "Dispose clears retained action/binding caches and parents without disposing shared geometry/material",
    () => {
      session.dispose();
      session.dispose();
      assert.equal(session.inspect().resources.totalMixerCount, 0);
      assert.equal(owned.characterRoot.parent, null);
      assert.equal(owned.effectMount.parent, null);
      assert.equal(owned.effectMount.visible, false);
      for (const m of mixers) {
        assert.equal(m.stats.actions.total, 0);
        assert.equal(m.stats.actions.inUse, 0);
        assert.equal(m.stats.bindings.total, 0);
        assert.equal(m.stats.bindings.inUse, 0);
        assert.equal(m.stats.controlInterpolants.inUse, 0);
      }
      assert.equal(sharedDisposes, 0);
      report.retiredMixerStats = mixers.map((m) => ({
        actions: { total: m.stats.actions.total, inUse: m.stats.actions.inUse },
        bindings: {
          total: m.stats.bindings.total,
          inUse: m.stats.bindings.inUse,
        },
        controlInterpolants: {
          total: m.stats.controlInterpolants.total,
          inUse: m.stats.controlInterpolants.inUse,
        },
      }));
    },
  );
  check("Terminal mutation commands reject atomically after disposal", () => {
    for (const fn of [
      () => session.triggerShoot(),
      () => session.triggerBurst(),
      () => session.advance(0),
      () => session.reset(),
    ]) {
      const before = session.inspect();
      assert.throws(fn);
      assert.deepEqual(session.inspect(), before);
    }
  });
  check(
    "Bad revision, mask, window and missing clips reject before cloning",
    () => {
      let count = 0;
      const cl = () => {
        count++;
        throw Error("Must not clone");
      };
      for (const [C, m, c] of [
        [{ ...T, REVISION: "187" }, model, config],
        [
          T,
          model,
          {
            ...config,
            rotationMask: ["ArmL.quaternion", "ForearmR.quaternion"],
          },
        ],
        [T, model, { ...config, overlayFadeInSeconds: shoot.duration }],
        [
          T,
          {
            ...model,
            animations: model.animations.filter((c) => c.name !== "Run"),
          },
          config,
        ],
      ])
        assert.throws(() => create(C, m, fit, c, cl));
      assert.equal(count, 0);
    },
  );
  check(
    "Rejected source/parented clone references keep their original parents and transforms",
    () => {
      const parent = new T.Group();
      parent.add(model.scene);
      const before = sourceState();
      assert.throws(() => create(T, model, fit, config, () => model.scene));
      assert.equal(model.scene.parent, parent);
      assert.equal(sourceState(), before);
      model.scene.removeFromParent();
      const originalClone = mount.clone,
        oldParent = mount.parent;
      try {
        mount.clone = () => mount;
        assert.throws(() => create(T));
        assert.equal(mount.parent, oldParent);
      } finally {
        mount.clone = originalClone;
      }
    },
  );
  check(
    "Post-binding construction failure uncaches both actually created mixers and detaches owned roots",
    () => {
      const bad = [],
        roots = [];
      const C = {
        ...T,
        AnimationMixer: class extends T.AnimationMixer {
          constructor(root) {
            super(root);
            bad.push(this);
            roots.push(root);
          }
          clipAction(c, ...args) {
            if (this.getRoot().name === "Fit_MuzzleMount")
              throw Error("Injected FX binding fault");
            return super.clipAction(c, ...args);
          }
        },
      };
      assert.throws(() => create(C), /Injected/);
      assert.equal(bad.length, 2);
      for (const m of bad) {
        assert.equal(m.stats.actions.total, 0);
        assert.equal(m.stats.bindings.total, 0);
      }
      for (const root of roots) assert.equal(root.parent, null);
    },
  );
  check(
    "Near the Float32 source endpoint, clamped beta stays in range without moving age or native Run body",
    () => {
      const edge = create(T, model, fit, config, clone);
      edge.triggerShoot();
      edge.advance(0.6);
      const r = edge.inspect();
      assert.ok(0.6 < shoot.duration);
      assert.equal(r.shot.ageSeconds, 0.6);
      assert.equal(r.shot.weight, 0);
      assert.equal(
        r.actions.find((a) => a.clip === "Run.arm").effectiveWeight,
        1,
      );
      assert.equal(
        r.actions.find((a) => a.clip === "Shoot.arm").effectiveWeight,
        0,
      );
      const refs = edge.getOwnedResources(),
        oracleRoot = clone(model.scene),
        oracleMixer = new T.AnimationMixer(oracleRoot),
        oracleAction = oracleMixer.clipAction(run).play();
      oracleAction.time = config.basePhaseSeconds;
      oracleMixer.update(0.6);
      transform(oracleRoot);
      for (const name of ["Pelvis", "FootL", "FootR"])
        refs.characterRoot
          .getObjectByName(name)
          .matrixWorld.toArray()
          .forEach((v, i) =>
            near(v, oracleRoot.getObjectByName(name).matrixWorld.elements[i]),
          );
      report.numericBoundary = {
        ageSeconds: 0.6,
        sourceDuration: shoot.duration,
        clampedWeight: r.shot.weight,
        ageUnchanged: true,
      };
      edge.dispose();
      oracleMixer.stopAllAction();
      oracleMixer.uncacheRoot(oracleRoot);
    },
  );
  check(
    "Source TRS/tracks/buffers/materials and protected runtime files remain unchanged",
    () => {
      assert.equal(sourceState(), sourceBefore);
      assert.equal(resourceState(), resourceBefore);
      assert.equal(sharedDisposes, 0);
      report.shared = {
        geometries: geometries.size,
        materials: materials.size,
        disposeEvents: sharedDisposes,
      };
    },
  );
  report.status = "PASS";
} catch (error) {
  report.status = "FAIL";
  report.failure = String(error.stack ?? error);
  process.exitCode = 1;
} finally {
  session?.dispose();
  baseMixer.stopAllAction();
  baseMixer.uncacheRoot(baseRoot);
  expectedFXMixer.stopAllAction();
  expectedFXMixer.uncacheRoot(expectedFXMount);
  await writeFile(
    join(output, "review-report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      status: report.status,
      checks: report.checks.length,
      metrics: report.metrics,
      failure: report.failure,
    }),
  );
}
