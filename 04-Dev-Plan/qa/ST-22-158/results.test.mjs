import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const { rows } = read("./results.json");
const key = ({ source, hold, gap, cut }) => [source, hold, gap, cut].join("/");
const branches = ["still", "dash"];

test("both rigs cover all 150 prefixes exactly once", () => {
  const expected = new Set();
  for (const source of ["runtime", "draft"])
    for (let hold = 1; hold <= 5; hold++)
      for (let gap = 1; gap <= 6; gap++)
        for (let cut = 1; cut <= 5; cut++)
          expected.add(key({ source, hold, gap, cut }));
  assert.equal(rows.length, expected.size);
  for (const row of rows) {
    assert([row.hold, row.gap, row.cut].every(Number.isInteger));
    assert(expected.delete(key(row)), key(row));
  }
});

test("paired traces stay finite and return to full Jump by step 18", () => {
  for (const row of rows) {
    for (const branch of branches) {
      const samples = row[branch];
      assert.deepEqual(
        samples.map((s) => s.step),
        [12, 13, 14, 15, 16, 17, 18],
      );
      for (const s of samples) {
        const id = [key(row), branch, s.step].join("/");
        assert.equal(
          s.clip,
          branch === "dash" && s.step === 12 ? "Dash" : "Jump",
          id,
        );
        for (const n of [s.mm, s.dv, s.jumpWeight, s.dashWeight])
          assert(Number.isFinite(n) && n >= 0, id);
        assert(s.jumpWeight <= 1 && s.dashWeight <= 1, id);
        assert(Math.abs(s.jumpWeight + s.dashWeight - 1) < 1e-5, id);
        if (branch === "still" || s.step === 18) {
          assert.equal(s.jumpWeight, 1, id);
          assert.equal(s.dashWeight, 0, id);
        }
      }
    }
  }
});

test("Kai 1/1/5 matches the two recorded ST157 tracks", () => {
  const tracks = read("../ST-22-157/frames.json");
  const row = rows.find((r) => key(r) === "runtime/1/1/5");
  for (const [i, branch] of branches.entries()) {
    for (const sample of row[branch]) {
      const ref = tracks[i].find((s) => s.step === sample.step);
      assert.equal(sample.clip, ref.clip);
      for (const metric of ["mm", "dv"]) {
        assert(
          Math.abs(sample[metric] - ref[metric]) <= 0.001,
          [branch, sample.step, metric].join("/"),
        );
      }
    }
  }
});
