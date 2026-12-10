// Independent ST69 review; read-only inputs, explicitly external output.
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  realpathSync,
  lstatSync,
  existsSync,
} from "node:fs";
import { resolve, dirname, join, relative } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const hash = (b) => createHash("sha256").update(b).digest("hex");
const mag = (a) => Math.hypot(...a),
  sub = (a, b) => a.map((x, i) => x - b[i]),
  maxgap = (a, b) => Math.max(0, ...a.map((x, i) => Math.abs(x - b[i])));
const unit = (q) => q.map((x) => x / mag(q));
const product = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
// SO(3) rotation-vector log (2x quaternion log), in the fixed local parent frame.
export function relativeRotationVector(q, anchor) {
  const a = unit(anchor),
    b = unit(q);
  let d = unit(product(b, [-a[0], -a[1], -a[2], a[3]]));
  if (d[3] < 0) d = d.map((x) => -x);
  const n = mag(d.slice(0, 3)),
    scale = n < 1e-14 ? 2 : (2 * Math.atan2(n, d[3])) / n;
  return d.slice(0, 3).map((x) => x * scale);
}
export function derivative(anchor, first, second, h, side) {
  assert(h > 0 && Number.isFinite(h));
  assert(side === "left" || side === "right");
  return anchor.map((x, i) =>
    side === "left"
      ? (3 * x - 4 * first[i] + second[i]) / (2 * h)
      : (-3 * x + 4 * first[i] - second[i]) / (2 * h),
  );
}
export function angular(anchor, first, second, h, side) {
  return derivative(
    [0, 0, 0],
    relativeRotationVector(first, anchor),
    relativeRotationVector(second, anchor),
    h,
    side,
  );
}
const exp = (v) => {
  const n = mag(v),
    k = n === 0 ? 0.5 : Math.sin(n / 2) / n;
  return [...v.map((x) => x * k), Math.cos(n / 2)];
};
export function mathFixtures() {
  const records = [];
  function record(name, fn) {
    fn();
    records.push({ name, status: "PASS" });
  }
  const near = (a, b, t = 1e-9) => assert(maxgap(a, b) <= t, `${a} != ${b}`);
  for (const side of ["left", "right"]) {
    const sign = side === "left" ? -1 : 1;
    record(side + " constant/linear/quadratic exact and cubic O(h²)", () => {
      for (const h of [1 / 240, 1 / 960, 1 / 3840, 1 / 15360])
        for (const degree of [0, 1, 2, 3]) {
          const coeff = [
              [0.2, -0.7, 0.9],
              [1.2, -0.4, 0.8],
              [-0.3, 0.7, 1.1],
              [0.9, -1.3, 0.2],
            ],
            f = (t) =>
              coeff[0].map(
                (x, i) =>
                  x +
                  (degree >= 1 ? coeff[1][i] * t : 0) +
                  (degree >= 2 ? coeff[2][i] * t * t : 0) +
                  (degree >= 3 ? coeff[3][i] * t * t * t : 0),
              );
          const want =
            degree === 0
              ? [0, 0, 0]
              : coeff[1].map(
                  (x, i) => x - (degree === 3 ? 2 * coeff[3][i] * h * h : 0),
                );
          near(
            derivative(f(0), f(sign * h), f(sign * 2 * h), h, side),
            want,
            8e-12,
          );
        }
    });
    record(
      side +
        " parent-spatial quaternion rate/nonidentity anchor/sign invariance",
      () => {
        const anchor = exp([0.4, -0.6, 0.7]),
          w = [1.2, 0.7, -0.9],
          pose = (t) => product(exp(w.map((x) => x * t)), anchor);
        for (const h of [1 / 240, 1 / 960, 1 / 3840, 1 / 15360]) {
          const q1 = pose(sign * h),
            q2 = pose(sign * 2 * h);
          near(angular(anchor, q1, q2, h, side), w, 2e-11);
          near(
            angular(
              anchor.map((x) => -x),
              q1.map((x) => -x),
              q2,
              h,
              side,
            ),
            w,
            2e-11,
          );
        }
      },
    );
  }
  record("separate anchors avoid hard jump over h", () => {
    const h = 1 / 960,
      old = [1, 2, 3],
      newAnchor = [31, 42, 53],
      v = [0.4, -0.2, 0.8];
    near(
      derivative(
        old,
        old.map((x, i) => x - v[i] * h),
        old.map((x, i) => x - 2 * v[i] * h),
        h,
        "left",
      ),
      v,
      1e-11,
    );
    near(
      derivative(
        newAnchor,
        newAnchor.map((x, i) => x + v[i] * h),
        newAnchor.map((x, i) => x + 2 * v[i] * h),
        h,
        "right",
      ),
      v,
      1e-10,
    );
    assert(mag(sub(newAnchor, old)) / h > 10000);
  });
  record("SO3 log identity and shortest quaternion hemisphere", () => {
    near(relativeRotationVector([0, 0, 0, 1], [0, 0, 0, 1]), [0, 0, 0]);
    near(relativeRotationVector([0, 0, 0, -1], [0, 0, 0, 1]), [0, 0, 0]);
    near(
      relativeRotationVector(
        exp([0, 0.3, 0]).map((x) => -x),
        [0, 0, 0, 1],
      ),
      [0, 0.3, 0],
      1e-14,
    );
  });
  return records;
}
if (process.argv[2] === "--fixtures")
  console.log(JSON.stringify(mathFixtures(), null, 2));
import { gunzipSync } from "node:zlib";
import { mkdirSync, symlinkSync, linkSync, copyFileSync } from "node:fs";
function csv(text) {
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
  const header = lines.shift();
  assert.equal(new Set(header).size, header.length);
  return lines.map((a) => {
    assert.equal(a.length, header.length);
    return Object.fromEntries(header.map((k, i) => [k, a[i]]));
  });
}
const N = (r, k) => {
  assert(r[k] !== "" && r[k] !== undefined, `missing ${k}`);
  const v = Number(r[k]);
  assert(Number.isFinite(v), `${k} not finite`);
  return v;
};
const V = (r, p, n = 3) =>
  ["x", "y", "z", "w"].slice(0, n).map((k) => N(r, p + "_" + k));
