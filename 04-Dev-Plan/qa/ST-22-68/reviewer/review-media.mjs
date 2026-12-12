// Independent retained evidence review, without renderer/browser/provider calls.
// Usage: node review-media.mjs REPO RETAINED_MEDIA_DIR EXTERNAL_REPORT_JSON
import assert from "node:assert/strict";
import { readFileSync, readdirSync, realpathSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { execFileSync } from "node:child_process";
import {
  inputs,
  sha,
  near,
  gap,
  qgap,
  slerp,
  fk,
  beta,
  gamma,
  compose,
  mul,
  point,
  sample,
  sanitize,
  externalReport,
} from "./review-core.mjs";
const [repoArg, mediaArg, out] = process.argv.slice(2);
assert(
  repoArg && mediaArg && out,
  "REPO RETAINED_MEDIA_DIR EXTERNAL_REPORT_JSON required",
);
const repo = realpathSync(resolve(repoArg)),
  media = realpathSync(resolve(mediaArg)),
  pin = "afa36f27017df4fc88b0b66c0b7162180ab53641";
const x = await inputs(repo),
  { src, fitSrc, cfg } = x,
  shotD = x.g.animations.find((a) => a.name === "Shoot").duration,
  runD = x.g.animations.find((a) => a.name === "Run").duration,
  fxD = x.fit.animations.find((a) => a.name === "MuzzleBurst").duration;
const reports = Object.fromEntries(
  ["candidate", "control"].map((v) => [
    v,
    JSON.parse(readFileSync(join(media, v, "render-report.json"))),
  ]),
);
const schedule = [
  { time: 0.3, op: "shoot" },
  { time: 0.48, op: "burst" },
  { time: 0.52, op: "pause", value: true },
  { time: 0.8, op: "pause", value: false },
  { time: 0.9, op: "shoot" },
  { time: 0.92, op: "burst" },
  { time: 0.94, op: "pause", value: true },
  { time: 1.04, op: "pause", value: false },
  { time: 1.18, op: "burst" },
  { time: 1.8, op: "reset" },
  { time: 2.4, op: "dispose" },
];
const groups = [],
  metrics = {
    frameRowsPerVariant: 81,
    pcSamplesPerVariant: 79,
    touchRowsPerVariant: 2,
    maxLocalResidual: 0,
    maxWorldResidual: 0,
    maxNativeResidual: 0,
    maxFxWorldResidual: 0,
    maxProtectedPairResidual: 0,
    maxOutsideBridgePairResidual: 0,
    maxVisibleWorldBoundsResidual: 0,
    liveRowsChecked: 0,
    sourceJointCount: 14,
    retainedPngs: 0,
  };
function group(name, f) {
  try {
    f();
    groups.push({ name, status: "PASS" });
  } catch (e) {
    groups.push({ name, status: "NEEDS_WORK", error: e.stack });
  }
}
const sourceFiles = [];
function walk(p) {
  for (const d of readdirSync(p, { withFileTypes: true })) {
    const q = join(p, d.name);
    if (d.isDirectory()) walk(q);
    else sourceFiles.push(q);
  }
}
walk(media);
const retainedIntegrity = sourceFiles.map((path) => {
  const rel = relative(repo, path);
  assert(!rel.startsWith(".."));
  const bytes = readFileSync(path),
    expected = execFileSync("git", ["rev-parse", `${pin}:${rel}`], {
      cwd: repo,
      encoding: "utf8",
    }).trim(),
    actual = execFileSync("git", ["hash-object", "--", path], {
      cwd: repo,
      encoding: "utf8",
    }).trim();
  return {
    path: rel,
    sha256: sha(bytes),
    pinnedGitBlob: expected,
    actualGitBlob: actual,
    bytes: bytes.length,
  };
});
group("01 retained source integrity and exact input-hash mapping", () => {
  assert.equal(sourceFiles.filter((p) => p.endsWith(".mp4")).length, 3);
  assert.equal(sourceFiles.filter((p) => p.endsWith(".png")).length, 9);
  metrics.retainedPngs = 9;
  retainedIntegrity.forEach((a) =>
    assert.equal(a.actualGitBlob, a.pinnedGitBlob),
  );
  for (const [v, r] of Object.entries(reports)) {
    assert.deepEqual(r.errors, []);
    assert.equal(r.variant, v === "candidate" ? "CARRY67" : "CONTROL66");
    for (const [k, h] of Object.entries(x.hashes))
      assert.equal(
        r.inputHashes[k],
        k === "helper" && v === "control" ? x.hashes.baselineHelper : h,
        k + " hash mapping",
      );
    const renderer = join(
      repo,
      "04-Dev-Plan/qa/ST-22-67/render-pose-carry.mjs",
    );
    assert.equal(r.inputHashes.renderer, sha(readFileSync(renderer)));
    assert.deepEqual(r.schedule, schedule);
    assert.equal(r.frames.length, 81);
    assert.equal(
      r.frames.filter((f) => f.receipt.state === "active").length,
      74,
    );
    assert.equal(
      r.independentReview,
      "NOT_VERIFIED_AGENT_WORKSPACE_CREDIT_ERROR",
    );
  }
});
function model(carryEnabled) {
  let run = cfg.basePhaseSeconds,
    age = 0,
    shot = false,
    shotCount = 0,
    carry = null,
    carryAge = 0,
    carryCount = 0,
    carryWeight = 0,
    burst = false,
    burstAge = 0,
    burstCount = 0,
    fxPlayed = false,
    paused = false,
    disposed = false,
    charClock = 0,
    fxClock = 0;
  function pose() {
    const n = fk(src, run, age, shot ? beta(age, shotD, cfg) : 0);
    return fk(
      src,
      run,
      age,
      shot ? beta(age, shotD, cfg) : 0,
      carry
        ? carry.map((q, i) => slerp(q, n.native[i], gamma(carryAge, 0.12)))
        : null,
    );
  }
  function advance(dt) {
    if (disposed) return;
    fxClock += dt;
    if (!paused) {
      charClock += dt;
      run = (run + dt) % runD;
      if (shot) {
        age = Math.min(shotD, age + dt);
        shot = age < shotD;
      }
      if (carry) {
        carryAge = Math.min(0.12, carryAge + dt);
        carryWeight = gamma(carryAge, 0.12);
        if (carryAge >= 0.12) carry = null;
      }
    }
    if (burst) {
      burstAge = Math.min(fxD, burstAge + dt);
      burst = burstAge < fxD;
    }
  }
  function command(c) {
    if (c.op === "shoot") {
      const interrupted = shot || Boolean(carry),
        p = pose();
      carry =
        carryEnabled && interrupted
          ? ["ArmR", "ForearmR"].map(
              (n) =>
                p.local[src.j.nodes.findIndex((q) => sanitize(q.name) === n)]
                  .quaternion,
            )
          : null;
      carryAge = carryWeight = 0;
      if (carry) carryCount++;
      age = 0;
      shot = true;
      shotCount++;
    }
    if (c.op === "burst") {
      burst = true;
      burstAge = 0;
      burstCount++;
      fxPlayed = true;
    }
    if (c.op === "pause") paused = c.value;
    if (c.op === "reset") {
      run = cfg.basePhaseSeconds;
      age =
        shotCount =
        carryAge =
        carryCount =
        carryWeight =
        burstAge =
        burstCount =
          0;
      shot = burst = paused = false;
      carry = null;
      fxPlayed = false;
    }
    if (c.op === "dispose") {
      disposed = true;
      paused = shot = burst = false;
      age =
        shotCount =
        carryAge =
        carryCount =
        carryWeight =
        burstAge =
        burstCount =
          0;
      carry = null;
    }
  }
  return {
    advance,
    command,
    pose,
    snap: () => ({
      run,
      age,
      shot,
      shotCount,
      carry,
      carryAge,
      carryCount,
      carryWeight,
      burst,
      burstAge,
      burstCount,
      fxPlayed,
      paused,
      disposed,
      charClock,
      fxClock,
    }),
  };
}
const mid = src.j.nodes.findIndex((n) => n.name === "Muzzle"),
  mount = fitSrc.j.nodes.find((n) => n.name === "Fit_MuzzleMount"),
  effect = fitSrc.j.nodes.find((n) => n.name === "UnitK_MuzzleVFX"),
  mLocal = compose(
    mount.translation || [0, 0, 0],
    mount.rotation || [0, 0, 0, 1],
    mount.scale || [1, 1, 1],
  ),
  fxTrack = fitSrc.tracks.get("MuzzleBurst")[0];
// Compute all skin vertices from source inverse binds and non-skinned fitted FX bounds.
const skin = [];
for (const n of src.j.nodes)
  if (n.mesh !== undefined && n.skin !== undefined) {
    const s = src.j.skins[n.skin],
      ib = src.acc(s.inverseBindMatrices);
    for (const p of src.j.meshes[n.mesh].primitives) {
      const ps = src.acc(p.attributes.POSITION),
        js = src.acc(p.attributes.JOINTS_0),
        ws = src.acc(p.attributes.WEIGHTS_0);
      for (let i = 0; i < ps.length; i++)
        skin.push({
          p: ps[i],
          j: js[i].map((j) => s.joints[j]),
          ib: js[i].map((j) => ib[j]),
          w: ws[i].map((v) =>
            Math.fround(v / ws[i].reduce((n, x) => n + Math.abs(x), 0)),
          ),
        });
    }
  }
const fxPositions = [];
for (const id of effect.children || []) {
  const n = fitSrc.j.nodes[id];
  assert(n.mesh !== undefined);
  for (const p of fitSrc.j.meshes[n.mesh].primitives)
    for (const pos of fitSrc.acc(p.attributes.POSITION))
      fxPositions.push(
        point(
          compose(
            n.translation || [0, 0, 0],
            n.rotation || [0, 0, 0, 1],
            n.scale || [1, 1, 1],
          ),
          pos,
        ),
      );
}
assert.equal(fxPositions.length, 220);
function bounds(e, fxWorld, visible) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  function add(p) {
    p.forEach((x, i) => {
      min[i] = Math.min(min[i], x);
      max[i] = Math.max(max[i], x);
    });
  }
  for (const v of skin) {
    const p = [0, 0, 0];
    for (let k = 0; k < 4; k++)
      point(mul(e.world[v.j[k]], v.ib[k]), v.p).forEach(
        (x, i) => (p[i] += x * v.w[k]),
      );
    add(p);
  }
  if (visible) fxPositions.forEach((p) => add(point(fxWorld, p)));
  return { min, max };
}
function rowCheck(f, m, variant) {
  const s = m.snap(),
    r = f.receipt;
  near(f.wallTime, f.frame / 30, 1e-14);
  assert.equal(f.paused, s.paused);
  assert.equal(r.state, s.disposed ? "disposed" : "active");
  if (s.disposed) {
    assert.equal(f.raw, null);
    assert.equal(r.resources.totalMixerCount, 0);
    return;
  }
  metrics.liveRowsChecked++;
  const e = m.pose();
  near(r.characterMixerTime, s.charClock, 2e-14);
  near(r.effectMixerTime, s.fxClock, 2e-14);
  assert.equal(r.paused, s.paused);
  near(r.shot.ageSeconds, s.age, 2e-14);
  near(r.shot.weight, s.shot ? beta(s.age, shotD, cfg) : 0, 2e-14);
  assert.equal(r.shot.active, s.shot);
  assert.equal(r.shot.triggerCount, s.shotCount);
  for (const a of r.actions) {
    near(
      a.effectiveWeight,
      a.clip === "Run.body"
        ? 1
        : a.clip === "Run.arm"
          ? 1 - r.shot.weight
          : r.shot.weight,
      2e-14,
    );
    if (a.clip.startsWith("Run.")) near(a.time, s.run, 3e-14);
    else near(a.time, s.age, 3e-14);
  }
  near(r.burst.timeSeconds, s.burstAge, 2e-14);
  assert.equal(r.burst.visible, s.burst);
  assert.equal(r.burst.triggerCount, s.burstCount);
  assert.equal(f.raw.effectMountVisible, s.burst);
  assert.equal(r.resources.characterRigCount, 1);
  assert.equal(r.resources.totalMixerCount, 2);
  assert.equal(Object.keys(f.raw.nodes).length, 14);
  if (variant === "candidate") {
    assert.equal(r.carry.active, Boolean(s.carry));
    near(r.carry.ageSeconds, s.carryAge, 2e-14);
    near(r.carry.weight, s.carryWeight, 2e-14);
    assert.equal(r.carry.triggerCount, s.carryCount);
    for (let i = 0; i < 2; i++) {
      const d = qgap(r.carry.nativeLocalQuaternions[i], e.native[i]);
      metrics.maxNativeResidual = Math.max(metrics.maxNativeResidual, d);
      assert(d < 7e-7);
      if (s.carry)
        assert(qgap(r.carry.capturedLocalQuaternions[i], s.carry[i]) < 7e-7);
    }
  }
  for (const [name, n] of Object.entries(f.raw.nodes)) {
    const i = src.j.nodes.findIndex((n) => sanitize(n.name) === name),
      l = e.local[i];
    assert(i >= 0);
    const local = Math.max(
        gap(n.position, l.position),
        qgap(n.quaternion, l.quaternion),
        gap(n.scale, l.scale),
      ),
      world = gap(n.worldMatrix, e.world[i]);
    metrics.maxLocalResidual = Math.max(metrics.maxLocalResidual, local);
    metrics.maxWorldResidual = Math.max(metrics.maxWorldResidual, world);
    assert(local < 7e-7, name + " local " + local);
    assert(world < 4e-6, name + " world " + world);
  }
  const mountWorld = mul(e.world[mid], mLocal),
    fxScale = s.fxPlayed ? sample(fxTrack, s.burstAge) : effect.scale,
    fxWorld = mul(
      mountWorld,
      compose(
        effect.translation || [0, 0, 0],
        effect.rotation || [0, 0, 0, 1],
        fxScale,
      ),
    );
  const fz = Math.max(
    gap(f.raw.effectMatrix, mountWorld),
    gap(f.raw.effectLocal.worldMatrix, fxWorld),
  );
  metrics.maxFxWorldResidual = Math.max(metrics.maxFxWorldResidual, fz);
  assert(fz < 4e-6);
  assert(gap(f.raw.effectLocal.scale, fxScale) < 2e-7);
  near(r.effect.forwardOffsetM, 0.0020000487565994263, 2e-9);
  assert(r.effect.lateralOffsetM < 1e-12);
  near(r.effect.axisDot, 1, 1e-12);
  const b = f.raw.visibleBounds;
  assert.equal(b.vertices, 6832 + (s.burst ? 220 : 0));
  assert(
    b.ndcMin.every((v) => v >= -1 && v <= 1) &&
      b.ndcMax.every((v) => v >= -1 && v <= 1),
  );
  if ([0, 27, 29, 36, 54].includes(f.frame)) {
    const expected = bounds(e, fxWorld, s.burst),
      d = Math.max(
        gap(b.worldMin, expected.min),
        gap(b.worldMax, expected.max),
      );
    metrics.maxVisibleWorldBoundsResidual = Math.max(
      metrics.maxVisibleWorldBoundsResidual,
      d,
    );
    assert(d < 7e-6, "world bounds " + d);
  }
}
group(
  "02 raw 14-node/source sampler FK, independent schedule, clocks/actions/arm/FX and selected skin+FX bounds",
  () => {
    for (const [variant, r] of Object.entries(reports)) {
      const m = model(variant === "candidate");
      let cursor = 0,
        op = 0;
      for (let i = 0; i < 79; i++) {
        const f = r.frames[i];
        assert.equal(f.frame, i);
        while (op < schedule.length && schedule[op].time <= i / 30) {
          const c = schedule[op++];
          m.advance(c.time - cursor);
          cursor = c.time;
          m.command(c);
        }
        m.advance(i / 30 - cursor);
        cursor = i / 30;
        rowCheck(f, m, variant);
      }
      for (const f of r.frames.slice(79)) {
        assert.equal(f.mode, "touch");
        const fresh = model(variant === "candidate");
        let cursor = 0;
        for (let i = 0; i <= f.frame; i++) {
          const t = i / 30;
          for (const c of schedule.filter(
            (c) => c.time > cursor && c.time <= t,
          )) {
            fresh.advance(c.time - cursor);
            cursor = c.time;
            fresh.command(c);
          }
          fresh.advance(t - cursor);
          cursor = t;
        }
        rowCheck(f, fresh, variant);
      }
    }
  },
);
group("03 paired protected transforms and native outside bridge", () => {
  const a = reports.candidate.frames,
    b = reports.control.frames;
  for (let i = 0; i < a.length; i++) {
    assert.equal(a[i].frame, b[i].frame);
    if (!a[i].raw) continue;
    for (const [name, n] of Object.entries(a[i].raw.nodes)) {
      const excluded = ["ArmR", "ForearmR", "Muzzle"].includes(name);
      if (!excluded) {
        const d = gap(n.worldMatrix, b[i].raw.nodes[name].worldMatrix);
        metrics.maxProtectedPairResidual = Math.max(
          metrics.maxProtectedPairResidual,
          d,
        );
        near(d, 0, 1e-12);
      }
      if (a[i].wallTime < 0.9 || a[i].wallTime >= 1.12) {
        const d = gap(n.worldMatrix, b[i].raw.nodes[name].worldMatrix);
        metrics.maxOutsideBridgePairResidual = Math.max(
          metrics.maxOutsideBridgePairResidual,
          d,
        );
        near(d, 0, 1e-12);
      }
    }
  }
});
group("04 exact cuts, paused carry and independent advancing source FX", () => {
  for (const [variant, r] of Object.entries(reports)) {
    const cut = r.frames[27].cuts.find((c) => c.wallTime === 0.9);
    assert(cut);
    near(cut.before.characterMixerTime, 0.62, 1e-14);
    near(cut.before.shot.ageSeconds, 0.32, 1e-14);
    const jump = Math.hypot(
      ...cut.before.markers.Muzzle.map(
        (x, i) => x - cut.after.markers.Muzzle[i],
      ),
    );
    near(jump, cut.muzzleJumpM, 1e-14);
    if (variant === "candidate") {
      near(jump, 0, 1e-14);
      metrics.cutJumpM = jump;
      assert.deepEqual(cut.before.markers, cut.after.markers);
      const held = r.frames.slice(29, 32);
      held.forEach((f) => {
        assert.equal(f.paused, true);
        assert.deepEqual(f.receipt.carry, held[0].receipt.carry);
        assert.deepEqual(f.raw.nodes, held[0].raw.nodes);
      });
      assert(held[2].receipt.effectMixerTime > held[0].receipt.effectMixerTime);
      assert.notDeepEqual(
        held[2].raw.effectLocal.scale,
        held[0].raw.effectLocal.scale,
      );
    } else {
      metrics.controlCutJumpM = jump;
      near(jump, 0.5303383643549041, 1e-12);
    }
  }
});
group("05 retained PC/touch UI receipts", () => {
  for (const r of Object.values(reports)) {
    assert.equal(r.ui.length, 2);
    for (const u of r.ui) {
      assert.equal(u.status, "PASS");
      assert(u.running.resources.totalMixerCount === 2);
      assert.equal(u.held.paused, true);
      assert.equal(u.held.characterMixerTime, u.paused.characterMixerTime);
      assert.deepEqual(u.held.actions, u.paused.actions);
      assert.deepEqual(u.held.shot, u.paused.shot);
      if (u.held.carry) {
        assert.equal(u.held.carry.active, true);
        assert.deepEqual(u.held.carry, u.paused.carry);
      }
      assert(u.held.effectMixerTime > u.paused.effectMixerTime);
      assert.equal(u.expired.burst.visible, false);
      assert.equal(u.retry.shot.triggerCount, 0);
      assert.equal(u.disposed.resources.totalMixerCount, 0);
    }
  }
});
const encoded = [];
function probe(p) {
  return JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-count_frames",
        "-show_entries",
        "stream=width,height,codec_name,nb_read_frames,r_frame_rate",
        "-of",
        "json",
        p,
      ],
      { encoding: "utf8" },
    ),
  ).streams[0];
}
function rgb(p, index) {
  const args = ["-v", "error", "-i", p];
  if (index !== undefined) args.push("-vf", `select=eq(n\\,${index})`);
  args.push("-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1");
  return execFileSync("ffmpeg", args, { maxBuffer: 32 * 1024 * 1024 });
}
const diff = (a, b) => {
  assert.equal(a.length, b.length);
  let s = 0,
    abs = 0,
    max = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    s += d * d;
    abs += d;
    max = Math.max(max, d);
  }
  return {
    rmse: Math.sqrt(s / a.length),
    meanAbsoluteError: abs / a.length,
    maxChannelError: max,
  };
};
group(
  "06 all three MP4 codec/dimensions/rate/count and retained PNG encoded correspondence",
  () => {
    for (const v of ["candidate", "control"]) {
      const p = join(media, v, "single-rig-preview.mp4"),
        a = probe(p);
      assert.deepEqual(a, {
        codec_name: "h264",
        width: 960,
        height: 576,
        r_frame_rate: "30/1",
        nb_read_frames: "79",
      });
      encoded.push({ path: relative(repo, p), ...a });
      for (const [name, index] of v === "candidate"
        ? [
            ["pc-cut.png", 27],
            ["pc-paused-carry.png", 29],
            ["pc-post-bridge.png", 36],
            ["pc-retry.png", 54],
            ["pc-disposed.png", 72],
          ]
        : [
            ["pc-cut.png", 27],
            ["pc-post-bridge.png", 36],
          ]) {
        const png = join(media, v, name),
          d = diff(rgb(p, index), rgb(png));
        assert(d.rmse < 5, "PNG/movie frame " + v + "/" + name + " " + d.rmse);
        encoded.push({ png: relative(repo, png), movieFrame: index, ...d });
      }
    }
    const p = join(media, "compare.mp4"),
      a = probe(p);
    assert.deepEqual(a, {
      codec_name: "h264",
      width: 1920,
      height: 576,
      r_frame_rate: "30/1",
      nb_read_frames: "79",
    });
    encoded.push({ path: relative(repo, p), ...a });
    for (const index of [27, 29, 36, 54, 72]) {
      const comparison = rgb(p, index);
      for (const [v, offset] of [
        ["control", 0],
        ["candidate", 960],
      ]) {
        const half = Buffer.alloc(960 * 576 * 3);
        for (let y = 0; y < 576; y++)
          comparison.copy(
            half,
            y * 960 * 3,
            (y * 1920 + offset) * 3,
            (y * 1920 + offset + 960) * 3,
          );
        const d = diff(
          half,
          rgb(join(media, v, "single-rig-preview.mp4"), index),
        );
        assert(
          d.rmse < 5,
          "stacked correspondence " + v + " " + index + " " + d.rmse,
        );
        encoded.push({ stackedFrame: index, half: v, ...d });
      }
    }
  },
);
const result = {
  status: groups.every((g) => g.status === "PASS") ? "PASS" : "NEEDS_WORK",
  targetCommit: pin,
  groupCount: groups.length,
  metrics,
  inputHashes: x.hashes,
  groups,
  retainedIntegrity,
  encoded,
  visualReview: {
    status: "PERFORMED_BY_INDEPENDENT_REVIEWER",
    images: [
      "candidate/pc-cut.png",
      "candidate/pc-paused-carry.png",
      "candidate/pc-post-bridge.png",
      "candidate/pc-retry.png",
      "candidate/pc-disposed.png",
      "candidate/touch-cut.png",
      "candidate/touch-retry.png",
      "control/pc-cut.png",
      "control/pc-post-bridge.png",
    ],
    observations: [
      "At .90 candidate holds extended outgoing arm while control returns toward Run; both same body/leg pose.",
      "At paused .9667 candidate cyan burst is visible at gun/muzzle; bridge .04/weight.210, source FX .0467.",
      "At1.20 source target arm matches control and cyan burst remains; reset1.80 returns Run arm with burst hidden; dispose2.40 removes character and dims controls.",
      "Touch landscape retained cut/retry show full character and readable controls/stats; no content clipped in these two stills.",
      "Historical overlays intentionally say independent review pending; those frames and reports are frozen, superseded only by this review record.",
    ],
  },
  limits: [
    "This review validates retained source-linked rows, nine PNGs and selected encoded frames only; no browser recapture, full playback/C1 judgement, device performance, gameplay integration, human art/G1 approval.",
    "Control/candidate movies were captured separately. The hstack proves encoded side-by-side correspondence, not four simultaneous live mixers.",
    "UI receipts are retained controlled Step1/30 clicks/touch simulation, not actual game controllers or human playtest.",
    "Analytic oracle checks finite sampled pose and source weights; quintic blend alone does not establish velocity/C1/C2 continuity.",
  ],
};
externalReport(repo, out, result);
console.log(
  JSON.stringify(
    {
      status: result.status,
      groups: result.groupCount,
      metrics,
      failures: groups.filter((g) => g.status !== "PASS"),
      encoded,
    },
    null,
    2,
  ),
);
if (result.status !== "PASS") process.exitCode = 1;
