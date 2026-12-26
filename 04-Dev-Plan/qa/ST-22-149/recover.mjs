// Recover one missed Run tick without accelerating the mixer or its fades.
export function recover(mixer, dt, runAction, frame, mode) {
  if (frame !== 2 && frame !== 3)
    throw new RangeError("Expected Jump frame 2 or 3");
  if (!["second", "third", "split"].includes(mode))
    throw new RangeError("Unknown recovery mode");

  const extra =
    mode === "split" ? 0.5 : Number(frame === (mode === "second" ? 2 : 3));
  const original = runAction.timeScale;
  try {
    runAction.timeScale = original * (1 + extra);
    mixer.update(dt);
  } finally {
    runAction.timeScale = original;
  }
}
