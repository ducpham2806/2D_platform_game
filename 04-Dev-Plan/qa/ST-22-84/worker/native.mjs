// ST84 native one-case actual API snapshot. Full point array stays transient.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const [repo,out,tmp]=process.argv.slice(2),base=path.join(repo,'game/node_modules/three');
const T=await import(pathToFileURL(path.join(base,'build/three.module.js'))),{GLTFLoader}=await import(pathToFileURL(path.join(base,'examples/jsm/loaders/GLTFLoader.js'))),{clone}=await import(pathToFileURL(path.join(base,'examples/jsm/utils/SkeletonUtils.js')));
globalThis.ProgressEvent??=class {constructor(type,x){this.type=type;Object.assign(this,x);}};
const relative='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb',bytes=fs.readFileSync(path.join(repo,relative)),g=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
g.scene.traverse(o=>{const a=g.parser.associations.get(o);if(a)o.userData.st84Association={...a};});
const f64sha=values=>{const b=Buffer.alloc(values.length*8);values.forEach((v,i)=>b.writeDoubleLE(v,i*8));return crypto.createHash('sha256').update(b).digest('hex');};
const root=clone(g.scene),clip=g.animations.find(c=>c.name==='Shoot'),mixer=new T.AnimationMixer(root),action=mixer.clipAction(clip),time=0.08823529879252116;
const primitives=[];let points,muzzle,clock;
try{
 action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();mixer.setTime(time);root.updateMatrixWorld(true);root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh){const a=o.userData.st84Association;meshes[a.primitives]=o;primitives.push({primitive:a.primitives,mesh:a.meshes,count:o.geometry.attributes.position.count,attributeF64Sha256:Object.fromEntries([['POSITION','position'],['JOINTS_0','skinIndex'],['WEIGHTS_0','skinWeight']].map(([r,k])=>[r,f64sha(Array.from(o.geometry.attributes[k].array))])),indicesF64Sha256:f64sha(Array.from(o.geometry.index.array)),materialName:o.material.name,morphAttributes:Object.keys(o.geometry.morphAttributes)});}});
 primitives.sort((a,b)=>a.primitive-b.primitive);let offset=0;points=[];
 for(const p of primitives){p.offset=offset;offset+=p.count;const m=meshes[p.primitive];for(let i=0;i<p.count;i++){const v=m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld);points.push([v.x,-v.z,v.y]);}}
 const sockets=[];root.traverse(o=>{if(o.userData.st84Association?.nodes===1)sockets.push(o);});if(sockets.length!==1||sockets[0].name!=='Muzzle')throw Error('ambiguous Muzzle association');const v=sockets[0].getWorldPosition(new T.Vector3());muzzle=[v.x,-v.z,v.y];
 if(points.length!==6832||!points.flat().concat(muzzle).every(Number.isFinite))throw Error('nonfinite/count');
 clock={seconds:time,time:mixer.time,actionTime:action.time,duration:clip.duration,weight:action.getEffectiveWeight(),effectiveTimeScale:action.getEffectiveTimeScale(),paused:action.paused,enabled:action.enabled,loop:action.loop,clamp:action.clampWhenFinished,activeActions:mixer.stats.actions.inUse};
}finally{mixer.stopAllAction();mixer.uncacheRoot(root);}
fs.writeFileSync(path.join(tmp,'N-points.json'),JSON.stringify(points)+'\n');
fs.writeFileSync(out,JSON.stringify({node:process.version,three:T.REVISION,clock,primitives,coordinateF64Sha256:f64sha(points.flat()),vertex3934:points[3934],muzzleOrigin:muzzle,muzzleRawNode:1,cleanup:{activeActions:mixer.stats.actions.inUse,stoppedAndUncached:true}},null,2)+'\n');
