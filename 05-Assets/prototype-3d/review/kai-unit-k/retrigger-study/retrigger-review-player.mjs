/** Finite review-only Shoot retriggers. No runtime integration, I/O, effects or copied blend/mask policy. */
export function planRetriggers(requests,duration,policy,options={}){
 const {maxRequests=8,fireTimeSeconds=.18,flashEndSeconds=.38}=options;
 if(!Array.isArray(requests)||!Number.isFinite(duration)||duration<=0||!['restart','queue'].includes(policy))throw Error('Invalid request list, shot duration or policy');
 if(!Number.isInteger(maxRequests)||maxRequests<1||maxRequests>64||requests.length>maxRequests)throw Error('Bounded request limit exceeded');
 if(!Number.isFinite(fireTimeSeconds)||!Number.isFinite(flashEndSeconds)||fireTimeSeconds<0||flashEndSeconds<=fireTimeSeconds||flashEndSeconds>duration)throw Error('Invalid fire/flash window');
 const unique=[],seen=new Map();let previous=-Infinity;
 for(const r of requests){if(!r||typeof r.id!=='string'||!r.id.trim()||r.id.length>64||!Number.isFinite(r.time)||r.time<0||r.time<previous)throw Error('Expected stable nonempty IDs and finite sorted nonnegative times');previous=r.time;if(seen.has(r.id)){if(seen.get(r.id)!==r.time)throw Error('Conflicting duplicate request ID');continue;}seen.set(r.id,r.time);unique.push({id:r.id,requestTimeSeconds:r.time,inputOrder:unique.length});}
 const shots=[];let priorEnd=0;
 for(const r of unique){const actualStartSeconds=policy==='queue'?Math.max(r.requestTimeSeconds,priorEnd):r.requestTimeSeconds,nominalEndSeconds=actualStartSeconds+duration;if(!Number.isFinite(nominalEndSeconds)||!Number.isFinite(actualStartSeconds+flashEndSeconds))throw Error('Shot time overflow');shots.push({...r,actualStartSeconds,nominalEndSeconds});priorEnd=nominalEndSeconds;}
 for(let i=0;i<shots.length;i++){const s=shots[i],effectiveEndSeconds=policy==='restart'?Math.min(s.nominalEndSeconds,shots[i+1]?.actualStartSeconds??Infinity):s.nominalEndSeconds,nominalFireSeconds=s.actualStartSeconds+fireTimeSeconds,nominalFlashEndSeconds=s.actualStartSeconds+flashEndSeconds,fireAllowed=nominalFireSeconds<effectiveEndSeconds;s.effectiveEndSeconds=effectiveEndSeconds;s.cancelled=effectiveEndSeconds<s.nominalEndSeconds;s.cancelTimeSeconds=s.cancelled?effectiveEndSeconds:null;s.delaySeconds=s.actualStartSeconds-s.requestTimeSeconds;s.nominalFireSeconds=nominalFireSeconds;s.nominalFlashEndSeconds=nominalFlashEndSeconds;s.fireAllowed=fireAllowed;s.effectiveFlashStartSeconds=fireAllowed?nominalFireSeconds:null;s.effectiveFlashEndSeconds=fireAllowed?Math.min(nominalFlashEndSeconds,effectiveEndSeconds):null;s.fireStatus=fireAllowed?'scheduled':'suppressed';s.suppressionReason=fireAllowed?null:'replacement-before-or-at-fire';}
 const fireLedger=shots.map(s=>({id:s.id,timeSeconds:s.nominalFireSeconds,status:s.fireStatus,reason:s.suppressionReason}));
 return {policy,durationSeconds:duration,maxRequests,duplicateRequestsRemoved:requests.length-unique.length,ordering:'replacement-before-fire-at-equal-time',shots,fireLedger};
}
export function eventsBetween(plan,a,b){
 if(!plan||!Array.isArray(plan.fireLedger)||!Number.isFinite(a)||!Number.isFinite(b)||b<a)throw Error('Expected finite ordered event interval');
 return plan.fireLedger.filter(e=>e.status==='scheduled'&&e.timeSeconds>a&&e.timeSeconds<=b).map(e=>({...e}));
}
export function createRetriggerReviewPlayer(T,gltf,scenario={},deps={}){
 const {createShootOverlayPlayer,clockAPI,cloneSkeleton}=deps;
 if(T.REVISION!=='170'||typeof createShootOverlayPlayer!=='function'||typeof clockAPI?.createRetimedTransitionPlayer!=='function'||typeof cloneSkeleton!=='function'||!gltf?.scene||!Array.isArray(gltf.animations))throw Error('Missing pinned Three/helper/clock/skeleton dependencies');
 const cfg={sourceClip:'Fall',targetClip:'Land',shootClip:'Shoot',sourcePhaseSeconds:.6,fadeSeconds:.36,envelope:'quintic',maxTargetClockAtFadeEndSeconds:.18,catchUpSeconds:.12,retiming:true,plantTimeSeconds:.30000001192092896,overlayFadeInSeconds:.06,overlayFadeOutSeconds:.08,overlayMode:'right-arm',rotationMask:['ArmR.quaternion','ForearmR.quaternion'],fireTimeSeconds:.18,flashEndSeconds:.38,maxRequests:8,policy:'restart',requests:[{id:'A',time:.24},{id:'B',time:.44}],...scenario};
 if(cfg.overlayMode!=='right-arm'||cfg.envelope!=='quintic'||cfg.retiming!==true)throw Error('Review requires right-arm/quintic/retimed base');
 const clip=gltf.animations.find(c=>c.name===cfg.shootClip);if(!clip)throw Error('Missing Shoot clip');
 const plan=planRetriggers(cfg.requests,clip.duration,cfg.policy,cfg),rootGroup=new T.Group();rootGroup.name='RetriggerReview_'+cfg.policy;
 const actors=[];
 function rig(id,shot){const root=cloneSkeleton(gltf.scene);if(root===gltf.scene)throw Error('cloneSkeleton must return an independent root');const data={...gltf,scene:root},player=shot?createShootOverlayPlayer(T,data,{...cfg,overlayTriggerSeconds:shot.actualStartSeconds},clockAPI):clockAPI.createRetimedTransitionPlayer(T,data,cfg),actor={id,kind:shot?'shot':'base',root,scene:root,gltf:data,player,plan:shot??null,request:shot?{id:shot.id,time:shot.requestTimeSeconds}:null};actors.push(actor);rootGroup.add(root);return actor;}
 const baseActor=rig(null,null);for(const shot of plan.shots)rig(shot.id,shot);
 let activeActor=baseActor,incrementalElapsed=0;
 function sample(t){
  if(!Number.isFinite(t))throw Error('Expected finite elapsed');
  const selected=plan.shots.findLast(s=>t>=s.actualStartSeconds&&t<s.effectiveEndSeconds),actor=selected?actors.find(a=>a.plan===selected):baseActor;activeActor=actor;
  for(const a of actors)a.root.visible=a===actor;
  const helper=actor.player.sample(t),flashVisible=!!selected&&selected.fireAllowed&&t>=selected.effectiveFlashStartSeconds&&t<selected.effectiveFlashEndSeconds;
  rootGroup.updateMatrixWorld(true);
  return {...helper,elapsedFromFade:t,policy:plan.policy,activeId:selected?.id??null,activeRequestId:selected?.id??null,selectedActorKind:actor.kind,pendingIds:plan.shots.filter(s=>s.requestTimeSeconds<=t&&s.actualStartSeconds>t).map(s=>s.id),plan,activePlan:selected??null,helper,baseAlpha:helper.baseAlpha??helper.alpha,overlayWeight:selected?helper.overlayWeight:0,shootElapsed:selected?helper.shootElapsed:null,shootClipTime:selected?helper.shootClipTime:null,sourceClipTime:helper.sourceClipTime,targetClipTime:helper.targetClipTime,targetClockUnclamped:helper.targetClockUnclamped,nominalFlashVisible:selected?helper.flashVisible:false,flashVisible,fxTime:flashVisible?t-selected.nominalFireSeconds:0,nominalFireSeconds:selected?.nominalFireSeconds??null,nominalFlashEndSeconds:selected?.nominalFlashEndSeconds??null,effectiveFlashStartSeconds:selected?.effectiveFlashStartSeconds??null,effectiveFlashEndSeconds:selected?.effectiveFlashEndSeconds??null,fireLedger:plan.fireLedger.map(e=>({...e,occurred:e.status==='scheduled'&&e.timeSeconds<=t}))};
 }
 function resetIncremental(){incrementalElapsed=0;return {...sample(0),events:[]};}
 function advance(dt){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(incrementalElapsed+dt))throw Error('Expected finite nonnegative delta');const previous=incrementalElapsed;incrementalElapsed+=dt;return {...sample(incrementalElapsed),events:eventsBetween(plan,previous,incrementalElapsed)};}
 sample(0);
 return {rootGroup,root:rootGroup,group:rootGroup,actors,baseActor,plan,scenario:{...cfg,requests:cfg.requests.map(r=>({...r})),rotationMask:[...cfg.rotationMask]},sample,resetIncremental,advance,eventsBetween:(a,b)=>eventsBetween(plan,a,b),getActiveActor:()=>activeActor,shootDuration:clip.duration,plantElapsedSeconds:baseActor.player.plantElapsedSeconds,targetEndElapsedSeconds:baseActor.player.targetEndElapsedSeconds,endElapsedSeconds:Math.max(baseActor.player.targetEndElapsedSeconds,...plan.shots.map(s=>s.effectiveEndSeconds)),dispose(){for(const a of actors)a.player.dispose();rootGroup.clear();}};
}
