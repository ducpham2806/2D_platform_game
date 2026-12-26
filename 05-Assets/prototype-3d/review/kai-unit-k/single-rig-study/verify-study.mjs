/** node verify-study.mjs REPO EXTERNAL_OUTPUT — actual Three/GLTF checks, no provider requests. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createSingleRigReviewSession } from "./single-rig-review-session.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const [repoArg, outArg] = process.argv.slice(2);
assert.ok(
  repoArg && outArg,
  "Usage: node verify-study.mjs REPO EXTERNAL_OUTPUT",
);
const repo = resolve(repoArg),
  out = resolve(outArg);
assert.ok(out !== repo && !out.startsWith(`${repo}/`), "Use external output");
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
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const recipe = JSON.parse(
  await readFile(resolve(here, "single-rig-scenarios.json"), "utf8"),
);
async function load(relative, expected) {
  const bytes = await readFile(resolve(repo, relative));
  assert.equal(sha(bytes), expected, `Input hash: ${relative}`);
  return new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
}
const model = await load(recipe.sourceRelative, recipe.sourceSha256);
const fitted = await load(recipe.vfxRelative, recipe.vfxSha256);
const sourceMount = fitted.scene.getObjectByName("Fit_MuzzleMount");
const sessions = [];
const report = {
  status: "RUNNING",
  threeRevision: T.REVISION,
  scope:
    "Finite review-only single character rig native playback plus separate fitted effect mixer. No controller/art/contact/G1 acceptance.",
  sourceSha256: recipe.sourceSha256,
  vfxSha256: recipe.vfxSha256,
  helperSha256: sha(
    await readFile(resolve(here, "single-rig-review-session.mjs")),
  ),
  recipeSha256: sha(await readFile(resolve(here, "single-rig-scenarios.json"))),
  checks: [],
  samples: {},
};
function check(name, run) {
  run();
  report.checks.push({ name, status: "PASS" });
}
function sourceSignature(gltf) {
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
  return sha(
    JSON.stringify({
      nodes,
      geometries: [...geometries],
      materials: [...materials],
      animations: gltf.animations.map((clip) => ({
        name: clip.name,
        duration: clip.duration,
        tracks: clip.tracks.map((track) => ({
          name: track.name,
          interpolation: track.getInterpolation(),
          times: Array.from(track.times),
          values: Array.from(track.values),
        })),
      })),
    }),
  );
}
const sourceBefore = [sourceSignature(model), sourceSignature(fitted)];
function actorPose(root) {
  const result = [];
  root.traverse((node) => {
    if (!node.isBone && !node.isSkinnedMesh && node.name !== "Muzzle") return;
    result.push([
      node.name,
      ...node.position.toArray(),
      ...node.quaternion.toArray(),
      ...node.scale.toArray(),
      ...node.matrixWorld.toArray(),
    ]);
  });
  return result;
}
function make() {
  const mixers = [];
  let cloneCount = 0;
  const scoped = {
    ...T,
    AnimationMixer: class extends T.AnimationMixer {
      constructor(root) {
        super(root);
        mixers.push(this);
      }
    },
  };
  const session = createSingleRigReviewSession(scoped, model, fitted, recipe, {
    cloneSkeleton: (root) => {
      cloneCount += 1;
      return clone(root);
    },
  });
  sessions.push(session);
  return {
    session,
    mixers,
    get cloneCount() {
      return cloneCount;
    },
  };
}
function emptyCache(mixer) {
  for (const section of ["actions", "bindings"]) {
    assert.equal(mixer.stats[section].total, 0);
    assert.equal(mixer.stats[section].inUse, 0);
  }
}
try {
  const fixture = make(),
    s = fixture.session,
    owned = s.getOwnedResources();
  check(
    "One cloned character rig, one character mixer and one effect mixer",
    () => {
      assert.equal(fixture.cloneCount, 1);
      assert.equal(fixture.mixers.length, 2);
      assert.equal(owned.characterMixer.getRoot(), owned.characterRoot);
      assert.equal(owned.effectMixer.getRoot(), owned.effectMount);
      assert.equal(
        owned.effectMount.parent,
        owned.characterRoot.getObjectByName("Muzzle"),
      );
      assert.deepEqual(s.inspect().resources, {
        characterRigCount: 1,
        characterMixerCount: 1,
        effectMixerCount: 1,
        totalMixerCount: 2,
        mountCount: 1,
        rootChildCount: 1,
      });
    },
  );
  check(
    "Skeleton bones are independent while geometry and materials are shared",
    () => {
      const original = [],
        copied = [];
      model.scene.traverse((n) => {
        if (n.isSkinnedMesh) original.push(n);
      });
      owned.characterRoot.traverse((n) => {
        if (n.isSkinnedMesh) copied.push(n);
      });
      assert.equal(original.length, copied.length);
      assert.ok(original.length > 0);
      original.forEach((mesh, i) => {
        assert.notEqual(mesh.skeleton, copied[i].skeleton);
        mesh.skeleton.bones.forEach((bone, j) =>
          assert.notEqual(bone, copied[i].skeleton.bones[j]),
        );
        assert.equal(mesh.geometry, copied[i].geometry);
        assert.equal(mesh.material, copied[i].material);
      });
    },
  );
  check("Initial Idle is playing at local zero and cue is hidden", () => {
    assert.equal(s.inspect().selectedClip, "Idle");
    assert.equal(s.inspect().characterMixerTime, 0);
    assert.equal(s.inspect().burst.visible, false);
    assert.equal(s.inspect().actions.find((a) => a.clip === "Idle").time, 0);
    assert.equal(
      s.inspect().actions.find((a) => a.clip === "Idle").running,
      true,
    );
  });
  check("Run advances native authored pose and clock", () => {
    const before = actorPose(owned.characterRoot);
    s.selectClip("Run");
    s.advance(0.2);
    assert.notDeepEqual(actorPose(owned.characterRoot), before);
    assert.equal(s.inspect().characterMixerTime, 0.2);
    assert.equal(
      s.inspect().actions.find((a) => a.clip === "Run").effectiveWeight,
      1,
    );
    report.samples.run = s.inspect();
  });
  check("Selecting the same clip does not restart or advance it", () => {
    const before = s.inspect();
    assert.deepEqual(s.selectClip("Run"), before);
  });
  check("Explicit Shoot selection fades native full-body actions", () => {
    s.selectClip("Shoot");
    s.advance(recipe.fadeSeconds / 2);
    const a = s.inspect().actions;
    assert.ok(a.find((a) => a.clip === "Run").effectiveWeight > 0);
    assert.ok(a.find((a) => a.clip === "Shoot").effectiveWeight > 0);
    assert.ok(a.find((a) => a.clip === "Shoot").effectiveWeight < 1);
  });
  check("Explicit burst starts source duration on the current Muzzle", () => {
    s.triggerBurst();
    const r = s.advance(0.02);
    assert.equal(r.burst.visible, true);
    assert.equal(r.burst.triggerCount, 1);
    assert.equal(r.burst.timeSeconds, 0.02);
    assert.equal(
      r.burst.durationSeconds,
      fitted.animations.find((c) => c.name === "MuzzleBurst").duration,
    );
    assert.ok(Math.abs(r.effect.axisDot - 1) < 1e-12);
    assert.ok(r.effect.lateralOffsetM < 1e-12);
    assert.ok(
      Math.abs(r.effect.forwardOffsetM - sourceMount.position.y) < 1e-8,
    );
    report.samples.burst = r;
  });
  check(
    "Pause holds character pose/action/fades while active effect advances",
    () => {
      const before = s.inspect(),
        pose = actorPose(owned.characterRoot);
      const r = s.advance(0.04, { paused: true });
      assert.equal(r.paused, true);
      assert.equal(r.characterMixerTime, before.characterMixerTime);
      assert.deepEqual(r.actions, before.actions);
      assert.deepEqual(actorPose(owned.characterRoot), pose);
      assert.ok(r.effectMixerTime > before.effectMixerTime);
      assert.equal(r.burst.timeSeconds, 0.06);
      assert.equal(r.burst.visible, true);
      report.samples.pausedBurst = r;
    },
  );
  check("Paused character remains frozen when source burst expires", () => {
    const before = s.inspect();
    s.advance(0.3, { paused: true });
    const r = s.inspect();
    assert.equal(r.characterMixerTime, before.characterMixerTime);
    assert.deepEqual(r.actions, before.actions);
    assert.equal(r.burst.timeSeconds, r.burst.durationSeconds);
    assert.equal(r.burst.visible, false);
  });
  check("Resume continues the same character mixer and local action", () => {
    const time = s.inspect().characterMixerTime;
    s.advance(0.01);
    assert.equal(s.inspect().characterMixerTime, time + 0.01);
    assert.equal(s.getOwnedResources().characterMixer, owned.characterMixer);
  });
  check(
    "Retrigger rewinds only the effect without allocating a rig or mixer",
    () => {
      const char = s.inspect().characterMixerTime,
        effect = s.inspect().effectMixerTime;
      s.triggerBurst();
      s.advance(0.03, { paused: true });
      s.triggerBurst();
      assert.equal(s.inspect().characterMixerTime, char);
      assert.equal(s.inspect().effectMixerTime, effect + 0.03);
      assert.equal(s.inspect().burst.timeSeconds, 0);
      assert.equal(s.inspect().burst.triggerCount, 3);
      assert.equal(fixture.cloneCount, 1);
      assert.equal(fixture.mixers.length, 2);
    },
  );
  check(
    "Inspect copies nested values and never samples or updates matrices/mixers",
    () => {
      const before = s.inspect(),
        pose = actorPose(owned.characterRoot),
        saved = [];
      for (const [object, key] of [
        [owned.characterMixer, "update"],
        [owned.effectMixer, "update"],
        [s.rootGroup, "updateWorldMatrix"],
        [owned.characterRoot, "updateMatrixWorld"],
      ]) {
        saved.push([object, key, object[key]]);
        object[key] = () => {
          throw new Error("Read mutated scene");
        };
      }
      try {
        for (let i = 0; i < 100; i += 1) assert.deepEqual(s.inspect(), before);
        const exposed = s.inspect();
        exposed.actions[0].time = -1;
        exposed.burst.timeSeconds = -1;
        exposed.markers.Muzzle[0] = 999;
        exposed.characterRootMatrix[0] = 999;
        exposed.effect.mountWorldMatrix[0] = 999;
        assert.deepEqual(s.inspect(), before);
        assert.deepEqual(actorPose(owned.characterRoot), pose);
        assert.deepEqual(JSON.parse(JSON.stringify(before)), before);
      } finally {
        for (const [object, key, value] of saved) object[key] = value;
      }
    },
  );
  check("Invalid clip, delta and pause options reject atomically", () => {
    for (const call of [
      () => s.selectClip("not-a-clip"),
      ...[-1, NaN, Infinity, Number.MAX_VALUE].map((dt) => () => s.advance(dt)),
      ...[null, [], { paused: "yes" }].map(
        (options) => () => s.advance(0.01, options),
      ),
    ]) {
      const before = s.inspect();
      assert.throws(call);
      assert.deepEqual(s.inspect(), before);
    }
  });
  check(
    "Reset retains both mixers/global clocks and clears fades/cue into Idle0",
    () => {
      const before = s.inspect(),
        r = s.reset();
      assert.equal(r.characterMixerTime, before.characterMixerTime);
      assert.equal(r.effectMixerTime, before.effectMixerTime);
      assert.deepEqual(s.getOwnedResources(), owned);
      assert.equal(r.selectedClip, "Idle");
      assert.equal(r.paused, false);
      assert.deepEqual(
        r.actions.filter((a) => a.running).map((a) => a.clip),
        ["Idle"],
      );
      assert.ok(r.actions.every((a) => a.time === 0));
      assert.equal(r.actions.find((a) => a.clip === "Idle").effectiveWeight, 1);
      assert.equal(r.burst.visible, false);
      assert.equal(r.burst.timeSeconds, 0);
      assert.equal(r.burst.triggerCount, 0);
      report.samples.reset = r;
    },
  );
  check(
    "Twenty repeated resets and commands retain one character and two mixers",
    () => {
      for (let i = 0; i < 20; i += 1) {
        s.selectClip("Run");
        s.advance(0.02);
        s.triggerBurst();
        s.advance(0.01);
        s.reset();
        assert.deepEqual(s.getOwnedResources(), owned);
        assert.equal(s.inspect().resources.totalMixerCount, 2);
      }
      assert.equal(fixture.cloneCount, 1);
      assert.equal(fixture.mixers.length, 2);
    },
  );
  check("Native one-shot clips clamp, while Idle and Run loop", () => {
    for (const name of recipe.characterClips) {
      s.reset();
      s.selectClip(name);
      const duration = model.animations.find((c) => c.name === name).duration;
      s.advance(duration + 0.04);
      const action = s.inspect().actions.find((a) => a.clip === name);
      if (["Idle", "Run"].includes(name)) {
        assert.equal(action.running, true);
        assert.ok(action.time < duration);
      } else {
        assert.equal(action.paused, true);
        assert.equal(action.running, false);
        assert.equal(action.time, duration);
      }
    }
  });
  check(
    "Dispose empties actual retained mixer caches and detaches owned roots/mount",
    () => {
      s.triggerBurst();
      const r = s.dispose();
      assert.equal(r.state, "disposed");
      assert.equal(r.resources.totalMixerCount, 0);
      assert.equal(r.resources.rootChildCount, 0);
      assert.equal(r.markers, null);
      assert.equal(r.effect, null);
      assert.equal(owned.characterRoot.parent, null);
      assert.equal(owned.effectMount.parent, null);
      assert.equal(owned.effectMount.visible, false);
      fixture.mixers.forEach(emptyCache);
      report.samples.disposed = r;
    },
  );
  check(
    "Dispose is idempotent and all other commands reject terminal state",
    () => {
      const before = s.inspect();
      assert.deepEqual(s.dispose(), before);
      for (const call of [
        () => s.advance(0),
        () => s.selectClip("Idle"),
        () => s.triggerBurst(),
        () => s.reset(),
      ]) {
        assert.throws(call);
        assert.deepEqual(s.inspect(), before);
      }
    },
  );
  check(
    "Missing inputs and invalid review config reject before cloning",
    () => {
      let count = 0;
      const deps = {
        cloneSkeleton: () => {
          count += 1;
          throw new Error("Unexpected clone");
        },
      };
      for (const value of [-1, 0, NaN, Infinity])
        assert.throws(() =>
          createSingleRigReviewSession(
            T,
            model,
            fitted,
            { fadeSeconds: value },
            deps,
          ),
        );
      assert.throws(() =>
        createSingleRigReviewSession(
          T,
          { ...model, animations: [] },
          fitted,
          recipe,
          deps,
        ),
      );
      assert.throws(() =>
        createSingleRigReviewSession(
          T,
          model,
          { ...fitted, animations: [] },
          recipe,
          deps,
        ),
      );
      assert.equal(count, 0);
    },
  );
  check(
    "An invalid parented/source clone is rejected without detaching unowned input",
    () => {
      const parent = new T.Group();
      parent.add(model.scene);
      try {
        assert.throws(() =>
          createSingleRigReviewSession(T, model, fitted, recipe, {
            cloneSkeleton: () => model.scene,
          }),
        );
        assert.equal(model.scene.parent, parent);
      } finally {
        parent.remove(model.scene);
      }
    },
  );
  check(
    "Post-character construction failure retires its actual mixer cache",
    () => {
      const mixers = [];
      const scoped = {
        ...T,
        AnimationMixer: class extends T.AnimationMixer {
          constructor(root) {
            super(root);
            mixers.push(this);
          }
        },
      };
      const originalClone = sourceMount.clone;
      sourceMount.clone = () => new T.Group();
      try {
        assert.throws(() =>
          createSingleRigReviewSession(scoped, model, fitted, recipe, {
            cloneSkeleton: clone,
          }),
        );
      } finally {
        sourceMount.clone = originalClone;
      }
      assert.equal(mixers.length, 1);
      mixers.forEach(emptyCache);
      assert.equal(mixers[0].getRoot().parent, null);
    },
  );
  check(
    "Source GLB bytes, imported TRS/tracks/geometry/materials remain unchanged",
    () => {
      assert.deepEqual(
        [sourceSignature(model), sourceSignature(fitted)],
        sourceBefore,
      );
    },
  );
  for (const [relative, expected] of [
    [recipe.sourceRelative, recipe.sourceSha256],
    [recipe.vfxRelative, recipe.vfxSha256],
  ])
    assert.equal(sha(await readFile(resolve(repo, relative))), expected);
  report.sourceSignatures = {
    before: sourceBefore,
    after: [sourceSignature(model), sourceSignature(fitted)],
  };
  report.status = "PASS_FINITE_SINGLE_RIG_REVIEW";
} catch (error) {
  report.status = "FAIL";
  report.failure = String(error);
  process.exitCode = 1;
} finally {
  for (const session of sessions) session.dispose();
  await writeFile(
    resolve(out, "single-rig-audit.json"),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(
    JSON.stringify({
      status: report.status,
      checks: report.checks.length,
      output: resolve(out, "single-rig-audit.json"),
      failure: report.failure,
    }),
  );
}
