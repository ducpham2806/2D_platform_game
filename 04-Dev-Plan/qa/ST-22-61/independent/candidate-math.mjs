/** Independent raw GLB recursive tapered velocity-carry oracle. No Worker/helper imports. */
import assert from 'node:assert/strict';
import {createRawOverlay} from './overlay-math.mjs';
import {envelope} from './blend-math.mjs';
import {angularDerivative,multiply} from './velocity-math.mjs';
export function referencePlan(input,duration){
 assert(Array.isArray(input)&&input.length<=8&&Number.isFinite(duration)&&duration>.38);
 const seen=new Map,plan=[];let previous=-Infinity;
 for(const r of input){assert(r&&typeof r.id==='string'&&r.id.trim()&&r.id.length<=64&&Number.isFinite(r.time)&&r.time>=0&&r.time>=previous);previous=r.time;if(seen.has(r.id)){assert.equal(seen.get(r.id),r.time);continue;}seen.set(r.id,r.time);plan.push({id:r.id,start:r.time,nominalEnd:r.time+duration});}
 for(let i=0;i<plan.length;i++){const s=plan[i];s.end=Math.min(s.nominalEnd,plan[i+1]?.start??Infinity);s.fire=s.start+.18;s.flashEnd=s.start+.38;s.fireEligible=s.fire<s.end;s.effectiveFlashEnd=s.fireEligible?Math.min(s.end,s.flashEnd):null;}
 return plan;
}
export const selected=(p,t)=>p.findLast(s=>s.start<=t&&t<s.end)??null;
export const events=(p,a,b)=>p.filter(s=>s.fireEligible&&a<s.fire&&s.fire<=b).map(s=>({id:s.id,time:s.fire}));
export function scalarSlerp(a,b,u){
 if(u===0)return[...a];if(u===1)return[...b];let cosine=a.reduce((s,v,i)=>s+v*b[i],0),target=[...b];if(cosine<0){cosine=-cosine;target=target.map(v=>-v);}if(cosine>=1)return[...a];const sin2=1-cosine*cosine;
 if(sin2<=Number.EPSILON){const q=a.map((v,i)=>(1-u)*v+u*target[i]),n=Math.hypot(...q);return q.map(v=>v/n);}
 const angle=Math.atan2(Math.sqrt(sin2),cosine),aWeight=Math.sin((1-u)*angle)/Math.sqrt(sin2),bWeight=Math.sin(u*angle)/Math.sqrt(sin2);return a.map((v,i)=>v*aWeight+target[i]*bWeight);
}
export function expAngular(omega,seconds){const rate=Math.hypot(...omega);if(rate===0)return[0,0,0,1];const half=rate*seconds/2,factor=Math.sin(half)/rate;return[...omega.map(v=>v*factor),Math.cos(half)];}
export function predictionAge(elapsed,duration,power){
 assert(Number.isFinite(elapsed)&&duration>0&&[1,3].includes(power));
 const u=Math.max(0,Math.min(1,elapsed/duration));
 // Independent expanded integrated polynomial, not provider/helper evaluation.
 return power===1?duration*(u-.5*u*u):duration*(u-1.5*u*u+u*u*u-.25*u*u*u*u);
}
export function predictionRate(elapsed,duration,power){const u=Math.max(0,Math.min(1,elapsed/duration));return (1-u)**power;}
export function predictedAge(mode,elapsed,duration,power=3){return mode==='velocity-carry'?Math.max(0,elapsed):mode==='tapered-velocity-carry'?predictionAge(elapsed,duration,power):0;}
export function createCandidateOracle(T,raw,{phase=.6,fade=.36,requests=[{id:'A',time:.24},{id:'B',time:.44}],mode='velocity-carry',bridge=.12,captureStep=1/15360,power=3}={}){
 assert(['hard-restart','pose-carry','velocity-carry','tapered-velocity-carry'].includes(mode));assert(bridge>0&&bridge<=.13&&captureStep>0&&captureStep<=1/240);
 const overlay=createRawOverlay(T,raw),plan=referencePlan(requests,overlay.shootDuration),mask=raw.j.nodes.map((n,i)=>['Arm.R','Forearm.R'].includes(n.name)?i:-1).filter(i=>i>=0),records=new Map;assert.equal(mask.length,2);
 function native(shot,t){return overlay.sample({phase,fade,time:t,trigger:shot?.start??1e6,overlayMode:'right-arm'});}
 function shotPose(shot,t){const pose=native(shot,t),record=shot&&records.get(shot.id);let alpha=1,active=false;
  if(record&&t>=shot.start&&t<record.end){alpha=t===shot.start?0:envelope('quintic',(t-shot.start)/bridge);active=true;
   for(const id of mask){const predicted=mode!=='pose-carry'?multiply(expAngular(record.omega[id],predictedAge(mode,t-shot.start,bridge,power)),record.captured[id]):record.captured[id];pose.locals[id].rotation=t===shot.start?[...record.captured[id]]:scalarSlerp(predicted,pose.locals[id].rotation,alpha);}
   Object.assign(pose,overlay.fk(pose.locals));
  }
  return{...pose,carryAlpha:alpha,carryActive:active,carryRecord:record??null};
 }
 for(const shot of plan){if(mode==='hard-restart'||shot.end<=shot.start)continue;const previous=plan.filter(s=>s.start<shot.start&&s.end===shot.start&&s.end>s.start&&s.nominalEnd>shot.start).at(-1);if(!previous)continue;
  const outgoing=shotPose(previous,shot.start),capture=Object.fromEntries(mask.map(id=>[id,[...outgoing.locals[id].rotation]])),omega={};let h=null;
  if(mode!=='pose-carry'){h=Math.min(captureStep,(shot.start-previous.start)/4);const one=shot.start-h,two=shot.start-2*h;assert(Number.isFinite(h)&&h>0&&one<shot.start&&two<one&&two>previous.start,'Finite capture resolution');const p1=shotPose(previous,one),p2=shotPose(previous,two);for(const id of mask)omega[id]=angularDerivative(capture[id],p1.locals[id].rotation,p2.locals[id].rotation,h,'left');}
  records.set(shot.id,{id:shot.id,sourceId:previous.id,start:shot.start,end:shot.start+bridge,captured:capture,omega,h});
 }
 function sample(t){const shot=selected(plan,t),pose=shotPose(shot,t);return{...pose,shot,activeId:shot?.id??null,flashVisible:!!shot&&shot.fireEligible&&t>=shot.fire&&t<shot.effectiveFlashEnd,fxTime:shot&&shot.fireEligible&&t>=shot.fire&&t<shot.effectiveFlashEnd?t-shot.fire:0};}
 return{sample,shotPose,native,plan,records,mask,power,duration:overlay.shootDuration,fk:overlay.fk,base:overlay.base,overlay};
}
