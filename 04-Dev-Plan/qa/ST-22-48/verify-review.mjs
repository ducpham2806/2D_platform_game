// Local review UI check, no user browser or game-runtime mutation.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,dirname,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const [repoArg,htmlArg,outArg]=process.argv.slice(2);
assert(repoArg&&htmlArg&&outArg,'Usage: node verify-review.mjs repo review.html output-directory');
const repo=resolve(repoArg),html=resolve(htmlArg),out=resolve(outArg);
assert(out!==repo&&!out.startsWith(repo+'/'),'Output must be outside repo');
await mkdir(out,{recursive:true});
const req=createRequire(join(repo,'game/package.json'));
const {chromium}=req('playwright');
const {createServer}=await import(pathToFileURL(req.resolve('vite')));
const server=await createServer({configFile:false,root:dirname(html),cacheDir:join(out,'.vite'),server:{host:'127.0.0.1',port:0},logLevel:'error'});
await server.listen();
const base='http://127.0.0.1:'+server.httpServer.address().port;
const report={status:'RUNNING',scope:'Local media viewer loading, seeking and controls; no animation-quality or gameplay approval.',errors:[],checks:[]};
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 await page.goto(base+'/'+encodeURIComponent(basename(html)));
 await page.waitForFunction(()=>document.querySelectorAll('video').length===2&&[...document.querySelectorAll('video')].every(v=>v.readyState>=2));
 const videos=await page.locator('video').evaluateAll(v=>v.map(x=>({duration:x.duration,width:x.videoWidth,height:x.videoHeight,error:x.error?.message,paused:x.paused})));
 assert.equal(videos.length,2);assert(videos.every(v=>v.width===960&&v.height===540&&!v.error&&v.paused));
 report.checks.push({check:'Two paused H264 videos load decoded data at960x540',videos});
 const manifest=JSON.parse(await readFile(join(resolve(html,'..'),'media/temporal-render-report.json'),'utf8'));
 for(let i=0;i<2;i++){
  const card=page.locator('article').nth(i);const buttons=card.locator('button');assert.equal(await buttons.count(),6);
  for(let j=0;j<6;j++){
   const target=manifest.videos[i].segments[j].startVideoTime;
   await buttons.nth(j).click();await page.waitForFunction(({i,target})=>{const v=document.querySelectorAll('video')[i];return !v.seeking&&Math.abs(v.currentTime-target)<.02&&v.readyState>=2;},{i,target});
   const state=await card.evaluate(c=>({time:c.querySelector('video').currentTime,selected:[...c.querySelectorAll('button')].map(b=>b.getAttribute('aria-pressed')),label:c.querySelector('.now').textContent}));
   (report.seekSamples??=[]).push({video:i,segment:j,target,...state});
   assert.equal(await buttons.nth(j).getAttribute('aria-pressed'),'true',JSON.stringify({i,j,target,...state}));
  }
  report.checks.push({check:'All six segment buttons seek correct view/rate',video:manifest.videos[i].path});
 }
 const links=await page.locator('a').evaluateAll(a=>a.map(x=>x.href));for(const url of links){assert(url.startsWith(base+'/'));const result=await fetch(url);assert.equal(result.status,200,url);}
 report.checks.push({check:'All local evidence links resolve',count:links.length});
 await page.locator('article').first().locator('button').first().click();
 await page.evaluate(()=>document.querySelector('video').play());await page.waitForFunction(()=>document.querySelector('video').currentTime>.08);await page.evaluate(()=>{const v=document.querySelector('video');v.pause();v.currentTime=0;});
 report.checks.push({check:'Native play advances media clock and pauses'});
 await page.screenshot({path:join(out,'desktop-review.png')});
 await page.setViewportSize({width:390,height:844});await page.locator('h1').scrollIntoViewIfNeeded();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await page.screenshot({path:join(out,'mobile-review.png'),fullPage:true});report.checks.push({check:'390px viewport has no horizontal overflow'});
 assert.equal(report.errors.length,0,report.errors.join('\n'));report.status='PASS_UI_ONLY';
}catch(e){report.status='FAIL';report.failure=String(e);process.exitCode=1;}finally{await browser.close();await server.close();await writeFile(join(out,'ui-check.json'),JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify(report,null,2));
