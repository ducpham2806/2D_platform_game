// Parent visual capture of the standalone inspection room; not independent QA.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {mkdir,lstat,writeFile,realpath} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
const [repoArg,siteArg,outArg]=process.argv.slice(2);
assert(repoArg&&siteArg&&outArg,'REPO BUILT_SITE FRESH_EXTERNAL_OUT');
const repo=await realpath(repoArg),site=await realpath(siteArg),out=resolve(outArg);
assert(out!==repo&&!out.startsWith(repo+'/')&&!repo.startsWith(out+'/'));
for(let p=out;;p=dirname(p)){try{const s=await lstat(p);assert(s.isDirectory()&&!s.isSymbolicLink());}catch(e){if(e.code!=='ENOENT')throw e;}if(dirname(p)===p)break;}
try{await lstat(out);throw Error('Fresh output required');}catch(e){if(e.code!=='ENOENT')throw e;}
await mkdir(out);
const req=createRequire(join(repo,'game/package.json')),{chromium,devices}=req('playwright');
const server=spawn(process.execPath,[join(repo,'05-Assets/prototype-3d/review/kai-unit-k/bridge-inspection-room/serve-review-room.mjs'),site],{stdio:['ignore','pipe','pipe']});
let browser;
try{
 const port=await new Promise((resolve,reject)=>{let raw='';server.stdout.on('data',b=>{raw+=b;const line=raw.split('\n')[0];try{resolve(JSON.parse(line).port);}catch{}});server.on('error',reject);server.on('exit',c=>reject(Error('Server exited '+c)));});
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const reports=[],errors=[];
 for(const [name,contextOptions,frame,guides,viewId]of [['pc-helmet',{viewport:{width:1280,height:800},deviceScaleFactor:1},0,false,'helmet-detail'],['pc-cannon',{viewport:{width:1280,height:800},deviceScaleFactor:1},0,false,'cannon-detail'],['touch-back',{...devices['Pixel 7'],viewport:{width:915,height:412},isMobile:true,hasTouch:true},13,false,'back-z-minus']]){
  const context=await browser.newContext(contextOptions),page=await context.newPage();page.on('pageerror',e=>errors.push(name+': '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push(name+': '+m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(name+': HTTP '+r.status()+' '+new URL(r.url()).pathname);});
  await page.goto(`http://127.0.0.1:${port}/?debug=1`);await page.waitForFunction(()=>window.reviewRoomReady);
  await page.evaluate(f=>window.reviewRoom.seek(f),frame);await page.locator('#view').selectOption(viewId);if(guides)await page.locator('#guides').check();
  if(name==='pc-cannon'){
   await page.locator('#note').fill('NHÁP: đang kiểm vỏ và miệng nòng ở góc pháo, khung 0; chưa duyệt tạo hình hoặc profile.');
   const pending=page.waitForEvent('download');await page.locator('#export').click();const download=await pending;await download.saveAs(join(out,'draft-observation.json'));
  }
  await page.screenshot({path:join(out,name+'.png'),fullPage:true});
  const snapshot=await page.evaluate(()=>window.reviewRoom.inspect());assert(snapshot.resources.sourceUnchanged);assert(snapshot.resources.materialIsolation);assert.equal(snapshot.resources.liveMixers,4);
  reports.push({name,frame,guides,viewId,viewport:contextOptions.viewport,fullPage:true,snapshot});await context.close();
 }
 assert.deepEqual(errors,[]);
 await writeFile(join(out,'capture-report.json'),JSON.stringify({status:'PARENT_CAPTURE_ONLY_NOT_INDEPENDENT_REVIEW',reports,consoleErrors:errors,emulatedTouchNotRealDevice:true},null,2)+'\n');
 console.log(JSON.stringify({captures:reports.length,errors:errors.length,out}));
}finally{await browser?.close();server.kill('SIGTERM');}
