// Independent bounded review. Usage: node review-core.mjs REPO EXTERNAL_REPORT_JSON
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  realpathSync,
  existsSync,
  lstatSync,
} from "node:fs";
import { resolve, dirname, join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
export const sha = (b) => createHash("sha256").update(b).digest("hex");
export const near = (a, b, t = 2e-6) =>
  assert(Math.abs(a - b) <= t, `${a} != ${b} (tol ${t})`);
export const gap = (a, b) =>
  Math.max(0, ...a.map((x, i) => Math.abs(x - b[i])));
export const norm = (q) => {
  const d = Math.hypot(...q);
  return q.map((x) => x / d);
};
// Double precision, independently expressed shortest-arc spherical interpolation.
export function slerp(aa, bb, t) {
  let a = norm(aa),
    b = norm(bb),
    d = a.reduce((s, x, i) => s + x * b[i], 0);
  if (d < 0) {
    d = -d;
    b = b.map((x) => -x);
  }
  if (d > 1 - 1e-10) return norm(a.map((x, i) => x + (b[i] - x) * t));
  const h = Math.acos(Math.min(1, d)),
    s = Math.sin(h);
  return a.map(
    (x, i) => (Math.sin((1 - t) * h) * x + Math.sin(t * h) * b[i]) / s,
  );
}
export const qgap = (a, b) =>
  Math.min(
    gap(a, b),
    gap(
      a,
      b.map((x) => -x),
    ),
  );
export const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export function mul(a, b) {
  return Array.from({ length: 16 }, (_, k) => {
    const r = k % 4,
      c = Math.floor(k / 4);
    return (
      a[r] * b[c * 4] +
      a[4 + r] * b[c * 4 + 1] +
      a[8 + r] * b[c * 4 + 2] +
      a[12 + r] * b[c * 4 + 3]
    );
  });
}
export function compose(p, q, s) {
  const [x, y, z, w] = q,
    x2 = x + x,
    y2 = y + y,
    z2 = z + z,
    xx = x * x2,
    xy = x * y2,
    xz = x * z2,
    yy = y * y2,
    yz = y * z2,
    zz = z * z2,
    wx = w * x2,
    wy = w * y2,
    wz = w * z2;
  return [
    (1 - yy - zz) * s[0],
    (xy + wz) * s[0],
    (xz - wy) * s[0],
    0,
    (xy - wz) * s[1],
    (1 - xx - zz) * s[1],
    (yz + wx) * s[1],
    0,
    (xz + wy) * s[2],
    (yz - wx) * s[2],
    (1 - xx - yy) * s[2],
    0,
    ...p,
    1,
  ];
}
export const point = (m, p) =>
  [0, 1, 2].map(
    (r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r],
  );
export const sanitize = (s) =>
  s.replace(/\s/g, "_").replace(/[\[\]\.:\/]/g, "");
export function glb(path) {
  const b = readFileSync(path);
  assert.equal(b.readUInt32LE(0), 0x46546c67);
  assert.equal(b.readUInt32LE(4), 2);
  assert.equal(b.readUInt32LE(8), b.length);
  let j, bin;
  for (let i = 12; i < b.length;) {
    const n = b.readUInt32LE(i),
      type = b.readUInt32LE(i + 4);
    if (type === 0x4e4f534a) j = JSON.parse(b.subarray(i + 8, i + 8 + n));
    if (type === 0x004e4942) bin = b.subarray(i + 8, i + 8 + n);
    i += n + 8;
  }
  const dims = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 },
    types = {
      5121: ["readUInt8", 1, 255],
      5123: ["readUInt16LE", 2, 65535],
      5125: ["readUInt32LE", 4, 4294967295],
      5126: ["readFloatLE", 4, 1],
    };
  function acc(i) {
    const a = j.accessors[i],
      v = j.bufferViews[a.bufferView],
      [method, size, div] = types[a.componentType],
      d = dims[a.type];
    assert(!a.sparse && v.buffer === 0);
    return Array.from({ length: a.count }, (_, k) =>
      Array.from({ length: d }, (_, c) => {
        const x = bin[method](
          (v.byteOffset || 0) +
            (a.byteOffset || 0) +
            k * (v.byteStride || size * d) +
            c * size,
        );
        return a.normalized ? x / div : x;
      }),
    );
  }
  const tracks = new Map(
    j.animations.map((c) => [
      c.name,
      c.channels.map((ch) => {
        const s = c.samplers[ch.sampler];
        return {
          node: ch.target.node,
          path: ch.target.path,
          kind: s.interpolation || "LINEAR",
          t: acc(s.input).flat(),
          v: acc(s.output),
        };
      }),
    ]),
  );
  return { b, j, acc, tracks };
}
export function sample(t, time) {
  let i = 0;
  while (i < t.t.length - 1 && time >= t.t[i + 1]) i++;
  const v = (k) => t.v[t.kind === "CUBICSPLINE" ? 3 * k + 1 : k];
  if (i === t.t.length - 1 || time <= t.t[0] || t.kind === "STEP")
    return [...v(i)];
  const h = t.t[i + 1] - t.t[i],
    u = (time - t.t[i]) / h,
    a = v(i),
    b = v(i + 1);
  if (t.kind === "LINEAR")
    return t.path === "rotation"
      ? slerp(a, b, u)
      : a.map((x, k) => x + (b[k] - x) * u);
  assert.equal(t.kind, "CUBICSPLINE");
  const y = a.map(
    (x, k) =>
      (2 * u ** 3 - 3 * u * u + 1) * x +
      (u ** 3 - 2 * u * u + u) * h * t.v[3 * i + 2][k] +
      (-2 * u ** 3 + 3 * u * u) * b[k] +
      (u ** 3 - u * u) * h * t.v[3 * i + 3][k],
  );
  return t.path === "rotation" ? norm(y) : y;
}
export function beta(age, d, c) {
  if (age <= 0 || age >= d) return 0;
  if (age < c.overlayFadeInSeconds) return gamma(age, c.overlayFadeInSeconds);
  if (age > d - c.overlayFadeOutSeconds)
    return (
      1 - gamma(age - (d - c.overlayFadeOutSeconds), c.overlayFadeOutSeconds)
    );
  return 1;
}
export const gamma = (age, d) => {
  const t = Math.max(0, Math.min(1, age / d));
  return t * t * t * (10 + t * (-15 + 6 * t));
};
export function fk(src, runTime, shotTime, weight, carried = null) {
  const l = src.j.nodes.map((n) => ({
      position: [...(n.translation || [0, 0, 0])],
      quaternion: [...(n.rotation || [0, 0, 0, 1])],
      scale: [...(n.scale || [1, 1, 1])],
    })),
    paths = { translation: "position", rotation: "quaternion", scale: "scale" };
  for (const t of src.tracks.get("Run"))
    l[t.node][paths[t.path]] = sample(t, runTime);
  const native = [];
  for (const name of ["ArmR", "ForearmR"]) {
    const id = src.j.nodes.findIndex((n) => sanitize(n.name) === name),
      st = src.tracks
        .get("Shoot")
        .find((t) => t.node === id && t.path === "rotation");
    native.push(slerp(l[id].quaternion, sample(st, shotTime), weight));
    l[id].quaternion = carried?.[native.length - 1] ?? native.at(-1);
  }
  const parents = new Map();
  src.j.nodes.forEach((n, i) =>
    (n.children || []).forEach((c) => parents.set(c, i)),
  );
  const world = [];
  function calc(i) {
    if (world[i]) return world[i];
    const n = src.j.nodes[i],
      a = l[i],
      m = n.matrix || compose(a.position, a.quaternion, a.scale);
    return (world[i] = parents.has(i) ? mul(calc(parents.get(i)), m) : m);
  }
  src.j.nodes.forEach((_, i) => calc(i));
  return { local: l, world, native };
}
export function externalReport(repo, path, report) {
  const out = resolve(path);
  assert(
    out !== repo && !out.startsWith(repo + "/"),
    "External report path required",
  );
  let p = dirname(out);
  while (!existsSync(p)) p = dirname(p);
  const real = realpathSync(p);
  assert(
    real !== repo && !real.startsWith(repo + "/"),
    "Output ancestor resolves inside repo",
  );
  for (let q = out; ; q = dirname(q)) {
    try {
      assert(
        !lstatSync(q).isSymbolicLink(),
        "Symlink output or ancestor forbidden",
      );
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (dirname(q) === q) break;
  }
  writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
}
export const R = "05-Assets/prototype-3d/review/kai-unit-k/";
export async function inputs(repo) {
  const cfgPath = join(
      repo,
      R + "single-rig-pose-carry-study/single-rig-pose-carry-scenarios.json",
    ),
    cfg = JSON.parse(readFileSync(cfgPath));
  const paths = {
    recipe: cfgPath,
    helper: join(
      repo,
      R + "single-rig-pose-carry-study/single-rig-pose-carry-session.mjs",
    ),
    baselineHelper: join(repo, cfg.baselineHelperRelative),
    weightHelper: join(repo, cfg.weightHelperRelative),
    model: join(repo, cfg.sourceRelative),
    fit: join(repo, cfg.vfxRelative),
    three: join(repo, "game/node_modules/three/build/three.module.js"),
    loader: join(
      repo,
      "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js",
    ),
    skeleton: join(
      repo,
      "game/node_modules/three/examples/jsm/utils/SkeletonUtils.js",
    ),
  };
  const hashes = Object.fromEntries(
    Object.entries(paths).map(([k, p]) => [k, sha(readFileSync(p))]),
  );
  const T = await import(pathToFileURL(paths.three)),
    { GLTFLoader } = await import(pathToFileURL(paths.loader)),
    { clone } = await import(pathToFileURL(paths.skeleton));
  globalThis.ProgressEvent ??= class ProgressEvent {
    constructor(type, o) {
      this.type = type;
      Object.assign(this, o);
    }
  };
  const src = glb(paths.model),
    fitSrc = glb(paths.fit),
    parse = (b) =>
      new GLTFLoader().parseAsync(
        b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
        "",
      );
  const [g, fit] = await Promise.all([parse(src.b), parse(fitSrc.b)]);
  const { createSingleRigPoseCarrySession: factory } = await import(
      pathToFileURL(paths.helper)
    ),
    { createSingleRigOverlaySession: control } = await import(
      pathToFileURL(paths.baselineHelper)
    );
  return {
    cfg,
    paths,
    hashes,
    T,
    clone,
    src,
    fitSrc,
    g,
    fit,
    factory,
    control,
  };
}
function snapshot(g) {
  const a = [];
  g.scene.traverse((n) => {
    a.push({
      name: n.name,
      p: n.position.toArray(),
      q: n.quaternion.toArray(),
      s: n.scale.toArray(),
      children: n.children.map((x) => x.uuid),
      parent: n.parent?.uuid,
      geometry: n.geometry?.uuid,
      material: n.material?.uuid,
    });
    if (n.geometry)
      for (const [k, v] of Object.entries(n.geometry.attributes))
        a.push([
          n.name,
          k,
          sha(
            Buffer.from(v.array.buffer, v.array.byteOffset, v.array.byteLength),
          ),
        ]);
  });
  return JSON.stringify([
    a,
    g.animations.map((c) => [
      c.name,
      c.duration,
      c.tracks.map((t) => [
        t.name,
        sha(Buffer.from(t.times.buffer)),
        sha(Buffer.from(t.values.buffer)),
      ]),
    ]),
  ]);
}
export async function review(repo) {
  const x = await inputs(repo),
    { T, g, fit, clone, cfg, src, factory, control } = x;
  const start = snapshot(g) + snapshot(fit),
    groups = [],
    metrics = {
      maxLocalResidual: 0,
      maxWorldResidual: 0,
      maxNativeQuaternionResidual: 0,
      maxSkinResidual: 0,
      maxProtectedSkinResidual: 0,
      maxFootResidual: 0,
      skinVertices: 0,
      armWeightedExcluded: 0,
      protectedVertices: 0,
      poseSamples: 0,
    },
    all = [];
  const runD = g.animations.find((c) => c.name === "Run").duration,
    shotD = g.animations.find((c) => c.name === "Shoot").duration;
  const make = (f = factory) => {
    const s = f(T, g, fit, cfg, { cloneSkeleton: clone });
    all.push(s);
    return s;
  };
  const group = (name, f) => {
    try {
      f();
      groups.push({ name, status: "PASS" });
    } catch (e) {
      groups.push({ name, status: "NEEDS_WORK", error: e.stack });
    }
  };
  function driver(f = factory) {
    const s = make(f);
    let run = cfg.basePhaseSeconds,
      age = 0,
      active = false,
      carry = null,
      ca = 0;
    function expected() {
      const native = fk(src, run, age, active ? beta(age, shotD, cfg) : 0);
      return fk(
        src,
        run,
        age,
        active ? beta(age, shotD, cfg) : 0,
        carry
          ? carry.map((q, i) =>
              slerp(q, native.native[i], gamma(ca, cfg.bridgeDurationSeconds)),
            )
          : null,
      );
    }
    function shoot() {
      if (f === factory && (active || carry)) {
        carry = ["ArmR", "ForearmR"].map(
          (n) =>
            expected().local[
              src.j.nodes.findIndex((q) => sanitize(q.name) === n)
            ].quaternion,
        );
        ca = 0;
      } else carry = null;
      age = 0;
      active = true;
      s.triggerShoot();
    }
    function advance(dt, paused = false) {
      s.advance(dt, { paused });
      if (!paused) {
        run = (run + dt) % runD;
        if (active) {
          age = Math.min(shotD, age + dt);
          active = age < shotD;
        }
        if (carry) {
          ca = Math.min(cfg.bridgeDurationSeconds, ca + dt);
          if (ca >= cfg.bridgeDurationSeconds) carry = null;
        }
      }
    }
    function reset() {
      s.reset();
      run = cfg.basePhaseSeconds;
      age = 0;
      active = false;
      carry = null;
      ca = 0;
    }
    return {
      s,
      expected,
      shoot,
      advance,
      reset,
      get run() {
        return run;
      },
      get age() {
        return age;
      },
    };
  }
  // Expected skin uses raw glTF inverse-bind matrices and source-normalized float weights, not helper matrices.
  const skinData = [];
  let primitive = 0;
  for (const n of src.j.nodes)
    if (n.mesh !== undefined && n.skin !== undefined) {
      const skin = src.j.skins[n.skin],
        ibs = src.acc(skin.inverseBindMatrices);
      for (const p of src.j.meshes[n.mesh].primitives) {
        const ps = src.acc(p.attributes.POSITION),
          js = src.acc(p.attributes.JOINTS_0),
          ws = src.acc(p.attributes.WEIGHTS_0);
        for (let i = 0; i < ps.length; i++) {
          const w = ws[i].map((v) =>
              Math.fround(v / ws[i].reduce((s, v) => s + Math.abs(v), 0)),
            ),
            names = js[i].map((j) =>
              sanitize(src.j.nodes[skin.joints[j]].name),
            );
          skinData.push({
            i,
            primitive,
            p: ps[i],
            j: js[i].map((j) => skin.joints[j]),
            ib: js[i].map((j) => ibs[j]),
            w,
            excluded: names.some(
              (v, k) => w[k] > 0 && ["ArmR", "ForearmR"].includes(v),
            ),
            foot: names.some(
              (v, k) => w[k] >= 0.9 && ["FootL", "FootR"].includes(v),
            ),
          });
        }
        primitive++;
      }
    }
  metrics.skinVertices = skinData.length;
  metrics.armWeightedExcluded = skinData.filter((v) => v.excluded).length;
  metrics.protectedVertices = skinData.filter((v) => !v.excluded).length;
  function verify(d, skin = false) {
    const e = d.expected(),
      r = d.s.getOwnedResources(),
      arms = ["ArmR", "ForearmR"];
    for (let i = 0; i < src.j.nodes.length; i++) {
      const n = r.characterRoot.getObjectByName(sanitize(src.j.nodes[i].name));
      assert(n, "missing " + src.j.nodes[i].name);
      const l = e.local[i],
        res = Math.max(
          gap(n.position.toArray(), l.position),
          qgap(n.quaternion.toArray(), l.quaternion),
          gap(n.scale.toArray(), l.scale),
        );
      metrics.maxLocalResidual = Math.max(metrics.maxLocalResidual, res);
      assert(res < 7e-7, "local oracle " + n.name + " " + res);
      const w = gap(n.matrixWorld.toArray(), e.world[i]);
      metrics.maxWorldResidual = Math.max(metrics.maxWorldResidual, w);
      assert(w < 4e-6, "world oracle " + n.name + " " + w);
    }
    if (d.s.inspect().carry) {
      const q = d.s.inspect().carry.nativeLocalQuaternions;
      for (let i = 0; i < 2; i++) {
        const z = qgap(q[i], e.native[i]);
        metrics.maxNativeQuaternionResidual = Math.max(
          metrics.maxNativeQuaternionResidual,
          z,
        );
        assert(z < 7e-7, "native target cache " + arms[i] + " " + z);
      }
    }
    if (skin) {
      const meshes = [];
      r.characterRoot.traverse((n) => {
        if (n.isSkinnedMesh) meshes.push(n);
      });
      assert.equal(meshes.length, primitive);
      assert.equal(
        meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0),
        skinData.length,
      );
      for (const v of skinData) {
        const mesh = meshes[v.primitive];
        const want = [0, 0, 0];
        for (let k = 0; k < 4; k++) {
          const p = point(mul(e.world[v.j[k]], v.ib[k]), v.p);
          p.forEach((z, j) => (want[j] += z * v.w[k]));
        }
        const actual = mesh
            .getVertexPosition(v.i, new T.Vector3())
            .applyMatrix4(mesh.matrixWorld)
            .toArray(),
          z = gap(actual, want);
        metrics.maxSkinResidual = Math.max(metrics.maxSkinResidual, z);
        if (!v.excluded)
          metrics.maxProtectedSkinResidual = Math.max(
            metrics.maxProtectedSkinResidual,
            z,
          );
        if (v.foot)
          metrics.maxFootResidual = Math.max(metrics.maxFootResidual, z);
        assert(z < 7e-6, "skin oracle vertex " + v.i + " " + z);
      }
    }
    metrics.poseSamples++;
  }
  const ownSnapshot = (s) => {
    const r = s.getOwnedResources(),
      nodes = [];
    r.characterRoot?.traverse((n) =>
      nodes.push([
        n.uuid,
        n.position.toArray(),
        n.quaternion.toArray(),
        n.scale.toArray(),
        n.matrix.toArray(),
        n.matrixWorld.toArray(),
      ]),
    );
    return JSON.stringify([
      s.inspect(),
      nodes,
      r.characterMixer?._actions.map((a) => [
        a.time,
        a.weight,
        a.enabled,
        a.paused,
      ]),
      r.effectMixer?._actions.map((a) => [
        a.time,
        a.weight,
        a.enabled,
        a.paused,
      ]),
    ]);
  };
  group("01 pinned sources, recipe, engine and draft scope", () => {
    assert.equal(T.REVISION, "170");
    assert.equal(
      x.hashes.recipe,
      "b4df65d292e9984aaf5df665ffa8e31c6715983acf63b66a70459ca8ec4d06f6",
    );
    assert.equal(x.hashes.model, cfg.sourceSha256);
    assert.equal(x.hashes.fit, cfg.vfxSha256);
    assert.equal(x.hashes.baselineHelper, cfg.baselineHelperSha256);
    assert.equal(x.hashes.weightHelper, cfg.weightHelperSha256);
    assert.equal(
      x.hashes.helper,
      "c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae",
    );
    assert.equal(cfg.status, "DRAFT_REVIEW_ONLY");
    assert.deepEqual(cfg.rotationMask, [
      "ArmR.quaternion",
      "ForearmR.quaternion",
    ]);
    near(runD, 0.6, 1e-7);
    near(shotD, 0.6, 1e-7);
  });
  group("02 independent ownership and exact three derived track sets", () => {
    const s = make(),
      r = s.getOwnedResources();
    assert.notEqual(r.characterRoot, g.scene);
    assert.notEqual(
      r.effectMount,
      fit.scene.getObjectByName("Fit_MuzzleMount"),
    );
    assert.equal(
      r.effectMount.parent,
      r.characterRoot.getObjectByName("Muzzle"),
    );
    assert.deepEqual(
      r.derivedClips.map((c) => c.tracks.length),
      [37, 2, 2],
    );
    assert.deepEqual(
      r.derivedClips[1].tracks.map((t) => t.name),
      ["ArmR.quaternion", "ForearmR.quaternion"],
    );
    r.derivedClips.forEach((c) =>
      c.tracks.forEach((t) =>
        assert(!g.animations.some((c) => c.tracks.includes(t))),
      ),
    );
    assert.equal(s.inspect().resources.totalMixerCount, 2);
    assert.equal(s.rootGroup.children.length, 1);
  });
  group("03 native initial Run/source FK/skin, first Shoot unchanged", () => {
    const a = driver(),
      b = driver(control);
    verify(a, true);
    a.advance(0.17);
    b.advance(0.17);
    a.shoot();
    b.shoot();
    verify(a, true);
    assert.equal(a.s.inspect().carry.active, false);
    assert.equal(a.s.inspect().carry.triggerCount, 0);
    for (const n of ["ArmR", "ForearmR", "Muzzle"])
      near(
        gap(
          a.s
            .getOwnedResources()
            .characterRoot.getObjectByName(n)
            .matrixWorld.toArray(),
          b.s
            .getOwnedResources()
            .characterRoot.getObjectByName(n)
            .matrixWorld.toArray(),
        ),
        0,
        1e-12,
      );
  });
  group("04 source native envelope, fade endpoints and Run loop", () => {
    const d = driver();
    d.shoot();
    for (const dt of [
      0, 0.01, 0.02, 0.03, 0.2, 0.26, 0.04, 0.04, 0.00000003, 0.7,
    ]) {
      d.advance(dt);
      verify(d, dt === 0.26 || dt === 0.04);
      near(
        d.s.inspect().shot.weight,
        d.s.inspect().shot.active ? beta(d.age, shotD, cfg) : 0,
        1e-14,
      );
    }
  });
  group("05 interrupt cut C0 and frozen66 nonzero witness", () => {
    const d = driver(),
      c = driver(control);
    for (const a of [d, c]) {
      a.advance(0.17);
      a.shoot();
      a.advance(0.25);
    }
    const p = d.s.inspect().markers.Muzzle,
      pc = c.s.inspect().markers.Muzzle;
    d.shoot();
    c.shoot();
    verify(d, true);
    metrics.cutJumpM = Math.hypot(
      ...d.s.inspect().markers.Muzzle.map((x, i) => x - p[i]),
    );
    metrics.controlCutJumpM = Math.hypot(
      ...c.s.inspect().markers.Muzzle.map((x, i) => x - pc[i]),
    );
    near(metrics.cutJumpM, 0, 1e-12);
    assert(metrics.controlCutJumpM > 0.5);
    assert.equal(d.s.inspect().carry.active, true);
  });
  group("06 moving live native target through quintic bridge", () => {
    const d = driver();
    d.advance(0.17);
    d.shoot();
    d.advance(0.25);
    d.shoot();
    const first = d.s.inspect().carry.nativeLocalQuaternions;
    for (const dt of [0.01, 0.025, 0.04, 0.044, 0.001, 0.001]) {
      d.advance(dt);
      verify(d, true);
      near(
        d.s.inspect().carry.weight,
        gamma(d.s.inspect().carry.ageSeconds, 0.12),
        1e-12,
      );
    }
    assert(
      qgap(first[0], d.s.inspect().carry.nativeLocalQuaternions[0]) > 0.01,
    );
    assert.equal(d.s.inspect().carry.active, false);
  });
  group("07 rapid recursive interruption captures rendered pose", () => {
    const d = driver();
    d.shoot();
    d.advance(0.17);
    for (let i = 0; i < 24; i++) {
      const r = d.s.getOwnedResources(),
        before = ["ArmR", "ForearmR"].map((n) =>
          r.characterRoot.getObjectByName(n).quaternion.toArray(),
        ),
        m = d.s.inspect().markers.Muzzle;
      d.shoot();
      assert.deepEqual(d.s.inspect().carry.capturedLocalQuaternions, before);
      near(
        Math.hypot(...d.s.inspect().markers.Muzzle.map((x, i) => x - m[i])),
        0,
        1e-12,
      );
      verify(d, i % 8 === 0);
      d.advance(i % 3 === 0 ? 0 : 0.007);
      verify(d);
    }
    assert.equal(d.s.inspect().carry.triggerCount, 24);
    assert.equal(d.s.inspect().resources.characterActionCount, 3);
  });
  group("08 repeated dt0 prevents PropertyMixer cached-write feedback", () => {
    const d = driver();
    d.shoot();
    d.advance(0.16);
    d.shoot();
    d.advance(0.035);
    const before = ownSnapshot(d.s);
    for (let i = 0; i < 50; i++) {
      d.advance(0);
      verify(d);
    }
    assert.equal(ownSnapshot(d.s), before);
    d.advance(0.005);
    verify(d, true);
  });
  group(
    "09 pause freezes pose/bridge while active FX advances and expires",
    () => {
      const d = driver();
      d.shoot();
      d.advance(0.2);
      d.shoot();
      d.advance(0.03);
      d.s.triggerBurst();
      const r = d.s.inspect(),
        pose = ["ArmR", "ForearmR"].map((n) =>
          d.s
            .getOwnedResources()
            .characterRoot.getObjectByName(n)
            .quaternion.toArray(),
        );
      for (const dt of [0.04, 0.08, 0.1]) {
        d.advance(dt, true);
        assert.equal(d.s.inspect().characterMixerTime, r.characterMixerTime);
        assert.deepEqual(d.s.inspect().carry, r.carry);
        assert.deepEqual(d.s.inspect().shot, r.shot);
        assert.deepEqual(
          ["ArmR", "ForearmR"].map((n) =>
            d.s
              .getOwnedResources()
              .characterRoot.getObjectByName(n)
              .quaternion.toArray(),
          ),
          pose,
        );
        verify(d, true);
      }
      assert.equal(d.s.inspect().burst.visible, false);
      near(d.s.inspect().effectMixerTime - r.effectMixerTime, 0.22, 1e-12);
      d.advance(0.09);
      verify(d, true);
    },
  );
  group(
    "10 invalid delta/options reject atomically before actual/native mutation",
    () => {
      const d = driver();
      d.shoot();
      d.advance(0.17);
      d.shoot();
      d.advance(0.03);
      d.s.triggerBurst();
      for (const args of [
        [-1],
        [NaN],
        [Infinity],
        [Number.MAX_VALUE],
        [0.1, null],
        [0.1, []],
        [0.1, { paused: 1 }],
        [0.1, { paused: "true" }],
        [0.1, "x"],
      ]) {
        const b = ownSnapshot(d.s);
        assert.throws(() => d.s.advance(...args));
        assert.equal(ownSnapshot(d.s), b);
      }
      verify(d, true);
    },
  );
  group("11 inspection is pure and returned arrays are copied", () => {
    const d = driver();
    d.shoot();
    d.advance(0.18);
    d.shoot();
    d.advance(0.02);
    const r = d.s.getOwnedResources();
    let calls = 0;
    const originals = [];
    for (const n of [d.s.rootGroup, r.characterRoot, r.effectMount])
      for (const k of ["updateMatrixWorld", "updateWorldMatrix"]) {
        originals.push([n, k, n[k]]);
        n[k] = () => {
          calls++;
          throw Error("inspection mutated matrices");
        };
      }
    const before = ownSnapshot(d.s);
    for (let i = 0; i < 20; i++) d.s.inspect();
    const a = d.s.inspect();
    a.carry.nativeLocalQuaternions[0][0] = 999;
    a.carry.capturedLocalQuaternions[1][0] = 999;
    a.markers.Muzzle[0] = 999;
    a.effect.mountWorldMatrix[0] = 999;
    a.actions[0].time = 999;
    assert.equal(ownSnapshot(d.s), before);
    assert.equal(calls, 0);
    originals.forEach(([n, k, f]) => (n[k] = f));
    verify(d);
  });
  group(
    "12 reset restores source phase with stable references and clocks",
    () => {
      const d = driver();
      d.shoot();
      d.advance(0.2);
      d.shoot();
      d.advance(0.04);
      d.s.triggerBurst();
      d.advance(0.05, true);
      const r = d.s.getOwnedResources(),
        b = d.s.inspect();
      d.reset();
      const a = d.s.getOwnedResources();
      for (const k of [
        "characterRoot",
        "characterMixer",
        "effectMount",
        "effectMixer",
      ])
        assert.equal(a[k], r[k]);
      assert.deepEqual(a.derivedClips, r.derivedClips);
      assert.equal(d.s.inspect().characterMixerTime, b.characterMixerTime);
      assert.equal(d.s.inspect().effectMixerTime, b.effectMixerTime);
      assert.equal(d.s.inspect().carry.triggerCount, 0);
      assert.equal(d.s.inspect().carry.capturedLocalQuaternions, null);
      assert.equal(d.s.inspect().burst.visible, false);
      verify(d, true);
      d.shoot();
      verify(d);
    },
  );
  group(
    "13 independent simultaneous sessions do not share animated state",
    () => {
      const a = driver(),
        b = driver();
      const br = b.s.getOwnedResources();
      const frozen = ownSnapshot(b.s);
      a.shoot();
      a.advance(0.24);
      a.shoot();
      a.advance(0.03);
      a.s.triggerBurst();
      assert.equal(ownSnapshot(b.s), frozen);
      for (const k of [
        "characterRoot",
        "characterMixer",
        "effectMount",
        "effectMixer",
      ])
        assert.notEqual(a.s.getOwnedResources()[k], br[k]);
      a.s.dispose();
      verify(b, true);
    },
  );
  group("14 terminal idempotent disposal unbinds only owned roots", () => {
    const s = make(),
      r = s.getOwnedResources();
    let disposeCalls = 0;
    const listeners = [];
    for (const model of [g, fit])
      model.scene.traverse((n) => {
        for (const o of [
          n.geometry,
          ...(Array.isArray(n.material) ? n.material : [n.material]),
        ].filter(Boolean)) {
          const f = () => disposeCalls++;
          o.addEventListener("dispose", f);
          listeners.push([o, f]);
        }
      });
    s.triggerShoot();
    s.triggerBurst();
    s.advance(0.03);
    s.dispose();
    const b = JSON.stringify(s.inspect());
    assert.equal(JSON.stringify(s.dispose()), b);
    for (const f of ["triggerShoot", "triggerBurst", "advance", "reset"])
      assert.throws(() => s[f](0.01));
    assert.equal(r.characterRoot.parent, null);
    assert.equal(r.effectMount.parent, null);
    assert.equal(s.rootGroup.children.length, 0);
    assert.equal(r.characterMixer._actions.length, 0);
    assert.equal(r.effectMixer._actions.length, 0);
    assert.equal(disposeCalls, 0);
    listeners.forEach(([o, f]) => o.removeEventListener("dispose", f));
    assert.equal(s.inspect().resources.totalMixerCount, 0);
    assert.equal(s.inspect().carry.nativeLocalQuaternions, null);
  });
  group(
    "15 constructor rejects invalid contract before touching sources",
    () => {
      const bad = [
        { ...cfg, bridgeDurationSeconds: 0 },
        { ...cfg, bridgeDurationSeconds: Infinity },
        { ...cfg, bridgeDurationSeconds: shotD },
        { ...cfg, basePhaseSeconds: -1 },
        { ...cfg, basePhaseSeconds: runD },
        { ...cfg, rotationMask: ["ArmR.quaternion", "ArmR.quaternion"] },
        { ...cfg, rotationMask: ["ArmR.quaternion", "Pelvis.quaternion"] },
        { ...cfg, overlayFadeInSeconds: 0 },
      ];
      for (const c of bad)
        assert.throws(() => factory(T, g, fit, c, { cloneSkeleton: clone }));
      assert.throws(() =>
        factory({ ...T, REVISION: "169" }, g, fit, cfg, {
          cloneSkeleton: clone,
        }),
      );
      assert.throws(() =>
        factory(T, g, fit, cfg, { cloneSkeleton: () => g.scene }),
      );
      assert.throws(() => factory(T, g, fit, cfg, {}));
      assert.equal(snapshot(g) + snapshot(fit), start);
    },
  );
  group(
    "16 protected body/feet and all skinned vertices at selected bridge steps",
    () => {
      assert.equal(metrics.skinVertices, 6832);
      assert.equal(metrics.armWeightedExcluded, 616);
      assert.equal(metrics.protectedVertices, 6216);
      const d = driver();
      d.advance(0.11);
      d.shoot();
      d.advance(0.32);
      d.shoot();
      for (const dt of [0, 0.02, 0.04, 0.059999, 0.000001, 0.48, 0.7]) {
        d.advance(dt);
        verify(d, true);
      }
      assert(metrics.maxProtectedSkinResidual < 7e-6);
      assert(metrics.maxFootResidual < 7e-6);
    },
  );
  group(
    "17 bridge and shot exact boundary, idle retrigger remains native",
    () => {
      const d = driver();
      d.shoot();
      d.advance(0.6);
      d.advance(0.00000003);
      assert.equal(d.s.inspect().shot.active, false);
      d.shoot();
      assert.equal(d.s.inspect().carry.active, false);
      d.advance(0.1);
      d.shoot();
      d.advance(0.12);
      assert.equal(d.s.inspect().carry.active, false);
      near(d.s.inspect().carry.weight, 1, 1e-12);
      verify(d, true);
      d.advance(2);
      verify(d);
    },
  );
  group("18 source object and retained source bytes immutable", () => {
    all.forEach((s) => s.dispose());
    assert.equal(snapshot(g) + snapshot(fit), start);
    for (const [k, p] of Object.entries(x.paths))
      assert.equal(sha(readFileSync(p)), x.hashes[k]);
    assert.equal(g.scene.parent, null);
    assert.equal(fit.scene.parent, null);
  });
  return {
    status: groups.every((g) => g.status === "PASS") ? "PASS" : "NEEDS_WORK",
    review:
      "fresh independent bounded analytic audit; expected quaternion/FK/skin from raw GLB samplers, no helper math as oracle",
    targetCommit: "afa36f27017df4fc88b0b66c0b7162180ab53641",
    observedCheckoutCommit: execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: repo,
      encoding: "utf8",
    }).trim(),
    groupCount: groups.length,
    inputHashes: x.hashes,
    oracleTolerances: { local: 7e-7, world: 4e-6, skin: 7e-6 },
    metrics,
    groups,
    limits: [
      "Finite sampled pose/C0 cuts only; no C1, velocity, acceleration, art, aim, contact, game integration, perf or G1 validation.",
      "Native source float samplers are evaluated with independent double math; bounded float residual tolerances are reported.",
      "No provider, new model, animation, renderer, install, game-check or asset generation call.",
    ],
  };
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [repoArg, out] = process.argv.slice(2);
  assert(repoArg && out, "REPO EXTERNAL_REPORT_JSON required");
  const repo = realpathSync(resolve(repoArg));
  const r = await review(repo);
  externalReport(repo, out, r);
  console.log(
    JSON.stringify(
      {
        status: r.status,
        groups: r.groupCount,
        metrics: r.metrics,
        failures: r.groups.filter((g) => g.status !== "PASS"),
      },
      null,
      2,
    ),
  );
  if (r.status !== "PASS") process.exitCode = 1;
}
