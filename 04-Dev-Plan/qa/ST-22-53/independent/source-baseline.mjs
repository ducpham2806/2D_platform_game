/** Independent source observation. node source-baseline.mjs REPO OUT_JSON (parent exists outside REPO). */
import assert from 'node:assert/strict';
import {writeFileSync,realpathSync,lstatSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readGLB,loadModel,sha} from './gltf-audit-lib.mjs';
const [repoArg,outArg]=process.argv.slice(2); assert(repoArg&&outArg);
const repo=realpathSync(resolve(repoArg)),out=resolve(outArg),parent=realpathSync(dirname(out));
assert(out.endsWith('.json')&&parent!==repo&&!parent.startsWith(repo+'/'));
try {assert(!lstatSync(out).isSymbolicLink(),'Output file symlink prohibited');}catch(e){if(e.code!=='ENOENT')throw e;}
const T=await import(pathToFileURL(repo+'/game/node_modules/three/build/three.module.js'));
const {GLTFLoader}=await import(pathToFileURL(repo+'/game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'));
const r=readGLB(repo+'/05-Assets/prototype-3d/review/kai-unit-k/land-motion-study/Unit-K-Land-draft.glb');
assert.equal(sha(r.b),'c2906fdf62c0cb1959ba88edaaba4c10dc10f5aeb542803ee093ef87208a4874');
const m=await loadModel(T,GLTFLoader,r,r.j.skins[0].joints),poses={};
for(const [key,name,time]of [['idle0','Idle',0],['jumpEnd','Jump',m.g.animations.find(c=>c.name==='Jump').duration],['fall0','Fall',0],['fallQuarter','Fall',.2],['fallPeak','Fall',.4],['fallRelease','Fall',.6],['fallEnd','Fall',m.g.animations.find(c=>c.name==='Fall').duration]]){m.set(name,time);poses[key]={clip:name,time,...m.snap()};}
const bodyOffsets=Object.fromEntries(Object.keys(poses.idle0.bones).map(n=>[n,poses.fall0.bones[n].world.map((x,k)=>x-poses.idle0.bones[n].world[k])]));
writeFileSync(out,JSON.stringify({sourceSHA256:sha(r.b),node:process.versions.node,three:T.REVISION,clips:m.g.animations.map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.length})),poses,fall0WorldFromIdle0:bodyOffsets,limits:['Descriptive asset-space observations only. Source Fall0 asymmetric airborne feet preclude simultaneous contact at Land0.','No root physics, floor/contact, art, gameplay or G1 approval.']})+'\n');
console.log(JSON.stringify({sha:sha(r.b),fall0feet:poses.fall0.feet,idle0feet:poses.idle0.feet,pelvis:bodyOffsets.Pelvis,poses:Object.keys(poses)}));
