/** In-place Jump→Fall review. node render-fall.mjs REPO CANDIDATE SETTINGS OUTPUT */
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
const[repoArg,candidateArg,settingsArg,outArg]=process.argv.slice(2);
assert(repoArg&&candidateArg&&settingsArg&&outArg,'Usage: node render-fall.mjs REPO CANDIDATE SETTINGS OUTPUT');
const repo=resolve(repoArg),candidate=resolve(candidateArg),settingsFile=resolve(settingsArg),out=resolve(outArg),game=join(repo,'game');
assert(out!==repo&&!out.startsWith(repo+'/'),'Output must be outside repository');
const source=join(repo,'05-Assets/prototype-3d/review/kai-unit-k/shoot-motion-study/Unit-K-Shoot-draft.glb');
const settings=JSON.parse(await readFile(settingsFile,'utf8'));assert.equal(settings.clip,'Fall');assert.equal(settings.referenceClip,'Jump');assert.equal(settings.loopCount,2);assert.equal(settings.rootMode,'fixed');
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const inputs={sourceSha256:await hash(source),candidateSha256:await hash(candidate),settingsSha256:await hash(settingsFile)};assert.equal(inputs.sourceSha256,'ae8a355fd9495bb5b42390d626c393159f35e2d49d04d4f27d9ad993dff2933a');
const req=createRequire(join(game,'package.json'));const{createServer}=await import(pathToFileURL(req.resolve('vite'))),{chromium}=req('playwright');
const three=join(game,'node_modules/three/build/three.module.js'),loader=join(game,'node_modules/three/examples/jsm/loaders/GLTFLoader.js');
await mkdir(out,{recursive:true});await mkdir(join(out,'frames'),{recursive:true});
const html=`<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Unit-K in-place Fall review</title><style>body{margin:0;background:#08151e;color:#e1eff2;font:14px system-ui}canvas{display:block}.head{position:absolute;top:12px;left:18px;background:#08151ecc;padding:6px 9px}.stats{position:absolute;bottom:12px;left:18px;background:#08151edd;white-space:pre;padding:6px 9px;line-height:1.4;font-size:13px}</style></head><body><div class="head">UNIT-K · JUMP → FALL LOOP · DRAFT / REVIEW ONLY</div><div class="stats" id="stats"></div><script type="module">
import * as T from 'three';import{GLTFLoader}from ${JSON.stringify('/@fs'+loader)};
if(T.REVISION!=='170')throw Error('Three revision');const settings=${JSON.stringify(settings)};
const gltf=await new GLTFLoader().loadAsync(${JSON.stringify('/@fs'+candidate)}),jump=T.AnimationClip.findByName(gltf.animations,'Jump'),fall=T.AnimationClip.findByName(gltf.animations,'Fall');if(!jump||!fall)throw Error('Missing Jump/Fall');
const offset=new T.Vector3(...settings.displayGroupOffset),display=new T.Group();display.position.copy(offset);display.add(gltf.scene);
const defaults=[],meshes=[];gltf.scene.traverse(n=>{defaults.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]);if(n.isSkinnedMesh)meshes.push(n);});
const feet={};for(const side of['L','R']){feet[side]=[];for(const m of meshes){const si=m.geometry.attributes.skinIndex,sw=m.geometry.attributes.skinWeight;for(let i=0;i<si.count;i++){let w=0;for(let k=0;k<4;k++)if(m.skeleton.bones[si.getComponent(i,k)]?.name==='Foot'+side)w+=sw.getComponent(i,k);if(w>=.9)feet[side].push([m,i]);}}}
const mixer=new T.AnimationMixer(gltf.scene),scene=new T.Scene();scene.background=new T.Color(0x08151e);scene.add(display);scene.add(new T.HemisphereLight(0xc6efff,0x4b5b58,3));const key=new T.DirectionalLight(0xffecdb,4);key.position.set(3,5,4);scene.add(key);const rim=new T.DirectionalLight(0x79d9e9,1.2);rim.position.set(-3,3,-4);scene.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:0x254a54,roughness:.9}));floor.rotation.x=-Math.PI/2;scene.add(floor);const grid=new T.GridHelper(4,40,0x5b8993,0x33545e);grid.position.y=.00002;scene.add(grid);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(960,540);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;document.body.append(renderer.domElement);const camera=new T.PerspectiveCamera(38,960/540,.01,100);
const sequenceDuration=jump.duration+settings.loopCount*fall.duration;
const assetPosition=n=>gltf.scene.getObjectByName(n).getWorldPosition(new T.Vector3()).sub(offset).toArray();
window.fallSet=({time,view,rate=1,hold=false,reference=false})=>{
 const elapsed=Math.min(time,sequenceDuration),isJump=reference||elapsed<jump.duration,clip=isJump?jump:fall,clipElapsed=reference?jump.duration:isJump?elapsed:elapsed-jump.duration;
 mixer.stopAllAction();for(const[n,p,q,s]of defaults){n.position.copy(p);n.quaternion.copy(q);n.scale.copy(s);}const a=mixer.clipAction(clip).reset().setLoop(isJump?T.LoopOnce:T.LoopRepeat,isJump?1:Infinity);a.clampWhenFinished=isJump;a.play();mixer.setTime(clipElapsed);display.updateMatrixWorld(true);meshes.forEach(m=>m.skeleton.update());
 camera.position.set(...(view==='side'?[-4.3,1.65,.4]:[-3.05,1.95,4.3]));camera.lookAt(0,1.1,.05);renderer.render(scene,camera);
 const assetMin={},worldMin={};for(const side of['L','R']){let y=Infinity;for(const[m,i]of feet[side])y=Math.min(y,m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld).y);worldMin[side]=y;assetMin[side]=y-offset.y;}
 const completedLoops=isJump?0:Math.floor(clipElapsed/fall.duration+1e-10),phase=reference?'source Jump endpoint':isJump?'source Jump pose':hold?'Fall seam held':'Fall in-place';
 const mm=y=>(y>=0?'+':'')+(y*1000).toFixed(3);
 document.querySelector('#stats').textContent=phase+' · clip '+clip.name+' '+a.time.toFixed(6)+' s · '+view+' · '+rate+'×'+(hold?' · END HOLD':'')+'\\nCompleted Fall loops '+completedLoops+' · asset foot Y L '+mm(assetMin.L)+' / R '+mm(assetMin.R)+' mm\\nDisplay root fixed +0.35 m · no gravity / world falling simulation';
 return{time,phase,clip:clip.name,clipTime:a.time,clipElapsed,completedLoops,displayOffset:offset.toArray(),assetFootMinY:assetMin,worldFootMinY:worldMin,pelvisAsset:assetPosition('Pelvis'),muzzleAsset:assetPosition('Muzzle'),anklesAsset:{L:assetPosition('FootL'),R:assetPosition('FootR')},sceneRootLocal:{position:gltf.scene.position.toArray(),quaternion:gltf.scene.quaternion.toArray(),scale:gltf.scene.scale.toArray()}};
};
window.fallInfo={threeRevision:T.REVISION,jumpDuration:jump.duration,fallDuration:fall.duration,loopCount:settings.loopCount,sequenceDuration,displayOffset:offset.toArray(),footVertexCounts:Object.fromEntries(['L','R'].map(s=>[s,feet[s].length])),clips:gltf.animations.map(c=>c.name)};window.fallReady=true;
</script></body></html>`;
await writeFile(join(out,'index.html'),html);const server=await createServer({configFile:false,root:out,cacheDir:join(out,'.vite'),resolve:{alias:{three}},server:{host:'127.0.0.1',port:0,fs:{allow:[game,candidate,out]}},logLevel:'error'});await server.listen();
const report={status:'RUNNING',scope:'Fixed-root posed Jump→Fall two-loop asset review. Constant display offset only; no gravity/world controller, physics or G1 acceptance.',...inputs,settings,errors:[],frames:[],samples:[],segments:[]};let browser;
try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:960,height:540}});page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(['error','warning'].includes(m.type()))report.errors.push(m.text());});page.on('requestfailed',r=>report.errors.push(r.url()+': '+r.failure()?.errorText));await page.goto('http://127.0.0.1:'+server.httpServer.address().port);await page.waitForFunction(()=>window.fallReady,{}, {timeout:30000});report.info=await page.evaluate(()=>window.fallInfo);
 const movie=join(out,'jump-fall-loop-preview.mp4'),enc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',movie],{stdio:['pipe','ignore','pipe']});let stderr='';enc.stderr.on('data',b=>stderr+=b);const ended=new Promise((ok,bad)=>{enc.on('error',bad);enc.on('close',c=>c===0?ok():bad(Error('ffmpeg '+c+': '+stderr)));});
 for(const view of['three-quarter','side'])for(const rate of[1,.5]){const start=report.frames.length,count=Math.ceil(report.info.sequenceDuration/rate*60)+1;for(let i=0;i<count+15;i++){const hold=i>=count,time=hold?report.info.sequenceDuration:Math.min(i/60*rate,report.info.sequenceDuration),input={time,view,rate,hold};const metrics=await page.evaluate(v=>window.fallSet(v),input);const png=await page.screenshot();if(!enc.stdin.write(png))await once(enc.stdin,'drain');report.frames.push({frame:report.frames.length,videoTime:report.frames.length/60,...input,...metrics});}report.segments.push({view,rate,startFrame:start,endFrameExclusive:report.frames.length,frameCount:report.frames.length-start,endHoldFrames:15});}
 enc.stdin.end();await ended;
 const j=report.info.jumpDuration,d=report.info.fallDuration;
 const cases=[{id:'jump-start',time:0},{id:'jump-end',time:j,reference:true},{id:'fall-start',time:j},{id:'fall-quarter',time:j+d/4},{id:'fall-peak',time:j+d/2,view:'side'},{id:'fall-threequarter',time:j+3*d/4},{id:'loop-before',time:j+d-1/1920},{id:'loop-boundary',time:j+d},{id:'loop-after',time:j+d+1/1920},{id:'two-loops',time:report.info.sequenceDuration}];
 for(const sample of cases){const input={view:'three-quarter',rate:1,hold:false,...sample},metrics=await page.evaluate(v=>window.fallSet(v),input),path='frames/'+sample.id+'.png';await page.screenshot({path:join(out,path)});report.samples.push({...input,path,...metrics});}
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',movie],{encoding:'utf8'})),s=probe.streams[0];assert.equal(Number(s.nb_read_frames),report.frames.length);assert.equal(s.width,960);assert.equal(s.height,540);assert.equal(s.r_frame_rate,'60/1');report.movie={path:'jump-fall-loop-preview.mp4',sha256:await hash(movie),ffprobe:probe};
 assert.equal(report.errors.length,0,report.errors.join('\n'));assert(report.frames.filter(f=>f.clip==='Fall').every(f=>f.assetFootMinY.L>=-.0001&&f.assetFootMinY.R>=-.0001));assert.equal(await hash(source),inputs.sourceSha256);assert.equal(await hash(candidate),inputs.candidateSha256);assert.equal(await hash(settingsFile),inputs.settingsSha256);report.status='PASS_RENDER_MAPPING_ONLY';
}catch(e){report.status='FAIL';report.failure=String(e);process.exitCode=1;}finally{await browser?.close();await server.close();await writeFile(join(out,'fall-render-report.json'),JSON.stringify(report,null,2)+'\n');}console.log(JSON.stringify({status:report.status,errors:report.errors,frames:report.frames.length,movie:report.movie,failure:report.failure},null,2));
