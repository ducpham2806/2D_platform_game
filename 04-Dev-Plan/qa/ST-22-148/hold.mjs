// Hold outgoing clip clocks for one mixer step while Jump and fades advance.
export function tick(mixer, dt, runAction, idleAction, mode) {
  if (!["none", "run", "idle", "both"].includes(mode))
    throw new RangeError("Unknown hold mode");

  const runPaused = runAction.paused;
  const idlePaused = idleAction.paused;
  try {
    if (mode === "run" || mode === "both") runAction.paused = true;
    if (mode === "idle" || mode === "both") idleAction.paused = true;
    mixer.update(dt);
  } finally {
    runAction.paused = runPaused;
    idleAction.paused = idlePaused;
  }
}
