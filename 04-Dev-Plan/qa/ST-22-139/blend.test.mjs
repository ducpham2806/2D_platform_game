import assert from "node:assert/strict";
import test from "node:test";
import { advance } from "./blend.mjs";

test("reversing after 1–5 Run frames at 60 Hz continues from the current weight", () => {
  const dt = 1 / 60;
  const step = dt / 0.085;
  let weight = 0;
  for (let frames = 1; frames <= 5; frames++) {
    weight = advance(weight, true, dt);
    assert.ok(Math.abs(weight - frames * step) < 1e-12);
    const reversed = advance(weight, false, dt);
    assert.ok(Math.abs(reversed - (frames - 1) * step) < 1e-12);
    assert.ok(Math.abs(advance(reversed, true, dt) - weight) < 1e-12);
  }
});

test("paused frames preserve a partial blend in either direction", () => {
  assert.equal(advance(0.4, true, 0), 0.4);
  assert.equal(advance(0.4, false, 0), 0.4);
});

test("both endpoints are reached in 85 ms and remain stable", () => {
  for (const run of [false, true]) {
    const target = Number(run);
    assert.equal(advance(1 - target, run, 0.085), target);
    assert.equal(advance(0.5, run, 1), target);
    assert.equal(advance(target, run, 1 / 60), target);
  }
});
