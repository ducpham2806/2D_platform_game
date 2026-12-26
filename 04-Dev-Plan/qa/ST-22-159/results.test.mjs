import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url))).rows;
const rows = read("./results.json");
const key = ({ source, hold, gap, cut }) => [source, hold, gap, cut].join("/");

test("each rig covers every Run, Idle and Jump prefix once", () => {
  const expected = new Set();
  for (const source of ["runtime", "draft"])
    for (let hold = 1; hold <= 5; hold++)
      for (let gap = 1; gap <= 6; gap++)
        for (let cut = 1; cut <= 5; cut++)
          expected.add(key({ source, hold, gap, cut }));
  for (const row of rows) {
    assert([row.hold, row.gap, row.cut].every(Number.isInteger));
    assert(expected.delete(key(row)), key(row));
  }
  assert.equal(expected.size, 0);
});

test("live repeats ST158 and every curve starts in the same Dash pose sample", () => {
  const prior = new Map(
    read("../ST-22-158/results.json").map((r) => [key(r), r.dash]),
  );
  for (const row of rows) {
    const id = key(row);
    assert.deepEqual(row.live.slice(0, 7), prior.get(id), id);
    assert.deepEqual(row.smooth85[0], row.live[0], id);
    assert.deepEqual(row.smooth100[0], row.live[0], id);
  }
});

test("finite motion and complementary weights through the frame after full Jump", () => {
  for (const row of rows) {
    for (const variant of ["live", "smooth85", "smooth100"]) {
      const samples = row[variant];
      const name = key(row) + "/" + variant;
      assert.deepEqual(
        samples.map((s) => s.step),
        [12, 13, 14, 15, 16, 17, 18, 19],
        name,
      );
      assert.equal(samples.find((s) => s.jumpWeight === 1)?.step, 18, name);
      for (const s of samples) {
        const id = name + "/" + s.step;
        assert.equal(s.clip, s.step === 12 ? "Dash" : "Jump", id);
        for (const value of [s.mm, s.dv, s.jumpWeight, s.dashWeight])
          assert(Number.isFinite(value) && value >= 0, id);
        const duration = variant === "smooth100" ? 100 : 85;
        const t = Math.min(1, ((s.step - 12) * 1000) / (60 * duration));
        const expected = variant === "live" ? t : t * t * (3 - 2 * t);
        assert(s.jumpWeight <= 1 && s.dashWeight <= 1, id);
        assert(Math.abs(s.jumpWeight - expected) < 1e-5, id);
        assert(Math.abs(s.dashWeight - (1 - expected)) < 1e-5, id);
        if (s.step >= 18) {
          assert.equal(s.jumpWeight, 1, id);
          assert.equal(s.dashWeight, 0, id);
        }
      }
    }
  }
});
