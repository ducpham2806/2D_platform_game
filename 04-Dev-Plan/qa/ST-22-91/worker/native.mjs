// Actual r170 GLTFLoader + fresh rig per fixed logical row. Custom ID maps to source Bpy vertices.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
const [repo,asset,bpyFile,topologyFile,out,transient]=process.argv.slice(2);
const THREE=await import(pathToFileURL(path.join(repo,'game/node_modules/three/build/three.module.js')).href);
const {GLTFLoader}=await import(pathToFileURL(path.join(repo,'game/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
const {clone}=await import(pathToFileURL(path.join(repo,'game/node_modules/three/examples/jsm/utils/SkeletonUtils.js')).href);
globalThis.ProgressEvent??=class ProgressEvent{constructor(type,init={}){this.type=type;Object.assign(this,init);}};
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const pointSha=ps=>{const b=Buffer.alloc(ps.length*24);let o=0;for(const p of ps)for(const x of p){b.writeDoubleLE(x,o);o+=8;}return sha(b);};
const bytes=fs.readFileSync(asset),source=read(bpyFile),topology=read(topologyFile);
const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const raw=gltf.parser.json;
const clips=new Map(gltf.animations.map(c=>[c.name,c]));if(clips.size!==11||JSON.stringify([...clips.keys()].sort())!==JSON.stringify(source.clipMap.map(x=>x.clip).sort()))throw Error('Expected exact eleven mapped clips');
if((raw.skins?.length??0)!==1||raw.skins[0].joints.length!==13)throw Error('Skin/joint count');
const jointNames=raw.skins[0].joints.map(i=>raw.nodes[i].name);
if(JSON.stringify([...jointNames].sort())!==JSON.stringify([...topology.boneNames].sort()))throw Error('Joint names');
if((raw.cameras?.length??0)!==0||raw.extensions?.KHR_lights_punctual||raw.nodes.some(n=>/Icosphere/.test(n.name??'')))throw Error('Excluded object exported');
if(JSON.stringify(raw.materials.map(m=>m.name).sort())!==JSON.stringify([...topology.materialNames].sort()))throw Error('Material names');
gltf.scene.updateMatrixWorld(true);
const meshes=[];gltf.scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});
if(!meshes.length)throw Error('No skinned geometry');
let count=0,maxWeightDifference=0,maxWeightSumError=0;const vertexMap=[],primitives=[],triangles=[];const idCounts=new Array(6832).fill(0);
for(let primitive=0;primitive<meshes.length;primitive++){
 const m=meshes[primitive],g=m.geometry,ids=g.getAttribute('_st88_source_vertex'),j=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight');
 if(!ids||ids.itemSize!==1||!j||!w||!g.index||Array.isArray(m.material))throw Error('Missing ID/skin/index/material');
 const n=g.getAttribute('position').count;
 if(ids.count!==n||w.count!==n||j.count!==n)throw Error('Attribute count mismatch');
 primitives.push({primitive,offset:count,count:n,materialName:m.material.name});
 for(let i=0;i<n;i++){
  const id=ids.getX(i);if(!Number.isInteger(id)||id<0||id>=6832)throw Error('Invalid source ID');vertexMap.push(id);idCounts[id]++;
  const expected=new Map(topology.weights[id]);const sum=[...expected.values()].reduce((a,b)=>a+b,0);if(!(sum>0))throw Error('Source weights');
  const actual=new Map();let total=0;
  for(let c=0;c<4;c++){
   const weight=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)][c],index=[j.getX(i),j.getY(i),j.getZ(i),j.getW(i)][c];
   if(!Number.isFinite(weight)||weight<0||!Number.isInteger(index)||index<0||index>=jointNames.length)throw Error('Invalid weights');
   if(weight!==0)actual.set(jointNames[index],(actual.get(jointNames[index])??0)+weight);total+=weight;
  }
  if(JSON.stringify([...expected.keys()].sort())!==JSON.stringify([...actual.keys()].sort()))throw Error('Influence names');
  maxWeightSumError=Math.max(maxWeightSumError,Math.abs(total-1));
  for(const [name,value] of expected)maxWeightDifference=Math.max(maxWeightDifference,Math.abs(actual.get(name)-value/sum));
 }
 for(let i=0;i<g.index.count;i+=3){const a=[ids.getX(g.index.getX(i)),ids.getX(g.index.getX(i+1)),ids.getX(g.index.getX(i+2))].sort((a,b)=>a-b);triangles.push(JSON.stringify([m.material.name,...a]));}
 count+=n;
}
if(count<6832||count>10878||idCounts.some(n=>!n)||triangles.length!==3626)throw Error('Source coverage/triangle/count');
const expectedTriangles=topology.triangles.map(t=>JSON.stringify(t)).sort();triangles.sort();
if(JSON.stringify(triangles)!==JSON.stringify(expectedTriangles))throw Error('Triangle/material/source ID multiset');
if(maxWeightDifference>1e-6||maxWeightSumError>1e-6)throw Error('Predeclared weight normalization sanity budget');
const originalNodes=raw.nodes.filter(n=>n.name==='Muzzle');if(originalNodes.length!==1)throw Error('Muzzle raw node');
const rows=[];let inUse=0,maxInUse=0;
for(const b of source.rows){
 const root=clone(gltf.scene),mixer=new THREE.AnimationMixer(root),action=mixer.clipAction(clips.get(b.clipName));
 inUse++;maxInUse=Math.max(maxInUse,inUse);
 try{
  action.reset();action.enabled=true;action.setEffectiveWeight(1);action.setEffectiveTimeScale(1);action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play();mixer.setTime(b.clock.actualSeconds);root.updateMatrixWorld(true);
  const ms=[];root.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();ms.push(o);}});if(ms.length!==meshes.length)throw Error('Clone primitive count');
  const points=[],v=new THREE.Vector3();
  for(let k=0;k<ms.length;k++)for(let i=0;i<primitives[k].count;i++){ms[k].getVertexPosition(i,v);v.applyMatrix4(ms[k].matrixWorld);const p=[v.x,-v.z,v.y];if(p.some(x=>!Number.isFinite(x)))throw Error('Nonfinite point');points.push(p);}
  const mu=root.getObjectByName('Muzzle');if(!mu)throw Error('Muzzle loaded node');mu.getWorldPosition(v);const muzzle=[v.x,-v.z,v.y];
  write(path.join(transient,b.rowId+'-N-points.json'),points);
  rows.push({rowId:b.rowId,clipName:b.clipName,coordinateF64Sha256:pointSha(points),muzzleOrigin:muzzle,clock:{inputSeconds:b.clock.actualSeconds,mixerTime:mixer.time,actionTime:action.time,duration:action.getClip().duration,paused:action.paused,enabled:action.enabled,rawTimeScale:action.timeScale,cachedEffectiveTimeScale:action._effectiveTimeScale,weight:action.getEffectiveWeight(),loop:action.loop,clamp:action.clampWhenFinished,oneSetTimeUpdate:true}});
 }finally{action.stop();mixer.stopAllAction();mixer.uncacheAction(clips.get(b.clipName),root);mixer.uncacheRoot(root);inUse--;if(mixer.stats.actions.inUse!==0)throw Error('Native action cleanup');}
}
const samplerCounts={};for(const animation of raw.animations)for(const s of animation.samplers){const i=s.interpolation??'LINEAR';samplerCounts[i]=(samplerCounts[i]??0)+1;}
write(out,{status:'PASS_STRUCTURAL_SOURCE_CORRESPONDENCE_AND_MEASURED_NATIVE',node:process.version,three:THREE.REVISION,assetSha256:sha(bytes),vertices:count,sourceVertices:6832,triangles:triangles.length,skinJoints:jointNames,primitiveCount:meshes.length,primitives,vertexMap,sourceIdMultiplicity:{minimum:Math.min(...idCounts),maximum:Math.max(...idCounts),duplicatedSourceIds:idCounts.filter(n=>n>1).length},maxNormalizedWeightComponentDifference:maxWeightDifference,maxWeightSumError,weightSanityBudget:1e-6,samplerCounts,clipDurations:Object.fromEntries([...clips].map(([name,c])=>[name,c.duration])),rows,sourceGLBParseCount:1,freshRigMixerActionCount:rows.length,cleanup:{activeOwnedActions:inUse,maxOwnedInUse:maxInUse,allStoppedAndUncached:true},limits:'Diagnostic custom ID, eleven named clips; no full runtime Kai profile/art/independent/G1 approval. Coordinates use fixed C only.'});
