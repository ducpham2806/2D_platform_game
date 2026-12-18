/** Finite review-only local quaternion pose carry; injected frozen coordinator owns clocks/plan/events. */
export function createPoseCarryReviewPlayer(T,gltf,scenario={},deps={}){
 const {createRetriggerReviewPlayer,createShootOverlayPlayer,clockAPI,cloneSkeleton}=deps;
 if(T.REVISION!=='170'||typeof createRetriggerReviewPlayer!=='function'||typeof clockAPI?.blendEnvelope!=='function')throw Error('Missing pinned coordinator/clock dependencies');
 const cfg={bridgeMode:'pose-carry',bridgeDurationSeconds:.12,aimWindowStartSeconds:.13,fireTimeSeconds:.18,policy:'restart',rotationMask:['ArmR.quaternion','ForearmR.quaternion'],...scenario};
 if(!['hard-restart','pose-carry'].includes(cfg.bridgeMode)||cfg.policy!=='restart'||!Number.isFinite(cfg.bridgeDurationSeconds)||!Number.isFinite(cfg.aimWindowStartSeconds)||!Number.isFinite(cfg.fireTimeSeconds)||cfg.fireTimeSeconds<=0||cfg.aimWindowStartSeconds>cfg.fireTimeSeconds||cfg.bridgeDurationSeconds<=0||cfg.aimWindowStartSeconds<=0||cfg.bridgeDurationSeconds>cfg.aimWindowStartSeconds)throw Error('Expected restart mode and finite carry duration ending before aim window');
 if(!Array.isArray(cfg.rotationMask)||cfg.rotationMask.length!==2||[...cfg.rotationMask].sort().join('|')!=='ArmR.quaternion|ForearmR.quaternion')throw Error('Expected exact two-rotation mask');
 const coordinator=createRetriggerReviewPlayer(T,gltf,cfg,{createShootOverlayPlayer,clockAPI,cloneSkeleton}),nodes=new Map(),records=new Map();
 for(const actor of coordinator.actors){const names=['ArmR','ForearmR'],pair=names.map(n=>actor.scene.getObjectByName(n));if(pair.some(n=>!n))throw Error('Missing masked joints');nodes.set(actor,pair);}
 function world(actor){actor.scene.updateMatrixWorld(true);actor.scene.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});}
 function carry(actor,t){const record=records.get(actor.id);if(!record?.enabled||t<record.startSeconds||t>=record.endSeconds)return {record:record??null,active:false,alpha:1,weight:0};const alpha=clockAPI.blendEnvelope('quintic',(t-record.startSeconds)/cfg.bridgeDurationSeconds),pair=nodes.get(actor);for(let i=0;i<pair.length;i++){if(t===record.startSeconds)pair[i].quaternion.fromArray(record.capturedLocalQuaternions[i]);else pair[i].quaternion.slerpQuaternions(new T.Quaternion().fromArray(record.capturedLocalQuaternions[i]),pair[i].quaternion.clone(),alpha);}world(actor);return {record,active:true,alpha,weight:1-alpha};}
 // All cloned helpers already exist. Snapshot only character nodes, before callers attach any FX.
 for(const shot of coordinator.plan.shots){const actor=coordinator.actors.find(a=>a.plan===shot),s=shot.actualStartSeconds,positive=shot.effectiveEndSeconds>s;
  const outgoing=positive?coordinator.plan.shots.findLast(q=>q.actualStartSeconds<s&&q.effectiveEndSeconds>=s&&q.effectiveEndSeconds>q.actualStartSeconds&&q.nominalEndSeconds>s):null;
  const prior=outgoing?coordinator.actors.find(a=>a.plan===outgoing):null;
  let capturedLocalQuaternions=null;
  if(prior){prior.player.sample(s);carry(prior,s);capturedLocalQuaternions=nodes.get(prior).map(n=>n.quaternion.toArray());}
  records.set(shot.id,{id:shot.id,sourceId:outgoing?.id??null,startSeconds:s,endSeconds:s+cfg.bridgeDurationSeconds,durationSeconds:cfg.bridgeDurationSeconds,enabled:cfg.bridgeMode==='pose-carry'&&!!prior,reason:!positive?'zero-effective-interval':!prior?'no-active-outgoing-shot':cfg.bridgeMode==='hard-restart'?'hard-restart-control':'carry-outgoing-corrected-pose',capturedAtGlobalSeconds:prior?s:null,capturedLocalQuaternions});
 }
 function finish(receipt){const actor=coordinator.getActiveActor(),state=carry(actor,receipt.elapsedFromFade);coordinator.rootGroup.updateMatrixWorld(true);return {...receipt,bridgeMode:cfg.bridgeMode,bridgeDurationSeconds:cfg.bridgeDurationSeconds,bridgeActive:state.active,bridgeAlpha:state.alpha,bridgeWeight:state.weight,bridgeSourceId:state.record?.sourceId??null,activeBridge:state.record,nativeOverlayWeight:receipt.overlayWeight,poseCarrySpace:'two-local-quaternions-post-native-mixer',continuityClaim:cfg.bridgeMode==='pose-carry'?'finite-sampled-C0-only; no velocity/C1 claim':'hard-restart diagnostic; no C0 guarantee'};}
 function sample(t){return finish(coordinator.sample(t));}
 function resetIncremental(){return finish(coordinator.resetIncremental());}
 function advance(dt){return finish(coordinator.advance(dt));}
 function sampleActorContinuation(id,t){if(!Number.isFinite(t))throw Error('Expected finite global time');const actor=id===null?coordinator.baseActor:coordinator.actors.find(a=>a.id===id);if(!actor)throw Error('Unknown actor ID');const native=actor.player.sample(t),state=carry(actor,t);world(actor);return {native,bridgeActive:state.active,bridgeAlpha:state.alpha,bridgeWeight:state.weight,actor};}
 sample(0);
 return {...coordinator,sample,resetIncremental,advance,sampleActorContinuation,scenario:{...coordinator.scenario,bridgeMode:cfg.bridgeMode,bridgeDurationSeconds:cfg.bridgeDurationSeconds,aimWindowStartSeconds:cfg.aimWindowStartSeconds},bridgeRecords:[...records.values()],coordinator};
}
