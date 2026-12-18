import assert from "node:assert/strict";

// Differentiate the quadratic at t₀. With only interior samples the
// coefficients are (-5, 8, -3) / (2 dt). The end stencil has negative dt.
function derivative(frames, interior, field) {
  const dt = frames[1].t - frames[0].t;
  const i = interior ? 1 : 0;
  for (let j = 1; j <= i + 2; j++) {
    assert(Math.abs((frames[j].t - frames[j - 1].t) / dt - 1) < 1e-8);
  }
  const a = frames[i][field];
  const b = frames[i + 1][field];
  const c = frames[i + 2][field];
  assert(a.length === b.length && b.length === c.length);
  const w = interior ? 3 : 1;
  return (k) => ((2 + w) * (b[k] - a[k]) - w * (c[k] - b[k])) / (2 * dt);
}

export function velocity(frames, interior) {
  return [0, 1, 2].map(derivative(frames, interior, "ankle"));
}

export function measure(start, end, interior, rightIds) {
  const length = start[0].xyz.length;
  assert(length === end[0].xyz.length && length % 3 === 0);
  const a = derivative(start, interior, "xyz");
  const b = derivative(end, interior, "xyz");
  const delta = (k) => a(k) - b(k);
  const jumps = [];
  let body = 0;
  for (let k = 0; k < length; k += 3) {
    const jump = 1000 * Math.hypot(delta(k), delta(k + 1), delta(k + 2));
    jumps.push(jump);
    body = Math.max(body, jump);
  }
  let right = 0;
  for (const id of rightIds) {
    assert(Number.isInteger(id) && id >= 0 && id < jumps.length);
    right = Math.max(right, jumps[id]);
  }
  const first = velocity(start, interior);
  const last = velocity(end, interior);
  const ankle = 1000 * Math.hypot(...first.map((v, k) => v - last[k]));
  return { body, right, ankle, jumps };
}
