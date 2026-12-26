import { handoff } from "../ST-22-141/weights.mjs";

// Match the linear onset and reduce the final slope to 1 - c.
export function ease(runAtInterrupt, elapsed, c) {
  if (!Number.isFinite(c) || c < 0 || c > 1)
    throw new RangeError("c must be in [0, 1]");
  const base = handoff(runAtInterrupt, elapsed);
  const u = base.target;
  if (c === 0 || u <= 0.5 || u === 1) return base;
  const x = 2 * u - 1;
  const target = u + (c * x * x * (1 - x)) / 2;
  const remaining = 1 - target;
  return {
    run: runAtInterrupt * remaining,
    idle: (1 - runAtInterrupt) * remaining,
    target,
  };
}
