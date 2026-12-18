// Reviewer-authored finite native API probe; no Worker module imports.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import crypto from 'node:crypto';
const [repo,requestPath,output]=process.argv.slice(2), request=JSON.parse(fs.readFileSync(requestPath));
const base=path.join(repo,'game/node_modules/three');
const T=await import(pathToFileURL(path.join(base,'build/three.module.js')));
const {GLTFLoader}=await import(pathToFileURL(path.join(base,'examples/jsm/loaders/GLTFLoader.js')));
const {clone}=await import(pathToFileURL(path.join(base,'examples/jsm/utils/SkeletonUtils.js')));
globalThis.ProgressEvent??=class {constructor(type,x){this.type=type;Object.assign(this,x)}};
const bytes=fs.readFileSync(path.join(repo,request.glb));
const g=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const nativeNames={};g.scene.traverse(o=>{const a=g.parser.associations.get(o);if(a){o.userData.reviewerAssoc={...a};if(a.nodes!==undefined)nativeNames[a.nodes]=o.name;}});
g.scene.updateMatrixWorld(true);
const f64sha=a=>{const b=Buffer.alloc(a.length*8);a.forEach((v,i)=>b.writeDoubleLE(v,i*8));return crypto.createHash('sha256').update(b).digest('hex');};
const originalWorlds=[];g.scene.traverse(o=>{const a=g.parser.associations.get(o);if(a?.nodes!==undefined)originalWorlds.push({node:a.nodes,name:o.name,matrix:o.matrixWorld.toArray()});});
const primitives=[];g.scene.traverse(o=>{const a=g.parser.associations.get(o);if(o.isSkinnedMesh)primitives.push({primitive:a.primitives,mesh:a.meshes,count:o.geometry.attributes.position.count,morphAttributes:Object.keys(o.geometry.morphAttributes),attributeF64Sha256:Object.fromEntries([['POSITION','position'],['JOINTS_0','skinIndex'],['WEIGHTS_0','skinWeight']].map(([raw,key])=>[raw,f64sha(Array.from(o.geometry.attributes[key].array))])),indicesF64Sha256:f64sha(Array.from(o.geometry.index.array))});});primitives.sort((a,b)=>a.primitive-b.primitive);
const rows=[];
for(const q of request.rows){
 const root=clone(g.scene),clip=g.animations.find(a=>a.name===q.clip), mixer=new T.AnimationMixer(root), action=mixer.clipAction(clip);
 action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
 mixer.setTime(q.seconds);root.updateMatrixWorld(true);root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh)meshes[o.userData.reviewerAssoc.primitives]=o;});
 const points=q.ordinals.map(i=>{const p=request.primitives.find(p=>i>=p.offset&&i<p.offset+p.count),m=meshes[p.primitive];const v=m.getVertexPosition(i-p.offset,new T.Vector3()).applyMatrix4(m.matrixWorld);return {ordinal:i,worldAfterC:[v.x,-v.z,v.y]};});
 const socket=root.getObjectByName('Muzzle');const v=socket.getWorldPosition(new T.Vector3());
 rows.push({rowId:q.rowId,points,muzzleOrigin:[v.x,-v.z,v.y],muzzleMatrix:socket.matrixWorld.toArray(),meshMatrices:meshes.map(m=>m.matrixWorld.toArray()),clock:{time:mixer.time,actionTime:action.time,duration:clip.duration,weight:action.getEffectiveWeight(),effectiveTimeScale:action.getEffectiveTimeScale(),paused:action.paused,enabled:action.enabled,loop:action.loop,clamp:action.clampWhenFinished,activeActions:mixer.stats.actions.inUse}});
 mixer.stopAllAction();mixer.uncacheRoot(root);
}
fs.writeFileSync(output,JSON.stringify({node:process.version,three:T.REVISION,primitives,nativeNames,originalWorlds,clips:g.animations.map(a=>({name:a.name,duration:a.duration,tracks:a.tracks.map(t=>({name:t.name,times:Array.from(t.times)}))})),rows},null,2)+'\n');
