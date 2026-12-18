// Independent retained ST70 media and plot audit. No scene rerender.
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  readdirSync,
  realpathSync,
} from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { gunzipSync } from "node:zlib";
import {
  inputs,
  analyticDriver,
  sha,
  csv,
  N,
  V,
  near,
  vecnear,
  gap,
  qgap,
  externalOutput,
} from "./review-core.mjs";
const [repoArg, pkgArg, mediaArg, plotArg, outArg] = process.argv.slice(2);
assert(
  repoArg && pkgArg && mediaArg && plotArg && outArg,
  "REPO PACKAGE MEDIA PLOTS EXTERNAL_REPORT required",
);
const repo = realpathSync(resolve(repoArg)),
  pkg = realpathSync(resolve(pkgArg)),
  media = realpathSync(resolve(mediaArg)),
  plots = realpathSync(resolve(plotArg)),
  out = externalOutput(repo, pkg, outArg),
  x = await inputs(repo, pkg),
  { O, src, cfg, fitSrc } = x,
  groups = [],
  stats = {
    rowsPerVariant: 81,
    liveRows: 0,
    maxSourceLocalResidual: 0,
    maxSourceWorldResidual: 0,
    maxOmegaResidualRadps: 0,
    maxFxWorldResidual: 0,
    maxVisibleBoundsResidualM: 0,
    maxProtectedPairResidual: 0,
    maxOutsideBridgePairResidual: 0,
    cutCountPCPerVariant: 4,
    pngs: 10,
    mp4s: 3,
  },
  results = {};
const check = (name, fn) => {
    try {
      const detail = fn();
      groups.push({ name, status: "PASS", ...(detail ? { detail } : {}) });
    } catch (e) {
      groups.push({ name, status: "NEEDS_WORK", error: e.stack });
    }
  },
  hashFile = (p) => sha(readFileSync(p));
const report = Object.fromEntries(
  ["candidate", "control"].map((v) => [
    v,
    JSON.parse(readFileSync(join(media, v, "render-report.json"))),
  ]),
);
const schedule = [
  { time: 0.3, op: "shoot" },
  { time: 0.34, op: "shoot" },
  { time: 0.38, op: "shoot" },
  { time: 0.4, op: "burst" },
  { time: 0.42, op: "pause", value: true },
  { time: 0.7, op: "pause", value: false },
  { time: 0.75, op: "shoot" },
  { time: 0.76, op: "burst" },
  { time: 0.78, op: "pause", value: true },
  { time: 0.9, op: "pause", value: false },
  { time: 1.08, op: "burst" },
  { time: 1.8, op: "reset" },
  { time: 2.4, op: "dispose" },
];
const files = [];
function walk(p) {
  for (const f of readdirSync(p, { withFileTypes: true })) {
    const path = join(p, f.name);
    if (f.isDirectory()) walk(path);
    else files.push(path);
  }
}
walk(media);
const integrity = files.map((p) => ({
  file: relative(repo, p),
  sha256: hashFile(p),
  bytes: readFileSync(p).length,
}));
check(
  "01 all retained media/source/renderer hash mappings and draft capture provenance",
  () => {
    assert.equal(files.filter((f) => f.endsWith(".png")).length, 10);
    assert.equal(files.filter((f) => f.endsWith(".mp4")).length, 3);
    const renderer = join(
        repo,
        "04-Dev-Plan/qa/ST-22-70/render-velocity-carry.mjs",
      ),
      helper = join(pkg, "single-rig-velocity-carry-session.mjs"),
      recipe = join(pkg, "single-rig-velocity-carry-scenarios.json"),
      expected = {
        ...x.hashes,
        helper: hashFile(helper),
        recipe: hashFile(recipe),
        baselineHelper: x.hashes.helper,
        renderer: hashFile(renderer),
      };
    for (const [v, r] of Object.entries(report)) {
      assert.deepEqual(r.errors, []);
      assert.deepEqual(r.schedule, schedule);
      assert.equal(r.frames.length, 81);
      assert.equal(
        r.frames.filter((f) => f.receipt.state === "active").length,
        74,
      );
      for (const [k, h] of Object.entries(r.inputHashes))
        assert.equal(
          h,
          k === "helper" && v === "control" ? x.hashes.helper : expected[k],
          k + " mapping",
        );
      assert.equal(r.independentReview, "PENDING_AT_CAPTURE");
      assert.equal(r.variant, v === "candidate" ? "VELOCITY70_P3" : "POSE67");
    }
    results.capturePins = {
      helper: hashFile(helper),
      recipe: hashFile(recipe),
      renderer: hashFile(renderer),
    };
  },
);
const mount = fitSrc.j.nodes.find((n) => n.name === "Fit_MuzzleMount"),
  effect = fitSrc.j.nodes.find((n) => n.name === "UnitK_MuzzleVFX"),
  mountLocal = O.compose(
    mount.translation || [0, 0, 0],
    mount.rotation || [0, 0, 0, 1],
    mount.scale || [1, 1, 1],
  ),
  fxTrack = fitSrc.tracks.get("MuzzleBurst")[0],
  ids = Object.fromEntries(src.j.nodes.map((n, i) => [O.sanitize(n.name), i]));
