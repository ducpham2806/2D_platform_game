/** Independent policy/event oracle. No Worker imports; clocks/pose math remain frozen QA56. */
import assert from 'node:assert/strict';
export function referencePlan(input,duration,policy,{fire=.18,flashEnd=.38,maxRequests=8}={}){
 assert(['queue','restart'].includes(policy));assert(Number.isFinite(duration)&&duration>flashEnd&&fire>=0&&flashEnd>fire);assert(Array.isArray(input)&&input.length<=maxRequests);
 const dedup=new Map(),ordered=[];let previous=-Infinity;
 for(let i=0;i<input.length;i++){const r=input[i];assert(typeof r.id==='string'&&r.id.trim().length&&Number.isFinite(r.time)&&r.time>=0&&r.time>=previous);previous=r.time;if(dedup.has(r.id)){assert.equal(dedup.get(r.id),r.time,'Conflicting duplicate');continue;}dedup.set(r.id,r.time);ordered.push({id:r.id,time:r.time,index:i});}
 ordered.sort((a,b)=>a.time-b.time||a.index-b.index);
 const shots=[];for(const r of ordered){const start=policy==='queue'?Math.max(r.time,shots.at(-1)?.nominalEnd??0):r.time;shots.push({id:r.id,request:r.time,start,nominalEnd:start+duration,effectiveEnd:start+duration,delay:start-r.time,fire:start+fire,flashEnd:start+flashEnd});}
 for(let i=0;i<shots.length;i++){const s=shots[i];if(policy==='restart'&&i+1<shots.length)s.effectiveEnd=Math.min(s.nominalEnd,shots[i+1].start);s.fireEligible=s.fire<s.effectiveEnd;s.flashStart=s.fire;s.effectiveFlashEnd=Math.min(s.flashEnd,s.effectiveEnd);s.canceled=s.effectiveEnd<s.nominalEnd;s.suppressed=!s.fireEligible;}
 return shots;
}
export function selectShot(plan,t){assert(Number.isFinite(t));return plan.findLast(s=>s.start<=t&&t<s.effectiveEnd)||null;}
export function eligibleEvents(plan){return plan.filter(s=>s.fireEligible).map(s=>({id:s.id,time:s.fire}));}
export function eventsBetween(plan,a,b){assert(Number.isFinite(a)&&Number.isFinite(b)&&a<=b);return eligibleEvents(plan).filter(e=>a<e.time&&e.time<=b);}
export function referenceReceipt(plan,t){const shot=selectShot(plan,t);return{shot,activeId:shot?.id??null,pending:plan.filter(s=>s.request<=t&&s.start>t).map(s=>s.id),flash:!!shot&&shot.fire<=t&&t<shot.effectiveFlashEnd,flashTime:shot?Math.max(0,Math.min(t-shot.fire,.2)):0};}
