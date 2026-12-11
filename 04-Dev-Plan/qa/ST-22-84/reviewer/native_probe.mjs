// Fresh reviewer r170 API probe. No Worker module imports; one requested clock only.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [repo,destination]=process.argv.slice(2);
const threeRoot=path.join(repo,'game/node_modules/three');
const three=await import(pathToFileURL(path.join(threeRoot,'build/three.module.js')));
const {GLTFLoader}=await import(pathToFileURL(path.join(threeRoot,'examples/jsm/loaders/GLTFLoader.js')));
globalThis.ProgressEvent ??= class { constructor(type, details) {this.type=type;Object.assign(this,details);} };
const data=fs.readFileSync(path.join(repo,'05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'));
const loaded=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const root=loaded.scene; // Newly parsed owned scene; does not share any other rig.
const clips=loaded.animations.filter(c=>c.name==='Shoot');
if(clips.length!==1) throw Error('Shoot ambiguity');
const mixer=new three.AnimationMixer(root);
const act=mixer.clipAction(clips[0]);
const requested=0.08823529879252116, ordinals=[0,2158,3879,3934,3958,6831];
let result;
try {
  act.reset();act.setLoop(three.LoopOnce,1);act.clampWhenFinished=true;
  act.setEffectiveWeight(1);act.setEffectiveTimeScale(1);act.play();
  mixer.setTime(requested);root.updateMatrixWorld(true);
  const meshes=[]; const sockets=[];
  root.traverse(o=>{
    const association=loaded.parser.associations.get(o);
    if(o.isSkinnedMesh){o.skeleton.update();if(association?.meshes!==0)throw Error('mesh association');meshes.push({object:o,primitive:association.primitives});}
    if(association?.nodes===1)sockets.push(o);
  });
  meshes.sort((a,b)=>a.primitive-b.primitive);
  const fullHash=crypto.createHash('sha256'), selection=[],primitives=[];
  let ordinal=0;
  const binary=Buffer.alloc(24);
  for(const {object,primitive} of meshes){
    primitives.push({primitive,offset:ordinal,count:object.geometry.attributes.position.count});
    for(let local=0;local<object.geometry.attributes.position.count;local++,ordinal++){
      const p=object.getVertexPosition(local,new three.Vector3());p.applyMatrix4(object.matrixWorld);
      const point=[p.x,-p.z,p.y];if(!point.every(Number.isFinite))throw Error('nonfinite');
      point.forEach((v,k)=>binary.writeDoubleLE(v,k*8));fullHash.update(binary);
      if(ordinals.includes(ordinal)) selection.push({ordinal,primitive,local,point});
    }
  }
  if(ordinal!==6832||selection.length!==6||sockets.length!==1||sockets[0].name!=='Muzzle')throw Error('count/socket');
  const m=sockets[0].getWorldPosition(new three.Vector3());
  result={node:process.version,three:three.REVISION,clock:{requested,mixer:mixer.time,action:act.time,weight:act.getEffectiveWeight(),timeScale:act.getEffectiveTimeScale(),loop:act.loop,clamp:act.clampWhenFinished,activeActions:mixer.stats.actions.inUse},primitives,vertexCount:ordinal,coordinateF64Sha256:fullHash.digest('hex'),selected:selection,muzzle:[m.x,-m.z,m.y],method:'Fresh direct GLTFLoader scene, actual world/skeleton/getVertexPosition APIs; no Worker imports.'};
} finally {mixer.stopAllAction();mixer.uncacheRoot(root);}
result.cleanup={activeActions:mixer.stats.actions.inUse};
fs.writeFileSync(destination,JSON.stringify(result,null,2)+'\n');
