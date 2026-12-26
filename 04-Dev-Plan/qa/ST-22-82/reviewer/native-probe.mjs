// ST82 reviewer-owned native corroboration: mixer.update, no Worker module imports.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const [repo,input,output]=process.argv.slice(2);
const req=JSON.parse(fs.readFileSync(input,'utf8'));
const lib=path.join(repo,'game/node_modules/three');
const THREE=await import(pathToFileURL(path.join(lib,'build/three.module.js')));
const {GLTFLoader}=await import(pathToFileURL(path.join(lib,'examples/jsm/loaders/GLTFLoader.js')));
const {clone}=await import(pathToFileURL(path.join(lib,'examples/jsm/utils/SkeletonUtils.js')));
globalThis.ProgressEvent ??= class {constructor(type,data){Object.assign(this,{type},data)}};
const bytes=fs.readFileSync(path.join(repo,req.glb));
const source=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
source.scene.traverse(o=>{const assoc=source.parser.associations.get(o);if(o.isSkinnedMesh){if(assoc.meshes!==0)throw Error('mesh');o.userData.ST82primitive=assoc.primitives;}});
const offsets=[0,2158,3958,5716,6360,6640,6832];
const rows=[];
for(const seconds of req.times){
 const rig=clone(source.scene);const animation=source.animations.find(c=>c.name==='Shoot');
 const mixer=new THREE.AnimationMixer(rig);const action=mixer.clipAction(animation);
 action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.reset();action.play();mixer.update(seconds);
 rig.updateMatrixWorld(true);const meshes=[];rig.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();meshes[o.userData.ST82primitive]=o;}});
 const points=req.ordinals.map(ordinal=>{const primitive=offsets.findIndex((offset,i)=>ordinal>=offset&&ordinal<offsets[i+1]);const mesh=meshes[primitive];const v=new THREE.Vector3();mesh.getVertexPosition(ordinal-offsets[primitive],v);v.applyMatrix4(mesh.matrixWorld);return {ordinal,point:[v.x,-v.z,v.y]};});
 const s=rig.getObjectByName('Muzzle').getWorldPosition(new THREE.Vector3());
 rows.push({seconds,actionTime:action.time,mixerTime:mixer.time,weight:action.getEffectiveWeight(),activeActions:mixer.stats.actions.inUse,paused:action.paused,enabled:action.enabled,loop:action.loop,clamp:action.clampWhenFinished,points,muzzle:[s.x,-s.z,s.y]});
 mixer.stopAllAction();mixer.uncacheRoot(rig);
}
fs.writeFileSync(output,JSON.stringify({node:process.version,three:THREE.REVISION,rows},null,2)+'\n');
