import assert from "node:assert/strict";

// Two local positions before the command establish the incoming velocity.
// The next eight positions include the command step, numbered 1.
export function peaks(points, dt) {
  assert.equal(points.length, 10);
  assert(Number.isFinite(dt) && dt > 0);
  let previous = points[1].clone().sub(points[0]);
  const result = { mm: -1, dv: -1, mmStep: 1, dvStep: 1 };
  for (let i = 2; i < points.length; i++) {
    const motion = points[i].clone().sub(points[i - 1]);
    const mm = motion.length() * 1000;
    const dv = (motion.distanceTo(previous) * 1000) / dt;
    assert(Number.isFinite(mm) && Number.isFinite(dv));
    if (mm > result.mm) {
      result.mm = mm;
      result.mmStep = i - 1;
    }
    if (dv > result.dv) {
      result.dv = dv;
      result.dvStep = i - 1;
    }
    previous = motion;
  }
  return result;
}
