/** ST74 bounded source70/71 diagnostic adaptation. Imported helper70/observer71 unchanged; self-checks only. */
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
let M;
export const sha = (b) => createHash("sha256").update(b).digest("hex");
const here = dirname(fileURLToPath(import.meta.url)),
  recipePath = join(here, "single-rig-short-bridge-scenarios.json");
const EXPECTED_HELPER =
  "92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31";
const EXPECTED_RECIPE =
  "088fcdd154d79cfd00b82a1258345bffc93b5ed1743548cfebc7c8baa593272e";
const names = ["short-bridge-report.json", "short-bridge-raw.csv.gz"];
const studyPath = join(here, "short-bridge-study.json");
const STUDY_SHA =
  "3e24301d36b677bd2336c2499e9de3522e4fa0f7659865633b4d2572dc97c30a";
function pinned(repo, pin) {
  const p = join(repo, pin.relative);
  assert.equal(sha(readFileSync(p)), pin.sha256, pin.relative);
  return p;
}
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
async function runVariant(repoArg, variant, study) {
  const repo = realpathSync(resolve(repoArg)),
    groups = [];
  const check = (name, f) => {
    f();
    groups.push({ name, status: "SELF_CHECKED" });
  };
  const candidateBytes = readFileSync(recipePath);
  assert.equal(
    sha(candidateBytes),
    EXPECTED_RECIPE,
    "Changed candidate recipe",
  );
  assert.equal(
    sha(
      readFileSync(
        join(
          repo,
          "05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-carry-study/single-rig-velocity-carry-session.mjs",
        ),
      ),
    ),
    EXPECTED_HELPER,
    "Changed candidate helper",
  );
  const candidate = JSON.parse(candidateBytes),
    cfgBytes = readFileSync(join(repo, candidate.diagnosticRecipeRelative));
  assert.equal(
    sha(cfgBytes),
    candidate.diagnosticRecipeSha256,
    "Changed frozen69 recipe",
  );
  const cfg = JSON.parse(cfgBytes);
  assert.equal(
    sha(readFileSync(join(repo, candidate.diagnosticMathRelative))),
    candidate.diagnosticMathSha256,
  );
  M = await import(pathToFileURL(join(repo, candidate.diagnosticMathRelative)));
  const helperPath = join(repo, cfg.frozenHelperRelative),
    oldRecipePath = join(repo, cfg.frozenRecipeRelative);
  assert.equal(sha(readFileSync(helperPath)), cfg.frozenHelperSha256);
  assert.equal(sha(readFileSync(oldRecipePath)), cfg.frozenRecipeSha256);
  const old =
    variant === "short74"
      ? candidate
      : JSON.parse(
          readFileSync(
            join(
              repo,
              "05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-carry-study/single-rig-velocity-carry-scenarios.json",
            ),
          ),
        );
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
  const create = (
    await import(
      pathToFileURL(
        join(
          repo,
          "05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-carry-study/single-rig-velocity-carry-session.mjs",
        ),
      )
    )
  ).createSingleRigVelocityCarrySession;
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
      velocity: a.velocity ?? null,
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
    for (
      let cycle = 0;
      cycle <= Math.ceil((s + 2 * h + old.basePhaseSeconds) / runD) + 1;
      cycle++
    )
      candidates.push({
        time: cycle * runD - old.basePhaseSeconds,
        label: "Run-wrap",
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
    for (const h of [
      ...cfg.stepsSeconds,
      ...(study.holdoutSeamIds.includes(seam.id)
        ? [study.holdoutStepSeconds]
        : []),
    ]) {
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
          velocity: p.velocity,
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
            row_id: seam.id + "@" + h + ":" + kind + ":" + name,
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
      assert(
        samples.every(
          (x) =>
            cfg.stepsSeconds.includes(x.h) ||
            (x.h === study.holdoutStepSeconds &&
              study.holdoutSeamIds.includes(x.seamId)),
        ),
      );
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
    status: "SELF_CHECKED_FINITE_DIAGNOSTIC",
    motionStatus: "NOT_ASSESSED_FINITE_BRANCH_MEASUREMENTS_ONLY",
    diagnostic69RecipeReviewedCommit: cfg.reviewedCommit,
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
    virtualLegacyCsvProjectionDigests: {
      note: "Virtual reproducible CSV projections only; actual retained data is the combined short-bridge-raw.csv.gz envelope",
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
    limits: study.limits,
  };
  return {
    result,
    poses,
    metrics,
    replay,
    snapshot,
    nativeRun,
    cfg,
    old,
    g,
    fit,
    T,
    clone,
    create,
    sourceBefore,
    fitBefore,
    inputPaths,
    inputHashes,
  };
}
function invariantChecks(a, b) {
  const { T, g, fit, clone, create, old: cfg } = a,
    groups = [],
    stats = {
      maxSamplerComponentResidual: 0,
      completedBridgeBoundaryMaxRateResidual: 0,
      completedBridgeBoundaryFixtures: 2,
    };
  const check = (name, fn) => {
      fn();
      groups.push({ name, status: "SELF_CHECKED" });
    },
    all = [];
  const make = (c = cfg, deps = { cloneSkeleton: clone }) => {
    const s = create(T, g, fit, c, deps);
    all.push(s);
    return s;
  };
  const frozen = () => b.create(T, g, fit, b.old, { cloneSkeleton: clone });
  const actual = (s) => {
    const r = s.getOwnedResources(),
      rows = [];
    r.characterRoot?.traverse((n) =>
      rows.push([
        n.uuid,
        n.position.toArray(),
        n.quaternion.toArray(),
        n.scale.toArray(),
        n.matrixWorld.toArray(),
      ]),
    );
    return JSON.stringify([s.inspect(), rows]);
  };
  const arms = (s) =>
    ["ArmR", "ForearmR"].map((n) =>
      s
        .getOwnedResources()
        .characterRoot.getObjectByName(n)
        .quaternion.toArray(),
    );
  const bridge = (s) => {
    s.advance(0.17);
    s.triggerShoot();
    s.advance(0.03);
    s.triggerShoot();
  };
  check(
    "13 fresh initial/native shot parity, two owned mixers and exact37/2/2 track split",
    () => {
      const s = make(),
        c = frozen();
      try {
        for (const dt of [0, 0.17]) {
          s.advance(dt);
          c.advance(dt);
        }
        s.triggerShoot();
        c.triggerShoot();
        for (const dt of [0, 0.01, 0.02, 0.2]) {
          s.advance(dt);
          c.advance(dt);
          assert.deepEqual(arms(s), arms(c));
          assert.deepEqual(s.inspect().markers, c.inspect().markers);
        }
        assert.equal(s.inspect().resources.totalMixerCount, 2);
        assert.deepEqual(
          s.getOwnedResources().derivedClips.map((x) => x.tracks.length),
          [37, 2, 2],
        );
      } finally {
        c.dispose();
      }
    },
  );
  check(
    "14 Float64 read-only current sampler agrees with rendered native/carry before captures",
    () => {
      for (const row of a.poses) {
        const v = row.velocity;
        if (v?.lastEstimate) {
          stats.maxSamplerComponentResidual = Math.max(
            stats.maxSamplerComponentResidual,
            v.maxCurrentSamplerComponentResidual,
          );
          assert(v.lastEstimate.currentSamplerComponentResidual < 2e-12);
          assert(v.capturedAngularVelocities.flat().every(Number.isFinite));
        }
      }
      assert(stats.maxSamplerComponentResidual < 2e-12);
    },
  );
  check(
    "15 capture boundaries: equal/tiny/adaptive plus historical left through just-completed bridge",
    () => {
      const s = make();
      bridge(s);
      const before = s.inspect();
      s.triggerShoot();
      assert.deepEqual(
        s.inspect().velocity.capturedAngularVelocities,
        before.velocity.capturedAngularVelocities,
      );
      assert.equal(
        s.inspect().velocity.lastEstimate.effectiveSampleSeconds,
        null,
      );
      const q = arms(s);
      s.advance(Number.MIN_VALUE);
      s.triggerShoot();
      assert.deepEqual(
        s.inspect().velocity.capturedAngularVelocities,
        before.velocity.capturedAngularVelocities,
      );
      assert.deepEqual(arms(s), q);
      s.advance(1e-8);
      s.triggerShoot();
      assert(s.inspect().velocity.lastEstimate.effectiveSampleSeconds > 0);
      assert(
        s.inspect().velocity.lastEstimate.effectiveSampleSeconds <= 5.00001e-9,
      );
      assert(
        s
          .inspect()
          .velocity.capturedAngularVelocities.flat()
          .every(Number.isFinite),
      );
      const fresh = make();
      fresh.triggerShoot();
      fresh.advance(Number.MIN_VALUE);
      fresh.triggerShoot();
      assert.equal(
        fresh.inspect().velocity.lastEstimate.mode,
        "near-start-native-Run-continuation",
      );
      assert(
        fresh
          .inspect()
          .velocity.capturedAngularVelocities.flat()
          .every(Number.isFinite),
      );
    },
  );
  // Extend the existing capture-boundary category; no new profile grid/category.
  {
    const h = cfg.velocitySampleSeconds;
    for (const extra of [0, 1e-8]) {
      const at = (age) => {
        const s = make();
        bridge(s);
        s.advance(age);
        return s;
      };
      const age = cfg.bridgeDurationSeconds + extra,
        center = at(age),
        minus1 = at(age - h),
        minus2 = at(age - 2 * h),
        q0 = arms(center),
        q1 = arms(minus1),
        q2 = arms(minus2);
      assert.equal(center.inspect().carry.active, false);
      const expected = q0.map((q, i) =>
        M.angularOneSided(q, q1[i], q2[i], h, "left"),
      );
      center.triggerShoot();
      const receipt = center.inspect().velocity;
      assert.equal(receipt.lastEstimate.stencilUsesCompletedBridge, true);
      assert.equal(
        receipt.lastEstimate.mode,
        "fixed-left-through-completed-bridge",
      );
      for (let i = 0; i < 2; i++) {
        const error = maxGap(receipt.capturedAngularVelocities[i], expected[i]);
        stats.completedBridgeBoundaryMaxRateResidual = Math.max(
          stats.completedBridgeBoundaryMaxRateResidual,
          error,
        );
        assert(error < 1e-9);
      }
    }
  }
  check("16 zero-delta cache stability through active velocity bridge", () => {
    const s = make();
    bridge(s);
    s.advance(0.035);
    const before = actual(s);
    for (let i = 0; i < 20; i++) s.advance(0);
    assert.equal(actual(s), before);
  });
  check(
    "17 authored pause+active/expiring FX, explicit paused trigger and resume",
    () => {
      const s = make();
      bridge(s);
      s.advance(0.03);
      s.triggerBurst();
      const before = s.inspect(),
        q = arms(s);
      s.advance(0.05, { paused: true });
      assert.deepEqual(arms(s), q);
      assert.deepEqual(s.inspect().carry, before.carry);
      assert.deepEqual(s.inspect().velocity, before.velocity);
      s.triggerShoot();
      assert.deepEqual(arms(s), q);
      assert.equal(
        s.inspect().velocity.timeSemantics,
        "AUTHORED_UNPAUSED_TIME",
      );
      assert(
        s
          .inspect()
          .velocity.capturedAngularVelocities.flat()
          .every(Number.isFinite),
      );
      const held = s.inspect();
      s.advance(0.2, { paused: true });
      assert.equal(s.inspect().characterMixerTime, held.characterMixerTime);
      assert.deepEqual(s.inspect().velocity, held.velocity);
      assert.equal(s.inspect().burst.visible, false);
      s.advance(0.01);
      assert(s.inspect().carry.ageSeconds > 0);
    },
  );
  check(
    "18 bounded recursive reuse, reset stable refs/clocks and clears velocity metadata",
    () => {
      const s = make(),
        r = s.getOwnedResources();
      bridge(s);
      for (let i = 0; i < 8; i++) {
        s.advance(0.01);
        s.triggerShoot();
        const x = s.getOwnedResources();
        for (const k of [
          "characterRoot",
          "characterMixer",
          "effectMount",
          "effectMixer",
        ])
          assert.equal(x[k], r[k]);
        assert.equal(s.inspect().velocity.sourceSamplerCount, 4);
      }
      const before = s.inspect();
      s.reset();
      assert.equal(s.inspect().characterMixerTime, before.characterMixerTime);
      assert.equal(s.inspect().effectMixerTime, before.effectMixerTime);
      assert.equal(s.inspect().velocity.capturedAngularVelocities, null);
      assert.equal(s.inspect().velocity.lastEstimate, null);
      assert.equal(s.inspect().velocity.maxCurrentSamplerComponentResidual, 0);
      assert.equal(s.inspect().carry.triggerCount, 0);
      assert.equal(s.inspect().velocity.sourceSamplerCount, 4);
    },
  );
  check("19 invalid atomicity and pure/copied reads", () => {
    const s = make();
    bridge(s);
    s.advance(0.02);
    for (const args of [
      [-1],
      [NaN],
      [Infinity],
      [0.1, null],
      [0.1, []],
      [0.1, { paused: 1 }],
    ]) {
      const before = actual(s);
      assert.throws(() => s.advance(...args));
      assert.equal(actual(s), before);
    }
    const before = actual(s),
      r = s.getOwnedResources(),
      held = [];
    for (const n of [s.rootGroup, r.characterRoot, r.effectMount])
      for (const k of ["updateMatrixWorld", "updateWorldMatrix"]) {
        held.push([n, k, n[k]]);
        n[k] = () => {
          throw Error("inspection attempted write");
        };
      }
    for (let i = 0; i < 20; i++) s.inspect();
    const x = s.inspect();
    x.velocity.capturedAngularVelocities[0][0] = 999;
    x.velocity.lastEstimate.mode = "mutated";
    x.carry.capturedLocalQuaternions[0][0] = 999;
    assert.equal(actual(s), before);
    held.forEach(([n, k, f]) => (n[k] = f));
  });
  check("20 invalid constructor and ownership faults preserve source", () => {
    for (const bad of [
      { velocitySampleSeconds: 0 },
      { velocitySampleSeconds: Number.MIN_VALUE },
      { velocitySampleSeconds: Infinity },
      { velocityBoundaryEpsilonSeconds: 0 },
      { velocityMethod: "unknown" },
      { velocityTimeSemantics: "walltime" },
    ])
      assert.throws(() => make({ ...cfg, ...bad }));
    assert.throws(() => make(cfg, { cloneSkeleton: () => g.scene }));
    assert.equal(sourceSnapshot(g), a.sourceBefore);
    assert.equal(sourceSnapshot(fit), a.fitBefore);
  });
  check("21 terminal owned caches/detach/no shared disposal", () => {
    const s = make();
    bridge(s);
    const r = s.getOwnedResources();
    let disposed = 0;
    const listeners = [];
    for (const src of [g, fit])
      src.scene.traverse((n) => {
        for (const v of [
          n.geometry,
          ...(Array.isArray(n.material) ? n.material : [n.material]),
        ].filter(Boolean)) {
          const f = () => disposed++;
          v.addEventListener("dispose", f);
          listeners.push([v, f]);
        }
      });
    s.dispose();
    const snap = JSON.stringify(s.inspect());
    assert.equal(JSON.stringify(s.dispose()), snap);
    for (const f of ["advance", "triggerShoot", "triggerBurst", "reset"])
      assert.throws(() => s[f](0));
    assert.equal(s.inspect().velocity.capturedAngularVelocities, null);
    assert.equal(s.inspect().velocity.sourceSamplerCount, 0);
    assert.equal(r.characterMixer._actions.length, 0);
    assert.equal(r.effectMixer._actions.length, 0);
    assert.equal(r.characterMixer._bindings.length, 0);
    assert.equal(r.effectMixer._bindings.length, 0);
    assert.equal(r.characterRoot.parent, null);
    assert.equal(r.effectMount.parent, null);
    assert.equal(disposed, 0);
    listeners.forEach(([v, f]) => v.removeEventListener("dispose", f));
  });
  all.forEach((s) => s.dispose());
  assert.equal(sourceSnapshot(g), a.sourceBefore);
  assert.equal(sourceSnapshot(fit), a.fitBefore);
  return { groups, stats };
}

async function pairedAim(repo, study, control, candidate) {
  const cfg = JSON.parse(readFileSync(pinned(repo, study.pins.recipe71))),
    preview = JSON.parse(
      readFileSync(
        pinned(repo, {
          relative: cfg.previewEventsRelative,
          sha256: cfg.previewEventsSha256,
        }),
      ),
    ),
    { T, g, fit, clone } = candidate,
    scenarios = candidate.cfg.scenarios,
    duration = candidate.result.sourceDurationsSeconds.Shoot,
    fxDuration = candidate.result.sourceDurationsSeconds.burst,
    f66 = (
      await import(
        pathToFileURL(
          pinned(repo, {
            relative: cfg.oracle66Relative,
            sha256: cfg.oracle66Sha256,
          }),
        )
      )
    ).createSingleRigOverlaySession,
    { measureSingleRigAimReference } = await import(
      pathToFileURL(pinned(repo, study.pins.observer71))
    ),
    rows = [],
    ledger = [],
    summaries = [],
    stats = {
      maxNativeOracleMatrixResidual: 0,
      maxOutsideBridgeAngleRad: 0,
      maxOutsideBridgeTipM: 0,
      maxDirectionNormResidual: 0,
      maxEffectAxisResidual: 0,
    };
  const gap = maxGap;
  const milestones = [
    ["aim-start", preview.aimWindow[0]],
    ["fire", preview.fireTime],
    ["aim-end", preview.aimWindow[1]],
    ["flash-start", preview.flashWindow[0]],
    ["flash-end", preview.flashWindow[1]],
    ["nominal-preview-end", preview.duration],
    ["actual-clip-end", duration],
  ];
  for (const [variant, modelCfg] of [
    ["control70", control.old],
    ["short74", candidate.old],
  ]) {
    const factory = candidate.create;
    for (const profile of [
      ...scenarios,
      { id: cfg.manualFixture.id, manual: true },
    ]) {
      const commands = profile.manual
        ? cfg.manualFixture.commands
        : profile.shootTimesSeconds.map((time) => ({ time, type: "shoot" }));
      const end = profile.manual
        ? cfg.manualFixture.endWallSeconds
        : profile.shootTimesSeconds.at(-1) +
          duration +
          cfg.tailAfterActualClipSeconds;
      const times = new Set([0, end]),
        uniformTimes = new Set();
      for (let i = 0; i * cfg.denseStepSeconds <= end; i++) {
        times.add(i * cfg.denseStepSeconds);
        uniformTimes.add(i * cfg.denseStepSeconds);
      }
      const cues = [];
      if (!profile.manual)
        profile.shootTimesSeconds.forEach((time, index) => {
          const next = profile.shootTimesSeconds[index + 1] ?? Infinity;
          for (const [name, age] of milestones) {
            const at = time + age,
              delta = at - next,
              tie = Math.abs(delta) <= cfg.timeTieToleranceSeconds;
            const status = tie
              ? "TIE_NOT_DISPATCHED"
              : at < next
                ? "REACHABLE_ANNOTATION_ONLY"
                : "SUPERSEDED_BEFORE_CUE";
            const item = {
              variant,
              scenario: profile.id,
              event_index: index,
              cue: name,
              source_age_s: age,
              scheduled_time_s: at,
              next_trigger_s: Number.isFinite(next) ? next : null,
              delta_to_next_s: Number.isFinite(next) ? delta : null,
              status,
              tie_kind: tie
                ? at === next
                  ? "EXACT_DOUBLE"
                  : "NEAR_EQUAL_DOUBLE"
                : "",
              dispatched: false,
            };
            ledger.push(item);
            cues.push(item);
            for (const t of [
              at - cfg.boundaryOffsetSeconds,
              at,
              at + cfg.boundaryOffsetSeconds,
            ])
              if (t >= 0 && t <= end) times.add(t);
          }
          for (const bridgeDuration of [0.08, 0.12]) {
            const bridgeEnd = time + bridgeDuration;
            for (const t of [
              bridgeEnd - cfg.boundaryOffsetSeconds,
              bridgeEnd,
              bridgeEnd + cfg.boundaryOffsetSeconds,
            ])
              if (t >= 0 && t <= end) times.add(t);
          }
        });
      for (const c of commands)
        for (const t of [
          c.time - cfg.boundaryOffsetSeconds,
          c.time,
          c.time + cfg.boundaryOffsetSeconds,
        ])
          if (t >= 0 && t <= end) times.add(t);
      const s = factory(T, g, fit, modelCfg, { cloneSkeleton: clone }),
        native = f66(T, g, fit, modelCfg, { cloneSkeleton: clone });
      let cursor = 0,
        next = 0,
        paused = false,
        epoch = 0,
        sampleIndex = 0;
      const profileRows = [];
      function record(time, kind, eventIndex = null) {
        const receipt = s.inspect(),
          m = measureSingleRigAimReference(T, s, cfg.guideLengthM),
          r = s.getOwnedResources();
        if (m) {
          const w = native
            .getOwnedResources()
            .characterRoot.getObjectByName("Muzzle")
            .matrixWorld.toArray();
          const residual = gap(m.nativeWorldMatrix, w);
          stats.maxNativeOracleMatrixResidual = Math.max(
            stats.maxNativeOracleMatrixResidual,
            residual,
          );
          assert(residual < 1e-10);
          for (const v of [m.actualForward, m.nativeForward])
            stats.maxDirectionNormResidual = Math.max(
              stats.maxDirectionNormResidual,
              Math.abs(Math.hypot(...v) - 1),
            );
          if (!receipt.carry.active) {
            stats.maxOutsideBridgeAngleRad = Math.max(
              stats.maxOutsideBridgeAngleRad,
              m.angleRadians,
            );
            stats.maxOutsideBridgeTipM = Math.max(
              stats.maxOutsideBridgeTipM,
              m.tipSeparationM,
            );
            assert(m.angleRadians < 1e-10 && m.tipSeparationM < 1e-10);
          }
          stats.maxEffectAxisResidual = Math.max(
            stats.maxEffectAxisResidual,
            Math.abs(receipt.effect.axisDot - 1),
          );
          assert.equal(m.referenceMixerCount, 0);
          assert.equal(receipt.resources.totalMixerCount, 2);
        }
        const age = receipt.shot.ageSeconds,
          active = receipt.shot.active;
        const row = {
          variant,
          scenario: profile.id,
          profile_type: profile.manual
            ? "manual-wall-paused"
            : "unpaused-shoot-stream",
          sample_id: sampleIndex++,
          sample_kind: kind,
          uniform_grid_sample: kind === "sample" && uniformTimes.has(time),
          event_index: eventIndex,
          time_s: time,
          epoch,
          paused,
          state: receipt.state,
          character_clock_s: receipt.characterMixerTime,
          fx_clock_s: receipt.effectMixerTime,
          shot_age_s: age,
          shot_weight: receipt.shot.weight,
          shot_active: active,
          shot_count: receipt.shot.triggerCount,
          carry_active: receipt.carry.active,
          carry_age_s: receipt.carry.ageSeconds,
          carry_weight: receipt.carry.weight,
          actual_fx_visible: receipt.burst.visible,
          actual_fx_time_s: receipt.burst.timeSeconds,
          actual_fx_count: receipt.burst.triggerCount,
          source_aim_window_annotation:
            active && age >= preview.aimWindow[0] && age < preview.aimWindow[1],
          source_aim_to_fire_annotation:
            active && age >= preview.aimWindow[0] && age < preview.fireTime,
          source_flash_age_annotation:
            active &&
            age >= preview.flashWindow[0] &&
            age < preview.flashWindow[1],
          source_fire_age_delta_s: active ? age - preview.fireTime : null,
          exact_scheduled_cues: cues.filter((c) => c.scheduled_time_s === time),
          guide_length_m: cfg.guideLengthM,
          angle_rad: m?.angleRadians ?? null,
          socket_gap_m: m?.socketSeparationM ?? null,
          tip_gap_m: m?.tipSeparationM ?? null,
          actual_world_matrix: m?.actualWorldMatrix ?? null,
          native_world_matrix: m?.nativeWorldMatrix ?? null,
          actual_position_m: m?.actualMuzzleM ?? null,
          native_position_m: m?.nativeMuzzleM ?? null,
          actual_forward: m?.actualForward ?? null,
          native_forward: m?.nativeForward ?? null,
          actual_tip_m: m?.actualTipM ?? null,
          native_tip_m: m?.nativeTipM ?? null,
          actual_arm_quaternions: r.characterRoot
            ? ["ArmR", "ForearmR"].map((n) =>
                r.characterRoot.getObjectByName(n).quaternion.toArray(),
              )
            : null,
          native_arm_quaternions: receipt.carry.nativeLocalQuaternions,
          effect_axis_dot: receipt.effect?.axisDot ?? null,
          effect_forward_offset_m: receipt.effect?.forwardOffsetM ?? null,
          effect_lateral_offset_m: receipt.effect?.lateralOffsetM ?? null,
          effect_world_matrix: receipt.effect?.mountWorldMatrix ?? null,
          protected_markers_m: receipt.markers,
          helper_mixers: receipt.resources.totalMixerCount,
          character_action_count: receipt.resources.characterActionCount,
          effect_action_count: r.effectMixer?._actions.length ?? 0,
          reference_mixers: 0,
          velocity_metadata: receipt.velocity ?? null,
        };
        rows.push(row);
        profileRows.push(row);
      }
      function tick(dt) {
        if (s.inspect().state !== "disposed") {
          s.advance(dt, { paused });
          native.advance(dt, { paused });
        }
      }
      for (const t of [...times].sort((a, b) => a - b)) {
        while (next < commands.length && commands[next].time <= t) {
          const i = next++,
            c = commands[i];
          tick(c.time - cursor);
          cursor = c.time;
          record(cursor, "command-before", i);
          if (c.type === "shoot") {
            s.triggerShoot();
            native.triggerShoot();
          }
          if (c.type === "burst") {
            s.triggerBurst();
            native.triggerBurst();
          }
          if (c.type === "pause") paused = true;
          if (c.type === "resume") paused = false;
          if (c.type === "reset") {
            s.reset();
            native.reset();
            paused = false;
            epoch++;
          }
          if (c.type === "dispose") {
            s.dispose();
            native.dispose();
          }
          record(cursor, "command-after", i);
        }
        tick(t - cursor);
        cursor = t;
        record(t, "sample");
      }
      const valid = profileRows.filter((x) => x.angle_rad !== null),
        profileMaximum = (key) => {
          const x = valid.reduce((a, b) => (b[key] > a[key] ? b : a));
          return {
            value: x[key],
            time_s: x.time_s,
            sample_id: x.sample_id,
            sample_kind: x.sample_kind,
            carry_active: x.carry_active,
            shot_age_s: x.shot_age_s,
            actual_fx_visible: x.actual_fx_visible,
          };
        };
      const subset = (fn) => {
        const x = valid.filter(fn);
        return {
          rows: x.length,
          maxAngleRad: Math.max(0, ...x.map((r) => r.angle_rad)),
          maxTipM: Math.max(0, ...x.map((r) => r.tip_gap_m)),
          maxAngleWitness: maximum(x, "angle_rad"),
          maxTipWitness: maximum(x, "tip_gap_m"),
        };
      };
      summaries.push({
        variant,
        scenario: profile.id,
        profileType: profile.manual
          ? "manual-wall-paused"
          : "unpaused-shoot-stream",
        rows: profileRows.length,
        maxAngle: profileMaximum("angle_rad"),
        maxSocket: profileMaximum("socket_gap_m"),
        maxTip: profileMaximum("tip_gap_m"),
        sourceAimToFire: subset((r) => r.source_aim_to_fire_annotation),
        sourceFlashAgeWindow: subset((r) => r.source_flash_age_annotation),
        actualManualFx: subset((r) => r.actual_fx_visible),
        outsideBridge: subset((r) => !r.carry_active),
      });
      s.dispose();
      native.dispose();
      assert.equal(s.inspect().resources.totalMixerCount, 0);
    }
  }
  return { rows, ledger, summaries, stats, preview, cfg };
}

const maximum = (rows, key) => {
  const finite = rows.filter((r) => Number.isFinite(r[key]));
  if (!finite.length) return null;
  const x = finite.reduce((a, b) => (b[key] > a[key] ? b : a));
  return {
    value: x[key],
    recordId: x.row_id ?? x.rate_id ?? x.sample_id,
    scenario: x.scenario,
    seam: x.seam ?? null,
    timeSeconds: x.time_s ?? x.seam_time_s,
    kind:
      x.sample_kind ?? x.seam_kind ?? x.kind ?? "uniform-grid-finite-interval",
    hSeconds: x.h_s ?? null,
    deltaSeconds: x.delta_t_s ?? null,
  };
};
function denseRates(aim, contexts) {
  const rates = [];
  for (const variant of ["control70", "short74"])
    for (const sc of contexts.control70.cfg.scenarios) {
      const rows = aim.rows.filter(
        (r) =>
          r.variant === variant &&
          r.scenario === sc.id &&
          r.profile_type === "unpaused-shoot-stream" &&
          r.uniform_grid_sample &&
          r.state !== "disposed",
      );
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i - 1],
          b = rows[i],
          dt = b.time_s - a.time_s;
        // Never rank tiny/near-equal or command rows. This supplementary population uses only consecutive fixed-grid samples.
        assert(dt > 0 && Math.abs(dt - 1 / 240) < 1e-12);
        if (a.epoch !== b.epoch || a.paused || b.paused) continue;
        const x = {
          variant,
          scenario: sc.id,
          population: "unpaused-fixed-grid",
          rate_id: sc.id + ":" + a.sample_id + "->" + b.sample_id,
          time_s: b.time_s,
          from_time_s: a.time_s,
          delta_t_s: dt,
          from_sample_id: a.sample_id,
          to_sample_id: b.sample_id,
          command_crossings: sc.shootTimesSeconds.filter(
            (t) => t > a.time_s && t <= b.time_s,
          ),
          socket_rate_m_s:
            M.magnitude(
              M.difference(b.actual_position_m, a.actual_position_m),
            ) / dt,
          native_socket_rate_m_s:
            M.magnitude(
              M.difference(b.native_position_m, a.native_position_m),
            ) / dt,
        };
        for (let j = 0; j < 2; j++)
          x[["ArmR", "ForearmR"][j] + "_configuration_rate_rad_s"] =
            M.magnitude(
              M.spatialRotationVector(
                b.actual_arm_quaternions[j],
                a.actual_arm_quaternions[j],
              ),
            ) / dt;
        rates.push(x);
      }
    }
  return rates;
}
export async function run(repoArg, outArg) {
  const repo = realpathSync(resolve(repoArg)),
    out = outputGuard(repo, outArg),
    studyBytes = readFileSync(studyPath);
  assert.equal(sha(studyBytes), STUDY_SHA, "Changed local study recipe");
  const study = JSON.parse(studyBytes),
    paths = {};
  for (const [k, p] of Object.entries(study.pins)) paths[k] = pinned(repo, p);
  assert.equal(sha(readFileSync(recipePath)), study.candidateSha256);
  const canonical = JSON.parse(readFileSync(paths.canonical70)),
    candidateConfig = JSON.parse(readFileSync(recipePath));
  assert.deepEqual(
    candidateConfig,
    { ...canonical, bridgeDurationSeconds: 0.08 },
    "Only candidate bridge duration may change",
  );
  const control = await runVariant(repo, "control70", study),
    candidate = await runVariant(repo, "short74", study),
    contexts = { control70: control, short74: candidate };
  assert.equal(control.result.counts.triggerReceipts, 23);
  assert.equal(candidate.result.counts.triggerReceipts, 23);
  assert.equal(control.result.counts.seams, 19);
  assert.equal(candidate.result.counts.seams, 19);
  const invariants = {
    control70: invariantChecks(control, candidate),
    short74: invariantChecks(candidate, control),
  };
  const aim = await pairedAim(repo, study, control, candidate),
    rates = denseRates(aim, contexts);
  const trajectories = [],
    byPair = new Map();
  for (const row of aim.rows) {
    const key = row.scenario + ":" + row.sample_id;
    if (row.variant === "control70") byPair.set(key, row);
    else {
      const a = byPair.get(key);
      assert(a);
      assert.equal(a.time_s, row.time_s);
      assert.equal(a.sample_kind, row.sample_kind);
      assert.equal(a.character_clock_s, row.character_clock_s);
      assert.equal(a.fx_clock_s, row.fx_clock_s);
      if (row.angle_rad === null) {
        assert.equal(a.angle_rad, null);
        continue;
      }
      const x = {
        scenario: row.scenario,
        population: row.profile_type,
        sample_id: row.sample_id,
        sample_kind: row.sample_kind,
        time_s: row.time_s,
        epoch: row.epoch,
        paused: row.paused,
        control_carry_active: a.carry_active,
        short_carry_active: row.carry_active,
        Muzzle_deviation_m: M.magnitude(
          M.difference(row.actual_position_m, a.actual_position_m),
        ),
        angle_delta_rad: row.angle_rad - a.angle_rad,
        socket_gap_delta_m: row.socket_gap_m - a.socket_gap_m,
        tip_gap_delta_m: row.tip_gap_m - a.tip_gap_m,
      };
      for (const n of ["Pelvis", "FootL", "FootR"]) {
        x[n + "_deviation_m"] = M.magnitude(
          M.difference(row.protected_markers_m[n], a.protected_markers_m[n]),
        );
        assert(x[n + "_deviation_m"] < 1e-10);
      }
      for (let j = 0; j < 2; j++)
        x[["ArmR", "ForearmR"][j] + "_deviation_rad"] = M.magnitude(
          M.spatialRotationVector(
            row.actual_arm_quaternions[j],
            a.actual_arm_quaternions[j],
          ),
        );
      trajectories.push(x);
    }
  }
  const metrics = Object.entries(contexts).flatMap(([variant, c]) =>
    c.metrics.map((m) => ({ variant, ...m })),
  );
  const comparisons = [];
  for (const sc of candidate.cfg.scenarios) {
    const scopes = ["unpaused-shoot-stream"];
    for (const population of scopes) {
      const subset = (variant) =>
          aim.rows.filter(
            (r) =>
              r.variant === variant &&
              r.scenario === sc.id &&
              r.profile_type === population &&
              r.angle_rad !== null,
          ),
        rs = (variant) =>
          rates.filter((r) => r.variant === variant && r.scenario === sc.id),
        side = (variant) => ({
          denseRows: subset(variant).length,
          maxAngleRad: maximum(subset(variant), "angle_rad"),
          maxSocketGapM: maximum(subset(variant), "socket_gap_m"),
          maxTipGapM: maximum(subset(variant), "tip_gap_m"),
          rateIntervals: rs(variant).length,
          maxSocketRateMPerS: maximum(rs(variant), "socket_rate_m_s"),
          maxArmRConfigurationRateRadPerS: maximum(
            rs(variant),
            "ArmR_configuration_rate_rad_s",
          ),
          maxForearmRConfigurationRateRadPerS: maximum(
            rs(variant),
            "ForearmR_configuration_rate_rad_s",
          ),
        });
      const a = side("control70"),
        b = side("short74");
      comparisons.push({
        scenario: sc.id,
        population,
        control70: a,
        short74: b,
        deltaShortMinusControl: {
          maxAngleRad: b.maxAngleRad.value - a.maxAngleRad.value,
          maxSocketGapM: b.maxSocketGapM.value - a.maxSocketGapM.value,
          maxTipGapM: b.maxTipGapM.value - a.maxTipGapM.value,
          maxSocketRateMPerS:
            b.maxSocketRateMPerS.value - a.maxSocketRateMPerS.value,
          maxArmRConfigurationRateRadPerS:
            b.maxArmRConfigurationRateRadPerS.value -
            a.maxArmRConfigurationRateRadPerS.value,
          maxForearmRConfigurationRateRadPerS:
            b.maxForearmRConfigurationRateRadPerS.value -
            a.maxForearmRConfigurationRateRadPerS.value,
        },
        maxTrajectoryDifferenceM: maximum(
          trajectories.filter((r) => r.scenario === sc.id),
          "Muzzle_deviation_m",
        ),
      });
    }
  }
  const branchPairs = [];
  for (const m of candidate.metrics) {
    const c = control.metrics.find(
      (x) =>
        x.seam === m.seam &&
        x.h_s === m.h_s &&
        x.kind === m.kind &&
        x.name === m.name,
    );
    assert(c);
    branchPairs.push({
      seam: m.seam,
      scenario: m.scenario,
      seam_kind: m.seam_kind,
      control_time_s: c.seam_time_s,
      short_time_s: m.seam_time_s,
      h_s: m.h_s,
      holdout: m.h_s === study.holdoutStepSeconds,
      kind: m.kind,
      name: m.name,
      unit: m.velocity_unit,
      control_gap: c.velocity_gap,
      short_gap: m.velocity_gap,
      delta_gap: m.velocity_gap - c.velocity_gap,
      control_native_run_gap: c.native_run_velocity_gap,
      short_native_run_gap: m.native_run_velocity_gap,
    });
  }
  const aimChecks = [];
  const checked = (name, fn) => {
    fn();
    aimChecks.push({ name, status: "SELF_CHECKED" });
  };
  checked("01 paired grids/time/kind and mixer clocks match exactly", () =>
    assert.equal(
      trajectories.length,
      aim.rows.filter((r) => r.variant === "short74" && r.angle_rad !== null)
        .length,
    ),
  );
  checked(
    "02 native copied cache comparator66, normalized directions and outside-bridge agreement",
    () => {
      assert(aim.stats.maxNativeOracleMatrixResidual < 1e-10);
      assert(aim.stats.maxDirectionNormResidual < 1e-12);
      assert(aim.stats.maxOutsideBridgeTipM < 1e-10);
    },
  );
  checked(
    "03 cue ledger retains exact/near double ties and superseded annotations without dispatch",
    () => {
      assert.equal(aim.ledger.length, 322);
      assert(aim.ledger.every((r) => r.dispatched === false));
      assert(aim.ledger.some((r) => r.tie_kind === "NEAR_EQUAL_DOUBLE"));
      assert(aim.ledger.some((r) => r.status === "SUPERSEDED_BEFORE_CUE"));
    },
  );
  checked("04 unpaused source AGE windows do not dispatch actual FX", () =>
    assert(
      aim.rows
        .filter((r) => r.profile_type === "unpaused-shoot-stream")
        .every((r) => !r.actual_fx_visible),
    ),
  );
  checked("05 explicit manual FX/pause/reset/dispose remains separate", () => {
    const x = aim.rows.filter((r) => r.profile_type === "manual-wall-paused");
    assert(x.some((r) => r.paused && r.actual_fx_visible && r.carry_active));
    assert(
      x.some((r) => r.actual_fx_visible && !r.source_flash_age_annotation),
    );
    assert(x.some((r) => r.epoch === 1));
    assert(x.some((r) => r.state === "disposed" && r.angle_rad === null));
  });
  checked(
    "06 equal-time commands retain separate ordered before/after receipts",
    () => {
      for (const variant of study.variantOrder) {
        const x = aim.rows.filter(
          (r) =>
            r.variant === variant &&
            r.scenario === "equal-time" &&
            r.time_s === 0.55 &&
            r.sample_kind === "command-after",
        );
        assert.equal(x.length, 2);
        assert.equal(x[1].shot_count, x[0].shot_count + 1);
      }
    },
  );
  checked(
    "07 helper ownership live count is one character plus one FX mixer",
    () =>
      assert(
        aim.rows
          .filter((r) => r.state !== "disposed")
          .every((r) => r.helper_mixers === 2 && r.reference_mixers === 0),
      ),
  );
  checked(
    "08 finite fixed-grid intervals exclude command/near-double rows and preserve actual deltaT",
    () =>
      assert(
        rates.every(
          (r) => r.delta_t_s > 0 && Math.abs(r.delta_t_s - 1 / 240) < 1e-12,
        ),
      ),
  );
  const rawRows = [];
  const add = (record_type, variant, population, records, id) =>
    records.forEach((payload, i) => {
      const rid =
        payload.row_id ??
        payload.rate_id ??
        (record_type === "cue"
          ? payload.scenario + ":" + payload.event_index + ":" + payload.cue
          : record_type === "branch-pair"
            ? payload.seam +
              "@" +
              payload.h_s +
              ":" +
              payload.kind +
              ":" +
              payload.name
            : payload.scenario + ":" + (payload[id] ?? i));
      rawRows.push({
        record_type,
        variant,
        population,
        record_id: String(rid),
        payload_json: payload,
      });
    });
  for (const [variant, c] of Object.entries(contexts)) {
    add("pose", variant, "unpaused-branch", c.poses, "row_id");
    add("metric", variant, "unpaused-branch", c.metrics, "row_id");
  }
  add("branch-pair", "paired", "unpaused-branch", branchPairs, "row_id");
  for (const pop of ["unpaused-shoot-stream", "manual-wall-paused"]) {
    for (const variant of study.variantOrder)
      add(
        "trace",
        variant,
        pop,
        aim.rows.filter((r) => r.variant === variant && r.profile_type === pop),
        "sample_id",
      );
    add(
      "trajectory",
      "paired",
      pop,
      trajectories.filter((r) => r.population === pop),
      "sample_id",
    );
  }
  for (const variant of study.variantOrder) {
    add(
      "cue",
      variant,
      "source-age-annotation",
      aim.ledger.filter((r) => r.variant === variant),
      "event_index",
    );
    add(
      "rate",
      variant,
      "unpaused-fixed-grid",
      rates.filter((r) => r.variant === variant),
      "rate_id",
    );
  }
  assert.equal(
    new Set(
      rawRows.map((r) =>
        [r.record_type, r.variant, r.population, r.record_id].join("|"),
      ),
    ).size,
    rawRows.length,
    "Unique envelope composite IDs",
  );
  const text = csv(rawRows),
    packed = gzipSync(text, { level: 9, mtime: 0 });
  for (const [k, p] of Object.entries(paths))
    assert.equal(sha(readFileSync(p)), study.pins[k].sha256);
  for (const c of Object.values(contexts)) {
    assert.equal(sourceSnapshot(c.g), c.sourceBefore);
    assert.equal(sourceSnapshot(c.fit), c.fitBefore);
  }
  const report = {
    status: "SELF_CHECKED_DRAFT_INDEPENDENT_REVIEW_NOT_VERIFIED",
    independentReview: "NOT_VERIFIED",
    helperOwnership: {
      characterRigs: 1,
      characterMixers: 1,
      effectMixers: 1,
      totalMixers: 2,
      characterActions: 3,
      effectActions: 1,
      observerMixers: 0,
    },
    observerBasis:
      "Immutable71 native cache FK; shared66 comparator residual is not independent rawGLB exactness. Frozen73 found tinyweight rawGLB native matrix discrepancy up to8.667e-8; retained as limitation.",
    sourceClock:
      "Global characterMixerTime plus local shot/carry ages, not absolute source-wall time; reset retains global mixer clocks.",
    baseCommit: study.baseCommit,
    provenance: study.provenance,
    studyRecipeSha256: sha(studyBytes),
    candidateConfigSha256: sha(readFileSync(recipePath)),
    cliSha256: sha(readFileSync(fileURLToPath(import.meta.url))),
    inputPins: study.pins,
    loadedSourceHashes: candidate.result.inputHashes,
    experiment: study.bridgeDurationSeconds,
    fixedRateEstimatorSeconds: canonical.velocitySampleSeconds,
    counts: {
      unpausedProfiles: 10,
      variants: 2,
      triggerReceiptsPerVariant: 23,
      seamsPerVariant: 19,
      primaryStencilsPerVariant: 76,
      holdoutStencilsPerVariant: 4,
      poseRows: control.poses.length + candidate.poses.length,
      metricRows: metrics.length,
      traceRows: aim.rows.length,
      liveTraceRows: aim.rows.filter((r) => r.angle_rad !== null).length,
      cueRows: aim.ledger.length,
      trajectoryRows: trajectories.length,
      rateIntervals: rates.length,
      combinedRawRows: rawRows.length,
    },
    sourceDurationsSeconds: candidate.result.sourceDurationsSeconds,
    sourceKeysAssetSeconds: candidate.result.sourceKeysAssetSeconds,
    branch: {
      control70: control.result,
      short74: candidate.result,
      paired: branchPairs,
    },
    lifecycleSelfChecks: invariants,
    aim: {
      selfChecks: aimChecks,
      stats: aim.stats,
      summaries: aim.summaries,
      sourcePreview: aim.preview,
      manualFixture: aim.cfg.manualFixture,
    },
    pairedUnpaused: comparisons,
    manualPopulationSeparate: true,
    grid: study.fairGrid,
    ratePopulation:
      "Supplementary consecutive uniform1/240 sample pairs only, unpaused ten profiles; positive actual deltaT; commands crossing interval explicitly retained. Excludes all command rows, zero-time and near-equal supplemental doubles. Primary velocity diagnostic is one-sided4h+selectedholdout.",
    raw: {
      file: names[1],
      rows: rawRows.length,
      sha256: sha(packed),
      uncompressedSha256: sha(text),
      schema: [
        "record_type",
        "variant",
        "population",
        "record_id",
        "payload_json",
      ],
    },
    limits: study.limits,
  };
  outputGuard(repo, out);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, names[0]), JSON.stringify(report, null, 2) + "\n");
  writeFileSync(join(out, names[1]), packed);
  return report;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [repo, out] = process.argv.slice(2);
  assert(
    repo && out,
    "Usage: node run-short-bridge-study.mjs REPO EXTERNAL_OUTPUT",
  );
  const r = await run(repo, out);
  console.log(
    JSON.stringify(
      {
        status: r.status,
        counts: r.counts,
        paired: r.pairedUnpaused.map((x) => ({
          scenario: x.scenario,
          delta: x.deltaShortMinusControl,
        })),
      },
      null,
      2,
    ),
  );
}
