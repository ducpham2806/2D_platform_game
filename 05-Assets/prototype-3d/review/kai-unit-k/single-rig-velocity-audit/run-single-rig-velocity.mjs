/** ST69 finite diagnostic. Frozen ST67 is imported read-only; output must be external. */
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  lstatSync,
  realpathSync,
  mkdirSync,
} from "node:fs";
import { resolve, dirname, join, parse } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import * as M from "./velocity-math.mjs";
export const sha = (b) => createHash("sha256").update(b).digest("hex");
const here = dirname(fileURLToPath(import.meta.url)),
  recipePath = join(here, "velocity-scenarios.json");
const EXPECTED_RECIPE =
  "4133e71963c11e3cf95f330653e40f430273779edf0940fdfa71ba08c470fe24";
const names = [
  "velocity-audit.json",
  "velocity-poses.csv.gz",
  "velocity-metrics.csv.gz",
];
export function outputGuard(repo, arg) {
  const out = resolve(arg);
  assert(out !== parse(out).root, "Filesystem root forbidden");
  assert(
    out !== repo && !out.startsWith(repo + "/") && !repo.startsWith(out + "/"),
    "Output must be separate from repository",
  );
  let walk = parse(out).root;
  for (const part of out.slice(walk.length).split("/").filter(Boolean)) {
    walk = join(walk, part);
    if (
      existsSync(walk) ||
      (() => {
        try {
          return lstatSync(walk).isSymbolicLink();
        } catch {
          return false;
        }
      })()
    ) {
      const s = lstatSync(walk);
      assert(!s.isSymbolicLink(), "Symlink ancestry forbidden");
      assert(s.isDirectory(), "Output ancestor must be directory");
    }
  }
  for (const name of names) {
    const p = join(out, name);
    let s;
    try {
      s = lstatSync(p);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (s)
      assert(
        s.isFile() && !s.isSymbolicLink() && s.nlink === 1,
        "Unsafe existing output target",
      );
  }
  return out;
}
const near = (a, b, e = 1e-9) => assert(Math.abs(a - b) < e, `${a} != ${b}`);
const maxGap = (a, b) => Math.max(0, ...a.map((x, i) => Math.abs(x - b[i])));
function pureFixtures() {
  const h = 0.001,
    q0 = [0.2, 0.3, -0.1, 0.7],
    axis = M.normalizedQuaternion([0.3, -0.5, 0.4, 0.2]).slice(0, 3),
    len = Math.hypot(...axis),
    omega = axis.map((v) => (v / len) * 2.7);
  const twist = (t) => {
    const a = Math.hypot(...omega) * t;
    return M.multiplyQuaternion(
      [
        ...omega.map((v) => (v / Math.hypot(...omega)) * Math.sin(a / 2)),
        Math.cos(a / 2),
      ],
      M.normalizedQuaternion(q0),
    );
  };
  for (const side of ["left", "right"]) {
    const s = side === "left" ? -1 : 1;
    const p = (t) => [
      2 + 3 * t + 4 * t * t,
      -1 + 2 * t - 3 * t * t,
      5 - t + t * t,
    ];
    assert(
      maxGap(M.oneSided(p(0), p(s * h), p(s * 2 * h), h, side), [3, 2, -1]) <
        1e-9,
    );
    assert(
      maxGap(
        M.angularOneSided(twist(0), twist(s * h), twist(s * 2 * h), h, side),
        omega,
      ) < 1e-9,
    );
  }
  assert(
    maxGap(
      M.spatialRotationVector(
        twist(h).map((v) => -v),
        twist(0),
      ),
      M.spatialRotationVector(twist(h), twist(0)),
    ) < 1e-12,
  );
  const x = [0.1, 0.2, 0.3, 0.4],
    b = JSON.stringify(x);
  M.spatialRotationVector(x, q0);
  assert.equal(JSON.stringify(x), b);
  for (const f of [
    () => M.oneSided([0, 0, 0], [0, 0, 0], [0, 0, 0], 0, "left"),
    () => M.normalizedQuaternion([0, 0, 0, 0]),
    () => M.spatialRotationVector([NaN, 0, 0, 1], q0),
  ])
    assert.throws(f);
}
function csv(rows) {
  const keys = Object.keys(rows[0]);
  const cell = (x) => {
    const s =
      x === null || x === undefined
        ? ""
        : typeof x === "object"
          ? JSON.stringify(x)
          : String(x);
    return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
  };
  return (
    keys.join(",") +
    "\n" +
    rows.map((r) => keys.map((k) => cell(r[k])).join(",")).join("\n") +
    "\n"
  );
}
function sourceSnapshot(g) {
  const rows = [];
  g.scene.traverse((n) => {
    rows.push([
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
        rows.push([
          n.name,
          k,
          sha(
            Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength),
          ),
        ]);
  });
  return sha(
    JSON.stringify([
      rows,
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
    ]),
  );
}
export async function run(repoArg, outArg) {
  const repo = realpathSync(resolve(repoArg)),
    out = outputGuard(repo, outArg),
    groups = [];
  const check = (name, f) => {
    f();
    groups.push({ name, status: "PASS" });
  };
  const cfgBytes = readFileSync(recipePath);
  assert.equal(sha(cfgBytes), EXPECTED_RECIPE, "Changed diagnostic recipe");
  const cfg = JSON.parse(cfgBytes);
  assert.equal(
    sha(readFileSync(join(here, "velocity-math.mjs"))),
    cfg.mathSha256,
  );
  const helperPath = join(repo, cfg.frozenHelperRelative),
    oldRecipePath = join(repo, cfg.frozenRecipeRelative);
  assert.equal(sha(readFileSync(helperPath)), cfg.frozenHelperSha256);
  assert.equal(sha(readFileSync(oldRecipePath)), cfg.frozenRecipeSha256);
  const old = JSON.parse(readFileSync(oldRecipePath));
  const inputPaths = {
    helper: helperPath,
    recipe: oldRecipePath,
    model: join(repo, old.sourceRelative),
    fit: join(repo, old.vfxRelative),
    weight: join(repo, old.weightHelperRelative),
    three: join(repo, "game/node_modules/three/build/three.module.js"),
    loader: join(
      repo,
      "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js",
    ),
    clone: join(
      repo,
      "game/node_modules/three/examples/jsm/utils/SkeletonUtils.js",
    ),
  };
  for (const name of [
    "kai",
    "terrain-kit",
    "thorna",
    "verdant-kit",
    "verdant-scenery",
  ])
    inputPaths["runtime-" + name] = join(
      repo,
      "game/public/assets/prototype3d/" + name + ".glb",
    );
  const inputHashes = Object.fromEntries(
    Object.entries(inputPaths).map(([k, p]) => [k, sha(readFileSync(p))]),
  );
  assert.equal(inputHashes.model, old.sourceSha256);
  assert.equal(inputHashes.fit, old.vfxSha256);
  assert.equal(inputHashes.weight, old.weightHelperSha256);
  check("01 frozen inputs and separate external output validated", () => {
    assert.equal(cfg.scenarios.length, 10);
    assert.equal(cfg.stepsSeconds.length, 4);
    assert.equal(cfg.status, "DRAFT_DIAGNOSTIC_ONLY");
  });
  check(
    "02 pure branch/quaternion math fixtures, antipodes, multiplication order and raw immutability",
    pureFixtures,
  );
  const T = await import(pathToFileURL(inputPaths.three));
  assert.equal(T.REVISION, cfg.threeRevision);
  const { GLTFLoader } = await import(pathToFileURL(inputPaths.loader)),
    { clone } = await import(pathToFileURL(inputPaths.clone));
  const { createSingleRigPoseCarrySession: create } = await import(
    pathToFileURL(helperPath)
  );
  globalThis.ProgressEvent ??= class ProgressEvent {
    constructor(type, o) {
      this.type = type;
      Object.assign(this, o);
    }
  };
  const load = (p) => {
    const b = readFileSync(p);
    return new GLTFLoader().parseAsync(
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
      "",
    );
  };
  const [g, fit] = await Promise.all([
    load(inputPaths.model),
    load(inputPaths.fit),
  ]);
  const sourceBefore = sourceSnapshot(g),
    fitBefore = sourceSnapshot(fit);
  const clips = Object.fromEntries(g.animations.map((c) => [c.name, c])),
    runD = clips.Run.duration,
    shotD = clips.Shoot.duration;
  const keys = Object.fromEntries(
    ["Run", "Shoot"].map((n) => [
      n,
      [...new Set(clips[n].tracks.flatMap((t) => [...t.times]))].sort(
        (a, b) => a - b,
      ),
    ]),
  );
  let sessionCount = 0,
    disposedCount = 0,
    protectedResidual = 0;
  const protectedNames = cfg.markers.filter((n) => n !== "Muzzle");
  function nativeRun(t) {
    const root = clone(g.scene),
      mixer = new T.AnimationMixer(root),
      a = mixer.clipAction(clips.Run).play();
    a.time = old.basePhaseSeconds;
    mixer.update(0);
    mixer.update(t);
    root.updateWorldMatrix(true, true);
    const ps = Object.fromEntries(
      cfg.markers.map((n) => [
        n,
        new T.Vector3()
          .setFromMatrixPosition(root.getObjectByName(n).matrixWorld)
          .toArray(),
      ]),
    );
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
    return ps;
  }
  function snapshot(s) {
    const a = s.inspect(),
      root = s.getOwnedResources().characterRoot;
    return {
      mixerTime: a.characterMixerTime,
      runTime: a.actions[0].time,
      shotAge: a.shot.ageSeconds,
      shotActive: a.shot.active,
      shotWeight: a.shot.weight,
      shotCount: a.shot.triggerCount,
      carryActive: a.carry.active,
      carryAge: a.carry.ageSeconds,
      gamma: a.carry.weight,
      carryCount: a.carry.triggerCount,
      markers: a.markers,
      arms: Object.fromEntries(
        cfg.joints.map((n) => [
          n,
          root.getObjectByName(n).quaternion.toArray(),
        ]),
      ),
      native: a.carry.nativeLocalQuaternions,
      captured: a.carry.capturedLocalQuaternions,
      resources: a.resources,
      fxTime: a.effectMixerTime,
      burstVisible: a.burst.visible,
    };
  }
  function replay(sc, t, lastIndex = Infinity) {
    const s = create(T, g, fit, old, { cloneSkeleton: clone });
    sessionCount++;
    try {
      let time = 0;
      for (let i = 0; i < sc.shootTimesSeconds.length; i++) {
        const at = sc.shootTimesSeconds[i];
        if (i > lastIndex || at > t + cfg.seamEpsilonSeconds) break;
        assert(at >= time, "Command order");
        s.advance(Math.max(0, at - time));
        s.triggerShoot();
        time = at;
      }
      assert(t >= time - 1e-12);
      s.advance(Math.max(0, t - time));
      const p = snapshot(s),
        base = nativeRun(t);
      for (const n of protectedNames)
        protectedResidual = Math.max(
          protectedResidual,
          maxGap(p.markers[n], base[n]),
        );
      return { ...p, base };
    } finally {
      const r = s.getOwnedResources();
      s.dispose();
      assert.equal(r.characterMixer._actions.length, 0);
      assert.equal(r.effectMixer._actions.length, 0);
      assert.equal(s.rootGroup.children.length, 0);
      disposedCount++;
    }
  }
  const seams = [],
    skips = [],
    receipts = [];
  for (const sc of cfg.scenarios) {
    assert(
      sc.shootTimesSeconds.every(
        (t, i) =>
          Number.isFinite(t) &&
          t >= 0 &&
          (i === 0 || t >= sc.shootTimesSeconds[i - 1]),
      ),
    );
    for (let i = 0; i < sc.shootTimesSeconds.length; i++) {
      const at = sc.shootTimesSeconds[i],
        before = replay(sc, at, i - 1),
        after = replay(sc, at, i),
        jump = M.magnitude(
          M.difference(after.markers.Muzzle, before.markers.Muzzle),
        );
      receipts.push({
        scenario: sc.id,
        eventIndex: i,
        timeSeconds: at,
        beforeShotActive: before.shotActive,
        beforeCarryActive: before.carryActive,
        afterCarryActive: after.carryActive,
        jumpM: jump,
        shotCount: after.shotCount,
        carryCount: after.carryCount,
      });
      if (after.carryActive) {
        assert(jump < 1e-12);
        const cut = {
          id: sc.id + "-cut-" + i,
          scenario: sc.id,
          kind: "cut",
          timeSeconds: at,
          eventIndex: i,
          leftLastIndex: i - 1,
          rightLastIndex: i,
          previousCommandSeconds: sc.shootTimesSeconds[i - 1] ?? null,
          nextCommandSeconds: sc.shootTimesSeconds[i + 1] ?? null,
        };
        if (cut.previousCommandSeconds === at || cut.nextCommandSeconds === at)
          skips.push({
            ...cut,
            reason:
              "Equal-time internal seam lacks a positive displayed left or right branch",
          });
        else seams.push(cut);
        const end = at + old.bridgeDurationSeconds,
          next = sc.shootTimesSeconds[i + 1];
        if (next === undefined || next > end + cfg.seamEpsilonSeconds)
          seams.push({
            id: sc.id + "-bridge-end-" + i,
            scenario: sc.id,
            kind: "bridge-end",
            timeSeconds: end,
            eventIndex: i,
            leftLastIndex: i,
            rightLastIndex: i,
            previousCommandSeconds: at,
            nextCommandSeconds: next ?? null,
          });
        else
          skips.push({
            scenario: sc.id,
            kind: "bridge-end",
            timeSeconds: end,
            eventIndex: i,
            reason:
              "Replaced by next explicit trigger at or before nominal end",
          });
      } else
        skips.push({
          scenario: sc.id,
          kind: "trigger",
          timeSeconds: at,
          eventIndex: i,
          reason: "No active outgoing shot/carry; no carry seam",
        });
    }
  }
  function boundaries(sc, seam, side, h) {
    const index = side === "left" ? seam.leftLastIndex : seam.rightLastIndex,
      s = seam.timeSeconds,
      candidates = [];
    for (
      let cycle = -1;
      cycle <= Math.ceil((s + 2 * h + old.basePhaseSeconds) / runD) + 1;
      cycle++
    )
      for (const key of keys.Run)
        candidates.push({
          time: key - old.basePhaseSeconds + cycle * runD,
          label: "Run-key",
        });
    if (index >= 0) {
      const start = sc.shootTimesSeconds[index];
      for (const key of keys.Shoot)
        candidates.push({ time: start + key, label: "Shoot-key" });
      for (const [d, label] of [
        [old.overlayFadeInSeconds, "Shoot-fade-in-end"],
        [shotD - old.overlayFadeOutSeconds, "Shoot-fade-out-start"],
        [shotD, "Shoot-end"],
        [old.bridgeDurationSeconds, "carry-nominal-end"],
      ])
        candidates.push({ time: start + d, label });
    }
    for (const [t, i] of sc.shootTimesSeconds.map((t, i) => [t, i]))
      candidates.push({ time: t, label: "trigger-" + i });
    const isWindow = (t) =>
      side === "left" ? t < s && t > s - 2 * h : t > s && t < s + 2 * h;
    const at = candidates
        .filter((b) => Math.abs(b.time - s) < 1e-12)
        .map((b) => b.label),
      near = candidates
        .filter((b) => Math.abs(b.time - s) <= cfg.nearKeyToleranceSeconds)
        .map((b) => ({ label: b.label, deltaSeconds: b.time - s })),
      cross = candidates
        .filter((b) => isWindow(b.time) && Math.abs(b.time - s) >= 1e-12)
        .map((b) => ({ label: b.label, deltaSeconds: b.time - s })),
      other = candidates.filter((b) => Math.abs(b.time - s) >= 1e-12);
    return {
      anchor: at,
      nearAnchor: near,
      crossings: cross,
      nearestNonAnchorDistanceSeconds: Math.min(
        ...other.map((b) => Math.abs(b.time - s)),
      ),
    };
  }
  const poses = [],
    metrics = [],
    samples = [];
  const slots = [
    ["minus2", -2],
    ["minus1", -1],
    ["old-anchor", 0],
    ["new-anchor", 0],
    ["plus1", 1],
    ["plus2", 2],
  ];
  for (const seam of seams) {
    const sc = cfg.scenarios.find((s) => s.id === seam.scenario);
    for (const h of cfg.stepsSeconds) {
      const leftRoom =
          seam.previousCommandSeconds === null
            ? seam.timeSeconds
            : seam.timeSeconds - seam.previousCommandSeconds,
        rightRoom =
          seam.nextCommandSeconds === null
            ? Infinity
            : seam.nextCommandSeconds - seam.timeSeconds;
      if (
        2 * h >= leftRoom - cfg.seamEpsilonSeconds ||
        2 * h >= rightRoom - cfg.seamEpsilonSeconds
      ) {
        skips.push({
          seamId: seam.id,
          h,
          reason: "Stencil would reach another explicit command",
        });
        continue;
      }
      const raw = {},
        ids = {},
        lb = boundaries(sc, seam, "left", h),
        rb = boundaries(sc, seam, "right", h);
      for (const [slot, mult] of slots) {
        const left = slot === "old-anchor" || mult < 0,
          last = left ? seam.leftLastIndex : seam.rightLastIndex,
          t = seam.timeSeconds + mult * h,
          p = replay(sc, t, last),
          id = seam.id + "@" + h + ":" + slot;
        raw[slot] = p;
        ids[slot] = id;
        const row = {
          row_id: id,
          scenario: sc.id,
          seam: seam.id,
          seam_kind: seam.kind,
          seam_time_s: seam.timeSeconds,
          h_s: h,
          slot,
          time_s: t,
          last_event_index: last,
          mixer_time_s: p.mixerTime,
          run_time_s: p.runTime,
          shot_age_s: p.shotAge,
          shot_weight: p.shotWeight,
          shot_active: p.shotActive,
          shot_count: p.shotCount,
          carry_age_s: p.carryAge,
          carry_gamma: p.gamma,
          carry_active: p.carryActive,
          carry_count: p.carryCount,
          fx_clock_s: p.fxTime,
          burst_visible: p.burstVisible,
        };
        for (const n of cfg.markers)
          for (let k = 0; k < 3; k++) {
            row[n + "_" + ["x", "y", "z"][k]] = p.markers[n][k];
            row["base_" + n + "_" + ["x", "y", "z"][k]] = p.base[n][k];
          }
        for (let j = 0; j < cfg.joints.length; j++) {
          const n = cfg.joints[j];
          for (let k = 0; k < 4; k++) {
            row[n + "_" + ["x", "y", "z", "w"][k]] = p.arms[n][k];
            row["native_" + n + "_" + ["x", "y", "z", "w"][k]] = p.native[j][k];
            row["captured_" + n + "_" + ["x", "y", "z", "w"][k]] =
              p.captured?.[j][k] ?? null;
          }
          row[n + "_norm_error"] = Math.abs(Math.hypot(...p.arms[n]) - 1);
        }
        row.boundaries = left ? lb : rb;
        poses.push(row);
      }
      for (const [kind, ns] of [
        ["marker", cfg.markers],
        ["angular", cfg.joints],
      ])
        for (const name of ns) {
          const field = kind === "marker" ? "markers" : "arms",
            v = (slot) => raw[slot][field][name],
            m = M.branchMetric(
              v("old-anchor"),
              v("new-anchor"),
              v("minus1"),
              v("minus2"),
              v("plus1"),
              v("plus2"),
              h,
              kind,
            );
          const row = {
            scenario: sc.id,
            seam: seam.id,
            seam_kind: seam.kind,
            seam_time_s: seam.timeSeconds,
            h_s: h,
            kind,
            name,
            space: kind === "marker" ? "world" : "spatial-parent-frame",
            velocity_unit: kind === "marker" ? "m/s" : "rad/s",
            jump_unit: kind === "marker" ? "m" : "rad",
            jump_norm: m.jumpMagnitude,
            left_speed: m.leftSpeed,
            right_speed: m.rightSpeed,
            velocity_gap: m.gap,
          };
          for (const [key, value] of [
            ["jump", m.jump],
            ["left", m.left],
            ["right", m.right],
            ["delta", m.delta],
          ])
            for (let k = 0; k < 3; k++)
              row[key + "_" + ["x", "y", "z"][k]] = value[k];
          const bm =
            kind === "marker"
              ? M.branchMetric(
                  raw["old-anchor"].base[name],
                  raw["new-anchor"].base[name],
                  raw.minus1.base[name],
                  raw.minus2.base[name],
                  raw.plus1.base[name],
                  raw.plus2.base[name],
                  h,
                  "marker",
                )
              : null;
          row.native_run_velocity_gap = bm?.gap ?? null;
          row.native_run_left_speed = bm?.leftSpeed ?? null;
          row.native_run_right_speed = bm?.rightSpeed ?? null;
          for (const key of ["left", "right", "delta"])
            for (let k = 0; k < 3; k++)
              row["native_run_" + key + "_" + ["x", "y", "z"][k]] =
                bm?.[key][k] ?? null;
          row.pose_row_ids = slots.map(([s]) => ids[s]);
          row.left_boundaries = lb;
          row.right_boundaries = rb;
          metrics.push(row);
        }
      samples.push({
        seamId: seam.id,
        h,
        oldAnchorCarryActive: raw["old-anchor"].carryActive,
        newAnchorCarryActive: raw["new-anchor"].carryActive,
        leftBoundaries: lb,
        rightBoundaries: rb,
      });
    }
  }
  check(
    "03 recipe command order and actual carried cuts recorded separately from skipped nonvisible seams",
    () => {
      assert.equal(receipts.length, 23);
      assert(seams.some((s) => s.scenario === "default" && s.kind === "cut"));
      assert(skips.some((s) => s.reason.startsWith("Equal-time")));
    },
  );
  check(
    "04 bounded six-slot stencils with positive explicit-command branch intervals",
    () => {
      assert.equal(poses.length, samples.length * 6);
      assert.equal(metrics.length, samples.length * 6);
      assert(samples.every((x) => cfg.stepsSeconds.includes(x.h)));
    },
  );
  check(
    "05 sampled cut pose preservation is separate from branch velocity estimates",
    () => {
      assert(
        receipts
          .filter((r) => r.afterCarryActive)
          .every((r) => r.jumpM < 1e-12),
      );
      assert(
        metrics
          .filter((r) => r.seam_kind === "cut")
          .every((r) => r.jump_norm < 1e-10),
      );
    },
  );
  check(
    "06 protected body and feet positions against independent full Run mixer",
    () => assert(protectedResidual < 1e-10),
  );
  check(
    "07 each derivative has six explicit raw row IDs and unit/space labels",
    () => {
      const set = new Set(poses.map((p) => p.row_id));
      assert(
        metrics.every(
          (m) =>
            m.pose_row_ids.length === 6 &&
            m.pose_row_ids.every((id) => set.has(id)),
        ),
      );
      assert(
        metrics.every(
          (m) =>
            Number.isFinite(m.velocity_gap) && Number.isFinite(m.jump_norm),
        ),
      );
    },
  );
  check(
    "08 raw Float32 key, exact/near-anchor and side-specific crossing annotations",
    () => {
      assert(keys.Run.length > 2 && keys.Shoot.length > 2);
      assert(
        samples.every(
          (s) =>
            Array.isArray(s.leftBoundaries.nearAnchor) &&
            Array.isArray(s.rightBoundaries.crossings),
        ),
      );
    },
  );
  check(
    "09 pause during active carry preserves authored/actual state while FX advances/expires",
    () => {
      const s = create(T, g, fit, old, { cloneSkeleton: clone });
      try {
        s.advance(0.17);
        s.triggerShoot();
        s.advance(0.25);
        s.triggerShoot();
        s.advance(0.03);
        s.triggerBurst();
        const a = snapshot(s);
        s.advance(0.22, { paused: true });
        const b = snapshot(s);
        assert.deepEqual(b.arms, a.arms);
        assert.deepEqual(b.markers, a.markers);
        assert.equal(b.mixerTime, a.mixerTime);
        assert.equal(b.carryAge, a.carryAge);
        near(b.fxTime - a.fxTime, 0.22);
        assert.equal(b.burstVisible, false);
      } finally {
        s.dispose();
      }
    },
  );
  check(
    "10 every diagnostic replay retired owned action caches and roots",
    () => {
      assert.equal(sessionCount, disposedCount);
      assert(sessionCount > 100);
    },
  );
  check(
    "11 unchanged loaded source transforms/parents/geometry/animation arrays",
    () => {
      assert.equal(sourceSnapshot(g), sourceBefore);
      assert.equal(sourceSnapshot(fit), fitBefore);
    },
  );
  check("12 unchanged source/helper/runtime file bytes", () => {
    for (const [k, p] of Object.entries(inputPaths))
      assert.equal(sha(readFileSync(p)), inputHashes[k]);
  });
  const summaryMetrics = seams.map((s) => ({
    seamId: s.id,
    scenario: s.scenario,
    kind: s.kind,
    timeSeconds: s.timeSeconds,
    finest: metrics
      .filter((m) => m.seam === s.id && m.h_s === Math.min(...cfg.stepsSeconds))
      .map((m) => ({
        kind: m.kind,
        name: m.name,
        jump: m.jump_norm,
        leftSpeed: m.left_speed,
        rightSpeed: m.right_speed,
        velocityGap: m.velocity_gap,
        nativeRunVelocityGap: m.native_run_velocity_gap,
        unit: m.velocity_unit,
      })),
    muzzleHSeries: metrics
      .filter((m) => m.seam === s.id && m.name === "Muzzle")
      .map((m) => ({
        h: m.h_s,
        gap: m.velocity_gap,
        nativeRunGap: m.native_run_velocity_gap,
        jump: m.jump_norm,
      })),
  }));
  const poseText = csv(poses),
    metricText = csv(metrics),
    pb = gzipSync(poseText, { level: 9, mtime: 0 }),
    mb = gzipSync(metricText, { level: 9, mtime: 0 });
  const result = {
    status: "PASS_DIAGNOSTIC_EXECUTION",
    motionStatus: "NOT_ASSESSED_FINITE_BRANCH_MEASUREMENTS_ONLY",
    reviewedCommit: cfg.reviewedCommit,
    engine: "Three r170 / Node24",
    recipeSha256: sha(cfgBytes),
    mathSha256: cfg.mathSha256,
    inputHashes,
    scenarios: cfg.scenarios,
    seams,
    skipped: skips,
    triggerReceipts: receipts,
    stepsSeconds: cfg.stepsSeconds,
    sourceKeysAssetSeconds: keys,
    sourceDurationsSeconds: {
      Run: runD,
      Shoot: shotD,
      burst: fit.animations.find((c) => c.name === "MuzzleBurst").duration,
    },
    units: {
      marker: "m/s",
      angular: "rad/s",
      markerSpace: "world",
      angularSpace: "spatial-parent-frame",
    },
    counts: {
      scenarios: cfg.scenarios.length,
      triggerReceipts: receipts.length,
      seams: seams.length,
      stencils: samples.length,
      poseRows: poses.length,
      metricRows: metrics.length,
      sessions: sessionCount,
    },
    protectedMarkerMaxResidualM: protectedResidual,
    summary: summaryMetrics,
    samples,
    groups,
    groupCount: groups.length,
    raw: {
      "velocity-poses.csv.gz": {
        sha256: sha(pb),
        uncompressedSha256: sha(poseText),
        rows: poses.length,
      },
      "velocity-metrics.csv.gz": {
        sha256: sha(mb),
        uncompressedSha256: sha(metricText),
        rows: metrics.length,
      },
    },
    sourceObjectProtection:
      "Before/after TRS/matrix/parent/geometry/animation snapshot hashes equal within this process; UUIDs intentionally not retained",
    limits: cfg.limits,
  };
  outputGuard(repo, out);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, names[1]), pb);
  writeFileSync(join(out, names[2]), mb);
  writeFileSync(join(out, names[0]), JSON.stringify(result, null, 2) + "\n");
  return result;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [repo, out] = process.argv.slice(2);
  assert(
    repo && out,
    "Usage: node run-single-rig-velocity.mjs REPO EXTERNAL_OUTPUT",
  );
  const r = await run(repo, out);
  console.log(
    JSON.stringify(
      {
        status: r.status,
        groups: r.groupCount,
        counts: r.counts,
        protectedMarkerMaxResidualM: r.protectedMarkerMaxResidualM,
        default: r.summary.filter((s) => s.scenario === "default"),
        rapid: r.summary.filter((s) => s.scenario === "rapid"),
      },
      null,
      2,
    ),
  );
}
