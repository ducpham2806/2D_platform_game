/** Independent raw finite schedule and recursive constant/tapered velocity carry oracle.
 * No Worker/player/parent-renderer imports. Quaternion math is scalar.
 */
import assert from 'node:assert/strict';
export function schedule(requests,duration,fire=.18,flashEnd=.38){
 const seen=new Map(),unique=[];let last=-Infinity;
 for(const r of requests){assert(r&&typeof r.id==='string'&&r.id&&Number.isFinite(r.time)&&r.time>=last);last=r.time;if(seen.has(r.id)){assert.equal(seen.get(r.id),r.time);continue;}seen.set(r.id,r.time);unique.push({...r});}
 const p=unique.map((r,i)=>({id:r.id,request:r.time,start:r.time,end:r.time+duration,effectiveEnd:Math.min(r.time+duration,unique[i+1]?.time??Infinity),fire:r.time+fire,flashEnd:r.time+flashEnd}));
 for(const s of p){s.allowed=s.fire<s.effectiveEnd;s.flashStart=s.allowed?s.fire:null;s.flashStop=s.allowed?Math.min(s.flashEnd,s.effectiveEnd):null;}return p;
}
export const current=(plan,t)=>plan.findLast(s=>s.start<=t&&t<s.effectiveEnd)??null;
export function quintic(u){const t=Math.max(0,Math.min(1,u));return 6*t**5-15*t**4+10*t**3;}
export function norm(q){const n=Math.hypot(...q);assert(n>1e-12&&Number.isFinite(n));return q.map(v=>v/n);}
export function mul(a,b){const[x,y,z,w]=a,[X,Y,Z,W]=b;return[w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z];}
export function rotationVector(q,q0){const a=norm(q),b=norm(q0);let r=norm(mul(a,[-b[0],-b[1],-b[2],b[3]]));if(r[3]<0)r=r.map(v=>-v);const n=Math.hypot(...r.slice(0,3));if(n<1e-15)return r.slice(0,3).map(v=>2*v);return r.slice(0,3).map(v=>v*2*Math.atan2(n,r[3])/n);}
export function leftOmega(q0,q1,q2,h){const a=rotationVector(q1,q0),b=rotationVector(q2,q0);return a.map((v,i)=>(-4*v+b[i])/(2*h));}
export function expOmega(omega,t){const speed=Math.hypot(...omega),angle=speed*t;if(speed===0||t===0)return[0,0,0,1];const k=Math.sin(angle/2)/speed;return[...omega.map(v=>v*k),Math.cos(angle/2)];}
export function slerp(a,b,t){
 if(t===0)return [...a];if(t===1)return [...b];let dot=a.reduce((v,x,i)=>v+x*b[i],0),target=[...b];if(dot<0){dot=-dot;target=target.map(v=>-v);}if(dot>=1)return [...a];const sin2=1-dot*dot;
 if(sin2<=Number.EPSILON){const q=a.map((v,i)=>(1-t)*v+t*target[i]);return norm(q);}const sine=Math.sqrt(sin2),theta=Math.atan2(sine,dot),wa=Math.sin((1-t)*theta)/sine,wb=Math.sin(t*theta)/sine;return a.map((v,i)=>v*wa+target[i]*wb);
}
export function predictedAge(age,duration,mode,power=3){
 assert(Number.isFinite(age)&&Number.isFinite(duration)&&duration>0);
 if(mode==='pose-carry'||mode==='hard-restart')return 0;
 if(mode==='velocity-carry')return Math.max(0,Math.min(age,duration));
 assert.equal(mode,'tapered-velocity-carry');assert([1,3].includes(power));
 const u=Math.max(0,Math.min(1,age/duration));
 return duration*(power===1?u-u*u/2:u-3*u*u/2+u*u*u-u*u*u*u/4);
}
export function rateScale(age,duration,mode,power=3){
 if(mode==='pose-carry'||mode==='hard-restart')return 0;
 if(mode==='velocity-carry')return age<duration?1:0;
 assert.equal(mode,'tapered-velocity-carry');const u=Math.max(0,Math.min(1,age/duration));return (1-u)**power;
}
export function createCarryOracle(T,raw,math,plan,cfg,mode){
 assert(['hard-restart','pose-carry','velocity-carry','tapered-velocity-carry'].includes(mode));
 const nodes=['Arm.R','Forearm.R'].map(name=>{const i=raw.j.nodes.findIndex(n=>n.name===name);assert(i>=0);return i;}),records=new Map();
 function native(time,shot,weights){return math.sample({phase:cfg.phase,fade:cfg.fade,mode:'quintic',time,trigger:shot?.start??1e9,overlayMode:'right-arm',cap:cfg.cap,catchup:cfg.catchup,fadeIn:cfg.fadeIn,fadeOut:cfg.fadeOut,fire:cfg.fire,flashEnd:cfg.flashEnd,weights});}
 function apply(fk,record,t,override){
  if(!record||mode==='hard-restart'||t<record.start||t>=record.end)return{...fk,carryAlpha:1,carryActive:false};
  const alpha=override?.alpha??quintic((t-record.start)/cfg.bridgeDuration),locals=fk.locals.map(n=>Object.fromEntries(Object.entries(n).map(([key,v])=>[key,[...v]]))),data=override??record;
  for(let i=0;i<nodes.length;i++){
   const old=data.q[i],predicted=['velocity-carry','tapered-velocity-carry'].includes(mode)?mul(expOmega(data.omega[i],predictedAge(t-record.start,cfg.bridgeDuration,mode,cfg.taperPower)),old):old;
   locals[nodes[i]].rotation=t===record.start?[...old]:slerp(predicted,locals[nodes[i]].rotation,alpha);
  }
  return{...fk,...math.fk(locals),carryAlpha:alpha,carryActive:true};
 }
 function shotPose(shot,t,weights,override){return apply(native(t,shot,weights),shot?records.get(shot.id):null,t,override);}
 for(const shot of plan){
  if(shot.effectiveEnd<=shot.start)continue;
  const prior=plan.filter(p=>p.start<shot.start&&p.effectiveEnd===shot.start&&p.effectiveEnd>p.start&&p.end>shot.start).at(-1);
  if(!prior)continue;
  const s=shot.start,zero=shotPose(prior,s),q=nodes.map(i=>[...zero.locals[i].rotation]);let h=null,omega=null;
  if(['velocity-carry','tapered-velocity-carry'].includes(mode)){
   h=Math.min(cfg.captureStep,(s-prior.start)/4);assert(h>0&&s-h<s&&s-2*h<s-h&&s-2*h>prior.start,'capture samples must fit outgoing positive interval');
   const one=shotPose(prior,s-h),two=shotPose(prior,s-2*h);omega=nodes.map((node,i)=>leftOmega(q[i],one.locals[node].rotation,two.locals[node].rotation,h));
  }
  records.set(shot.id,{id:shot.id,sourceId:prior.id,start:s,end:s+cfg.bridgeDuration,q,omega,h});
 }
 return{records,nodes,native,shotPose,sample(t,weights,override){const selected=current(plan,t);return{...shotPose(selected,t,weights,override),selected};}};
}
