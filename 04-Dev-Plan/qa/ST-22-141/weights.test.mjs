import assert from "node:assert/strict";
import test from "node:test";
import { handoff, release } from "./weights.mjs";

test("Run falls monotonically from its current weight to zero in 85 ms", () => {
  for (const a of [0, 0.25, 0.5, 0.75, 1]) {
    for (const initial of [0, 0.25, 0.8, 1]) {
      assert.equal(release(initial, 0, a), initial);
      assert.equal(release(initial, 0.0425, a), initial * 0.5 * (1 + a / 2));
      assert.equal(release(initial, 0.085, a), 0);
      let previous = initial;
      for (let ms = 0; ms <= 100; ms++) {
        const run = release(initial, ms / 1000, a);
        assert.ok(run >= 0 && run <= previous);
        previous = run;
      }
    }
  }
});

test("handoff fades both outgoing clips linearly and keeps the mix normalized", () => {
  for (const r of [0, 0.25, release(0.8, 1 / 60, 0.75), 1]) {
    let previous = handoff(r, 0);
    assert.deepEqual(previous, { run: r, idle: 1 - r, target: 0 });
    assert.deepEqual(handoff(r, 0.0425), {
      run: r / 2,
      idle: (1 - r) / 2,
      target: 0.5,
    });
    assert.deepEqual(handoff(r, 0.085), { run: 0, idle: 0, target: 1 });
    for (let ms = 1; ms <= 100; ms++) {
      const mix = handoff(r, ms / 1000);
      assert.ok(mix.run <= previous.run && mix.idle <= previous.idle);
      assert.ok(mix.target >= previous.target && mix.target <= 1);
      assert.ok(
        Math.abs(mix.run + mix.idle + mix.target - 1) <= Number.EPSILON,
      );
      previous = mix;
    }
  }
});
