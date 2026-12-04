/** Offline Shoot/VFX asset preview; not game integration. Usage: node render-shoot.mjs REPO SHOOT_GLB EVENTS_JSON OUTPUT_DIRECTORY */
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
const[repoArg,charArg,eventArg,outArg]=process.argv.slice(2);
assert(repoArg&&charArg&&eventArg&&outArg,'Usage: node render-shoot.mjs REPO SHOOT_GLB EVENTS_JSON OUTPUT_DIRECTORY');
const repo=resolve(repoArg),character=resolve(charArg),eventsFile=resolve(eventArg),out=resolve(outArg);
assert(out!==repo&&!out.startsWith(repo+'/'),'Output must be outside repo');
const fit=join(repo,'05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study/Unit-K-VFX-fit-study.glb');
const events=JSON.parse(await readFile(eventsFile,'utf8'));
assert.equal(events.clip,'Shoot');assert(Number.isFinite(events.fireTime));
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const inputs={characterSha256:await hash(character),fitSha256:await hash(fit),eventsSha256:await hash(eventsFile)};
assert.equal(inputs.fitSha256,'19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f');
const game=join(repo,'game'),req=createRequire(join(game,'package.json'));
const{createServer}=await import(pathToFileURL(req.resolve('vite')));const{chromium}=req('playwright');
const three=join(game,'node_modules/three/build/three.module.js'),loader=join(game,'node_modules/three/examples/jsm/loaders/GLTFLoader.js');
await mkdir(out,{recursive:true});await mkdir(join(out,'frames'),{recursive:true});
const html=`<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Unit-K Shoot and muzzle preview</title><style>body{margin:0;background:#08151e;color:#e0eff2;font:14px system-ui}canvas{display:block}.head{position:absolute;top:12px;left:18px;background:#08151ecc;padding:6px 9px}.stats{position:absolute;left:18px;bottom:12px;background:#08151edd;white-space:pre;padding:6px 9px;font-size:13px;line-height:1.45}</style></head><body><div class="head">UNIT-K · SHOOT + MUZZLEBURST · DRAFT / REVIEW ONLY</div><div class="stats" id="stats"></div><script type="module">
import * as T from 'three';import{GLTFLoader}from ${JSON.stringify('/@fs'+loader)};
if(T.REVISION!=='170')throw Error('Three revision mismatch');
const data=${JSON.stringify(events)};
const actor=await new GLTFLoader().loadAsync(${JSON.stringify('/@fs'+character)});
const fit=await new GLTFLoader().loadAsync(${JSON.stringify('/@fs'+fit)});
const defaults=[];actor.scene.traverse(n=>defaults.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]));
const shoot=T.AnimationClip.findByName(actor.animations,data.clip),burst=T.AnimationClip.findByName(fit.animations,'MuzzleBurst');
if(!shoot||!burst)throw Error('Required clip missing');
const sourceMount=fit.scene.getObjectByName('Fit_MuzzleMount'),muzzle=actor.scene.getObjectByName('Muzzle');
if(!sourceMount||!muzzle)throw Error('Required socket/mount missing');
const mount=sourceMount.clone(true);mount.position.set(0,.002,0);muzzle.add(mount);const fx=mount.getObjectByName('UnitK_MuzzleVFX');if(!fx)throw Error('FX root missing');
const fxDefaults=[];mount.traverse(n=>fxDefaults.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]));
const mixer=new T.AnimationMixer(actor.scene),fxMixer=new T.AnimationMixer(mount),scene=new T.Scene();scene.background=new T.Color(0x08151e);scene.add(actor.scene);
scene.add(new T.HemisphereLight(0xc4efff,0x4b5b57,3));const key=new T.DirectionalLight(0xffedd9,4);key.position.set(3,5,4);scene.add(key);const rim=new T.DirectionalLight(0x75ddf0,1.2);rim.position.set(-3,3,-4);scene.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:0x234952,roughness:.9}));floor.rotation.x=-Math.PI/2;scene.add(floor);const grid=new T.GridHelper(4,40,0x5c8b95,0x35575e);grid.position.y=.00002;scene.add(grid);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(960,540);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;document.body.append(renderer.domElement);const camera=new T.PerspectiveCamera(38,960/540,.01,100);
function restore(items){for(const[n,p,q,s]of items){n.position.copy(p);n.quaternion.copy(q);n.scale.copy(s);}}
function play(m,clip,t){m.stopAllAction();const a=m.clipAction(clip).reset().setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play();m.setTime(t);}
const end=data.flashWindow?.[1]??data.fireTime+burst.duration;
window.shootSet=({time,view,rate=1,hold=false})=>{
 mixer.stopAllAction();restore(defaults);play(mixer,shoot,Math.min(time,shoot.duration));fxMixer.stopAllAction();restore(fxDefaults);
 const visible=time>=data.fireTime&&time<end;mount.visible=visible;const relative=Math.max(0,Math.min(time-data.fireTime,burst.duration));if(visible)play(fxMixer,burst,relative);
 actor.scene.updateMatrixWorld(true);actor.scene.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});
 camera.position.set(...(view==='side'?[-3.7,1.5,.35]:[-2.6,1.7,3.8]));camera.lookAt(0,.92,.12);renderer.render(scene,camera);
 const p=muzzle.getWorldPosition(new T.Vector3()),anchor=mount.getWorldPosition(new T.Vector3()),axis=new T.Vector3(0,1,0).transformDirection(muzzle.matrixWorld),forward=new T.Vector3(0,0,1).transformDirection(mount.matrixWorld),delta=anchor.clone().sub(p),projection=delta.dot(axis);
 const phase=time<data.fireTime?'raise / aim':time<end?'fire / recoil':time<shoot.duration?'recover':'Idle endpoint';
 document.querySelector('#stats').textContent='Shoot · '+time.toFixed(6)+' / '+shoot.duration.toFixed(6)+' s · '+view+' · '+rate+'×'+(hold?' · END HOLD':'')+'\\n'+phase+' · flash '+(visible?'ON':'OFF')+' · aim dot +Z '+axis.z.toFixed(6)+'\\nAsset Y=0 · fixed root · preview event only';
 return{time,phase,fxVisible:visible,fxTime:relative,aimDotZ:axis.z,muzzle:p.toArray(),anchor:anchor.toArray(),muzzleForward:axis.toArray(),mountForward:forward.toArray(),forwardOffsetM:projection,lateralOffsetM:delta.addScaledVector(axis,-projection).length(),mountAxisDot:forward.dot(axis),fxScale:fx.scale.toArray()};
};
window.shootInfo={duration:shoot.duration,burstDuration:burst.duration,flashWindow:[data.fireTime,end],mountLocal:{position:mount.position.toArray(),quaternion:mount.quaternion.toArray(),scale:mount.scale.toArray()},clips:actor.animations.map(c=>c.name)};window.shootReady=true;
</script></body></html>`;
await writeFile(join(out,'index.html'),html);
const server=await createServer({configFile:false,root:out,cacheDir:join(out,'.vite'),resolve:{alias:{three}},server:{host:'127.0.0.1',port:0,fs:{allow:[game,character,fit,out]}},logLevel:'error'});await server.listen();const url='http://127.0.0.1:'+server.httpServer.address().port;
const report={status:'RUNNING',scope:'Offline authored Shoot with existing fitted MuzzleBurst. No gameplay integration, provider, audio or production acceptance.',...inputs,events,errors:[],frames:[],samples:[],segments:[]};let browser;
try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:960,height:540}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')report.errors.push(m.text());});page.on('requestfailed',r=>report.errors.push(r.url()+': '+r.failure()?.errorText));
 await page.goto(url);await page.waitForFunction(()=>window.shootReady,{}, {timeout:30000});report.info=await page.evaluate(()=>window.shootInfo);
 const movie=join(out,'shoot-vfx-preview.mp4'),encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',movie],{stdio:['pipe','ignore','pipe']});let stderr='';encoder.stderr.on('data',b=>stderr+=b);const ended=new Promise((ok,bad)=>{encoder.on('error',bad);encoder.on('close',c=>c===0?ok():bad(Error('ffmpeg '+c+':'+stderr)));});
 for(const view of ['three-quarter','side'])for(const rate of [1,.25]){
  const start=report.frames.length,count=Math.ceil(report.info.duration/rate*60)+1;
  for(let i=0;i<count+15;i++){
   const hold=i>=count,time=hold?report.info.duration:Math.min(i/60*rate,report.info.duration),input={time,view,rate,hold};const metrics=await page.evaluate(v=>window.shootSet(v),input);const png=await page.screenshot();if(!encoder.stdin.write(png))await once(encoder.stdin,'drain');report.frames.push({frame:report.frames.length,videoTime:report.frames.length/60,...input,...metrics});
  }
  report.segments.push({view,rate,startFrame:start,endFrameExclusive:report.frames.length,frameCount:report.frames.length-start,endHoldFrames:15});
 }
 encoder.stdin.end();await ended;
 for(const sample of [{id:'idle',time:0,view:'three-quarter'},{id:'aim',time:events.aimWindow[0],view:'three-quarter'},{id:'fire',time:events.fireTime,view:'side'},{id:'burst-peak',time:events.fireTime+1/30,view:'three-quarter'},{id:'recoil',time:.25,view:'side'},{id:'flash-end',time:report.info.flashWindow[1],view:'side'},{id:'recover',time:.48,view:'three-quarter'},{id:'end',time:report.info.duration,view:'three-quarter'}]){const metrics=await page.evaluate(v=>window.shootSet({...v,rate:1}),sample);const path='frames/'+sample.id+'.png';await page.screenshot({path:join(out,path)});report.samples.push({...sample,path,...metrics});}
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',movie],{encoding:'utf8'}));const s=probe.streams[0];assert.equal(Number(s.nb_read_frames),report.frames.length);assert.equal(s.width,960);assert.equal(s.height,540);assert.equal(s.r_frame_rate,'60/1');report.movie={path:'shoot-vfx-preview.mp4',sha256:await hash(movie),ffprobe:probe};
 assert.equal(report.errors.length,0,report.errors.join('\n'));assert(report.frames.every(f=>Math.abs(f.forwardOffsetM-.002)<1e-6&&f.lateralOffsetM<1e-6&&f.mountAxisDot>.99999));assert(report.frames.filter(f=>f.fxVisible).every(f=>f.aimDotZ>=.995));assert.equal(await hash(character),inputs.characterSha256);assert.equal(await hash(fit),inputs.fitSha256);assert.equal(await hash(eventsFile),inputs.eventsSha256);report.status='PASS_RENDER_EVENT_AND_SOCKET_ONLY';
}catch(e){report.status='FAIL';report.failure=String(e);process.exitCode=1;}finally{await browser?.close();await server.close();await writeFile(join(out,'shoot-render-report.json'),JSON.stringify(report,null,2)+'\n');}console.log(JSON.stringify({status:report.status,errors:report.errors,frames:report.frames.length,movie:report.movie,failure:report.failure},null,2));
