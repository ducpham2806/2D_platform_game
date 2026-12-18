import { measure } from "../ST-22-140/velocity.mjs";

// Two pre-release positions, gap Idle frames, then eight Jump frames.
export function windows(positions, dt, gap) {
  if (!Number.isInteger(gap) || gap < 1 || gap > 6) {
    throw new RangeError("Expected 1 to 6 Idle frames");
  }
  if (!Array.isArray(positions) || positions.length !== gap + 10) {
    throw new TypeError("Expected exactly gap + 10 positions");
  }

  // Each slice includes two samples to establish the incoming velocity.
  const release = measure(positions.slice(0, 10), dt);
  const jump = measure(positions.slice(gap), dt);
  // The windows overlap for every allowed gap, so their union covers all steps.
  const whole = {
    peakMm: Math.max(release.peakMm, jump.peakMm),
    peakChange: Math.max(release.peakChange, jump.peakChange),
  };
  return { release, jump, whole };
}
