// Intercept the first Jump transition only. KaiActor fades Idle and starts Jump.
export function prepare(runAction, idleAction) {
  if (!runAction.isRunning()) return false;
  const run = runAction.getEffectiveWeight();
  if (run <= 0) return false;
  const idle = idleAction.getEffectiveWeight();
  const sum = run + idle;
  runAction.setEffectiveWeight(run / sum).fadeOut(0.085);
  idleAction.setEffectiveWeight(idle / sum);
  return true;
}

// Only after both outgoing actions finish. reset() retains the base weight.
export function restore(run, idle, base) {
  if (run.enabled || idle.enabled) return false;
  run.weight = base[0];
  idle.weight = base[1];
  return true;
}
