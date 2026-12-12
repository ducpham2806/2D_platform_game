/** Independent lifecycle state/event/resource audit; never imports Worker CLI or event logic. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,realpathSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {context,sha,load,near,distance,matrixPose,poseDelta,poseHash,tracksHash,mixerState,assertReleased,eventKeys} from './review-lib.mjs';
const[repoArg,pkgArg,outArg]=process.argv.slice(2);assert(repoArg&&pkgArg&&outArg,'node verify-lifecycle.mjs REPO PACKAGE OUTPUT.json');
const repo=realpathSync(resolve(repoArg)),pkg=realpathSync(resolve(pkgArg)),out=resolve(outArg);assert(out!=='/'&&out!==repo&&!out.startsWith(repo+'/'));mkdirSync(dirname(out),{recursive:true});
const helper=join(pkg,'lifecycle-review-session.mjs'),recipePath=join(pkg,'lifecycle-scenarios.json'),cfg=load(recipePath);
const {createLifecycleReviewSession}=await import(pathToFileURL(helper));
const actual=await context(repo,{instrument:true}),control=await context(repo);
const frozen='04-Dev-Plan/qa/ST-22-61/independent',rawFiles=['candidate-math.mjs','overlay-math.mjs','blend-math.mjs','retime-math.mjs','gltf-audit-lib.mjs','velocity-math.mjs'];
const rawHashes=Object.fromEntries(rawFiles.map(n=>[n,sha(readFileSync(join(repo,frozen,n)))]));
const {readGLB}=await import(pathToFileURL(join(repo,frozen,'gltf-audit-lib.mjs'))),{createCandidateOracle}=await import(pathToFileURL(join(repo,frozen,'candidate-math.mjs')));
const raw=readGLB(join(repo,cfg.sourceRelative)),rawIds=Object.fromEntries(['Pelvis','ArmR','ForearmR','Muzzle','FootL','FootR'].map(n=>[n,raw.j.nodes.findIndex(x=>x.name===({ArmR:'Arm.R',ForearmR:'Forearm.R',FootL:'Foot.L',FootR:'Foot.R'}[n]??n))]));assert(Object.values(rawIds).every(x=>x>=0));
const checks=[],rows=[],check=(name,details)=>checks.push({ok:true,name,...(details?{details}:{})});
const stats={snapshots:0,rawSnapshots:0,maxFrozenMatrixGap:0,maxRawMatrixResidual:0,maxRawPositionResidualM:0,maxHardCancelMarkerJumpM:0,retiredMixersVerified:0,staleRejected:0,invalidRejected:0,constructorFailuresVerified:0,maxLiveMixers:0,resetEpochs:0};
const scenarios={default:{...cfg,...cfg.preview,requests:[{id:'A',time:.24},{id:'B',time:.44}]},rapid:{...cfg,...cfg.preview,requests:[{id:'A',time:.24},{id:'B',time:.28},{id:'C',time:.32}]}};
const rawOracle=scenario=>createCandidateOracle(control.T0,raw,{phase:scenario.sourcePhaseSeconds,fade:scenario.fadeSeconds,requests:scenario.requests,mode:scenario.carryMode,bridge:scenario.bridgeDurationSeconds,captureStep:scenario.captureStepSeconds,power:scenario.taperPower});
const oracleEvents=(oracle,from,to,generation,strict=false)=>oracle.plan.filter(s=>s.fireEligible&&s.fire>from&&(strict?s.fire<to:s.fire<=to)).map(s=>({id:s.id,timeSeconds:s.fire,generation}));
function createSubject(scenario,overrides={}){return createLifecycleReviewSession(actual.T,actual.gltf,actual.fit,scenario,{...actual.deps,...overrides});}
function controls(scenario){const candidate=control.deps.createAimReferenceReviewPlayer(control.T0,control.gltf,scenario,control.deps),scene=control.deps.cloneSkeleton(control.gltf.scene),base=control.deps.clockAPI.createRetimedTransitionPlayer(control.T0,{...control.gltf,scene},scenario);return{candidate,base,scene,raw:rawOracle(scenario),dispose(){candidate.dispose();base.dispose();}};}
function compare(session,expected,label){
 const receipt=session.inspect(),resources=session.getOwnedResources();assert.equal(receipt.state,session.state);assert.equal(receipt.generation,session.generation);near(receipt.timeSeconds,session.time,0,'clock');assert.deepEqual(receipt.events,[],'inspect has no emissions');
 assert.equal(receipt.resources.ownedMixerCount,resources.mixers.length);assert.equal(receipt.resources.ownedClonedRootCount,resources.clonedRoots.length);assert.equal(receipt.resources.ownedMountCount,resources.mounts.length);assert.equal(receipt.resources.rootChildCount,session.rootGroup.children.length);
 assert.deepEqual(receipt.resources.mixers,resources.mixers.map(mixerState),'actual resource statistics');stats.maxLiveMixers=Math.max(stats.maxLiveMixers,resources.mixers.length);
 if(session.state==='disposed'){assert.equal(session.getActiveActor(),null);assert.equal(receipt.selectedActor,null);assert.equal(receipt.activeReceipt,null);assert.equal(receipt.baseReceipt,null);assert.equal(receipt.flashVisible,false);assert.equal(receipt.fx.visible,false);assert.equal(resources.mixers.length,0);assert.equal(resources.mounts.length,0);assert.equal(session.rootGroup.children.length,0);}
 else{
  const actor=session.getActiveActor();assert(actor);assert.equal(receipt.selectedActor.id,actor.id);const actualPose=matrixPose(actor.scene);let expectedRoot,rawPose;
  if(session.state==='active'){
   const frozen=expected.candidate.sample(session.time);expectedRoot=expected.candidate.getActiveActor().scene;assert.equal(actor.id,expected.candidate.getActiveActor().id);assert.deepEqual(receipt.activeReceipt,frozen,'all frozen active receipt fields unchanged');assert.equal(receipt.flashVisible,frozen.flashVisible);assert.equal(receipt.fx.visible,frozen.flashVisible);assert.equal(receipt.resources.visibleMountCount,frozen.flashVisible?1:0);assert.equal(receipt.resources.rootChildCount,2);rawPose=expected.raw.sample(session.time);
  }else{
   expected.base.sample(session.time);expectedRoot=expected.scene;rawPose=expected.raw.native(null,session.time);assert.equal(actor.kind,'base');assert.equal(actor.role,'session-base');assert.equal(receipt.activeReceipt,null);assert.equal(receipt.flashVisible,false);assert.equal(receipt.fx.visible,false);assert.equal(receipt.fx.muzzle,null);assert.equal(resources.mixers.length,1);assert.equal(resources.mounts.length,0);assert.equal(receipt.resources.rootChildCount,1);assert.equal(session.plan,null);
  }
  assert.equal(receipt.resources.visibleActorCount,1);expected.base.sample(session.time);assert.deepEqual(receipt.baseReceipt,expected.base.sample(session.time),'global base clock unchanged');
  const frozenDelta=poseDelta(actualPose,matrixPose(expectedRoot));stats.maxFrozenMatrixGap=Math.max(stats.maxFrozenMatrixGap,frozenDelta);near(frozenDelta,0,0,'frozen matrices');
  for(const[name,id]of Object.entries(rawIds)){
   const m=rawPose.world[id].toArray(),res=Math.max(...m.map((x,i)=>Math.abs(x-actualPose[name].matrix[i])));stats.maxRawMatrixResidual=Math.max(stats.maxRawMatrixResidual,res);assert(res<=2e-7,'raw matrix '+name);
   const d=distance(m.slice(12,15),actualPose[name].matrix.slice(12,15));stats.maxRawPositionResidualM=Math.max(stats.maxRawPositionResidualM,d);
  }
  for(const n of['Muzzle','Pelvis','FootL','FootR'])assert.deepEqual(receipt.selectedActor.markers[n],actualPose[n].matrix.slice(12,15));
  assert.deepEqual(receipt.selectedActor.maskedLocalQuaternions,['ArmR','ForearmR'].map(n=>actualPose[n].q));
  if(actor.mount){for(const mount of resources.mounts)assert.equal(mount.visible,mount===actor.mount&&receipt.flashVisible);near(receipt.fx.forwardOffsetM,.002*Math.hypot(...actualPose.Muzzle.matrix.slice(4,7)),1e-12,'fitted offset after raw world linear scale');near(receipt.fx.lateralOffsetM,0,1e-12,'fitted lateral');near(receipt.fx.mountAxisDot,1,1e-12,'fitted axis');}
  stats.rawSnapshots++;
 }
 rows.push({label,state:session.state,generation:session.generation,timeSeconds:session.time,actorId:receipt.selectedActor?.id??null,ownedMixers:resources.mixers.length,visibleMounts:receipt.resources.visibleMountCount,flash:receipt.flashVisible});stats.snapshots++;return receipt;
}
function retired(before,session,label){const current=new Set(session.getOwnedResources().mixers),gone=before.mixers.filter(m=>!current.has(m));assertReleased(gone,{label,fxDefaults:true});for(const root of before.clonedRoots)if(!session.getOwnedResources().clonedRoots.includes(root))assert.equal(root.parent,null,label+' clonedroot');for(const mount of before.mounts)if(!session.getOwnedResources().mounts.includes(mount)){assert.equal(mount.parent,null,label+' mount');assert.equal(mount.visible,false,label+' hidden');}stats.retiredMixersVerified+=gone.length;return gone.length;}
function eventCheck(actualEvents,expectedEvents){assert.deepEqual(eventKeys(actualEvents),eventKeys(expectedEvents),'independent half-open fire events');}
const eps=1/1920;
for(const[name,scenario]of Object.entries(scenarios)){
 const cancelTimes=name==='rapid'?[0,.1,.3,.5-eps,.5,.5+eps,.535,.7,1.5]:[0,.1,.46,.62-eps,.62,.62+eps,.65,1.5];
 for(const t of cancelTimes){
  const s=createSubject(scenario),c=controls(scenario);compare(s,c,name+' initial');const owned=s.getOwnedResources(),previous=0,result=s.cancelAt(t);eventCheck(result.events,oracleEvents(c.raw,previous,t,s.generation,true));assert.equal(result.state,'cancelled');
  const ownJump=result.lastCancellation;assert.equal(ownJump.transition,'explicit-hard-cut-to-same-time-live-base');assert(ownJump.continuityClaim.includes('NOT_C0'));for(const n of['Muzzle','Pelvis','FootL','FootR']){const d=distance(ownJump.outgoing.markers[n],ownJump.incoming.markers[n]);near(ownJump.markerJumpM[n],d,0,'reported cancellation jump');stats.maxHardCancelMarkerJumpM=Math.max(stats.maxHardCancelMarkerJumpM,d);}
  assert.equal(retired(owned,s,name+' cancel'),owned.mixers.length-1);compare(s,c,name+' cancel@'+t);const repeated=s.cancelAt(t);assert.deepEqual(repeated.events,[]);assert.equal(repeated.resources.releasedMixersTotal,result.resources.releasedMixersTotal);compare(s,c,name+' repeated cancel');
  eventCheck(s.advance(.1).events,[]);compare(s,c,name+' base+.1');eventCheck(s.advance(.7).events,[]);compare(s,c,name+' base+.8');
  const beforeReset=s.getOwnedResources(),oldGen=s.generation,reset=s.reset(oldGen);assert.equal(reset.generation,oldGen+1);assert.equal(reset.timeSeconds,0);assert.deepEqual(reset.events,[]);assert.equal(retired(beforeReset,s,name+' reset cancelled'),1);compare(s,c,name+' reset');
  const old=s.getOwnedResources(),disposed=s.dispose();assert.equal(disposed.state,'disposed');retired(old,s,name+' dispose');compare(s,c,name+' disposed');const again=s.dispose();assert.deepEqual(again,disposed,'dispose idempotent');c.dispose();
 }
 check(name+' cancel before/carry/fire±epsilon/flash/after-end, repeated cancel, live base, reset and terminal disposal',{cancelTimes});
}
for(const[name,scenario]of Object.entries(scenarios)){
 const s=createSubject(scenario),c=controls(scenario),fire=name==='rapid'?.5:.62;eventCheck(s.advance(fire).events,oracleEvents(c.raw,0,fire,s.generation));const before=s.getOwnedResources();eventCheck(s.cancelAt(fire).events,[]);retired(before,s,name+' already delivered fire');compare(s,c,name+' already-fired-before-cancel');s.dispose();c.dispose();
 check(name+' fire-at-equal-time depends on explicit operation order; delivered fire not undone');
}
{
 const s=createSubject(scenarios.rapid),c=controls(scenarios.rapid);s.advance(.535);compare(s,c,'flash before active reset');const old=s.getOwnedResources(),oldGen=s.generation;const result=s.reset();assert.equal(result.generation,oldGen+1);assert.equal(retired(old,s,'active reset'),old.mixers.length);compare(s,c,'fresh reset generation');eventCheck(s.advance(.535).events,oracleEvents(c.raw,0,.535,s.generation));assert.deepEqual(s.advance(0).events,[]);compare(s,c,'fresh generation fire replay once');s.dispose();c.dispose();check('Reset from active flash clears captures/native/FX/event cursor and emits fire once in fresh generation');
}
{
 const s=createSubject(scenarios.rapid);s.advance(.3);s.reset();const oldGen=s.generation-1;
 for(const fn of[()=>s.advance(.1,oldGen),()=>s.cancelAt(.5,oldGen),()=>s.reset(oldGen),()=>s.advance(.1,NaN),()=>s.reset(null)]){
  const before=JSON.stringify(s.inspect()),m=actual.mixers.length;assert.throws(fn);assert.equal(JSON.stringify(s.inspect()),before,'stale command atomic');assert.equal(actual.mixers.length,m,'stale no allocations');stats.staleRejected++;
 }
 for(const fn of[()=>s.advance(-1),()=>s.advance(NaN),()=>s.advance(Infinity),()=>s.cancelAt(-1),()=>s.cancelAt(NaN),()=>s.cancelAt(Infinity)]){const before=JSON.stringify(s.inspect()),m=actual.mixers.length;assert.throws(fn);assert.equal(JSON.stringify(s.inspect()),before);assert.equal(actual.mixers.length,m);stats.invalidRejected++;}
 s.dispose();for(const fn of[()=>s.advance(0),()=>s.cancelAt(0),()=>s.reset()])assert.throws(fn);check('Stale generations and invalid times reject atomically; terminal session rejects advance/cancel/reset');
}
{
 const s=createSubject(scenarios.rapid),c=controls(scenarios.rapid),initial=s.getOwnedResources().mixers.length;
 for(let i=0;i<20;i++){s.advance(.535);const before=s.getOwnedResources();if(i%2===0){s.cancelAt(s.time);retired(before,s,'epoch cancel');compare(s,c,'epoch cancelled '+i);}const owned=s.getOwnedResources();s.reset();retired(owned,s,'epoch reset');assert.equal(s.getOwnedResources().mixers.length,initial);compare(s,c,'epoch reset '+i);stats.resetEpochs++;}
 const owned=s.getOwnedResources();s.dispose();retired(owned,s,'epoch final dispose');c.dispose();check('Twenty epochs keep live mixer ownership bounded and fully clear retired caches, roots and mounts',{initialLiveMixers:initial,epochs:20});
}
// Fail after real frozen mixer/action construction to test partial-construction cleanup.
for(const failAt of[1,3,6]){
 const startM=actual.mixers.length,startC=actual.clones.length;let calls=0;
 const clockAPI={...actual.deps.clockAPI,createRetimedTransitionPlayer(...args){const p=actual.deps.clockAPI.createRetimedTransitionPlayer(...args);if(++calls===failAt)throw Error('Independent post-construction fault');return p;}};
 if(failAt>3){ // Session base + candidate base + native base create only three retimed players.
  const original=actual.deps.createShootOverlayPlayer;let overlayCalls=0;
  const badDeps={clockAPI:actual.deps.clockAPI,createShootOverlayPlayer(...args){const p=original(...args);if(++overlayCalls===2)throw Error('Independent overlay construction fault');return p;}};
  assert.throws(()=>createSubject(scenarios.rapid,badDeps));
 }else assert.throws(()=>createSubject(scenarios.rapid,{clockAPI}));
 assertReleased(actual.mixers.slice(startM),{label:'constructor failure',fxDefaults:true});for(const root of actual.clones.slice(startC))assert.equal(root.parent,null);stats.constructorFailuresVerified++;
}
{
 const fitScene=actual.fit.scene.clone(true),mount=fitScene.getObjectByName('Fit_MuzzleMount'),node=mount.getObjectByName('UnitK_MuzzleVFX');node.removeFromParent();const start=actual.mixers.length;
 assert.throws(()=>createLifecycleReviewSession(actual.T,actual.gltf,{...actual.fit,scene:fitScene},scenarios.rapid,actual.deps));assertReleased(actual.mixers.slice(start),{label:'partial FX construction',fxDefaults:true});stats.constructorFailuresVerified++;check('Partial base/native/overlay/FX construction failures clean already created owned mixers and nodes');
}
assertReleased(actual.mixers,{label:'all subject resources retired',fxDefaults:true});assert.equal(actual.sharedDisposals,0);assert.deepEqual(actual.hashes(),actual.before);assert.equal(poseHash(actual.gltf),actual.initial.characterPose);assert.equal(tracksHash(actual.gltf),actual.initial.characterTracks);assert.equal(poseHash(actual.fit),actual.initial.fitPose);assert.equal(tracksHash(actual.fit),actual.initial.fitTracks);check('Source/default TRS/tracks and protected hashes unchanged; shared geometry/material/texture disposal count zero',actual.watchedKinds);
const report={status:'PASS_INDEPENDENT_LIFECYCLE_FIXTURES',node:process.version,three:actual.T0.REVISION,checks,stats,helperSha256:sha(readFileSync(helper)),recipeSha256:sha(readFileSync(recipePath)),rawOracleHashes:rawHashes,protectedBefore:actual.before,protectedAfter:actual.hashes(),sharedResourceWatch:actual.watchedKinds,sharedResourceDisposalEvents:actual.sharedDisposals,sourceImmutability:{before:actual.initial,after:{characterPose:poseHash(actual.gltf),characterTracks:tracksHash(actual.gltf),fitPose:poseHash(actual.fit),fitTracks:tracksHash(actual.fit)}},rows,limits:['Finite monotonic review-session lifecycle, not runtime controller/game policy','Cancellation is a measured hard cut to live same-time base; not C0 or art acceptance','Six selected joint/socket matrices plus immutable frozen receipt identity; no new full-skin/contact/velocity proof','Resource refs/stats are not GC heap, GPU memory or performance measurement','No new model/GLB/provider/G1 or natural aim/C1/C2 acceptance']};
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,checks:checks.length,stats},null,2));
