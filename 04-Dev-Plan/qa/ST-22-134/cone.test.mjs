import test from "node:test";
import assert from "node:assert/strict";
import { cone } from "./cone.mjs";

function verify(gradients, expectedGap) {
  const { gapDegrees, zeroCount, direction } = cone(gradients);
  assert.ok(Math.abs(gapDegrees - expectedGap) < 1e-10);
  assert.equal(zeroCount, 0);
  assert.ok(Math.abs(Math.hypot(...direction) - 1) < 1e-12);
  for (const [x, y] of gradients)
    assert.ok(x * direction[0] + y * direction[1] < 0);
}

test("wrap across the angle cut and across zero", () => {
  verify(
    [
      [-1, 1],
      [-1, -1],
    ],
    270,
  );
  verify(
    [
      [1, -1],
      [1, 1],
    ],
    270,
  );
});

test("parallel and singleton gradients leave a full turn", () => {
  verify(
    [
      [1, 2],
      [5, 10],
    ],
    360,
  );
  verify([[0, -1]], 360);
});

test("antipodal and surrounding gradients exclude strict descent", () => {
  assert.deepEqual(
    cone([
      [1, 0],
      [-1, 0],
    ]),
    { gapDegrees: 180, zeroCount: 0, direction: null },
  );
  assert.equal(
    cone([
      [1, 0],
      [-1, 1],
      [-1, -1],
    ]).direction,
    null,
  );
});

test("zeros block strict descent without occupying angles", () => {
  assert.deepEqual(
    cone([
      [0, 0],
      [0, 1],
      [1, 0],
    ]),
    { gapDegrees: 270, zeroCount: 1, direction: null },
  );
  assert.deepEqual(
    cone([
      [0, 0],
      [0, 0],
    ]),
    { gapDegrees: 360, zeroCount: 2, direction: null },
  );
});
