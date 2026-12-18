/** node run-aim-reference-study.mjs REPO EXTERNAL_OUTPUT; frozen ST61 aim diagnostic only. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,realpathSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const [repoArg,outArg]=process.argv.slice(2);assert(repoArg&&outArg,'Usage: node run-aim-reference-study.mjs REPO EXTERNAL_OUTPUT');
const repo=realpathSync(resolve(repoArg)),out=resolve(outArg),inside=p=>p===repo||p.startsWith(repo+'/');assert(out!=='/'&&!inside(out),'Output must be external, not root');
for(let p=out;;p=dirname(p)){try{const s=lstatSync(p);assert(!s.isSymbolicLink()&&s.isDirectory(),'No output ancestry symlink/non-directory');}catch(e){if(e.code!=='ENOENT')throw e;}if(dirname(p)===p)break;}
mkdirSync(out,{recursive:true});assert(!inside(realpathSync(out)));
const outputs=['aim-reference-audit.json','aim-reference-trace.csv.gz','aim-reference-events.csv'];
for(const name of outputs){try{const s=lstatSync(join(out,name));assert(!s.isSymbolicLink()&&s.isFile()&&s.nlink===1,'Output must be regular single-link file');}catch(e){if(e.code!=='ENOENT')throw e;}}
const here=dirname(fileURLToPath(import.meta.url)),sha=b=>createHash('sha256').update(b).digest('hex'),recipe=readFileSync(join(here,'aim-reference-scenarios.json')),helper=readFileSync(join(here,'aim-reference-player.mjs')),cfg=JSON.parse(recipe);
assert.equal(sha(recipe),'bc874c5794115dfeee250170c3a86351668eef0fde587f991c6cad57a256431a','Frozen recipe changed');
assert.equal(sha(helper),'0b4863d27f9d180470a1da1cc3b5a6454b98501e6ae6a04e1ec92969948f6805','Frozen helper changed');assert(process.versions.node.startsWith('24.'));
const sourceKeys=['source','clockHelper','overlayHelper','coordinatorHelper','poseCarryHelper','velocityCarryHelper','velocityMath','shootEvents','vfx','taperedHelper','taperedRecipe','taperedAudit'];
for(const key of sourceKeys)assert.equal(sha(readFileSync(join(repo,cfg[key+'Relative']))),cfg[key+'Sha256'],key);
const protectedFiles=sourceKeys.map(k=>cfg[k+'Relative']).concat(['kai','terrain-kit','thorna','verdant-kit','verdant-scenery'].map(n=>'game/public/assets/prototype3d/'+n+'.glb'));
const inputHashes=()=>Object.fromEntries(protectedFiles.map(p=>[p,sha(readFileSync(join(repo,p)))])),before=inputHashes();
const T=await import(pathToFileURL(join(repo,'game/node_modules/three/build/three.module.js'))),{GLTFLoader}=await import(pathToFileURL(join(repo,'game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'))),{clone:cloneSkeleton}=await import(pathToFileURL(join(repo,'game/node_modules/three/examples/jsm/utils/SkeletonUtils.js')));
const {createAimReferenceReviewPlayer,aimReferenceMetrics}=await import(pathToFileURL(join(here,'aim-reference-player.mjs'))),{createTaperedVelocityCarryReviewPlayer}=await import(pathToFileURL(join(repo,cfg.taperedHelperRelative))),{createVelocityCarryReviewPlayer}=await import(pathToFileURL(join(repo,cfg.velocityCarryHelperRelative))),{createPoseCarryReviewPlayer}=await import(pathToFileURL(join(repo,cfg.poseCarryHelperRelative))),{createRetriggerReviewPlayer}=await import(pathToFileURL(join(repo,cfg.coordinatorHelperRelative))),{createShootOverlayPlayer}=await import(pathToFileURL(join(repo,cfg.overlayHelperRelative))),clockAPI=await import(pathToFileURL(join(repo,cfg.clockHelperRelative))),velocityMathAPI=await import(pathToFileURL(join(repo,cfg.velocityMathRelative)));
assert.equal(T.REVISION,'170');
const bytes=readFileSync(join(repo,cfg.sourceRelative)),gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),''),deps={createTaperedVelocityCarryReviewPlayer,createVelocityCarryReviewPlayer,createPoseCarryReviewPlayer,createRetriggerReviewPlayer,createShootOverlayPlayer,clockAPI,velocityMathAPI,cloneSkeleton};
const trackHash=()=>sha(Buffer.from(JSON.stringify(gltf.animations.map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.map(t=>({name:t.name,times:Array.from(t.times),values:Array.from(t.values)}))}))))),trsHash=()=>{const a=[];gltf.scene.traverse(n=>a.push([n.name,...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray()]));return sha(Buffer.from(JSON.stringify(a)));},trackBefore=trackHash(),trsBefore=trsHash();
const checks=[],check=(ok,name,details)=>{assert(ok,name);checks.push({ok,name,...(details===undefined?{}:{details})});},near=(a,b,e=1e-12)=>assert(Math.abs(a-b)<=e,`${a} != ${b}`);
const identity=new T.Matrix4(),nonunit=new T.Matrix4().makeScale(2,3,4),right=new T.Matrix4().makeRotationZ(-Math.PI/2),opposite=new T.Matrix4().makeRotationZ(Math.PI);
for(const m of [identity,nonunit]){const saved=m.toArray(),r=aimReferenceMetrics(m,identity,2);near(r.angleRadians,0);near(r.tipSeparationM,0);assert.deepEqual(m.toArray(),saved);near(Math.hypot(...r.actualForward),1);}
near(aimReferenceMetrics(right,identity,2).angleRadians,Math.PI/2);near(aimReferenceMetrics(opposite,identity,2).angleRadians,Math.PI);
const moved=new T.Matrix4().makeTranslation(3,4,0),r=aimReferenceMetrics(moved,identity,2);near(r.socketSeparationM,5);near(r.tipSeparationM,5);check(true,'Analytic parallel/antiparallel/orthogonal, translation and nonunit world matrices; normalized direction and input immutability');
for(const l of[0,-1,Infinity,NaN])assert.throws(()=>aimReferenceMetrics(identity,identity,l));assert.throws(()=>aimReferenceMetrics(new T.Matrix4().makeScale(1,0,1),identity));assert.throws(()=>aimReferenceMetrics([NaN],identity));check(true,'Degenerate matrix/nonfinite diagnostic guide guards');
const variants=[{variant:'oldC0',mode:'pose-carry',power:3},{variant:'constant',mode:'velocity-carry',power:3},{variant:'taper1',mode:'tapered-velocity-carry',power:1},{variant:'taper3',mode:'tapered-velocity-carry',power:3}],defs=[];
let grid=0;for(const phase of cfg.sourcePhasesSeconds)for(const fade of cfg.fadeDurationsSeconds)for(const pair of cfg.requestPairsSeconds)for(const v of variants)defs.push({id:'grid-'+String(grid++).padStart(2,'0'),group:'grid',phase,fade,requests:pair.map((time,i)=>({id:String.fromCharCode(65+i),time})),...v});
for(const [name,times] of Object.entries(cfg.fixtureRequestTimes))for(const v of variants)defs.push({id:'fixture-'+name+'-'+v.variant,group:name,phase:.6,fade:.36,requests:times.map((time,i)=>({id:String.fromCharCode(65+i),time})),...v});
assert.equal(defs.length,52);
const scalarFields=['profile_id','group','variant','carry_mode','taper_power','phase_s','fade_s','time_s','active_id','native_id','bridge_active','bridge_alpha','native_beta','flash_visible','native_flash_visible','shoot_clip_s','fall_clip_s','land_clip_s','phase_bucket','effective_fire_id','event_flags','guide_length_m'];
const vectorNames=['actual_muzzle','native_muzzle','actual_forward','native_forward','actual_tip','native_tip'],quatNames=['actual_arm_r','actual_forearm_r','native_arm_r','native_forearm_r'];
const rows=[[...scalarFields,...vectorNames.flatMap(n=>['x','y','z'].map(a=>n+'_'+a)), 'socket_separation_m','angle_rad','tip_separation_m',...quatNames.flatMap(n=>['x','y','z','w'].map(a=>n+'_q'+a))]],events=[['profile_id','id','request_s','start_s','effective_end_s','nominal_fire_s','fire_status','effective_flash_start_s','effective_flash_end_s']],profiles=[];
const csvCell=x=>x===null||x===undefined?'':typeof x==='string'&&/[",\n]/.test(x)?'"'+x.replaceAll('"','""')+'"':String(x),csv=lines=>Buffer.from(lines.map(row=>row.map(csvCell).join(',')).join('\n')+'\n');
const scopeNames=['all','bridge','nonbridge','preaim','aim-to-fire','effective-flash','effective-fire-exact'],metricNames=['socketSeparationM','angleRadians','tipSeparationM'];
function empty(){return Object.fromEntries(scopeNames.map(name=>[name,{samples:0,...Object.fromEntries(metricNames.map(k=>[k,{max:0,witness:null}]))}]))};
function record(summary,scope,aim,witness){const x=summary[scope];x.samples++;for(const key of metricNames)if(aim[key]>x[key].max)x[key]={max:aim[key],witness};}
const totals=Object.fromEntries(variants.map(v=>[v.variant,empty()]));let totalSamples=0,maxDirectionNormError=0,maxNativeWhenInactive=0,maxNativeAtAimFire=0;
for(const d of defs){
 const scenario={...cfg,sourcePhaseSeconds:d.phase,fadeSeconds:d.fade,requests:d.requests,carryMode:d.mode,taperPower:d.power,bridgeDurationSeconds:.12},player=createAimReferenceReviewPlayer(T,gltf,scenario,deps),summary=empty();
 assert.deepEqual(player.plan,player.nativeReference.plan);assert.equal(player.nativeReference.rootGroup.visible,false);
 const end=player.endElapsedSeconds+cfg.postHoldSeconds,times=new Set([0,end,player.plantElapsedSeconds,player.targetEndElapsedSeconds,...cfg.witnessTimesSeconds.filter(t=>t>=0&&t<=end)]),flags=[];
 for(let i=0;i<=Math.ceil(end*cfg.denseHz);i++)times.add(Math.min(i/cfg.denseHz,end));
 for(const shot of player.plan.shots){
  const labels=[['request',shot.actualStartSeconds],['bridge-end',shot.actualStartSeconds+.12],['aim',shot.actualStartSeconds+.13],['fire',shot.nominalFireSeconds],['flash-end',shot.nominalFlashEndSeconds],['effective-end',shot.effectiveEndSeconds],['nominal-end',shot.nominalEndSeconds]];
  for(const [label,t] of labels){flags.push({label:label+'-'+shot.id,time:t});for(const dt of[-cfg.boundaryEpsilonSeconds,0,cfg.boundaryEpsilonSeconds])if(t+dt>=0&&t+dt<=end)times.add(t+dt);}
  events.push([d.id,shot.id,shot.requestTimeSeconds,shot.actualStartSeconds,shot.effectiveEndSeconds,shot.nominalFireSeconds,shot.fireAllowed?'scheduled':'suppressed',shot.effectiveFlashStartSeconds,shot.effectiveFlashEndSeconds]);
 }
 const sorted=[...times].sort((a,b)=>a-b);
 for(const t of sorted){
  const rec=player.sample(t),aim=rec.aimReference,actor=player.getActiveActor(),native=player.nativeReference.getActiveActor(),shot=rec.activePlan,age=shot?t-shot.actualStartSeconds:null;
  const phase=rec.flashVisible?'effective-flash':shot&&age>=.13&&age<.18?'aim-to-fire':shot&&age<.13?'preaim':shot?'other-shot':'base';
  const fireIds=player.plan.fireLedger.filter(e=>e.status==='scheduled'&&e.timeSeconds===t).map(e=>e.id),atAimFire=!!shot&&(t===shot.actualStartSeconds+.13||t===shot.nominalFireSeconds),witness={profileId:d.id,timeSeconds:t,activeId:actor.id};
  assert.equal(rec.flashVisible,aim.nativeFlashVisible);near(rec.overlayWeight,aim.nativeOverlayWeight,0);assert.equal(actor.id,aim.referenceActorId);
  for(const key of ['actualForward','nativeForward'])maxDirectionNormError=Math.max(maxDirectionNormError,Math.abs(Math.hypot(...aim[key])-1));
  for(const n of metricNames)assert(Number.isFinite(aim[n])&&aim[n]>=0);
  if(!rec.bridgeActive)maxNativeWhenInactive=Math.max(maxNativeWhenInactive,...metricNames.map(n=>aim[n]));
  if(atAimFire||rec.flashVisible)maxNativeAtAimFire=Math.max(maxNativeAtAimFire,...metricNames.map(n=>aim[n]));
  const scopes=['all',rec.bridgeActive?'bridge':'nonbridge',...(phase==='preaim'?['preaim']:[]),...(phase==='aim-to-fire'?['aim-to-fire']:[]),...(rec.flashVisible?['effective-flash']:[]),...(fireIds.length?['effective-fire-exact']:[])];
  for(const scope of scopes){record(summary,scope,aim,witness);record(totals[d.variant],scope,aim,witness);}
  const quats=[actor,native].flatMap(a=>['ArmR','ForearmR'].map(n=>a.scene.getObjectByName(n).quaternion.toArray()));
  rows.push([d.id,d.group,d.variant,d.mode,d.power,d.phase,d.fade,t,actor.id??'',native.id??'',+!!rec.bridgeActive,rec.bridgeAlpha,rec.overlayWeight,+rec.flashVisible,+aim.nativeFlashVisible,rec.shootClipTime,rec.sourceClipTime,rec.targetClipTime,phase,fireIds.join('|'),flags.filter(f=>f.time===t).map(f=>f.label).join('|'),cfg.guideLengthM,...['actualMuzzleM','nativeMuzzleM','actualForward','nativeForward','actualTipM','nativeTipM'].flatMap(k=>aim[k]),...metricNames.map(k=>aim[k]),...quats.flat()]);totalSamples++;
 }
 // Wrapper preserves candidate cursor/ledger semantics; native diagnostic remains absolute.
 const cursor=[0,.24,.28,.32,.44,.61,end],direct=cursor.map(t=>{const r=player.sample(t);return {active:r.activeId,aim:r.aimReference,flash:r.flashVisible};});player.resetIncremental();let previous=0;
 for(let i=0;i<cursor.length;i++){const rec=player.advance(cursor[i]-previous);previous=cursor[i];assert.deepEqual({active:rec.activeId,aim:rec.aimReference,flash:rec.flashVisible},direct[i]);}
 check(true,'Frozen selection/clocks/flash/cursor and finite aim '+d.id,{samples:sorted.length});
 profiles.push({...d,bridgeDurationSeconds:.12,scenario:{sourcePhaseSeconds:d.phase,fadeSeconds:d.fade,requests:d.requests,carryMode:d.mode,taperPower:d.power,bridgeDurationSeconds:.12},endSeconds:end,sampleTimesSeconds:sorted,plan:player.plan,summary});player.dispose();
}
check(profiles.length===52&&profiles.filter(p=>p.group==='grid').length===32,'32grid and20fixtures with all4 frozen variants');
check(maxDirectionNormError<=1e-12,'Normalized diagnostic directions',{maxDirectionNormError});
check(maxNativeWhenInactive===0,'Candidate/native exact identity outside its own bridge',{maxNativeWhenInactive});
check(maxNativeAtAimFire===0,'Candidate/native exact identity at active native aim/fire and effective flash',{maxNativeAtAimFire});
assert.equal(trackHash(),trackBefore);assert.equal(trsHash(),trsBefore);assert.deepEqual(inputHashes(),before);check(true,'Original source tracks/default TRS and17protected file hashes preserved');
const raw=csv(rows),compressed=gzipSync(raw,{level:9,mtime:0}),ledger=csv(events);writeFileSync(join(out,outputs[1]),compressed);writeFileSync(join(out,outputs[2]),ledger);
const report={status:'PASS_FINITE_AIM_REFERENCE_DIAGNOSTIC',task:'ST-22-62',node:process.versions.node,three:T.REVISION,inputs:{helperSha256:sha(helper),recipeSha256:sha(recipe)},summary:{profiles:profiles.length,gridProfiles:32,fixtureProfiles:20,variants:4,traceRows:totalSamples,eventRows:events.length-1,guideLengthM:2,maxDirectionNormError,maxNativeWhenInactive,maxNativeAtAimFire},totals,checks,profiles,trace:{path:outputs[1],rows:totalSamples,uncompressedSha256:sha(raw),gzipSha256:sha(compressed),gzipBytes:compressed.length},ledger:{path:outputs[2],rows:events.length-1,sha256:sha(ledger)},protectedBefore:before,protectedAfter:inputHashes(),sourceImmutability:{trackBefore,trackAfter:trackHash(),trsBefore,trsAfter:trsHash()},units:{positions:'m',angle:'rad',forward:'normalized world linear-transform Muzzle local+Y',guideLength:'2m diagnostic only'},limits:cfg.limits};
writeFileSync(join(out,outputs[0]),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,checks:checks.length,summary:report.summary,totals},null,2));
