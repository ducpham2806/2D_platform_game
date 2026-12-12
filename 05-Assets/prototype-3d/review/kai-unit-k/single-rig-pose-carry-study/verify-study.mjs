// Self-verification only; independent OWR review was unavailable after agent credit failure.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createSingleRigPoseCarrySession } from "./single-rig-pose-carry-session.mjs";

const [repoArg, outArg] = process.argv.slice(2);
assert(repoArg && outArg, "Expected REPO EXTERNAL_OUTPUT");
const repo = resolve(repoArg),
  out = resolve(outArg),
  here = dirname(fileURLToPath(import.meta.url));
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
const hash = (b) => createHash("sha256").update(b).digest("hex");
const cfg = JSON.parse(
  await readFile(resolve(here, "single-rig-pose-carry-scenarios.json"), "utf8"),
);
for (const key of ["source", "vfx", "weightHelper", "baselineHelper"])
  assert.equal(
    hash(await readFile(resolve(repo, cfg[key + "Relative"]))),
    cfg[key + "Sha256"],
  );
const { createSingleRigOverlaySession: controlFactory } = await import(
  pathToFileURL(resolve(repo, cfg.baselineHelperRelative))
);
async function load(path) {
  const b = await readFile(resolve(repo, path));
  return new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
}
const model = await load(cfg.sourceRelative),
  fit = await load(cfg.vfxRelative);
const report = {
  status: "RUNNING",
  independentReview: "NOT_VERIFIED_AGENT_WORKSPACE_CREDIT_ERROR",
  threeRevision: T.REVISION,
  inputHashes: {},
  checks: [],
  samples: {},
};
for (const key of ["source", "vfx", "weightHelper", "baselineHelper"])
  report.inputHashes[key] = cfg[key + "Sha256"];
report.inputHashes.helper = hash(
  await readFile(resolve(here, "single-rig-pose-carry-session.mjs")),
);
report.inputHashes.recipe = hash(
  await readFile(resolve(here, "single-rig-pose-carry-scenarios.json")),
);
const make = (factory) => factory(T, model, fit, cfg, { cloneSkeleton: clone });
const pair = () => ({
  a: make(createSingleRigPoseCarrySession),
  b: make(controlFactory),
});
const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
const near = (a, b, tolerance = 1e-11) =>
  assert.ok(distance(a, b) <= tolerance, `gap ${distance(a, b)}`);
const root = (s) => s.getOwnedResources().characterRoot;
const q = (s) =>
  ["ArmR", "ForearmR"].map((n) =>
    root(s).getObjectByName(n).quaternion.toArray(),
  );
const check = (name, run) => {
  run();
  report.checks.push({ name, status: "PASS" });
};
const pose = (s, characterOnly = false) => {
  const a = [],
    excluded = new Set();
  if (characterOnly)
    s.getOwnedResources().effectMount?.traverse((n) => excluded.add(n));
  root(s)?.traverse((n) => {
    if (!excluded.has(n))
      a.push([
        n.name,
        ...n.position.toArray(),
        ...n.quaternion.toArray(),
        ...n.scale.toArray(),
        ...n.matrixWorld.toArray(),
      ]);
  });
  return a;
};
function sourceState() {
  return JSON.stringify(
    [model, fit].map((g) => {
      const nodes = [];
      g.scene.traverse((n) =>
        nodes.push([
          n.uuid,
          n.parent?.uuid,
          ...n.position.toArray(),
          ...n.quaternion.toArray(),
          ...n.scale.toArray(),
          n.geometry?.toJSON(),
          [n.material]
            .flat()
            .filter(Boolean)
            .map((m) => m.toJSON()),
        ]),
      );
      return [
        nodes,
        g.animations.map((c) => [
          c.name,
          c.duration,
          c.tracks.map((t) => [
            t.name,
            [...t.times],
            [...t.values],
            t.getInterpolation(),
          ]),
        ]),
      ];
    }),
  );
}
const beforeSource = sourceState();
const { a, b } = pair();
const both = (method, ...args) => {
  a[method](...args);
  b[method](...args);
};
check(
  "Initial native Run and first noninterrupting Shoot preserve frozen66 playback",
  () => {
    near(a.inspect().muzzleWorldMatrix, b.inspect().muzzleWorldMatrix);
    both("advance", 0.17);
    both("triggerShoot");
    both("advance", 0.25);
    assert.equal(a.inspect().carry.active, false);
    near(a.inspect().muzzleWorldMatrix, b.inspect().muzzleWorldMatrix);
  },
);
const outgoing = a.inspect(),
  captured = q(a);
