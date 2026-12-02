import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const harnessDir=dirname(fileURLToPath(import.meta.url));
// Run the repository route unchanged; passively observe actual WebAudio alongside its virtual RAF.
import {createRequire} from 'node:module';
import{mkdir,readFile,writeFile}from'node:fs/promises';
import{identify}from'./identify-tones.mjs';
const root=process.env.REVIEW_REPO??resolve(harnessDir,'../../../..'),game=root+'/game';
const require=createRequire(game+'/package.json');const{chromium}=require('playwright');
const mode=process.argv[2]??'pc',out=process.env.REVIEW_AUDIO_OUT??join(game,'.prototype3d-playtests/audio-review/route-'+mode);await mkdir(out,{recursive:true});
const raw=JSON.parse(await readFile(root+'/03-Data/audio.json'));
const originalLaunch=chromium.launch.bind(chromium);
chromium.launch=async function(options){
 const browser=await originalLaunch(options),contexts=[],newContext=browser.newContext.bind(browser),close=browser.close.bind(browser);
 browser.newContext=async function(...args){const context=await newContext(...args);await context.addInitScript({path:join(harnessDir,'audio-probe-init.js')});contexts.push(context);return context;};
 browser.close=async function(...args){
  try{
   for(const context of contexts)for(const page of context.pages()){
    const recordings=await page.evaluate(()=>window.__audioProbe?.recording());
    if(!recordings)continue;
    for(const r of recordings)await writeFile(out+'/context-'+r.context+'.webm',Buffer.from(r.base64,'base64'));
    const trace=await page.evaluate(()=>window.__audioProbe.stats());const events=identify(trace,raw);
    await writeFile(out+'/trace.json',JSON.stringify(trace,null,2)+'\n');
    await writeFile(out+'/identified-events.json',JSON.stringify(events,null,2)+'\n');
    const counts=events.filter(e=>e.type==='start'&&!e.loop).reduce((counts,e)=>(counts[e.cue??'unknown']=(counts[e.cue??'unknown']??0)+1,counts),{});
    await writeFile(out+'/audio-report.json',JSON.stringify({scope:'Passive actual WebAudio observation during supported virtual-RAF route. This is action-to-cue proof, not timing/performance/listening/loudness acceptance. Real-clock finish lifecycle tested separately.',mode,counts,recordings:recordings.map(({base64,...r})=>r),finalSnapshot:await page.evaluate(()=>window.cv3d?.())},null,2)+'\n');
    console.log('REVIEW_AUDIO_COUNTS',JSON.stringify(counts));
   }
  }catch(error){await writeFile(out+'/audio-failure.txt',String(error));console.error('REVIEW_AUDIO_FAILED',String(error));}finally{await close(...args);}
 };
 return browser;
};
await import(game+'/scripts/route-check.mjs');
