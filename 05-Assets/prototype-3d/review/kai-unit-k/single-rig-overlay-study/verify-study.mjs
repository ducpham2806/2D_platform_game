/** node verify-study.mjs REPO EXTERNAL_OUTPUT — actual GLB review checks; no provider. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createSingleRigOverlaySession } from "./single-rig-overlay-session.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const [repoArg, outArg] = process.argv.slice(2);
assert(repoArg && outArg, "Usage: node verify-study.mjs REPO EXTERNAL_OUTPUT");
const repo = resolve(repoArg),
  out = resolve(outArg);
assert(out !== repo && !out.startsWith(repo + "/"), "External output required");
await mkdir(out, { recursive: true });
const game = resolve(repo, "game");
const T = await import(
  pathToFileURL(resolve(game, "node_modules/three/build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(
    resolve(game, "node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
const { clone } = await import(
  pathToFileURL(
    resolve(game, "node_modules/three/examples/jsm/utils/SkeletonUtils.js"),
  )
);
const hash = (data) => createHash("sha256").update(data).digest("hex");
const recipePath = resolve(here, "single-rig-overlay-scenarios.json");
const recipe = JSON.parse(await readFile(recipePath, "utf8"));
for (const prefix of ["source", "vfx", "weightHelper"])
  assert.equal(
    hash(await readFile(resolve(repo, recipe[prefix + "Relative"]))),
    recipe[prefix + "Sha256"],
  );
async function load(relative) {
  const bytes = await readFile(resolve(repo, relative));
  return new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
}
const model = await load(recipe.sourceRelative),
  fitted = await load(recipe.vfxRelative);
const sourceMount = fitted.scene.getObjectByName("Fit_MuzzleMount");
const maskNames = new Set(recipe.rotationMask);
const { overlayWeight: frozenOverlayWeight } = await import(
  pathToFileURL(resolve(repo, recipe.weightHelperRelative))
);
const report = {
  status: "RUNNING",
  threeRevision: T.REVISION,
  scope:
    "Finite one-character-mixer masked Shoot study; native Run body/feet oracle. No controller/art/contact/G1 acceptance.",
  sourceSha256: recipe.sourceSha256,
  vfxSha256: recipe.vfxSha256,
  weightHelperSha256: recipe.weightHelperSha256,
  helperSha256: hash(
    await readFile(resolve(here, "single-rig-overlay-session.mjs")),
  ),
  recipeSha256: hash(await readFile(recipePath)),
  checks: [],
  samples: {},
  sourceSignatures: null,
};
const sessions = [];
function check(name, fn) {
  fn();
  report.checks.push({ name, status: "PASS" });
}
function make(
  config = recipe,
  dependencies = { cloneSkeleton: clone },
  namespace = T,
  character = model,
  fx = fitted,
) {
  const session = createSingleRigOverlaySession(
    namespace,
    character,
    fx,
    config,
    dependencies,
  );
  sessions.push(session);
  return session;
}
const near = (a, b, tolerance = 1e-11) =>
  assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`);
function arrays(a, b, tolerance = 1e-11) {
  assert.equal(a.length, b.length);
  for (let i = 0; i < a.length; i++) near(a[i], b[i], tolerance);
}
function signature(gltf) {
  const nodes = [],
    geometries = new Map(),
    materials = new Map();
  gltf.scene.traverse((node) => {
    nodes.push([
      node.uuid,
      node.parent?.uuid ?? null,
      ...node.position.toArray(),
      ...node.quaternion.toArray(),
      ...node.scale.toArray(),
      ...node.matrix.toArray(),
      ...node.matrixWorld.toArray(),
    ]);
    if (node.geometry)
      geometries.set(node.geometry.uuid, node.geometry.toJSON());
    for (const material of [node.material].flat().filter(Boolean))
      materials.set(material.uuid, material.toJSON());
  });
  return hash(
    JSON.stringify({
      nodes,
      geometries: [...geometries],
      materials: [...materials],
      clips: gltf.animations.map((c) => ({
        name: c.name,
        duration: c.duration,
        tracks: c.tracks.map((t) => ({
          name: t.name,
          interpolation: t.getInterpolation(),
          times: [...t.times],
          values: [...t.values],
        })),
      })),
    }),
  );
}
const sourceBefore = [signature(model), signature(fitted)];
function world(root) {
  root.updateWorldMatrix(true, true);
  root.traverse((n) => {
    if (n.isSkinnedMesh) n.skeleton.update();
  });
}
function control() {
  const root = clone(model.scene),
    mixer = new T.AnimationMixer(root);
  const action = mixer.clipAction(
    model.animations.find((c) => c.name === "Run"),
  );
  const reset = () => {
    mixer.stopAllAction();
    action.reset().setEffectiveWeight(1).play();
    action.time = recipe.basePhaseSeconds;
    mixer.update(0);
    world(root);
  };
  reset();
  return {
    root,
    mixer,
    action,
    reset,
    advance(dt, paused = false) {
      if (!paused) mixer.update(dt);
      world(root);
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
    },
  };
}
function affected(node) {
  for (let n = node; n; n = n.parent)
    if (n.name === "ArmR" || n.name === "ForearmR") return true;
  return false;
}
function compareBody(session, native) {
  const root = session.getOwnedResources().characterRoot;
  let localScalars = 0,
    worldScalars = 0;
  native.root.traverse((expected) => {
    const actual = root.getObjectByName(expected.name);
    if (!expected.name) return;
    assert(actual, expected.name);
    arrays(actual.position.toArray(), expected.position.toArray());
    arrays(actual.scale.toArray(), expected.scale.toArray());
    localScalars += 6;
    if (expected.name !== "ArmR" && expected.name !== "ForearmR") {
      arrays(actual.quaternion.toArray(), expected.quaternion.toArray());
      localScalars += 4;
    }
    if (!affected(expected)) {
      arrays(actual.matrixWorld.toArray(), expected.matrixWorld.toArray());
      worldScalars += 16;
    }
  });
  for (const name of ["Pelvis", "FootL", "FootR"])
    arrays(
      session.inspect().markers[name],
      native.root
        .getObjectByName(name)
        .getWorldPosition(new T.Vector3())
        .toArray(),
    );
  return { localScalars, worldScalars };
}
function protectedSkin(session, native) {
  const current = [],
    expected = [];
  session.getOwnedResources().characterRoot.traverse((n) => {
    if (n.isSkinnedMesh) current.push(n);
  });
  native.root.traverse((n) => {
    if (n.isSkinnedMesh) expected.push(n);
  });
  assert.equal(current.length, expected.length);
  let checked = 0,
    skipped = 0,
    maxGapM = 0;
  const getters = ["getX", "getY", "getZ", "getW"];
  for (let m = 0; m < current.length; m++) {
    const mesh = current[m],
      oracle = expected[m],
      positions = mesh.geometry.attributes.position;
    const indices = mesh.geometry.attributes.skinIndex,
      weights = mesh.geometry.attributes.skinWeight;
    for (let i = 0; i < positions.count; i++) {
      const armWeighted = getters.some(
        (g) =>
          weights[g](i) !== 0 && affected(mesh.skeleton.bones[indices[g](i)]),
      );
      if (armWeighted) {
        skipped++;
        continue;
      }
      const a = mesh
        .getVertexPosition(i, new T.Vector3())
        .applyMatrix4(mesh.matrixWorld);
      const b = oracle
        .getVertexPosition(i, new T.Vector3())
        .applyMatrix4(oracle.matrixWorld);
      const gap = a.distanceTo(b);
      maxGapM = Math.max(maxGapM, gap);
      assert.ok(gap < 1e-10);
      checked++;
    }
  }
  assert(checked > 0 && skipped > 0);
  return { checked, skipped, maxGapM };
}
function pose(root, excludedRoot = null) {
  const rows = [];
  root.traverse((n) => {
    for (let p = n; p; p = p.parent) if (p === excludedRoot) return;
    rows.push([
      n.name,
      ...n.position.toArray(),
      ...n.quaternion.toArray(),
      ...n.scale.toArray(),
      ...n.matrixWorld.toArray(),
    ]);
  });
  return rows;
}
function cache(mixer) {
  return {
    actions: {
      total: mixer.stats.actions.total,
      inUse: mixer.stats.actions.inUse,
    },
    bindings: {
      total: mixer.stats.bindings.total,
      inUse: mixer.stats.bindings.inUse,
    },
    controls: {
      total: mixer.stats.controlInterpolants.total,
      inUse: mixer.stats.controlInterpolants.inUse,
    },
  };
}
let session, native, owned;
try {
  check(
    "Construction owns one cloned character hierarchy and exactly two mixers",
    () => {
      session = make();
      native = control();
      owned = session.getOwnedResources();
      assert.notEqual(owned.characterRoot, model.scene);
      assert.notEqual(owned.characterMixer, owned.effectMixer);
      assert.equal(session.inspect().resources.totalMixerCount, 2);
      assert.equal(session.inspect().resources.characterActionCount, 3);
      assert.equal(owned.characterMixer.getRoot(), owned.characterRoot);
      assert.equal(owned.effectMixer.getRoot(), owned.effectMount);
    },
  );
  check(
    "Derived tracks are exact deep-cloned 37/2/2 Run body/Run arm/Shoot arm partitions",
    () => {
      assert.deepEqual(
        owned.derivedClips.map((c) => c.tracks.length),
        [37, 2, 2],
      );
      for (const [i, name] of ["Run", "Run", "Shoot"].entries()) {
        const original = model.animations.find((c) => c.name === name);
        for (const t of owned.derivedClips[i].tracks) {
          const source = original.tracks.find((s) => s.name === t.name);
          assert.notEqual(t, source);
          assert.notEqual(t.values, source.values);
          assert.notEqual(t.times, source.times);
          arrays(t.values, source.values, 0);
          arrays(t.times, source.times, 0);
          assert.equal(t.getInterpolation(), source.getInterpolation());
          assert.equal(maskNames.has(t.name), i !== 0);
        }
      }
    },
  );
  check(
    "Initial split Run exactly matches native full Run at configured phase",
    () => {
      compareBody(session, native);
      report.samples.initial = session.inspect();
      arrays(
        owned.characterRoot.getObjectByName("ArmR").quaternion.toArray(),
        native.root.getObjectByName("ArmR").quaternion.toArray(),
      );
      near(session.inspect().actions[0].time, recipe.basePhaseSeconds);
      near(session.inspect().actions[1].time, recipe.basePhaseSeconds);
    },
  );
  check("Run base clocks remain synchronized before and during Shoot", () => {
    session.advance(0.17);
    native.advance(0.17);
    session.triggerShoot();
    session.advance(0.18);
    native.advance(0.18);
    compareBody(session, native);
    const s = session.inspect();
    near(s.actions[0].time, s.actions[1].time);
    near(s.shot.ageSeconds, 0.18);
    near(s.shot.weight, 1);
    near(s.actions[0].effectiveWeight, 1);
    near(s.actions[1].effectiveWeight, 0);
    near(s.actions[2].effectiveWeight, 1);
    report.samples.fullOverlay = s;
  });
  check(
    "Only two local quaternions use Shoot while protected body/feet/skin stay on native Run",
    () => {
      const shotRoot = clone(model.scene),
        shotMixer = new T.AnimationMixer(shotRoot);
      const action = shotMixer
        .clipAction(model.animations.find((c) => c.name === "Shoot"))
        .setLoop(T.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
      shotMixer.update(0.18);
      world(shotRoot);
      for (const name of ["ArmR", "ForearmR"])
        arrays(
          owned.characterRoot.getObjectByName(name).quaternion.toArray(),
          shotRoot.getObjectByName(name).quaternion.toArray(),
        );
      report.samples.protected = {
        ...compareBody(session, native),
        skin: protectedSkin(session, native),
      };
      shotMixer.stopAllAction();
      shotMixer.uncacheRoot(shotRoot);
    },
  );
  check(
    "Fitted MuzzleBurst is explicit and retains source duration/axis/offset",
    () => {
      assert.equal(session.inspect().burst.triggerCount, 0);
      session.triggerBurst();
      session.advance(0.04);
      native.advance(0.04);
      const s = session.inspect();
      assert(s.burst.visible);
      near(s.burst.timeSeconds, 0.04);
      near(
        s.burst.durationSeconds,
        fitted.animations.find((c) => c.name === "MuzzleBurst").duration,
      );
      near(s.effect.axisDot, 1);
      assert(s.effect.lateralOffsetM < 1e-12);
      arrays(
        owned.effectMount.position.toArray(),
        sourceMount.position.toArray(),
        0,
      );
      const muzzleNode = owned.characterRoot.getObjectByName("Muzzle");
      const expectedAnchor = sourceMount.position
        .clone()
        .applyMatrix4(muzzleNode.matrixWorld);
      const expectedAxis = new T.Vector3(0, 1, 0).transformDirection(
        muzzleNode.matrixWorld,
      );
      const expectedOffset = expectedAnchor
        .sub(new T.Vector3().setFromMatrixPosition(muzzleNode.matrixWorld))
        .dot(expectedAxis);
      near(s.effect.forwardOffsetM, expectedOffset);
      compareBody(session, native);
    },
  );
  check(
    "Pause freezes all character clocks/weights/pose while an active effect advances and expires",
    () => {
      const before = session.inspect(),
        beforePose = pose(owned.characterRoot, owned.effectMount);
      session.advance(0.04, { paused: true });
      native.advance(0.04, true);
      const held = session.inspect();
      assert.equal(held.characterMixerTime, before.characterMixerTime);
      assert.deepEqual(held.actions, before.actions);
      assert.deepEqual(held.shot, before.shot);
      assert.deepEqual(
        pose(owned.characterRoot, owned.effectMount),
        beforePose,
      );
      assert(held.burst.timeSeconds > before.burst.timeSeconds);
      session.advance(0.3, { paused: true });
      native.advance(0.3, true);
      assert.equal(session.inspect().burst.visible, false);
      compareBody(session, native);
      report.samples.paused = session.inspect();
    },
  );
  check(
    "Resume continues the retained base and Shoot clocks without a new burst",
    () => {
      const before = session.inspect();
      session.advance(0.03);
      native.advance(0.03);
      const after = session.inspect();
      near(after.characterMixerTime, before.characterMixerTime + 0.03);
      near(after.shot.ageSeconds, before.shot.ageSeconds + 0.03);
      assert.equal(after.burst.triggerCount, before.burst.triggerCount);
      compareBody(session, native);
    },
  );
  check(
    "Early explicit retrigger reuses resources and records a hard-cut Muzzle jump without C0 claim",
    () => {
      const before = session.inspect();
      session.triggerShoot();
      const after = session.inspect();
      near(after.actions[0].time, before.actions[0].time);
      near(after.actions[1].time, before.actions[1].time);
      assert.equal(after.shot.triggerCount, before.shot.triggerCount + 1);
      assert.equal(after.shot.ageSeconds, 0);
      assert.equal(after.shot.weight, 0);
      compareBody(session, native);
      const jump = Math.hypot(
        ...after.markers.Muzzle.map((x, i) => x - before.markers.Muzzle[i]),
      );
      report.samples.retrigger = {
        before,
        after,
        muzzleJumpM: jump,
        continuityStatus: "NOT_C0_OR_GAME_POLICY_ACCEPTANCE",
      };
      for (const key of [
        "characterRoot",
        "characterMixer",
        "effectMount",
        "effectMixer",
      ])
        assert.equal(session.getOwnedResources()[key], owned[key]);
    },
  );
  check(
    "Shoot endpoint returns the two arm rotations to moving Run without stopping the base",
    () => {
      session.advance(
        model.animations.find((c) => c.name === "Shoot").duration + 0.01,
      );
      native.advance(
        model.animations.find((c) => c.name === "Shoot").duration + 0.01,
      );
      const s = session.inspect();
      assert.equal(s.shot.active, false);
      assert.equal(s.shot.weight, 0);
      compareBody(session, native);
      for (const name of ["ArmR", "ForearmR"])
        arrays(
          owned.characterRoot.getObjectByName(name).quaternion.toArray(),
          native.root.getObjectByName(name).quaternion.toArray(),
        );
    },
  );
  check(
    "Near-end age0.6 bounds frozen-envelope roundoff without snapping shot time or disturbing Run",
    () => {
      const boundary = make(),
        oracle = control();
      try {
        boundary.triggerShoot();
        boundary.advance(0.6);
        oracle.advance(0.6);
        const s = boundary.inspect();
        const rawWeight = frozenOverlayWeight(
          0.6,
          s.shot.durationSeconds,
          recipe,
        );
        assert(rawWeight < 0 && rawWeight > -1e-12);
        assert.equal(s.shot.ageSeconds, 0.6);
        assert(s.shot.ageSeconds < s.shot.durationSeconds);
        assert.equal(s.shot.active, true);
        assert.equal(s.shot.weight, 0);
        assert.equal(s.actions[0].effectiveWeight, 1);
        assert.equal(s.actions[1].effectiveWeight, 1);
        assert.equal(s.actions[2].effectiveWeight, 0);
        for (const a of s.actions)
          assert(a.effectiveWeight >= 0 && a.effectiveWeight <= 1);
        compareBody(boundary, oracle);
        for (const name of ["ArmR", "ForearmR"])
          arrays(
            boundary
              .getOwnedResources()
              .characterRoot.getObjectByName(name)
              .quaternion.toArray(),
            oracle.root.getObjectByName(name).quaternion.toArray(),
          );
        report.samples.nearEndRange = { receipt: s, frozenWeight: rawWeight };
      } finally {
        boundary.dispose();
        oracle.dispose();
      }
    },
  );
  check(
    "One hundred inspect reads and nested writes neither tick nor mutate live state",
    () => {
      const before = session.inspect(),
        beforePose = pose(owned.characterRoot);
      const originals = [
        T.AnimationMixer.prototype.update,
        T.Object3D.prototype.updateWorldMatrix,
        T.Object3D.prototype.updateMatrixWorld,
      ];
      let calls = 0;
      T.AnimationMixer.prototype.update = function (...args) {
        calls++;
        return originals[0].apply(this, args);
      };
      T.Object3D.prototype.updateWorldMatrix = function (...args) {
        calls++;
        return originals[1].apply(this, args);
      };
      T.Object3D.prototype.updateMatrixWorld = function (...args) {
        calls++;
        return originals[2].apply(this, args);
      };
      try {
        for (let i = 0; i < 100; i++) {
          const s = session.inspect();
          assert.deepEqual(s, before);
          s.shot.weight = 123;
          s.burst.timeSeconds = 123;
          s.markers.Muzzle[0] = 123;
          s.characterRootMatrix[0] = 123;
          s.actions[0].time = 123;
          s.actions.length = 0;
          s.effect.mountWorldMatrix[0] = 123;
        }
      } finally {
        [
          T.AnimationMixer.prototype.update,
          T.Object3D.prototype.updateWorldMatrix,
          T.Object3D.prototype.updateMatrixWorld,
        ] = originals;
      }
      assert.equal(calls, 0);
      assert.deepEqual(session.inspect(), before);
      assert.deepEqual(pose(owned.characterRoot), beforePose);
    },
  );
  check(
    "Invalid delta/options reject before mutating diagnostics or raw pose",
    () => {
      for (const [dt, option] of [
        [-1, {}],
        [NaN, {}],
        [Infinity, {}],
        [Number.MAX_VALUE, {}],
        [0.1, { paused: "yes" }],
        [0.1, null],
        [0.1, []],
      ]) {
        const before = session.inspect(),
          beforePose = pose(owned.characterRoot);
        assert.throws(() => session.advance(dt, option));
        assert.deepEqual(session.inspect(), before);
        assert.deepEqual(pose(owned.characterRoot), beforePose);
      }
    },
  );
  check(
    "Reset retains both actual mixers/globalclocks and resets Run phase, shot and cue",
    () => {
      session.triggerShoot();
      session.triggerBurst();
      session.advance(0.05);
      const before = session.inspect();
      session.reset();
      native.reset();
      const after = session.inspect();
      near(after.characterMixerTime, before.characterMixerTime);
      near(after.effectMixerTime, before.effectMixerTime);
      near(after.actions[0].time, recipe.basePhaseSeconds);
      near(after.actions[1].time, recipe.basePhaseSeconds);
      assert.equal(after.shot.active, false);
      assert.equal(after.shot.triggerCount, 0);
      assert.equal(after.burst.visible, false);
      assert.equal(after.burst.triggerCount, 0);
      compareBody(session, native);
      for (const key of [
        "characterRoot",
        "characterMixer",
        "effectMount",
        "effectMixer",
      ])
        assert.equal(session.getOwnedResources()[key], owned[key]);
      report.samples.reset = after;
    },
  );
  check(
    "Twenty reset/retrigger cycles retain one rig and two mixer identities",
    () => {
      for (let i = 0; i < 20; i++) {
        session.triggerShoot();
        session.triggerBurst();
        session.advance(0.02);
        session.reset();
        assert.equal(session.inspect().resources.totalMixerCount, 2);
        for (const key of [
          "characterRoot",
          "characterMixer",
          "effectMount",
          "effectMixer",
        ])
          assert.equal(session.getOwnedResources()[key], owned[key]);
      }
    },
  );
  check(
    "Configuration and missing source contracts reject before any clone",
    () => {
      let cloned = 0;
      const deps = {
        cloneSkeleton() {
          cloned++;
          return clone(model.scene);
        },
      };
      for (const config of [
        { ...recipe, rotationMask: ["ArmR.quaternion"] },
        { ...recipe, basePhaseSeconds: -1 },
        { ...recipe, basePhaseSeconds: Infinity },
        { ...recipe, overlayFadeInSeconds: 0 },
        { ...recipe, overlayFadeOutSeconds: 10 },
      ])
        assert.throws(() => make(config, deps));
      assert.throws(() => make(recipe, deps, { ...T, REVISION: "187" }));
      assert.throws(() =>
        make(recipe, deps, T, {
          ...model,
          animations: model.animations.filter((c) => c.name !== "Shoot"),
        }),
      );
      assert.equal(cloned, 0);
    },
  );
  check(
    "Rejected source or parented character clone keeps the unowned source parent",
    () => {
      const parent = model.scene.parent,
        temporary = new T.Group();
      temporary.add(model.scene);
      try {
        assert.throws(() => make(recipe, { cloneSkeleton: () => model.scene }));
        assert.equal(model.scene.parent, temporary);
      } finally {
        model.scene.removeFromParent();
        if (parent) parent.add(model.scene);
      }
    },
  );
  check(
    "Rejected source/empty fitted mount clone leaves source parent and clears owned character bindings",
    () => {
      const originalClone = sourceMount.clone,
        originalParent = sourceMount.parent,
        retained = [];
      class RecordedMixer extends T.AnimationMixer {
        constructor(root) {
          super(root);
          retained.push(this);
        }
      }
      try {
        sourceMount.clone = () => sourceMount;
        assert.throws(() =>
          make(
            recipe,
            { cloneSkeleton: clone },
            { ...T, AnimationMixer: RecordedMixer },
          ),
        );
        assert.equal(sourceMount.parent, originalParent);
        sourceMount.clone = () => new T.Group();
        assert.throws(() =>
          make(
            recipe,
            { cloneSkeleton: clone },
            { ...T, AnimationMixer: RecordedMixer },
          ),
        );
      } finally {
        sourceMount.clone = originalClone;
      }
      assert.equal(retained.length, 2);
      for (const mixer of retained) {
        assert.equal(cache(mixer).actions.total, 0);
        assert.equal(cache(mixer).bindings.total, 0);
        assert.equal(mixer.getRoot().parent, null);
      }
    },
  );
  check(
    "Post-character effect construction fault clears both partial roots and actual mixer bindings",
    () => {
      const retained = [];
      class FaultMixer extends T.AnimationMixer {
        constructor(root) {
          super(root);
          retained.push(this);
        }
        clipAction(clip) {
          if (this.getRoot().name === "Fit_MuzzleMount") {
            super.clipAction(clip);
            throw Error("Injected bound effect failure");
          }
          return super.clipAction(clip);
        }
      }
      assert.throws(() =>
        make(
          recipe,
          { cloneSkeleton: clone },
          { ...T, AnimationMixer: FaultMixer },
        ),
      );
      assert.equal(retained.length, 2);
      for (const mixer of retained) {
        assert.equal(cache(mixer).actions.total, 0);
        assert.equal(cache(mixer).bindings.total, 0);
        assert.equal(mixer.getRoot().parent, null);
      }
    },
  );
  check(
    "Dispose stops/uncaches both retained mixers, detaches owned roots and is terminal/idempotent",
    () => {
      session.dispose();
      const disposed = session.inspect();
      assert.equal(disposed.resources.totalMixerCount, 0);
      assert.equal(session.rootGroup.children.length, 0);
      for (const mixer of [owned.characterMixer, owned.effectMixer]) {
        const s = cache(mixer);
        assert.equal(s.actions.total, 0);
        assert.equal(s.actions.inUse, 0);
        assert.equal(s.bindings.total, 0);
        assert.equal(s.bindings.inUse, 0);
        assert.equal(s.controls.inUse, 0);
      }
      assert.equal(owned.characterRoot.parent, null);
      assert.equal(owned.effectMount.parent, null);
      assert.equal(owned.effectMount.visible, false);
      assert.deepEqual(session.dispose(), disposed);
      for (const command of [
        () => session.triggerShoot(),
        () => session.triggerBurst(),
        () => session.advance(0.1),
        () => session.reset(),
      ]) {
        assert.throws(command);
        assert.deepEqual(session.inspect(), disposed);
      }
      report.samples.disposed = {
        receipt: disposed,
        characterCache: cache(owned.characterMixer),
        effectCache: cache(owned.effectMixer),
      };
    },
  );
  for (const prefix of ["source", "vfx", "weightHelper"])
    assert.equal(
      hash(await readFile(resolve(repo, recipe[prefix + "Relative"]))),
      recipe[prefix + "Sha256"],
    );
  check(
    "Source GLB bytes and imported TRS/tracks/geometry/materials remain unchanged",
    () => {
      const after = [signature(model), signature(fitted)];
      assert.deepEqual(after, sourceBefore);
      report.sourceSignatures = { before: sourceBefore, after };
    },
  );
  native.dispose();
  report.status = "PASS_FINITE_MASKED_SINGLE_RIG_REVIEW";
} catch (error) {
  report.status = "FAIL";
  report.failure = String(error);
  process.exitCode = 1;
  console.error(error);
} finally {
  for (const session of sessions) session.dispose();
  native?.dispose();
  await writeFile(
    resolve(out, "single-rig-overlay-audit.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      status: report.status,
      checks: report.checks.length,
      output: resolve(out, "single-rig-overlay-audit.json"),
      failure: report.failure,
    }),
  );
}
