// Independent real-asset mutations. Every write is confined to a temporary fixture checkout.
import assert from 'node:assert/strict';
import{mkdtempSync,mkdirSync,readFileSync,writeFileSync,copyFileSync}from'node:fs';
import{tmpdir}from'node:os';
import{dirname,resolve,join}from'node:path';
import{fileURLToPath}from'node:url';
import{createHash}from'node:crypto';
const repo=resolve(process.env.REVIEW_REPO??resolve(dirname(fileURLToPath(import.meta.url)),'../../..'));
const out=resolve(process.env.REVIEW_OUT??join(repo,'game/.prototype3d-playtests/asset-review'));mkdirSync(out,{recursive:true});
const{checkRepository}=await import(join(repo,'game/scripts/asset-check.mjs'));
const manifestPath='05-Assets/prototype-3d/manifest.json',original=JSON.parse(readFileSync(join(repo,manifestPath)));
const fixture=mkdtempSync(join(tmpdir(),'cv-independent-asset-fixture-'));
function copy(path){mkdirSync(dirname(join(fixture,path)),{recursive:true});copyFileSync(join(repo,path),join(fixture,path));}
copy(original.art_direction_brief);for(const entry of original.assets){copy(entry.source.editable);copy(entry.source.recipe);}
function reset(){for(const entry of original.assets)copy(entry.path);mkdirSync(dirname(join(fixture,manifestPath)),{recursive:true});writeFileSync(join(fixture,manifestPath),JSON.stringify(original,null,2));return structuredClone(original);}
function glbEdit(bytes,edit){const jsonLength=bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,20+jsonLength));edit(doc);const json=Buffer.from(JSON.stringify(doc)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,0x20);json.copy(padded);const tail=bytes.subarray(20+jsonLength);const output=Buffer.alloc(20+padded.length+tail.length);bytes.subarray(0,12).copy(output);output.writeUInt32LE(output.length,8);output.writeUInt32LE(padded.length,12);output.writeUInt32LE(0x4e4f534a,16);padded.copy(output,20);tail.copy(output,20+padded.length);return output;}
function change(manifest,id,edit){const entry=manifest.assets.find(e=>e.id===id),path=join(fixture,entry.path);const bytes=edit(readFileSync(path));writeFileSync(path,bytes);entry.technical.bytes=bytes.length;entry.technical.sha256=createHash('sha256').update(bytes).digest('hex');}
const nodeIndex=(doc,name)=>{const n=doc.nodes.findIndex(n=>n.name===name);assert.ok(n>=0,name);return n;};
const cases=[
 ['truncatedGLB','kai',m=>change(m,'kai',b=>b.subarray(0,b.length-8)),/declared length|truncated/],
 ['unreachableMuzzle','kai',m=>change(m,'kai',b=>glbEdit(b,d=>{const index=nodeIndex(d,'Muzzle');for(const node of d.nodes)if(node.children)node.children=node.children.filter(i=>i!==index);d.scenes[d.scene??0].nodes=d.scenes[d.scene??0].nodes.filter(i=>i!==index);})),/reachable node Muzzle/],
 ['missingIdleClip','kai',m=>change(m,'kai',b=>glbEdit(b,d=>{d.animations.find(a=>a.name==='Idle').name='AbsentIdle';})),/clip|animation/],
 ['unreachableCableTray','verdant-scenery',m=>change(m,'verdant-scenery',b=>glbEdit(b,d=>{const index=nodeIndex(d,'CableTray');d.scenes[d.scene??0].nodes=d.scenes[d.scene??0].nodes.filter(i=>i!==index);})),/reachable node CableTray/],
 ['emptyCableTrayModule','verdant-scenery',m=>change(m,'verdant-scenery',b=>glbEdit(b,d=>{delete d.nodes[nodeIndex(d,'CableTray')].mesh;})),/module CableTray.*mesh/],
 ['pivotParentMustBeImmediate','verdant-scenery',m=>change(m,'verdant-scenery',b=>glbEdit(b,d=>{const pivot=nodeIndex(d,'PumpRotor'),parent=nodeIndex(d,'WaterPump'),shim=d.nodes.length;d.nodes.push({name:'IndependentRotorShim',children:[pivot]});d.nodes[parent].children=d.nodes[parent].children.map(i=>i===pivot?shim:i);})),/PumpRotor.*WaterPump|parent/],
 ['globalMaterialExistsButUnbound','verdant-scenery',m=>change(m,'verdant-scenery',b=>glbEdit(b,d=>{const tank=d.materials.findIndex(m=>m.name==='Tank water'),replacement=d.materials.findIndex(m=>m.name==='Service chassis');assert.ok(tank>=0&&replacement>=0);for(const mesh of d.meshes)for(const p of mesh.primitives)if(p.material===tank)p.material=replacement;})),/material.*Tank water|Tank water.*material/],
 ['materialBoundGloballyButWrongModule','verdant-scenery',m=>change(m,'verdant-scenery',b=>glbEdit(b,d=>{const tank=d.materials.findIndex(m=>m.name==='Tank water'),replacement=d.materials.findIndex(m=>m.name==='Service chassis');for(const p of d.meshes[d.nodes[nodeIndex(d,'WaterTank')].mesh].primitives)if(p.material===tank)p.material=replacement;d.meshes[d.nodes[nodeIndex(d,'CanopyTree')].mesh].primitives[0].material=tank;})),/WaterTank.*Tank water|Tank water.*WaterTank/],
 ['bufferViewOutsideBIN','kai',m=>change(m,'kai',b=>glbEdit(b,d=>{d.bufferViews[0].byteLength=d.buffers[0].byteLength+4;})),/bufferView.*outside/],
 ['declaredBytesWrong','kai',m=>{m.assets.find(e=>e.id==='kai').technical.bytes+=4;},/bytes/],
 ['declaredHashWrong','kai',m=>{m.assets.find(e=>e.id==='kai').technical.sha256='0'.repeat(64);},/sha256|SHA|hash/],
 ['missingSourceLicense','kai',m=>{m.assets.find(e=>e.id==='kai').source.license='';},/source.license/],
];
const report={scope:'Independent mutations of real shipped asset copies; mutation hashes/byte metadata refreshed except when intentionally testing those fields. No product assets changed.',fixture,status:'NEEDS WORK',cases:[]};
try{
 reset();const control=checkRepository(fixture);assert.equal(control.ok,true,JSON.stringify(control));report.control={status:'PASS',assets:control.assets.length};
 for(const[name,id,edit,pattern]of cases){const m=reset();edit(m);writeFileSync(join(fixture,manifestPath),JSON.stringify(m,null,2));const result=checkRepository(fixture),asset=result.assets.find(e=>e.id===id);assert.equal(result.ok,false,name+'must fail');assert.equal(asset?.status,'FAIL',name+': wrong asset failure');assert.match(asset.errors.join('\n'),pattern,name+': expected targeted diagnostic');report.cases.push({case:name,asset:id,status:'PASS',errors:asset.errors});}
 report.status='PASS';console.log(JSON.stringify({status:report.status,control:report.control,negativeCases:report.cases.length}));
}catch(error){report.failure=String(error);throw error;}finally{writeFileSync(join(out,'independent-negative-report.json'),JSON.stringify(report,null,2)+'\n');}
