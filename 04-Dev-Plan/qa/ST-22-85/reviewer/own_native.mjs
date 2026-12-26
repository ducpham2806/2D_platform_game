// Independently written selected-role native measurement. Installed r170 only, fresh root per row.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import {pathToFileURL} from 'node:url'; import assert from 'node:assert/strict';
const [repo,bpyFile,output]=process.argv.slice(2),home=path.join(repo,'game/node_modules/three');
const three=await import(pathToFileURL(path.join(home,'build/three.module.js')));
const {GLTFLoader}=await import(pathToFileURL(path.join(home,'examples/jsm/loaders/GLTFLoader.js')));
const {clone}=await import(pathToFileURL(path.join(home,'examples/jsm/utils/SkeletonUtils.js')));
globalThis.ProgressEvent??=class{constructor(type,values){this.type=type;Object.assign(this,values);}};
const data=fs.readFileSync(path.join(repo,'05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'));
const loaded=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
// Keep loader correspondence through clone without depending on mesh traversal order.
loaded.scene.traverse(o=>{let a=loaded.parser.associations.get(o);if(a)o.userData.review85=Object.assign({},a);});
const clip=loaded.animations.find(c=>c.name==='Shoot'),input=JSON.parse(fs.readFileSync(bpyFile,'utf8'));
const hash=points=>{let h=crypto.createHash('sha256'),buf=Buffer.alloc(8);for(const p of points)for(const v of p){buf.writeDoubleLE(v);h.update(buf);}return h.digest('hex');};
const ordinals=[0,2158,3879,3934,3958,5698,6358,6831],rows=[];
for(const br of input.rows){
 const root=clone(loaded.scene),mixer=new three.AnimationMixer(root);const action=mixer.clipAction(clip);let row;
 try{
  action.reset();action.weight=1;action.timeScale=1;action.setLoop(three.LoopOnce,1);action.clampWhenFinished=true;action.play();let seconds=br.states[0].actualSeconds;mixer.setTime(seconds);root.updateMatrixWorld(true);let meshes=[];root.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();meshes.push(o);}});meshes.sort((a,b)=>a.userData.review85.primitives-b.userData.review85.primitives);const points=[];
  for(const m of meshes)for(let i=0;i<m.geometry.attributes.position.count;i++){let v=new three.Vector3();m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);points.push([v.x,-v.z,v.y]);}
  let sockets=[];root.traverse(o=>{if(o.userData.review85?.nodes===1)sockets.push(o);});assert.equal(sockets.length,1);assert.equal(sockets[0].name,'Muzzle');let v=new three.Vector3();sockets[0].getWorldPosition(v);const muzzle=[v.x,-v.z,v.y];assert.equal(points.length,6832);assert(points.flat().concat(muzzle).every(Number.isFinite));
  const finish=seconds>0&&seconds>=clip.duration;assert.equal(action.paused,finish);assert.equal(action.time,finish?clip.duration:seconds);assert.equal(action.enabled,true);assert.equal(mixer.stats.actions.inUse,1);
  row={rowId:br.rowId,roles:br.roles,clock:{seconds,mixerTime:mixer.time,actionTime:action.time,duration:clip.duration,paused:action.paused,enabled:action.enabled,rawTimeScale:action.timeScale,cachedEffectiveTimeScale:action._effectiveTimeScale,effectiveTimeScale:action.getEffectiveTimeScale(),weight:action.getEffectiveWeight(),loop:action.loop,clamp:action.clampWhenFinished,oneSetTimeUpdate:true},coordinateF64Sha256:hash(points),selectedCoordinates:Object.fromEntries(ordinals.map(i=>[i,points[i]])),muzzleOrigin:muzzle};
 }finally{mixer.stopAllAction();mixer.uncacheRoot(root);assert.equal(mixer.stats.actions.inUse,0);}
 row.cleanup={actionsInUse:0,stoppedAndUncached:true};rows.push(row);
}
fs.writeFileSync(output,JSON.stringify({schema:'ST85_OWN_NATIVE_PROBE_V1',node:process.version,three:three.REVISION,sourceParseCount:1,freshOwnedRigMixerActions:rows.length,workerModuleImports:0,rows,cleanup:{actionsInUse:0,allStoppedAndUncached:true}},null,2)+'\n');
