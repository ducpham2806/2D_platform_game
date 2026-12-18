/** Independent finite restart schedule and recursive raw local-pose carry.
 * No Worker, parent renderer or animation helper imports.
 */
import assert from 'node:assert/strict';
export function schedule(requests,duration,fire=.18,flashEnd=.38){
 const seen=new Map,unique=[];
 for(const r of requests){if(seen.has(r.id)){assert.equal(seen.get(r.id),r.time);continue;}seen.set(r.id,r.time);unique.push({...r});}
 const result=unique.map((r,i)=>({id:r.id,request:r.time,start:r.time,end:r.time+duration,effectiveEnd:Math.min(r.time+duration,unique[i+1]?.time??Infinity),fire:r.time+fire,flashEnd:r.time+flashEnd}));
 for(const s of result){s.allowed=s.fire<s.effectiveEnd;s.flashStart=s.allowed?s.fire:null;s.flashStop=s.allowed?Math.min(s.flashEnd,s.effectiveEnd):null;}
 return result;
}
export function current(shots,t){let active=null;for(const s of shots)if(t>=s.start&&t<s.effectiveEnd)active=s;return active;}
export function quintic(u){const x=Math.max(0,Math.min(1,u));return 6*x**5-15*x**4+10*x**3;}
export function createCarryOracle(T,raw,math,plan,cfg){
 const names=['Arm.R','Forearm.R'],nodes=names.map(name=>{const i=raw.j.nodes.findIndex(n=>n.name===name);assert(i>=0);return i;}),records=new Map;
 function native(time,shot,weights){return math.sample({phase:cfg.phase,fade:cfg.fade,mode:'quintic',time,trigger:shot?.start??1e9,overlayMode:'right-arm',cap:cfg.cap,catchup:cfg.catchup,fadeIn:cfg.fadeIn,fadeOut:cfg.fadeOut,fire:cfg.fire,flashEnd:cfg.flashEnd,weights});}
 function apply(fk,record,time,sourceOverride){
  if(!record||time<record.start||time>=record.end)return{...fk,carryAlpha:1,carryActive:false};
  const alpha=quintic((time-record.start)/cfg.bridgeDuration),locals=fk.locals.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,[...v]])));
  for(let i=0;i<nodes.length;i++){
   const old=sourceOverride?.[i]??record.q[i],incoming=locals[nodes[i]].rotation;
   // Exact endpoint branches preserve the original float quaternion norms.
   locals[nodes[i]].rotation=time===record.start?[...old]:new T.Quaternion(...old).slerp(new T.Quaternion(...incoming),alpha).toArray();
  }
  return{...fk,...math.fk(locals),carryAlpha:alpha,carryActive:true};
 }
 function outgoingAt(shot,time){return apply(native(time,shot),records.get(shot.id),time);}
 for(const shot of plan){
  if(shot.effectiveEnd<=shot.start)continue;
  const prior=plan.filter(s=>s.start<shot.start&&s.effectiveEnd===shot.start&&s.effectiveEnd>s.start&&s.end>shot.start).at(-1);
  if(prior){const pose=outgoingAt(prior,shot.start);records.set(shot.id,{id:shot.id,sourceId:prior.id,start:shot.start,end:shot.start+cfg.bridgeDuration,q:nodes.map(i=>[...pose.locals[i].rotation])});}
 }
 return{records,nodes,native,sample(time,selected,mode='pose-carry',weights,sourceOverride){const fk=native(time,selected,weights),record=selected?records.get(selected.id):null;return mode==='pose-carry'?apply(fk,record,time,sourceOverride):{...fk,carryAlpha:1,carryActive:false};}};
}
