// Independent ST70 review math and audit. No source mutation.
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  realpathSync,
  lstatSync,
  existsSync,
  mkdirSync,
  copyFileSync,
  symlinkSync,
  linkSync,
} from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { gunzipSync } from "node:zlib";
export const sha = (b) => createHash("sha256").update(b).digest("hex");
export const mag = (a) => Math.hypot(...a),
  sub = (a, b) => a.map((x, i) => x - b[i]),
  gap = (a, b) => Math.max(0, ...a.map((x, i) => Math.abs(x - b[i])));
export const unit = (q) => q.map((x) => x / mag(q));
export const product = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const qgap = (a, b) =>
  Math.min(
    gap(a, b),
    gap(
      a,
      b.map((x) => -x),
    ),
  );
export function rotationVector(q, anchor) {
  const a = unit(anchor),
    b = unit(q);
  let d = unit(product(b, [-a[0], -a[1], -a[2], a[3]]));
  if (d[3] < 0) d = d.map((x) => -x);
  const n = mag(d.slice(0, 3)),
    k = n < 1e-14 ? 2 : (2 * Math.atan2(n, d[3])) / n;
  return d.slice(0, 3).map((x) => x * k);
}
export function exp(v) {
  const n = mag(v),
    k = n === 0 ? 0.5 : Math.sin(n / 2) / n;
  return [...v.map((x) => x * k), Math.cos(n / 2)];
}
export function slerp(aa, bb, t) {
  let a = unit(aa),
    b = unit(bb),
    d = a.reduce((s, x, i) => s + x * b[i], 0);
  if (d < 0) {
    d = -d;
    b = b.map((x) => -x);
  }
  if (d > 1 - 1e-10) return unit(a.map((x, i) => x + (b[i] - x) * t));
  const h = Math.acos(Math.min(1, d)),
    s = Math.sin(h);
  return a.map(
    (x, i) => (Math.sin((1 - t) * h) * x + Math.sin(t * h) * b[i]) / s,
  );
}
export function derivative(a, n, f, h, side) {
  assert(h > 0 && Number.isFinite(h));
  assert(["left", "right"].includes(side));
  return a.map((x, i) =>
    side === "left"
      ? (3 * x - 4 * n[i] + f[i]) / (2 * h)
      : (-3 * x + 4 * n[i] - f[i]) / (2 * h),
  );
}
export const angular = (a, n, f, h, side) =>
  derivative([0, 0, 0], rotationVector(n, a), rotationVector(f, a), h, side);
export const gamma = (t, T) => {
  const u = Math.max(0, Math.min(1, t / T));
  return u * u * u * (10 + u * (-15 + 6 * u));
};
// Expanded polynomial avoids cancellation in the independent reference at very small u.
export const theta = (t, T) => {
  const u = Math.max(0, Math.min(1, t / T));
  return T * u * (1 + u * (-1.5 + u * (1 - 0.25 * u)));
};
export const predict = (captured, omega, t, T) =>
  unit(product(exp(omega.map((w) => w * theta(t, T))), captured));
export const carry = (captured, omega, native, t, T) =>
  slerp(predict(captured, omega, t, T), native, gamma(t, T));
export function mathFixtures() {
  const checks = [],
    check = (name, fn) => {
      fn();
      checks.push({ name, status: "PASS" });
    },
    near = (a, b, t = 1e-10) => assert(Math.abs(a - b) < t, `${a} != ${b}`),
    vecnear = (a, b, t = 1e-9) => assert(gap(a, b) < t, `${a} != ${b}`),
    T = 0.12,
    q0 = exp([0.3, -0.5, 0.7]),
    w = [2, -1, 0.8],
    v = [-0.6, 0.8, 1.2],
    target0 = exp([-0.2, 0.7, 0.4]),
    native = (t) => product(exp(v.map((x) => x * t)), target0);
  check(
    "taper3 integral endpoints, clamped range and derivative samples",
    () => {
      near(theta(0, T), 0);
      near(theta(T, T), T / 4);
      near(theta(-1, T), 0);
      near(theta(1, T), T / 4);
      for (const t of [0.01, 0.03, 0.07, 0.11]) {
        const h = 1e-6;
        near(
          (theta(t + h, T) - theta(t - h, T)) / (2 * h),
          (1 - t / T) ** 3,
          3e-10,
        );
        assert(theta(t, T) >= 0 && theta(t, T) <= T / 4);
      }
    },
  );
  check("SO3 exp/log spatial multiplication and antipodal invariance", () => {
    const h = 1 / 15360,
      p = (t) => product(exp(w.map((x) => x * t)), q0);
    vecnear(angular(q0, p(h), p(2 * h), h, "right"), w, 1e-10);
    vecnear(
      rotationVector(
        p(h).map((x) => -x),
        q0.map((x) => -x),
      ),
      w.map((x) => x * h),
      1e-12,
    );
    assert(
      qgap(product(q0, exp(w.map((x) => x * 0.02))), predict(q0, w, 0.02, T)) >
        0.001,
    );
  });
  check(
    "quintic blend endpoint poses and finite endpoint-rate convergence",
    () => {
      assert(qgap(carry(q0, w, native(0), 0, T), q0) < 1e-14);
      assert(qgap(carry(q0, w, native(T), T, T), native(T)) < 1e-14);
      const start = [],
        end = [];
      for (const h of [1 / 240, 1 / 960, 1 / 3840, 1 / 15360]) {
        start.push(
          mag(
            sub(
              angular(
                q0,
                carry(q0, w, native(h), h, T),
                carry(q0, w, native(2 * h), 2 * h, T),
                h,
                "right",
              ),
              w,
            ),
          ),
        );
        end.push(
          mag(
            sub(
              angular(
                native(T),
                carry(q0, w, native(T - h), T - h, T),
                carry(q0, w, native(T - 2 * h), T - 2 * h, T),
                h,
                "left",
              ),
              v,
            ),
          ),
        );
      }
      assert(start.every((x, i) => i === 0 || x < start[i - 1]));
      assert(end.every((x, i) => i === 0 || x < end[i - 1]));
      assert(start.at(-1) < 0.0001);
      assert(end.at(-1) < 0.0001);
    },
  );
  check(
    "prediction total angle bound, zero omega and input immutability",
    () => {
      const old = JSON.stringify([q0, w]);
      for (const t of [0, 0.01, 0.04, 0.08, 0.12])
        near(
          mag(rotationVector(predict(q0, w, t, T), q0)),
          mag(w) * theta(t, T),
          1e-12,
        );
      assert(qgap(predict(q0, [0, 0, 0], 0.05, T), q0) < 1e-14);
      assert.equal(JSON.stringify([q0, w]), old);
    },
  );
  check("separate branch anchors do not convert a jump to velocity", () => {
    const h = 1 / 960,
      a = [1, 2, 3],
      b = [31, 42, 53],
      rate = [0.4, -0.2, 0.8];
    vecnear(
      derivative(
        a,
        a.map((x, i) => x - rate[i] * h),
        a.map((x, i) => x - 2 * rate[i] * h),
        h,
        "left",
      ),
      rate,
      1e-11,
    );
    vecnear(
      derivative(
        b,
        b.map((x, i) => x + rate[i] * h),
        b.map((x, i) => x + 2 * rate[i] * h),
        h,
        "right",
      ),
      rate,
      1e-10,
    );
  });
  return checks;
}
if (process.argv[2] === "--fixtures")
  console.log(JSON.stringify(mathFixtures(), null, 2));
export function csv(text) {
  const lines = [],
    row = [];
  let cell = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      cell = "";
      if (row.some((x) => x !== "")) lines.push([...row]);
      row.length = 0;
    } else if (c !== "\r") cell += c;
  }
  assert(!quoted);
  if (cell || row.length) {
    row.push(cell);
    lines.push(row);
  }
  const keys = lines.shift();
  assert.equal(new Set(keys).size, keys.length);
  return lines.map((a) => {
    assert.equal(a.length, keys.length);
    return Object.fromEntries(keys.map((k, i) => [k, a[i]]));
  });
}
export const N = (r, k) => {
  assert(r[k] !== "" && r[k] !== undefined, "missing " + k);
  const v = Number(r[k]);
  assert(Number.isFinite(v), k + " nonfinite");
  return v;
};
export const V = (r, p, n = 3) =>
  ["x", "y", "z", "w"].slice(0, n).map((k) => N(r, p + "_" + k));
export const near = (a, b, t = 1e-9) =>
  assert(Math.abs(a - b) <= t, `${a} != ${b}, tol${t}`);
export const vecnear = (a, b, t = 1e-9) =>
  assert(gap(a, b) <= t, `${a} != ${b}, tol${t}`);
