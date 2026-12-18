/** Deterministic review media only. No game/runtime or provider requests.
 * Usage: node render-temporal.mjs REPO OUTPUT_DIRECTORY
 * Requires existing Three r170, Vite, Playwright, Chromium, ffmpeg and ffprobe.
 */
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
const [repoArg,outArg]=process.argv.slice(2);
const sheetsOnly=process.argv.includes('--sheets-only'),jumpOnly=process.argv.includes('--jump-only');
assert(repoArg&&outArg,'Usage: node render-temporal.mjs REPO OUTPUT_DIRECTORY');
const repo=resolve(repoArg),out=resolve(outArg),game=join(repo,'game');
assert(out!==repo&&!out.startsWith(repo+'/'),'Output must be outside repository');
const base=join(repo,'05-Assets/prototype-3d/review/kai-unit-k');
const source=join(base,'motion-library-draft/Unit-K-Motion-Library-draft.glb');
const candidate=join(base,'clearance-study/Unit-K-Motion-Clearance-draft.glb');
const hash=async path=>createHash('sha256').update(await readFile(path)).digest('hex');
const sourceSha=await hash(source),candidateSha=await hash(candidate);
assert.equal(sourceSha,'249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8');
assert.equal(candidateSha,'2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f');
const req=createRequire(join(game,'package.json'));
const {createServer}=await import(pathToFileURL(req.resolve('vite'))),{chromium}=req('playwright');
const three=join(game,'node_modules/three/build/three.module.js'),loader=join(game,'node_modules/three/examples/jsm/loaders/GLTFLoader.js');
await mkdir(out,{recursive:true});
await mkdir(join(out,'sequence'),{recursive:true});
const width=960,height=540,fps=60;
const html=`<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Unit-K temporal review</title>
<style>body{margin:0;background:#08121d;color:#e5f0f4;font:13px system-ui}canvas{display:block}.head{position:absolute;top:10px;left:16px;background:#08121dcc;padding:3px 6px}.sub{position:absolute;top:39px;color:#b4d5df;background:#08121dcc;padding:3px 6px}.left{left:16px}.right{left:496px}.stats{position:absolute;bottom:8px;left:16px;background:#08121ddd;padding:5px 7px;line-height:1.4;white-space:pre}.timeline{position:absolute;bottom:0;left:0;height:4px;background:#56d8e7;width:0}</style></head><body>
<div class="head">UNIT-K · TEMPORAL COMPARISON · DRAFT / REVIEW ONLY</div><div class="sub left">SOURCE · recovered motion</div><div class="sub right">CANDIDATE · local IK correction</div><div class="stats" id="stats"></div><div class="timeline" id="timeline"></div>
<script type="module">
import * as T from ${JSON.stringify('/@fs'+three)};import{GLTFLoader}from ${JSON.stringify('/@fs'+loader)};
if(T.REVISION!=='170')throw Error('Three revision');
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(${width},${height});renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setScissorTest(true);document.body.append(renderer.domElement);const states=[];
for(const path of ${JSON.stringify(['/@fs'+source,'/@fs'+candidate])}){
 const gltf=await new GLTFLoader().loadAsync(path),scene=new T.Scene();scene.background=new T.Color(0x08121d);scene.add(gltf.scene);scene.add(new T.HemisphereLight(0xc4eaff,0x426266,3));
 const key=new T.DirectionalLight(0xfff0dc,4);key.position.set(3,5,4);scene.add(key);const rim=new T.DirectionalLight(0xaddaf2,1.2);rim.position.set(-3,3,-4);scene.add(rim);
 const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:0x234c58,roughness:.9}));floor.rotation.x=-Math.PI/2;scene.add(floor);const grid=new T.GridHelper(3,30,0x5d8b9a,0x375d68);grid.position.y=.00002;scene.add(grid);
 const defaults=[],meshes=[];gltf.scene.traverse(o=>{defaults.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);if(o.isSkinnedMesh)meshes.push(o);});
 const feet={};for(const side of ['L','R']){feet[side]=[];for(const m of meshes){const i=m.geometry.attributes.skinIndex,w=m.geometry.attributes.skinWeight;for(let v=0;v<i.count;v++){let sum=0;for(let k=0;k<4;k++)if(m.skeleton.bones[i.getComponent(v,k)]?.name==='Foot'+side)sum+=w.getComponent(v,k);if(sum>=.9)feet[side].push([m,v]);}}}
 states.push({gltf,scene,defaults,meshes,feet,mixer:new T.AnimationMixer(gltf.scene),camera:new T.PerspectiveCamera(38,480/540,.01,100)});
}
function set(s,name,time){s.mixer.stopAllAction();for(const[o,p,q,z]of s.defaults){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(z);}const clip=T.AnimationClip.findByName(s.gltf.animations,name);if(!clip)throw Error('Missing '+name);const action=s.mixer.clipAction(clip);action.reset().setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();s.mixer.setTime(Math.min(time,clip.duration));s.gltf.scene.updateMatrixWorld(true);s.meshes.forEach(m=>m.skeleton.update());return clip.duration;}
function minimum(s,side){let y=Infinity;for(const[m,v]of s.feet[side])y=Math.min(y,m.getVertexPosition(v,new T.Vector3()).applyMatrix4(m.matrixWorld).y);return y;}
window.temporalSet=({name,time,side,view,rate,hold,detail})=>{const values=[];let duration;states.forEach((s,index)=>{duration=set(s,name,time);const target=detail?new T.Vector3(0,.43,0):new T.Vector3(0,.92,0);const distance=detail?1.8:3.6;let offset;if(view==='side')offset=new T.Vector3(side==='L'?distance:-distance,.28,.05);else if(view==='rear')offset=new T.Vector3(side==='L'?distance*.22:-distance*.22,.36,-distance);else offset=new T.Vector3(distance*.6,.42,distance*.85);s.camera.position.copy(target).add(offset);s.camera.lookAt(target);renderer.setViewport(index*480,0,480,540);renderer.setScissor(index*480,0,480,540);renderer.render(s.scene,s.camera);values.push(minimum(s,side));});document.querySelector('#stats').textContent=name+' · '+view+(detail?' / legs':' / full body')+' · '+rate+'×'+(hold?' · END HOLD':'')+'\\nSource clip time '+time.toFixed(6)+' / '+duration.toFixed(6)+' s · '+side+' foot min Y '+(values[0]*1000).toFixed(3)+' → '+(values[1]*1000).toFixed(3)+' mm\\nAsset Y=0 · fixed root · no gameplay/world motion';document.querySelector('#timeline').style.width=Math.min(100,time/duration*100)+'%';return{duration,minY:values,footVertices:states[0].feet[side].length};};
window.temporalInfo=states.map(s=>s.gltf.animations.map(a=>({name:a.name,duration:a.duration})));window.temporalReady=true;
</script></body></html>`;
await writeFile(join(out,'index.html'),html);
const server=await createServer({configFile:false,root:out,resolve:{alias:{three}},server:{host:'127.0.0.1',port:0,fs:{allow:[game,source,candidate,out]}},logLevel:'error'});await server.listen();const address=server.httpServer.address();
let report={status:'RUNNING',scope:'Deterministic asset-space review movies and sampled temporal sequences. Not human continuous-playback, gameplay, G1, production or whole-library contact approval.',threeRevision:'170',sourceSha256:sourceSha,candidateSha256:candidateSha,width,height,fps,referencePlaneY:0,rootMotionApplied:false,errors:[],videos:[],sequences:[]};
if(sheetsOnly||jumpOnly){report=JSON.parse(await readFile(join(out,'temporal-render-report.json'),'utf8'));assert.equal(report.status,'PASS_RENDER_AND_ENCODE_ONLY');report.status='RUNNING';report.errors=[];report.sequences=[];if(jumpOnly)report.videos=report.videos.filter(v=>v.path!=='jump-temporal-comparison.mp4');}let browser;
function startEncoder(path){const p=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',path],{stdio:['pipe','ignore','pipe']});let stderr='';p.stderr.on('data',d=>stderr+=d);const completed=new Promise((ok,bad)=>{p.on('error',bad);p.on('close',code=>code===0?ok():bad(Error('ffmpeg '+code+': '+stderr)));});return{p,completed};}
try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width,height}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});page.on('requestfailed',r=>report.errors.push(r.url()+': '+r.failure()?.errorText));await page.goto('http://127.0.0.1:'+address.port);await page.waitForFunction(()=>window.temporalReady,{}, {timeout:30000});
 const info=await page.evaluate(()=>window.temporalInfo);assert.deepEqual(info[0],info[1]);
 if(!sheetsOnly)for(const [name,side,detail,filename]of [['Pose_Check','L',false,'pose-temporal-comparison.mp4'],['Jump','R',true,'jump-temporal-comparison.mp4']]){
  if(jumpOnly&&name!=='Jump')continue;const duration=info[0].find(a=>a.name===name).duration,frames=[],segments=[];const encoder=startEncoder(join(out,filename));let index=0;
  for(const view of ['three-quarter','side','rear'])for(const rate of [1,.25]){
   const count=Math.ceil(duration/rate*fps)+1,first=index;for(let frame=0;frame<count+15;frame++){
    const hold=frame>=count,time=hold?duration:Math.min(frame/fps*rate,duration);const sample={name,time,side,view,rate,hold,detail};const metrics=await page.evaluate(v=>window.temporalSet(v),sample);const png=await page.screenshot();if(!encoder.p.stdin.write(png))await once(encoder.p.stdin,'drain');frames.push({frame:index,videoTime:index/fps,...sample,minY:metrics.minY});index++;
   }
   segments.push({view,rate,startFrame:first,endFrameExclusive:index,frameCount:index-first,startVideoTime:first/fps,endVideoTime:index/fps,sourceTimeRange:[0,duration],endHoldFrames:15});console.log(name,view,rate,'frames',index);
  }
  encoder.p.stdin.end();await encoder.completed;const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',join(out,filename)],{encoding:'utf8'}));const stream=probe.streams[0];assert.equal(stream.width,width);assert.equal(stream.height,height);assert.equal(stream.r_frame_rate,'60/1');assert.equal(Number(stream.nb_read_frames),index);
  const timeline=name+'-timeline.json';await writeFile(join(out,timeline),JSON.stringify({name,duration,fps,segments,frames},null,2)+'\n');report.videos.push({path:filename,sha256:await hash(join(out,filename)),timeline,frameCount:index,segments,ffprobe:probe});
 }
 const series=[
 {id:'jump-takeoff',name:'Jump',side:'R',view:'side',detail:true,times:[0,1/1920,1/480,1/240,1/120,.0125,1/60,5/240,.025,.0270833333,.0286458333,.029166667,.03125,1/30,.0416666667,.05]},
 {id:'pose-activation',name:'Pose_Check',side:'L',view:'side',detail:true,times:[.475,.4833333333,.4916666667,.5,.5041666667,.5083333333,.5125,.5166666667,.525,.5333333333,.5416666667,.55]},
 {id:'pose-release',name:'Pose_Check',side:'L',view:'side',detail:true,times:[.79,.795,.8,.8083333333,.8166666667,.8208333333,.8244791667,.825,.8255208333,.8291666667,.8375,.85]},
 {id:'pose-terminal',name:'Pose_Check',side:'L',view:'side',detail:true,times:[1.45,1.4583333333,1.4666666667,1.47,1.475,1.48,1.4833333333,1.485,1.49,1.4916666667,1.495,1.5]}
 ];
 for(const seriesItem of series){const frames=[];for(let i=0;i<seriesItem.times.length;i++){const time=seriesItem.times[i],sample={...seriesItem,time,rate:1,hold:false};delete sample.times;const metrics=await page.evaluate(v=>window.temporalSet(v),sample);const path=join('sequence',seriesItem.id+'-'+String(i).padStart(2,'0')+'.png');await page.screenshot({path:join(out,path)});frames.push({path,time,metrics});}
  const sheet=seriesItem.id+'-sequence.png';execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','1','-i',join(out,'sequence',seriesItem.id+'-%02d.png'),'-vf','scale=480:270,tile='+(seriesItem.times.length===16?'4x4':'3x4')+':padding=4:margin=4:color=0x08121d','-frames:v','1',join(out,sheet)]);report.sequences.push({id:seriesItem.id,name:seriesItem.name,view:seriesItem.view,detail:seriesItem.detail,frames,contactSheet:sheet,contactSheetSha256:await hash(join(out,sheet))});
 }
 assert.equal(report.errors.length,0,report.errors.join('\n'));assert.equal(await hash(source),sourceSha);assert.equal(await hash(candidate),candidateSha);report.status='PASS_RENDER_AND_ENCODE_ONLY';
}catch(e){report.status='FAIL';report.failure=String(e);process.exitCode=1;}finally{await browser?.close();await server.close();await writeFile(join(out,'temporal-render-report.json'),JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify({status:report.status,errors:report.errors,videos:report.videos.map(v=>({path:v.path,frames:v.frameCount})),sequences:report.sequences.map(s=>s.contactSheet),failure:report.failure},null,2));
