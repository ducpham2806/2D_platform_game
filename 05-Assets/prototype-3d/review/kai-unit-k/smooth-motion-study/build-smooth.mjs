/** Review-only authored clearance derivative. Never writes the source or repository.
 * Usage: node clearance-study.mjs REPO OUTPUT_DIRECTORY
 * Requires the repository's installed Three r170 and asset-check-lib.mjs.
 */
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
const [repoArg, outArg] = process.argv.slice(2);
const refit=process.argv.includes("--refit");
const authoringFile=join(dirname(fileURLToPath(import.meta.url)),"authoring-curves.json");
const authoringSha="a555ed2d11d2bfb3581da7238eb1ffa255440fb5745bc8cb2026c53d2665188b";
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
  controlHz: 120,
  fitHz: 240,
  verifyHz: 1920,
  planeY: 0,
  passMinY: -0.0001,
  fitTargetMinY: -.00002,
  maxAnkleXZ: .005,
  maxFootAngleRad: 5*Math.PI/180,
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
const prepared=[];
for (const animation of doc.animations) {
 const side=affected[animation.name];if(!side)continue;
 const clip=s.g.animations.find(c=>c.name===animation.name),times=timesFor(animation,120,clip.duration),sampleTimes=timesFor(animation,240,clip.duration);
 const nodes=['Thigh','Shin','Foot'].map(n=>s.g.scene.getObjectByName(n+side));
 const input={name:animation.name,times,sampleTimes,quaternions:[],parentMatrices:[],positions:[],scales:[],sourceAnkle:[],sourceFootQuaternion:[],footPoints:[]};
 s.set(clip,0);const inv=nodes[2].matrixWorld.clone().invert();
 for(const[m,v,w]of s.feet[side]){assert.equal(w,1,'Rigid Foot weights required');input.footPoints.push(m.getVertexPosition(v,new T.Vector3()).applyMatrix4(m.matrixWorld).applyMatrix4(inv).toArray());}
 for(const time of times){s.set(clip,time);input.quaternions.push(nodes.map(n=>n.quaternion.toArray()));}
 for(const time of sampleTimes){s.set(clip,time);input.parentMatrices.push(nodes[0].parent.matrixWorld.toArray());input.positions.push(nodes.map(n=>n.position.toArray()));input.scales.push(nodes.map(n=>n.scale.toArray()));input.sourceAnkle.push(worldP(nodes[2]).toArray());input.sourceFootQuaternion.push(worldQ(nodes[2]).toArray());}
 prepared.push(input);
}
const inputPath=join(out,'fit-input.json'),fitPath=join(out,'fit-output.json');writeFileSync(inputPath,JSON.stringify(prepared));
let fitted;
if(refit){const python=spawnSync('python3',[join(dirname(fileURLToPath(import.meta.url)),'fit-smooth.py'),inputPath,fitPath],{stdio:'inherit'});assert.equal(python.status,0,'Optimizer failed');fitted=JSON.parse(readFileSync(fitPath,'utf8'));}
else{const controls=readFileSync(authoringFile);assert.equal(hash(controls),authoringSha,'Frozen authoring controls changed');fitted=JSON.parse(controls);}
assert.equal(fitted.length,2);
for(let i=0;i<fitted.length;i++){assert.equal(fitted[i].name,prepared[i].name);assert.deepEqual(fitted[i].times,prepared[i].times);assert.equal(fitted[i].quaternions.length,prepared[i].times.length);assert.equal(fitted[i].tangents.length,prepared[i].times.length);}

for(const fit of fitted){
 const animation=doc.animations.find(a=>a.name===fit.name),side=affected[fit.name],input=appendAccessor(fit.times,'SCALAR',1);
 for(let k=0;k<3;k++){
  const name=['Thigh','Shin','Foot'][k]+'.'+side,ni=doc.nodes.findIndex(n=>n.name===name),channel=animation.channels.find(c=>c.target.node===ni&&c.target.path==='rotation');assert(channel);
  const values=[];for(let i=0;i<fit.times.length;i++)values.push(...fit.tangents[i][k],...fit.quaternions[i][k],...fit.tangents[i][k]);
  const sampler=animation.samplers[channel.sampler];sampler.input=input;sampler.output=appendAccessor(values,'VEC4',4);sampler.interpolation='CUBICSPLINE';changes.push({clip:fit.name,node:name,path:'rotation',samples:fit.times.length,interpolation:'CUBICSPLINE'});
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
  maxSegmentChange = 0, maxAnkleXZ=0;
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
      const ankleDelta=worldP(dn[2]).sub(worldP(sn[2]));maxAnkleXZ=Math.max(maxAnkleXZ,Math.hypot(ankleDelta.x,ankleDelta.z));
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
assert(maxFootOrientation <= cfg.maxFootAngleRad, "Dense foot orientation deviation");
assert(maxAnkleXZ <= cfg.maxAnkleXZ, "Dense ankleXZ deviation");
assert(maxSegmentChange < 0.00001, "Segment length changed");
assert.equal(hash(readFileSync(src)), hash(sourceBytes));
const audit={status:'DRAFT_SMOOTH_CONTACT_CANDIDATE',targetedClearancePass:true,wholeLibraryClearancePass:dense.every(c=>['L','R'].every(side=>c.derivativeMinimum[side].y>=cfg.passMinY)),fittingMode:refit?'REFIT_NEW_CANDIDATE':'FROZEN_AUTHORING_CONTROLS',authoringCurvesSha256:refit?null:authoringSha,sourceSha256:hash(sourceBytes),derivativeSha256:hash(bytes),parameters:cfg,changedSamplers:changes,unchangedSamplerCount:identicalChannels,sourceBinaryPrefixIdentical:true,densePoseCount:denseCount,dense,endpointChecks,continuity,maxDenseFootWorldOrientationErrorRad:maxFootOrientation,maxDenseAnkleXZDeltaM:maxAnkleXZ,maxDenseSegmentLengthDeltaM:maxSegmentChange,fitMetrics:fitted.map(f=>({clip:f.name,...f.fitMetrics,optimizer:f.optimizer})),stats:check.stats,limitations:['Only Pose_Check left and Jump right corrected; other source clips retain floor dips.','World foot orientation and ankleXZ intentionally relaxed within5degrees/5mm experiment bounds.','Only finite dense sampling, not continuous extrema or art/gameplay/G1 approval.','The six allowed rotation curves are smoothed throughout, including airborne segments; source keytimes and endpoint values retained, not every original LINEAR interior path.','Sparse fitting reached180evaluation cap; frozen controls satisfy measured constraints and improve temporal metrics but do not claim optimization convergence or global optimality.']};
writeFileSync(join(out,'Unit-K-Motion-Smooth-draft.glb'),bytes);writeFileSync(join(out,'smooth-audit.json'),JSON.stringify(audit,null,2)+'\n');writeFileSync(join(out,'dense-clearance.csv'),denseRows.join('\n')+'\n');console.log(JSON.stringify(audit,null,2));