export function externalOutput(repo, pkg, arg) {
  const out = resolve(arg);
  assert(
    ![repo, pkg].some((p) => out === p || out.startsWith(p + "/")),
    "External output required",
  );
  for (let p = out; ; p = dirname(p)) {
    try {
      const s = lstatSync(p);
      assert(!s.isSymbolicLink(), "Symlink output/ancestor");
      if (p === out)
        assert(s.isFile() && s.nlink === 1, "Unsafe existing report target");
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (dirname(p) === p) break;
  }
  return out;
}
export async function inputs(repo, pkg) {
  const O = await import(
      pathToFileURL(
        join(repo, "04-Dev-Plan/qa/ST-22-68/reviewer/review-core.mjs"),
      )
    ),
    x = await O.inputs(repo),
    cfg = JSON.parse(
      readFileSync(join(pkg, "single-rig-velocity-carry-scenarios.json")),
    ),
    { createSingleRigVelocityCarrySession: factory } = await import(
      pathToFileURL(join(pkg, "single-rig-velocity-carry-session.mjs"))
    );
  return {
    O,
    ...x,
    old: x.cfg,
    cfg,
    factory,
    control: x.factory,
    runD: x.g.animations.find((c) => c.name === "Run").duration,
    shotD: x.g.animations.find((c) => c.name === "Shoot").duration,
  };
}
// Separate raw glTF sampler/FK model. No candidate functions or Three quaternion interpolation as oracle.
export function analyticDriver(x, variant = "candidate70") {
  const { O, src, cfg, runD, shotD } = x,
    names = ["ArmR", "ForearmR"],
    ids = names.map((n) =>
      src.j.nodes.findIndex((v) => O.sanitize(v.name) === n),
    );
  let run = cfg.basePhaseSeconds,
    shotAge = 0,
    shotActive = false,
    shotCount = 0,
    cap = null,
    omega = null,
    carryAge = 0,
    carryActive = false,
    carryCount = 0,
    lastEstimate = null,
    charClock = 0,
    fxClock = 0,
    paused = false,
    burstAge = 0,
    burst = false,
    burstCount = 0,
    disposed = false;
  const mod = (t, d) => ((t % d) + d) % d;
  function native(off = 0, baseOnly = false) {
    const age = Math.max(0, Math.min(shotD, shotAge + off)),
      w = baseOnly ? 0 : O.beta(age, shotD, cfg);
    return O.fk(src, mod(run + off, runD), age, w);
  }
  function display(off = 0, baseOnly = false) {
    const n = native(off, baseOnly);
    const authoredAge = shotAge + off,
      retained =
        off < 0 &&
        cap &&
        omega &&
        authoredAge >= 0 &&
        authoredAge < cfg.bridgeDurationSeconds;
    if (!(carryActive || retained) || baseOnly) return n.native;
    const age = Math.max(0, Math.min(cfg.bridgeDurationSeconds, authoredAge));
    return cap.map((q, i) =>
      variant === "candidate70"
        ? carry(q, omega[i], n.native[i], age, cfg.bridgeDurationSeconds)
        : slerp(q, n.native[i], gamma(age, cfg.bridgeDurationSeconds)),
    );
  }
  function pose() {
    const n = O.fk(
      src,
      run,
      shotAge,
      shotActive ? O.beta(shotAge, shotD, cfg) : 0,
    );
    return {
      ...O.fk(
        src,
        run,
        shotAge,
        shotActive ? O.beta(shotAge, shotD, cfg) : 0,
        carryActive ? display() : null,
      ),
      base: O.fk(src, run, 0, 0),
      native: n.native,
    };
  }
  function shoot() {
    assert(!disposed);
    const interrupted = shotActive || carryActive,
      outgoing = pose().local.filter((_, i) => ids.includes(i)),
      qs = ids.map((i) => pose().local[i].quaternion);
    let estimate = null;
    if (interrupted && variant === "candidate70") {
      if (carryActive && carryAge <= cfg.velocityBoundaryEpsilonSeconds)
        estimate = {
          omega: omega.map((v) => [...v]),
          mode: "near-start-reuse-captured-rate",
          h: null,
        };
      else {
        let baseOnly = shotAge <= cfg.velocityBoundaryEpsilonSeconds,
          h = baseOnly
            ? cfg.velocitySampleSeconds
            : Math.min(
                cfg.velocitySampleSeconds,
                shotAge / 2,
                carryActive ? carryAge / 2 : Infinity,
              ),
          mode = baseOnly
            ? "near-start-native-Run-continuation"
            : h < cfg.velocitySampleSeconds
              ? "adaptive-left-in-current-regime"
              : "fixed-left-in-current-regime";
        if (
          !Number.isFinite(h) ||
          h <= 0 ||
          run - h === run ||
          (!baseOnly && shotAge - h === shotAge)
        ) {
          if (carryActive)
            estimate = {
              omega: omega.map((v) => [...v]),
              mode: "unrepresentable-step-reuse-captured-rate",
              h: null,
            };
          else {
            baseOnly = true;
            h = cfg.velocitySampleSeconds;
            mode = "unrepresentable-step-native-Run-continuation";
          }
        }
        if (!estimate) {
          const through = Boolean(
            !carryActive &&
            !baseOnly &&
            cap &&
            omega &&
            shotAge - 2 * h >= 0 &&
            shotAge - 2 * h < cfg.bridgeDurationSeconds,
          );
          if (through)
            mode =
              h < cfg.velocitySampleSeconds
                ? "adaptive-left-through-completed-bridge"
                : "fixed-left-through-completed-bridge";
          const anchor = baseOnly ? native(0, true).native : qs,
            a = display(-h, baseOnly),
            b = display(-2 * h, baseOnly);
          estimate = {
            omega: anchor.map((q, i) => angular(q, a[i], b[i], h, "left")),
            mode,
            h,
            through,
          };
        }
      }
      omega = estimate?.omega ?? null;
      lastEstimate = estimate
        ? {
            mode: estimate.mode,
            effectiveSampleSeconds: estimate.h,
            stencilUsesCompletedBridge: estimate.through ?? false,
          }
        : null;
    }
    cap = interrupted ? qs : null;
    shotAge = 0;
    shotActive = true;
    shotCount++;
    carryAge = 0;
    carryActive = interrupted;
    if (interrupted) carryCount++;
  }
  function advance(dt, nextPaused = false) {
    if (disposed) return;
    paused = nextPaused;
    fxClock += dt;
    if (!paused) {
      charClock += dt;
      run = (run + dt) % runD;
      if (carryActive) {
        carryAge = Math.min(cfg.bridgeDurationSeconds, carryAge + dt);
        carryActive = carryAge < cfg.bridgeDurationSeconds;
      }
      if (shotActive) {
        shotAge = Math.min(shotD, shotAge + dt);
        shotActive = shotAge < shotD;
      }
    }
    if (burst) {
      burstAge = Math.min(
        x.fit.animations.find((c) => c.name === "MuzzleBurst").duration,
        burstAge + dt,
      );
      burst =
        burstAge <
        x.fit.animations.find((c) => c.name === "MuzzleBurst").duration;
    }
  }
  function reset() {
    run = cfg.basePhaseSeconds;
    shotAge = shotCount = carryAge = carryCount = burstAge = burstCount = 0;
    shotActive = carryActive = paused = burst = false;
    cap = omega = lastEstimate = null;
  }
  return {
    pose,
    shoot,
    advance,
    reset,
    triggerBurst: () => {
      burst = true;
      burstAge = 0;
      burstCount++;
    },
    dispose: () => {
      disposed = true;
      paused = shotActive = carryActive = burst = false;
    },
    native,
    display,
    snapshot: () => ({
      run,
      shotAge,
      shotActive,
      shotCount,
      cap,
      omega,
      carryAge,
      carryActive,
      carryCount,
      lastEstimate,
      charClock,
      fxClock,
      paused,
      burstAge,
      burst,
      burstCount,
      disposed,
    }),
  };
}
export function analyticReplay(x, sc, time, last, variant = "candidate70") {
  const d = analyticDriver(x, variant);
  let cursor = 0;
  for (let i = 0; i < sc.shootTimesSeconds.length && i <= last; i++) {
    const at = sc.shootTimesSeconds[i];
    if (at > time + 1e-12) break;
    d.advance(at - cursor);
    d.shoot();
    cursor = at;
  }
  d.advance(Math.max(0, time - cursor));
  return { ...d.pose(), state: d.snapshot() };
}
export function directReplay(x, sc, time, last, variant = "candidate70") {
  const s = (variant === "candidate70" ? x.factory : x.control)(
    x.T,
    x.g,
    x.fit,
    variant === "candidate70" ? x.cfg : x.old,
    { cloneSkeleton: x.clone },
  );
  try {
    let cursor = 0;
    for (let i = 0; i < sc.shootTimesSeconds.length && i <= last; i++) {
      const at = sc.shootTimesSeconds[i];
      if (at > time + 1e-12) break;
      s.advance(at - cursor);
      s.triggerShoot();
      cursor = at;
    }
    s.advance(Math.max(0, time - cursor));
    const r = s.inspect(),
      root = s.getOwnedResources().characterRoot;
    return {
      receipt: r,
      markers: r.markers,
      arms: Object.fromEntries(
        ["ArmR", "ForearmR"].map((n) => [
          n,
          root.getObjectByName(n).quaternion.toArray(),
        ]),
      ),
    };
  } finally {
    s.dispose();
  }
}
export async function review(repoArg, pkgArg, outArg) {
  const repo = realpathSync(resolve(repoArg)),
    pkg = realpathSync(resolve(pkgArg)),
    out = externalOutput(repo, pkg, outArg),
    x = await inputs(repo, pkg),
    { O, T, g, fit, cfg, old, src, clone, factory, control } = x,
    pin = "d61aacb970493168eec0ec3ed8025182ba052f89",
    groups = [],
    stats = {
      poses: 0,
      metrics: 0,
      maxSourceMarkerResidualM: 0,
      maxSourceQuaternionResidual: 0,
      maxNativeQuaternionResidual: 0,
      maxCapturedQuaternionResidual: 0,
      maxEstimatedOmegaSourceResidualRadps: 0,
      maxStoredOmegaFormulaQuaternionResidual: 0,
      maxMetricResidual: 0,
      maxTrajectorySourceResidualM: 0,
      maxDirectReplayResidual: 0,
      maxSkinResidualM: 0,
      skinCount: 0,
      protectedSkinCount: 0,
      maxProtectedSkinResidualM: 0,
      maxFootSkinResidualM: 0,
    },
    results = {};
  const check = (name, fn) => {
      try {
        const detail = fn();
        assert(!(detail instanceof Promise));
        groups.push({ name, status: "PASS", ...(detail ? { detail } : {}) });
      } catch (e) {
        groups.push({ name, status: "NEEDS_WORK", error: e.stack });
      }
    },
    hashFile = (p) => sha(readFileSync(p));
  const a = JSON.parse(readFileSync(join(pkg, "velocity-carry-audit.json"))),
    dcfg = JSON.parse(readFileSync(join(repo, cfg.diagnosticRecipeRelative))),
    scMap = new Map(dcfg.scenarios.map((s) => [s.id, s])),
    seams = new Map(a.seams.map((s) => [s.id, s])),
    poses = csv(
      gunzipSync(
        readFileSync(join(pkg, "velocity-carry-poses.csv.gz")),
      ).toString(),
    ),
    metrics = csv(
      gunzipSync(
        readFileSync(join(pkg, "velocity-carry-metrics.csv.gz")),
      ).toString(),
    ),
    trajectories = csv(
      gunzipSync(
        readFileSync(join(pkg, "velocity-carry-trajectories.csv.gz")),
      ).toString(),
    ),
    poseMap = new Map(poses.map((p) => [p.variant + "|" + p.row_id, p])),
    ids = Object.fromEntries(
      [...dcfg.markers, ...dcfg.joints].map((n) => [
        n,
        src.j.nodes.findIndex((v) => O.sanitize(v.name) === n),
      ]),
    );
  stats.poses = poses.length;
  stats.metrics = metrics.length;
  const manifest = JSON.parse(readFileSync(join(pkg, "DELIVERABLES.json"))),
    provenance = manifest.files.map((f) => ({
      file: f,
      sha256: hashFile(join(pkg, f)),
    })),
    before = Object.fromEntries(provenance.map((r) => [r.file, r.sha256])),
    sourcePaths = {
      ...x.paths,
      ...Object.fromEntries(
        ["kai", "terrain-kit", "thorna", "verdant-kit", "verdant-scenery"].map(
          (n) => [
            "runtime-" + n,
            join(repo, "game/public/assets/prototype3d/" + n + ".glb"),
          ],
        ),
      ),
    },
    sourceBefore = Object.fromEntries(
      Object.entries(sourcePaths).map(([k, p]) => [k, hashFile(p)]),
    ),
    all = [];
  const make = (
      f = factory,
      c = cfg,
      t = T,
      deps = { cloneSkeleton: clone },
    ) => {
      const s = f(t, g, fit, c, deps);
      all.push(s);
      return s;
    },
    build = (s) => {
      s.advance(0.17);
      s.triggerShoot();
      s.advance(0.03);
      s.triggerShoot();
    },
    arms = (s) =>
      dcfg.joints.map((n) =>
        s
          .getOwnedResources()
          .characterRoot.getObjectByName(n)
          .quaternion.toArray(),
      ),
    snap = (s) => {
      const r = s.getOwnedResources(),
        ns = [];
      r.characterRoot?.traverse((n) =>
        ns.push([
          n.position.toArray(),
          n.quaternion.toArray(),
          n.scale.toArray(),
          n.matrixWorld.toArray(),
        ]),
      );
      return JSON.stringify([s.inspect(), ns]);
    };
  const loadedBefore = sourceSnapshot(g) + sourceSnapshot(fit),
    awaitlessWorker = await import(
      pathToFileURL(join(pkg, "run-velocity-carry-study.mjs"))
    );
  check(
    "01 independent taper3/SO3/branch-anchor mathematical fixtures",
    mathFixtures,
  );
  check(
    "02 pinned candidate/frozen67/69/source/runtime and raw artifact integrity",
    () => {
      assert.equal(
        hashFile(join(pkg, "single-rig-velocity-carry-session.mjs")),
        "92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31",
      );
      assert.equal(
        hashFile(join(pkg, "single-rig-velocity-carry-scenarios.json")),
        "5950932064cfc0229964d5cf761d8369fecd3879337d021ff8b4eaafba014021",
      );
      assert.equal(a.baseCommit, pin);
      assert.equal(
        x.hashes.helper,
        "c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae",
      );
      assert.equal(
        x.hashes.recipe,
        "b4df65d292e9984aaf5df665ffa8e31c6715983acf63b66a70459ca8ec4d06f6",
      );
      for (const [k, v] of Object.entries(a.sourceInputHashes))
        assert.equal(
          v,
          sourceBefore[{ weight: "weightHelper", clone: "skeleton" }[k] || k],
        );
      for (const line of readFileSync(join(pkg, "SHA256SUMS"), "utf8")
        .trim()
        .split("\n")) {
        const [h, f] = line.split(/\s+/);
        assert.equal(hashFile(join(pkg, f)), h);
      }
      for (const kind of ["poses", "metrics", "trajectories"]) {
        const b = readFileSync(join(pkg, "velocity-carry-" + kind + ".csv.gz"));
        assert.equal(sha(b), a.raw[kind].sha256);
        assert.equal(sha(gunzipSync(b)), a.raw[kind].uncompressedSha256);
      }
      assert.equal(poses.length, 912);
      assert.equal(metrics.length, 912);
      assert.equal(trajectories.length, 131);
      assert.equal(poseMap.size, 912);
    },
  );
  check(
    "03 ten unchanged69 profiles,19 seams and control metric parity against frozen69",
    () => {
      const olda = JSON.parse(
        readFileSync(
          join(
            repo,
            "05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-audit/velocity-audit.json",
          ),
        ),
      );
      assert.deepEqual(a.seams, olda.seams);
      assert.deepEqual(a.skipped, olda.skipped);
      assert.equal(a.seams.length, 19);
      assert.equal(dcfg.scenarios.length, 10);
      const m69 = csv(
          gunzipSync(
            readFileSync(
              join(
                repo,
                "05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-audit/velocity-metrics.csv.gz",
              ),
            ),
          ).toString(),
        ),
        mc = metrics.filter((m) => m.variant === "control67");
      mc.forEach((m, i) => {
        const { variant, ...r } = m;
        assert.deepEqual(r, m69[i]);
      });
      assert.equal(a.counts.stencilsPerVariant, 76);
      assert.equal(a.triggerReceipts.candidate.length, 23);
    },
  );
  check(
    "04 every row native/source pose/captured omega and branch clocks against independent raw GLB model",
    () => {
      for (const p of poses) {
        const s = seams.get(p.seam),
          h = N(p, "h_s"),
          mult = {
            minus2: -2,
            minus1: -1,
            "old-anchor": 0,
            "new-anchor": 0,
            plus1: 1,
            plus2: 2,
          }[p.slot],
          last =
            mult < 0 || p.slot === "old-anchor"
              ? s.leftLastIndex
              : s.rightLastIndex;
        near(N(p, "time_s"), s.timeSeconds + mult * h, 1e-15);
        assert.equal(N(p, "last_event_index"), last);
        const e = analyticReplay(
            x,
            scMap.get(p.scenario),
            N(p, "time_s"),
            last,
            p.variant,
          ),
          st = e.state;
        near(N(p, "run_time_s"), st.run, 1e-14);
        near(N(p, "mixer_time_s"), st.charClock, 1e-14);
        near(N(p, "fx_clock_s"), st.fxClock, 1e-14);
        near(N(p, "shot_age_s"), st.shotAge, 1e-14);
        near(
          N(p, "shot_weight"),
          st.shotActive ? O.beta(st.shotAge, x.shotD, cfg) : 0,
          1e-14,
        );
        near(N(p, "carry_age_s"), st.carryAge, 1e-14);
        near(
          N(p, "carry_gamma"),
          st.carryActive
            ? gamma(st.carryAge, 0.12)
            : st.carryAge >= 0.12
              ? 1
              : 0,
          1e-14,
        );
        assert.equal(p.shot_active, String(st.shotActive));
        assert.equal(p.carry_active, String(st.carryActive));
        for (const n of dcfg.markers) {
          const z = Math.max(
            gap(V(p, n), e.world[ids[n]].slice(12, 15)),
            gap(V(p, "base_" + n), e.base.world[ids[n]].slice(12, 15)),
          );
          stats.maxSourceMarkerResidualM = Math.max(
            stats.maxSourceMarkerResidualM,
            z,
          );
          assert(z < 6e-6);
        }
        for (let i = 0; i < 2; i++) {
          const n = dcfg.joints[i],
            q = qgap(V(p, n, 4), e.local[ids[n]].quaternion),
            nat = qgap(V(p, "native_" + n, 4), e.native[i]);
          stats.maxSourceQuaternionResidual = Math.max(
            stats.maxSourceQuaternionResidual,
            q,
          );
          stats.maxNativeQuaternionResidual = Math.max(
            stats.maxNativeQuaternionResidual,
            nat,
          );
          assert(q < 6e-6);
          assert(nat < 8e-7);
          if (st.cap) {
            const capq = qgap(V(p, "captured_" + n, 4), st.cap[i]);
            stats.maxCapturedQuaternionResidual = Math.max(
              stats.maxCapturedQuaternionResidual,
              capq,
            );
            assert(capq < 6e-6);
          }
        }
        if (p.variant === "candidate70") {
          const v = JSON.parse(p.velocity);
          assert.equal(v.timeSemantics, "AUTHORED_UNPAUSED_TIME");
          if (st.omega) {
            const z = Math.max(
              ...st.omega.map((w, i) => gap(w, v.capturedAngularVelocities[i])),
            );
            stats.maxEstimatedOmegaSourceResidualRadps = Math.max(
              stats.maxEstimatedOmegaSourceResidualRadps,
              z,
            );
            assert(z < 0.0002, "omega independent source residual " + z);
            assert.equal(v.lastEstimate.mode, st.lastEstimate.mode);
            assert.equal(
              v.lastEstimate.effectiveSampleSeconds,
              st.lastEstimate.effectiveSampleSeconds,
            );
            assert.equal(
              v.lastEstimate.stencilUsesCompletedBridge,
              st.lastEstimate.stencilUsesCompletedBridge,
            );
          } else assert.equal(v.capturedAngularVelocities, null);
          if (st.carryActive) {
            for (let i = 0; i < 2; i++) {
              const n = dcfg.joints[i],
                want = carry(
                  V(p, "captured_" + n, 4),
                  v.capturedAngularVelocities[i],
                  V(p, "native_" + n, 4),
                  st.carryAge,
                  0.12,
                ),
                z = qgap(V(p, n, 4), want);
              stats.maxStoredOmegaFormulaQuaternionResidual = Math.max(
                stats.maxStoredOmegaFormulaQuaternionResidual,
                z,
              );
              assert(z < 8e-7);
            }
          }
          assert(v.maxCurrentSamplerComponentResidual < 2e-12);
        }
      }
    },
  );
  function recompute(m) {
    const r = Object.fromEntries(
        JSON.parse(m.pose_row_ids).map((k) => {
          const p = poseMap.get(m.variant + "|" + k);
          assert(p);
          return [p.slot, p];
        }),
      ),
      h = N(m, "h_s"),
      get = (p) => V(p, m.name, m.kind === "angular" ? 4 : 3),
      fn = m.kind === "angular" ? angular : derivative,
      L = fn(get(r["old-anchor"]), get(r.minus1), get(r.minus2), h, "left"),
      R = fn(get(r["new-anchor"]), get(r.plus1), get(r.plus2), h, "right"),
      jump =
        m.kind === "angular"
          ? rotationVector(get(r["new-anchor"]), get(r["old-anchor"]))
          : sub(get(r["new-anchor"]), get(r["old-anchor"]));
    return { r, L, R, jump, D: sub(R, L) };
  }
  check(
    "05 all912 finite metrics/vector norms/units and nativeRun vector baselines recomputed independently",
    () => {
      for (const m of metrics) {
        const z = recompute(m);
        for (const [k, v] of [
          ["left", z.L],
          ["right", z.R],
          ["delta", z.D],
          ["jump", z.jump],
        ]) {
          const e = gap(V(m, k), v);
          stats.maxMetricResidual = Math.max(stats.maxMetricResidual, e);
          assert(e < 3e-10);
        }
        for (const [k, v] of [
          ["left_speed", mag(z.L)],
          ["right_speed", mag(z.R)],
          ["velocity_gap", mag(z.D)],
          ["jump_norm", mag(z.jump)],
        ])
          near(N(m, k), v, 3e-10);
        assert.equal(
          m.space,
          m.kind === "marker" ? "world" : "spatial-parent-frame",
        );
        assert.equal(m.velocity_unit, m.kind === "marker" ? "m/s" : "rad/s");
        if (m.kind === "marker") {
          const get = (p) => V(p, "base_" + m.name),
            h = N(m, "h_s"),
            L = derivative(
              get(z.r["old-anchor"]),
              get(z.r.minus1),
              get(z.r.minus2),
              h,
              "left",
            ),
            R = derivative(
              get(z.r["new-anchor"]),
              get(z.r.plus1),
              get(z.r.plus2),
              h,
              "right",
            );
          vecnear(V(m, "native_run_left"), L, 1e-10);
          vecnear(V(m, "native_run_right"), R, 1e-10);
          vecnear(V(m, "native_run_delta"), sub(R, L), 1e-10);
          near(N(m, "native_run_velocity_gap"), mag(sub(R, L)), 1e-10);
        } else assert.equal(m.native_run_velocity_gap, "");
      }
    },
  );
  check(
    "06 all branch source key flags match frozen69 context and no neighbouring command crossings",
    () => {
      const oldposes = csv(
          gunzipSync(
            readFileSync(
              join(
                repo,
                "05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-audit/velocity-poses.csv.gz",
              ),
            ),
          ).toString(),
        ),
        oldmap = new Map(oldposes.map((p) => [p.row_id, p]));
      for (const clip of ["Run", "Shoot"])
        assert.deepEqual(
          a.sourceKeysAssetSeconds[clip],
          [...new Set(src.tracks.get(clip).flatMap((t) => t.t))].sort(
            (a, b) => a - b,
          ),
        );
      for (const p of poses) {
        assert.deepEqual(
          JSON.parse(p.boundaries),
          JSON.parse(oldmap.get(p.row_id).boundaries),
        );
        const s = seams.get(p.seam),
          left = ["minus2", "minus1", "old-anchor"].includes(p.slot),
          room = left
            ? s.timeSeconds - (s.previousCommandSeconds ?? 0)
            : (s.nextCommandSeconds ?? Infinity) - s.timeSeconds;
        assert(2 * N(p, "h_s") < room - 1e-12);
      }
      for (const m of metrics) {
        const z = recompute(m);
        assert.equal(m.left_boundaries, z.r["old-anchor"].boundaries);
        assert.equal(m.right_boundaries, z.r["new-anchor"].boundaries);
      }
    },
  );
  check(
    "07 131 measured arc rows source-FK/visible interval coverage and protected body tradeoff",
    () => {
      const sums = new Map();
      for (const p of trajectories) {
        const sc = scMap.get(p.scenario),
          i = N(p, "event_index"),
          at = sc.shootTimesSeconds[i],
          end = Math.min(at + 0.12, sc.shootTimesSeconds[i + 1] ?? Infinity);
        near(N(p, "visible_interval_end_s"), end, 1e-15);
        near(N(p, "time_s"), at + N(p, "offset_s"), 1e-15);
        assert(N(p, "time_s") <= end + 1e-12);
        const ca = analyticReplay(x, sc, N(p, "time_s"), i, "candidate70"),
          co = analyticReplay(x, sc, N(p, "time_s"), i, "control67");
        for (const n of dcfg.markers) {
          const d = mag(sub(V(p, "candidate_" + n), V(p, "control_" + n)));
          near(d, N(p, n + "_deviation_m"), 1e-12);
          if (n !== "Muzzle") near(d, 0, 1e-12);
          const z = Math.max(
            gap(V(p, "candidate_" + n), ca.world[ids[n]].slice(12, 15)),
            gap(V(p, "control_" + n), co.world[ids[n]].slice(12, 15)),
          );
          stats.maxTrajectorySourceResidualM = Math.max(
            stats.maxTrajectorySourceResidualM,
            z,
          );
          assert(z < 6e-6);
        }
        for (const n of dcfg.joints)
          near(
            N(p, n + "_deviation_rad"),
            mag(
              rotationVector(
                ca.local[ids[n]].quaternion,
                co.local[ids[n]].quaternion,
              ),
            ),
            1e-5,
          );
        const prev = sums.get(p.scenario) || { n: 0, max: 0 };
        prev.n++;
        prev.max = Math.max(prev.max, N(p, "Muzzle_deviation_m"));
        sums.set(p.scenario, prev);
      }
      for (const s of a.trajectorySummary) {
        const v = sums.get(s.scenario) || { n: 0, max: 0 };
        assert.equal(s.samples, v.n);
        near(s.maxMuzzleDeviationM, v.max, 1e-12);
      }
      assert.equal(a.maxProtectedTrajectoryDeviationM, 0);
      results.arcSummary = a.trajectorySummary;
      return "Deviation is relative to frozen67 sampled trajectory, not target aim/contact/art acceptance.";
    },
  );
  check(
    "08 selected actualGLB finest pose replay independent of retained rows",
    () => {
      for (const p of poses.filter((p) => N(p, "h_s") === 1 / 15360)) {
        const r = directReplay(
          x,
          scMap.get(p.scenario),
          N(p, "time_s"),
          N(p, "last_event_index"),
          p.variant,
        );
        for (const n of dcfg.markers) {
          const z = gap(r.markers[n], V(p, n));
          stats.maxDirectReplayResidual = Math.max(
            stats.maxDirectReplayResidual,
            z,
          );
          assert(z < 1e-12);
        }
        for (const n of dcfg.joints)
          assert(qgap(r.arms[n], V(p, n, 4)) < 1e-12);
      }
      return { poses: 228 };
    },
  );
  check(
    "09 fresh/gapped native parity, actual recursive capture and sampled cutC0",
    () => {
      const s = make(),
        c = make(control, old);
      for (const dt of [0, 0.17]) {
        s.advance(dt);
        c.advance(dt);
      }
      s.triggerShoot();
      c.triggerShoot();
      for (const dt of [0, 0.01, 0.02, 0.2, 0.5]) {
        s.advance(dt);
        c.advance(dt);
        assert.deepEqual(arms(s), arms(c));
        assert.deepEqual(s.inspect().markers, c.inspect().markers);
      }
      s.triggerShoot();
      c.triggerShoot();
      assert.equal(s.inspect().carry.active, false);
      assert.deepEqual(arms(s), arms(c));
      s.advance(0.04);
      const q = arms(s),
        m = s.inspect().markers;
      s.triggerShoot();
      assert.deepEqual(s.inspect().carry.capturedLocalQuaternions, q);
      assert.deepEqual(s.inspect().markers, m);
      for (const m of metrics.filter((m) => m.seam_kind === "cut"))
        assert(N(m, "jump_norm") < 1e-10);
    },
  );
  check(
    "10 instrumented allocation: one cloned rig, two total mixers, three character actions and four source interpolants",
    () => {
      let mixers = 0,
        clones = 0;
      class InstrumentedMixer extends T.AnimationMixer {
        constructor(root) {
          super(root);
          mixers++;
        }
      }
      const t = { ...T, AnimationMixer: InstrumentedMixer },
        s = make(factory, cfg, t, {
          cloneSkeleton: (root) => {
            clones++;
            return clone(root);
          },
        });
      build(s);
      for (let i = 0; i < 12; i++) {
        s.advance(0.007);
        s.triggerShoot();
      }
      assert.equal(mixers, 2);
      assert.equal(clones, 1);
      const r = s.getOwnedResources();
      assert.equal(r.characterMixer._actions.length, 3);
      assert.equal(r.effectMixer._actions.length, 1);
      assert.deepEqual(
        r.derivedClips.map((c) => c.tracks.length),
        [37, 2, 2],
      );
      assert.deepEqual(
        r.derivedClips[1].tracks.map((t) => t.name),
        ["ArmR.quaternion", "ForearmR.quaternion"],
      );
      assert.equal(s.inspect().velocity.sourceSamplerCount, 4);
      assert.equal(s.rootGroup.children.length, 1);
    },
  );
  check(
    "11 dt0 native-cache stability and pure copied velocity/carry reads",
    () => {
      const s = make();
      build(s);
      s.advance(0.035);
      const before = snap(s);
      for (let i = 0; i < 40; i++) s.advance(0);
      assert.equal(snap(s), before);
      const r = s.getOwnedResources(),
        held = [];
      for (const n of [s.rootGroup, r.characterRoot, r.effectMount])
        for (const k of ["updateMatrixWorld", "updateWorldMatrix"]) {
          held.push([n, k, n[k]]);
          n[k] = () => {
            throw Error("read updated matrices");
          };
        }
      for (let i = 0; i < 20; i++) s.inspect();
      const q = s.inspect();
      q.velocity.capturedAngularVelocities[0][0] = 999;
      q.velocity.lastEstimate.mode = "mutated";
      q.carry.nativeLocalQuaternions[0][0] = 999;
      q.carry.capturedLocalQuaternions[1][0] = 999;
      assert.equal(snap(s), before);
      held.forEach(([n, k, f]) => (n[k] = f));
    },
  );
  check(
    "12 equalclock/Number.MIN/tiny-positive/adaptive regime and fresh near-start sourceRun policy",
    () => {
      const s = make();
      build(s);
      const w = s.inspect().velocity.capturedAngularVelocities;
      for (const dt of [0, Number.MIN_VALUE, 1e-15]) {
        s.advance(dt);
        s.triggerShoot();
        assert.deepEqual(s.inspect().velocity.capturedAngularVelocities, w);
        assert.equal(
          s.inspect().velocity.lastEstimate.effectiveSampleSeconds,
          null,
        );
      }
      s.advance(1e-8);
      s.triggerShoot();
      const e = s.inspect().velocity.lastEstimate;
      assert(
        e.effectiveSampleSeconds > 0 && e.effectiveSampleSeconds <= 5.00001e-9,
      );
      assert.equal(e.mode, "adaptive-left-in-current-regime");
      for (let i = 0; i < 24; i++) {
        const q = arms(s);
        s.triggerShoot();
        assert.deepEqual(arms(s), q);
        s.advance(0.005);
      }
      assert(
        s
          .inspect()
          .velocity.capturedAngularVelocities.flat()
          .every(Number.isFinite),
      );
      const f = make();
      f.triggerShoot();
      f.advance(Number.MIN_VALUE);
      f.triggerShoot();
      assert.equal(
        f.inspect().velocity.lastEstimate.mode,
        "near-start-native-Run-continuation",
      );
      assert(
        f
          .inspect()
          .velocity.capturedAngularVelocities.flat()
          .every(Number.isFinite),
      );
    },
  );
  check(
    "13 authored pause/explicit paused trigger equals unpaused latent-time estimate while FX runs",
    () => {
      const s = make(),
        u = make();
      for (const a of [s, u]) {
        build(a);
        a.advance(0.03);
        a.triggerBurst();
      }
      const b = s.inspect(),
        q = arms(s);
      s.advance(0.07, { paused: true });
      assert.deepEqual(arms(s), q);
      assert.deepEqual(s.inspect().velocity, b.velocity);
      s.triggerShoot();
      u.triggerShoot();
      assert.deepEqual(
        s.inspect().velocity.capturedAngularVelocities,
        u.inspect().velocity.capturedAngularVelocities,
      );
      assert.deepEqual(arms(s), arms(u));
      const v = s.inspect();
      s.advance(0.2, { paused: true });
      assert.deepEqual(s.inspect().velocity, v.velocity);
      assert.deepEqual(s.inspect().carry, v.carry);
      assert.equal(s.inspect().burst.visible, false);
      near(s.inspect().effectMixerTime - v.effectMixerTime, 0.2, 1e-14);
      s.advance(0.01);
      u.advance(0.01);
      assert.deepEqual(arms(s), arms(u));
      assert.equal(
        s.inspect().velocity.timeSemantics,
        "AUTHORED_UNPAUSED_TIME",
      );
    },
  );
  check(
    "14 reset retains references/global clocks, clears rate and uses reset actionphase in ghosts",
    () => {
      const s = make();
      build(s);
      s.advance(0.077);
      s.triggerShoot();
      s.advance(0.14, { paused: true });
      const r = s.getOwnedResources(),
        before = s.inspect();
      s.reset();
      for (const k of [
        "characterRoot",
        "characterMixer",
        "effectMount",
        "effectMixer",
      ])
        assert.equal(s.getOwnedResources()[k], r[k]);
      assert.equal(s.inspect().characterMixerTime, before.characterMixerTime);
      assert.equal(s.inspect().effectMixerTime, before.effectMixerTime);
      assert.equal(s.inspect().velocity.capturedAngularVelocities, null);
      assert.equal(s.inspect().velocity.lastEstimate, null);
      assert.equal(s.inspect().velocity.maxCurrentSamplerComponentResidual, 0);
      const fresh = make();
      for (const a of [s, fresh]) build(a);
      assert.deepEqual(arms(s), arms(fresh));
      assert.deepEqual(
        s.inspect().velocity.capturedAngularVelocities,
        fresh.inspect().velocity.capturedAngularVelocities,
      );
    },
  );
  check(
    "15 invalid delta/options/constructor atomicity and independent session state",
    () => {
      const s = make();
      build(s);
      s.advance(0.025);
      for (const args of [
        [-1],
        [NaN],
        [Infinity],
        [Number.MAX_VALUE],
        [0.1, null],
        [0.1, []],
        [0.1, { paused: 1 }],
        [0.1, { paused: "x" }],
      ]) {
        const b = snap(s);
        assert.throws(() => s.advance(...args));
        assert.equal(snap(s), b);
      }
      for (const bad of [
        { velocitySampleSeconds: 0 },
        { velocitySampleSeconds: Number.MIN_VALUE },
        { velocitySampleSeconds: Infinity },
        { velocitySampleSeconds: 0.1 },
        { velocityBoundaryEpsilonSeconds: 0 },
        { velocityBoundaryEpsilonSeconds: 1 },
        { velocityMethod: "x" },
        { velocityTimeSemantics: "WALL_TIME" },
        { rotationMask: ["ArmR.quaternion", "ArmR.quaternion"] },
      ])
        assert.throws(() =>
          factory(T, g, fit, { ...cfg, ...bad }, { cloneSkeleton: clone }),
        );
      assert.throws(() =>
        factory(T, g, fit, cfg, { cloneSkeleton: () => g.scene }),
      );
      const other = make(),
        b = snap(other);
      s.triggerShoot();
      s.advance(0.02);
      assert.equal(snap(other), b);
    },
  );
  check(
    "16 terminal idempotent disposal uncaches/detaches owned roots without shared GPU disposal",
    () => {
      const s = make();
      build(s);
      const r = s.getOwnedResources();
      let disposed = 0;
      const listen = [];
      for (const model of [g, fit])
        model.scene.traverse((n) => {
          for (const v of [
            n.geometry,
            ...(Array.isArray(n.material) ? n.material : [n.material]),
          ].filter(Boolean)) {
            const f = () => disposed++;
            v.addEventListener("dispose", f);
            listen.push([v, f]);
          }
        });
      s.dispose();
      const b = JSON.stringify(s.inspect());
      assert.equal(JSON.stringify(s.dispose()), b);
      for (const f of ["advance", "triggerShoot", "triggerBurst", "reset"])
        assert.throws(() => s[f](0));
      assert.equal(r.characterMixer._actions.length, 0);
      assert.equal(r.characterMixer._bindings.length, 0);
      assert.equal(r.effectMixer._actions.length, 0);
      assert.equal(r.effectMixer._bindings.length, 0);
      assert.equal(r.characterRoot.parent, null);
      assert.equal(r.effectMount.parent, null);
      assert.equal(s.inspect().velocity.sourceSamplerCount, 0);
      assert.equal(s.inspect().velocity.capturedAngularVelocities, null);
      assert.equal(disposed, 0);
      listen.forEach(([v, f]) => v.removeEventListener("dispose", f));
    },
  );
  check(
    "17 independent full inverse-bind skin oracle at selected velocity-bridge poses",
    () => {
      const data = [];
      let primitive = 0;
      for (const n of src.j.nodes)
        if (n.mesh !== undefined && n.skin !== undefined) {
          const sk = src.j.skins[n.skin],
            ib = src.acc(sk.inverseBindMatrices);
          for (const p of src.j.meshes[n.mesh].primitives) {
            const ps = src.acc(p.attributes.POSITION),
              js = src.acc(p.attributes.JOINTS_0),
              ws = src.acc(p.attributes.WEIGHTS_0);
            for (let i = 0; i < ps.length; i++) {
              const w = ws[i].map((v) =>
                  Math.fround(v / ws[i].reduce((n, v) => n + Math.abs(v), 0)),
                ),
                names = js[i].map((j) =>
                  O.sanitize(src.j.nodes[sk.joints[j]].name),
                );
              data.push({
                i,
                primitive,
                p: ps[i],
                j: js[i].map((j) => sk.joints[j]),
                ib: js[i].map((j) => ib[j]),
                w,
                protected: !names.some(
                  (n, k) => w[k] > 0 && dcfg.joints.includes(n),
                ),
                foot: names.some(
                  (n, k) => w[k] >= 0.9 && ["FootL", "FootR"].includes(n),
                ),
              });
            }
            primitive++;
          }
        }
      stats.skinCount = data.length;
      stats.protectedSkinCount = data.filter((p) => p.protected).length;
      assert.equal(data.length, 6832);
      assert.equal(stats.protectedSkinCount, 6216);
      const s = make(),
        d = analyticDriver(x);
      for (const z of [s, d]) {
        z.advance(0.17);
        z.triggerShoot ? z.triggerShoot() : z.shoot();
        z.advance(0.03);
        z.triggerShoot ? z.triggerShoot() : z.shoot();
      }
      for (const dt of [0, 0.02, 0.04, 0.059, 0.001, 0.12]) {
        s.advance(dt);
        d.advance(dt);
        const e = d.pose(),
          meshes = [];
        s.getOwnedResources().characterRoot.traverse((n) => {
          if (n.isSkinnedMesh) meshes.push(n);
        });
        assert.equal(meshes.length, 6);
        for (const p of data) {
          const want = [0, 0, 0];
          for (let k = 0; k < 4; k++)
            O.point(O.mul(e.world[p.j[k]], p.ib[k]), p.p).forEach(
              (v, i) => (want[i] += p.w[k] * v),
            );
          const mesh = meshes[p.primitive],
            actual = mesh
              .getVertexPosition(p.i, new T.Vector3())
              .applyMatrix4(mesh.matrixWorld)
              .toArray(),
            z = gap(want, actual);
          stats.maxSkinResidualM = Math.max(stats.maxSkinResidualM, z);
          if (p.protected)
            stats.maxProtectedSkinResidualM = Math.max(
              stats.maxProtectedSkinResidualM,
              z,
            );
          if (p.foot)
            stats.maxFootSkinResidualM = Math.max(
              stats.maxFootSkinResidualM,
              z,
            );
          assert(z < 8e-6);
        }
      }
      return {
        poses: 6,
        verticesPerPose: 6832,
        protected: 6216,
        armWeightedExcluded: 616,
      };
    },
  );
  check(
    "18 three finer holdout cut stencils separate from estimator/69 grid",
    () => {
      const rows = [],
        h = 1 / 61440;
      for (const key of ["early-cut-1", "rapid-cut-1", "recursive-cut-2"]) {
        const s = seams.get(key),
          sc = scMap.get(s.scenario),
          slots = [
            ["minus2", -2, s.leftLastIndex],
            ["minus1", -1, s.leftLastIndex],
            ["old-anchor", 0, s.leftLastIndex],
            ["new-anchor", 0, s.rightLastIndex],
            ["plus1", 1, s.rightLastIndex],
            ["plus2", 2, s.rightLastIndex],
          ],
          r = Object.fromEntries(
            slots.map(([name, mult, last]) => [
              name,
              directReplay(x, sc, s.timeSeconds + mult * h, last),
            ]),
          );
        const ml = derivative(
            r["old-anchor"].markers.Muzzle,
            r.minus1.markers.Muzzle,
            r.minus2.markers.Muzzle,
            h,
            "left",
          ),
          mr = derivative(
            r["new-anchor"].markers.Muzzle,
            r.plus1.markers.Muzzle,
            r.plus2.markers.Muzzle,
            h,
            "right",
          ),
          w = r["new-anchor"].receipt.velocity.capturedAngularVelocities,
          arms = dcfg.joints.map((n, i) => {
            const L = angular(
                r["old-anchor"].arms[n],
                r.minus1.arms[n],
                r.minus2.arms[n],
                h,
                "left",
              ),
              R = angular(
                r["new-anchor"].arms[n],
                r.plus1.arms[n],
                r.plus2.arms[n],
                h,
                "right",
              );
            assert(mag(sub(R, w[i])) < 0.0001);
            return {
              name: n,
              left: L,
              right: R,
              gapRadps: mag(sub(R, L)),
              storedOmega: w[i],
              finiteOutgoingVsStoredRadps: mag(sub(L, w[i])),
              finiteIncomingVsAnalyticEndpointRadps: mag(sub(R, w[i])),
            };
          });
        vecnear(
          r["old-anchor"].markers.Muzzle,
          r["new-anchor"].markers.Muzzle,
          1e-12,
        );
        rows.push({
          seam: key,
          h,
          estimatorRequestedSeconds: cfg.velocitySampleSeconds,
          muzzleLeft: ml,
          muzzleRight: mr,
          muzzleGapMps: mag(sub(mr, ml)),
          arms,
          slots: slots.map(([name, mult]) => ({
            slot: name,
            time: s.timeSeconds + mult * h,
            Muzzle: r[name].markers.Muzzle,
            ArmR: r[name].arms.ArmR,
            ForearmR: r[name].arms.ForearmR,
          })),
        });
      }
      results.holdout = rows;
      return {
        cases: 3,
        poses: 18,
        h,
        note: "Finite holdout estimates, not proof of zero limiting mismatch. Analytic incoming local endpoint rate equals storedomega only when source target is locally regular.",
      };
    },
  );
  check(
    "19 all reported comparisons/h-series and measured finite reduction/arc caveats",
    () => {
      for (const c of a.comparisons) {
        for (const [variant, field] of [
          ["candidate70", "candidateFinest"],
          ["control67", "controlFinest"],
        ])
          for (const v of c[field]) {
            const m = metrics.find(
              (m) =>
                m.variant === variant &&
                m.seam === c.seamId &&
                m.kind === v.kind &&
                m.name === v.name &&
                N(m, "h_s") === 1 / 15360,
            );
            for (const [k, f] of [
              ["jump", "jump_norm"],
              ["leftSpeed", "left_speed"],
              ["rightSpeed", "right_speed"],
              ["velocityGap", "velocity_gap"],
            ])
              near(v[k], N(m, f), 1e-12);
          }
        for (const [variant, field] of [
          ["candidate70", "candidateMuzzleHSeries"],
          ["control67", "controlMuzzleHSeries"],
        ])
          assert.deepEqual(
            c[field],
            metrics
              .filter(
                (m) =>
                  m.variant === variant &&
                  m.seam === c.seamId &&
                  m.name === "Muzzle",
              )
              .map((m) => ({
                h: N(m, "h_s"),
                gap: N(m, "velocity_gap"),
                nativeRunGap: N(m, "native_run_velocity_gap"),
                jump: N(m, "jump_norm"),
              })),
          );
      }
      results.selectedComparisons = a.comparisons.filter((c) =>
        [
          "default-cut-1",
          "early-cut-1",
          "rapid-cut-1",
          "recursive-cut-2",
          "rapid-cut-2",
        ].includes(c.seamId),
      );
      for (const key of ["early-cut-1", "rapid-cut-1", "recursive-cut-2"]) {
        const c = a.comparisons.find((c) => c.seamId === key),
          v = c.candidateFinest.find((r) => r.name === "Muzzle").velocityGap,
          b = c.controlFinest.find((r) => r.name === "Muzzle").velocityGap;
        assert(v < b / 100);
      }
      const d = a.comparisons.find((c) => c.seamId === "default-cut-1");
      assert(
        d.candidateFinest.find((r) => r.name === "Muzzle").velocityGap >
          d.controlFinest.find((r) => r.name === "Muzzle").velocityGap,
      );
      assert.equal(a.status, "PASS_FINITE_CANDIDATE_CHECKS");
      assert.equal(cfg.velocitySampleSeconds, 1 / 15360);
      return "Default is not improved; estimatorh=finest traceh, inherited Run cusps and sampled arc deviation remain explicit.";
    },
  );
  check(
    "20 pure output guard and owned external symlink/hardlink fault checks",
    () => {
      const { outputGuard } = awaitlessWorker;
      for (const p of ["/", repo, join(repo, "do-not-create"), dirname(repo)])
        assert.throws(() => outputGuard(repo, p));
      const root = join(dirname(out), "guard-fixtures");
      mkdirSync(root, { recursive: true });
      const target = join(root, "target");
      mkdirSync(target, { recursive: true });
      const sym = join(root, "sym");
      if (!existsSync(sym)) symlinkSync(target, sym);
      assert.throws(() => outputGuard(repo, sym));
      const hardout = join(root, "hard-out");
      mkdirSync(hardout, { recursive: true });
      const owned = join(root, "owned.txt");
      writeFileSync(owned, "owned reviewer fixture\n");
      const hard = join(hardout, "velocity-carry-poses.csv.gz");
      if (!existsSync(hard)) linkSync(owned, hard);
      assert.throws(() => outputGuard(repo, hardout));
      return "Protected repo paths tested through pure guard, not through mutating CLI.";
    },
  );
  check(
    "21 independent complete CLI reproduction byte-identical in all four outputs",
    () => {
      const dest = join(dirname(out), "reproduced"),
        stdout = execFileSync(
          process.execPath,
          [join(pkg, "run-velocity-carry-study.mjs"), repo, dest],
          { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
        );
      assert.equal(JSON.parse(stdout).status, "PASS_FINITE_CANDIDATE_CHECKS");
      for (const f of [
        "velocity-carry-audit.json",
        "velocity-carry-poses.csv.gz",
        "velocity-carry-metrics.csv.gz",
        "velocity-carry-trajectories.csv.gz",
      ])
        assert.equal(hashFile(join(dest, f)), before[f]);
      return {
        files: 4,
        hashes: Object.fromEntries(
          [
            "velocity-carry-audit.json",
            "velocity-carry-poses.csv.gz",
            "velocity-carry-metrics.csv.gz",
            "velocity-carry-trajectories.csv.gz",
          ].map((f) => [f, hashFile(join(dest, f))]),
        ),
      };
    },
  );
  check(
    "22 frozen package/loaded source/root-parent/geometry/animation/runtime immutable",
    () => {
      all.forEach((s) => s.dispose());
      assert.equal(sourceSnapshot(g) + sourceSnapshot(fit), loadedBefore);
      for (const [k, p] of Object.entries(sourcePaths))
        assert.equal(hashFile(p), sourceBefore[k]);
      for (const [f, h] of Object.entries(before))
        assert.equal(hashFile(join(pkg, f)), h);
      assert.equal(g.scene.parent, null);
      assert.equal(fit.scene.parent, null);
      assert.equal(
        hashFile(join(pkg, "SHA256SUMS")),
        "81d9e2c122c057c4888589bb2c8d42fb1e5c6b1ec90825b9910a1b5a40d50d43",
      );
      const v = JSON.parse(readFileSync(join(pkg, "verification.json")));
      assert(v.groups.every((g) => g.status === "PASS"));
      return {
        sourceFiles: Object.keys(sourcePaths).length,
        packageFiles: manifest.files.length,
      };
    },
  );
  check(
    "23 corrected exact/just-after completed bridge retrigger matches actual historical finite stencil",
    () => {
      const h = cfg.velocitySampleSeconds,
        rows = [];
      for (const delta of [0, 1e-8]) {
        const time = 0.32 + delta,
          sc = {
            id: "completed-bridge-boundary",
            shootTimesSeconds: [0.17, 0.2, time],
          },
          a = directReplay(x, sc, time, 1),
          b = directReplay(x, sc, time - h, 1),
          c = directReplay(x, sc, time - 2 * h, 1),
          next = directReplay(x, sc, time, 2),
          stored = next.receipt.velocity.capturedAngularVelocities;
        assert.equal(a.receipt.carry.active, false);
        assert.equal(
          next.receipt.velocity.lastEstimate.mode,
          "fixed-left-through-completed-bridge",
        );
        assert.equal(
          next.receipt.velocity.lastEstimate.stencilUsesCompletedBridge,
          true,
        );
        const jointRows = dcfg.joints.map((n, i) => {
          const historical = angular(
              a.arms[n],
              b.arms[n],
              c.arms[n],
              h,
              "left",
            ),
            native = angular(
              a.receipt.carry.nativeLocalQuaternions[i],
              b.receipt.carry.nativeLocalQuaternions[i],
              c.receipt.carry.nativeLocalQuaternions[i],
              h,
              "left",
            ),
            nativeVsStored = mag(sub(native, stored[i])),
            historyVsStored = mag(sub(historical, stored[i]));
          assert(historyVsStored < 1e-9);
          assert(nativeVsStored > 1e-6 && nativeVsStored < 0.001);
          return {
            name: n,
            historicalFiniteLeft: historical,
            nativeContinuationFiniteLeft: native,
            storedOmega: stored[i],
            nativeVsStoredRadps: nativeVsStored,
            historicalVsStoredRadps: historyVsStored,
          };
        });
        vecnear(a.markers.Muzzle, next.markers.Muzzle, 1e-12);
        rows.push({
          deltaAfterCompletedEnd: delta,
          time,
          h,
          joints: jointRows,
        });
      }
      results.completedBridgeBoundary = {
        classification: "FIX_VERIFIED_FINITE_SCOPE",
        preFixFinding: {
          classification: "MINOR_DOCUMENTED_LIMITATION",
          rows: [
            {
              deltaAfterCompletedEnd: 0,
              time: 0.32,
              h: 6.510416666666667e-5,
              joints: [
                {
                  name: "ArmR",
                  historicalFiniteLeft: [
                    -2.000135793162243, 0.8589348311863303,
                    -0.03508332812142298,
                  ],
                  nativeContinuationFiniteLeft: [
                    -2.0001630122445246, 0.8589422386576219,
                    -0.03508720763789279,
                  ],
                  storedOmega: [
                    -2.000163012247507, 0.8589422386601789, -0.0350872076376796,
                  ],
                  nativeVsStoredRadps: 3.934381781753934e-12,
                  historicalVsStoredRadps: 2.847454859710272e-5,
                },
                {
                  name: "ForearmR",
                  historicalFiniteLeft: [
                    -0.9645071619890495, 0.383476916884468, 0.7346754160032583,
                  ],
                  nativeContinuationFiniteLeft: [
                    -0.9645236407665759, 0.38348048967509457, 0.734684470198367,
                  ],
                  storedOmega: [
                    -0.9645236407639644, 0.38348048967488135,
                    0.7346844701994327,
                  ],
                  nativeVsStoredRadps: 2.828696304699381e-12,
                  historicalVsStoredRadps: 1.913879103803574e-5,
                },
              ],
            },
            {
              deltaAfterCompletedEnd: 1e-8,
              time: 0.32000001,
              h: 6.510416666666667e-5,
              joints: [
                {
                  name: "ArmR",
                  historicalFiniteLeft: [
                    -2.000133952545845, 0.8589340407538676,
                    -0.035083295837913926,
                  ],
                  nativeContinuationFiniteLeft: [
                    -2.000161171601055, 0.8589414482208959,
                    -0.03508717534756254,
                  ],
                  storedOmega: [
                    -2.0001611715993497, 0.8589414482213223,
                    -0.03508717534692306,
                  ],
                  nativeVsStoredRadps: 1.8705190958217385e-12,
                  historicalVsStoredRadps: 2.847451558757887e-5,
                },
                {
                  name: "ForearmR",
                  historicalFiniteLeft: [
                    -0.9645062766986495, 0.3834765649044766, 0.7346747416684312,
                  ],
                  nativeContinuationFiniteLeft: [
                    -0.9645227554613622, 0.38348013769286543,
                    0.7346837958567196,
                  ],
                  storedOmega: [
                    -0.9645227554638669, 0.38348013769361156,
                    0.7346837958575723,
                  ],
                  nativeVsStoredRadps: 2.7490097782895827e-12,
                  historicalVsStoredRadps: 1.9138779122370748e-5,
                },
              ],
            },
          ],
          interpretation:
            "Once carryActive is false, negative ghost offsets use native continuation, including offsets that historically lie before the completed bridge end. Finite storedrate is not always the actual historical left stencil. Endpoint analytic native rate still agrees as limit on regular target segments; no C1 proof.",
          helperSha256:
            "78e38882d41730afb444033c205d39fee765d3baa6c2918cb45d004f5bd2d486",
          status: "SUPERSEDED_MINOR_FINDING_CORRECTED",
        },
        rows,
        interpretation:
          "Negative ghost offsets that land inside the completed bridge now evaluate retainedcapturedQ/Omega with authoredshotAge. ExactT/T+1e-8 storedrate matches actual historical finiteleft stencil; no new history/rig/mixer. Pre-fix nativecontinuation mismatch preserved as superseded evidence, not an open limitation/C1 claim.",
      };
      assert.equal(sourceSnapshot(g) + sourceSnapshot(fit), loadedBefore);
      return results.completedBridgeBoundary.interpretation;
    },
  );
  const report = {
    status: groups.every((g) => g.status === "PASS")
      ? "PASS_FINITE_INDEPENDENT_REVIEW"
      : "NEEDS_WORK",
    modelMotionStatus: "DRAFT_NO_C1_GLOBALC0_ART_RUNTIME_G1_ACCEPTANCE",
    baseCommit: pin,
    groupCount: groups.length,
    groups,
    stats,
    results,
    provenance,
    sourceHashes: sourceBefore,
    candidatePins: {
      helper: a.candidateHelperSha256,
      recipe: a.candidateRecipeSha256,
    },
    limits: [
      "Finite sampled velocity reduction is distinct from C1/globalC0 proof; estimatorh equals finest69 gridh.",
      "Holdout3cases at1/61440 is another finite diagnostic, not an exact limiting derivative; two holdout gaps exceed finest69h values.",
      "Completed-bridge historicalleft mismatch was corrected using retainedbridge state; pre-fixfinding and bounded verification preserved. This does not establish C1.",
      "Authored unpaused-time localparent rates persist through pause; not wall-time0 motion rate.",
      "131 source-preserving arc samples measure deviation from frozen67, not aim/contact/art correctness.",
      "No provider/install/generation/purchase/renderer/fullgamechecks/gitcommit/repo write by reviewer.",
    ],
  };
  writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
  console.log(
    JSON.stringify(
      {
        status: report.status,
        groups: groups.length,
        stats,
        holdout: results.holdout?.map((r) => ({
          seam: r.seam,
          muzzleGapMps: r.muzzleGapMps,
          arms: r.arms,
        })),
        failures: groups.filter((g) => g.status !== "PASS"),
      },
      null,
      2,
    ),
  );
  return report;
}
function sourceSnapshot(g) {
  const ns = [];
  g.scene.traverse((n) => {
    ns.push([
      n.uuid,
      n.parent?.uuid,
      n.children.map((c) => c.uuid),
      n.position.toArray(),
      n.quaternion.toArray(),
      n.scale.toArray(),
      n.matrix.toArray(),
      n.matrixWorld.toArray(),
      n.geometry?.uuid,
      Array.isArray(n.material)
        ? n.material.map((m) => m.uuid)
        : n.material?.uuid,
    ]);
    if (n.geometry)
      for (const [k, a] of Object.entries(n.geometry.attributes))
        ns.push([
          k,
          sha(
            Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength),
          ),
        ]);
  });
  return JSON.stringify([
    ns,
    g.animations.map((c) => [
      c.name,
      c.duration,
      c.tracks.map((t) => [
        t.name,
        sha(
          Buffer.from(t.times.buffer, t.times.byteOffset, t.times.byteLength),
        ),
        sha(
          Buffer.from(
            t.values.buffer,
            t.values.byteOffset,
            t.values.byteLength,
          ),
        ),
      ]),
    ]),
  ]);
}
if (
  process.argv[2] &&
  process.argv[2] !== "--fixtures" &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [repo, pkg, out] = process.argv.slice(2);
  assert(repo && pkg && out, "REPO PACKAGE EXTERNAL_REPORT required");
  const r = await review(repo, pkg, out);
  if (r.status !== "PASS_FINITE_INDEPENDENT_REVIEW") process.exitCode = 1;
}
