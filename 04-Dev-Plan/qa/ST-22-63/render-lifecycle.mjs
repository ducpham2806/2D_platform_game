/** node render-lifecycle.mjs REPO LIFECYCLE_STUDY EXTERNAL_FRESH_OUTPUT */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,realpath,lstat} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
const [repoArg,studyArg,outArg]=process.argv.slice(2);
assert(repoArg&&studyArg&&outArg,'Usage: node render-lifecycle.mjs REPO STUDY EXTERNAL_FRESH_OUTPUT');
const repo=await realpath(resolve(repoArg)),study=await realpath(resolve(studyArg)),out=resolve(outArg),game=join(repo,'game');
assert(out!=='/'&&out!==repo&&!out.startsWith(repo+'/'),'External output required');
for(let p=out;;p=dirname(p)){try{const s=await lstat(p);assert(s.isDirectory()&&!s.isSymbolicLink(),'No output ancestry symlink/non-directory');}catch(e){if(e.code!=='ENOENT')throw e;}if(dirname(p)===p)break;}
try{await lstat(out);throw Error('Fresh output directory required');}catch(e){if(e.code!=='ENOENT')throw e;}
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const recipePath=join(study,'lifecycle-scenarios.json'),helper=join(study,'lifecycle-review-session.mjs'),settings=JSON.parse(await readFile(recipePath,'utf8')),cfg={...settings,...settings.preview};
const paths={helper,recipe:recipePath,model:join(repo,settings.sourceRelative),fit:join(repo,settings.vfxRelative)};
for(const n of ['clockHelper','overlayHelper','coordinatorHelper','poseCarryHelper','velocityCarryHelper','velocityMath','taperedHelper','aimHelper'])paths[n]=join(repo,settings[n+'Relative']);
const inputHashes={};
for(const [n,p]of Object.entries(paths)){inputHashes[n]=await hash(p);if(settings[n+'Sha256'])assert.equal(inputHashes[n],settings[n+'Sha256']);}
assert.equal(inputHashes.helper,'3c8b16b47dbf09f726fa9308a8fdc0b3f0ae99ed390b74575612d71caee3c4b7');
assert.equal(inputHashes.recipe,'7300e3672d41852860b619d2eedd3e51d6ffceb441718dcf932c8f95028bb1db');
assert.equal(inputHashes.model,settings.sourceSha256);assert.equal(inputHashes.fit,settings.vfxSha256);
const req=createRequire(join(game,'package.json')),{createServer}=await import(pathToFileURL(req.resolve('vite'))),{chromium}=req('playwright');
paths.three=join(game,'node_modules/three/build/three.module.js');paths.loader=join(game,'node_modules/three/examples/jsm/loaders/GLTFLoader.js');paths.skeleton=join(game,'node_modules/three/examples/jsm/utils/SkeletonUtils.js');
async function client(T,paths,settings,cfg){
 const mods=await Promise.all(Object.entries(paths).filter(([n])=>!['model','fit','recipe','three'].includes(n)).map(async([n,p])=>[n,await import(p)])),m=Object.fromEntries(mods);
 if(T.REVISION!=='170')throw Error('Three revision');
 const original=await new m.loader.GLTFLoader().loadAsync(paths.model),fit=await new m.loader.GLTFLoader().loadAsync(paths.fit);
 const deps={createAimReferenceReviewPlayer:m.aimHelper.createAimReferenceReviewPlayer,createTaperedVelocityCarryReviewPlayer:m.taperedHelper.createTaperedVelocityCarryReviewPlayer,createVelocityCarryReviewPlayer:m.velocityCarryHelper.createVelocityCarryReviewPlayer,createPoseCarryReviewPlayer:m.poseCarryHelper.createPoseCarryReviewPlayer,createRetriggerReviewPlayer:m.coordinatorHelper.createRetriggerReviewPlayer,createShootOverlayPlayer:m.overlayHelper.createShootOverlayPlayer,clockAPI:m.clockHelper,velocityMathAPI:m.velocityMath,cloneSkeleton:m.skeleton.clone};
 const schedule=[{command:'cancelAt',wallTime:cfg.cancelWallSeconds},{command:'reset',wallTime:cfg.resetWallSeconds},{command:'dispose',wallTime:cfg.disposeWallSeconds}],panels=[];
 for(const name of ['control','lifecycle']){
  const scene=new T.Scene();scene.background=new T.Color(0x08151e);
  scene.add(new T.HemisphereLight(0xc6efff,0x4b5b58,3));const key=new T.DirectionalLight(0xffecdb,4);key.position.set(3,5,4);scene.add(key);const rim=new T.DirectionalLight(0x79d9e9,1.2);rim.position.set(-3,3,-4);scene.add(rim);
  const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:0x254a54,roughness:.9}));floor.rotation.x=-Math.PI/2;scene.add(floor);const grid=new T.GridHelper(4,40,0x5b8993,0x33545e);grid.position.y=.00002;scene.add(grid);panels.push({name,scene,session:null,resetWall:0});
 }
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(1280,720);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.autoClear=false;renderer.setScissorTest(true);document.body.append(renderer.domElement);
 const camera=new T.PerspectiveCamera(40,640/720,.01,100);let nextCommand=0,previousWall=0;
 function compact(r){const a=r.activeReceipt;if(a){const{plan,...rest}=a;return{...r,activeReceipt:rest};}return r;}
 function resetSegment(){
  for(const p of panels){if(p.session){p.session.dispose();p.session.rootGroup.removeFromParent();}p.session=m.helper.createLifecycleReviewSession(T,original,fit,cfg,deps);p.scene.add(p.session.rootGroup);p.resetWall=0;}
  nextCommand=0;previousWall=0;
 }
 function toTime(p,wall,events){if(p.session.state==='disposed')return;const desired=wall-p.resetWall,dt=desired-p.session.time;if(dt< -1e-12)throw Error('Nonmonotonic session');const r=p.session.advance(Math.max(0,dt));events.push(...r.events);}
 function set({wallTime,view,rate=1,hold=false}){
  if(wallTime<previousWall-1e-12)throw Error('Nonmonotonic wall');const events=[[],[]],commands=[];
  while(nextCommand<schedule.length&&schedule[nextCommand].wallTime<=wallTime){
   const op=schedule[nextCommand++],p=panels[1];toTime(panels[0],op.wallTime,events[0]);let result;
   if(op.command==='cancelAt'){result=p.session.cancelAt(op.wallTime-p.resetWall);events[1].push(...result.events);}
   else{toTime(p,op.wallTime,events[1]);result=p.session[op.command]();if(op.command==='reset')p.resetWall=op.wallTime;}
   commands.push({...op,panel:'lifecycle',result:compact(result)});
  }
  panels.forEach((p,i)=>toTime(p,wallTime,events[i]));previousWall=wallTime;
  camera.position.set(...(view==='side'?[-4.3,1.45,.4]:[-3.05,1.65,4.3]));camera.lookAt(0,.85,.05);
  const receipts=[];
  for(let k=0;k<panels.length;k++){
   const p=panels[k],s=p.session,r=compact(s.inspect()),actor=s.getActiveActor();let geometry=null;
   if(actor){
    actor.scene.updateMatrixWorld(true);actor.scene.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});
    const feet={};for(const side of ['L','R']){let min=Infinity;actor.scene.traverse(n=>{if(!n.isSkinnedMesh)return;const si=n.geometry.attributes.skinIndex,sw=n.geometry.attributes.skinWeight;for(let i=0;i<si.count;i++){let w=0;for(let j=0;j<4;j++)if(n.skeleton.bones[si.getComponent(i,j)]?.name==='Foot'+side)w+=sw.getComponent(i,j);if(w>=.9)min=Math.min(min,n.getVertexPosition(i,new T.Vector3()).applyMatrix4(n.matrixWorld).y);}});feet[side]=min;}
    const muzzle=actor.scene.getObjectByName('Muzzle');
    geometry={maskedLocalQuaternions:['ArmR','ForearmR'].map(n=>actor.scene.getObjectByName(n).quaternion.toArray()),muzzleWorldMatrix:muzzle.matrixWorld.toArray(),markers:Object.fromEntries(['Muzzle','Pelvis','FootL','FootR'].map(n=>[n,actor.scene.getObjectByName(n).getWorldPosition(new T.Vector3()).toArray()])),assetFootMinY:feet,sceneRootLocal:{position:actor.scene.position.toArray(),quaternion:actor.scene.quaternion.toArray(),scale:actor.scene.scale.toArray()}};
   }
   const actorStates=s.actors.map(a=>({id:a.id,kind:a.kind,role:a.role??'candidate',visible:a.root.visible,mountVisible:a.mount?.visible??false}));
   renderer.setViewport(k*640,0,640,720);renderer.setScissor(k*640,0,640,720);renderer.clear(true,true,true);renderer.render(p.scene,camera);
   const phase=p.name==='control'?'CONTINUOUS CONTROL':r.state==='disposed'?'DISPOSED · EMPTY ROOT':r.generation>1?'RESET · FRESH EPOCH':r.state==='cancelled'?'CANCELLED · LIVE BASE':'ACTIVE · FROZEN MOTION';
   document.querySelector(k===0?'#left':'#right').textContent=phase+' · '+view+' · '+rate+'×'+(hold?' · END HOLD':'')+'\nWall '+wallTime.toFixed(6)+' s · local '+r.timeSeconds.toFixed(6)+' s · generation '+r.generation+'\nActor '+(r.selectedActorId??'base/none')+' · flash '+(r.flashVisible?'ON':'OFF')+' · step events '+(events[k].map(e=>e.id).join(',')||'--')+'\nOwned mixers '+r.resources.ownedMixerCount+' · roots '+r.resources.ownedClonedRootCount+' · mounts '+r.resources.ownedMountCount+'\nVisible actors '+r.resources.visibleActorCount+' · mounts '+r.resources.visibleMountCount+' · root children '+r.resources.rootChildCount+'\n'+(r.lastCancellation?'HARD CUT · Muzzle jump '+(r.lastCancellation.markerJumpM.Muzzle*1000).toFixed(1)+' mm · NOT C0':'Cancel .535 / reset .820 / dispose 1.400 wall seconds');
   receipts.push({name:p.name,resetWall:p.resetWall,...r,events:events[k],actorStates,geometry});
  }
  return{wallTime,view,rate,hold,commands,panels:receipts};
 }
 resetSegment();window.lifecycleReset=resetSegment;window.lifecycleSet=set;window.lifecycleInfo={threeRevision:T.REVISION,settings:cfg,schedule,sequenceDuration:cfg.wallEndSeconds,sourceClips:original.animations.map(c=>c.name),initialPlan:panels[0].session.plan,scope:'Review session only. Explicit cancel hard cut to same-time base; not C0/art/gameplay/full-controller cancellation acceptance.'};window.lifecycleReady=true;
}
await mkdir(join(out,'frames'),{recursive:true});
const browserPaths=Object.fromEntries(Object.entries(paths).map(([n,p])=>[n,'/@fs'+p]));
const html='<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Unit-K review lifecycle</title><style>body{margin:0;background:#08151e;color:#e1eff2;font:14px system-ui}canvas{display:block}.head{position:absolute;top:10px;left:14px;width:1224px;background:#08151ecc;padding:7px 10px}.label{position:absolute;top:58px;font-weight:650;background:#08151edd;padding:6px 9px}.stats{position:absolute;bottom:16px;width:580px;background:#08151edd;padding:7px 10px;white-space:pre;line-height:1.45;font-size:12px}.divider{position:absolute;top:52px;bottom:0;left:639px;width:2px;background:#5e8491}</style></head><body><div class="head">UNIT-K · REVIEW SESSION LIFECYCLE · DRAFT / CANCEL IS A HARD CUT, NOT A GAME POLICY</div><div class="divider"></div><div class="label" style="left:20px">FROZEN TAPER3 · CONTINUOUS CONTROL</div><div class="label" style="left:660px">CANCEL / RESET / DISPOSE · OWNED STATE</div><div class="stats" id="left" style="left:18px"></div><div class="stats" id="right" style="left:658px"></div><script type="module">import * as THREE from "three";('+client.toString()+')'+'(THREE,'+JSON.stringify(browserPaths)+','+JSON.stringify(settings)+','+JSON.stringify(cfg)+').catch(e=>{window.lifecycleError=String(e);console.error(e)});</script></body></html>';
await writeFile(join(out,'index.html'),html);
const server=await createServer({configFile:false,root:out,cacheDir:join(out,'.vite'),resolve:{alias:{three:paths.three}},server:{host:'127.0.0.1',port:0,fs:{allow:[repo,study,out]}},logLevel:'error'});await server.listen();
const report={status:'RUNNING',inputHashes,settings,scope:'Frozen p3 continuous control versus review-session cancellation/reset/dispose. Own resources only, no source/runtime/G1 promotion. Cancel hard-cut may jump; no natural transition/C0/controller/performance approval.',errors:[],frames:[],samples:[],segments:[]};let browser;
try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1280,height:720}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(['error','warning'].includes(m.type()))report.errors.push(m.text());});page.on('requestfailed',r=>report.errors.push(r.url()+': '+r.failure()?.errorText));
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port);await page.waitForFunction(()=>window.lifecycleReady||window.lifecycleError,{}, {timeout:30000});assert.equal(await page.evaluate(()=>window.lifecycleError??null),null);
 report.info=await page.evaluate(()=>window.lifecycleInfo);const movie=join(out,'shoot-lifecycle-vfx.mp4');
 const enc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',movie],{stdio:['pipe','ignore','pipe']});let stderr='';enc.stderr.on('data',b=>stderr+=b);const ended=new Promise((ok,bad)=>{enc.on('error',bad);enc.on('close',c=>c===0?ok():bad(Error('ffmpeg '+c+': '+stderr)));});
 for(const view of ['three-quarter','side'])for(const rate of [1,.5]){
  await page.evaluate(()=>window.lifecycleReset());const start=report.frames.length,count=Math.ceil(cfg.wallEndSeconds/rate*60)+1;
  for(let i=0;i<count+15;i++){const hold=i>=count,wallTime=hold?cfg.wallEndSeconds:Math.min(i/60*rate,cfg.wallEndSeconds),metrics=await page.evaluate(v=>window.lifecycleSet(v),{wallTime,view,rate,hold}),png=await page.screenshot();if(!enc.stdin.write(png))await once(enc.stdin,'drain');report.frames.push({frame:report.frames.length,videoTime:report.frames.length/60,...metrics});}
  report.segments.push({view,rate,startFrame:start,endFrameExclusive:report.frames.length,frameCount:report.frames.length-start,endHoldFrames:15});
 }
 enc.stdin.end();await ended;await page.evaluate(()=>window.lifecycleReset());
 const e=1/1920,c=cfg.cancelWallSeconds,z=cfg.resetWallSeconds,d=cfg.disposeWallSeconds;
 const stills=[['start',0],['carry',.36],['fire',.5],['burst-before-cancel',.5+1/30],['cancel-before',c-e],['cancel',c],['cancel-after',c+e],['cancelled-live-base',.62],['reset-before',z-e],['reset',z],['reset-after',z+e],['replay-fire-before',z+.5-e],['replay-fire',1.32],['replay-burst',z+.5+1/30],['dispose-before',d-e],['dispose',d],['dispose-after',d+e],['end',cfg.wallEndSeconds]];
 for(const[id,wallTime]of stills){const view=['carry','cancel-before','cancel','cancel-after','cancelled-live-base'].includes(id)?'side':'three-quarter',metrics=await page.evaluate(v=>window.lifecycleSet(v),{wallTime,view,rate:1,hold:false}),path='frames/'+id+'.png';await page.screenshot({path:join(out,path)});report.samples.push({id,path,...metrics});}
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',movie],{encoding:'utf8'})),s=probe.streams[0];assert.equal(Number(s.nb_read_frames),report.frames.length);assert.equal(s.width,1280);assert.equal(s.height,720);assert.equal(s.r_frame_rate,'60/1');report.movie={path:'shoot-lifecycle-vfx.mp4',sha256:await hash(movie),ffprobe:probe};
 assert.equal(report.errors.length,0,report.errors.join('\n'));
 for(const [n,p]of Object.entries(paths))if(inputHashes[n])assert.equal(await hash(p),inputHashes[n]);
 for(const f of [...report.frames,...report.samples])for(const p of f.panels){assert.equal(p.resources.visibleActorCount,p.state==='disposed'?0:1);assert.equal(p.resources.visibleMountCount,p.flashVisible?1:0);if(p.state!=='active')assert.equal(p.flashVisible,false);}
 report.status='PASS_RENDER_MAPPING_ONLY';
}catch(e){report.status='FAIL';report.failure=String(e);process.exitCode=1;}finally{await browser?.close();await server.close();await writeFile(join(out,'lifecycle-render-report.json'),JSON.stringify(report)+'\n');}
console.log(JSON.stringify({status:report.status,frames:report.frames.length,stills:report.samples.length,errors:report.errors,movie:report.movie,failure:report.failure},null,2));
