/** Independent raw three-source PropertyMixer/FK model; no Worker imports. */
import assert from 'node:assert/strict';
import {trackMap,sampleTrack} from './gltf-audit-lib.mjs';
import {createRawBlend,flatSlerp,mod,envelope} from './blend-math.mjs';
import {targetClock,targetSpeed,eventElapsed} from './retime-math.mjs';
export {targetClock,targetSpeed,eventElapsed};
export function overlayEnvelope(age,duration,fadeIn=.06,fadeOut=.08){assert(duration>0&&fadeIn>0&&fadeOut>0&&fadeIn+fadeOut<=duration);if(age<0||age>=duration)return 0;if(age<fadeIn)return envelope('quintic',age/fadeIn);if(age>duration-fadeOut)return 1-envelope('quintic',(age-(duration-fadeOut))/fadeOut);return 1;}
export function createRawOverlay(T,raw){
 const base=createRawBlend(T,raw),shootMap=trackMap(raw,raw.j.animations.find(a=>a.name==='Shoot')),shootDuration=Math.max(...[...shootMap.values()].map(t=>t.times.at(-1))),maskIds=new Set(raw.j.nodes.map((n,i)=>['Arm.R','Forearm.R'].includes(n.name)?i:-1).filter(i=>i>=0));assert.equal(maskIds.size,2);
 function shootPose(time){const locals=base.base.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,[...v]])));for(const tr of shootMap.values())locals[tr.node][tr.path]=sampleTrack(T,tr,time);return locals;}
 function accumulate(values,weights,path,rest){let total=0,value=[...rest];for(let i=0;i<weights.length;i++){const w=weights[i];if(w<=0)continue;if(total===0)value=[...values[i]];else{const u=w/(total+w);value=path==='rotation'?flatSlerp(value,values[i],u):value.map((v,k)=>v+(values[i][k]-v)*u);}total+=w;}if(total<1)value=path==='rotation'?flatSlerp(value,rest,1-total):value.map((v,k)=>v*total+rest[k]*(1-total));return value;}
 function sample({phase,fade,time,trigger,overlayMode='right-arm',mode='quintic',cap=.18,catchup=.12,fadeIn=.06,fadeOut=.08,fire=.18,flashEnd=.38,weights}){
  assert(['full-body','right-arm'].includes(overlayMode));const sourceTime=mod(mod(phase,base.durations.Fall)+time,base.durations.Fall),clock=targetClock(time,fade,{retimed:true,cap,catchup}),targetTime=time<0?null:Math.min(clock,base.durations.Land),alpha=time<0?0:envelope(mode,time/fade),shootElapsed=time-trigger,shootTime=shootElapsed<0?null:Math.min(shootElapsed,shootDuration),beta=time<=trigger||time>=trigger+shootDuration?0:overlayEnvelope(shootElapsed,shootDuration,fadeIn,fadeOut),bw=weights?.base??[1-alpha,alpha],rw=weights?.rotation??[bw[0]*(1-beta),bw[1]*(1-beta),beta],a=base.pose('Fall',sourceTime),b=base.pose('Land',targetTime??0),c=shootPose(shootTime??0);
  const locals=base.base.map((original,i)=>Object.fromEntries(Object.entries(original).map(([path,rest])=>{const useShot=overlayMode==='full-body'||(path==='rotation'&&maskIds.has(i));return[path,accumulate([a[i][path],b[i][path],c[i][path]],useShot?rw:[...bw,0],path,rest)];})));
  return{...base.fk(locals),sourceTime,targetTime,targetClock:clock,targetSpeed:targetSpeed(time,fade,{retimed:true,cap,catchup}),alpha,beta,baseWeights:bw,rotationWeights:rw,shootElapsed:shootElapsed<0?null:shootElapsed,shootAge:shootElapsed,shootTime,shootDuration,flashVisible:time>=trigger+fire&&time<trigger+flashEnd,flashTime:Math.max(0,Math.min(time-(trigger+fire),flashEnd-fire)),maskIds:[...maskIds]};
 }
 return{...base,sample,shootPose,shootDuration,maskIds};
}
