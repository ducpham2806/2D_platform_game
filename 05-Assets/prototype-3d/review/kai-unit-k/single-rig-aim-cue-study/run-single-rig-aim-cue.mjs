/** ST71 parent serial fallback. All checks here are same-author, not independent review. */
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
let aimReferenceMetrics, measureSingleRigAimReference;
export const sha = (b) => createHash("sha256").update(b).digest("hex");
const here = dirname(fileURLToPath(import.meta.url));
const EXPECTED_RECIPE =
    "393951cf9992d140e9e4741f5858947d7ded149ee97212da94c8b4929f6c6a61",
  EXPECTED_OBSERVER =
    "e98b27dadef735ba882b377ed761a529e665c3d33e49b1bf4ed4d0cba3665fbc";
const outputNames = [
  "aim-cue-audit.json",
  "aim-cue-trace.csv.gz",
  "aim-cue-ledger.csv",
];
export function outputGuard(repo, arg) {
  const out = resolve(arg);
  assert(
    out !== parse(out).root &&
      out !== repo &&
      !out.startsWith(repo + "/") &&
      !repo.startsWith(out + "/"),
    "Separate external output required",
  );
  let walk = parse(out).root;
  for (const part of out.slice(walk.length).split("/").filter(Boolean)) {
    walk = join(walk, part);
    let s;
    try {
      s = lstatSync(walk);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (s)
      assert(
        s.isDirectory() && !s.isSymbolicLink(),
        "No symlink output ancestry",
      );
  }
  for (const name of outputNames) {
    let s;
    try {
      s = lstatSync(join(out, name));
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
const gap = (a, b) => Math.max(0, ...a.map((v, i) => Math.abs(v - b[i])));
const near = (a, b, e = 1e-10) => assert(Math.abs(a - b) <= e, `${a} != ${b}`);
const quote = (v) => {
  const s =
    v === null || v === undefined
      ? ""
      : typeof v === "object"
        ? JSON.stringify(v)
        : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
};
const csv = (rows) => {
  assert(rows.length);
  const keys = Object.keys(rows[0]);
  return (
    keys.join(",") +
    "\n" +
    rows.map((r) => keys.map((k) => quote(r[k])).join(",")).join("\n") +
    "\n"
  );
};

export async function run(repoArg, outArg) {
  const repo = realpathSync(resolve(repoArg)),
    out = outputGuard(repo, outArg),
    cfgPath = join(here, "single-rig-aim-cue-scenarios.json");
  assert.equal(
    sha(readFileSync(cfgPath)),
    EXPECTED_RECIPE,
    "Changed local recipe",
  );
  assert.equal(
    sha(readFileSync(join(here, "single-rig-aim-reference.mjs"))),
    EXPECTED_OBSERVER,
    "Changed observer",
  );
  ({ aimReferenceMetrics, measureSingleRigAimReference } = await import(
    pathToFileURL(join(here, "single-rig-aim-reference.mjs"))
  ));
  const cfg = JSON.parse(readFileSync(cfgPath)),
    inputHashes = {},
    paths = {};
  for (const key of [
    "diagnostic69Recipe",
    "helper67",
    "helper70",
    "recipe70",
    "oracle66",
    "previewEvents",
  ]) {
    paths[key] = join(repo, cfg[key + "Relative"]);
    inputHashes[key] = sha(readFileSync(paths[key]));
    assert.equal(inputHashes[key], cfg[key + "Sha256"], key);
  }
  const modelCfg = JSON.parse(readFileSync(paths.recipe70)),
    scenarios = JSON.parse(readFileSync(paths.diagnostic69Recipe)).scenarios,
    preview = JSON.parse(readFileSync(paths.previewEvents));
  for (const [key, rel, pin] of [
    ["model", modelCfg.sourceRelative, modelCfg.sourceSha256],
    ["fit", modelCfg.vfxRelative, modelCfg.vfxSha256],
    ["weight", modelCfg.weightHelperRelative, modelCfg.weightHelperSha256],
    [
      "runtimeCue",
      cfg.runtimeCueReference.relative,
      cfg.runtimeCueReference.sha256,
    ],
  ]) {
    paths[key] = join(repo, rel);
    inputHashes[key] = sha(readFileSync(paths[key]));
    assert.equal(inputHashes[key], pin, key);
  }
  const runtimeText = readFileSync(paths.runtimeCue, "utf8");
  assert(
    runtimeText.includes(`this.flashTime = ${cfg.runtimeCueReference.seconds}`),
  );
  paths.three = join(repo, "game/node_modules/three/build/three.module.js");
  paths.loader = join(
    repo,
    "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js",
  );
  paths.skeleton = join(
    repo,
    "game/node_modules/three/examples/jsm/utils/SkeletonUtils.js",
  );
  for (const key of ["three", "loader", "skeleton"])
    inputHashes[key] = sha(readFileSync(paths[key]));
  const T = await import(pathToFileURL(paths.three));
  assert.equal(T.REVISION, "170");
  const { GLTFLoader } = await import(pathToFileURL(paths.loader)),
    { clone } = await import(pathToFileURL(paths.skeleton));
  globalThis.ProgressEvent ??= class {
    constructor(type, p) {
      this.type = type;
      Object.assign(this, p);
    }
  };
  const load = (p) => {
    const b = readFileSync(p);
    return new GLTFLoader().parseAsync(
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
      "",
    );
  };
  const [g, fit] = await Promise.all([load(paths.model), load(paths.fit)]);
  const f67 = (await import(pathToFileURL(paths.helper67)))
    .createSingleRigPoseCarrySession;
  const f70 = (await import(pathToFileURL(paths.helper70)))
    .createSingleRigVelocityCarrySession;
  const f66 = (await import(pathToFileURL(paths.oracle66)))
    .createSingleRigOverlaySession;
  const duration = g.animations.find((c) => c.name === "Shoot").duration,
    fxDuration = fit.animations.find((c) => c.name === "MuzzleBurst").duration;
  const sourceSnapshot = () => {
    const nodes = [];
    for (const asset of [g, fit]) {
      asset.scene.traverse((n) => {
        nodes.push([
          n.uuid,
          n.parent?.uuid,
          n.position.toArray(),
          n.quaternion.toArray(),
          n.scale.toArray(),
          n.matrix.toArray(),
          n.matrixWorld.toArray(),
          n.geometry?.uuid,
        ]);
        if (n.geometry)
          for (const [k, v] of Object.entries(n.geometry.attributes)) {
            const a = v.array ?? v.data?.array;
            nodes.push([
              n.name,
              k,
              sha(Buffer.from(a.buffer, a.byteOffset, a.byteLength)),
            ]);
          }
      });
      for (const clip of asset.animations)
        for (const t of clip.tracks)
          nodes.push([
            t.name,
            sha(Buffer.from(t.times.buffer)),
            sha(Buffer.from(t.values.buffer)),
          ]);
    }
    return JSON.stringify(nodes);
  };
  const sourceBefore = sourceSnapshot(),
    groups = [],
    rows = [],
    ledger = [],
    summaries = [];
  const stats = {
    maxNativeOracleMatrixResidual: 0,
    maxOutsideBridgeAngleRad: 0,
    maxOutsideBridgeTipM: 0,
    maxDirectionNormResidual: 0,
    maxEffectAxisResidual: 0,
  };
  const check = (name, fn) => {
    fn();
    groups.push({ name, status: "PASS" });
  };
  check(
    "01 pure affine/parallel/antiparallel/orthogonal/translation/nonunit-scale/invalid/immutability fixtures",
    () => {
      const id = new T.Matrix4(),
        rot = new T.Matrix4().makeRotationZ(Math.PI),
        ortho = new T.Matrix4().makeRotationZ(Math.PI / 2);
      near(aimReferenceMetrics(id, id, 2).angleRadians, 0);
      near(aimReferenceMetrics(id, rot, 2).angleRadians, Math.PI);
      near(aimReferenceMetrics(id, ortho, 2).angleRadians, Math.PI / 2);
      const scaled = new T.Matrix4().compose(
          new T.Vector3(1, 2, 3),
          new T.Quaternion(),
          new T.Vector3(2, 3, 4),
        ),
        b = id.toArray(),
        before = JSON.stringify(b);
      const z = aimReferenceMetrics(id, scaled, 2);
      near(z.socketSeparationM, Math.sqrt(14));
      near(z.angleRadians, 0);
      assert.equal(JSON.stringify(b), before);
      for (const bad of [0, -1, NaN, Infinity])
        assert.throws(() => aimReferenceMetrics(id, id, bad));
      assert.throws(() =>
        aimReferenceMetrics(new T.Matrix4().makeScale(1, 0, 1), id, 2),
      );
      assert.throws(() => aimReferenceMetrics([1], id, 2));
    },
  );
  function ownSnapshot(s) {
    const r = s.getOwnedResources(),
      ns = [];
    r.characterRoot?.traverse((n) =>
      ns.push([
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
      ns,
      r.characterMixer?._actions.map((a) => [a.time, a.weight, a.enabled]),
      r.effectMixer?._actions.map((a) => [a.time, a.weight, a.enabled]),
    ]);
  }
  check(
    "02 observer has zero update/clone/mixer side effects and copied outputs",
    () => {
      const s = f70(T, g, fit, modelCfg, { cloneSkeleton: clone });
      s.triggerShoot();
      s.advance(0.04);
      s.triggerShoot();
      s.advance(0.03);
      const r = s.getOwnedResources(),
        snap = ownSnapshot(s),
        undo = [];
      for (const n of [s.rootGroup, r.characterRoot, r.effectMount])
        for (const key of ["updateMatrixWorld", "updateWorldMatrix"]) {
          undo.push([n, key, n[key]]);
          n[key] = () => {
            throw Error("Observer updated source");
          };
        }
      const spy = new Proxy(T, {
        get(o, k) {
          if (["AnimationMixer", "Group", "Object3D"].includes(k))
            throw Error("Observer allocated rig/mixer");
          return o[k];
        },
      });
      for (let i = 0; i < 20; i++) measureSingleRigAimReference(spy, s, 2);
      const m = measureSingleRigAimReference(T, s, 2);
      m.actualWorldMatrix[0] = 999;
      m.lineage[0].position[0] = 999;
      assert.equal(ownSnapshot(s), snap);
      assert.notEqual(
        measureSingleRigAimReference(T, s, 2).actualWorldMatrix[0],
        999,
      );
      undo.forEach(([n, k, f]) => (n[k] = f));
      s.dispose();
      assert.equal(measureSingleRigAimReference(T, s, 2), null);
    },
  );
  check(
    "03 copied native FK respects transformed/nonuniform external parent and rejects stale TRS",
    () => {
      const parent = new T.Group();
      parent.position.set(1, 0.5, -0.7);
      parent.rotation.set(0.2, -0.4, 0.1);
      parent.scale.set(1.4, 0.8, 1.1);
      const a = f70(T, g, fit, modelCfg, { cloneSkeleton: clone }),
        n = f66(T, g, fit, modelCfg, { cloneSkeleton: clone });
      parent.add(a.rootGroup, n.rootGroup);
      for (const s of [a, n]) {
        s.triggerShoot();
        s.advance(0.04);
        s.triggerShoot();
        s.advance(0.025);
      }
      const m = measureSingleRigAimReference(T, a, 2),
        want = n
          .getOwnedResources()
          .characterRoot.getObjectByName("Muzzle")
          .matrixWorld.toArray();
      assert(gap(m.nativeWorldMatrix, want) < 1e-10);
      const muzzle = a
          .getOwnedResources()
          .characterRoot.getObjectByName("Muzzle"),
        p = muzzle.position.clone();
      muzzle.position.x += 0.01;
      assert.throws(() => measureSingleRigAimReference(T, a, 2));
      muzzle.position.copy(p);
      a.advance(0);
      a.dispose();
      n.dispose();
    },
  );
  const milestones = [
    ["aim-start", preview.aimWindow[0]],
    ["fire", preview.fireTime],
    ["aim-end", preview.aimWindow[1]],
    ["flash-start", preview.flashWindow[0]],
    ["flash-end", preview.flashWindow[1]],
    ["nominal-preview-end", preview.duration],
    ["actual-clip-end", duration],
  ];
  for (const [variant, factory] of [
    ["pose67", f67],
    ["velocity70", f70],
  ]) {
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
      const times = new Set([0, end]);
      for (let i = 0; i * cfg.denseStepSeconds <= end; i++)
        times.add(i * cfg.denseStepSeconds);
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
          const bridgeEnd = time + modelCfg.bridgeDurationSeconds;
          for (const t of [
            bridgeEnd - cfg.boundaryOffsetSeconds,
            bridgeEnd,
            bridgeEnd + cfg.boundaryOffsetSeconds,
          ])
            if (t >= 0 && t <= end) times.add(t);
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
          helper_mixers: receipt.resources.totalMixerCount,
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
        maximum = (key) => {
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
        };
      };
      summaries.push({
        variant,
        scenario: profile.id,
        profileType: profile.manual
          ? "manual-wall-paused"
          : "unpaused-shoot-stream",
        rows: profileRows.length,
        maxAngle: maximum("angle_rad"),
        maxSocket: maximum("socket_gap_m"),
        maxTip: maximum("tip_gap_m"),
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
  check(
    "04 ten frozen profiles plus separate manual wall/authored fixture and ownership retired",
    () => {
      assert.equal(scenarios.length, 10);
      assert.equal(summaries.length, 22);
      assert(rows.length < 12000);
      assert(
        rows.some(
          (r) =>
            r.profile_type === "manual-wall-paused" &&
            r.paused &&
            r.actual_fx_visible &&
            r.carry_active,
        ),
      );
    },
  );
  check(
    "05 native ghost matches separate frozen66 oracle on every live row",
    () => assert(stats.maxNativeOracleMatrixResidual < 1e-10),
  );
  check(
    "06 directions normalized after transform; outside bridge geometry matches native",
    () => {
      assert(stats.maxDirectionNormResidual < 1e-12);
      assert(stats.maxOutsideBridgeTipM < 1e-10);
    },
  );
  check(
    "07 source preview cue reachability/ties are annotations, never dispatch",
    () => {
      assert(ledger.some((x) => x.status === "TIE_NOT_DISPATCHED"));
      assert(ledger.some((x) => x.status === "SUPERSEDED_BEFORE_CUE"));
      assert(ledger.every((x) => x.dispatched === false));
      assert(
        rows
          .filter((x) => x.profile_type === "unpaused-shoot-stream")
          .every((x) => !x.actual_fx_visible),
      );
    },
  );
  check(
    "08 exact command order and separate same-time before/after snapshots",
    () => {
      const x = rows.filter(
        (r) =>
          r.scenario === "equal-time" &&
          r.variant === "velocity70" &&
          r.sample_kind === "command-after" &&
          r.time_s === 0.55,
      );
      assert.equal(x.length, 2);
      assert.equal(x[1].shot_count, x[0].shot_count + 1);
    },
  );
  check(
    "09 explicit manual FX is distinct from source age annotations; pause and reset epoch retained",
    () => {
      const x = rows.filter((r) => r.scenario === cfg.manualFixture.id);
      assert(
        x.some(
          (r) =>
            r.actual_fx_visible &&
            !r.source_flash_age_annotation &&
            r.carry_active,
        ),
      );
      assert(x.some((r) => r.epoch === 1));
      assert(x.some((r) => r.state === "disposed" && r.angle_rad === null));
    },
  );
  check(
    "10 source scene/transforms/tracks and all pinned input bytes unchanged",
    () => {
      assert.equal(sourceSnapshot(), sourceBefore);
      for (const [k, p] of Object.entries(paths))
        assert.equal(sha(readFileSync(p)), inputHashes[k], k);
    },
  );
  const trace = csv(rows),
    cueCsv = csv(ledger),
    packed = gzipSync(trace, { mtime: 0 }),
    raw = {
      trace: {
        rows: rows.length,
        sha256: sha(Buffer.from(trace)),
        gzipSha256: sha(packed),
      },
      ledger: { rows: ledger.length, sha256: sha(Buffer.from(cueCsv)) },
    };
  const report = {
    status: "SELF_VERIFIED_INDEPENDENT_REVIEW_NOT_VERIFIED",
    baseCommit: cfg.baseCommit,
    implementation: "Parent serial fallback after workspace agent credit error",
    independentReview: "NOT_VERIFIED",
    recipeSha256: EXPECTED_RECIPE,
    observerSha256: EXPECTED_OBSERVER,
    cliSha256: sha(readFileSync(fileURLToPath(import.meta.url))),
    inputHashes,
    sourcePreview: preview,
    actualSourceClipDurationSeconds: duration,
    actualFxDurationSeconds: fxDuration,
    runtimeCueReference: cfg.runtimeCueReference,
    guideSemantics:
      "2m diagnostic only; same-time native masked target, not enemy/range/miss/hit",
    counts: {
      unpausedProfiles: 10,
      variants: 2,
      manualFixtures: 1,
      traceRows: rows.length,
      ledgerRows: ledger.length,
    },
    stats,
    groups,
    groupCount: groups.length,
    summaries,
    raw,
    limits: cfg.limits,
  };
  for (const name of outputNames) {
    let s;
    try {
      s = lstatSync(join(out, name));
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (s) assert(s.isFile() && !s.isSymbolicLink() && s.nlink === 1);
  }
  mkdirSync(out, { recursive: true });
  writeFileSync(
    join(out, outputNames[0]),
    JSON.stringify(report, null, 2) + "\n",
  );
  writeFileSync(join(out, outputNames[1]), packed);
  writeFileSync(join(out, outputNames[2]), cueCsv);
  return report;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [repo, out] = process.argv.slice(2);
  assert(repo && out, "REPO EXTERNAL_OUTPUT required");
  const a = await run(repo, out);
  console.log(
    JSON.stringify({
      status: a.status,
      counts: a.counts,
      stats: a.stats,
      groups: a.groupCount,
    }),
  );
}