const skins = [];
for (const n of src.j.nodes)
  if (n.mesh !== undefined && n.skin !== undefined) {
    const s = src.j.skins[n.skin],
      ib = src.acc(s.inverseBindMatrices);
    for (const p of src.j.meshes[n.mesh].primitives) {
      const ps = src.acc(p.attributes.POSITION),
        js = src.acc(p.attributes.JOINTS_0),
        ws = src.acc(p.attributes.WEIGHTS_0);
      for (let i = 0; i < ps.length; i++)
        skins.push({
          p: ps[i],
          j: js[i].map((j) => s.joints[j]),
          ib: js[i].map((j) => ib[j]),
          w: ws[i].map((v) =>
            Math.fround(v / ws[i].reduce((n, v) => n + Math.abs(v), 0)),
          ),
        });
    }
  }
const fxPositions = [];
for (const id of effect.children) {
  const n = fitSrc.j.nodes[id],
    m = O.compose(
      n.translation || [0, 0, 0],
      n.rotation || [0, 0, 0, 1],
      n.scale || [1, 1, 1],
    );
  for (const p of fitSrc.j.meshes[n.mesh].primitives)
    for (const v of fitSrc.acc(p.attributes.POSITION))
      fxPositions.push(O.point(m, v));
}
function bounds(e, world, visible) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity],
    add = (p) =>
      p.forEach((v, i) => {
        min[i] = Math.min(min[i], v);
        max[i] = Math.max(max[i], v);
      });
  for (const p of skins) {
    const v = [0, 0, 0];
    for (let k = 0; k < 4; k++)
      O.point(O.mul(e.world[p.j[k]], p.ib[k]), p.p).forEach(
        (z, i) => (v[i] += z * p.w[k]),
      );
    add(v);
  }
  if (visible) fxPositions.forEach((v) => add(O.point(world, v)));
  return { min, max };
}
function checkFrame(f, d, variant) {
  const st = d.snapshot(),
    r = f.receipt;
  near(f.wallTime, f.frame / 30, 1e-14);
  assert.equal(r.state, st.disposed ? "disposed" : "active");
  if (st.disposed) {
    assert.equal(f.raw, null);
    assert.equal(r.resources.totalMixerCount, 0);
    return;
  }
  stats.liveRows++;
  const e = d.pose();
  near(r.characterMixerTime, st.charClock, 2e-14);
  near(r.effectMixerTime, st.fxClock, 2e-14);
  near(r.shot.ageSeconds, st.shotAge, 2e-14);
  assert.equal(r.paused, st.paused);
  assert.equal(r.shot.active, st.shotActive);
  assert.equal(r.shot.triggerCount, st.shotCount);
  near(
    r.shot.weight,
    st.shotActive ? O.beta(st.shotAge, x.shotD, cfg) : 0,
    2e-14,
  );
  assert.equal(r.carry.active, st.carryActive);
  near(r.carry.ageSeconds, st.carryAge, 2e-14);
  near(
    r.carry.weight,
    st.carryActive
      ? ((u) => u * u * u * (10 + u * (-15 + 6 * u)))(st.carryAge / 0.12)
      : st.carryAge >= 0.12
        ? 1
        : 0,
    2e-14,
  );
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
    if (a.clip.startsWith("Run.")) near(a.time, st.run, 2e-14);
    else near(a.time, st.shotAge, 2e-14);
  }
  assert.equal(r.resources.totalMixerCount, 2);
  assert.equal(Object.keys(f.raw.nodes).length, 14);
  for (const [name, n] of Object.entries(f.raw.nodes)) {
    const i = ids[name],
      local = Math.max(
        gap(n.position, e.local[i].position),
        qgap(n.quaternion, e.local[i].quaternion),
        gap(n.scale, e.local[i].scale),
      ),
      world = gap(n.worldMatrix, e.world[i]);
    stats.maxSourceLocalResidual = Math.max(
      stats.maxSourceLocalResidual,
      local,
    );
    stats.maxSourceWorldResidual = Math.max(
      stats.maxSourceWorldResidual,
      world,
    );
    assert(local < 6e-6, name + " local " + local);
    assert(world < 6e-6, name + " world " + world);
  }
  for (let i = 0; i < 2; i++) {
    assert(qgap(r.carry.nativeLocalQuaternions[i], e.native[i]) < 8e-7);
    if (st.cap)
      assert(qgap(r.carry.capturedLocalQuaternions[i], st.cap[i]) < 6e-6);
  }
  if (variant === "candidate") {
    assert.equal(r.velocity.timeSemantics, "AUTHORED_UNPAUSED_TIME");
    if (st.omega) {
      const z = Math.max(
        ...st.omega.map((v, i) =>
          gap(v, r.velocity.capturedAngularVelocities[i]),
        ),
      );
      stats.maxOmegaResidualRadps = Math.max(stats.maxOmegaResidualRadps, z);
      assert(z < 0.0002);
      assert.equal(r.velocity.lastEstimate.mode, st.lastEstimate.mode);
    }
  }
  assert.equal(r.burst.visible, st.burst);
  near(r.burst.timeSeconds, st.burstAge, 2e-14);
  assert.equal(f.raw.effectMountVisible, st.burst);
  const scale =
      st.burstCount > 0 ? O.sample(fxTrack, st.burstAge) : effect.scale,
    mw = O.mul(e.world[ids.Muzzle], mountLocal),
    ew = O.mul(
      mw,
      O.compose(
        effect.translation || [0, 0, 0],
        effect.rotation || [0, 0, 0, 1],
        scale,
      ),
    ),
    fz = Math.max(
      gap(f.raw.effectMatrix, mw),
      gap(f.raw.effectLocal.worldMatrix, ew),
    );
  stats.maxFxWorldResidual = Math.max(stats.maxFxWorldResidual, fz);
  assert(fz < 6e-6);
  assert(gap(f.raw.effectLocal.scale, scale) < 2e-7);
  near(r.effect.forwardOffsetM, 0.0020000487565994263, 2e-9);
  assert(r.effect.lateralOffsetM < 1e-12);
  near(r.effect.axisDot, 1, 1e-12);
  const b = f.raw.visibleBounds;
  assert.equal(b.vertices, 6832 + (st.burst ? 220 : 0));
  assert(
    b.ndcMin.every((v) => v >= -1 && v <= 1) &&
      b.ndcMax.every((v) => v >= -1 && v <= 1),
  );
  if ([11, 13, 23, 34, 54].includes(f.frame)) {
    const expected = bounds(e, ew, st.burst),
      z = Math.max(
        gap(b.worldMin, expected.min),
        gap(b.worldMax, expected.max),
      );
    stats.maxVisibleBoundsResidualM = Math.max(
      stats.maxVisibleBoundsResidualM,
      z,
    );
    assert(z < 8e-6);
  }
}
function simulate(max, variant, callback) {
  const d = analyticDriver(
    x,
    variant === "candidate" ? "candidate70" : "control67",
  );
  let cursor = 0,
    op = 0,
    paused = false;
  for (let frame = 0; frame <= max; frame++) {
    const t = frame / 30;
    while (op < schedule.length && schedule[op].time <= t) {
      const c = schedule[op++];
      d.advance(c.time - cursor, paused);
      cursor = c.time;
      if (c.op === "shoot") d.shoot();
      if (c.op === "burst") d.triggerBurst();
      if (c.op === "pause") paused = c.value;
      if (c.op === "reset") {
        d.reset();
        paused = false;
      }
      if (c.op === "dispose") d.dispose();
    }
    d.advance(t - cursor, paused);
    cursor = t;
    callback(frame, d);
  }
}
check(
  "02 all162 raw rows via independent source/taper/schedule/FK/FX and selected composite bounds",
  () => {
    for (const [variant, r] of Object.entries(report)) {
      simulate(78, variant, (i, d) => checkFrame(r.frames[i], d, variant));
      for (const f of r.frames.slice(79)) {
        assert.equal(f.mode, "touch");
        simulate(f.frame, variant, (i, d) => {
          if (i === f.frame) checkFrame(f, d, variant);
        });
      }
    }
    return { rows: 162, liveRows: stats.liveRows, nodesPerLiveRow: 14 };
  },
);
check(
  "03 paired protected/outsidebridge poses, exact cuts and pausedFX/UI retained receipts",
  () => {
    for (let i = 0; i < 81; i++) {
      const a = report.candidate.frames[i],
        b = report.control.frames[i];
      assert.equal(a.frame, b.frame);
      if (!a.raw) continue;
      for (const [name, n] of Object.entries(a.raw.nodes)) {
        if (!["ArmR", "ForearmR", "Muzzle"].includes(name)) {
          const z = gap(n.worldMatrix, b.raw.nodes[name].worldMatrix);
          stats.maxProtectedPairResidual = Math.max(
            stats.maxProtectedPairResidual,
            z,
          );
          near(z, 0, 1e-12);
        }
        if (!a.receipt.carry.active) {
          const z = gap(n.worldMatrix, b.raw.nodes[name].worldMatrix);
          stats.maxOutsideBridgePairResidual = Math.max(
            stats.maxOutsideBridgePairResidual,
            z,
          );
          near(z, 0, 1e-12);
        }
      }
    }
    for (const r of Object.values(report)) {
      const cuts = r.frames.slice(0, 79).flatMap((f) => f.cuts);
      assert.deepEqual(
        cuts.map((c) => c.wallTime),
        [0.3, 0.34, 0.38, 0.75],
      );
      cuts.forEach((c) => {
        const z = Math.hypot(
          ...c.before.markers.Muzzle.map(
            (x, i) => x - c.after.markers.Muzzle[i],
          ),
        );
        near(z, 0, 1e-12);
        near(c.muzzleJumpM, z, 1e-14);
      });
      const held = [13, 17, 19].map((i) => r.frames[i]);
      held.forEach((f) => {
        assert.equal(f.receipt.paused, true);
        assert.deepEqual(f.raw.nodes, held[0].raw.nodes);
        assert.deepEqual(f.receipt.carry, held[0].receipt.carry);
        if (f.receipt.velocity)
          assert.deepEqual(f.receipt.velocity, held[0].receipt.velocity);
      });
      assert(held[2].receipt.effectMixerTime > held[0].receipt.effectMixerTime);
      assert.equal(held[0].receipt.burst.visible, true);
      assert.equal(held[2].receipt.burst.visible, false);
      assert.equal(r.ui.length, 2);
      for (const u of r.ui) {
        assert.equal(u.status, "PASS");
        assert.equal(u.held.characterMixerTime, u.paused.characterMixerTime);
        assert.deepEqual(u.held.actions, u.paused.actions);
        assert.deepEqual(u.held.carry, u.paused.carry);
        if (u.held.velocity)
          assert.deepEqual(u.held.velocity, u.paused.velocity);
        assert(u.held.effectMixerTime > u.paused.effectMixerTime);
        assert.equal(u.expired.burst.visible, false);
        assert.equal(u.retry.shot.triggerCount, 0);
        assert.equal(u.disposed.resources.totalMixerCount, 0);
      }
    }
    return "Named cut PNG frame23 is wall.766667,16.7ms after exact command.75; exact C0 comes from cut receipts, not a still.";
  },
);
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
function difference(a, b) {
  assert.equal(a.length, b.length);
  let s = 0,
    sum = 0,
    max = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    s += d * d;
    sum += d;
    max = Math.max(max, d);
  }
  return {
    rmse: Math.sqrt(s / a.length),
    meanAbsoluteError: sum / a.length,
    maxChannelError: max,
  };
}
check(
  "04 ffprobe threeMP4s, eightPCstills and ten selected hstack halves encoded correspondence",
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
      encoded.push({ file: relative(repo, p), ...a });
      for (const [name, index] of v === "candidate"
        ? [
            ["pc-early-carry.png", 11],
            ["pc-paused-carry.png", 13],
            ["pc-cut.png", 23],
            ["pc-post-bridge.png", 34],
            ["pc-retry.png", 54],
            ["pc-disposed.png", 72],
          ]
        : [
            ["pc-early-carry.png", 11],
            ["pc-cut.png", 23],
          ]) {
        const d = difference(rgb(p, index), rgb(join(media, v, name)));
        assert(d.rmse < 5);
        encoded.push({ png: v + "/" + name, frame: index, ...d });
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
    encoded.push({ file: relative(repo, p), ...a });
    for (const frame of [11, 23, 34, 54, 72]) {
      const raw = rgb(p, frame);
      for (const [v, offset] of [
        ["control", 0],
        ["candidate", 960],
      ]) {
        const half = Buffer.alloc(960 * 576 * 3);
        for (let y = 0; y < 576; y++)
          raw.copy(
            half,
            y * 960 * 3,
            (y * 1920 + offset) * 3,
            (y * 1920 + offset + 960) * 3,
          );
        const d = difference(
          half,
          rgb(join(media, v, "single-rig-preview.mp4"), frame),
        );
        assert(d.rmse < 5);
        encoded.push({ stackedFrame: frame, half: v, ...d });
      }
    }
  },
);
check(
  "05 plot hashes and all six rate/three trajectory series numeric/source-row correspondence",
  () => {
    const pm = JSON.parse(readFileSync(join(plots, "plot-manifest.json"))),
      metrics = csv(
        gunzipSync(
          readFileSync(join(pkg, "velocity-carry-metrics.csv.gz")),
        ).toString(),
      ),
      tr = csv(
        gunzipSync(
          readFileSync(join(pkg, "velocity-carry-trajectories.csv.gz")),
        ).toString(),
      );
    for (const [f, h] of Object.entries(pm.inputs))
      assert.equal(hashFile(join(pkg, f)), h);
    assert.equal(pm.rateSeries.length, 6);
    assert.equal(pm.trajectorySeries.length, 3);
    for (const s of pm.rateSeries) {
      const ms = metrics
        .filter(
          (m) =>
            m.variant === s.variant && m.seam === s.seam && m.name === "Muzzle",
        )
        .sort((a, b) => N(a, "h_s") - N(b, "h_s"));
      vecnear(
        s.h_ms,
        ms.map((m) => N(m, "h_s") * 1000),
        1e-14,
      );
      vecnear(
        s.gap_mps,
        ms.map((m) => N(m, "velocity_gap")),
        1e-12,
      );
      vecnear(
        s.native_run_gap_mps,
        ms.map((m) => N(m, "native_run_velocity_gap")),
        1e-12,
      );
      assert.deepEqual(
        s.pose_row_ids,
        ms.map((m) => JSON.parse(m.pose_row_ids)),
      );
    }
    for (const s of pm.trajectorySeries) {
      assert.equal(s.rows.length, s.deviation_mm.length);
      for (let i = 0; i < s.rows.length; i++) {
        const ref = s.rows[i],
          r = tr.find((r) => Object.entries(ref).every(([k, v]) => r[k] === v));
        assert(r);
        near(s.elapsed_ms[i], (N(r, "time_s") - s.start_s) * 1000, 1e-11);
        near(s.deviation_mm[i], N(r, "Muzzle_deviation_m") * 1000, 1e-11);
      }
    }
    for (const ext of ["png", "svg"])
      assert.equal(
        hashFile(join(plots, "velocity-versus-trajectory." + ext)),
        pm.outputs[ext],
      );
    results.plot = {
      manifestSha256: hashFile(join(plots, "plot-manifest.json")),
      outputs: pm.outputs,
      visualObservation:
        "Reviewer opened final plot. Six finite rate curves and three visible-sample trajectory deviations use correct units; caption retains estimatorh/sharedfinesth caveat and finite-not-C1. Rateplot shows four retainedh only, not reviewer finer holdout.",
    };
    return { rateSeries: 6, trajectorySeries: 3, pngOpened: true };
  },
);
check("06 retained visual review and unchanged evidence bytes", () => {
  for (const f of integrity)
    assert.equal(hashFile(join(repo, f.file)), f.sha256);
  const viewedPngPins = {
    "04-Dev-Plan/qa/ST-22-70/media/candidate/pc-cut.png":
      "31898225342cafda0cc6812c95acee35dbc41553bd7b3cebc457368f48b6e867",
    "04-Dev-Plan/qa/ST-22-70/media/candidate/pc-disposed.png":
      "c65191f2dace8d256b305898d2c3b6152d2d40da179378c416073e9c688b9b9c",
    "04-Dev-Plan/qa/ST-22-70/media/candidate/pc-early-carry.png":
      "044b363bcb219f9348527c6f2c63f96e550d7c4539a45bfd1313465f32c7a87e",
    "04-Dev-Plan/qa/ST-22-70/media/candidate/pc-paused-carry.png":
      "7476a14a5ea2e821234e7ada252826c6c017e898317e8a385e8d50996ec98eb0",
    "04-Dev-Plan/qa/ST-22-70/media/candidate/pc-post-bridge.png":
      "f4922e5b35255237c38bc344ff3a90724744420fe478345c78f6c49e9ba023ca",
    "04-Dev-Plan/qa/ST-22-70/media/candidate/pc-retry.png":
      "105273ea2fa80208abcfc60bebfc5ea9b6ee3f268625e33ea2ef1f8f703b7de0",
    "04-Dev-Plan/qa/ST-22-70/media/candidate/touch-cut.png":
      "1b700994062fcc663d8a5bfa0a5b183b845c9fbb174de1489515fd556136d5d0",
    "04-Dev-Plan/qa/ST-22-70/media/candidate/touch-retry.png":
      "d4207dbfd024a74a5a44121d3f8ea3a8da0257e9b5dd0b34b09e1acc2d2a276f",
    "04-Dev-Plan/qa/ST-22-70/media/control/pc-cut.png":
      "2a77d7021b64d064915ad32d9928959e0ceb21af65d28ca442dece51b1f6e0b3",
    "04-Dev-Plan/qa/ST-22-70/media/control/pc-early-carry.png":
      "a1528cb787ef0f89bbce54897806a6f9e70d0170a179c3c4141dbfe5cf157b2e",
  };
  for (const [file, h] of Object.entries(viewedPngPins))
    assert.equal(hashFile(join(repo, file)), h);
  results.visualReview = {
    pngCount: 10,
    verifiedByteIdenticalToViewedImages: true,
    observations: [
      "All ten retained PNGs opened by independent reviewer. Early candidate gun angle differs from frozen67 while protected body/legs match.",
      "Paused frame13 shows cyan muzzle burst, rigclock.42/FXclock.4333; later pause raw rows freeze rig while FX expires.",
      "Cut-named frame23 is a postcut sample, gun/FX visible; postbridgeframe34 returns native target, retryframe54 resets Run/hidden burst, disposeframe72 removes character and dims controls.",
      "Touch cut/retry landscape retain full character and readable controls/stats. Draft/pending labels remain frozen as capture provenance.",
    ],
    scope:
      "Narrow visual/image consistency observations, not motion quality/art/aim/contact/G1 approval.",
  };
  return { openedRetainedPNGs: 10, plotPNG: 1, noSceneRerender: true };
});
const result = {
  status: groups.every((g) => g.status === "PASS")
    ? "PASS_RETAINED_MEDIA_REVIEW"
    : "NEEDS_WORK",
  groupCount: groups.length,
  groups,
  stats,
  results,
  integrity,
  encoded,
  limits: [
    "Separately captured control67/candidate70 hstack is not four simultaneously live mixers. Each session owns one character+oneFX mixer.",
    "Eight retained PCstill/encoded correspondences and selected stacked frames checked; no fullplayback/recapture/realdeviceperformance claim.",
    "SourceFX~.20s differs productioncue.09s; review scene/UI is not gameplay policy/integration.",
    "Captured pending labels stay historical; independent review is this separate record. No C1/globalC0/art/G1 approval.",
  ],
};
writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
console.log(
  JSON.stringify(
    {
      status: result.status,
      groups: result.groupCount,
      stats,
      failures: groups.filter((g) => g.status !== "PASS"),
      encoded,
    },
    null,
    2,
  ),
);
if (result.status !== "PASS_RETAINED_MEDIA_REVIEW") process.exitCode = 1;
