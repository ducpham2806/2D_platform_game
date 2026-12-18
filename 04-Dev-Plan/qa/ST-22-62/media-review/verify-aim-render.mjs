/** Independent ST62 guide audit. No Worker or renderer code imports.
 * node verify-aim-render.mjs REPO MEDIA OUT_JSON EXPECTED_SHA [REPORT_NAME]
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,realpathSync,existsSync,lstatSync} from 'node:fs';
import {resolve,join,dirname,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const [repoArg,mediaArg,outArg,expectedSha,reportName='aim-reference-render-report.json']=process.argv.slice(2);
assert(repoArg&&mediaArg&&outArg&&/^[0-9a-f]{64}$/.test(expectedSha));
const repo=realpathSync(resolve(repoArg)),media=realpathSync(resolve(mediaArg)),out=resolve(outArg),inside=p=>p===repo||p.startsWith(repo+'/');
for(const p of [out,out.replace(/\.json$/,'.csv')]){assert(!inside(p));let a=p;while(!existsSync(a))a=dirname(a);assert(!inside(resolve(realpathSync(a),relative(a,p))));try{const st=lstatSync(p);assert(!st.isSymbolicLink()&&st.isFile()&&st.nlink===1);}catch(e){if(e.code!=='ENOENT')throw e;}}
mkdirSync(dirname(out),{recursive:true});
const sha=b=>createHash('sha256').update(b).digest('hex'),oldDir=join(repo,'04-Dev-Plan/qa/ST-22-61/media-review'),libDir=join(repo,'04-Dev-Plan/qa/ST-22-56/media-review');
const frozenInputs={
 '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb':'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971',
 '05-Assets/prototype-3d/review/kai-unit-k/tapered-velocity-study/tapered-velocity-carry-player.mjs':'2968e4ae4a0faac258419ed85d6c6cd936ea814cc9dbababd3b8942a5e74e3a7',
 '04-Dev-Plan/qa/ST-22-61/media-review/taper-carry-math.mjs':'abb3e2008f815328b7b7eb2eb848d6891dd1f0c9c4112cb6efe6d9fad3841114',
 '04-Dev-Plan/qa/ST-22-56/media-review/gltf-audit-lib.mjs':'f51e37ab33ade516cfb88c3e079d3473cde9b8dc2a169883bcb377fa09615fb9',
 '04-Dev-Plan/qa/ST-22-56/media-review/overlay-math.mjs':'bb029b0c94c8aae41efdcde9d798e2304a486787db9f77a9aadcb08843e05d21',
 '04-Dev-Plan/qa/ST-22-56/media-review/blend-math.mjs':'be9d300063b822bb8b93a25da445ff445fe18ed2d400f19dc7991ee78ab43b61',
 '04-Dev-Plan/qa/ST-22-56/media-review/retime-math.mjs':'380e108dfe3f6850f2d5fcd046ecc1f88bb0d78412cc07d0efff5dbd6fa20375'
};
for(const [name,h] of Object.entries(frozenInputs))assert.equal(sha(readFileSync(join(repo,name))),h,name);
const {schedule,current,createCarryOracle}=await import(pathToFileURL(join(oldDir,'taper-carry-math.mjs')));
const {readGLB}=await import(pathToFileURL(join(libDir,'gltf-audit-lib.mjs'))),{createRawOverlay}=await import(pathToFileURL(join(libDir,'overlay-math.mjs'))),T=await import(pathToFileURL(join(repo,'game/node_modules/three/build/three.module.js')));assert.equal(T.REVISION,'170');
const bytes=readFileSync(join(media,reportName));assert.equal(sha(bytes),expectedSha);const r=JSON.parse(bytes);assert.equal(r.status,'PASS_RENDER_MAPPING_ONLY');assert.deepEqual(r.errors,[]);
assert.equal(r.helperSha256,'0b4863d27f9d180470a1da1cc3b5a6454b98501e6ae6a04e1ec92969948f6805');assert.equal(r.settingsSha256,'bc874c5794115dfeee250170c3a86351668eef0fde587f991c6cad57a256431a');assert.equal(r.taperedSha256,'2968e4ae4a0faac258419ed85d6c6cd936ea814cc9dbababd3b8942a5e74e3a7');
const raw=readGLB(join(repo,Object.keys(frozenInputs)[0])),math=createRawOverlay(T,raw),s=r.settings,cfg=r.info.scenario;
assert.equal(cfg.sourcePhaseSeconds,.6);assert.equal(cfg.fadeSeconds,.36);assert.equal(cfg.bridgeDurationSeconds,.12);assert.deepEqual(cfg.modes,['velocity-carry','tapered-velocity-carry']);assert.equal(cfg.taperPower,3);
const expectedRequests=[{id:'A',time:.24},{id:'B',time:.44}];if(r.caseName==='rapid')expectedRequests.splice(1,1,{id:'B',time:.28},{id:'C',time:.32});else assert.equal(r.caseName,'default');assert.deepEqual(cfg.requests,expectedRequests);
const plan=schedule(cfg.requests,math.shootDuration,s.fireTimeSeconds,s.flashEndSeconds),ocfg={phase:cfg.sourcePhaseSeconds,fade:cfg.fadeSeconds,cap:s.maxTargetClockAtFadeEndSeconds,catchup:s.catchUpSeconds,fadeIn:s.overlayFadeInSeconds,fadeOut:s.overlayFadeOutSeconds,fire:s.fireTimeSeconds,flashEnd:s.flashEndSeconds,bridgeDuration:cfg.bridgeDurationSeconds,captureStep:cfg.captureStepSeconds??s.captureStepSeconds,taperPower:3};
const oracles=cfg.modes.map(m=>createCarryOracle(T,raw,math,plan,ocfg,m)),muzzle=raw.j.nodes.findIndex(n=>n.name==='Muzzle'),arms=['Arm.R','Forearm.R'].map(n=>raw.j.nodes.findIndex(j=>j.name===n));assert(muzzle>=0&&arms.every(i=>i>=0));
const oldNames={default:'3771376bff2ba76ea1b00ef4e7fffc2a85ad0db62a23aa24a413c76e10b4655e',rapid:'b77d278d264a547b15b02fe5f62e0bfaf6e57e72a805651055ebecb76d7a20d2'},oldBytes=readFileSync(join(repo,'04-Dev-Plan/qa/ST-22-61/media',r.caseName,'tapered-velocity-render-report.json'));assert.equal(sha(oldBytes),oldNames[r.caseName]);const old=JSON.parse(oldBytes),at=new Map([...old.frames,...old.samples].map(x=>[String(x.elapsedFromFade),x]));
const vector=v=>new T.Vector3(...v),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),delta=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i]))),unit=v=>{const m=Math.hypot(...v);assert(m>1e-12);return v.map(x=>x/m);},frame=m=>{const a=m.elements;return{position:a.slice(12,15),forward:unit(a.slice(4,7))};},tip=(p,d,L)=>p.map((v,i)=>v+L*d[i]),angle=(a,b)=>Math.atan2(vector(a).cross(vector(b)).length(),Math.max(-1,Math.min(1,vector(a).dot(vector(b)))));
let context='';const near=(a,b,tol=1e-9)=>assert(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol,`${context}: ${a} != ${b}`),vecNear=(a,b,tol)=>{assert.equal(a.length,b.length);a.forEach((v,i)=>near(v,b[i],tol));};
const summary={status:'PASS_FINITE_RAW_AIM_GUIDE_AND_FROZEN_MOTION_RECEIPTS',case:r.caseName,reportSha256:expectedSha,frozenInputs,reference:'same-time selected incoming native pose; not oldC0 or a gameplay target',guideLengthM:2,frames:r.frames.length,stills:r.samples.length,panelPoses:0,frozenExactTimePanelComparisons:0,maskedQuaternionSamples:0,actorStateChecks:0,maxRawActualMuzzleErrorM:0,maxRawNativeMuzzleErrorM:0,maxRawForwardComponentError:0,maxRawAngleErrorRad:0,maxRecordedMetricRecomputationResidual:0,maxRecordedTipErrorM:0,maxRenderedFloat32EndpointErrorM:0,renderedGuideLineEndpoints:0,renderedTipMarkers:0,maxRawMaskedQuaternionComponentError:0,counts:{bridge:0,nonbridge:0,effectiveFlash:0,nativeAim:0},maxima:{socketSeparationM:0,angleRadians:0,tipSeparationM:0},witnesses:{},limits:['Fixed-root, finite default/rapid guide preview only. Diagnostic length2m is not weapon range, target miss, projectile or hit result.','Native reference is same-time incoming native pose; neither guide is a target or the old pose-only C0 reference.','Frozen raw scalar interpolation and FK are independent of Worker and renderer. Source quaternion norms stay raw; comparison residuals are not an acceptance threshold.','Matching sampled native aim/fire and decoded images does not establish natural motion, universal C1/C2, collision/contact, gameplay cadence, runtime/performance or G1 acceptance.']};
const rows=['kind,index,panel,time_s,mode,active,bridge,flash,socket_separation_m,angle_rad,tip_separation_m,raw_actual_muzzle_error_m,raw_native_muzzle_error_m,raw_forward_error'];
for(const [kind,list] of [['frame',r.frames],['still',r.samples]])for(let i=0;i<list.length;i++){
 const x=list[i],t=x.elapsedFromFade;assert.equal(x.panels.length,2);const selected=current(plan,t);
 for(let k=0;k<2;k++){
  context=`${kind}/${i}/panel${k}/t${t}`;const p=x.panels[k],a=p.aimReference,oracle=oracles[k],ideal=oracle.sample(t),native=oracle.native(t,selected),actualFrame=frame(ideal.world[muzzle]),nativeFrame=frame(native.world[muzzle]);assert(a);assert.equal(p.carryMode,cfg.modes[k]);assert.equal(p.activeId,selected?.id??null);assert.equal(p.selectedActorId,p.activeId);assert.equal(p.bridgeActive,ideal.carryActive);assert.equal(a.referenceActorId,p.selectedActorId);near(a.guideLengthM,2,0);
  vecNear(a.actualMuzzleM,actualFrame.position,1e-6);vecNear(a.nativeMuzzleM,nativeFrame.position,1e-6);vecNear(a.actualForward,actualFrame.forward,1e-6);vecNear(a.nativeForward,nativeFrame.forward,1e-6);
  for(const d of [a.actualForward,a.nativeForward])near(Math.hypot(...d),1,1e-12);
  const guides=p.guides;assert(guides);assert.equal(guides.guideLengthM,2);assert.equal(guides.reference,'same-time-native-incoming');assert.equal(guides.depthTest,false);assert.deepEqual(guides.colors,{actual:'#40e5ff',native:'#ffb454'});
  for(const name of ['actual','native']){const g=guides.rendered[name],origin=a[name==='actual'?'actualMuzzleM':'nativeMuzzleM'],end=a[name==='actual'?'actualTipM':'nativeTipM'];assert.deepEqual(g.originM,origin.map(Math.fround));assert.deepEqual(g.tipM,end.map(Math.fround));assert.deepEqual(g.tipMarkerM,end);summary.maxRenderedFloat32EndpointErrorM=Math.max(summary.maxRenderedFloat32EndpointErrorM,dist(g.originM,origin),dist(g.tipM,end));summary.renderedGuideLineEndpoints+=2;summary.renderedTipMarkers++;}

  const values={socketSeparationM:dist(a.actualMuzzleM,a.nativeMuzzleM),angleRadians:angle(a.actualForward,a.nativeForward),tipSeparationM:dist(tip(a.actualMuzzleM,a.actualForward,2),tip(a.nativeMuzzleM,a.nativeForward,2))};
  vecNear(a.actualTipM,tip(a.actualMuzzleM,a.actualForward,2),1e-12);vecNear(a.nativeTipM,tip(a.nativeMuzzleM,a.nativeForward,2),1e-12);
  for(const [key,value] of Object.entries(values)){near(a[key],value,1e-12);summary.maxRecordedMetricRecomputationResidual=Math.max(summary.maxRecordedMetricRecomputationResidual,Math.abs(a[key]-value));if(value>summary.maxima[key]){summary.maxima[key]=value;summary.witnesses[key]={kind,index:i,panel:k,timeSeconds:t,mode:p.carryMode,value};}}
  const actualError=delta(a.actualMuzzleM,actualFrame.position),nativeError=delta(a.nativeMuzzleM,nativeFrame.position),forwardError=Math.max(delta(a.actualForward,actualFrame.forward),delta(a.nativeForward,nativeFrame.forward));summary.maxRawActualMuzzleErrorM=Math.max(summary.maxRawActualMuzzleErrorM,actualError);summary.maxRawNativeMuzzleErrorM=Math.max(summary.maxRawNativeMuzzleErrorM,nativeError);summary.maxRawForwardComponentError=Math.max(summary.maxRawForwardComponentError,forwardError);summary.maxRawAngleErrorRad=Math.max(summary.maxRawAngleErrorRad,Math.abs(a.angleRadians-angle(actualFrame.forward,nativeFrame.forward)));summary.maxRecordedTipErrorM=Math.max(summary.maxRecordedTipErrorM,dist(a.actualTipM,tip(a.actualMuzzleM,a.actualForward,2)),dist(a.nativeTipM,tip(a.nativeMuzzleM,a.nativeForward,2)));
  assert.equal(p.maskedLocalQuaternions.length,2);p.maskedLocalQuaternions.forEach((q,j)=>{vecNear(q,ideal.locals[arms[j]].rotation,1e-6);summary.maxRawMaskedQuaternionComponentError=Math.max(summary.maxRawMaskedQuaternionComponentError,delta(q,ideal.locals[arms[j]].rotation));summary.maskedQuaternionSamples++;});
  const flash=!!(selected&&selected.allowed&&t>=selected.fire&&t<selected.flashStop);assert.equal(p.flashVisible,flash);assert.equal(p.fx.visible,flash);assert.equal(p.actorStates.filter(a=>a.visible).length,1);assert.equal(p.actorStates.filter(a=>a.mountVisible).length,flash?1:0);summary.actorStateChecks+=p.actorStates.length;
  if(p.bridgeActive)summary.counts.bridge++;else summary.counts.nonbridge++;
  if(flash){summary.counts.effectiveFlash++;for(const v of Object.values(values))near(v,0,1e-12);}
  if(selected&&t>=selected.start+s.aimWindowStartSeconds&&t<selected.effectiveEnd){summary.counts.nativeAim++;for(const v of Object.values(values))near(v,0,1e-12);}
  const frozen=at.get(String(t));if(frozen){const f=frozen.panels[k];for(const [key,value] of Object.entries(f))assert.deepEqual(p[key],value,`Frozen exact-time ${key}`);summary.frozenExactTimePanelComparisons++;}
  summary.panelPoses++;rows.push([kind,i,k,t,p.carryMode,p.activeId??'',+p.bridgeActive,+flash,a.socketSeparationM,a.angleRadians,a.tipSeparationM,actualError,nativeError,forwardError].join(','));
 }
}
assert(summary.counts.bridge&&summary.counts.effectiveFlash&&summary.counts.nativeAim&&summary.frozenExactTimePanelComparisons);
for(const [name,h] of Object.entries(frozenInputs))assert.equal(sha(readFileSync(join(repo,name))),h,name);
writeFileSync(out,JSON.stringify(summary,null,2)+'\n');writeFileSync(out.replace(/\.json$/,'.csv'),rows.join('\n')+'\n');console.log(JSON.stringify(summary,null,2));
