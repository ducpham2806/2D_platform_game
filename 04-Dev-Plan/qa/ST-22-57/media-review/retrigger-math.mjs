/** Independent finite scheduling equations; no Worker/helper imports. */
import assert from 'node:assert/strict';
export function schedule(requests,duration,policy,fire=.18,flashEnd=.38){
 assert(['restart','queue'].includes(policy));
 const seen=new Map,unique=[];
 for(const r of requests){if(seen.has(r.id)){assert.equal(seen.get(r.id),r.time);continue;}seen.set(r.id,r.time);unique.push({...r});}
 const result=[];
 for(let i=0;i<unique.length;i++){
  const r=unique[i],start=policy==='queue'?Math.max(r.time,result.at(-1)?.end??0):r.time,end=start+duration;
  result.push({id:r.id,request:r.time,start,end,effectiveEnd:policy==='restart'?Math.min(end,unique[i+1]?.time??Infinity):end,fire:start+fire,flashEnd:start+flashEnd});
 }
 for(const s of result){s.allowed=s.fire<s.effectiveEnd;s.flashStart=s.allowed?s.fire:null;s.flashStop=s.allowed?Math.min(s.flashEnd,s.effectiveEnd):null;}
 return result;
}
export function current(shots,t){let active=null;for(const s of shots)if(t>=s.start&&t<s.effectiveEnd)active=s;return active;}
export function queued(shots,t){return shots.filter(s=>s.request<=t&&s.start>t).map(s=>s.id);}
