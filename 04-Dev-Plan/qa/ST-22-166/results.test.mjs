import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function loadRows(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url))).rows;
}
const rows = loadRows("./results.json");
const dash = loadRows("../ST-22-165/results.json");
const shoot = loadRows("../ST-22-164/results.json");
const fires = [null, 13, 14, 15, 16, 17, 18, 19];
const strengths = [0, 0.125, 0.25, 0.375];
const timings = [null, 4];

function scenario(fire, strength, steps) {
  const matches = rows.filter(
    (r) => r.fire === fire && r.strength === strength && r.steps === steps,
  );
  assert.equal(matches.length, 1, JSON.stringify({ fire, strength, steps }));
  return matches[0];
}

test("Every combination has one uninterrupted replay from frame 6 to 29", () => {
  assert.equal(rows.length, fires.length * strengths.length * timings.length);
  for (const fire of fires) {
    for (const strength of strengths) {
      for (const steps of timings) {
        const { samples } = scenario(fire, strength, steps);
        assert.equal(samples.length, 24);
        for (const [j, f] of samples.entries()) {
          assert.equal(f.i, j + 6);
          const fired = fire !== null && f.i >= fire;
          assert.equal(f.flash, fired && f.i < fire + 5);
          if (fired)
            assert.ok(
              Number.isFinite(f.angle) && f.angle >= 0 && f.angle <= 180,
            );
          else assert.equal(f.angle, null);
        }
      }
    }
  }
});

test("Unmodified replays match ST-22-165 and Shoot angles match ST-22-164", () => {
  for (const fire of fires) {
    const { steps, pathMm, ...base } = scenario(fire, 0, null);
    assert.deepEqual(
      base,
      dash.find((r) => r.fire === fire && r.strength === 0),
    );
    if (fire === null) continue;
    for (const timing of timings) {
      const ref = shoot.find((r) => r.fire === fire && r.steps === timing);
      const replay = scenario(fire, 0, timing);
      for (let age = 0; age <= 10; age++) {
        assert.equal(
          replay.samples[fire - 6 + age].angle,
          ref.samples[age].angle,
        );
      }
    }
  }
});

test("Shoot timing has no effect before input or when no shot is fired", () => {
  for (const r of rows) {
    const idle = scenario(null, r.strength, null);
    const end = r.fire === null ? 24 : r.fire - 6;
    assert.deepEqual(r.samples.slice(0, end), idle.samples.slice(0, end));
    const baseline = scenario(r.fire, 0, r.steps);
    for (const [j, f] of r.samples.entries()) {
      assert.equal(f.clip, baseline.samples[j].clip);
      if (f.i === 6 || f.i >= 18)
        assert.deepEqual(f.local, baseline.samples[j].local);
      if (r.strength && f.i === 12)
        assert.notDeepEqual(f.local, baseline.samples[j].local);
    }
  }
});

test("Alignment, motion peaks and path use the inclusive measurement window", () => {
  for (const r of rows) {
    const window = r.samples.filter(
      (s) => s.i >= 7 && s.i <= (r.fire ?? 19) + 10,
    );
    const shot = window.filter((s) => s.angle !== null);
    assert.equal(r.angle, shot[0]?.angle ?? null);
    assert.equal(
      r.first,
      r.fire === null ? null : shot.findIndex((s) => s.angle < 10),
    );
    for (const f of window) {
      assert.ok(Number.isFinite(f.mm) && f.mm >= 0);
      assert.ok(Number.isFinite(f.deltaV) && f.deltaV >= 0);
    }
    assert.equal(r.peakMm, Math.max(...window.map((s) => s.mm)));
    assert.equal(r.peakDeltaV, Math.max(...window.map((s) => s.deltaV)));
    assert.equal(
      r.pathMm,
      window.reduce((sum, s) => sum + s.mm, 0),
    );
  }
});