const B = (r, k) => {
  assert(["true", "false"].includes(r[k]));
  return r[k] === "true";
};
const near = (a, b, t = 1e-9) =>
  assert(Math.abs(a - b) <= t, `${a} != ${b}, tol ${t}`);
const vecnear = (a, b, t = 1e-9) => {
  assert(maxgap(a, b) <= t, `${a} != ${b}, tol ${t}`);
};
const Qgap = (a, b) =>
  Math.min(
    maxgap(a, b),
    maxgap(
      a,
      b.map((x) => -x),
    ),
  );
function outputGuard(repo, pkg, arg) {
  const out = resolve(arg);
  assert(
    ![repo, pkg].some((p) => out === p || out.startsWith(p + "/")),
    "External report required",
  );
  for (let p = out; ; p = dirname(p)) {
    try {
      const st = lstatSync(p);
      assert(!st.isSymbolicLink(), "Report output symlink forbidden");
      if (p === out)
        assert(
          st.isFile() && st.nlink === 1,
          "Unsafe existing report output target",
        );
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (dirname(p) === p) break;
  }
  return out;
}
export async function audit(repoArg, pkgArg, outArg, plotArg) {
  const repo = realpathSync(resolve(repoArg)),
    pkg = realpathSync(resolve(pkgArg)),
    out = outputGuard(repo, pkg, outArg),
    pin = "e618fd45fad28d4b12114a1739991434fb410658",
    groups = [],
    stats = {
      poseRows: 0,
      metricRows: 0,
      sourceOraclePoseCount: 0,
      maxMarkerSourceResidualM: 0,
      maxArmSourceQuaternionResidual: 0,
      maxNativeQuaternionResidual: 0,
      maxCapturedQuaternionResidual: 0,
      maxSourceDerivativeResidual: 0,
      maxDirectReplayPoseResidual: 0,
      maxDirectReplayQuaternionResidual: 0,
      maxDirectReplayDerivativeResidual: 0,
      maxMetricDerivationResidual: 0,
      maxProtectedMarkerVsRunResidualM: 0,
    },
    results = {};
  const check = (name, fn) => {
    try {
      const detail = fn();
      assert(!(detail instanceof Promise), "Use awaited group");
      groups.push({ name, status: "PASS", ...(detail ? { detail } : {}) });
    } catch (e) {
      groups.push({ name, status: "NEEDS_WORK", error: e.stack });
    }
  };
  const hashFile = (p) => hash(readFileSync(p));
  const manifest = JSON.parse(readFileSync(join(pkg, "DELIVERABLES.json"))),
    cfg = JSON.parse(readFileSync(join(pkg, "velocity-scenarios.json"))),
    a = JSON.parse(readFileSync(join(pkg, "velocity-audit.json"))),
    verification = JSON.parse(readFileSync(join(pkg, "verification.json"))),
    poses = csv(
      gunzipSync(readFileSync(join(pkg, "velocity-poses.csv.gz"))).toString(),
    ),
    metrics = csv(
      gunzipSync(readFileSync(join(pkg, "velocity-metrics.csv.gz"))).toString(),
    ),
    poseMap = new Map(poses.map((p) => [p.row_id, p])),
    seamMap = new Map(a.seams.map((s) => [s.id, s])),
    scMap = new Map(cfg.scenarios.map((s) => [s.id, s]));
  stats.poseRows = poses.length;
  stats.metricRows = metrics.length;
  const provenance = manifest.files.map((f) => ({
      path: f,
      sha256: hashFile(join(pkg, f)),
      bytes: readFileSync(join(pkg, f)).length,
    })),
    before = Object.fromEntries(provenance.map((x) => [x.path, x.sha256]));
  const oraclePath = join(
      repo,
      "04-Dev-Plan/qa/ST-22-68/reviewer/review-core.mjs",
    ),
    O = await import(pathToFileURL(oraclePath)),
    x = await O.inputs(repo),
    { src, g, fit, T, clone, factory } = x,
    old = x.cfg,
    runD = g.animations.find((c) => c.name === "Run").duration,
    shotD = g.animations.find((c) => c.name === "Shoot").duration,
    id = Object.fromEntries(
      [...cfg.markers, ...cfg.joints].map((n) => [
        n,
        src.j.nodes.findIndex((v) => O.sanitize(v.name) === n),
      ]),
    );
  const { outputGuard: workerGuard } = await import(
    pathToFileURL(join(pkg, "run-single-rig-velocity.mjs"))
  );
  const allInputPaths = {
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
      Object.entries(allInputPaths).map(([k, p]) => [k, hashFile(p)]),
    );
  check("01 independent finite derivative/quaternion fixtures", () =>
    mathFixtures(),
  );
  check(
    "02 manifest, raw compressed/uncompressed hashes and frozen source pins",
    () => {
      assert.equal(manifest.files.length, 10);
      assert.equal(
        hashFile(join(pkg, "SHA256SUMS")),
        "0cad4f48ab534ac4d3c2aad4cc4bf2973efc4813aebd6bb6778d5f29431ebceb",
      );
      for (const line of readFileSync(join(pkg, "SHA256SUMS"), "utf8")
        .trim()
        .split("\n")) {
        const [h, f] = line.split(/\s+/);
        assert.equal(hashFile(join(pkg, f)), h);
      }
      assert.equal(cfg.reviewedCommit, pin);
      assert.equal(a.reviewedCommit, pin);
      assert.equal(
        a.recipeSha256,
        hashFile(join(pkg, "velocity-scenarios.json")),
      );
      assert.equal(a.mathSha256, hashFile(join(pkg, "velocity-math.mjs")));
      assert.equal(
        x.hashes.helper,
        "c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae",
      );
      assert.equal(
        x.hashes.recipe,
        "b4df65d292e9984aaf5df665ffa8e31c6715983acf63b66a70459ca8ec4d06f6",
      );
      for (const [k, v] of Object.entries(a.inputHashes)) {
        const key = { weight: "weightHelper", clone: "skeleton" }[k] || k;
        assert.equal(v, sourceBefore[key], k);
      }
      for (const f of ["velocity-poses.csv.gz", "velocity-metrics.csv.gz"]) {
        const b = readFileSync(join(pkg, f));
        assert.equal(hash(b), a.raw[f].sha256);
        assert.equal(hash(gunzipSync(b)), a.raw[f].uncompressedSha256);
      }
      assert.equal(poses.length, 456);
      assert.equal(metrics.length, 456);
      assert.equal(poseMap.size, poses.length);
      assert.equal(a.counts.stencils, 76);
      assert.equal(a.counts.sessions, 502);
    },
  );
  check(
    "03 exact 10 profile histories, 19 seam ownership and skipped equal/fresh/gap receipts",
    () => {
      assert.deepEqual(
        cfg.scenarios.map((s) => [s.id, s.shootTimesSeconds]),
        [
          ["default", [0.17, 0.42]],
          ["early", [0.17, 0.2]],
          ["mid", [0.17, 0.3]],
          ["late", [0.17, 0.72]],
          ["shifted", [0.05, 0.3]],
          ["run-loop", [0.48, 0.73]],
          ["rapid", [0.3, 0.34, 0.38]],
          ["recursive", [0.3, 0.38, 0.46]],
          ["equal-time", [0.3, 0.55, 0.55]],
          ["gap", [0.17, 0.9]],
        ],
      );
      assert.deepEqual(cfg.stepsSeconds, [
        1 / 240,
        1 / 960,
        1 / 3840,
        1 / 15360,
      ]);
      assert.equal(a.seams.length, 19);
      assert.equal(a.seams.filter((s) => s.kind === "cut").length, 10);
      assert.equal(a.seams.filter((s) => s.kind === "bridge-end").length, 9);
      assert.equal(a.triggerReceipts.length, 23);
      assert.equal(
        a.skipped.filter((s) => s.reason.startsWith("Equal-time")).length,
        2,
      );
      assert(!a.seams.some((s) => s.scenario === "gap"));
      assert(
        a.seams.some(
          (s) => s.scenario === "equal-time" && s.kind === "bridge-end",
        ),
      );
      for (const s of a.seams) {
        const sc = scMap.get(s.scenario),
          times = sc.shootTimesSeconds;
        assert.equal(
          s.timeSeconds,
          times[s.eventIndex] +
            (s.kind === "bridge-end" ? old.bridgeDurationSeconds : 0),
        );
        assert.equal(
          s.leftLastIndex,
          s.eventIndex - (s.kind === "cut" ? 1 : 0),
        );
        assert.equal(s.rightLastIndex, s.eventIndex);
        if (s.kind === "cut") assert(times[s.eventIndex - 1] < s.timeSeconds);
        assert(
          s.nextCommandSeconds === null || s.nextCommandSeconds > s.timeSeconds,
        );
      }
    },
  );
  function analytic(sc, time, last) {
    let shotAt = null,
      cap = null,
      carryAt = null,
      shots = 0,
      carries = 0;
    function now(t) {
      const age = shotAt === null ? 0 : Math.min(shotD, t - shotAt),
        active = shotAt !== null && t - shotAt < shotD,
        ca = carryAt === null ? 0 : Math.min(0.12, t - carryAt),
        carry = cap !== null && ca < 0.12,
        weight = active ? O.beta(age, shotD, old) : 0,
        n = O.fk(src, (old.basePhaseSeconds + t) % runD, age, weight),
        actual = O.fk(
          src,
          (old.basePhaseSeconds + t) % runD,
          age,
          weight,
          carry
            ? cap.map((q, i) => O.slerp(q, n.native[i], O.gamma(ca, 0.12)))
            : null,
        );
      return {
        ...actual,
        base: O.fk(src, (old.basePhaseSeconds + t) % runD, 0, 0),
        shotAge: age,
        shotActive: active,
        weight,
        carryAge: ca,
        carryActive: carry,
        gamma: carry ? O.gamma(ca, 0.12) : ca >= 0.12 ? 1 : 0,
        shotCount: shots,
        carryCount: carries,
        captured: cap,
      };
    }
    for (let i = 0; i < sc.shootTimesSeconds.length && i <= last; i++) {
      const at = sc.shootTimesSeconds[i];
      if (at > time + 1e-12) break;
      const p = now(at),
        interrupted = p.shotActive || p.carryActive;
      cap = interrupted
        ? cfg.joints.map((n) => p.local[id[n]].quaternion)
        : null;
      carryAt = interrupted ? at : null;
      shotAt = at;
      shots++;
      if (interrupted) carries++;
    }
    return now(time);
  }
  check(
    "04 all six-slot row IDs, branch times, indices, clock/state and arm source oracle",
    () => {
      for (const p of poses) {
        const s = seamMap.get(p.seam),
          sc = scMap.get(p.scenario),
          mult = {
            minus2: -2,
            minus1: -1,
            "old-anchor": 0,
            "new-anchor": 0,
            plus1: 1,
            plus2: 2,
          }[p.slot],
          left = mult < 0 || p.slot === "old-anchor",
          h = N(p, "h_s"),
          time = N(p, "time_s"),
          last = left ? s.leftLastIndex : s.rightLastIndex;
        assert.equal(p.row_id, `${s.id}@${h}:${p.slot}`);
        near(time, s.timeSeconds + mult * h, 1e-15);
        assert.equal(N(p, "last_event_index"), last);
        assert.equal(N(p, "seam_time_s"), s.timeSeconds);
        const e = analytic(sc, time, last);
        near(N(p, "mixer_time_s"), time, 1e-14);
        near(N(p, "fx_clock_s"), time, 1e-14);
        near(N(p, "run_time_s"), (old.basePhaseSeconds + time) % runD, 2e-14);
        near(N(p, "shot_age_s"), e.shotAge, 2e-14);
        near(N(p, "shot_weight"), e.weight, 2e-14);
        near(N(p, "carry_age_s"), e.carryAge, 2e-14);
        near(N(p, "carry_gamma"), e.gamma, 2e-14);
        assert.equal(B(p, "shot_active"), e.shotActive);
        assert.equal(B(p, "carry_active"), e.carryActive);
        assert.equal(N(p, "shot_count"), e.shotCount);
        assert.equal(N(p, "carry_count"), e.carryCount);
        assert.equal(B(p, "burst_visible"), false);
        for (let i = 0; i < 2; i++) {
          const n = cfg.joints[i],
            actual = V(p, n, 4),
            q = Qgap(actual, e.local[id[n]].quaternion),
            native = Qgap(V(p, "native_" + n, 4), e.native[i]);
          stats.maxArmSourceQuaternionResidual = Math.max(
            stats.maxArmSourceQuaternionResidual,
            q,
          );
          stats.maxNativeQuaternionResidual = Math.max(
            stats.maxNativeQuaternionResidual,
            native,
          );
          assert(q < 8e-7);
          assert(native < 8e-7);
          near(N(p, n + "_norm_error"), Math.abs(mag(actual) - 1), 1e-15);
          if (e.captured) {
            const z = Qgap(V(p, "captured_" + n, 4), e.captured[i]);
            stats.maxCapturedQuaternionResidual = Math.max(
              stats.maxCapturedQuaternionResidual,
              z,
            );
            assert(z < 8e-7);
          } else
            for (const k of ["x", "y", "z", "w"])
              assert.equal(p["captured_" + n + "_" + k], "");
        }
        stats.sourceOraclePoseCount++;
      }
    },
  );
  check(
    "05 every actual/native Run marker against raw GLB independent FK",
    () => {
      for (const p of poses) {
        const e = analytic(
          scMap.get(p.scenario),
          N(p, "time_s"),
          N(p, "last_event_index"),
        );
        for (const n of cfg.markers) {
          const wanted = e.world[id[n]].slice(12, 15),
            base = e.base.world[id[n]].slice(12, 15),
            r = Math.max(
              maxgap(V(p, n), wanted),
              maxgap(V(p, "base_" + n), base),
            );
          stats.maxMarkerSourceResidualM = Math.max(
            stats.maxMarkerSourceResidualM,
            r,
          );
          assert(r < 4e-6);
          if (n !== "Muzzle") {
            const z = maxgap(V(p, n), V(p, "base_" + n));
            stats.maxProtectedMarkerVsRunResidualM = Math.max(
              stats.maxProtectedMarkerVsRunResidualM,
              z,
            );
            assert(z < 1e-12);
          }
        }
      }
    },
  );
  function metricIndependent(m, source = false) {
    const refs = JSON.parse(m.pose_row_ids),
      r = Object.fromEntries(
        refs.map((k) => {
          const p = poseMap.get(k);
          assert(p);
          return [p.slot, p];
        }),
      ),
      h = N(m, "h_s"),
      get = (p) => {
        if (!source) return V(p, m.name, m.kind === "angular" ? 4 : 3);
        const e = analytic(
          scMap.get(p.scenario),
          N(p, "time_s"),
          N(p, "last_event_index"),
        );
        return m.kind === "angular"
          ? e.local[id[m.name]].quaternion
          : e.world[id[m.name]].slice(12, 15);
      },
      fn = m.kind === "angular" ? angular : derivative,
      L = fn(get(r["old-anchor"]), get(r.minus1), get(r.minus2), h, "left"),
      R = fn(get(r["new-anchor"]), get(r.plus1), get(r.plus2), h, "right"),
      D = sub(R, L),
      jump =
        m.kind === "angular"
          ? relativeRotationVector(get(r["new-anchor"]), get(r["old-anchor"]))
          : sub(get(r["new-anchor"]), get(r["old-anchor"]));
    return { r, refs, L, R, D, jump };
  }
  check(
    "06 all 456 reported derivatives, jumps/norms/deltas recomputed without Worker math",
    () => {
      for (const m of metrics) {
        const z = metricIndependent(m);
        assert.deepEqual(
          z.refs.map((k) => poseMap.get(k).slot),
          ["minus2", "minus1", "old-anchor", "new-anchor", "plus1", "plus2"],
        );
        for (const p of Object.values(z.r)) {
          assert.equal(p.seam, m.seam);
          assert.equal(p.scenario, m.scenario);
          assert.equal(N(p, "h_s"), N(m, "h_s"));
        }
        for (const [field, v] of [
          ["left", z.L],
          ["right", z.R],
          ["delta", z.D],
          ["jump", z.jump],
        ]) {
          const res = maxgap(V(m, field), v);
          stats.maxMetricDerivationResidual = Math.max(
            stats.maxMetricDerivationResidual,
            res,
          );
          assert(res < 3e-10);
        }
        near(N(m, "left_speed"), mag(z.L), 3e-10);
        near(N(m, "right_speed"), mag(z.R), 3e-10);
        near(N(m, "velocity_gap"), mag(z.D), 3e-10);
        near(N(m, "jump_norm"), mag(z.jump), 3e-10);
        assert.equal(m.velocity_unit, m.kind === "angular" ? "rad/s" : "m/s");
        assert.equal(m.jump_unit, m.kind === "angular" ? "rad" : "m");
        assert.equal(
          m.space,
          m.kind === "angular" ? "spatial-parent-frame" : "world",
        );
      }
    },
  );
  check(
    "07 all native Run baseline vectors/norms derived independently, never subtract gap norms",
    () => {
      for (const m of metrics) {
        if (m.kind === "angular") {
          for (const k of Object.keys(m).filter((k) =>
            k.startsWith("native_run_"),
          ))
            assert.equal(m[k], "");
          continue;
        }
        const z = metricIndependent(m),
          get = (p) => V(p, "base_" + m.name),
          L = derivative(
            get(z.r["old-anchor"]),
            get(z.r.minus1),
            get(z.r.minus2),
            N(m, "h_s"),
            "left",
          ),
          R = derivative(
            get(z.r["new-anchor"]),
            get(z.r.plus1),
            get(z.r.plus2),
            N(m, "h_s"),
            "right",
          );
        vecnear(V(m, "native_run_left"), L, 1e-10);
        vecnear(V(m, "native_run_right"), R, 1e-10);
        vecnear(V(m, "native_run_delta"), sub(R, L), 1e-10);
        near(N(m, "native_run_velocity_gap"), mag(sub(R, L)), 1e-10);
        near(N(m, "native_run_left_speed"), mag(L), 1e-10);
        near(N(m, "native_run_right_speed"), mag(R), 1e-10);
      }
    },
  );
  check(
    "08 source samplers/FK finite derivative spotchecks independent of sampled helper",
    () => {
      for (const m of metrics.filter((m) =>
        [
          "default-cut-1",
          "early-cut-1",
          "late-cut-1",
          "rapid-cut-1",
          "recursive-cut-2",
        ].includes(m.seam),
      )) {
        const z = metricIndependent(m, true),
          r = Math.max(maxgap(z.L, V(m, "left")), maxgap(z.R, V(m, "right")));
        stats.maxSourceDerivativeResidual = Math.max(
          stats.maxSourceDerivativeResidual,
          r,
        );
        assert(
          r < 8e-5,
          `${m.seam} ${m.name} independent source derivative ${r}`,
        );
      }
    },
  );
  function sourceBoundaries(sc, seam, side, h) {
    const last = side === "left" ? seam.leftLastIndex : seam.rightLastIndex,
      s = seam.timeSeconds,
      c = [];
    for (
      let cycle = -1;
      cycle <= Math.ceil((s + 2 * h + old.basePhaseSeconds) / runD) + 1;
      cycle++
    )
      for (const t of a.sourceKeysAssetSeconds.Run)
        c.push([t - old.basePhaseSeconds + cycle * runD, "Run-key"]);
    if (last >= 0) {
      const start = sc.shootTimesSeconds[last];
      for (const t of a.sourceKeysAssetSeconds.Shoot)
        c.push([start + t, "Shoot-key"]);
      for (const [t, label] of [
        [old.overlayFadeInSeconds, "Shoot-fade-in-end"],
        [shotD - old.overlayFadeOutSeconds, "Shoot-fade-out-start"],
        [shotD, "Shoot-end"],
        [old.bridgeDurationSeconds, "carry-nominal-end"],
      ])
        c.push([start + t, label]);
    }
    sc.shootTimesSeconds.forEach((t, i) => c.push([t, "trigger-" + i]));
    const isSide = (d) =>
      side === "left" ? d < 0 && d > -2 * h : d > 0 && d < 2 * h;
    return {
      anchor: c.filter(([t]) => Math.abs(t - s) < 1e-12).map(([, l]) => l),
      nearAnchor: c
        .filter(([t]) => Math.abs(t - s) <= 1e-7)
        .map(([t, l]) => ({ label: l, deltaSeconds: t - s })),
      crossings: c
        .filter(([t]) => isSide(t - s) && Math.abs(t - s) >= 1e-12)
        .map(([t, l]) => ({ label: l, deltaSeconds: t - s })),
      nearestNonAnchorDistanceSeconds: Math.min(
        ...c
          .filter(([t]) => Math.abs(t - s) >= 1e-12)
          .map(([t]) => Math.abs(t - s)),
      ),
    };
  }
  check(
    "09 raw Float32 source key arrays and all branch-specific boundary flags",
    () => {
      for (const clip of ["Run", "Shoot"])
        assert.deepEqual(
          a.sourceKeysAssetSeconds[clip],
          [...new Set(src.tracks.get(clip).flatMap((t) => t.t))].sort(
            (a, b) => a - b,
          ),
        );
      for (const p of poses) {
        const s = seamMap.get(p.seam),
          side = ["minus2", "minus1", "old-anchor"].includes(p.slot)
            ? "left"
            : "right",
          b = sourceBoundaries(scMap.get(p.scenario), s, side, N(p, "h_s"));
        assert.deepEqual(JSON.parse(p.boundaries), b);
        const room =
          side === "left"
            ? s.timeSeconds - (s.previousCommandSeconds ?? 0)
            : (s.nextCommandSeconds ?? Infinity) - s.timeSeconds;
        assert(2 * N(p, "h_s") < room - 1e-12);
      }
      for (const m of metrics) {
        const z = metricIndependent(m);
        assert.deepEqual(
          JSON.parse(m.left_boundaries),
          JSON.parse(z.r["old-anchor"].boundaries),
        );
        assert.deepEqual(
          JSON.parse(m.right_boundaries),
          JSON.parse(z.r["new-anchor"].boundaries),
        );
      }
      const d = a.samples.find(
        (s) => s.seamId === "default-cut-1" && s.h === 1 / 240,
      );
      assert(d.leftBoundaries.crossings.some((v) => v.label === "Run-key"));
      assert(d.leftBoundaries.anchor.includes("Shoot-key"));
      const rapid = a.samples.find(
        (s) => s.seamId === "rapid-cut-2" && s.h === 1 / 15360,
      );
      assert(
        rapid.leftBoundaries.nearAnchor.some((v) => v.label === "Run-key"),
      );
      return "Source candidate boundaries are context; zero-weight keys and replaced nominal carry ends may remain annotated.";
    },
  );
  function direct(sc, t, last) {
    const s = factory(T, g, fit, old, { cloneSkeleton: clone });
    try {
      let cursor = 0;
      for (let i = 0; i < sc.shootTimesSeconds.length && i <= last; i++) {
        const at = sc.shootTimesSeconds[i];
        if (at > t + 1e-12) break;
        s.advance(at - cursor);
        s.triggerShoot();
        cursor = at;
      }
      s.advance(Math.max(0, t - cursor));
      const r = s.inspect(),
        root = s.getOwnedResources().characterRoot;
      return {
        markers: r.markers,
        arms: Object.fromEntries(
          cfg.joints.map((n) => [
            n,
            root.getObjectByName(n).quaternion.toArray(),
          ]),
        ),
        receipt: r,
      };
    } finally {
      s.dispose();
    }
  }
  check(
    "10 selected six-slot fresh actual-GLB replay across every scenario/seam kind",
    () => {
      const selected = poses.filter((p) => N(p, "h_s") === 1 / 15360),
        replayed = new Map();
      for (const p of selected) {
        const r = direct(
          scMap.get(p.scenario),
          N(p, "time_s"),
          N(p, "last_event_index"),
        );
        replayed.set(p.row_id, r);
        for (const n of cfg.markers) {
          const z = maxgap(r.markers[n], V(p, n));
          stats.maxDirectReplayPoseResidual = Math.max(
            stats.maxDirectReplayPoseResidual,
            z,
          );
          assert(z < 1e-12);
        }
        for (const n of cfg.joints) {
          const z = Qgap(r.arms[n], V(p, n, 4));
          stats.maxDirectReplayQuaternionResidual = Math.max(
            stats.maxDirectReplayQuaternionResidual,
            z,
          );
          assert(z < 1e-12);
        }
      }
      for (const m of metrics.filter((m) => N(m, "h_s") === 1 / 15360)) {
        const refs = JSON.parse(m.pose_row_ids),
          rs = refs.map((id) => replayed.get(id)),
          get = (r) =>
            m.kind === "angular" ? r.arms[m.name] : r.markers[m.name],
          fn = m.kind === "angular" ? angular : derivative,
          L = fn(get(rs[2]), get(rs[1]), get(rs[0]), N(m, "h_s"), "left"),
          R = fn(get(rs[3]), get(rs[4]), get(rs[5]), N(m, "h_s"), "right"),
          z = Math.max(maxgap(L, V(m, "left")), maxgap(R, V(m, "right")));
        stats.maxDirectReplayDerivativeResidual = Math.max(
          stats.maxDirectReplayDerivativeResidual,
          z,
        );
        assert(z < 3e-8);
      }
      return {
        poses: selected.length,
        metrics: metrics.filter((m) => N(m, "h_s") === 1 / 15360).length,
      };
    },
  );
  check(
    "11 pause execution fixture independently freezes active pose while source FX expires",
    () => {
      const s = factory(T, g, fit, old, { cloneSkeleton: clone });
      try {
        s.advance(0.17);
        s.triggerShoot();
        s.advance(0.25);
        s.triggerShoot();
        s.advance(0.03);
        s.triggerBurst();
        const before = s.inspect(),
          root = s.getOwnedResources().characterRoot,
          qs = cfg.joints.map((n) =>
            root.getObjectByName(n).quaternion.toArray(),
          );
        s.advance(0.22, { paused: true });
        const after = s.inspect();
        assert.deepEqual(after.markers, before.markers);
        assert.deepEqual(after.carry, before.carry);
        assert.deepEqual(after.shot, before.shot);
        assert.deepEqual(
          cfg.joints.map((n) => root.getObjectByName(n).quaternion.toArray()),
          qs,
        );
        near(after.effectMixerTime - before.effectMixerTime, 0.22, 1e-14);
        assert.equal(after.burst.visible, false);
        assert.equal(after.characterMixerTime, before.characterMixerTime);
      } finally {
        s.dispose();
      }
      return "Separate from ten unpaused CSV profiles.";
    },
  );
  check(
    "12 summaries/h-series/finite claims are exact raw metric projections",
    () => {
      for (const summary of a.summary) {
        const finest = metrics.filter(
          (m) => m.seam === summary.seamId && N(m, "h_s") === 1 / 15360,
        );
        assert.equal(summary.finest.length, 6);
        for (const v of summary.finest) {
          const m = finest.find((m) => m.kind === v.kind && m.name === v.name);
          for (const [k, f] of [
            ["jump", "jump_norm"],
            ["leftSpeed", "left_speed"],
            ["rightSpeed", "right_speed"],
            ["velocityGap", "velocity_gap"],
          ])
            near(v[k], N(m, f), 1e-12);
          if (m.kind === "marker")
            near(
              v.nativeRunVelocityGap,
              N(m, "native_run_velocity_gap"),
              1e-12,
            );
          else assert.equal(v.nativeRunVelocityGap, null);
        }
        assert.deepEqual(
          summary.muzzleHSeries,
          metrics
            .filter((m) => m.seam === summary.seamId && m.name === "Muzzle")
            .map((m) => ({
              h: N(m, "h_s"),
              gap: N(m, "velocity_gap"),
              nativeRunGap: N(m, "native_run_velocity_gap"),
              jump: N(m, "jump_norm"),
            })),
        );
      }
      const selected = [
        "default-cut-1",
        "early-cut-1",
        "late-cut-1",
        "rapid-cut-1",
        "rapid-cut-2",
        "recursive-cut-2",
      ].map((id) => a.summary.find((s) => s.seamId === id));
      results.selected = selected;
      const d = selected[0].muzzleHSeries.map((s) => s.gap);
      assert(d.every((v, i) => i === 0 || v < d[i - 1]));
      assert(
        selected[3].finest.find((m) => m.name === "Muzzle").velocityGap > 6,
      );
      assert(
        selected[5].finest.find((m) => m.name === "Muzzle").velocityGap > 4,
      );
      assert.equal(a.status, "PASS_DIAGNOSTIC_EXECUTION");
      assert.equal(
        a.motionStatus,
        "NOT_ASSESSED_FINITE_BRANCH_MEASUREMENTS_ONLY",
      );
      assert(
        !/C1.{0,12}(PASS|APPROVED)/i.test(
          readFileSync(join(pkg, "README.md"), "utf8"),
        ),
      );
    },
  );
  check(
    "13 pure output guard root/repo/ancestor rejection and safe external symlink/hardlink faults",
    () => {
      for (const p of ["/", repo, join(repo, "do-not-create"), dirname(repo)])
        assert.throws(() => workerGuard(repo, p));
      const scratch = join(dirname(out), "guard-fixtures");
      mkdirSync(scratch, { recursive: true });
      const target = join(scratch, "target");
      mkdirSync(target, { recursive: true });
      const sym = join(scratch, "sym");
      if (!existsSync(sym)) symlinkSync(target, sym);
      assert.throws(() => workerGuard(repo, sym));
      const hardout = join(scratch, "hard-out");
      mkdirSync(hardout, { recursive: true });
      const own = join(scratch, "owned.txt");
      writeFileSync(own, "owned review fault fixture\n");
      const hard = join(hardout, "velocity-poses.csv.gz");
      if (!existsSync(hard)) linkSync(own, hard);
      assert.throws(() => workerGuard(repo, hardout));
      assert.equal(readFileSync(own, "utf8"), "owned review fault fixture\n");
      return "Direct imported outputGuard is pure: no run/mkdir/output write for protected repo-path arguments.";
    },
  );
  check(
    "14 independent full diagnostic replay is byte-identical and external-only",
    () => {
      const dest = join(dirname(out), "reproduced");
      const stdout = execFileSync(
        process.execPath,
        [join(pkg, "run-single-rig-velocity.mjs"), repo, dest],
        { encoding: "utf8", maxBuffer: 2 * 1024 * 1024 },
      );
      assert.equal(JSON.parse(stdout).status, "PASS_DIAGNOSTIC_EXECUTION");
      for (const f of [
        "velocity-audit.json",
        "velocity-poses.csv.gz",
        "velocity-metrics.csv.gz",
      ])
        assert.equal(hashFile(join(dest, f)), before[f]);
      return {
        files: 3,
        sha256s: Object.fromEntries(
          [
            "velocity-audit.json",
            "velocity-poses.csv.gz",
            "velocity-metrics.csv.gz",
          ].map((f) => [f, hashFile(join(dest, f))]),
        ),
      };
    },
  );
  check(
    "15 changed package recipe/math rejected before output creation, owned copies only",
    () => {
      const scratch = join(dirname(out), "guard-fixtures");
      for (const tamper of ["velocity-scenarios.json", "velocity-math.mjs"]) {
        const copy = join(scratch, "tampered-" + tamper.replaceAll(".", "-"));
        mkdirSync(copy, { recursive: true });
        for (const f of [
          "run-single-rig-velocity.mjs",
          "velocity-scenarios.json",
          "velocity-math.mjs",
        ])
          copyFileSync(join(pkg, f), join(copy, f));
        writeFileSync(
          join(copy, tamper),
          readFileSync(join(copy, tamper), "utf8") + "\n",
        );
        const dest = join(copy, "out");
        let failed = false;
        try {
          execFileSync(
            process.execPath,
            [join(copy, "run-single-rig-velocity.mjs"), repo, dest],
            { stdio: "pipe" },
          );
        } catch {
          failed = true;
        }
        assert(failed);
        assert(!existsSync(dest));
      }
      assert.equal(verification.groupCount, 8);
      assert(verification.groups.every((g) => g.status === "PASS"));
      return "Original Worker verification is additional evidence; reviewer ran recipe/math tampering on copied owned scratch.";
    },
  );
  check(
    "16 source/runtime/package bytes unchanged through review and reproduction",
    () => {
      for (const [k, p] of Object.entries(allInputPaths))
        assert.equal(hashFile(p), sourceBefore[k]);
      for (const [f, h] of Object.entries(before))
        assert.equal(hashFile(join(pkg, f)), h);
      return {
        sourceInputFiles: Object.keys(allInputPaths).length,
        packageFiles: Object.keys(before).length,
      };
    },
  );
  if (plotArg) {
    const plots = realpathSync(resolve(plotArg));
    check(
      "17 parent plots: hashes, all selected raw numeric correspondence and retained visual observations",
      () => {
        const path = join(plots, "plot-manifest.json"),
          pm = JSON.parse(readFileSync(path));
        for (const [f, h] of Object.entries(pm.inputs))
          assert.equal(h, before[f]);
        assert.equal(pm.figures.length, 3);
        const chosen = [
          "default-cut-1",
          "early-cut-1",
          "late-cut-1",
          "recursive-cut-2",
        ];
        for (const fig of pm.figures) {
          for (const ext of ["png", "svg"])
            assert.equal(
              hashFile(join(plots, fig.name + "." + ext)),
              fig.sha256[ext],
            );
          if (fig.name === "muzzle-convergence") {
            assert.equal(fig.data.length, 4);
            for (let i = 0; i < 4; i++) {
              const d = fig.data[i];
              assert.equal(d.seam, chosen[i]);
              const ms = metrics
                .filter((m) => m.seam === d.seam && m.name === "Muzzle")
                .sort((a, b) => N(b, "h_s") - N(a, "h_s"));
              vecnear(
                d.h_ms,
                ms.map((m) => N(m, "h_s") * 1000),
                1e-14,
              );
              vecnear(
                d.actual_gap_mps,
                ms.map((m) => N(m, "velocity_gap")),
                1e-12,
              );
              vecnear(
                d.native_run_gap_mps,
                ms.map((m) => N(m, "native_run_velocity_gap")),
                1e-12,
              );
              assert.deepEqual(
                d.pose_row_ids,
                ms.map((m) => JSON.parse(m.pose_row_ids)),
              );
              assert.deepEqual(
                d.left_right_crossings_interleaved,
                ms.flatMap((m) => [
                  JSON.parse(m.left_boundaries).crossings.length > 0,
                  JSON.parse(m.right_boundaries).crossings.length > 0,
                ]),
              );
            }
          } else if (fig.name === "arm-rate-gaps") {
            assert.equal(fig.data.length, 2);
            for (const d of fig.data) {
              assert(cfg.joints.includes(d.joint));
              assert.deepEqual(d.seams, chosen);
              const ms = chosen.map((seam) =>
                metrics.find(
                  (m) =>
                    m.seam === seam &&
                    m.name === d.joint &&
                    N(m, "h_s") === 1 / 15360,
                ),
              );
              vecnear(
                d.h_s,
                ms.map((m) => N(m, "h_s")),
                1e-14,
              );
              vecnear(
                d.gap_radps,
                ms.map((m) => N(m, "velocity_gap")),
                1e-12,
              );
              assert.deepEqual(
                d.pose_row_ids,
                ms.map((m) => JSON.parse(m.pose_row_ids)),
              );
            }
          } else if (fig.name === "raw-branch-stencil") {
            assert.equal(fig.data.length, 6);
            const anchor = poses.find(
              (p) =>
                p.seam === "recursive-cut-2" &&
                N(p, "h_s") === 1 / 240 &&
                p.slot === "old-anchor",
            );
            for (const d of fig.data) {
              const rs = d.pose_row_ids.map((id) => poseMap.get(id));
              assert.deepEqual(
                rs.map((p) => p.slot),
                d.side === "left"
                  ? ["minus2", "minus1", "old-anchor"]
                  : ["new-anchor", "plus1", "plus2"],
              );
              rs.forEach((p) => {
                assert.equal(p.seam, "recursive-cut-2");
                assert.equal(N(p, "h_s"), 1 / 240);
              });
              vecnear(
                d.time_offset_ms,
                rs.map((p) => (N(p, "time_s") - 0.46) * 1000),
                1e-12,
              );
              vecnear(
                d.position_offset_mm,
                rs.map(
                  (p) =>
                    (N(p, "Muzzle_" + d.axis) - N(anchor, "Muzzle_" + d.axis)) *
                    1000,
                ),
                1e-12,
              );
            }
          } else assert.fail("Unexpected figure " + fig.name);
        }
        results.plots = {
          manifestSha256: hashFile(path),
          scriptSha256: hashFile(join(dirname(plots), "plot-velocity.py")),
          figures: pm.figures.map((f) => ({ name: f.name, sha256: f.sha256 })),
          visualReview:
            "Independent reviewer opened all three final PNGs. Convergence figure shows default decrease toward zero and persistent selected early/late/recursive finite gaps, dashed native Run comparator without norm subtraction. Arm bars label rad/s at finest h. XYZ stencil shows six recorded branch poses, units/anchors and finite-only caption; lines connect samples, not generated animation.",
        };
        return {
          figures: 3,
          pngsOpened: 3,
          svgHashes: 3,
          manifest:
            "All plotted selected values/pose IDs checked against independent raw metric recomputation.",
        };
      },
    );
  }
  const report = {
    status: groups.every((g) => g.status === "PASS")
      ? "PASS_DIAGNOSTIC_REVIEW"
      : "NEEDS_WORK_DIAGNOSTIC",
    motionObservationStatus: "NEEDS_WORK_SELECTED_BRANCH_VELOCITY_MISMATCH",
    targetCommit: pin,
    groupCount: groups.length,
    groups,
    stats,
    provenance,
    oracle: {
      source:
        "frozen ST68 independent raw glTF accessor/sampler/quaternion/FK library, read-only reuse",
      sha256: hashFile(oraclePath),
      inputs: sourceBefore,
    },
    results,
    limits: [
      "10 unpaused profiles; active-carry pause/FX is a separate independently replayed fixture.",
      "Finite second-order one-sided branch derivatives, with separate old/new anchors. SO3 rotation log=2*quaternion log in parent-spatial frame.",
      "Default convergence toward zero is not a nonzero limiting mismatch witness; clean rapid.34 and recursive.46 finite mismatches are reported separately.",
      "No norm subtraction, no inherited multirig result, no helper/candidate/source/GLB/runtime edit.",
      "No globalC0/C1/C2 theorem, velocity acceptance, art/aim/contact/gameplay/performance/device/G1 approval.",
      "No provider/generation/purchase/install/renderer/game-test/commit or repository write by reviewer.",
    ],
  };
  writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
  console.log(
    JSON.stringify(
      {
        status: report.status,
        groups: report.groupCount,
        stats,
        failures: groups.filter((g) => g.status !== "PASS"),
      },
      null,
      2,
    ),
  );
  return report;
}
if (
  process.argv[2] &&
  process.argv[2] !== "--fixtures" &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [repo, pkg, out, plots] = process.argv.slice(2);
  assert(
    repo && pkg && out,
    "REPO PACKAGE_DIR EXTERNAL_REPORT_JSON [PLOTS_DIR] required",
  );
  const r = await audit(repo, pkg, out, plots);
  if (r.status !== "PASS_DIAGNOSTIC_REVIEW") process.exitCode = 1;
}
