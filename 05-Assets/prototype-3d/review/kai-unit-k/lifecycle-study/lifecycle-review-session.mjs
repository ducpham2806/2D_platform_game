/** Monotonic, review-only episode ownership. Cancel is an explicit hard cut, not a game policy. */
export function createLifecycleReviewSession(T,gltf,fitGltf,scenario={},deps={}){
 const {createAimReferenceReviewPlayer,clockAPI,cloneSkeleton}=deps;
 if(T?.REVISION!=='170'||!gltf?.scene||!Array.isArray(gltf.animations)||typeof createAimReferenceReviewPlayer!=='function'||typeof clockAPI?.createRetimedTransitionPlayer!=='function'||typeof cloneSkeleton!=='function')throw Error('Missing pinned lifecycle dependencies');
 const sourceMount=fitGltf?.scene?.getObjectByName('Fit_MuzzleMount'),burst=fitGltf?.animations?.find(c=>c.name==='MuzzleBurst');
 if(!sourceMount||!burst||!gltf.scene.getObjectByName('Muzzle'))throw Error('Missing source Muzzle or fitted effect');
 const cfg={sourceClip:'Fall',targetClip:'Land',sourcePhaseSeconds:.6,fadeSeconds:.36,envelope:'quintic',retiming:true,carryMode:'tapered-velocity-carry',taperPower:3,bridgeDurationSeconds:.12,captureStepSeconds:1/15360,...scenario};
 const rootGroup=new T.Group();rootGroup.name='UnitKLifecycleReviewSession';
 let generation=1,state='active',time=0,base=null,episode=null,activeReceipt=null,baseReceipt=null,lastCancellation=null,lastCleanup=null,releasedMixersTotal=0;
 const stats=m=>({actionsTotal:m.stats.actions.total,actionsInUse:m.stats.actions.inUse,bindingsTotal:m.stats.bindings.total,bindingsInUse:m.stats.bindings.inUse});
 function bundle(kind){
  const b={kind,mixers:[],roots:[],mounts:[],player:null};
  b.T={...T,AnimationMixer:class extends T.AnimationMixer{constructor(root){super(root);b.mixers.push(this);}}};
  b.clone=root=>{const cloned=cloneSkeleton(root);if(cloned===root)throw Error('Expected independent skeleton root');b.roots.push(cloned);return cloned;};
  return b;
 }
 function release(b,reason){
  if(!b)return null;
  const before=b.mixers.map(stats);let disposeError=null;
  try{b.player?.dispose();}catch(error){disposeError=String(error);}
  for(const m of b.mixers){m.stopAllAction();m.uncacheRoot(m.getRoot());}
  for(const a of b.mounts){for(const[n,p,q,s]of a.defaults){n.position.copy(p);n.quaternion.copy(q);n.scale.copy(s);}a.mount.visible=false;a.mount.removeFromParent();}
  for(const root of b.roots)root.removeFromParent();
  b.player?.rootGroup?.clear();b.player?.rootGroup?.removeFromParent();b.player?.nativeReference?.rootGroup?.clear();
  const after=b.mixers.map(stats),result={reason,kind:b.kind,generation,mixerCount:b.mixers.length,mountCount:b.mounts.length,rootCount:b.roots.length,before,after,allMixerCachesEmpty:after.every(s=>Object.values(s).every(v=>v===0)),allMountsDetached:b.mounts.every(a=>a.mount.parent===null&&!a.mount.visible),allClonedRootsDetached:b.roots.every(n=>n.parent===null),disposeError};
  releasedMixersTotal+=b.mixers.length;b.player=null;b.mixers=[];b.mounts=[];b.roots=[];
  return result;
 }
 function makeBase(){
  const b=bundle('base');
  try{const scene=b.clone(gltf.scene),data={...gltf,scene};b.player=clockAPI.createRetimedTransitionPlayer(b.T,data,cfg);b.actor={id:null,kind:'base',role:'session-base',root:scene,scene,player:b.player};return b;}
  catch(error){lastCleanup={parts:[release(b,'base-construction-failure')]};throw error;}
 }
 function makeEpisode(){
  const b=bundle('episode');
  try{
   b.player=createAimReferenceReviewPlayer(b.T,gltf,cfg,{...deps,cloneSkeleton:b.clone});
   // Frozen factories complete all recursive captures before any effect is attached.
   for(const actor of b.player.actors){
    const muzzle=actor.scene.getObjectByName('Muzzle');if(!muzzle)throw Error('Missing actor Muzzle');
    const mount=sourceMount.clone(true);mount.position.set(0,.002,0);mount.visible=false;muzzle.add(mount);
    const defaults=[];mount.traverse(n=>defaults.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]));
    const entry={actor,muzzle,mount,defaults,mixer:null,fx:mount.getObjectByName('UnitK_MuzzleVFX')};b.mounts.push(entry);entry.mixer=new b.T.AnimationMixer(mount);
    if(!entry.fx)throw Error('Missing effect node');
    Object.assign(actor,{muzzle,mount,fx:entry.fx,fxMixer:entry.mixer,fxDefaults:defaults});
   }
   return b;
  }catch(error){lastCleanup={parts:[release(b,'episode-construction-failure')]};throw error;}
 }
 function build(){
  let nextBase=null,nextEpisode=null;
  try{nextBase=makeBase();nextEpisode=makeEpisode();base=nextBase;episode=nextEpisode;rootGroup.add(base.actor.root,episode.player.rootGroup);}
  catch(error){const partial=lastCleanup?.parts?.filter(p=>p.reason.includes('construction-failure'))??[];const parts=[...partial,release(nextEpisode,'build-failure'),release(nextBase,'build-failure')].filter(Boolean);lastCleanup={parts};rootGroup.clear();state='disposed';throw error;}
 }
 function live(){if(state==='disposed')throw Error('Lifecycle session disposed');}
 function guard(expected){live();if(expected!==undefined&&(!Number.isInteger(expected)||expected!==generation))throw Error('Stale lifecycle generation');}
 function checkedTime(t){if(!Number.isFinite(t)||t<time)throw Error('Expected finite monotonic time');}
 function draw(){
  baseReceipt=base.player.sample(time);base.actor.root.visible=state==='cancelled';activeReceipt=null;
  if(episode){activeReceipt=episode.player.sample(time);for(const a of episode.mounts){a.mixer.stopAllAction();for(const[n,p,q,s]of a.defaults){n.position.copy(p);n.quaternion.copy(q);n.scale.copy(s);}a.mount.visible=a.actor===episode.player.getActiveActor()&&activeReceipt.flashVisible;if(a.mount.visible){const action=a.mixer.clipAction(burst).reset().setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();a.mixer.setTime(Math.min(activeReceipt.fxTime,burst.duration));}}}
  rootGroup.updateMatrixWorld(true);
 }
 function getActiveActor(){return state==='disposed'?null:state==='cancelled'?base.actor:episode.player.getActiveActor();}
 function resources(){const bundles=[base,episode].filter(Boolean),mixers=bundles.flatMap(b=>b.mixers);return{ownedMixerCount:mixers.length,ownedClonedRootCount:bundles.reduce((n,b)=>n+b.roots.length,0),ownedMountCount:bundles.reduce((n,b)=>n+b.mounts.length,0),rootChildCount:rootGroup.children.length,visibleActorCount:state==='disposed'?0:[base.actor,...(episode?.player.actors??[])].filter(a=>a.root.visible).length,visibleMountCount:episode?.mounts.filter(a=>a.mount.visible).length??0,mixers:mixers.map(stats),releasedMixersTotal};}
 function snapshotActor(actor){
  if(!actor)return null;actor.scene.updateMatrixWorld(true);actor.scene.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});
  const pos=n=>actor.scene.getObjectByName(n).getWorldPosition(new T.Vector3()).toArray();
  return{id:actor.id,kind:actor.kind,role:actor.role??'candidate',markers:Object.fromEntries(['Muzzle','Pelvis','FootL','FootR'].map(n=>[n,pos(n)])),maskedLocalQuaternions:['ArmR','ForearmR'].map(n=>actor.scene.getObjectByName(n).quaternion.toArray())};
 }
 function fxSnapshot(){
  const actor=getActiveActor();if(!actor?.mount)return{visible:false,clipTime:null,muzzle:null,anchor:null,muzzleForward:null,mountForward:null,forwardOffsetM:null,lateralOffsetM:null,mountAxisDot:null,scale:null};
  const muzzle=actor.muzzle.getWorldPosition(new T.Vector3()),anchor=actor.mount.getWorldPosition(new T.Vector3()),axis=new T.Vector3(0,1,0).transformDirection(actor.muzzle.matrixWorld),forward=new T.Vector3(0,0,1).transformDirection(actor.mount.matrixWorld),delta=anchor.clone().sub(muzzle),offset=delta.dot(axis);
  return{visible:actor.mount.visible,clipTime:actor.mount.visible?Math.min(activeReceipt.fxTime,burst.duration):null,muzzle:muzzle.toArray(),anchor:anchor.toArray(),muzzleForward:axis.toArray(),mountForward:forward.toArray(),forwardOffsetM:offset,lateralOffsetM:delta.addScaledVector(axis,-offset).length(),mountAxisDot:forward.dot(axis),scale:actor.fx.scale.toArray()};
 }
 function receipt(events=[]){return{state,generation,timeSeconds:time,elapsedFromFade:time,activeReceipt,baseReceipt,selectedActor:snapshotActor(getActiveActor()),selectedActorId:getActiveActor()?.id??null,flashVisible:!!activeReceipt?.flashVisible,fx:fxSnapshot(),events,resources:resources(),lastCleanup,lastCancellation};}
 function eventsUntil(t,inclusive){return state==='active'?episode.player.plan.fireLedger.filter(e=>e.status==='scheduled'&&e.timeSeconds>time&&(inclusive?e.timeSeconds<=t:e.timeSeconds<t)).map(e=>({...e,generation})):[];}
 function advance(dt,expectedGeneration){guard(expectedGeneration);if(!Number.isFinite(dt)||dt<0||!Number.isFinite(time+dt))throw Error('Expected finite nonnegative delta');const next=time+dt,events=eventsUntil(next,true);time=next;draw();return receipt(events);}
 function cancelAt(t,expectedGeneration){
  guard(expectedGeneration);checkedTime(t);const events=eventsUntil(t,false);time=t;
  if(state==='active'){
   draw();const outgoing=snapshotActor(getActiveActor());base.player.sample(time);const incoming=snapshotActor(base.actor),distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
   lastCancellation={timeSeconds:time,generation,transition:'explicit-hard-cut-to-same-time-live-base',continuityClaim:'NOT_C0_OR_NATURAL_TRANSITION_ACCEPTANCE',outgoing,incoming,markerJumpM:Object.fromEntries(Object.keys(outgoing.markers).map(n=>[n,distance(outgoing.markers[n],incoming.markers[n])]))};
   lastCleanup={parts:[release(episode,'cancel')]};episode=null;activeReceipt=null;state='cancelled';
  }
  draw();return receipt(events);
 }
 function reset(expectedGeneration){guard(expectedGeneration);const parts=[release(episode,'reset'),release(base,'reset')].filter(Boolean);episode=null;base=null;rootGroup.clear();lastCleanup={parts};lastCancellation=null;activeReceipt=null;baseReceipt=null;generation++;time=0;state='active';build();draw();return receipt();}
 function dispose(){if(state==='disposed')return receipt();const parts=[release(episode,'dispose'),release(base,'dispose')].filter(Boolean);episode=null;base=null;rootGroup.clear();lastCleanup={parts};activeReceipt=null;baseReceipt=null;state='disposed';return receipt();}
 build();draw();
 return{rootGroup,getActiveActor,inspect:()=>receipt(),advance,cancelAt,reset,dispose,getOwnedResources:()=>({mixers:[...(base?.mixers??[]),...(episode?.mixers??[])],clonedRoots:[...(base?.roots??[]),...(episode?.roots??[])],mounts:episode?.mounts.map(a=>a.mount)??[]}),get actors(){return state==='disposed'?[]:[base.actor,...(episode?.player.actors??[])];},get plan(){return episode?.player.plan??null;},get generation(){return generation;},get state(){return state;},get time(){return time;},scenario:{...cfg}};
}
