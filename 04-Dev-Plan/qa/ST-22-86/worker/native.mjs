// ST85 finite Shoot sweep. Adapted from pinned ST84 native.mjs; no key edits or interpolation replacement.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
const [repo,out,tmp,bpyPath]=process.argv.slice(2),base=path.join(repo,'game/node_modules/three');
const T=await import(pathToFileURL(path.join(base,'build/three.module.js'))),{GLTFLoader}=await import(pathToFileURL(path.join(base,'examples/jsm/loaders/GLTFLoader.js'))),{clone}=await import(pathToFileURL(path.join(base,'examples/jsm/utils/SkeletonUtils.js')));
globalThis.ProgressEvent??=class {constructor(type,x){this.type=type;Object.assign(this,x);}};
const relative='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb',bytes=fs.readFileSync(path.join(repo,relative)),g=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
g.scene.traverse(o=>{const a=g.parser.associations.get(o);if(a)o.userData.st85Association={...a};});
const f64sha=values=>{const b=Buffer.alloc(values.length*8);values.forEach((v,i)=>b.writeDoubleLE(v,i*8));return crypto.createHash('sha256').update(b).digest('hex');};
const clip=g.animations.find(c=>c.name==='Shoot'),bpy=JSON.parse(fs.readFileSync(bpyPath,'utf8')),grid=JSON.parse(fs.readFileSync(path.join(repo,'04-Dev-Plan/qa/ST-22-85/sampling-grid.json'),'utf8'));
assert.equal(bpy.rows.length,45);assert.equal(grid.rows.length,45);const rows=[];let referencePrimitives,ownedInUse=0,maxOwnedInUse=0,totalOwned=0;
for(let ri=0;ri<grid.rows.length;ri++){
 const sample=grid.rows[ri],br=bpy.rows[ri];assert.equal(br.rowId,sample.rowId);const time=br.states[0].clock.actualSeconds;
 const root=clone(g.scene),mixer=new T.AnimationMixer(root),action=mixer.clipAction(clip);ownedInUse++;totalOwned++;maxOwnedInUse=Math.max(maxOwnedInUse,ownedInUse);let points,muzzle,clock,cleanup,primitives=[];
 try{
  action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();mixer.setTime(time);root.updateMatrixWorld(true);root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
  const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh){const a=o.userData.st85Association;meshes[a.primitives]=o;primitives.push({primitive:a.primitives,mesh:a.meshes,count:o.geometry.attributes.position.count,attributeF64Sha256:Object.fromEntries([['POSITION','position'],['JOINTS_0','skinIndex'],['WEIGHTS_0','skinWeight']].map(([r,k])=>[r,f64sha(Array.from(o.geometry.attributes[k].array))])),indicesF64Sha256:f64sha(Array.from(o.geometry.index.array)),materialName:o.material.name,morphAttributes:Object.keys(o.geometry.morphAttributes)});}});
  primitives.sort((a,b)=>a.primitive-b.primitive);let offset=0;points=[];
  for(const p of primitives){p.offset=offset;offset+=p.count;const m=meshes[p.primitive];for(let i=0;i<p.count;i++){const v=m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld);points.push([v.x,-v.z,v.y]);}}
  const sockets=[];root.traverse(o=>{if(o.userData.st85Association?.nodes===1)sockets.push(o);});assert.equal(sockets.length,1);assert.equal(sockets[0].name,'Muzzle');const v=sockets[0].getWorldPosition(new T.Vector3());muzzle=[v.x,-v.z,v.y];
  assert.equal(points.length,6832);assert(points.flat().concat(muzzle).every(Number.isFinite));
  clock={seconds:time,time:mixer.time,actionTime:action.time,duration:clip.duration,weight:action.getEffectiveWeight(),rawTimeScale:action.timeScale,effectiveTimeScale:action.getEffectiveTimeScale(),cachedEffectiveTimeScale:action._effectiveTimeScale,paused:action.paused,enabled:action.enabled,loop:action.loop,clamp:action.clampWhenFinished,activeActions:mixer.stats.actions.inUse,oneSetTimeUpdate:true,clampObserved:action.paused&&action.time===clip.duration};
  const finish=time>0&&time>=clip.duration;assert.equal(clock.time,time);assert.equal(clock.actionTime,finish?clip.duration:time);assert.equal(clock.paused,finish);assert.equal(clock.enabled,true);assert.equal(clock.weight,1);assert.equal(clock.rawTimeScale,1);assert.equal(clock.effectiveTimeScale,1);assert.equal(clock.cachedEffectiveTimeScale,1);assert.equal(clock.activeActions,1);assert.equal(clock.loop,T.LoopOnce);assert.equal(clock.clampObserved,finish);
 }finally{mixer.stopAllAction();mixer.uncacheRoot(root);ownedInUse--;cleanup={activeActions:mixer.stats.actions.inUse,stoppedAndUncached:true};assert.equal(cleanup.activeActions,0);}
 if(referencePrimitives===undefined)referencePrimitives=primitives;else assert.deepEqual(primitives,referencePrimitives);
 fs.writeFileSync(path.join(tmp,sample.rowId+'-N-points.json'),JSON.stringify(points)+'\n');
 rows.push({rowId:sample.rowId,clock,coordinateF64Sha256:f64sha(points.flat()),vertex3934:points[3934],muzzleOrigin:muzzle,cleanup});
 process.stdout.write(JSON.stringify({row:sample.rowId,nativeActionTime:clock.actionTime,paused:clock.paused})+'\n');
}
assert.equal(ownedInUse,0);assert.equal(maxOwnedInUse,1);assert.equal(totalOwned,45);
fs.writeFileSync(out,JSON.stringify({node:process.version,three:T.REVISION,logicalRows:rows.length,rows,primitives:referencePrimitives,muzzleRawNode:1,sourceGLBParseCount:1,ownedRigMixerActionCount:totalOwned,maxOwnedAnimatedRigMixerActionsInUse:maxOwnedInUse,sharedST84Implementation:'04-Dev-Plan/qa/ST-22-84/worker/native.mjs: loader/correspondence/vertex/Muzzle policy reused and extended, not independent implementation',cleanup:{ownedAnimatedRigMixerActionsInUse:ownedInUse,allRowsStoppedAndUncached:true}},null,2)+'\n');
