/** Finite velocity-aware local quaternion carry; frozen factories own topology, clocks and events. */
export function createVelocityCarryReviewPlayer(T,gltf,scenario={},deps={}){
 const {createPoseCarryReviewPlayer,clockAPI,velocityMathAPI}=deps;
 const cfg={carryMode:'velocity-carry',bridgeDurationSeconds:.12,captureStepSeconds:1/15360,...scenario};
 if(T.REVISION!=='170'||typeof createPoseCarryReviewPlayer!=='function'||typeof clockAPI?.blendEnvelope!=='function'||typeof velocityMathAPI?.angularOneSided!=='function')throw Error('Missing pinned source/capture dependencies');
 if(!['hard-restart','pose-carry','velocity-carry'].includes(cfg.carryMode)||!Number.isFinite(cfg.captureStepSeconds)||cfg.captureStepSeconds<=0||cfg.captureStepSeconds>1/240)throw Error('Expected supported carry mode and bounded positive capture step');
 const legacy=createPoseCarryReviewPlayer(T,gltf,{...cfg,bridgeMode:cfg.carryMode==='hard-restart'?'hard-restart':'pose-carry'},deps);
 // Controls delegate the frozen ST58 code. Candidate uses only its unmodified coordinator/topology.
 if(cfg.carryMode!=='velocity-carry'){
  const extend=r=>({...r,carryMode:cfg.carryMode,captureStepSeconds:cfg.captureStepSeconds,outgoingAngularVelocities:null,predictedRotationRadians:[0,0]});
  return {...legacy,scenario:{...legacy.scenario,carryMode:cfg.carryMode,captureStepSeconds:cfg.captureStepSeconds},sample:t=>extend(legacy.sample(t)),resetIncremental:()=>extend(legacy.resetIncremental()),advance:dt=>extend(legacy.advance(dt)),sampleActorContinuation:(id,t)=>({...legacy.sampleActorContinuation(id,t),carryMode:cfg.carryMode,outgoingAngularVelocities:null,predictedRotationRadians:[0,0]})};
 }
 const coordinator=legacy.coordinator,nodes=new Map(),records=new Map();
 for(const actor of coordinator.actors){const pair=['ArmR','ForearmR'].map(n=>actor.scene.getObjectByName(n));if(pair.some(n=>!n)){legacy.dispose();throw Error('Missing masked joints');}nodes.set(actor,pair);}
 function world(actor){actor.scene.updateMatrixWorld(true);actor.scene.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});}
 function apply(actor,t){
  const record=records.get(actor.id);
  if(!record?.enabled||t<record.startSeconds||t>=record.endSeconds)return {record:record??null,active:false,alpha:1,weight:0,predictedRotationRadians:[0,0]};
  const elapsed=t-record.startSeconds,alpha=clockAPI.blendEnvelope('quintic',elapsed/record.durationSeconds),pair=nodes.get(actor),angles=[];
  for(let i=0;i<pair.length;i++){
   const omega=record.outgoingAngularVelocities[i],speed=Math.hypot(...omega),angle=speed*elapsed;angles.push(angle);
   if(t===record.startSeconds){pair[i].quaternion.fromArray(record.capturedLocalQuaternions[i]);continue;}
   const incoming=pair[i].quaternion.clone(),prediction=new T.Quaternion().fromArray(record.capturedLocalQuaternions[i]);
   if(speed>0)prediction.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(...omega).multiplyScalar(1/speed),angle));
   pair[i].quaternion.slerpQuaternions(prediction,incoming,alpha);
  }
  world(actor);return {record,active:true,alpha,weight:1-alpha,predictedRotationRadians:angles};
 }
 function continuation(id,t){
  if(!Number.isFinite(t))throw Error('Expected finite global time');
  const actor=id===null?coordinator.baseActor:coordinator.actors.find(a=>a.id===id);if(!actor)throw Error('Unknown actor ID');
  const native=actor.player.sample(t),state=apply(actor,t);world(actor);
  return {native,actor,carryMode:cfg.carryMode,bridgeActive:state.active,bridgeAlpha:state.alpha,bridgeWeight:state.weight,activeBridge:state.record,bridgeSourceId:state.record?.sourceId??null,outgoingAngularVelocities:state.record?.outgoingAngularVelocities??null,predictedRotationRadians:state.predictedRotationRadians,flashSemantics:id===null?'base-no-shoot':'continuation-nominal'};
 }
 try{
  for(const topology of legacy.bridgeRecords){
   const record={...topology,capturedLocalQuaternions:null,outgoingAngularVelocities:null,captureStepRequestedSeconds:cfg.captureStepSeconds,captureStepEffectiveSeconds:null,captureSampleTimesSeconds:null,predictedAtEndRadians:[0,0],angularVelocitySpace:'spatial-parent-frame rad/s; normalized diagnostic copies only'};
   if(record.enabled){
    const prior=coordinator.actors.find(a=>a.id===record.sourceId),s=record.startSeconds,age=s-prior.plan.actualStartSeconds,h=Math.min(cfg.captureStepSeconds,age/4),times=[s,s-h,s-2*h];
    if(!Number.isFinite(h)||h<=0||!(times[2]<times[1]&&times[1]<times[0])||times[2]<prior.plan.actualStartSeconds)throw Error('Outgoing interval below finite capture resolution');
    const samples=times.map(t=>{continuation(prior.id,t);return nodes.get(prior).map(n=>n.quaternion.toArray());});
    record.capturedLocalQuaternions=samples[0];record.outgoingAngularVelocities=samples[0].map((q,i)=>velocityMathAPI.angularOneSided(q,samples[1][i],samples[2][i],h,'left'));
    if(record.outgoingAngularVelocities.some(w=>w.length!==3||!w.every(Number.isFinite)))throw Error('Nonfinite captured angular velocity');
    record.captureStepEffectiveSeconds=h;record.captureSampleTimesSeconds=times;record.predictedAtEndRadians=record.outgoingAngularVelocities.map(w=>Math.hypot(...w)*record.durationSeconds);record.reason='carry-outgoing-corrected-pose-and-finite-angular-velocity';
   }
   records.set(record.id,record);
  }
 }catch(error){legacy.dispose();throw error;}
 function finish(receipt){const actor=coordinator.getActiveActor(),state=apply(actor,receipt.elapsedFromFade);coordinator.rootGroup.updateMatrixWorld(true);return {...receipt,carryMode:cfg.carryMode,bridgeMode:cfg.carryMode,bridgeDurationSeconds:cfg.bridgeDurationSeconds,captureStepSeconds:cfg.captureStepSeconds,bridgeActive:state.active,bridgeAlpha:state.alpha,bridgeWeight:state.weight,bridgeSourceId:state.record?.sourceId??null,activeBridge:state.record,nativeOverlayWeight:receipt.overlayWeight,outgoingAngularVelocities:state.record?.outgoingAngularVelocities??null,predictedRotationRadians:state.predictedRotationRadians,poseCarrySpace:'two-local-quaternions angular-prediction post-native-mixer',continuityClaim:'finite-estimate velocity carry candidate; no general C1/art acceptance',flashSemantics:actor.id===null?'base-no-shoot':'selected-effective'};}
 const sample=t=>finish(coordinator.sample(t));sample(0);
 return {...legacy,sample,resetIncremental:()=>finish(coordinator.resetIncremental()),advance:dt=>finish(coordinator.advance(dt)),sampleActorContinuation:continuation,scenario:{...legacy.scenario,carryMode:cfg.carryMode,captureStepSeconds:cfg.captureStepSeconds},bridgeRecords:[...records.values()],coordinator};
}
