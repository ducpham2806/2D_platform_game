// Restore the incoming clip before reset(). Leave any other active fade alone.
export function restoreEach(run, idle, base, nextClip) {
  if (!run.enabled || nextClip === "Run") run.weight = base[0];
  if (!idle.enabled || nextClip === "Idle") idle.weight = base[1];
}
