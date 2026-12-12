// Self-audit of paired captures; this is not independent OWR review.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const [candidateArg, controlArg, outArg] = process.argv.slice(2);
assert(
  candidateArg && controlArg && outArg,
  "Expected CANDIDATE_DIR CONTROL_DIR OUTPUT_JSON",
);
const a = JSON.parse(
  await readFile(resolve(candidateArg, "render-report.json"), "utf8"),
);
const b = JSON.parse(
  await readFile(resolve(controlArg, "render-report.json"), "utf8"),
);
assert.equal(a.status, "PASS");
assert.equal(b.status, "PASS");
assert.equal(a.frames.length, 81);
assert.equal(b.frames.length, 81);
const maxgap = (x, y) => {
  assert.equal(x.length, y.length);
  return Math.max(0, ...x.map((v, i) => Math.abs(v - y[i])));
};
const changed = new Set(["ArmR", "ForearmR", "Muzzle"]);
const numericGap = (x, y) => {
  if (typeof x === "number" && typeof y === "number") return Math.abs(x-y);
  if (x && y && typeof x === "object" && typeof y === "object") {
    assert.deepEqual(Object.keys(x),Object.keys(y));
    return Math.max(0,...Object.keys(x).map(k=>numericGap(x[k],y[k])));
  }
  assert.deepEqual(x,y); return 0;
};
let clockActionGap=0;
let bodyGap = 0,
  nativeGap = 0,
  live = 0;
for (let i = 0; i < a.frames.length; i++) {
  const x = a.frames[i],
    y = b.frames[i];
  assert.equal(x.frame, y.frame);
  assert.equal(x.mode, y.mode);
  for (const key of [
    "characterMixerTime",
    "effectMixerTime",
    "shot",
    "burst",
    "actions",
    "resources",
  ])
    clockActionGap=Math.max(clockActionGap,numericGap(x.receipt[key],y.receipt[key]));
  if (!x.raw) {
    assert.equal(y.raw, null);
    continue;
  }
  live++;
  for (const [name, node] of Object.entries(x.raw.nodes)) {
    const control = y.raw.nodes[name];
    for (const key of ["position", "scale"])
      bodyGap = Math.max(bodyGap, maxgap(node[key], control[key]));
    if (!changed.has(name))
      for (const key of ["quaternion", "worldMatrix"])
        bodyGap = Math.max(bodyGap, maxgap(node[key], control[key]));
    if (!x.receipt.carry.active && !y.receipt.carry.active)
      for (const key of ["quaternion", "worldMatrix"])
        nativeGap = Math.max(nativeGap, maxgap(node[key], control[key]));
  }
  assert.ok(x.receipt.carry.weight >= 0 && x.receipt.carry.weight <= 1);
}
assert.ok(bodyGap < 1e-11);
assert.ok(nativeGap < 1e-11);
assert.ok(clockActionGap < 1e-12);
const cutsA=a.frames.filter(x=>!x.mode).flatMap(x=>x.cuts);
const cutsB=b.frames.filter(x=>!x.mode).flatMap(x=>x.cuts);
assert.equal(cutsA.length,4); assert.equal(cutsB.length,4);
for(let i=0;i<cutsA.length;i++){
  assert.equal(cutsA[i].wallTime,cutsB[i].wallTime);
  assert.ok(cutsA[i].muzzleJumpM<1e-12);
  assert.ok(cutsB[i].muzzleJumpM<1e-12);
}
const hold = a.frames.filter((x) => !x.mode && [13, 17, 19].includes(x.frame));
for (const x of hold.slice(1)) {
  assert.deepEqual(x.receipt.carry, hold[0].receipt.carry);
  assert.deepEqual(x.raw.nodes, hold[0].raw.nodes);
}
for (const u of a.ui) {
  assert.equal(u.status, "PASS");
  assert.equal(u.paused.carry.active, true);
  assert.deepEqual(u.paused.carry, u.held.carry);
  assert.equal(u.expired.burst.visible, false);
}
const encoded = [];
for (const path of [
  resolve(candidateArg, "single-rig-preview.mp4"),
  resolve(controlArg, "single-rig-preview.mp4"),
]) {
  const stream = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-count_frames",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height,nb_read_frames,r_frame_rate",
        "-of",
        "json",
        path,
      ],
      { encoding: "utf8" },
    ),
  ).streams[0];
  assert.equal(Number(stream.nb_read_frames), 79);
  assert.equal(stream.r_frame_rate, "30/1");
  encoded.push(stream);
}
const hash = (b) => createHash("sha256").update(b).digest("hex");
const report = {
  status: "PASS_PARENT_PAIRED_CHECKS",
  independentReview: "Separate independent review70 required; this is same-author paired verification",
  pairedRows: 81,
  liveRows: live,
  protectedTransformMaxResidual: bodyGap,
  outsideBridgeNativeMaxResidual: nativeGap,
  clockActionMaxResidual: clockActionGap,
  cutJumps: cutsA.map((x,i)=>({wallTime:x.wallTime,candidateM:x.muzzleJumpM,controlM:cutsB[i].muzzleJumpM})),
  pausedCarryFrames: [13, 17, 19],
  encoded,
  reportSha256: {
    candidate: hash(
      await readFile(resolve(candidateArg, "render-report.json")),
    ),
    control: hash(await readFile(resolve(controlArg, "render-report.json"))),
  },
  limits: [
    "Same-author paired audit against frozen67 pose carry; independent source/raw/encoded review separate",
    "Sampled pose continuity only; no C1/velocity/contact/aim/art/G1 approval",
    "Rendered with explicit time steps and SwiftShader, no hardware performance claim",
  ],
};
await writeFile(resolve(outArg), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report));