check(
  "Interrupting trigger holds actual local pose and Muzzle at the exact cut",
  () => {
    both("triggerShoot");
    const incoming = a.inspect();
    near(outgoing.markers.Muzzle, incoming.markers.Muzzle, 1e-12);
    q(a).forEach((v, i) => near(v, captured[i], 1e-12));
    const controlJump = distance(
      outgoing.markers.Muzzle,
      b.inspect().markers.Muzzle,
    );
    assert.ok(controlJump > 0.7);
    report.samples.cut = {
      outgoing,
      candidate: incoming,
      control: b.inspect(),
      controlJumpM: controlJump,
      carryJumpM: distance(outgoing.markers.Muzzle, incoming.markers.Muzzle),
    };
  },
);
check(
  "Zero-delta native cache restoration prevents carried-pose feedback",
  () => {
    both("advance", 0.04);
    const before = a.inspect(),
      raw = pose(a);
    for (let i = 0; i < 8; i++) a.advance(0);
    assert.deepEqual(a.inspect(), before);
    assert.deepEqual(pose(a), raw);
  },
);
check(
  "Current native target and captured-pose slerp agree at a bridge sample",
  () => {
    const r = a.inspect(),
      u = r.carry.ageSeconds / cfg.bridgeDurationSeconds,
      gamma = u * u * u * (10 + u * (-15 + 6 * u));
    const native = q(b);
    q(a).forEach((v, i) =>
      near(
        v,
        new T.Quaternion()
          .fromArray(captured[i])
          .slerp(new T.Quaternion().fromArray(native[i]), gamma)
          .toArray(),
      ),
    );
    assert.ok(r.carry.weight >= 0 && r.carry.weight <= 1);
  },
);
check(
  "Run body/feet and protected skin vertices remain equal to frozen native base",
  () => {
    const ar = root(a),
      br = root(b);
    let protectedVertices = 0,
      maxGap = 0;
    const excluded = new Set();
    ar.getObjectByName("ArmR").traverse((n) => excluded.add(n.name));
    ar.traverse((n) => {
      if (!n.isSkinnedMesh) return;
      const other = br.getObjectByName(n.name),
        ix = n.geometry.attributes.skinIndex,
        w = n.geometry.attributes.skinWeight;
      for (let i = 0; i < n.geometry.attributes.position.count; i++) {
        let affected = false;
        for (let k = 0; k < 4; k++)
          if (
            w.getComponent(i, k) > 0 &&
            excluded.has(n.skeleton.bones[ix.getComponent(i, k)].name)
          )
            affected = true;
        if (!affected) {
          const x = n
              .getVertexPosition(i, new T.Vector3())
              .applyMatrix4(n.matrixWorld),
            y = other
              .getVertexPosition(i, new T.Vector3())
              .applyMatrix4(other.matrixWorld);
          maxGap = Math.max(maxGap, x.distanceTo(y));
          protectedVertices++;
        }
      }
    });
    assert.equal(protectedVertices, 6216);
    assert.ok(maxGap <= 1e-12);
    for (const n of ["Pelvis", "FootL", "FootR"])
      near(a.inspect().markers[n], b.inspect().markers[n]);
    report.samples.protected = { vertices: protectedVertices, maxGapM: maxGap };
  },
);
check(
  "Active bridge and character pose pause while fitted FX advances and expires",
  () => {
    both("triggerBurst");
    const paused = a.inspect(),
      raw = pose(a, true);
    both("advance", 0.04, { paused: true });
    assert.deepEqual(a.inspect().carry, paused.carry);
    assert.deepEqual(pose(a, true), raw);
    assert.equal(a.inspect().characterMixerTime, paused.characterMixerTime);
    assert.ok(a.inspect().burst.visible);
    both("advance", 0.2, { paused: true });
    assert.equal(a.inspect().burst.visible, false);
    assert.deepEqual(a.inspect().carry, paused.carry);
  },
);
check("Rapid trigger during bridge captures rendered pose recursively", () => {
  const before = a.inspect(),
    actual = q(a);
  both("triggerShoot");
  near(before.markers.Muzzle, a.inspect().markers.Muzzle);
  q(a).forEach((v, i) => near(v, actual[i]));
  assert.equal(a.inspect().carry.triggerCount, 2);
});
check(
  "Bridge completion restores live native pose and source-clock parity",
  () => {
    both("advance", cfg.bridgeDurationSeconds);
    assert.equal(a.inspect().carry.active, false);
    near(a.inspect().muzzleWorldMatrix, b.inspect().muzzleWorldMatrix);
    assert.deepEqual(a.inspect().actions, b.inspect().actions);
    both("advance", 0.06);
    both("triggerBurst");
    near(
      a.inspect().effect.mountWorldMatrix,
      b.inspect().effect.mountWorldMatrix,
    );
  },
);
check("Invalid input is atomic during active carry", () => {
  both("triggerShoot");
  both("advance", 0.02);
  const before = a.inspect(),
    raw = pose(a);
  for (const args of [
    [-1],
    [NaN],
    [Infinity],
    [0.01, { paused: 1 }],
    [0.01, null],
  ]) {
    assert.throws(() => a.advance(...args));
    assert.deepEqual(a.inspect(), before);
    assert.deepEqual(pose(a), raw);
  }
});
check(
  "Copied inspect reads neither tick nor mutate actual/native/captured quaternions",
  () => {
    const before = a.inspect(),
      raw = pose(a);
    for (let i = 0; i < 100; i++) {
      const s = a.inspect();
      s.carry.nativeLocalQuaternions[0][0] = 999;
      s.carry.capturedLocalQuaternions[0][0] = 999;
      s.markers.Muzzle[0] = 999;
    }
    assert.deepEqual(a.inspect(), before);
    assert.deepEqual(pose(a), raw);
  },
);
check(
  "Reset/reuse clears carry and retains both mixer identities/global clocks",
  () => {
    const refs = a.getOwnedResources(),
      clock = a.inspect().characterMixerTime;
    both("reset");
    assert.equal(a.inspect().characterMixerTime, clock);
    assert.equal(a.inspect().carry.active, false);
    assert.equal(a.inspect().carry.triggerCount, 0);
    near(a.inspect().muzzleWorldMatrix, b.inspect().muzzleWorldMatrix);
    for (let i = 0; i < 20; i++) {
      a.triggerShoot();
      a.advance(0.1);
      a.triggerShoot();
      a.advance(0.02);
      a.reset();
      assert.equal(a.getOwnedResources().characterMixer, refs.characterMixer);
      assert.equal(a.getOwnedResources().effectMixer, refs.effectMixer);
    }
  },
);
check("Range boundaries and source endpoint remain unchanged", () => {
  a.triggerShoot();
  a.advance(0.6);
  assert.equal(a.inspect().shot.ageSeconds, 0.6);
  assert.equal(a.inspect().shot.active, true);
  assert.equal(a.inspect().shot.weight, 0);
  a.advance(0.01);
  assert.equal(a.inspect().shot.active, false);
});
check(
  "Invalid bridge configuration rejects before adopting source objects",
  () => {
    for (const duration of [0, -1, NaN, Infinity, 1])
      assert.throws(() =>
        createSingleRigPoseCarrySession(
          T,
          model,
          fit,
          { ...cfg, bridgeDurationSeconds: duration },
          { cloneSkeleton: clone },
        ),
      );
  },
);
check(
  "Dispose clears retained action/binding caches and detaches only owned resources",
  () => {
    const refs = a.getOwnedResources();
    a.dispose();
    a.dispose();
    assert.equal(refs.characterRoot.parent, null);
    assert.equal(refs.effectMount.parent, null);
    for (const m of [refs.characterMixer, refs.effectMixer]) {
      assert.equal(m.stats.actions.total, 0);
      assert.equal(m.stats.bindings.total, 0);
    }
    for (const method of ["triggerShoot", "triggerBurst", "reset"])
      assert.throws(() => a[method]());
    assert.throws(() => a.advance(0));
    assert.equal(a.inspect().resources.totalMixerCount, 0);
    b.dispose();
  },
);
const hashFromRead = new Map();
for (const key of ["source", "vfx", "weightHelper", "baselineHelper"])
  hashFromRead.set(
    key,
    hash(await readFile(resolve(repo, cfg[key + "Relative"]))),
  );
check(
  "Source hierarchy/tracks/geometry/material and input bytes remain unchanged",
  () => {
    assert.equal(sourceState(), beforeSource);
    for (const key of ["source", "vfx", "weightHelper", "baselineHelper"])
      assert.equal(hashFromRead.get(key), cfg[key + "Sha256"]);
  },
);
report.status = "SELF_VERIFIED_INDEPENDENT_REVIEW_PENDING";
await writeFile(
  resolve(out, "pose-carry-audit.json"),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    status: report.status,
    checks: report.checks.length,
    cut: report.samples.cut.carryJumpM,
    control: report.samples.cut.controlJumpM,
  }),
);
