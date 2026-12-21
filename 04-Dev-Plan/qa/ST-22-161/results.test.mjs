import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const { rows } = JSON.parse(
  readFileSync(new URL("results.json", import.meta.url)),
);
const key = ({ source, fire }) => [source, fire].join("/");

test("each rig fires once at every requested recovery step", () => {
  const expected = new Set();
  for (const source of ["runtime", "draft"])
    for (let fire = 13; fire <= 19; fire++)
      expected.add([source, fire].join("/"));
  assert.equal(rows.length, expected.size);
  for (const row of rows) {
    assert(Number.isInteger(row.fire) && expected.delete(key(row)), key(row));
    assert.deepEqual(
      row.frames.map((f) => f.age),
      [0, 1, 2, 3, 4, 5],
      key(row),
    );
  }
  assert.equal(expected.size, 0);
});

test("Shoot outlasts the 90 ms flash and opacity falls from the firing tick", () => {
  for (const row of rows) {
    for (const frame of row.frames) {
      const id = key(row) + "/" + frame.age;
      const remaining = Math.max(0, 0.09 - (frame.age + 1) / 60);
      assert.equal(frame.clip, "Shoot", id);
      assert.equal(frame.visible, remaining > 0, id);
      assert(
        Number.isFinite(frame.opacity) &&
          frame.opacity >= 0 &&
          frame.opacity <= 1,
        id,
      );
      assert(Math.abs(frame.opacity - remaining / 0.09) < 1e-12, id);
    }
  }
});

test("flash tracks Muzzle while the bolt keeps its launch anchor and rejoins logic", () => {
  for (const row of rows) {
    for (const f of row.frames) {
      const id = key(row) + "/" + f.age;
      assert.equal(f.socketMM, 0, id);
      assert.equal(f.barrelDriftMM, 0, id);
      for (const gap of [f.boltGapMM, f.logicGapMM])
        assert(Number.isFinite(gap) && gap >= 0, id);
      if (f.age >= 4) assert.equal(f.logicGapMM, 0, id);
    }
  }
});

test("bolt centers follow the original launch point, not the animated socket", () => {
  for (const row of rows) {
    const start = row.frames[0].muzzle;
    for (const f of row.frames) {
      const id = key(row) + "/" + f.age;
      assert.deepEqual(f.launch, start, id);
      // New bolts already advanced one 60 Hz step when the view samples them.
      const t = Math.min(1, ((f.age + 1) * 14) / 60);
      for (let i = 0; i < 3; i++) {
        const expected = start[i] + t * (f.logic[i] - start[i]);
        assert(Math.abs(f.center[i] - expected) < 1e-9, id);
      }
    }
  }
});
