import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const harnessDir=dirname(fileURLToPath(import.meta.url));
import assert from 'node:assert/strict';
import{createRequire}from'node:module';
import{mkdir,readFile,writeFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{identify}from'./identify-tones.mjs';
const root=process.env.REVIEW_REPO??resolve(harnessDir,'../../../..'),game=root+'/game',out=process.env.REVIEW_OUT??join(game,'.prototype3d-playtests/audio-review/native-app');await mkdir(out,{recursive:true});
const require=createRequire(game+'/package.json'),{chromium,devices}=require('playwright'),{preview}=require('vite');
const dist=process.env.REVIEW_DIST??game+'/dist';
const rawBytes=await readFile(root+'/03-Data/audio.json'),raw=JSON.parse(rawBytes),built=await readFile(dist+'/data/audio.json');assert.deepEqual(JSON.parse(built),raw,'Build must contain stable new station audio config');
const server=await preview({root:game,build:{outDir:dist},logLevel:'silent',preview:{host:'127.0.0.1',port:0,strictPort:true}}),port=server.httpServer.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={scope:'Real-clock actual built app PC + Pixel7-emulated accepted actions and passive master-output capture. Isolated mix settings music0/SFX1/UI1; no human-listening or loudness/performance claims.',audioConfigSha256:createHash('sha256').update(rawBytes).digest('hex'),cases:[]};
try{
for(const mode of ['pc','touch']){
 const folder=out+'/'+mode;await mkdir(folder,{recursive:true});const context=await browser.newContext(mode==='touch'?devices['Pixel 7 landscape']:{viewport:{width:960,height:576}});
 await context.addInitScript({path:join(harnessDir,'audio-probe-init.js')});
 await context.addInitScript(()=>{try{localStorage.setItem('cv.audio',JSON.stringify({version:1,master:1,music:0,sfx:1,alert:1,ui:1,muted:false}));}catch{}});
 const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(`http://127.0.0.1:${port}/?debug=1${mode==='touch'?'&q=low':''}`);await page.waitForFunction(()=>window.cv3d?.().phase==='ready');
 const c={mode,status:'NEEDS WORK',checks:[]};report.cases.push(c);
 const snap=()=>page.evaluate(()=>window.cv3d());const stats=()=>page.evaluate(()=>window.__audioProbe.stats());
 const count=async id=>identify(await stats(),raw).filter(e=>e.type==='start'&&e.cue===id).length;
 const stage=x=>page.evaluate(x=>window.__reviewStage=x,x);
 const activate=locator=>mode==='touch'?locator.tap():locator.click();
 await activate(page.locator('#proceed'));await page.waitForFunction(()=>window.cv3d().phase==='playing');await page.waitForFunction(()=>window.__audioProbe.stats().contexts[0]?.state==='running');
 const cdp=mode==='touch'?await context.newCDPSession(page):null;const points={};
 if(cdp)for(const name of ['jump','dash','shoot']){const box=await page.locator('#'+name).boundingBox();points[name]={id:1,x:box.x+box.width/2,y:box.y+box.height/2};}
 const down=async name=>cdp?cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[points[name]]}):page.keyboard.down({jump:'Space',dash:'Shift',shoot:'j'}[name]);
 const up=async name=>cdp?cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):page.keyboard.up({jump:'Space',dash:'Shift',shoot:'j'}[name]);
 await stage('native-jump');await down('jump');await page.waitForFunction(()=>!window.cv3d().grounded);await up('jump');await page.waitForTimeout(45);await stage('rejected-air-jump');await down('jump');await up('jump');await page.waitForFunction(()=>window.cv3d().grounded);await page.waitForTimeout(160);
 assert.equal(await count('jump'),1);assert.equal(await count('land'),1);c.checks.push('oneacceptedjump+onehardland; rejectedairjumpnocue');
 await stage('native-dash');await down('dash');await page.waitForFunction(()=>window.cv3d().clip==='Dash');await up('dash');await stage('cooldown-dash-rejected');await down('dash');await up('dash');await page.waitForTimeout(280);assert.equal(await count('dash'),1);c.checks.push('oneaccepteddash, rejectedcooldownnocue');
 await stage('native-shot');const beforeShot=await snap();await down('shoot');await page.waitForFunction(n=>window.cv3d().shots>n,beforeShot.shots);await up('shoot');await page.waitForTimeout(140);const afterShot=await snap();assert.equal(await count('shot'),afterShot.shots-beforeShot.shots);c.checks.push('shotcuecountmatchesactualacceptedshots');
 await activate(page.locator('#pause'));await page.waitForFunction(()=>window.cv3d().phase==='paused');await activate(page.locator('#audio-open'));await page.locator('#volume-sfx').focus();await page.keyboard.press('Home');await page.keyboard.press('Tab');assert.equal(await page.locator('#volume-sfx').inputValue(),'0');await page.keyboard.press('Escape');await activate(page.locator('#proceed'));await page.waitForFunction(()=>window.cv3d().phase==='playing');
 await stage('native-sfx0-shot');const sfxZeroBefore=await snap(),shotCueBefore=await count('shot');await down('shoot');await page.waitForFunction(n=>window.cv3d().shots>n,sfxZeroBefore.shots);await up('shoot');await page.waitForTimeout(130);assert.equal(await count('shot'),shotCueBefore);c.checks.push('sfx0:shotacceptedwithnocue');
 await activate(page.locator('#pause'));await activate(page.locator('#audio-quick'));assert.equal(await page.locator('#audio-quick').getAttribute('aria-pressed'),'true');await activate(page.locator('#proceed'));await page.waitForFunction(()=>window.cv3d().phase==='playing');await stage('native-mastermute-shot');const mutedBefore=await snap();await down('shoot');await page.waitForFunction(n=>window.cv3d().shots>n,mutedBefore.shots);await up('shoot');await page.waitForTimeout(180);assert.equal(await count('shot'),shotCueBefore);const mutedLevels=await page.evaluate(()=>window.__audioProbe.level());assert.ok(mutedLevels.every(x=>x.rms<1e-6));c.checks.push('mastermute:nocue/silentactualmix');
 await activate(page.locator('#pause'));await activate(page.locator('#audio-quick'));await activate(page.locator('#audio-open'));await page.locator('#volume-sfx').focus();await page.keyboard.press('End');await page.keyboard.press('Tab');await page.keyboard.press('Escape');await activate(page.locator('#proceed'));await page.waitForFunction(()=>window.cv3d().phase==='playing');await page.waitForTimeout(180);
 await stage('simulated-window-blur');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.waitForFunction(()=>window.cv3d().phase==='paused');await page.waitForFunction(()=>window.__audioProbe.stats().contexts[0].state==='suspended');await activate(page.locator('#proceed'));await page.waitForFunction(()=>window.cv3d().phase==='playing');await page.waitForFunction(()=>window.__audioProbe.stats().contexts[0].state==='running');c.checks.push('simulatedblurhandler:gamepaused/contextactuallysuspended/resumeworks');
 await stage('simulated-hidden-visibility');await page.evaluate(()=>{const previous=Object.getOwnPropertyDescriptor(document,'hidden');Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));if(previous)Object.defineProperty(document,'hidden',previous);else delete document.hidden;});await page.waitForFunction(()=>window.cv3d().phase==='paused');await page.waitForFunction(()=>window.__audioProbe.stats().contexts[0].state==='suspended');await activate(page.locator('#proceed'));await page.waitForFunction(()=>window.cv3d().phase==='playing');await page.waitForFunction(()=>window.__audioProbe.stats().contexts[0].state==='running');c.checks.push('simulatedhiddenhandler:gamepaused/contextactuallysuspended/resumeworks');
 await stage('native-fall-respawn');const beforeFall=await snap();
 if(cdp){const box=await page.locator('#steer').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:box.x+box.width/2,y:box.y+box.height*.82}]});}else await page.keyboard.down('s');
 await page.waitForFunction(n=>window.cv3d().falls>n,beforeFall.falls);
 if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up('s');
 await page.waitForFunction(()=>{const s=window.cv3d();return s.grounded&&s.position.y===0&&Math.abs(s.position.x)<.01&&Math.abs(s.position.z-4.2)<.01;});await page.waitForTimeout(390);
 assert.equal(await count('fall'),1);assert.equal(await count('respawn'),1);assert.equal(await count('land'),1);c.checks.push('actualfall+respawnonecueeach,nofalseland');
 await stage('hold-shot-resources');const holdBefore=await snap(),holdCueBefore=await count('shot');await down('shoot');await page.waitForTimeout(650);await up('shoot');await page.waitForTimeout(160);const held=await snap();assert.equal(await count('shot')-holdCueBefore,held.shots-holdBefore.shots);c.checks.push('heldshoot:allacceptedshotsmap1to1');
 await activate(page.locator('#pause'));await activate(page.locator('#restart'));await page.waitForFunction(()=>window.cv3d().phase==='playing');await page.waitForTimeout(180);const retry=await snap();assert.equal(retry.shots,0);assert.equal(retry.falls,0);assert.equal((await stats()).contexts.length,1);assert.ok((await stats()).sources.filter(s=>s.active&&!s.loop).length===0);c.checks.push('retryreset,nooldoneshottail,onecontext');
 await page.screenshot({path:folder+'/station-audio-runtime.png'});
 const recordings=await page.evaluate(()=>window.__audioProbe.recording());for(const r of recordings)await writeFile(folder+'/context-'+r.context+'.webm',Buffer.from(r.base64,'base64'));
 const trace=await stats(),events=identify(trace,raw);await writeFile(folder+'/trace.json',JSON.stringify(trace,null,2)+'\n');await writeFile(folder+'/identified-events.json',JSON.stringify(events,null,2)+'\n');assert.deepEqual(errors,[]);c.status='PASS';c.counts=events.filter(e=>e.type==='start').reduce((r,e)=>(r[e.cue??'unknown']=(r[e.cue??'unknown']??0)+1,r),{});c.mutedLevels=mutedLevels;c.recordings=recordings.map(({base64,...r})=>r);c.errors=errors;console.log('NATIVE_AUDIO_PASS',mode,JSON.stringify(c.counts));await context.close();
}
report.status='PASS';
}catch(error){report.status='NEEDS WORK';report.failure=String(error);throw error;}finally{await browser.close();server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r));await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');}
