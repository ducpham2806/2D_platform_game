/** Review-only moving-source helper. Pure ES module: no filesystem/network/runtime integration. */
export function blendEnvelope(mode, u) {
  if (mode !== 'linear' && mode !== 'quintic') throw new Error('Expected linear or quintic');
  if (!Number.isFinite(u)) throw new Error('Expected finite envelope phase');
  const x = Math.max(0, Math.min(1, u));
  return mode === 'linear' ? x : x*x*x*(10 + x*(-15 + 6*x));
}
export function createTransitionPlayer(T, gltf, scenario) {
  if (T.REVISION !== '170') throw new Error('Expected Three r170');
  const cfg = { sourceClip:'Fall', targetClip:'Land', sourcePhaseSeconds:0.4, fadeSeconds:0.12, envelope:'quintic', ...scenario };
  if (!Number.isFinite(cfg.sourcePhaseSeconds) || !Number.isFinite(cfg.fadeSeconds) || cfg.fadeSeconds <= 0) throw new Error('Invalid source phase/fade');
  blendEnvelope(cfg.envelope, 0);
  const sourceClip = gltf.animations.find(a => a.name === cfg.sourceClip), targetClip = gltf.animations.find(a => a.name === cfg.targetClip);
  if (!sourceClip || !targetClip || sourceClip.duration <= 0 || targetClip.duration <= 0) throw new Error('Missing valid clips');
  const defaults=[]; gltf.scene.traverse(n => defaults.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]));
  const mixer=new T.AnimationMixer(gltf.scene), source=mixer.clipAction(sourceClip), target=mixer.clipAction(targetClip);
  const mod=(a,b)=>((a%b)+b)%b; let elapsed=0;
  function clear(){ mixer.stopAllAction(); mixer.time=0; for(const[n,p,q,s] of defaults){n.position.copy(p);n.quaternion.copy(q);n.scale.copy(s);} source.reset().setLoop(T.LoopRepeat,Infinity).setEffectiveTimeScale(1);target.reset().setLoop(T.LoopOnce,1).setEffectiveTimeScale(1);source.clampWhenFinished=false;target.clampWhenFinished=true; }
  function weights(t){const alpha=blendEnvelope(cfg.envelope,t/cfg.fadeSeconds); source.setEffectiveWeight(1-alpha);target.setEffectiveWeight(alpha);return alpha;}
  function updateWorld(){gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});}
  function receipt(t){const alpha=blendEnvelope(cfg.envelope,t/cfg.fadeSeconds);return{elapsedFromFade:t,stage:t<0?'moving Fall':t<cfg.fadeSeconds?'blend':'Land only',envelope:cfg.envelope,sourcePhaseSeconds:cfg.sourcePhaseSeconds,fadeSeconds:cfg.fadeSeconds,alpha,sourceWeight:source.getEffectiveWeight(),targetWeight:t<0?0:target.getEffectiveWeight(),sourceClipTime:source.time,targetClipTime:t<0?null:target.time,sourcePaused:source.paused,targetPaused:t<0?false:target.paused,sourceEnabled:source.enabled,targetEnabled:t<0?false:target.enabled,sourceTimeScale:source.getEffectiveTimeScale(),targetTimeScale:target.getEffectiveTimeScale()};}
  function sample(t){if(!Number.isFinite(t))throw new Error('Expected finite elapsedFromFade');clear();elapsed=t;if(t<0){source.time=mod(cfg.sourcePhaseSeconds+t,sourceClip.duration);source.setEffectiveWeight(1).play();mixer.update(0);}else{source.time=mod(cfg.sourcePhaseSeconds,sourceClip.duration);target.time=0;weights(t);source.play();target.play();mixer.update(t);}updateWorld();return receipt(t);}
  function resetIncremental(){clear();elapsed=0;source.time=mod(cfg.sourcePhaseSeconds,sourceClip.duration);target.time=0;weights(0);source.play();target.play();mixer.update(0);updateWorld();return receipt(0);}
  function advance(dt){if(!Number.isFinite(dt)||dt<0)throw new Error('Expected nonnegative delta');elapsed+=dt;weights(elapsed);mixer.update(dt);updateWorld();return receipt(elapsed);}
  sample(0);
  return {sample,resetIncremental,advance,mixer,sourceAction:source,targetAction:target,sourceDuration:sourceClip.duration,targetDuration:targetClip.duration,scenario:{...cfg},dispose(){mixer.stopAllAction();mixer.uncacheRoot(gltf.scene);}};
}
