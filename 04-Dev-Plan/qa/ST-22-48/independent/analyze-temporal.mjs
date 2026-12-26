/** Independent temporal audit. Usage: node analyze-temporal.mjs REPO SOURCE_GLB CANDIDATE_GLB REPORT_JSON */
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const [repoArg, sourceArg, candidateArg, outArg] = process.argv.slice(2);
assert(
  repoArg && sourceArg && candidateArg && outArg,
  "Usage: node analyze-temporal.mjs REPO SOURCE_GLB CANDIDATE_GLB REPORT_JSON",
);
const repo = resolve(repoArg),
  out = resolve(outArg);
assert(
  out !== repo && !out.startsWith(repo + "/"),
  "Report must be outside repository",
);
mkdirSync(dirname(out), { recursive: true });
const T = await import(
  pathToFileURL(join(repo, "game/node_modules/three/build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(
    join(repo, "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
assert.equal(T.REVISION, "170");
const hash = (b) => createHash("sha256").update(b).digest("hex");
const deg = 180 / Math.PI,
  hz = 1920,
  dtMin = 1e-5;
const boneNames = {
  Pose_Check: ["Thigh.L", "Shin.L", "Foot.L"],
  Jump: ["Thigh.R", "Shin.R", "Foot.R"],
};
function raw(path) {
  const b = readFileSync(resolve(path));
  assert.equal(b.readUInt32LE(0), 0x46546c67);
  assert.equal(b.readUInt32LE(8), b.length);
  let j, bin;
  for (let p = 12; p < b.length;) {
    const n = b.readUInt32LE(p),
      t = b.readUInt32LE(p + 4);
    if (t === 0x4e4f534a) j = JSON.parse(b.subarray(p + 8, p + 8 + n));
    if (t === 0x004e4942) bin = b.subarray(p + 8, p + 8 + n);
    p += n + 8;
  }
  function data(ai) {
    const a = j.accessors[ai],
      v = j.bufferViews[a.bufferView],
      dims = { SCALAR: 1, VEC4: 4 };
    assert.equal(a.componentType, 5126);
    assert(!a.sparse);
    const d = dims[a.type];
    assert(d);
    const values = [];
    for (let i = 0; i < a.count; i++)
      values.push(
        Array.from({ length: d }, (_, k) =>
          bin.readFloatLE(
            (v.byteOffset || 0) +
              (a.byteOffset || 0) +
              i * (v.byteStride || 4 * d) +
              k * 4,
          ),
        ),
      );
    return values;
  }
  return { path: resolve(path), b, j, data };
}
// Parent-frame rotation vector from q0 to q1, robust near zero and q/-q.
function rv(q0, q1) {
  const a = q0.clone().normalize(),
    b = q1.clone().normalize();
  if (a.dot(b) < 0) b.set(-b.x, -b.y, -b.z, -b.w);
  const r = b.multiply(a.invert()).normalize();
  if (r.w < 0) r.set(-r.x, -r.y, -r.z, -r.w);
  const n = Math.hypot(r.x, r.y, r.z);
  if (n < 1e-15) return new T.Vector3();
  return new T.Vector3(r.x, r.y, r.z).multiplyScalar(
    (2 * Math.atan2(n, r.w)) / n,
  );
}
const speed = (q0, q1, dt) => (rv(q0, q1).length() / dt) * deg;
const top = (rows, key, n = 8) =>
  [...rows].sort((a, b) => b[key] - a[key]).slice(0, n);
const A = raw(sourceArg),
  B = raw(candidateArg);
assert.equal(
  hash(A.b),
  "249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8",
);
assert.equal(
  hash(B.b),
  "2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f",
);
const rawCsv = [
  "asset,clip,bone,boundary_s,previous_dt_s,next_dt_s,incoming_deg_s,outgoing_deg_s,velocity_vector_jump_deg_s",
];
function rawMetrics(r) {
  const clips = {};
  for (const [name, names] of Object.entries(boneNames)) {
    const anim = r.j.animations.find((a) => a.name === name),
      bones = {};
    for (const bone of names) {
      const c = anim.channels.find(
          (c) =>
            r.j.nodes[c.target.node].name === bone &&
            c.target.path === "rotation",
        ),
        s = anim.samplers[c.sampler];
      assert.equal(s.interpolation || "LINEAR", "LINEAR");
      const ts = r.data(s.input).map((v) => v[0]),
        qs = r.data(s.output).map((v) => new T.Quaternion(...v)),
        segments = [],
        skipped = [];
      for (let i = 1; i < ts.length; i++) {
        const dt = ts[i] - ts[i - 1];
        assert(dt > 0, "Strictly ordered keys");
        const angle = rv(qs[i - 1], qs[i]);
        if (dt < dtMin) {
          skipped.push({
            t0: ts[i - 1],
            t1: ts[i],
            dt,
            angleDeg: angle.length() * deg,
          });
          continue;
        }
        const v = angle.multiplyScalar(1 / dt);
        segments.push({
          i,
          t0: ts[i - 1],
          t1: ts[i],
          dt,
          omega: v.toArray(),
          speedDegS: v.length() * deg,
        });
      }
      const boundaries = [];
      for (let i = 1; i < segments.length; i++) {
        const a = segments[i - 1],
          b = segments[i];
        if (a.i + 1 !== b.i) continue;
        const jump =
          new T.Vector3(...b.omega).sub(new T.Vector3(...a.omega)).length() *
          deg;
        const row = {
          time: a.t1,
          previousDt: a.dt,
          nextDt: b.dt,
          incomingDegS: a.speedDegS,
          outgoingDegS: b.speedDegS,
          velocityVectorJumpDegS: jump,
        };
        boundaries.push(row);
        rawCsv.push(
          [
            r === A ? "source" : "candidate",
            name,
            bone,
            row.time,
            row.previousDt,
            row.nextDt,
            row.incomingDegS,
            row.outgoingDegS,
            row.velocityVectorJumpDegS,
          ].join(","),
        );
      }
      bones[bone] = {
        keyCount: ts.length,
        minKeyGapS: Math.min(...ts.slice(1).map((t, i) => t - ts[i])),
        skippedSub10usSegments: skipped,
        maxSegmentSpeed: top(segments, "speedDegS", 1)[0],
        largestBoundaryVelocityJumps: top(boundaries, "velocityVectorJumpDegS"),
        firstSegment: segments[0],
        lastSegment: segments.at(-1),
      };
    }
    clips[name] = bones;
  }
  return clips;
}
async function load(r) {
  const g = await new GLTFLoader().parseAsync(
    r.b.buffer.slice(r.b.byteOffset, r.b.byteOffset + r.b.byteLength),
    "",
  );
  const defs = [];
  g.scene.traverse((n) =>
    defs.push([n, n.position.clone(), n.quaternion.clone(), n.scale.clone()]),
  );
  const mixer = new T.AnimationMixer(g.scene);
  return {
    g,
    set(clip, t, names) {
      mixer.stopAllAction();
      for (const [n, p, q, s] of defs) {
        n.position.copy(p);
        n.quaternion.copy(q);
        n.scale.copy(s);
      }
      const a = mixer.clipAction(clip).reset().setLoop(T.LoopOnce, 1);
      a.clampWhenFinished = true;
      a.play();
      mixer.setTime(t);
      g.scene.updateMatrixWorld(true);
      const b = names.map((n) =>
        g.scene.getObjectByName(n.replaceAll(".", "")),
      );
      assert(b.every(Boolean));
      return {
        q: b.map((n) => n.quaternion.clone().normalize()),
        ankle: b[2].getWorldPosition(new T.Vector3()),
      };
    },
  };
}
const sourceRaw = rawMetrics(A),
  candidateRaw = rawMetrics(B),
  src = await load(A),
  dst = await load(B);
const frameCsv = [
  "clip,t0_s,t1_s,dt_s,source_thigh_deg_s,candidate_thigh_deg_s,source_shin_deg_s,candidate_shin_deg_s,source_foot_deg_s,candidate_foot_deg_s,source_ankle_speed_m_s,candidate_ankle_speed_m_s,source_ankle_y_velocity_m_s,candidate_ankle_y_velocity_m_s",
];
const clips = {};
for (const [name, names] of Object.entries(boneNames)) {
  const ca = src.g.animations.find((c) => c.name === name),
    cb = dst.g.animations.find((c) => c.name === name);
  assert.equal(ca.duration, cb.duration);
  const times = [];
  for (let i = 0; i <= Math.floor(ca.duration * hz); i++) times.push(i / hz);
  if (ca.duration - times.at(-1) > dtMin) times.push(ca.duration);
  const results = {
    source: { rows: [], maxLocalJoint: {} },
    candidate: { rows: [], maxLocalJoint: {} },
  };
  let prevS = src.set(ca, 0, names),
    prevD = dst.set(cb, 0, names);
  const endpoint0 = prevS.q.map((q, i) => rv(q, prevD.q[i]).length() * deg);
  for (let i = 1; i < times.length; i++) {
    const t = times[i],
      dt = t - times[i - 1];
    assert(dt >= dtMin);
    const s = src.set(ca, t, names),
      d = dst.set(cb, t, names),
      ss = s.q.map((q, k) => speed(prevS.q[k], q, dt)),
      ds = d.q.map((q, k) => speed(prevD.q[k], q, dt)),
      sv = s.ankle.clone().sub(prevS.ankle).divideScalar(dt),
      dv = d.ankle.clone().sub(prevD.ankle).divideScalar(dt);
    for (const [label, values, v] of [
      ["source", ss, sv],
      ["candidate", ds, dv],
    ])
      results[label].rows.push({
        t0: times[i - 1],
        t1: t,
        dt,
        jointDegS: values,
        ankleSpeedMS: v.length(),
        ankleYVelocityMS: v.y,
      });
    frameCsv.push(
      [
        name,
        times[i - 1],
        t,
        dt,
        ...ss.flatMap((v, k) => [v, ds[k]]),
        sv.length(),
        dv.length(),
        sv.y,
        dv.y,
      ].join(","),
    );
    prevS = s;
    prevD = d;
  }
  const summaries = {};
  for (const [label, val] of Object.entries(results)) {
    const rows = val.rows;
    summaries[label] = {
      sampleIntervalHz: hz,
      intervalCount: rows.length,
      joints: Object.fromEntries(
        names.map((bone, k) => [
          bone,
          top(
            rows.map((r) => ({ ...r, speedDegS: r.jointDegS[k] })),
            "speedDegS",
            1,
          )[0],
        ]),
      ),
      maximumAnkleSpeed: top(rows, "ankleSpeedMS", 1)[0],
      firstInterval: rows[0],
      lastInterval: rows.at(-1),
      takeoffFirst50ms: rows
        .filter((r) => r.t1 <= 0.05 + 1e-8)
        .map(({ t0, t1, jointDegS, ankleSpeedMS, ankleYVelocityMS }) => ({
          t0,
          t1,
          jointDegS,
          ankleSpeedMS,
          ankleYVelocityMS,
        })),
    };
  }
  const boundaryChecks = [];
  const union = [
    ...new Set(
      [ca, cb].flatMap((c) => c.tracks.flatMap((t) => Array.from(t.times))),
    ),
  ].sort((a, b) => a - b);
  for (const t of union) {
    if (t < dtMin || ca.duration - t < dtMin) continue;
    const prev = union.filter((x) => x < t - dtMin).at(-1) || 0,
      next = union.find((x) => x > t + dtMin) || ca.duration,
      h = Math.min(1 / hz, (t - prev) / 4, (next - t) / 4);
    if (h < dtMin) continue;
    const values = {};
    for (const [label, m, c] of [
      ["source", src, ca],
      ["candidate", dst, cb],
    ]) {
      const a = m.set(c, t - h, names),
        b = m.set(c, t, names),
        d = m.set(c, t + h, names);
      values[label] = {
        h,
        joints: names.map((bone, k) => {
          const vin = rv(a.q[k], b.q[k]).divideScalar(h),
            vout = rv(b.q[k], d.q[k]).divideScalar(h);
          return {
            bone,
            incomingDegS: vin.length() * deg,
            outgoingDegS: vout.length() * deg,
            velocityVectorJumpDegS: vout.clone().sub(vin).length() * deg,
          };
        }),
        ankleVelocityJumpMS: d.ankle
          .clone()
          .sub(b.ankle)
          .divideScalar(h)
          .sub(b.ankle.clone().sub(a.ankle).divideScalar(h))
          .length(),
      };
    }
    boundaryChecks.push({ time: t, ...values });
  }
  const ends = src.set(ca, ca.duration, names),
    endd = dst.set(cb, cb.duration, names);
  clips[name] = {
    durationS: ca.duration,
    endpointRotationDifferenceDeg: {
      start: endpoint0,
      end: ends.q.map((q, i) => rv(q, endd.q[i]).length() * deg),
    },
    sampled: summaries,
    largestActualKeyBoundaryJumps: top(
      boundaryChecks.map((v) => ({
        ...v,
        maxCandidateJumpDegS: Math.max(
          ...v.candidate.joints.map((j) => j.velocityVectorJumpDegS),
        ),
      })),
      "maxCandidateJumpDegS",
      12,
    ),
  };
}
const consistencyChecks = [];
const identity = new T.Quaternion();
for (const angle of [0.1, 1e-8]) {
  const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), angle);
  for (const sign of [1, -1]) {
    const signed = new T.Quaternion(
      q.x * sign,
      q.y * sign,
      q.z * sign,
      q.w * sign,
    );
    const measured = rv(identity, signed).length();
    assert(
      Math.abs(measured - angle) < 1e-12,
      "Known-axis quaternion log calibration",
    );
    consistencyChecks.push({
      check: "Known-axis and q/-q quaternion log",
      angleRad: angle,
      sign,
      measuredRad: measured,
      ok: true,
    });
  }
}
for (const [clip, v] of Object.entries(clips)) {
  for (const [asset, rawValues] of [
    ["source", sourceRaw],
    ["candidate", candidateRaw],
  ]) {
    for (const [bone, sampled] of Object.entries(v.sampled[asset].joints)) {
      const rawSpeed = rawValues[clip][bone].maxSegmentSpeed.speedDegS;
      const differenceDegS = Math.abs(rawSpeed - sampled.speedDegS);
      assert(
        differenceDegS < 0.001,
        "Raw normalized SLERP and actual Three playback speed agree",
      );
      consistencyChecks.push({
        check: "Raw SLERP/Three peak angular speed consistency",
        clip,
        asset,
        bone,
        differenceDegS,
        toleranceDegS: 0.001,
        ok: true,
      });
    }
  }
}
const report = {
  status: "TECHNICAL_AUDIT_COMPLETE_MOTION_QUALITY_ADVISORY",
  threeRevision: T.REVISION,
  consistencyChecks,
  source: { path: A.path, sha256: hash(A.b) },
  candidate: { path: B.path, sha256: hash(B.b) },
  method: {
    jointVelocity:
      "Normalized shortest quaternion log of q1 * inverse(q0) divided by dt; parent-frame angular velocity; rad converted to degrees. Avoids acos cancellation near zero.",
    rawBoundary:
      "LINEAR quaternion samplers interpreted as shortest SLERP segments. Adjacent parent-frame rotation vectors give one-sided velocity-vector jumps.",
    actualPlayback:
      "Three170 GLTFLoader + AnimationMixer, source defaults restored, LoopOnce/clamp; uniform 1920Hz intervals plus one-sided checks at source/candidate key times.",
    finiteDifferenceHz: hz,
    minimumDtS: dtMin,
    artPassThreshold: null,
  },
  rawSampler: { source: sourceRaw, candidate: candidateRaw },
  clips,
  limitations: [
    "This audit measures sampled kinematics; no artistic pass threshold is implied by speed or velocity-jump numbers.",
    "Piecewise LINEAR sampler velocities naturally jump at keys; raw-boundary jumps do not mean pose discontinuity.",
    "Ankle speed is asset-space with source root at origin, not gameplay root motion, collision, foot-slip or contact approval.",
    "Finite differences do not establish continuous extrema, acceleration bounds, self-intersection, natural timing, blending or G1.",
    "Continuous-video human review is not performed by this numerical script.",
  ],
};
assert.equal(hash(readFileSync(A.path)), hash(A.b));
assert.equal(hash(readFileSync(B.path)), hash(B.b));
function finiteTree(value) {
  if (typeof value === "number")
    assert(Number.isFinite(value), "Finite numeric report values");
  else if (Array.isArray(value)) value.forEach(finiteTree);
  else if (value && typeof value === "object")
    Object.values(value).forEach(finiteTree);
}
finiteTree(report);
writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
writeFileSync(out.replace(/\.json$/, ".csv"), frameCsv.join("\n") + "\n");
writeFileSync(
  out.replace(/\.json$/, "-boundaries.csv"),
  rawCsv.join("\n") + "\n",
);
console.log(
  JSON.stringify(
    {
      status: report.status,
      clips: Object.fromEntries(
        Object.entries(clips).map(([k, v]) => [
          k,
          {
            duration: v.durationS,
            speedSource: Object.fromEntries(
              Object.entries(v.sampled.source.joints).map(([b, x]) => [
                b,
                { speed: x.speedDegS, t0: x.t0, t1: x.t1 },
              ]),
            ),
            speedCandidate: Object.fromEntries(
              Object.entries(v.sampled.candidate.joints).map(([b, x]) => [
                b,
                { speed: x.speedDegS, t0: x.t0, t1: x.t1 },
              ]),
            ),
            largestBoundary: v.largestActualKeyBoundaryJumps[0],
          },
        ]),
      ),
    },
    null,
    2,
  ),
);
