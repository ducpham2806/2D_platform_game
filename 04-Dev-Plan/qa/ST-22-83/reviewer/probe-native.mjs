// ST83 independent reviewer: fresh parse, direct owned scene, finite selected matrices.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [repo, dest] = process.argv.slice(2);
const three = path.join(repo, 'game/node_modules/three');
const T = await import(pathToFileURL(path.join(three, 'build/three.module.js')));
const {GLTFLoader} = await import(pathToFileURL(path.join(three, 'examples/jsm/loaders/GLTFLoader.js')));
globalThis.ProgressEvent ??= class { constructor(type, init) { this.type=type; Object.assign(this, init); } };
const file = path.join(repo, '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb');
const data = fs.readFileSync(file);
const loaded = await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset+data.byteLength), '');
const raw = loaded.parser.json, objects = new Map(), meshes = [];
loaded.scene.traverse(o => {
  const association = loaded.parser.associations.get(o);
  if (association?.nodes !== undefined) {
    if (objects.has(association.nodes)) throw Error('Duplicate raw node association');
    objects.set(association.nodes,o);
  }
  if (o.isSkinnedMesh) meshes.push({primitive:association.primitives, object:o});
});
const wanted = ['Pelvis','Spine','Arm.R','Forearm.R'];
const ids = wanted.map(name => {
  const found = raw.skins[0].joints.filter(i => raw.nodes[i].name === name);
  if (found.length !== 1) throw Error('Ambiguous selected joint');
  return found[0];
});
const parents = Object.fromEntries(raw.nodes.flatMap((n,i)=>(n.children??[]).map(c=>[c,i])));
const selected = () => ids.map(id => ({node:id,name:raw.nodes[id].name,parentNode:parents[id],world:objects.get(id).matrixWorld.toArray(),local:objects.get(id).matrix.toArray()}));
loaded.scene.updateMatrixWorld(true);
const parentId = parents[ids[0]];
const result = {independentCode:true, approach:'fresh parse, original loaded scene is the single owned mixer root; no Worker or ST81/82 probe import', node:process.version, three:T.REVISION, jointOrder:raw.skins[0].joints, reference:selected(), parentReference:{node:parentId,world:objects.get(parentId).matrixWorld.toArray()}};
const clip = loaded.animations.find(c=>c.name==='Shoot');
const mixer = new T.AnimationMixer(loaded.scene), action = mixer.clipAction(clip);
action.setLoop(T.LoopOnce,1); action.clampWhenFinished=true; action.setEffectiveWeight(1); action.setEffectiveTimeScale(1); action.reset(); action.play();
mixer.update(0.08823529879252116);
loaded.scene.updateMatrixWorld(true);
for (const {object} of meshes) object.skeleton.update();
result.posed=selected(); result.parentPosed={node:parentId,world:objects.get(parentId).matrixWorld.toArray()};
let offset=0, point;
for(const {primitive,object} of meshes.sort((a,b)=>a.primitive-b.primitive)) {
  const count=object.geometry.getAttribute('position').count;
  if(3934>=offset && 3934<offset+count) {
    const vertex=object.getVertexPosition(3934-offset,new T.Vector3()).applyMatrix4(object.matrixWorld);
    point={ordinal:3934,primitive,localOrdinal:3934-offset,worldAfterC:[vertex.x,-vertex.z,vertex.y]};
  }
  offset+=count;
}
const muzzle=objects.get(raw.nodes.findIndex(n=>n.name==='Muzzle')).getWorldPosition(new T.Vector3());
result.pointControl=point; result.muzzleOriginAfterC=[muzzle.x,-muzzle.z,muzzle.y];
result.clock={mixerSeconds:mixer.time,actionSeconds:action.time,weight:action.getEffectiveWeight(),timeScale:action.getEffectiveTimeScale(),activeActions:mixer.stats.actions.inUse,enabled:action.enabled,paused:action.paused,loop:action.loop,clamp:action.clampWhenFinished};
mixer.stopAllAction(); mixer.uncacheRoot(loaded.scene);
result.cleanup={activeActions:mixer.stats.actions.inUse,uncached:true};
fs.writeFileSync(dest,JSON.stringify(result,null,2)+'\n');
