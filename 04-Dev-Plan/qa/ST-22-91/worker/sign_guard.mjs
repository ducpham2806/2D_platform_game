// One explicitly predeclared diagnostic intervention; never a production auto-fix.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export async function compute(repo,bytes){
 const {parseGlb}=await import(pathToFileURL(path.join(repo,'game/scripts/asset-check-lib.mjs')).href);
 const {inspectAnimations}=await import(pathToFileURL(path.join(repo,'game/scripts/asset-animation-check-lib.mjs')).href);
 const manifest=JSON.parse(fs.readFileSync(path.join(repo,'05-Assets/prototype-3d/manifest.json'),'utf8'));const required=manifest.assets.find(a=>a.id==='kai').technical.clips;
 const rawPreflight=inspectAnimations(bytes,{requiredClips:required});assert(rawPreflight.scanComplete&&rawPreflight.errors.length===0&&rawPreflight.missingRequiredClips.length===0);assert(rawPreflight.findings.every(f=>f.code==='CUBIC_ROTATION_SIGN_DISCONTINUITY'));
 const {document:doc,decoded}=parseGlb(bytes);assert((doc.images?.length??0)===0&&(doc.textures?.length??0)===0);
 const binStart=28+bytes.readUInt32LE(12),eligible=new Map(),uses=new Map();
 for(const [ai,a]of doc.animations.entries())for(const [si,s]of a.samplers.entries()){
  const cs=a.channels.map((c,ci)=>({c,ci})).filter(x=>x.c.sampler===si);const use={clip:a.name,animationIndex:ai,sampler:si,cubicRotation:cs.length>0&&(s.interpolation??'LINEAR')==='CUBICSPLINE'&&cs.every(x=>x.c.target.path==='rotation'),channels:cs.map(x=>({channel:x.ci,node:doc.nodes[x.c.target.node].name,nodeIndex:x.c.target.node}))};
  if(!uses.has(s.output))uses.set(s.output,[]);uses.get(s.output).push(use);
  if((s.interpolation??'LINEAR')==='CUBICSPLINE'&&cs.some(x=>x.c.target.path==='rotation'))eligible.set(s.output,{accessor:s.output,uses:[]});
 }
 const allWords=new Set(),streamReports=[];
 for(const [index,entry]of eligible){
  const a=decoded[index],v=doc.bufferViews[a.bufferView];assert(a.componentType===5126&&a.type==='VEC4'&&!a.normalized&&a.count%3===0&&(v.byteStride??16)===16);const start=binStart+(v.byteOffset??0)+(a.byteOffset??0);const keys=a.count/3,chosen=[],flipped=[],words=new Set(),before=[];
  for(let k=0;k<keys;k++){
   const q=[0,1,2,3].map(c=>a.value(3*k+1,c));before.push(q);const flip=k>0&&q.reduce((n,x,c)=>n+x*chosen[k-1][c],0)<0;chosen.push(flip?q.map(x=>-x):q);
   if(flip){flipped.push(k);for(let r=3*k;r<3*k+3;r++)for(let c=0;c<4;c++)words.add(start+r*16+c*4);}
  }
  if(words.size){assert(!('min'in a)&&!('max'in a),'Edited output min/max metadata unsupported');assert(uses.get(index).every(u=>u.cubicRotation),'Non-CUBIC/shared output use');}
  entry.words=words;entry.start=start;entry.end=start+a.count*16;entry.uses=uses.get(index);for(const w of words)allWords.add(w);
  const dots=qs=>qs.slice(1).map((q,i)=>q.reduce((n,x,c)=>n+x*qs[i][c],0));streamReports.push({accessor:index,keyCount:keys,uses:entry.uses,flippedKeys:flipped,rawDots:dots(before),chosenDots:dots(chosen)});
 }
 // Overlapping accessor aliases are allowed only if their entire requested edits agree.
 const sizes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},dims={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};const aliases=[];
 for(const [i,a]of doc.accessors.entries()){
  const v=doc.bufferViews[a.bufferView],width=sizes[a.componentType]*dims[a.type],start=binStart+(v.byteOffset??0)+(a.byteOffset??0),end=start+(a.count-1)*(v.byteStride??width)+width;const overlap=[...allWords].filter(w=>w<end&&w+4>start).sort((a,b)=>a-b);
  if(overlap.length){const entry=eligible.get(i);assert(entry&&uses.get(i).every(u=>u.cubicRotation),'Geometry/time/nonrotation accessor alias');assert.deepEqual(overlap,[...entry.words].sort((a,b)=>a-b),'Inconsistent CUBIC accessor alias');aliases.push({accessor:i,overlappingEditedWords:overlap.length,uses:uses.get(i).length});}
 }
 const out=Buffer.from(bytes),words=[...allWords].sort((a,b)=>a-b);for(const w of words)out[w+3]^=0x80;
 const differences=[];for(let i=0;i<bytes.length;i++)if(bytes[i]!==out[i])differences.push(i);assert.deepEqual(differences,words.map(w=>w+3));assert(out.subarray(0,binStart).equals(bytes.subarray(0,binStart)));
 for(const w of words)assert.equal(bytes.readUInt32LE(w)&0x7fffffff,out.readUInt32LE(w)&0x7fffffff);
 const guardedPreflight=inspectAnimations(out,{requiredClips:required});assert(guardedPreflight.ok);
 const masked=Buffer.from(bytes);for(const i of differences)masked[i]=0;
 return {bytes:out,report:{status:'PASS_FIXED_EXPERIMENTAL_SIGN_GUARD_DATA_ONLY_DRAFT',rawSha256:sha(bytes),guardedSha256:sha(out),bytes:out.length,cubicRotationStreams:eligible.size,editedStreams:streamReports.filter(s=>s.flippedKeys.length).length,flippedKeys:streamReports.reduce((n,s)=>n+s.flippedKeys.length,0),uniqueFloat32SignBitsToggled:words.length,differingByteCount:differences.length,differingFileByteOffsets:differences,streams:streamReports,editedAccessorUses:aliases,headerJsonLengthTimesOtherChannelsGeometryRigSkinWeightsMaterialsIdBytesExact:true,quaternionMagnitudesBitsExact:true,tangentsNegatedWithValues:true,firstQuaternionAnchored:true,lastQuaternionMayFlipButRotationEquivalent:true,maskedPreservationSha256:sha(masked),rawPreflight,guardedPreflight,normalizationResampleFitRetimeExport:false,fullKaiRuntimeContract:'NOT_VERIFIED',independentReview:'NOT_VERIFIED',humanArtApprovals:0,G1:'OPEN_NOT_ACCEPTED'}};
}
if(process.argv[1]&&path.resolve(process.argv[1])===new URL(import.meta.url).pathname){
 const [mode,repo,raw,guarded,report]=process.argv.slice(2);assert(['CREATE','VERIFY'].includes(mode));const result=await compute(repo,fs.readFileSync(raw));if(mode==='CREATE')fs.writeFileSync(guarded,result.bytes,{flag:'wx'});else assert(fs.readFileSync(guarded).equals(result.bytes));fs.writeFileSync(report,JSON.stringify(result.report,null,2)+'\n');
}
