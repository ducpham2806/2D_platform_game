/** Independent ST63 raw-source lifecycle movie audit. No Worker/session/renderer imports. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,realpathSync,existsSync,lstatSync} from 'node:fs';
import {resolve,join,dirname,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {WALL,displayState,createCommandOracle} from './lifecycle-oracle.mjs';
const[repoArg,mediaArg,outArg,expectedSha,reportName='lifecycle-render-report.json']=process.argv.slice(2);
assert(repoArg&&mediaArg&&outArg&&/^[0-9a-f]{64}$/.test(expectedSha));
const repo=realpathSync(resolve(repoArg)),media=realpathSync(resolve(mediaArg)),out=resolve(outArg),inside=p=>p===repo||p.startsWith(repo+'/');
for(const p of[out,out.replace(/\.json$/,'.csv')]){assert(p!=='/'&&!inside(p));let a=p;while(!existsSync(a))a=dirname(a);assert(!inside(resolve(realpathSync(a),relative(a,p))));try{const st=lstatSync(p);assert(!st.isSymbolicLink()&&st.isFile()&&st.nlink===1);}catch(e){if(e.code!=='ENOENT')throw e;}}
mkdirSync(dirname(out),{recursive:true});
const sha=b=>createHash('sha256').update(b).digest('hex'),libDir=join(repo,'04-Dev-Plan/qa/ST-22-56/media-review');
const frozenInputs={
 '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb':'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971',
 '05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study/Unit-K-VFX-fit-study.glb':'19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f',
 '04-Dev-Plan/qa/ST-22-61/media-review/taper-carry-math.mjs':'abb3e2008f815328b7b7eb2eb848d6891dd1f0c9c4112cb6efe6d9fad3841114',
 '04-Dev-Plan/qa/ST-22-56/media-review/gltf-audit-lib.mjs':'f51e37ab33ade516cfb88c3e079d3473cde9b8dc2a169883bcb377fa09615fb9',
 '04-Dev-Plan/qa/ST-22-56/media-review/overlay-math.mjs':'bb029b0c94c8aae41efdcde9d798e2304a486787db9f77a9aadcb08843e05d21',
 '04-Dev-Plan/qa/ST-22-56/media-review/blend-math.mjs':'be9d300063b822bb8b93a25da445ff445fe18ed2d400f19dc7991ee78ab43b61',
 '04-Dev-Plan/qa/ST-22-56/media-review/retime-math.mjs':'380e108dfe3f6850f2d5fcd046ecc1f88bb0d78412cc07d0efff5dbd6fa20375'
};
for(const[p,h]of Object.entries(frozenInputs))assert.equal(sha(readFileSync(join(repo,p))),h,p);
const {schedule,current,createCarryOracle}=await import(pathToFileURL(join(repo,'04-Dev-Plan/qa/ST-22-61/media-review/taper-carry-math.mjs')));
const {readGLB,manualFeet,manualFK}=await import(pathToFileURL(join(libDir,'gltf-audit-lib.mjs'))),{createRawOverlay}=await import(pathToFileURL(join(libDir,'overlay-math.mjs'))),T=await import(pathToFileURL(join(repo,'game/node_modules/three/build/three.module.js')));assert.equal(T.REVISION,'170');
const bytes=readFileSync(join(media,reportName));assert.equal(sha(bytes),expectedSha);const r=JSON.parse(bytes);assert.equal(r.status,'PASS_RENDER_MAPPING_ONLY');assert.deepEqual(r.errors,[]);
assert.equal(r.inputHashes.helper,'3c8b16b47dbf09f726fa9308a8fdc0b3f0ae99ed390b74575612d71caee3c4b7');
assert.equal(r.inputHashes.recipe,'7300e3672d41852860b619d2eedd3e51d6ffceb441718dcf932c8f95028bb1db');
const raw=readGLB(join(repo,Object.keys(frozenInputs)[0])),fit=readGLB(join(repo,Object.keys(frozenInputs)[1])),math=createRawOverlay(T,raw),s=r.settings,cfg=r.info?.settings??s.preview;
assert.equal(cfg.sourcePhaseSeconds,.6);assert.equal(cfg.fadeSeconds,.36);assert.equal(cfg.bridgeDurationSeconds,.12);assert.equal(cfg.taperPower,3);assert.equal(cfg.carryMode,'tapered-velocity-carry');
assert.deepEqual(cfg.requests,[{id:'A',time:.24},{id:'B',time:.28},{id:'C',time:.32}]);
const plan=schedule(cfg.requests,math.shootDuration,s.fireTimeSeconds,s.flashEndSeconds),ocfg={phase:.6,fade:.36,cap:s.maxTargetClockAtFadeEndSeconds,catchup:s.catchUpSeconds,fadeIn:s.overlayFadeInSeconds,fadeOut:s.overlayFadeOutSeconds,fire:s.fireTimeSeconds,flashEnd:s.flashEndSeconds,bridgeDuration:.12,captureStep:1/15360,taperPower:3},oracle=createCarryOracle(T,raw,math,plan,ocfg,'tapered-velocity-carry');
const by=n=>raw.j.nodes.findIndex(x=>x.name===({FootL:'Foot.L',FootR:'Foot.R'}[n]??n)),fi=n=>fit.j.nodes.findIndex(x=>x.name===n),mountNode=fit.j.nodes[fi('Fit_MuzzleMount')],fxNode=fit.j.nodes[fi('UnitK_MuzzleVFX')],mountLocal=new T.Matrix4().compose(new T.Vector3(0,.002,0),new T.Quaternion(...mountNode.rotation),new T.Vector3(...mountNode.scale));
let context='';const near=(a,b,tol=1e-9)=>assert(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol,`${context}: ${a} != ${b}`),delta=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i]))),vec=(a,b,tol=1e-6)=>{assert.equal(a.length,b.length);a.forEach((v,i)=>near(v,b[i],tol));},pos=(pose,name)=>pose.world[by(name)].elements.slice(12,15);
const summary={status:'PASS_FINITE_RAW_POSES_FX_LIFECYCLE_MEDIA_RECEIPTS',reportSha256:expectedSha,frozenInputs,wallSchedule:WALL,frames:r.frames.length,stills:r.samples.length,panelPoses:0,activePoses:0,cancelledBasePoses:0,disposedPoses:0,visibleFlashes:0,actorStates:0,maxClockMappingErrorS:0,maxRawMarkerComponentErrorM:0,maxRawMaskedQuaternionComponentError:0,maxRawFootYErrorM:0,maxRawFxVectorComponentErrorM:0,maxFxScaleError:0,cleanupParts:0,commandChecks:0,cutDiagnostics:null,limits:['Finite fixed-root rapid control/lifecycle preview; cancellation is an explicit hard cut, not C0/natural-motion/gameplay-policy acceptance.','Wall-to-local clock mapping is checked independently first, then raw pose/flash use that verified recorded double clock to retain exact boundary semantics.','Source raw quaternion norms remain unchanged; source/raw precision residuals are not art/contact tolerances.','Media checks reported cache/visibility state; actual retained mixer-reference cleanup belongs to independent core QA.','No new model/rig/animation, whole-game cancellation, GPU release/performance, continuous collision/contact/aim or G1 acceptance.']};
const rows=['kind,index,panel,wall_s,session_s,state,generation,actor,flash,raw_marker_component_error_m,raw_q_error,raw_foot_y_error_m,fx_error_m'];
function receiptOf(p){return p.receipt??p.sessionReceipt??p;}
function wallOf(x){return x.wallTimeSeconds??x.wallTime??x.sequenceTime;}
function checkCleanup(cleanup){if(!cleanup)return;for(const part of cleanup.parts){assert.equal(part.disposeError,null);assert.equal(part.allMixerCachesEmpty,true);assert.equal(part.allMountsDetached,true);assert.equal(part.allClonedRootsDetached,true);assert.equal(part.after.length,part.mixerCount);for(const row of part.after)assert(Object.values(row).every(v=>v===0));summary.cleanupParts++;}}
const commandSchedule=[{command:'cancelAt',wallTime:WALL.cancel},{command:'reset',wallTime:WALL.reset},{command:'dispose',wallTime:WALL.dispose}];assert.deepEqual(r.info.schedule,commandSchedule);
function checkStepEvents(list){
 const sims=[createCommandOracle(plan),createCommandOracle(plan)],resetWall=[0,0];let next=0;
 for(const x of list){const wall=wallOf(x),events=[[],[]],commands=[];
  function advance(k,w){const state=sims[k].inspect();if(state.state==='disposed')return;const dt=Math.max(0,w-resetWall[k]-state.time);events[k].push(...sims[k].command('advance',dt).events);}
  while(next<commandSchedule.length&&commandSchedule[next].wallTime<=wall){const op=commandSchedule[next++];advance(0,op.wallTime);let expected;
   if(op.command==='cancelAt'){expected=sims[1].command('cancelAt',op.wallTime-resetWall[1]);events[1].push(...expected.events);}
   else{advance(1,op.wallTime);expected=sims[1].command(op.command);if(op.command==='reset')resetWall[1]=op.wallTime;}
   commands.push({...op,expected});
  }
  assert.equal(x.commands.length,commands.length);
  for(let j=0;j<commands.length;j++){const a=x.commands[j],e=commands[j];assert.equal(a.command,e.command);near(a.wallTime,e.wallTime,0);assert.equal(a.panel,'lifecycle');assert.equal(a.result.state,e.expected.state);assert.equal(a.result.generation,e.expected.generation);near(a.result.timeSeconds,e.expected.time,1e-12);const events=a.result.events.map(v=>({id:v.id,timeSeconds:v.timeSeconds,generation:v.generation}));assert.deepEqual(events,e.expected.events);summary.commandChecks++;}
  for(let k=0;k<2;k++){advance(k,wall);const actual=x.panels[k].events.map(v=>({id:v.id,timeSeconds:v.timeSeconds,generation:v.generation}));assert.deepEqual(actual,events[k],`Step-event correspondence wall${wall} panel${k}`);}
 }
 assert.equal(next,3);
}
for(const seg of r.segments)checkStepEvents(r.frames.slice(seg.startFrame,seg.endFrameExclusive));checkStepEvents(r.samples);
for(const[kind,list]of[['frame',r.frames],['still',r.samples]])for(let index=0;index<list.length;index++){
 const x=list[index],wall=wallOf(x);assert.equal(x.panels.length,2);
 for(let k=0;k<2;k++){
  const p=x.panels[k],a=receiptOf(p),expect=displayState(wall,k),t=a.timeSeconds;context=`${kind}/${index}/panel${k}/wall${wall}`;
  assert.equal(a.state,expect.state);assert.equal(a.generation,expect.generation);near(t,expect.time,1e-12);near(a.elapsedFromFade,t,0);summary.maxClockMappingErrorS=Math.max(summary.maxClockMappingErrorS,Math.abs(t-expect.time));summary.panelPoses++;
  const resources=a.resources;assert(resources);const active=a.state==='active',cancelled=a.state==='cancelled',disposed=a.state==='disposed';
  for(const[key,value]of Object.entries(active?{ownedMixerCount:13,ownedClonedRootCount:9,ownedMountCount:4,rootChildCount:2,visibleActorCount:1}:cancelled?{ownedMixerCount:1,ownedClonedRootCount:1,ownedMountCount:0,rootChildCount:1,visibleActorCount:1}:{ownedMixerCount:0,ownedClonedRootCount:0,ownedMountCount:0,rootChildCount:0,visibleActorCount:0}))assert.equal(resources[key],value,`${context} ${key}`);
  assert.equal(resources.releasedMixersTotal,k===0?0:wall<WALL.cancel?0:wall<WALL.reset?12:wall<WALL.dispose?13:26);checkCleanup(a.lastCleanup);
  if(k===0||wall<WALL.cancel){assert.equal(a.lastCleanup,null);assert.equal(a.lastCancellation,null);}
  else if(wall<WALL.reset){assert.equal(a.lastCleanup.parts.length,1);assert.equal(a.lastCleanup.parts[0].reason,'cancel');assert.equal(a.lastCleanup.parts[0].mixerCount,12);assert(a.lastCancellation);near(a.lastCancellation.timeSeconds,WALL.cancel,0);assert.equal(a.lastCancellation.generation,1);assert.equal(a.lastCancellation.continuityClaim,'NOT_C0_OR_NATURAL_TRANSITION_ACCEPTANCE');const old=oracle.sample(WALL.cancel),base=oracle.native(WALL.cancel,null);for(const name of['Muzzle','Pelvis','FootL','FootR']){vec(a.lastCancellation.outgoing.markers[name],pos(old,name));vec(a.lastCancellation.incoming.markers[name],pos(base,name));near(a.lastCancellation.markerJumpM[name],new T.Vector3(...pos(old,name)).distanceTo(new T.Vector3(...pos(base,name))),1e-12);}}
  else{assert.equal(a.lastCancellation,null);const parts=a.lastCleanup.parts;assert.equal(parts.length,disposed?2:1);assert(parts.every(p=>p.reason===(disposed?'dispose':'reset')));assert.equal(parts.reduce((n,p)=>n+p.mixerCount,0),disposed?13:1);}
  const actor=a.selectedActor,states=p.actorStates??[];if(states.length){assert.equal(states.length,active?5:cancelled?1:0);assert.equal(states.filter(s=>s.visible).length,disposed?0:1);summary.actorStates+=states.length;}
  if(disposed){assert.equal(actor,null);assert.equal(a.activeReceipt,null);assert.equal(a.baseReceipt,null);assert.equal(p.geometry,null);assert.equal(a.flashVisible,false);assert.equal(a.fx.visible,false);assert.equal(resources.visibleMountCount,0);summary.disposedPoses++;rows.push([kind,index,k,wall,t,a.state,a.generation,'',0,0,0,0,0].join(','));continue;}
  const selected=active?current(plan,t):null,pose=active?oracle.sample(t):oracle.native(t,null),flash=active&&!!selected&&selected.allowed&&t>=selected.fire&&t<selected.flashStop;
  assert(actor);assert.equal(actor.id,selected?.id??null);assert.equal(actor.kind,selected?'shot':'base');assert.equal(a.selectedActorId,actor.id);assert.equal(a.flashVisible,flash);assert.equal(a.fx.visible,flash);assert.equal(resources.visibleMountCount,flash?1:0);if(states.length)assert.equal(states.filter(s=>s.mountVisible).length,flash?1:0);
  let me=0,qe=0,fe=0,se=0;for(const name of['Muzzle','Pelvis','FootL','FootR']){vec(actor.markers[name],pos(pose,name));me=Math.max(me,delta(actor.markers[name],pos(pose,name)));}
  for(const[j,name]of['Arm.R','Forearm.R'].entries()){const q=actor.maskedLocalQuaternions[j];vec(q,pose.locals[by(name)].rotation);qe=Math.max(qe,delta(q,pose.locals[by(name)].rotation));}
  assert(p.geometry);assert.deepEqual(p.geometry.markers,actor.markers);assert.deepEqual(p.geometry.maskedLocalQuaternions,actor.maskedLocalQuaternions);assert.deepEqual(p.geometry.sceneRootLocal,{position:[0,0,0],quaternion:[0,0,0,1],scale:[1,1,1]});vec(p.geometry.muzzleWorldMatrix,pose.world[by('Muzzle')].elements);
  const feet=manualFeet(T,raw,pose);for(const side of['L','R']){near(p.geometry.assetFootMinY[side],feet.minY[side],1e-6);fe=Math.max(fe,Math.abs(p.geometry.assetFootMinY[side]-feet.minY[side]));}
  if(active){assert(a.activeReceipt);const ar=a.activeReceipt;assert.equal(ar.activeId,actor.id);assert.equal(ar.flashVisible,flash);near(ar.elapsedFromFade,t,1e-12);near(ar.sourceClipTime,pose.sourceTime,1e-12);if(t<0)assert.equal(ar.targetClipTime,null);else near(ar.targetClipTime,pose.targetTime,1e-12);near(ar.targetClockUnclamped,pose.targetClock,1e-12);near(ar.overlayWeight,pose.beta,1e-12);summary.activePoses++;
   const fx=a.fx,wm=pose.world[by('Muzzle')],mount=wm.clone().multiply(mountLocal),mp=new T.Vector3().setFromMatrixPosition(wm),anchor=new T.Vector3().setFromMatrixPosition(mount),axis=new T.Vector3(0,1,0).transformDirection(wm),forward=new T.Vector3(0,0,1).transformDirection(mount),d=anchor.clone().sub(mp),projection=d.dot(axis);for(const[val,ideal]of[[fx.muzzle,mp.toArray()],[fx.anchor,anchor.toArray()],[fx.muzzleForward,axis.toArray()],[fx.mountForward,forward.toArray()]]){vec(val,ideal);se=Math.max(se,delta(val,ideal));}near(fx.forwardOffsetM,projection,1e-9);near(fx.lateralOffsetM,d.clone().addScaledVector(axis,-projection).length(),1e-9);near(fx.mountAxisDot,forward.dot(axis),1e-9);assert(Math.abs(fx.forwardOffsetM-.002)<1e-6&&fx.lateralOffsetM<1e-6&&fx.mountAxisDot>.99999);
   const fxTime=flash?Math.min(t-selected.fire,.2):null;assert.equal(fx.clipTime===null,!flash);if(flash)near(fx.clipTime,fxTime,1e-12);const scale=flash?manualFK(T,fit,'MuzzleBurst',fxTime).locals[fi('UnitK_MuzzleVFX')].scale:fxNode.scale;vec(fx.scale,scale,1e-9);summary.maxFxScaleError=Math.max(summary.maxFxScaleError,delta(fx.scale,scale));if(flash)summary.visibleFlashes++;
  }else{assert.equal(a.activeReceipt,null);assert.equal(actor.role,'session-base');assert(a.baseReceipt);near(a.baseReceipt.elapsedFromFade,t,1e-12);for(const key of['clipTime','muzzle','anchor','muzzleForward','mountForward','forwardOffsetM','lateralOffsetM','mountAxisDot','scale'])assert.equal(a.fx[key],null);summary.cancelledBasePoses++;}
  summary.maxRawMarkerComponentErrorM=Math.max(summary.maxRawMarkerComponentErrorM,me);summary.maxRawMaskedQuaternionComponentError=Math.max(summary.maxRawMaskedQuaternionComponentError,qe);summary.maxRawFootYErrorM=Math.max(summary.maxRawFootYErrorM,fe);summary.maxRawFxVectorComponentErrorM=Math.max(summary.maxRawFxVectorComponentErrorM,se);rows.push([kind,index,k,wall,t,a.state,a.generation,actor.id??'base',+flash,me,qe,fe,se].join(','));
 }
}
assert(summary.activePoses&&summary.cancelledBasePoses&&summary.disposedPoses&&summary.visibleFlashes);
const outgoing=oracle.sample(WALL.cancel),incoming=oracle.native(WALL.cancel,null);summary.cutDiagnostics={wallTimeSeconds:WALL.cancel,transition:'explicit-hard-cut-to-same-time-live-base',markerJumpM:Object.fromEntries(['Muzzle','Pelvis','FootL','FootR'].map(n=>[n,new T.Vector3(...pos(outgoing,n)).distanceTo(new T.Vector3(...pos(incoming,n)))])),continuity:'No C0/natural transition acceptance'};
for(const[p,h]of Object.entries(frozenInputs))assert.equal(sha(readFileSync(join(repo,p))),h,p);
writeFileSync(out,JSON.stringify(summary,null,2)+'\n');writeFileSync(out.replace(/\.json$/,'.csv'),rows.join('\n')+'\n');console.log(JSON.stringify(summary,null,2));
