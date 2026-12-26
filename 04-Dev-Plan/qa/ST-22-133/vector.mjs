import assert from "node:assert/strict";
import { velocity } from "../ST-22-113/metrics.mjs";

function vertexVelocity(frames, interior, offset) {
  // Feed the selected vertex into ST-22-113's three-component stencil.
  return velocity(
    frames.map(({ t, xyz }) => {
      assert(offset + 3 <= xyz.length);
      return { t, ankle: [xyz[offset], xyz[offset + 1], xyz[offset + 2]] };
    }),
    interior,
  );
}

export function jump(start, end, interior, id) {
  assert(Number.isInteger(id) && id >= 0);
  const first = vertexVelocity(start, interior, 3 * id);
  const last = vertexVelocity(end, interior, 3 * id);
  return first.map((value, k) => 1000 * (value - last[k]));
}

export function projection(delta, base) {
  const length = Math.hypot(...base);
  if (length === 0) return null;
  return (
    (delta[0] * base[0] + delta[1] * base[1] + delta[2] * base[2]) / length
  );
}
