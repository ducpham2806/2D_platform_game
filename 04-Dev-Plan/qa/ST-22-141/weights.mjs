const duration = 0.085;

function progress(elapsed) {
  return Math.min(1, Math.max(0, elapsed / duration));
}

// Elapsed time is in seconds since Run was released.
export function release(initial, elapsed, a) {
  const u = progress(elapsed);
  return initial * (1 - u) * (1 + a * u);
}

// Restart the clock at interruption and preserve the outgoing Run/Idle ratio.
export function handoff(runAtInterrupt, elapsed) {
  const target = progress(elapsed);
  const remaining = 1 - target;
  return {
    run: runAtInterrupt * remaining,
    idle: (1 - runAtInterrupt) * remaining,
    target,
  };
}
