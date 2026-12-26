import { list, sample, duration, at } from "../ST-22-136/sample.mjs";
import { writeFileSync, openSync, writeSync, closeSync } from "node:fs";
import assert from "node:assert/strict";
import { join } from "node:path";
const out = process.argv[2];
const faces = [];
for (const [offset, { m, i }] of list.entries()) {
  if (i) continue;
  const idx = m.geometry.index.array;
  for (let j = 0; j < idx.length; j += 3) {
    const triangle = [idx[j], idx[j + 1], idx[j + 2]].map((v) => offset + v);
    assert(triangle.every((k) => list[k].m === m && list[k].i === k - offset));
    faces.push(...triangle, m.material.color.getHex());
  }
}
assert.equal(list.length, 6995);
writeFileSync(join(out, "faces.bin"), new Int32Array(faces));
const trials = [8, 16].map((b) => ({
  k: String(b),
  widths: [8, b],
  thigh: 0.2161,
  shin: 0.2139,
}));
const timeline = [];
for (let i = -54; i < 54; i++)
  timeline.push({ part: 0, i, t: (duration * (i < 0 ? 108 + i : i)) / 108 });
for (let i = -48; i <= 48; i++)
  timeline.push({ part: 1, i, t: at(i < 0 ? 1 : 0, Math.abs(i), 256) });
const fd = openSync(join(out, "mesh.bin"), "w");
const sorted = [...new Set(timeline.map((r) => r.t))].sort((a, b) => a - b);
const stats = sorted.map((t) => {
  const pose = sample(t, trials);
  return ["old", "8", "16"].map((k) => {
    const { xyz, ankle } = pose[k];
    assert.equal(xyz.length, 6995 * 3);
    assert.equal(
      writeSync(fd, Buffer.from(xyz.buffer, xyz.byteOffset, xyz.byteLength)),
      xyz.byteLength,
    );
    let peak = 0;
    for (let i = 0; i < xyz.length; i += 3)
      peak = Math.max(
        peak,
        Math.hypot(...[0, 1, 2].map((j) => xyz[i + j] - pose.old.xyz[i + j])),
      );
    return { ankle, peakMm: peak * 1000 };
  });
});
closeSync(fd);
for (const row of timeline) {
  row.frame = sorted.indexOf(row.t);
  if (!row.part || !row.i)
    assert(stats[row.frame].every((v) => v.peakMm === 0));
}
assert(
  stats.some((row) => row[1].peakMm > 0 && row[1].peakMm !== row[2].peakMm),
);
writeFileSync(
  join(out, "timeline.json"),
  JSON.stringify({ duration, timeline, stats }),
);
