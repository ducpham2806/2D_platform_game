/** Review-only authored clearance derivative. Never writes the source or repository.
 * Usage: node clearance-study.mjs REPO OUTPUT_DIRECTORY
 * Requires the repository's installed Three r170 and asset-check-lib.mjs.
 */
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const [repoArg, outArg] = process.argv.slice(2);
assert(
  repoArg && outArg,
  "Usage: node clearance-study.mjs REPO OUTPUT_DIRECTORY",
);
const repo = resolve(repoArg),
  out = resolve(outArg);
assert(out !== repo && !out.startsWith(repo + "/"), "Output must be outside the repository");
mkdirSync(out, { recursive: true });
const T = await import(
  pathToFileURL(join(repo, "game/node_modules/three/build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(
    join(repo, "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
const { parseGlb, inspectGlb } = await import(
  pathToFileURL(join(repo, "game/scripts/asset-check-lib.mjs"))
);
assert.equal(T.REVISION, "170");
const src = join(
  repo,
  "05-Assets/prototype-3d/review/kai-unit-k/motion-library-draft/Unit-K-Motion-Library-draft.glb",
);
const sourceBytes = readFileSync(src),
  hash = (b) => createHash("sha256").update(b).digest("hex");
assert.equal(
  hash(sourceBytes),
  "249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8",
);
const source = parseGlb(sourceBytes),
  doc = structuredClone(source.document);
const sourceBin = sourceBytes.subarray(20 + sourceBytes.readUInt32LE(12) + 8);
const binParts = [sourceBin],
  changes = [],
  solveSamples = [];
let binSize = sourceBin.length;
const cfg = {
  bakeHz: 120,
  verifyHz: 1920,
  planeY: 0,
  passMinY: -0.0001,
  activationM: 0.000001,
  safetyMarginM: 0.0002,
  marginRampM: 0.0005,
};
const affected = { Pose_Check: "L", Jump: "R" };
const load = async (b) => {
  const g = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
  const defs = [],
    meshes = [],
    bones = [];
  g.scene.traverse((n) => {
    defs.push([n, n.position.clone(), n.quaternion.clone(), n.scale.clone()]);
    if (n.isSkinnedMesh) meshes.push(n);
    if (n.isBone) bones.push(n);
  });
  const mixer = new T.AnimationMixer(g.scene);
  const update = () => {
    g.scene.updateMatrixWorld(true);
    meshes.forEach((m) => m.skeleton.update());
  };
  update();
  const feet = {};
  for (const side of ["L", "R"]) {
    feet[side] = [];
    for (const m of meshes) {
      const si = m.geometry.attributes.skinIndex,
        sw = m.geometry.attributes.skinWeight;
      for (let i = 0; i < si.count; i++) {
        let weight = 0;
        for (let c = 0; c < 4; c++)
          if (m.skeleton.bones[si.getComponent(i, c)]?.name === `Foot${side}`)
            weight += sw.getComponent(i, c);
        if (weight > 0) feet[side].push([m, i, weight]);
      }
    }
    assert(feet[side].length);
  }
  return {
    g,
    defs,
    meshes,
    bones,
    feet,
    update,
    set(clip, time) {
      mixer.stopAllAction();
      for (const [n, p, q, s] of defs) {
        n.position.copy(p);
        n.quaternion.copy(q);
        n.scale.copy(s);
      }
      const a = mixer.clipAction(clip);
      a.reset().setLoop(T.LoopOnce, 1);
      a.clampWhenFinished = true;
      a.play();
      mixer.setTime(time);
      update();
    },
    min(side) {
      let y = Infinity;
      for (const [m, i] of feet[side])
        y = Math.min(
          y,
          m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld).y,
        );
      return y;
    },
  };
};
const s = await load(sourceBytes);
const worldP = (n) => n.getWorldPosition(new T.Vector3()),
  worldQ = (n) => n.getWorldQuaternion(new T.Quaternion()).normalize();
const timesFor = (animation, hz, duration) => {
  const times = [0, duration];
  for (let i = 1; i < hz * duration; i++) times.push(Math.fround(i / hz));
  for (const sampler of animation.samplers) {
    const a = source.decoded[sampler.input];
    for (let i = 0; i < a.count; i++) times.push(a.value(i, 0));
  }
  return [...new Set(times)]
    .filter((t) => t >= 0 && t <= duration)
    .sort((a, b) => a - b);
};
function appendAccessor(values, type, components) {
  const b = Buffer.alloc(values.length * 4);
  values.forEach((v, i) => b.writeFloatLE(v, i * 4));
  const offset = binSize;
  binParts.push(b);
  binSize += b.length;
  const view =
    doc.bufferViews.push({
      buffer: 0,
      byteOffset: offset,
      byteLength: b.length,
    }) - 1;
  const obj = {
    bufferView: view,
    componentType: 5126,
    count: values.length / components,
    type,
  };
  if (type === "SCALAR") {
    obj.min = [Math.min(...values)];
    obj.max = [Math.max(...values)];
  }
  return doc.accessors.push(obj) - 1;
}
function rotateToward(bone, child, target) {
  const inv = bone.parent.matrixWorld.clone().invert();
  const origin = bone.position.clone(),
    aim = target.clone().applyMatrix4(inv).sub(origin).normalize();
  const initial = child.position
    .clone()
    .multiply(bone.scale)
    .applyQuaternion(bone.quaternion)
    .normalize();
  bone.quaternion
    .premultiply(new T.Quaternion().setFromUnitVectors(initial, aim))
    .normalize();
  s.update();
}
for (const animation of doc.animations) {
  const side = affected[animation.name];
  if (!side) continue;
  const clip = s.g.animations.find((c) => c.name === animation.name),
    times = (() => {
      const base = timesFor(animation, 120, clip.duration);
      if (animation.name === "Jump") {
        for (const t of timesFor(animation, 480, clip.duration)) {
          s.set(clip, t);
          if (s.min(side) < -cfg.activationM) base.push(t);
        }
      }
      return [...new Set(base)].sort((a, b) => a - b);
    })(),
    thigh = s.g.scene.getObjectByName("Thigh" + side),
    shin = s.g.scene.getObjectByName("Shin" + side),
    foot = s.g.scene.getObjectByName("Foot" + side),
    names = ["Thigh", "Shin", "Foot"].map((n) => n + "." + side),
    values = [[], [], []];
  let previousPole = null,
    previousQ = [null, null, null];
  for (const time of times) {
    s.set(clip, time);
    const beforeMin = s.min(side),
      sourceQs = [thigh, shin, foot].map((n) => n.quaternion.clone()),
      p0 = worldP(thigh),
      p1 = worldP(shin),
      p2 = worldP(foot),
      footQ = worldQ(foot),
      l1 = p0.distanceTo(p1),
      l2 = p1.distanceTo(p2);
    const endpoint = time === 0 || time === clip.duration;
    let lift = 0,
      target = p2.clone(),
      poleDot = null,
      reachSlack = null,
      ankleError = 0,
      orientationError = 0;
    if (!endpoint && beforeMin < -cfg.activationM) {
      const penetration = -beforeMin;
      lift =
        penetration +
        (cfg.safetyMarginM * penetration) / (penetration + cfg.marginRampM);
      target.y += lift;
      const axis = target.clone().sub(p0),
        distance = axis.length();
      axis.divideScalar(distance);
      reachSlack = l1 + l2 - distance;
      assert(
        distance > Math.abs(l1 - l2) + 1e-8 && reachSlack > 1e-8,
        `${animation.name} ${time}: unreachable IK target`,
      );
      let pole = p1
        .clone()
        .sub(p0)
        .addScaledVector(axis, -p1.clone().sub(p0).dot(axis));
      if (pole.lengthSq() < 1e-12) {
        pole = previousPole?.clone() ?? new T.Vector3(0, 0, 1);
        pole.addScaledVector(axis, -pole.dot(axis));
      }
      pole.normalize();
      if (previousPole) poleDot = pole.dot(previousPole);
      previousPole = pole.clone();
      const a = (l1 * l1 - l2 * l2 + distance * distance) / (2 * distance),
        h = Math.sqrt(Math.max(0, l1 * l1 - a * a)),
        knee = p0.clone().addScaledVector(axis, a).addScaledVector(pole, h);
      rotateToward(thigh, shin, knee);
      rotateToward(shin, foot, target);
      foot.quaternion.copy(worldQ(shin).invert().multiply(footQ)).normalize();
      s.update();
      ankleError = worldP(foot).distanceTo(target);
      orientationError = worldQ(foot).angleTo(footQ);
      assert(ankleError < 0.00001, `IK residual ${ankleError}`);
      assert(
        orientationError < 0.00001,
        `Foot orientation residual ${orientationError}`,
      );
    }
    const qs = [thigh, shin, foot].map((n, i) =>
      endpoint ? sourceQs[i] : n.quaternion.clone().normalize(),
    );
    qs.forEach((q, i) => {
      if (previousQ[i] && previousQ[i].dot(q) < 0)
        q.set(-q.x, -q.y, -q.z, -q.w);
      values[i].push(...q.toArray());
      previousQ[i] = q.clone();
    });
    solveSamples.push({
      clip: animation.name,
      time,
      side,
      beforeMinY: beforeMin,
      afterMinY: s.min(side),
      liftM: lift,
      ankleTargetErrorM: ankleError,
      footWorldAngleErrorRad: orientationError,
      reachSlackM: reachSlack,
      poleDot,
      upperSegmentDeltaM: worldP(thigh).distanceTo(worldP(shin)) - l1,
      lowerSegmentDeltaM: worldP(shin).distanceTo(worldP(foot)) - l2,
    });
  }
  const input = appendAccessor(times, "SCALAR", 1);
  for (let i = 0; i < 3; i++) {
    const ni = doc.nodes.findIndex((n) => n.name === names[i]);
    const channel = animation.channels.find(
      (c) => c.target.node === ni && c.target.path === "rotation",
    );
    assert(channel);
    const sam = animation.samplers[channel.sampler];
    assert.equal(sam.interpolation ?? "LINEAR", "LINEAR");
    const output = appendAccessor(values[i], "VEC4", 4);
    sam.input = input;
    sam.output = output;
    changes.push({
      clip: animation.name,
      node: names[i],
      path: "rotation",
      samples: times.length,
    });
  }
}
doc.buffers[0].byteLength = binSize;
function pack() {
  const j0 = Buffer.from(JSON.stringify(doc)),
    json = Buffer.concat([j0, Buffer.alloc((4 - (j0.length % 4)) % 4, 32)]),
    b0 = Buffer.concat(binParts),
    bin = Buffer.concat([b0, Buffer.alloc((4 - (b0.length % 4)) % 4)]),
    b = Buffer.alloc(28 + json.length + bin.length);
  b.writeUInt32LE(0x46546c67, 0);
  b.writeUInt32LE(2, 4);
  b.writeUInt32LE(b.length, 8);
  b.writeUInt32LE(json.length, 12);
  b.writeUInt32LE(0x4e4f534a, 16);
  json.copy(b, 20);
  const p = 20 + json.length;
  b.writeUInt32LE(bin.length, p);
  b.writeUInt32LE(0x004e4942, p + 4);
  bin.copy(b, p + 8);
  return b;
}
const bytes = pack(),
  check = inspectGlb(bytes, {}),
  d = await load(bytes);
// Byte preservation and allowlisted document mutation assertions.
assert(
  sourceBin.equals(
    bytes.subarray(
      20 + bytes.readUInt32LE(12) + 8,
      20 + bytes.readUInt32LE(12) + 8 + sourceBin.length,
    ),
  ),
);
for (const key of Object.keys(source.document)) {
  if (["animations", "buffers", "bufferViews", "accessors"].includes(key))
    continue;
  assert.deepEqual(
    doc[key],
    source.document[key],
    `Changed forbidden JSON section ${key}`,
  );
}
assert.deepEqual(
  doc.bufferViews.slice(0, source.document.bufferViews.length),
  source.document.bufferViews,
);
assert.deepEqual(
  doc.accessors.slice(0, source.document.accessors.length),
  source.document.accessors,
);
let identicalChannels = 0;
for (let i = 0; i < doc.animations.length; i++) {
  const a = doc.animations[i],
    old = source.document.animations[i];
  assert.deepEqual(a.channels, old.channels);
  assert.equal(a.name, old.name);
  for (let j = 0; j < a.samplers.length; j++) {
    const channel = a.channels.find((c) => c.sampler === j);
    const name = doc.nodes[channel.target.node].name;
    const allowed =
      affected[a.name] &&
      ["Thigh", "Shin", "Foot"]
        .map((n) => n + "." + affected[a.name])
        .includes(name) &&
      channel.target.path === "rotation";
    if (!allowed) {
      assert.deepEqual(a.samplers[j], old.samplers[j]);
      identicalChannels++;
    }
  }
}
const dense = [],
  endpointChecks = [],
  continuity = [];
let denseCount = 0,
  maxFootOrientation = 0,
  maxSegmentChange = 0;
const denseRows = ["clip,time_s,side,source_min_y_m,derivative_min_y_m"];
for (let ci = 0; ci < s.g.animations.length; ci++) {
  const sc = s.g.animations[ci],
    dc = d.g.animations[ci];
  assert.equal(sc.name, dc.name);
  assert.equal(sc.duration, dc.duration);
  const origAnim = source.document.animations[ci],
    times = [
      ...new Set([
        ...timesFor(origAnim, affected[sc.name] ? 1920 : 480, sc.duration),
        ...timesFor(origAnim, 120, sc.duration),
      ]),
    ].sort((a, b) => a - b);
  let min = { L: { y: Infinity }, R: { y: Infinity } },
    srcMin = { L: { y: Infinity }, R: { y: Infinity } },
    previous = null,
    maxStep = 0,
    maxSourceStep = 0;
  for (const time of times) {
    s.set(sc, time);
    d.set(dc, time);
    denseCount++;
    for (const side of ["L", "R"]) {
      const sy = s.min(side),
        dy = d.min(side);
      if (dy < min[side].y) min[side] = { y: dy, time };
      if (sy < srcMin[side].y) srcMin[side] = { y: sy, time };
      denseRows.push([sc.name, time, side, sy, dy].join(","));
    }
    if (affected[sc.name]) {
      const side = affected[sc.name],
        dn = ["Thigh", "Shin", "Foot"].map((n) =>
          d.g.scene.getObjectByName(n + side),
        ),
        sn = ["Thigh", "Shin", "Foot"].map((n) =>
          s.g.scene.getObjectByName(n + side),
        ),
        dq = dn.map((n) => n.quaternion.clone().normalize()),
        sq = sn.map((n) => n.quaternion.clone().normalize());
      maxFootOrientation = Math.max(
        maxFootOrientation,
        worldQ(dn[2]).angleTo(worldQ(sn[2])),
      );
      for (let k = 0; k < 2; k++)
        maxSegmentChange = Math.max(
          maxSegmentChange,
          Math.abs(
            worldP(dn[k]).distanceTo(worldP(dn[k + 1])) -
              worldP(sn[k]).distanceTo(worldP(sn[k + 1])),
          ),
        );
      if (previous) {
        for (let k = 0; k < 3; k++) {
          maxStep = Math.max(maxStep, dq[k].angleTo(previous.dq[k]));
          maxSourceStep = Math.max(
            maxSourceStep,
            sq[k].angleTo(previous.sq[k]),
          );
        }
      }
      previous = { dq, sq };
    }
    if (time === 0 || time === sc.duration) {
      let maxVertex = 0,
        maxLocalQ = 0;
      for (let m = 0; m < s.meshes.length; m++)
        for (let v = 0; v < s.meshes[m].geometry.attributes.position.count; v++)
          maxVertex = Math.max(
            maxVertex,
            s.meshes[m]
              .getVertexPosition(v, new T.Vector3())
              .applyMatrix4(s.meshes[m].matrixWorld)
              .distanceTo(
                d.meshes[m]
                  .getVertexPosition(v, new T.Vector3())
                  .applyMatrix4(d.meshes[m].matrixWorld),
              ),
          );
      for (let n = 0; n < s.bones.length; n++)
        maxLocalQ = Math.max(
          maxLocalQ,
          s.bones[n].quaternion
            .clone()
            .normalize()
            .angleTo(d.bones[n].quaternion.clone().normalize()),
        );
      endpointChecks.push({
        clip: sc.name,
        time,
        maxSkinnedVertexDeltaM: maxVertex,
        maxLocalRotationAngleRad: maxLocalQ,
      });
      assert(maxVertex < 0.000001, "Endpoint geometry changed");
    }
  }
  dense.push({
    clip: sc.name,
    samples: times.length,
    sourceMinimum: srcMin,
    derivativeMinimum: min,
  });
  if (affected[sc.name])
    continuity.push({
      clip: sc.name,
      maxAdjacentRotationRad: maxStep,
      sourceMaxAdjacentRotationRad: maxSourceStep,
    });
  if (affected[sc.name]) {
    const side = affected[sc.name];
    assert(
      min[side].y >= cfg.passMinY,
      `${sc.name} ${side} residual penetration ${min[side].y} at ${min[side].time}`,
    );
  }
}
assert(maxFootOrientation < 0.0005, "Dense foot orientation deviation");
assert(maxSegmentChange < 0.00001, "Segment length changed");
assert.equal(hash(readFileSync(src)), hash(sourceBytes));
const audit = {
  status: "DRAFT_TARGETED_CLEARANCE_PASS_WHOLE_LIBRARY_NOT_APPROVED",
  targetedClearancePass: true,
  wholeLibraryClearancePass: dense.every((c) =>
    ["L", "R"].every((side) => c.derivativeMinimum[side].y >= cfg.passMinY),
  ),
  verificationSchedule: {
    affectedClipsHz: 1920,
    otherClipsHz: 480,
    includesSourceKeys: true,
  },
  sourceSha256: hash(sourceBytes),
  derivativeSha256: hash(bytes),
  sourceRelativePath: src.slice(repo.length + 1),
  parameters: cfg,
  scope:
    "Only Pose_Check left and Jump right Thigh/Shin/Foot rotation samplers replaced. Review derivative only; no provider generation or runtime integration.",
  method:
    "Analytic two-bone IK: ankle lifted in world Y; source knee bend plane retained, original world foot orientation restored. Original translations/scales unchanged. Margin ramps with penetration; endpoints copied from source. 120Hz plus every source sampler key; Jump adds adaptive 480Hz keys only while source right foot penetrates, Float32 LINEAR quaternion rotation tracks with hemisphere continuity.",
  changedSamplers: changes,
  unchangedSamplerCount: identicalChannels,
  sourceBinaryPrefixIdentical: true,
  preservedSections: [
    "nodes/hierarchy",
    "skins/inverse binds",
    "meshes/topology/weights",
    "materials",
    "scenes",
    "all original bufferViews/accessors",
  ],
  footVertexCounts: Object.fromEntries(
    ["L", "R"].map((side) => [side, d.feet[side].length]),
  ),
  footWeightDefinition:
    "Every vertex having any positive weight for Foot.L or Foot.R (all 300 per side happen to have weight 1).",
  densePoseCount: denseCount,
  dense,
  endpointChecks,
  continuity,
  maxDenseFootWorldOrientationErrorRad: maxFootOrientation,
  maxDenseSegmentLengthDeltaM: maxSegmentChange,
  maxBakeAnkleTargetErrorM: Math.max(
    ...solveSamples.map((v) => v.ankleTargetErrorM),
  ),
  minReachSlackM: Math.min(
    ...solveSamples
      .filter((v) => v.reachSlackM !== null)
      .map((v) => v.reachSlackM),
  ),
  minAdjacentActivePoleDot: Math.min(
    ...solveSamples.filter((v) => v.poleDot !== null).map((v) => v.poleDot),
  ),
  maxLiftM: Math.max(...solveSamples.map((v) => v.liftM)),
  stats: check.stats,
  limitations: [
    "Whole-library floor clearance is not passed: unchanged clips can have interior sample penetration; see every clip/side minimum.",
    "Finite sampling is not a mathematical extrema proof.",
    "Source plane is asset Y=0, with source root at origin; no gameplay motion, collision or blends tested.",
    "Visual review and independent audit remain required; a passed local clearance metric is not art approval.",
    "Six other clips preserved exactly; no missing Fall/Land/Shoot runtime coverage created.",
  ],
};
writeFileSync(join(out, "Unit-K-Motion-Clearance-draft.glb"), bytes);
writeFileSync(
  join(out, "clearance-audit.json"),
  JSON.stringify(audit, null, 2) + "\n",
);
writeFileSync(
  join(out, "solve-samples.json"),
  JSON.stringify(solveSamples, null, 2) + "\n",
);
writeFileSync(join(out, "dense-clearance.csv"), denseRows.join("\n") + "\n");
console.log(
  JSON.stringify(
    {
      status: audit.status,
      sha256: audit.derivativeSha256,
      changedSamplers: changes,
      dense,
      footAngle: maxFootOrientation,
      segmentDelta: maxSegmentChange,
      maxLift: audit.maxLiftM,
      minPoleDot: audit.minAdjacentActivePoleDot,
    },
    null,
    2,
  ),
);
