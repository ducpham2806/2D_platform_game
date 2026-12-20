import { handoff } from "../ST-22-141/weights.mjs";

// Ease the Jump weight only. Clip clocks and the outgoing ratio stay unchanged.
export function ease(runAtInterrupt, elapsed, c) {
  if (!Number.isFinite(c) || c < 0 || c > 1)
    throw new RangeError("c must be in [0, 1]");
  const base = handoff(runAtInterrupt, elapsed);
  if (c === 0) return base;
  const u = base.target;
  const target = u - c * u * (1 - u);
  const remaining = 1 - target;
  return {
    run: runAtInterrupt * remaining,
    idle: (1 - runAtInterrupt) * remaining,
    target,
  };
}
