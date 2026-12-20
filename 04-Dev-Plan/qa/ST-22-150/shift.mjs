// Move a fraction of Run's first tick to the second without retiming fades.
export function shift(mixer, dt, runAction, frame, r) {
  if (frame !== 1 && frame !== 2)
    throw new RangeError("Expected Jump frame 1 or 2");
  if (!Number.isFinite(r) || r < 0 || r > 1)
    throw new RangeError("r must be in [0, 1]");
  const original = runAction.timeScale;
  try {
    runAction.timeScale = original * (frame === 1 ? 1 - r : 1 + r);
    mixer.update(dt);
  } finally {
    runAction.timeScale = original;
  }
}
