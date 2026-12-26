// Side-by-side asset-space visual review. No gameplay or user browser session.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const [gameArg,sourceArg,candidateArg,outArg]=process.argv.slice(2);
assert.ok(gameArg&&sourceArg&&candidateArg&&outArg,'Usage: node compare.mjs game source.glb candidate.glb outputDirectory');
const game=resolve(gameArg),source=resolve(sourceArg),candidate=resolve(candidateArg),out=resolve(outArg);
const req=createRequire(join(game,'package.json'));
const {createServer}=await import(pathToFileURL(req.resolve('vite')));const {chromium}=req('playwright');
const three=join(game,'node_modules/three/build/three.module.js'),loader=join(game,'node_modules/three/examples/jsm/loaders/GLTFLoader.js');
await mkdir(out,{recursive:true});
const html=`<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Unit-K clearance study · source comparison</title>
<style>body{margin:0;background:#07111c;color:#d4edf0;font:14px system-ui}canvas{display:block}.title{position:absolute;top:14px;left:22px}.sub{position:absolute;top:42px;color:#95bdc6}.left{left:22px}.right{left:562px}.metrics{position:absolute;bottom:12px;left:22px;white-space:pre;line-height:1.5;background:#07111cbb;padding:7px 10px}</style></head><body>
<div class="title">UNIT-K · FOOT CLEARANCE STUDY · DRAFT</div><div class="sub left">SOURCE · recovered motion</div><div class="sub right">CANDIDATE · local IK correction</div><div class="metrics" id="metrics"></div>
<script type="module">
import * as T from ${JSON.stringify('/@fs'+three)};import {GLTFLoader} from ${JSON.stringify('/@fs'+loader)};
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(1080,640);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setScissorTest(true);document.body.append(renderer.domElement);
const states=[];
for(const path of ${JSON.stringify(['/@fs'+source,'/@fs'+candidate])}){
 const gltf=await new GLTFLoader().loadAsync(path);const scene=new T.Scene();scene.background=new T.Color(0x07111c);scene.add(gltf.scene);scene.add(new T.HemisphereLight(0xc5efff,0x50615c,3));
 const key=new T.DirectionalLight(0xffefd8,4);key.position.set(3,5,4);scene.add(key);
 const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:0x214752,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=0;scene.add(floor);
 const grid=new T.GridHelper(3,30,0x477383,0x2a505e);grid.position.y=.00002;scene.add(grid);
 const defaults=[],meshes=[];gltf.scene.traverse(o=>{defaults.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);if(o.isSkinnedMesh)meshes.push(o);});
 states.push({gltf,scene,defaults,meshes,mixer:new T.AnimationMixer(gltf.scene),camera:new T.PerspectiveCamera(38,540/640,.01,100)});
}
function set(s,name,time){s.mixer.stopAllAction();for(const[o,p,q,z]of s.defaults){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(z);}const clip=T.AnimationClip.findByName(s.gltf.animations,name);if(!clip)throw Error('Missing '+name);const action=s.mixer.clipAction(clip);action.reset().setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();s.mixer.setTime(time);s.gltf.scene.updateMatrixWorld(true);s.meshes.forEach(m=>m.skeleton.update());}
function minimum(s,side){let y=Infinity,count=0;for(const m of s.meshes){const i=m.geometry.attributes.skinIndex,w=m.geometry.attributes.skinWeight;for(let v=0;v<i.count;v++){let sum=0;for(let k=0;k<4;k++)if(m.skeleton.bones[i.getComponent(v,k)]?.name==='Foot'+side)sum+=w.getComponent(v,k);if(sum>=.9){y=Math.min(y,m.getVertexPosition(v,new T.Vector3()).applyMatrix4(m.matrixWorld).y);count++;}}}return{minY:y,vertices:count};}
window.compareSet=({name,time,side,full})=>{const result=[];states.forEach((s,index)=>{set(s,name,time);let target,offset;if(full){target=new T.Vector3(0,.9,0);offset=new T.Vector3(2.4,1.3,3.7);}else{target=new T.Vector3(side==='L'?.20:-.19,.18,-.06);offset=new T.Vector3(side==='L'?.58:-.58,.25,.78);}s.camera.position.copy(target).add(offset);s.camera.lookAt(target);renderer.setViewport(index*540,0,540,640);renderer.setScissor(index*540,0,540,640);renderer.render(s.scene,s.camera);result.push(minimum(s,side));});document.querySelector('#metrics').textContent=name+' · '+time.toFixed(6)+' s · '+side+' foot\\nSource min Y: '+(result[0].minY*1000).toFixed(3)+' mm  |  Candidate: '+(result[1].minY*1000).toFixed(3)+' mm\\nReference plane Y = 0 · root/world movement not applied';return result;};window.compareReady=true;
</script></body></html>`;
await writeFile(join(out,'index.html'),html);
const server=await createServer({configFile:false,root:out,resolve:{alias:{three}},server:{host:'127.0.0.1',port:0,fs:{allow:[game,source,candidate,out]}},logLevel:'error'});await server.listen();const address=server.httpServer.address();
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const report={scope:'Side-by-side local WebGL asset-space comparison, planeY0; no gameplay acceptance.',sourceSha256:await hash(source),candidateSha256:await hash(candidate),errors:[],samples:[]};let browser;
try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1080,height:640}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});page.on('requestfailed',r=>report.errors.push(r.url()+': '+r.failure()?.errorText));
 await page.goto('http://127.0.0.1:'+address.port);await page.waitForFunction(()=>window.compareReady,{}, {timeout:30000});
 for(const sample of [{id:'pose-activation-detail',name:'Pose_Check',time:.55,side:'L',full:false},{id:'jump-activation-detail',name:'Jump',time:1/120,side:'R',full:false},{id:'pose-left-detail',name:'Pose_Check',time:1.3,side:'L',full:false},{id:'jump-right-detail',name:'Jump',time:1/60,side:'R',full:false},{id:'pose-fullbody',name:'Pose_Check',time:1.3,side:'L',full:true},{id:'jump-fullbody',name:'Jump',time:1/60,side:'R',full:true}]){
  const data=await page.evaluate(value=>window.compareSet(value),sample);const image=sample.id+'.png';await page.screenshot({path:join(out,image)});report.samples.push({...sample,data,image});
 }
 assert.equal(report.errors.length,0,report.errors.join('\n'));report.status='PASS_RENDER_ONLY';
}catch(e){report.status='FAIL';report.failure=String(e);process.exitCode=1;}finally{await browser?.close();await server.close();await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');}console.log(JSON.stringify(report,null,2));
