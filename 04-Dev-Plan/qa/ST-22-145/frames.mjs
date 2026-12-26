import { measure } from "../ST-22-140/velocity.mjs";

// Use the original window's validation, including numeric overflow checks.
// Positions 0 and 1 establish the velocity just before Jump.
export function frames(positions, dt) {
  measure(positions, dt);
  const step = (i) =>
    positions[i].map((value, axis) => value - positions[i - 1][axis]);
  let previous = step(1);
  const result = [];
  for (let i = 2; i < positions.length; i++) {
    const current = step(i);
    const delta = current.map((value, axis) => value - previous[axis]);
    result.push({
      frame: i - 1,
      mm: Math.hypot(...current) * 1000,
      change: (Math.hypot(...delta) * 1000) / dt,
    });
    previous = current;
  }
  return result;
}
