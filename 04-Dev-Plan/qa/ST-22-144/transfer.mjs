import { handoff } from "../ST-22-141/weights.mjs";

// Shift part of the outgoing Run contribution to Idle on the original Jump clock.
export function transfer(runAtInterrupt, elapsed, b) {
  if (!Number.isFinite(b) || b < 0 || b > 1)
    throw new RangeError("b must be in [0, 1]");
  const base = handoff(runAtInterrupt, elapsed);
  if (b === 0) return base;

  const run = base.run * (1 - b * base.target);
  return { run, idle: base.idle + (base.run - run), target: base.target };
}
