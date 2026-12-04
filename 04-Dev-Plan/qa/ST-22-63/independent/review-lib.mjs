import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

export const sha=b=>createHash('sha256').update(b).digest('hex');
export const load=p=>JSON.parse(readFileSync(p,'utf8'));
export const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
export function near(a,b,tol=1e-11,label='value'){
 assert(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol,`${label}: ${a} vs ${b}, tolerance ${tol}`);
}
export function poseHash(gltf){const nodes=[];gltf.scene.traverse(n=>nodes.push([n.name,n.position.toArray(),n.quaternion.toArray(),n.scale.toArray()]));return sha(JSON.stringify(nodes));}
export function tracksHash(gltf){return sha(JSON.stringify(gltf.animations.map(c=>[c.name,c.duration,...c.tracks.map(t=>[t.name,[...t.times],[...t.values]])])));}
export function mixerState(m){return{actionsTotal:m.stats.actions.total,actionsInUse:m.stats.actions.inUse,bindingsTotal:m.stats.bindings.total,bindingsInUse:m.stats.bindings.inUse};}
export function matrixPose(root){
 root.updateMatrixWorld(true);root.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});
 const nodes=['Pelvis','ArmR','ForearmR','Muzzle','FootL','FootR'];
 return Object.fromEntries(nodes.map(name=>{const n=root.getObjectByName(name);assert(n,name);return[name,{matrix:n.matrixWorld.toArray(),q:n.quaternion.toArray()}];}));
}
export function poseDelta(a,b){return Math.max(...Object.keys(a).flatMap(k=>a[k].matrix.map((x,i)=>Math.abs(x-b[k].matrix[i]))));}

export async function context(repo,{instrument=false}={}){
 const recipeRelative='05-Assets/prototype-3d/review/kai-unit-k/aim-reference-study/aim-reference-scenarios.json';
 const cfg=load(join(repo,recipeRelative));
 const frozenAudit=load(join(repo,'05-Assets/prototype-3d/review/kai-unit-k/aim-reference-study/aim-reference-audit.json'));
 const protectedFiles=Object.keys(frozenAudit.protectedAfter).concat([recipeRelative,'05-Assets/prototype-3d/review/kai-unit-k/aim-reference-study/aim-reference-player.mjs']);
 const hashes=()=>Object.fromEntries([...new Set(protectedFiles)].map(p=>[p,sha(readFileSync(join(repo,p)))]));
 const before=hashes();for(const[p,h]of Object.entries(frozenAudit.protectedAfter))assert.equal(before[p],h,p);
 const T0=await import(pathToFileURL(join(repo,'game/node_modules/three/build/three.module.js')));assert.equal(T0.REVISION,'170');
 const {GLTFLoader}=await import(pathToFileURL(join(repo,'game/node_modules/three/examples/jsm/loaders/GLTFLoader.js')));
 const {clone:sourceClone}=await import(pathToFileURL(join(repo,'game/node_modules/three/examples/jsm/utils/SkeletonUtils.js')));
 const parse=async p=>{const b=readFileSync(join(repo,p));return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
 const gltf=await parse(cfg.sourceRelative),fit=await parse(cfg.vfxRelative),mixers=[],clones=[];
 class TrackedMixer extends T0.AnimationMixer{constructor(root){super(root);this.reviewInitialDefaults=[];root.traverse(n=>this.reviewInitialDefaults.push([n,n.position.toArray(),n.quaternion.toArray(),n.scale.toArray()]));mixers.push(this);}}
 const T=instrument?{...T0,AnimationMixer:TrackedMixer}:T0;
 const cloneSkeleton=root=>{const c=sourceClone(root);if(instrument)clones.push(c);return c;};
 const {createAimReferenceReviewPlayer}=await import(pathToFileURL(join(repo,'05-Assets/prototype-3d/review/kai-unit-k/aim-reference-study/aim-reference-player.mjs')));
 const {createTaperedVelocityCarryReviewPlayer}=await import(pathToFileURL(join(repo,cfg.taperedHelperRelative)));
 const {createVelocityCarryReviewPlayer}=await import(pathToFileURL(join(repo,cfg.velocityCarryHelperRelative)));
 const {createPoseCarryReviewPlayer}=await import(pathToFileURL(join(repo,cfg.poseCarryHelperRelative)));
 const {createRetriggerReviewPlayer}=await import(pathToFileURL(join(repo,cfg.coordinatorHelperRelative)));
 const {createShootOverlayPlayer}=await import(pathToFileURL(join(repo,cfg.overlayHelperRelative)));
 const clockAPI=await import(pathToFileURL(join(repo,cfg.clockHelperRelative)));
 const velocityMathAPI=await import(pathToFileURL(join(repo,cfg.velocityMathRelative)));
 const deps={createAimReferenceReviewPlayer,createTaperedVelocityCarryReviewPlayer,createVelocityCarryReviewPlayer,createPoseCarryReviewPlayer,createRetriggerReviewPlayer,createShootOverlayPlayer,clockAPI,velocityMathAPI,cloneSkeleton};
 let sharedDisposals=0;const watched=new Set,watchedKinds={geometry:0,material:0,texture:0};
 function watch(x,kind){if(x&&!watched.has(x)){watched.add(x);watchedKinds[kind]++;x.addEventListener('dispose',()=>sharedDisposals++);}}
 for(const source of[gltf.scene,fit.scene])source.traverse(n=>{watch(n.geometry,'geometry');for(const m of(Array.isArray(n.material)?n.material:n.material?[n.material]:[])){watch(m,'material');for(const v of Object.values(m))if(v?.isTexture)watch(v,'texture');}});
 return{T,T0,gltf,fit,cfg,deps,mixers,clones,hashes,before,watchedKinds,initial:{characterPose:poseHash(gltf),characterTracks:tracksHash(gltf),fitPose:poseHash(fit),fitTracks:tracksHash(fit)},get sharedDisposals(){return sharedDisposals;}};
}

// Independent event interval, deliberately not using Worker event helpers.
export function expectedEvents(plan,from,to,generation,{cancel=false}={}){
 return plan.fireLedger.filter(e=>e.status==='scheduled'&&e.timeSeconds>from&&(cancel?e.timeSeconds<to:e.timeSeconds<=to)).map(e=>({...e,generation}));
}
export function eventKeys(events){return events.map(e=>({id:e.id,timeSeconds:e.timeSeconds,generation:e.generation}));}
export function assertReleased(mixers,{label='retired',fxDefaults=false}={}){
 for(const m of mixers){
  assert.deepEqual(mixerState(m),{actionsTotal:0,actionsInUse:0,bindingsTotal:0,bindingsInUse:0},label+' mixer uncache');
  const root=m.getRoot();assert.equal(root.parent,null,label+' root detached');
  if(fxDefaults&&root.name==='Fit_MuzzleMount')for(const[n,p,q,s]of m.reviewInitialDefaults){assert.deepEqual(n.position.toArray(),p,label+' FX position');assert.deepEqual(n.quaternion.toArray(),q,label+' FX quaternion');assert.deepEqual(n.scale.toArray(),s,label+' FX scale');}
 }
}
