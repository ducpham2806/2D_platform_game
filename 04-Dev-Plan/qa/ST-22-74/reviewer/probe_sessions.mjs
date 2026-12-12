/** Independent behavioral probes against actual frozen GLB and frozen67/70 sessions.
 * node probe_sessions.mjs REPO STUDY FRESH_EXTERNAL_OUTPUT */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const [repoArg,studyArg,outArg]=process.argv.slice(2),repo=resolve(repoArg),out=resolve(outArg);
assert(out!=='/'&&out!==repo&&!out.startsWith(repo+'/')&&!repo.startsWith(out+'/'));assert(!existsSync(out),'Fresh external output required');for(let p=out;;p=dirname(p)){if(existsSync(p))assert(!lstatSync(p).isSymbolicLink());if(dirname(p)===p)break;}mkdirSync(out,{recursive:true});
const pins=JSON.parse(readFileSync(new URL('./input-pins.json',import.meta.url))),hashes={},loadBytes=p=>{const b=readFileSync(join(repo,p));hashes[p]=createHash('sha256').update(b).digest('hex');assert.equal(hashes[p],pins[p],'Changed tested input '+p);return b;};
const importRel=async p=>{loadBytes(p);return import(pathToFileURL(join(repo,p)));};
const cfg71=JSON.parse(loadBytes('05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study/single-rig-aim-cue-scenarios.json'));
const baselineConfig=JSON.parse(loadBytes(cfg71.recipe70Relative)),candidateConfig=JSON.parse(loadBytes(join(resolve(studyArg),'single-rig-short-bridge-scenarios.json').slice(repo.length+1))); const config=baselineConfig;
const T=await importRel('game/node_modules/three/build/three.module.js');
const {GLTFLoader}=await importRel('game/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
const {clone}=await importRel('game/node_modules/three/examples/jsm/utils/SkeletonUtils.js');
const {measureSingleRigAimReference:observe,aimReferenceMetrics:metric}=await importRel('05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study/single-rig-aim-reference.mjs');
const f70=(await importRel(cfg71.helper70Relative)).createSingleRigVelocityCarrySession;
globalThis.ProgressEvent??=class{constructor(type,fields){this.type=type;Object.assign(this,fields);}};
async function glb(p){const b=loadBytes(p);return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}
const g=await glb(config.sourceRelative),fx=await glb(config.vfxRelative),groups=[],witnesses=[];
const gap=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
function snapshot(asset){const rows=[];asset.scene.traverse(n=>{rows.push([n.uuid,n.parent?.uuid,n.position.toArray(),n.quaternion.toArray(),n.scale.toArray(),n.matrix.toArray(),n.matrixWorld.toArray()]);if(n.geometry)for(const [k,v]of Object.entries(n.geometry.attributes)){const a=v.array??v.data.array;rows.push([k,createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex')]);}});for(const clip of asset.animations)for(const track of clip.tracks)rows.push([clip.name,track.name,Array.from(track.times),Array.from(track.values)]);return JSON.stringify(rows);}
const sourceBefore=[snapshot(g),snapshot(fx)];
function ownedSnapshot(s){const r=s.getOwnedResources(),rows=[];for(const root of [s.rootGroup,r.characterRoot,r.effectMount])root?.traverse(n=>rows.push([n.uuid,n.parent?.uuid,n.position.toArray(),n.quaternion.toArray(),n.scale.toArray(),n.matrix.toArray(),n.matrixWorld.toArray(),n.matrixWorldNeedsUpdate]));return JSON.stringify([s.inspect(),rows,r.characterMixer?._actions.map(a=>[a.time,a.enabled,a.weight]),r.effectMixer?._actions.map(a=>[a.time,a.enabled,a.weight])]);}
function independentFK(s){const receipt=s.inspect(),root=s.getOwnedResources().characterRoot,muzzle=root.getObjectByName('Muzzle'),chain=[];for(let n=muzzle;n;n=n.parent)chain.unshift(n);let a=new T.Matrix4(),native=new T.Matrix4();for(const n of chain){let nq=n.quaternion;const i=['ArmR','ForearmR'].indexOf(n.name);if(i>=0)nq=new T.Quaternion().fromArray(receipt.carry.nativeLocalQuaternions[i]);a.multiply(new T.Matrix4().compose(n.position,n.quaternion,n.scale));native.multiply(new T.Matrix4().compose(n.position,nq,n.scale));}return {a:a.toArray(),native:native.toArray()};}
function test(name,fn){const detail=fn();groups.push({name,status:'PASS',detail});}
test('metric fixtures affine/nonuniform/+Y and degenerate/revision rejection',()=>{
const a=new T.Matrix4().compose(new T.Vector3(2,-3,7),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2),new T.Vector3(3,8,2)),b=new T.Matrix4().makeTranslation(1,2,3);const before=JSON.stringify([a.toArray(),b.toArray()]),m=metric(a,b,2);assert(Math.abs(m.angleRadians-Math.PI/2)<1e-14);assert(Math.abs(m.actualForward[0]+1)<1e-14);assert.equal(JSON.stringify([a.toArray(),b.toArray()]),before);for(const length of [0,-1,Infinity,NaN])assert.throws(()=>metric(a,b,length));assert.throws(()=>metric(new T.Matrix4().makeScale(1,0,1),b,2));assert.throws(()=>metric([NaN],b,2));assert.throws(()=>observe({...T,REVISION:'169'},{},2));return {angle:m.angleRadians,forward:m.actualForward};});
test('both duration support and invalid duration precondition',()=>{for(const duration of [0,-.1,Infinity,NaN,.6000000238418579,config.velocitySampleSeconds*2])assert.throws(()=>f70(T,g,fx,{...config,bridgeDurationSeconds:duration},{cloneSkeleton:clone}));assert.equal(candidateConfig.bridgeDurationSeconds,.08);assert.equal(baselineConfig.bridgeDurationSeconds,.12);return {acceptedDurations:[.08,.12],invalidConfigurations:6};});
for(const [name,factory,config]of [['control70',f70,baselineConfig],['short74',f70,candidateConfig]]){
 const parent=new T.Group(),grand=new T.Group();grand.position.set(-3,.2,1);grand.rotation.set(.1,-.2,.35);grand.scale.set(.8,1.4,2);parent.position.set(1,.4,-2);parent.rotation.set(.3,-.1,.2);parent.scale.set(1.5,.6,1.2);grand.add(parent);
 const s=factory(T,g,fx,config,{cloneSkeleton:clone});parent.add(s.rootGroup);s.advance(.3);s.triggerShoot();s.advance(.04);s.triggerShoot();s.advance(.03);
 test(name+' no source updates/clone/rig/mixer allocation, output deep copies',()=>{
  const r=s.getOwnedResources(),before=ownedSnapshot(s),undo=[];
  s.rootGroup.traverse(n=>{for(const key of ['updateMatrix','updateMatrixWorld','updateWorldMatrix','clone']){undo.push([n,key,n[key]]);n[key]=()=>{throw Error('Observer source mutation '+key);};}});
  const proxy=new Proxy(T,{get(t,k){if(['AnimationMixer','Group','Object3D','Skeleton','Bone'].includes(k))throw Error('Observer allocated '+k);return t[k];}});
  for(let i=0;i<16;i++)observe(proxy,s,2);
  const observed=observe(T,s,2),beforeOutput=JSON.stringify(observed);function poison(x){if(Array.isArray(x)&&x.length&&typeof x[0]==='number'){x[0]=999;return;}if(x&&typeof x==='object')for(const v of Object.values(x))poison(v);}poison(observed);
  assert.equal(ownedSnapshot(s),before);assert.equal(JSON.stringify(observe(T,s,2)),beforeOutput);for(const [n,k,v]of undo)n[k]=v;return {observations:18};
 });
 test(name+' current cache/external affine chain FK and dirty/stale/static rejection',()=>{
  let expected=independentFK(s),m=observe(T,s,2);assert(gap(expected.a,m.actualWorldMatrix)<1e-12);assert(gap(expected.native,m.nativeWorldMatrix)<1e-12);
  const old=m.nativeWorldMatrix;s.advance(.017);m=observe(T,s,2);assert(gap(old,m.nativeWorldMatrix)>1e-5);assert(gap(independentFK(s).native,m.nativeWorldMatrix)<1e-12);
  const r=s.getOwnedResources(),muzzle=r.characterRoot.getObjectByName('Muzzle');const base=muzzle.position.clone();muzzle.position.x+=.01;assert.throws(()=>observe(T,s,2),/Dirty local/);muzzle.position.copy(base);s.advance(0);
  const saved=muzzle.matrixWorld.clone();muzzle.matrixWorld.elements[12]+=.01;assert.throws(()=>observe(T,s,2),/stale world/);muzzle.matrixWorld.copy(saved);
  parent.position.x+=.04;assert.throws(()=>observe(T,s,2),/Dirty ancestor/);s.advance(0);assert.doesNotThrow(()=>observe(T,s,2));
  grand.updateMatrix();grand.matrixAutoUpdate=false;assert.throws(()=>observe(T,s,2),/static parent/);grand.matrixAutoUpdate=true;
  muzzle.matrixAutoUpdate=false;assert.throws(()=>observe(T,s,2),/fresh auto-updated/);muzzle.matrixAutoUpdate=true;s.advance(0);
  const corrupt={inspect:()=>({...s.inspect(),carry:{...s.inspect().carry,nativeLocalQuaternions:[[NaN,0,0,1],[0,0,0,1]]}}),getOwnedResources:()=>s.getOwnedResources()};assert.throws(()=>observe(T,corrupt,2),/native arm cache/);
  return {currentNativeChange:gap(old,m.nativeWorldMatrix),externalScale:grand.scale.toArray()};
 });
 test(name+' paused character/source clocks separate from manual FX, reset/dispose',()=>{
  s.triggerBurst();const a=observe(T,s,2),r=s.inspect();s.advance(.15,{paused:true});const b=observe(T,s,2);assert.deepEqual(a,b);assert(s.inspect().burst.visible);assert(s.inspect().effectMixerTime>r.effectMixerTime);s.advance(.1,{paused:true});assert(!s.inspect().burst.visible);assert.deepEqual(a,observe(T,s,2));
  s.triggerShoot();const retrigger=observe(T,s,2);assert.equal(retrigger.sourceClock.shotAgeSeconds,0);assert.equal(retrigger.sourceClock.characterMixerTime,a.sourceClock.characterMixerTime);const nativeJump=gap(a.nativeWorldMatrix,retrigger.nativeWorldMatrix);const global=s.inspect().characterMixerTime;s.reset();assert.equal(s.inspect().characterMixerTime,global);assert.equal(s.inspect().shot.triggerCount,0);const reset=observe(T,s,2);assert.equal(reset.sourceClock.shotAgeSeconds,0);assert.equal(reset.helperTotalMixers,2);s.dispose();assert.equal(observe(T,s,2),null);assert.equal(s.inspect().resources.totalMixerCount,0);witnesses.push({name,nativeReferenceRetriggerMatrixJump:nativeJump,globalCharacterClockRetainedByReset:global});return {nativeReferenceRetriggerMatrixJump:nativeJump};
 });
}
test('actual GLB source TRS/geometry/tracks remain byte-equivalent in memory',()=>{assert.equal(snapshot(g),sourceBefore[0]);assert.equal(snapshot(fx),sourceBefore[1]);return {assets:2};});
const source=readFileSync(join(repo,'04-Dev-Plan/qa/ST-22-74/render-short-bridge.mjs'),'utf8');assert(source.includes('guides.visible = Boolean(latestAim)'));assert(source.includes('if (!latestAim) return;'));assert(!source.includes('sphere.dispose('));assert(!source.includes('guides.clear('));
groups.push({name:'74 dispose debug lifecycle source inspection',status:'PASS',detail:'Dispose hides six guide primitives and nulls DTO; retains previous CPU Float32 coordinates/meshes/materials. No renderer geometry disposal or GPU/GC claim.'});
writeFileSync(join(out,'observer-report.json'),JSON.stringify({status:'PASS_WITH_LIMITS',threeRevision:T.REVISION,groups,witnesses,inputHashes:hashes,limits:['Adapted from independent73 probe_observer.mjs, pinned source; new .08 and .12 executions against SAME helper70', 'Own FK uses Three compose + live helper/native cache; raw GLB independent oracle is in review_core.py','No new source/scene mutations by observer; session mutations here are isolated cloned probes','Source clock is character authored mixer/shot/carry receipt, excludes separately advancing effect mixer clock']},null,2)+'\n');
console.log(JSON.stringify({groups:groups.length,witnesses}));
